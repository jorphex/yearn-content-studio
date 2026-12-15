"""Exercise research collection and analysis against saved evidence and bounded failure scenarios."""

import csv
import hashlib
import importlib.util
import json
import shutil
import subprocess
import sys
import tempfile
from datetime import UTC, datetime
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STUDY = ROOT / "research/foundation"
SNAPSHOT = STUDY / "snapshots/2026-11-01-complete"
EXPECTED = STUDY / "data/2026-11-01-complete-v3"
WORK = ROOT / "verification/work/research"


def tree_hash(paths):
    digest = hashlib.sha256()
    for directory in paths:
        for path in sorted(directory.rglob("*")):
            if path.is_file():
                digest.update(str(path.relative_to(ROOT)).encode())
                digest.update(path.read_bytes())
    return digest.hexdigest()


def run_analyzer(snapshot, output, *, archived=False, expected=None, script=None):
    script = script or (SNAPSHOT / "provenance/analyze.py" if archived else STUDY / "analyze.py")
    command = [sys.executable, str(script), "--snapshot", str(snapshot), "--output-dir", str(output)]
    if expected:
        command.extend(["--expected-dir", str(expected)])
    result = subprocess.run(command, cwd=ROOT, text=True, capture_output=True)
    if result.returncode:
        raise AssertionError(result.stdout + result.stderr)
    return json.loads((output / "summary.json").read_text())


def update_response(snapshot, source_id, mutate):
    manifest_path = snapshot / "snapshot-manifest.json"
    manifest = json.loads(manifest_path.read_text())
    entry = next(item for item in manifest["sources"] if item["id"] == source_id)
    path = snapshot / entry["file"]
    value = json.loads(path.read_text())
    mutate(value)
    raw = (json.dumps(value) + "\n").encode()
    path.write_bytes(raw)
    entry.update(sha256=hashlib.sha256(raw).hexdigest(), bytes=len(raw))
    manifest_path.write_text(json.dumps(manifest) + "\n")


def update_header(snapshot, source_id, value):
    path = snapshot / "snapshot-manifest.json"
    manifest = json.loads(path.read_text())
    entry = next(item for item in manifest["sources"] if item["id"] == source_id)
    if value is None:
        entry["headers"].pop("x-last-refresh", None)
    else:
        entry["headers"]["x-last-refresh"] = value
    path.write_text(json.dumps(manifest) + "\n")


def iso(timestamp):
    return datetime.fromtimestamp(timestamp, UTC).isoformat()


def collector_fixture(case, output):
    """Run the actual collector CLI with deterministic offline transport responses."""
    sys.dont_write_bytecode = True
    spec = importlib.util.spec_from_file_location("collector_fixture", STUDY / "collect.py")
    collector = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(collector)
    manifest = json.loads((SNAPSHOT / "snapshot-manifest.json").read_text())
    gets = {item["url"]: (SNAPSHOT / item["file"]).read_bytes()
            for item in manifest["sources"] if item["method"] == "GET"}
    posts = {json.dumps(item["request_body"], sort_keys=True): (SNAPSHOT / item["file"]).read_bytes()
             for item in manifest["sources"] if item["method"] == "POST"}

    class Response:
        status = 200
        headers = {"content-type": "application/json"}

        def __init__(self, raw):
            self.raw = raw

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def read(self, *args):
            return self.raw

    def request(request, timeout=None):
        url = request.full_url
        if url == "https://kong.yearn.fi/api/gql":
            if case == "malformed_graphql_root":
                return Response(b"[]")
            if case == "malformed_graphql_data":
                return Response(b'{"data": []}')
            if case == "unexpected_transport":
                raise RuntimeError("Offline transport failure")
            body = json.loads(request.data)
            operation = body["query"].split("{")[0]
            name = "kong-schema" if "ResearchSchema" in operation else "usdc-graphql" if "VaultEvidence" in operation else "usdc-pps-graphql"
            return Response((SNAPSHOT / ("evidence/" + name + ".json")).read_bytes())
        if url.startswith("https://api.github.com/") and case == "aborted_collection":
            return Response(b"[]")
        if url == "https://rpc.fixture.invalid":
            if case == "malformed_rpc_root":
                return Response(b"[]")
            body = json.loads(request.data)
            if body["method"] == "eth_call" and body["params"][0]["to"].lower() == "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48":
                return Response(b'{"jsonrpc":"2.0","id":1,"result":"0x06"}')
            return Response(posts[json.dumps(body, sort_keys=True)])
        if url in gets:
            return Response(gets[url])
        if url.startswith("https://raw.githubusercontent.com/"):
            return Response(b"Offline source-file fixture; not production research evidence")
        raise AssertionError(f"Unexpected fixture URL: {url}")

    collector.urllib.request.urlopen = request
    sys.argv = [str(STUDY / "collect.py"), "--output-dir", str(output)]
    if case == "aborted_collection":
        sys.argv.append("--refresh-repos")
    if case in ["complete_collection", "malformed_rpc_root"]:
        sys.argv.extend(["--rpc-url", "https://rpc.fixture.invalid"])
    return collector.main()


