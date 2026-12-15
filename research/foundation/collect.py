"""Capture public Yearn sources into a new, self-contained evidence directory."""

import argparse
import hashlib
import json
import shutil
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import UTC, datetime, timedelta
from pathlib import Path

HERE = Path(__file__).resolve().parent
HEADERS = {"User-Agent": "yearn-content-studio-research/1.0", "Accept": "application/json"}
SAFE_HEADERS = {"date", "etag", "last-modified", "cache-control", "age", "x-last-refresh", "content-type"}
MAX_BYTES = 8_000_000
USDC_VAULT = "0xBe53A109B494E5c9f97b9Cd39Fe969BE68BF6204"


def stamp():
    return datetime.now(UTC).isoformat()


def digest(data):
    return hashlib.sha256(data).hexdigest()


class Capture:
    def __init__(self, root):
        self.root = root
        self.entries = []
        self.planned = {}

    def plan(self, key, required=True):
        self.planned[key] = required

    def fetch(self, key, url, *, body=None, kind="json", required=True):
        self.plan(key, required)
        entry = {"id": key, "url": url, "method": "POST" if body else "GET",
                 "request_body": body, "required": required, "started_at": stamp()}
        raw = None
        for attempt in range(2):
            try:
                headers = dict(HEADERS)
                if body:
                    headers["Content-Type"] = "application/json"
                request = urllib.request.Request(
                    url, data=json.dumps(body).encode() if body else None, headers=headers
                )
                with urllib.request.urlopen(request, timeout=25) as response:
                    entry["http_status"] = response.status
                    entry["headers"] = {k.lower(): v for k, v in response.headers.items()
                                        if k.lower() in SAFE_HEADERS}
                    raw = response.read(MAX_BYTES + 1)
                if len(raw) > MAX_BYTES:
                    raise ValueError("Response exceeds capture size limit")
                if kind == "json":
                    parsed = json.loads(raw)
                    if body and ("query" in body or "jsonrpc" in body) and not isinstance(parsed, dict):
                        raise ValueError("GraphQL and RPC responses must be JSON objects")
                    if isinstance(parsed, dict) and (parsed.get("errors") or parsed.get("error")):
                        raise ValueError("API returned an error object")
                    if body and "query" in body and not isinstance(parsed.get("data"), dict):
                        raise ValueError("GraphQL response data must be a JSON object")
                    if body and "jsonrpc" in body and parsed.get("result") is None:
                        raise ValueError("RPC returned no result")
                elif kind == "jsonl":
                    for line in raw.decode().splitlines():
                        json.loads(line)
                else:
                    raw.decode()
                entry["ok"] = True
                entry.pop("error", None)
                break
            except Exception as error:
                entry["ok"] = False
                entry["error"] = f"{type(error).__name__}: {error}"
                if isinstance(error, urllib.error.HTTPError):
                    entry["http_status"] = error.code
                    raw = error.read(MAX_BYTES)
                if attempt == 0:
                    time.sleep(1)
        entry["attempts"] = attempt + 1
        entry["finished_at"] = stamp()
        if raw is not None:
            suffix = {"json": ".json", "jsonl": ".jsonl", "text": ".txt"}[kind]
            relative = Path("evidence") / (key + suffix)
            target = self.root / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(raw)
            entry.update(file=str(relative), sha256=digest(raw), bytes=len(raw))
        self.entries.append(entry)
        print(f"{'ok' if entry['ok'] else 'FAILED'} {key}", flush=True)
        return json.loads(raw) if entry["ok"] and kind == "json" else None

    def rpc(self, key, url, method, params):
        allowed = {"eth_chainId", "eth_getBlockByNumber", "eth_call", "eth_getTransactionReceipt"}
        if method not in allowed:
            raise ValueError("Only read-only RPC methods are permitted")
        payload = self.fetch("rpc/" + key, url,
                             body={"jsonrpc": "2.0", "id": 1, "method": method, "params": params})
        return payload["result"] if payload else None