def rejected_analysis(snapshot, output, message, *, expected=None):
    command = [sys.executable, str(STUDY / "analyze.py"), "--snapshot", str(snapshot), "--output-dir", str(output)]
    if expected:
        command.extend(["--expected-dir", str(expected)])
    result = subprocess.run(command, cwd=ROOT, text=True, capture_output=True)
    assert result.returncode != 0 and message in result.stderr, result.stdout + result.stderr


def main():
    WORK.mkdir(parents=True, exist_ok=True)
    preserved = [STUDY / "snapshots", STUDY / "data/2026-11-01-complete", STUDY / "data/2026-11-01-complete-v2"]
    before = tree_hash(preserved)
    checks = {}
    summary = run_analyzer(SNAPSHOT, WORK / "foundation", expected=EXPECTED)
    verification = json.loads((WORK / "foundation/verification.json").read_text())
    assert hashlib.sha256((EXPECTED / "provenance/analyze.py").read_bytes()).hexdigest() == verification["analyzer_sha256"]
    checks["corrected_analyzer_provenance_matches"] = True
    assert verification["onchain"]["accounting_matches"]["underlying_decimals"]
    assert verification["onchain"]["underlying_decimals_direct_read"] is False
    with (WORK / "foundation/reports.csv").open(newline="") as source:
        reports = list(csv.DictReader(source))
    assert Decimal(reports[0]["gain_assets"]) == Decimal("3253.600952")
    assert all(row["chain_id"] == "1" and row["vault_address"].lower() == "0xbe53a109b494e5c9f97b9cd39fe969be68bf6204"
               and row["event_name"] == "StrategyReported" for row in reports)
    checks["report_identity_and_legacy_scale_verified"] = True
    with (WORK / "foundation/vaults.csv").open(newline="") as source:
        rows = {(int(row["chain_id"]), row["address"].lower()): row for row in csv.DictReader(source)}
    originals = json.loads((SNAPSHOT / "evidence/kong-list.json").read_text())
    estimated_only = 0
    for vault in originals:
        row = rows[(vault["chainId"], vault["address"].lower())]
        performance = vault.get("performance") or {}
        estimate = performance.get("estimated") or {}
        for field in ["apr", "apy", "grossAPR", "grossAPY"]:
            column = {"apr": "estimated_apr", "apy": "estimated_apy",
                      "grossAPR": "estimated_gross_apr", "grossAPY": "estimated_gross_apy"}[field]
            value = estimate.get(field)
            assert (row[column] == "") if value is None else Decimal(row[column]) == Decimal(str(value))
        assert row["estimated_type"] == (estimate.get("type") or "")
        assert (json.loads(row["estimated_components"]) if row["estimated_components"] else None) == estimate.get("components")
        if row["editorial_candidate"] == "True" and estimate and not performance.get("oracle"):
            estimated_only += 1
            assert row["oracle_net_apy"] == ""
    assert estimated_only == 22
    checks["estimated_fields_preserved"] = {"rows": len(rows), "estimated_only_candidates": estimated_only}
    tvl = summary["metric_freshness"]["usdc-snapshot.tvl"]
    assert tvl["status"] == "unknown" and tvl["bucket_start"] == 1792972800 and tvl["observed_at"] is None
    assert not any("usdc-snapshot.tvl" in item and "stale" in item for item in summary["warnings"])
    checks["weekly_tvl_bucket_is_not_observation_time"] = True
    as_of = int(datetime.fromisoformat(summary["as_of"]).timestamp())

    with tempfile.TemporaryDirectory(prefix="research-e2e-", dir=WORK) as temporary:
        temporary = Path(temporary)
        run_analyzer(SNAPSHOT, temporary / "historical", archived=True,
                     expected=STUDY / "data/2026-11-01-complete")
        checks["archived_replay_unchanged"] = True
        version2 = STUDY / "data/2026-11-01-complete-v2"
        run_analyzer(SNAPSHOT, temporary / "version2", expected=version2, script=version2 / "provenance/analyze.py")
        checks["version2_replay_unchanged"] = True

        for case in ["complete_collection", "malformed_graphql_root", "malformed_graphql_data",
                     "malformed_rpc_root", "unexpected_transport", "aborted_collection"]:
            output = temporary / case
            result = subprocess.run([sys.executable, str(Path(__file__).resolve()), "--collector-fixture", case, str(output)],
                                    cwd=ROOT, text=True, capture_output=True)
            captured = json.loads((output / "snapshot-manifest.json").read_text())
            if case == "complete_collection":
                assert result.returncode == 0 and captured["complete"], result.stdout + result.stderr
                assert captured["missing_source_ids"] == []
                assert any(item["id"] == "rpc/usdc-underlying-decimals" for item in captured["sources"])
            else:
                assert result.returncode != 0 and not captured["complete"], result.stdout + result.stderr
                if case == "aborted_collection":
                    assert captured["collection_error"] and captured["missing_source_ids"]
                else:
                    failures = [item for item in captured["sources"] if not item["ok"]]
                    assert failures and all(item.get("error") for item in failures)
                    if case != "unexpected_transport":
                        assert all(item.get("file") for item in failures)
            checks[case] = True

        for case in ["wrong_decimals", "wrong_report_chain", "wrong_report_vault", "wrong_report_event", "wrong_rest_report"]:
            snapshot = temporary / case
            shutil.copytree(SNAPSHOT, snapshot)
            if case == "wrong_decimals":
                update_response(snapshot, "usdc-snapshot", lambda value: value["asset"].update(decimals="18"))
                message = "underlying decimals"
            elif case == "wrong_rest_report":
                update_response(snapshot, "usdc-reports-rest", lambda values: values[-1].update(chainId=8453))
                message = "Report identity"
            else:
                field, value = {"wrong_report_chain": ("chainId", 8453),
                                "wrong_report_vault": ("address", "0x0000000000000000000000000000000000000001"),
                                "wrong_report_event": ("eventName", "Deposit")}[case]
                update_response(snapshot, "usdc-graphql", lambda values: values["data"]["vaultReports"][1].update({field: value}))
                message = "Report identity"
            destination = temporary / (case + "-output")
            rejected_analysis(snapshot, destination, message)
            assert not destination.exists()
            checks[case] = True

        reference = temporary / "reference"
        shutil.copytree(EXPECTED, reference)
        damaged = reference / "vaults.csv"
        damaged.write_bytes(damaged.read_bytes() + b"REFERENCE MUST NOT BE OVERWRITTEN\n")
        expected_hash = hashlib.sha256(damaged.read_bytes()).hexdigest()
        for destination in [reference, reference / "child", temporary]:
            rejected_analysis(SNAPSHOT, destination, "overlap", expected=reference)
        alias = temporary / "reference-alias"
        alias.symlink_to(reference, target_is_directory=True)
        rejected_analysis(SNAPSHOT, alias, "overlap", expected=reference)
        assert hashlib.sha256(damaged.read_bytes()).hexdigest() == expected_hash
        checks["reference_overwrite_rejected"] = True

        snapshot = temporary / "sparse-history"
        shutil.copytree(SNAPSHOT, snapshot)
        update_response(snapshot, "usdc-pps-rest", lambda values: values.__setitem__(slice(None), [values[0], values[-1]]))
        sparse = run_analyzer(snapshot, temporary / "sparse-output")
        for days in ["7", "30"]:
            period = sparse["example_vault"]["daily_pps_returns"][days]
            assert period["status"] == "unavailable" and period["period_return"] is None
            assert any(f"{days}-day" in warning for warning in sparse["warnings"])
        for days in ["7", "30"]:
            assert summary["example_vault"]["daily_pps_returns"][days]["elapsed_seconds"] == int(days) * 86400
        checks["sparse_return_windows_unavailable"] = True

        snapshot = temporary / "native-decimals"
        shutil.copytree(SNAPSHOT, snapshot)
        evidence = snapshot / "evidence/rpc/usdc-underlying-decimals.json"
        raw = b'{"jsonrpc":"2.0","id":1,"result":"0x06"}'
        evidence.write_bytes(raw)
        manifest_path = snapshot / "snapshot-manifest.json"
        manifest = json.loads(manifest_path.read_text())
        manifest["sources"].append({
            "id": "rpc/usdc-underlying-decimals", "ok": True, "required": True,
            "file": "evidence/rpc/usdc-underlying-decimals.json", "sha256": hashlib.sha256(raw).hexdigest(),
            "request_body": {"method": "eth_call", "params": [
                {"to": "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48", "data": "0x313ce567"}, hex(26317916)]},
        })
        manifest_path.write_text(json.dumps(manifest))
        native = run_analyzer(snapshot, temporary / "native-output")
        assert native["onchain"]["underlying_decimals_direct_read"] is True
        update_response(snapshot, "rpc/usdc-underlying-decimals", lambda value: value.update(result="0x12"))
        rejected_analysis(snapshot, temporary / "wrong-native-output", "underlying decimals")
        checks["direct_underlying_decimals_verified"] = True

        for case in ["stale", "unknown", "future", "thresholds"]:
            snapshot = temporary / case
            shutil.copytree(SNAPSHOT, snapshot)
            if case == "stale":
                update_header(snapshot, "kong-tvl", iso(as_of - 7200))
                update_response(snapshot, "usdc-snapshot", lambda value: value["apy"].update(blockTime=str(as_of - 259200)))
                update_response(snapshot, "usdc-pps-rest", lambda values: [row.update(time=int(row["time"]) - 172800) for row in values])
            elif case == "unknown":
                update_header(snapshot, "kong-list", None)
                def remove_times(value):
                    value.pop("blockTime", None)
                    value["apy"]["blockTime"] = "invalid"
                update_response(snapshot, "usdc-snapshot", remove_times)
            elif case == "future":
                update_header(snapshot, "kong-tvl", iso(as_of + 600))
                update_response(snapshot, "usdc-snapshot", lambda value: value["apy"].update(blockTime=str(as_of + 600)))
                update_response(snapshot, "yvusd-aprs", lambda values: [row.update(computed_at=iso(as_of + 600)) for row in values.values()])
            else:
                update_header(snapshot, "kong-tvl", iso(as_of - 3600))
                update_header(snapshot, "kong-list", iso(as_of - 3601))
            result = run_analyzer(snapshot, temporary / (case + "-output"))
            if case == "stale":
                assert result["source_freshness"]["kong-tvl"]["status"] == "stale"
                assert result["metric_freshness"]["usdc-snapshot.apy"]["status"] == "stale"
                assert result["metric_freshness"]["usdc-pps-rest"]["status"] == "stale"
            elif case == "unknown":
                assert result["source_freshness"]["kong-list"]["status"] == "unknown"
                for key in ["usdc-snapshot.accounting", "usdc-snapshot.apy"]:
                    assert result["metric_freshness"][key]["status"] == "unknown"
            elif case == "future":
                assert result["source_freshness"]["kong-tvl"]["status"] == "future"
                assert result["metric_freshness"]["usdc-snapshot.apy"]["status"] == "future"
                assert all(value["status"] == "future" for key, value in result["metric_freshness"].items() if key.startswith("yvusd-aprs."))
            else:
                assert result["source_freshness"]["kong-tvl"]["status"] == "fresh"
                assert result["source_freshness"]["kong-list"]["status"] == "stale"
            checks[case] = True

    after = tree_hash(preserved)
    assert after == before
    checks["historical_files_unchanged"] = before
    report = {"ok": True, "checks": checks, "analyzer_sha256": hashlib.sha256((STUDY / "analyze.py").read_bytes()).hexdigest(),
              "collector_sha256": hashlib.sha256((STUDY / "collect.py").read_bytes()).hexdigest(),
              "e2e_runner_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
              "snapshot_manifest_sha256": hashlib.sha256((SNAPSHOT / "snapshot-manifest.json").read_bytes()).hexdigest()}
    report_path = ROOT / "verification/research-e2e.json"
    report_path.write_text(json.dumps(report, indent=2, sort_keys=True) + "\n")
    print(f"Research E2E passed; report: {report_path.relative_to(ROOT)}")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--collector-fixture":
        raise SystemExit(collector_fixture(sys.argv[2], Path(sys.argv[3])))
    main()