def capture_chain(capture, rpc_url, results):
    for key in ["chain-id", "finalized", "usdc-block", "usdc-decimals", "usdc-asset", "usdc-totalAssets",
                "usdc-totalSupply", "usdc-pricePerShare", "usdc-underlying-decimals"]:
        capture.plan("rpc/" + key)
    chain = capture.rpc("chain-id", rpc_url, "eth_chainId", [])
    if chain != "0x1":
        raise ValueError("Ethereum mainnet RPC required")
    finalized = capture.rpc("finalized", rpc_url, "eth_getBlockByNumber", ["finalized", False])
    snapshot = results.get("usdc-snapshot")
    if finalized is None or snapshot is None:
        raise ValueError("Cannot pin vault reads without snapshot and finalized block")
    number = int(snapshot["blockNumber"])
    if number > int(finalized["number"], 16):
        raise ValueError("Snapshot block is not finalized yet")
    tag = hex(number)
    block = capture.rpc("usdc-block", rpc_url, "eth_getBlockByNumber", [tag, False])
    if block is None or int(block["number"], 16) != number:
        raise ValueError("Pinned block unavailable")
    selectors = {"decimals": "0x313ce567", "asset": "0x38d52e0f", "totalAssets": "0x01e1d114",
                 "totalSupply": "0x18160ddd", "pricePerShare": "0x99530b06"}
    reads = {}
    for name, selector in selectors.items():
        reads[name] = capture.rpc("usdc-" + name, rpc_url, "eth_call", [{"to": USDC_VAULT, "data": selector}, tag])
    if not reads["asset"]:
        raise ValueError("Cannot resolve the underlying token for its decimals read")
    asset_address = "0x" + reads["asset"][-40:]
    capture.rpc("usdc-underlying-decimals", rpc_url, "eth_call",
                [{"to": asset_address, "data": selectors["decimals"]}, tag])
    feed = results.get("styfi-global")
    if feed:
        feed_number = int(feed["meta"]["blockNumber"])
        if feed_number <= int(finalized["number"], 16):
            feed_tag = hex(feed_number)
            for key in ["styfi-block", "yfi-totalSupply", "styfi-totalSupply", "styfix-totalSupply"]:
                capture.plan("rpc/" + key)
            capture.rpc("styfi-block", rpc_url, "eth_getBlockByNumber", [feed_tag, False])
            for name, address in {
                "yfi": "0x0bc529c00C6401aEF6D220BE8C6Ea1667F6Ad93e",
                "styfi": "0x42b25284E8ae427D79da78b65DFFC232aAECc016",
                "styfix": "0x9C42461AA8422926e3AEF7B1C6e3743597149d79",
            }.items():
                capture.rpc(name + "-totalSupply", rpc_url, "eth_call",
                            [{"to": address, "data": "0x18160ddd"}, feed_tag])
    reports = (results.get("usdc-graphql") or {}).get("data", {}).get("vaultReports", [])
    if reports:
        capture.plan("rpc/report-receipt")
        capture.rpc("report-receipt", rpc_url, "eth_getTransactionReceipt", [reports[0]["transactionHash"]])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--rpc-url", help="Public Ethereum RPC URL without credentials or query parameters")
    parser.add_argument("--refresh-repos", action="store_true", help="Resolve current branch commits through GitHub instead of using catalog pins")
    args = parser.parse_args()
    if args.rpc_url:
        parts = urllib.parse.urlsplit(args.rpc_url)
        if parts.scheme != "https" or parts.username or parts.password or parts.query or parts.fragment:
            parser.error("Use a public HTTPS RPC URL without credentials or query parameters")
    args.output_dir.mkdir(parents=True, exist_ok=False)
    capture = Capture(args.output_dir)
    manifest = {"schema_version": 1, "started_at": stamp(), "complete": False, "inputs": [], "sources": capture.entries,
                "repository_commits": {},
                "scope": "Public source capture; example vault is Ethereum USDC-1; discovery list is not protocol TVL"}
    results = {}
    completed_normally = False
    try:
        config = json.loads((HERE / "sources.json").read_text())
        for repo, specification in config["repositories"].items():
            if args.refresh_repos:
                capture.plan("repos/" + repo + "/head")
            for path in specification["paths"]:
                capture.plan("repos/" + repo + "/" + path)
        for source in config["http"]:
            capture.plan(source["id"], source.get("required", True))
        for source in config["graphql"]:
            capture.plan(source["id"])
        for source in [HERE / "sources.json", HERE / "collect.py", HERE / "analyze.py", *sorted((HERE / "queries").glob("*.graphql"))]:
            relative = Path("provenance") / source.relative_to(HERE)
            target = args.output_dir / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, target)
            manifest["inputs"].append({"file": str(relative), "sha256": digest(target.read_bytes())})
        for repo, specification in config["repositories"].items():
            sha = specification["commit"]
            if args.refresh_repos:
                head = capture.fetch("repos/" + repo + "/head",
                                     f"https://api.github.com/repos/yearn/{repo}/commits/{specification['ref']}")
                if head is None:
                    continue
                sha = head["sha"]
            manifest["repository_commits"][repo] = {
                "commit": sha, "branch": specification["ref"],
                "resolution": "github_api" if args.refresh_repos else "catalog_pin",
            }
            for path in specification["paths"]:
                url = f"https://raw.githubusercontent.com/yearn/{repo}/{sha}/{urllib.parse.quote(path, safe='/')}"
                capture.fetch("repos/" + repo + "/" + path, url, kind="text")
        for source in config["http"]:
            results[source["id"]] = capture.fetch(source["id"], source["url"], kind=source.get("kind", "json"),
                                                  required=source.get("required", True))
        since = int((datetime.now(UTC) - timedelta(days=35)).timestamp())
        for source in config["graphql"]:
            variables = {"chainId": 1, "address": USDC_VAULT, "since": str(since)}
            query = (HERE / "queries" / source["query"]).read_text()
            results[source["id"]] = capture.fetch(source["id"], "https://kong.yearn.fi/api/gql",
                                                  body={"query": query, "variables": variables})
        if args.rpc_url:
            capture_chain(capture, args.rpc_url, results)
        completed_normally = True
    except Exception as error:
        manifest["collection_error"] = f"{type(error).__name__}: {error}"
    finally:
        manifest["finished_at"] = stamp()
        attempted = {entry["id"] for entry in capture.entries}
        manifest["planned_source_ids"] = sorted(capture.planned)
        manifest["missing_source_ids"] = sorted(set(capture.planned) - attempted)
        manifest["complete"] = completed_normally and not manifest["missing_source_ids"] and all(
            item["ok"] or not item["required"] for item in capture.entries
        )
        (args.output_dir / "snapshot-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"Manifest: {args.output_dir / 'snapshot-manifest.json'}")
    return 0 if manifest["complete"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
