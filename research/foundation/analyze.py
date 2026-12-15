"""Verify captured evidence and rebuild content research tables without network access."""

import argparse
import csv
import hashlib
import json
from datetime import datetime
from decimal import Decimal
from pathlib import Path

V3_REPORT_TOPIC = "0x7f2ad1d3ba35276f35ef140f83e3e0f17b23064fd710113d3f7a5ab30d267811"
LIVE_MAX_AGE = 3600
PPS_MAX_AGE = 36 * 3600
CLOCK_TOLERANCE = 300
EXPECTED_VAULT = "0xbe53a109b494e5c9f97b9cd39fe969be68bf6204"
EXPECTED_ASSET = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48"


def number(value):
    if value is None:
        return None
    result = Decimal(str(value))
    if not result.is_finite():
        raise ValueError("Non-finite numeric data")
    return result


def iso_seconds(value):
    return int(datetime.fromisoformat(value.replace("Z", "+00:00")).timestamp())


def observation_time(value):
    if value is None or isinstance(value, bool):
        return None
    try:
        if isinstance(value, int) or (isinstance(value, str) and value.isdigit()):
            result = int(value)
        elif isinstance(value, str):
            parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
            if parsed.tzinfo is None:
                return None
            result = int(parsed.timestamp())
        else:
            return None
        return result if result > 0 else None
    except (ValueError, OverflowError):
        return None


def freshness(label, value, as_of, max_age, warnings):
    observed = observation_time(value)
    age = as_of - observed if observed is not None else None
    if age is None:
        status = "unknown"
        warnings.append(f"{label}: observation time is missing or malformed")
    elif age < -CLOCK_TOLERANCE:
        status = "future"
        warnings.append(f"{label}: observation time is in the future")
    elif age > max_age:
        status = "stale"
        warnings.append(f"{label}: observation is older than {max_age} seconds")
    else:
        status = "fresh"
    return {"status": status, "observed_at": observed, "age_seconds": age, "max_age_seconds": max_age}


def write_json(path, value):
    path.write_text(json.dumps(value, indent=2, sort_keys=True) + "\n")


def write_csv(path, rows, fields):
    with path.open("w", newline="") as output:
        writer = csv.DictWriter(output, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)


def validate_paths(snapshot, output, expected=None):
    output = output.resolve()
    for protected in [snapshot, expected]:
        if protected is None:
            continue
        protected = protected.resolve()
        if output == protected or output in protected.parents or protected in output.parents:
            raise ValueError("Snapshot, output and expected directories must not overlap")


def validate_report_identity(reports):
    for report in reports:
        if (report.get("chainId") != 1 or str(report.get("address", "")).lower() != EXPECTED_VAULT
                or report.get("eventName") != "StrategyReported"):
            raise ValueError("Report identity differs from the selected chain, vault or event type")


def analyze(root, output):
    validate_paths(root, output)
    manifest_path = root / "snapshot-manifest.json"
    manifest = json.loads(manifest_path.read_text())
    errors, warnings = [], []
    for entry in [*manifest["inputs"], *manifest["sources"]]:
        if "file" not in entry:
            if entry.get("required", True):
                errors.append(f"Missing required response: {entry['id']}")
            continue
        relative = Path(entry["file"])
        if relative.is_absolute() or ".." in relative.parts:
            raise ValueError("Unsafe manifest path")
        path = root / relative
        if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != entry["sha256"]:
            errors.append(f"Hash mismatch or missing evidence: {relative}")
    if not manifest["complete"]:
        errors.append("Collection manifest is incomplete")
    if errors:
        raise ValueError("; ".join(errors))

    entries = {entry["id"]: entry for entry in manifest["sources"]}

    def read(key):
        entry = entries[key]
        if not entry["ok"]:
            raise ValueError(f"Unsuccessful source: {key}")
        return json.loads((root / entry["file"]).read_text())

    as_of = iso_seconds(manifest["finished_at"])
    source_freshness = {}
    for key in ["kong-list", "kong-tvl", "usdc-snapshot", "usdc-pps-rest", "usdc-apy-rest"]:
        entry = entries[key]
        refreshed = entry.get("headers", {}).get("x-last-refresh")
        source_freshness[key] = {
            **freshness(key + ".cache_refresh", refreshed, as_of, LIVE_MAX_AGE, warnings),
            "last_refresh": refreshed,
        }
    metric_freshness = {}

    vaults = read("kong-list")
    if not isinstance(vaults, list) or not vaults:
        raise ValueError("Vault discovery list must be nonempty")
    identities, rows, chain_counts = set(), [], {}
    for vault in vaults:
        identity = (int(vault["chainId"]), vault["address"].lower())
        if identity in identities:
            raise ValueError(f"Duplicate vault identity: {identity}")
        identities.add(identity)
        if vault.get("origin") != "yearn":
            raise ValueError("Unexpected vault origin")
        for flag in ["isHidden", "isRetired"]:
            if not isinstance(vault.get(flag), bool):
                raise ValueError(f"Missing lifecycle flag: {identity}")
        tvl = number(vault.get("tvl"))
        eligible = (vault.get("inclusion", {}).get("isYearn") is True
                    and not vault["isHidden"] and not vault["isRetired"]
                    and tvl is not None and tvl >= 100000)
        history = (vault.get("performance") or {}).get("historical") or {}
        oracle = (vault.get("performance") or {}).get("oracle") or {}
        estimated = (vault.get("performance") or {}).get("estimated") or {}
        row = {"chain_id": identity[0], "address": vault["address"], "name": vault["name"],
               "asset_symbol": (vault.get("asset") or {}).get("symbol"), "kind": vault.get("kind"),
               "category": vault.get("category"), "tvl_usd": tvl,
               "hidden": vault["isHidden"], "retired": vault["isRetired"],
               "editorial_candidate": eligible, "weekly_net_apy": number(history.get("weeklyNet")),
               "monthly_net_apy": number(history.get("monthlyNet")),
               "oracle_net_apr": number(oracle.get("netAPR")),
               "oracle_net_apy": number(oracle.get("netAPY")),
               "estimated_apr": number(estimated.get("apr")),
               "estimated_apy": number(estimated.get("apy")),
               "estimated_gross_apr": number(estimated.get("grossAPR")),
               "estimated_gross_apy": number(estimated.get("grossAPY")),
               "estimated_type": estimated.get("type"),
               "estimated_components": (json.dumps(estimated["components"], sort_keys=True)
                                        if estimated.get("components") is not None else None)}
        rows.append(row)
        key = str(identity[0])
        chain_counts[key] = chain_counts.get(key, 0) + 1

    graphql = read("usdc-graphql")["data"]
    snapshot = read("usdc-snapshot")
    expected_address = EXPECTED_VAULT
    for record in [snapshot, graphql["vault"]]:
        if int(record["chainId"]) != 1 or record["address"].lower() != expected_address:
            raise ValueError("Example vault identity mismatch")
    # The fixed USDC example is a V3 allocator vault. Its share decimals equal
    # the underlying decimals, as initialized by VaultV3's constructor.
    vault_decimals = int(snapshot["decimals"])
    if not str(snapshot.get("apiVersion", "")).startswith("3."):
        raise ValueError("The example requires a V3 allocator vault")
    for record in [snapshot, graphql["vault"]]:
        if str(record["asset"].get("address", "")).lower() != EXPECTED_ASSET:
            raise ValueError("Example underlying token identity mismatch")
        if (int(record["asset"]["decimals"]) != vault_decimals
                or int(record["decimals"]) != vault_decimals or not 0 <= vault_decimals <= 255):
            raise ValueError("Example underlying decimals differ from the V3 vault decimals invariant")
    native_decimals = "rpc/usdc-underlying-decimals" in entries
    if native_decimals and int(read("rpc/usdc-underlying-decimals")["result"], 16) != vault_decimals:
        raise ValueError("Onchain underlying decimals differ from the indexed token scale")
    metric_freshness["usdc-snapshot.accounting"] = freshness(
        "usdc-snapshot.accounting", snapshot.get("blockTime"), as_of, LIVE_MAX_AGE, warnings)
    metric_freshness["usdc-snapshot.apy"] = freshness(
        "usdc-snapshot.apy", (snapshot.get("apy") or {}).get("blockTime"), as_of, LIVE_MAX_AGE, warnings)
    metric_freshness["usdc-snapshot.tvl"] = {
        **freshness("usdc-snapshot.tvl", None, as_of, LIVE_MAX_AGE, warnings),
        "bucket_start": observation_time((snapshot.get("tvl") or {}).get("blockTime")),
        "reason": "tvl.blockTime is a seven-day bucket start; the close observation time is not exposed",
    }
    reports = graphql["vaultReports"]
    rest_reports = read("usdc-reports-rest")
    validate_report_identity(reports)
    validate_report_identity(rest_reports)
    report_keys, report_rows = set(), []
    scale = Decimal(10) ** vault_decimals
    for report in reports:
        identity = (int(report["chainId"]), report["transactionHash"].lower(), int(report["logIndex"]))
        if identity in report_keys:
            raise ValueError("Duplicate report event")
        report_keys.add(identity)
        report_rows.append({"chain_id": report["chainId"], "vault_address": report["address"],
                            "event_name": report["eventName"],
                            "transaction_hash": report["transactionHash"], "log_index": report["logIndex"],
                            "block_number": report["blockNumber"], "timestamp": report["blockTime"],
                            "strategy": report["strategy"],
                            **{key: (number(report.get(field)) / scale if report.get(field) is not None else None)
                               for key, field in [("gain_assets", "gain"), ("loss_assets", "loss"),
                                                  ("fees_assets", "totalFees"), ("refunds_assets", "totalRefunds")]}})
    newest_gql = max((int(row["blockTime"]) for row in reports), default=None)
    newest_rest = max((int(row["blockTime"]) for row in rest_reports), default=None)
    if newest_gql != newest_rest:
        warnings.append("USDC report endpoints disagree on newest event; use GraphQL plus receipt verification")

    pps = read("usdc-pps-rest")
    points = sorted((int(row["time"]), number(row["value"])) for row in pps if row.get("value") is not None)
    if len({time for time, _ in points}) != len(points) or any(value <= 0 for _, value in points):
        raise ValueError("Invalid PPS points")
    latest_pps = points[-1][0] if points else None
    metric_freshness["usdc-pps-rest"] = freshness(
        "usdc-pps-rest", latest_pps, as_of, PPS_MAX_AGE, warnings)
    returns = {}
    values_by_time = dict(points)
    for days in [7, 30]:
        end = latest_pps
        start = end - days * 86400 if end is not None else None
        if start not in values_by_time:
            returns[str(days)] = {"status": "unavailable", "requested_days": days,
                                  "expected_start": start, "end": end, "period_return": None,
                                  "reason": "Exact daily endpoint bucket is unavailable"}
            warnings.append(f"USDC {days}-day return: exact daily endpoint bucket is unavailable")
            continue
        returns[str(days)] = {"status": "available", "requested_days": days,
                              "start": start, "end": end, "elapsed_seconds": end - start,
                              "period_return": str(values_by_time[end] / values_by_time[start] - 1),
                              "basis": "Ratio of REST daily raw PPS buckets; not exact block endpoints or USD return"}

    feed = read("styfi-global")
    metric_freshness["styfi-global.snapshot"] = freshness(
        "styfi-global.snapshot", feed["meta"].get("timestamp"), as_of, LIVE_MAX_AGE, warnings)
    feed_age = metric_freshness["styfi-global.snapshot"]["age_seconds"]
    metric_freshness["styfi-global.yfi-price"] = freshness(
        "styfi-global.yfi-price", feed["global"]["yfi"].get("priceUpdatedAt"), as_of, LIVE_MAX_AGE, warnings)
    warnings.append("stYFI global aprBps fields are legacy previews; they do not establish current Vote Boost APR")
    yvusd = read("yvusd-aprs")
    for vault in yvusd.values():
        key = "yvusd-aprs." + vault["address"].lower()
        metric_freshness[key] = freshness(key, vault.get("computed_at"), as_of, LIVE_MAX_AGE, warnings)

    rpc_checks = {"performed": "rpc/chain-id" in entries}
    if rpc_checks["performed"]:
        def rpc(key):
            return read("rpc/" + key)["result"]
        if rpc("chain-id") != "0x1":
            raise ValueError("Wrong RPC chain")
        block = rpc("usdc-block")
        if int(block["number"], 16) != int(snapshot["blockNumber"]):
            raise ValueError("RPC snapshot block mismatch")
        comparisons = {field: int(rpc("usdc-" + field), 16) == int(snapshot[field])
                       for field in ["decimals", "totalAssets", "totalSupply", "pricePerShare"]}
        comparisons["asset"] = ("0x" + rpc("usdc-asset")[-40:]).lower() == snapshot["asset"]["address"].lower()
        if not all(comparisons.values()):
            raise ValueError("Indexed vault accounting differs from pinned onchain reads")
        underlying_basis = "Direct underlying-token decimals read at the vault snapshot block"
        if native_decimals:
            native_entry = entries["rpc/usdc-underlying-decimals"]
            request = native_entry.get("request_body") or {}
            params = request.get("params", [])
            if (request.get("method") != "eth_call" or len(params) != 2
                    or str(params[0].get("to", "")).lower() != EXPECTED_ASSET
                    or params[0].get("data") != "0x313ce567"
                    or params[1] != hex(int(snapshot["blockNumber"]))):
                raise ValueError("Onchain underlying decimals request does not match the token and block")
        else:
            underlying_basis = "V3 allocator decimals invariant, backed by the matched vault decimals read; no direct underlying-token read"
        comparisons["underlying_decimals"] = True
        receipt = rpc("report-receipt")
        if not reports:
            raise ValueError("Cannot verify a report receipt without an indexed report")
        report = reports[0]
        if receipt["transactionHash"].lower() != report["transactionHash"].lower():
            raise ValueError("Report transaction hash mismatch")
        logs = [log for log in receipt["logs"] if int(log["logIndex"], 16) == int(report["logIndex"])
                and log["address"].lower() == expected_address]
        if len(logs) != 1 or int(receipt["status"], 16) != 1:
            raise ValueError("Report receipt does not contain the expected successful event")
        log = logs[0]
        if len(log["topics"]) != 2 or log["topics"][0].lower() != V3_REPORT_TOPIC:
            raise ValueError("Unexpected event signature; expected V3 StrategyReported")
        data = log["data"][2:]
        fields = ["gain", "loss", "currentDebt", "protocolFees", "totalFees", "totalRefunds"]
        values = [int(data[index:index + 64], 16) for index in range(0, len(data), 64)]
        if len(values) != len(fields) or any(value != int(report[field]) for value, field in zip(values, fields)):
            raise ValueError("Report receipt economics differ from indexed event")
        if ("0x" + log["topics"][1][-40:]).lower() != report["strategy"].lower():
            raise ValueError("Report strategy mismatch")
        if int(receipt["blockNumber"], 16) != int(report["blockNumber"]):
            raise ValueError("Report block mismatch")
        rpc_checks.update(block_number=int(block["number"], 16), block_hash=block["hash"],
                          accounting_matches=comparisons, report_receipt_matches=True,
                          report_transaction=report["transactionHash"], report_topic=log["topics"][0],
                          underlying_decimals_basis=underlying_basis, underlying_decimals_direct_read=native_decimals)
        if "rpc/yfi-totalSupply" in entries:
            if int(rpc("yfi-totalSupply"), 16) != int(feed["global"]["yfi"]["totalSupply"]):
                raise ValueError("YFI supply differs at feed block")
            rpc_checks["yfi_supply_matches_feed"] = True

    docs_entry = entries["docs-corpus"]
    docs = [json.loads(line) for line in (root / docs_entry["file"]).read_text().splitlines()]
    if len(docs) != int(read("docs-manifest")["docCount"]):
        raise ValueError("Docs manifest count differs from corpus")
    tvl = read("kong-tvl")
    if abs(sum(number(row["tvl"]) for row in tvl["chains"]) - number(tvl["tvl"])) > Decimal("0.01"):
        raise ValueError("Aggregate TVL differs from returned chain components")
    summary = {
        "as_of": manifest["finished_at"], "sources_verified": len(entries), "documentation_pages": len(docs),
        "discovery": {"rows": len(rows), "chain_counts": chain_counts,
                      "editorial_candidates": sum(row["editorial_candidate"] for row in rows),
                      "policy": "isYearn inclusion; visible; not retired; USD TVL >= 100000; discovery only"},
        "aggregate_tvl_api": tvl, "source_freshness": source_freshness, "metric_freshness": metric_freshness,
        "example_vault": {"chain_id": 1, "address": snapshot["address"],
                          "snapshot_block": snapshot["blockNumber"], "snapshot_block_time": snapshot.get("blockTime"),
                          "graphql_reports": len(reports), "rest_reports": len(rest_reports),
                          "newest_graphql_report": newest_gql, "newest_rest_report": newest_rest,
                          "latest_daily_pps": latest_pps, "daily_pps_returns": returns},
        "styfi": {"meta": feed["meta"], "feed_age_seconds": feed_age,
                  "headline_apr": None, "reason": "Legacy preview is not current Vote Boost calculation"},
        "yvusd": [{"address": row["address"], "apr": row["apr"], "apy": row["apy"], "computed_at": row.get("computed_at")}
                  for row in yvusd.values()],
        "onchain": rpc_checks, "warnings": warnings,
    }
    output.mkdir(parents=True, exist_ok=True)
    write_json(output / "summary.json", summary)
    write_csv(output / "vaults.csv", rows, list(rows[0]))
    write_csv(output / "reports.csv", report_rows,
              ["chain_id", "vault_address", "event_name", "transaction_hash", "log_index", "block_number", "timestamp", "strategy",
               "gain_assets", "loss_assets", "fees_assets", "refunds_assets"])
    write_csv(output / "pps.csv", [{"timestamp": t, "pps_raw_bucket": v} for t, v in points],
              ["timestamp", "pps_raw_bucket"])
    write_json(output / "verification.json", {
        "ok": True, "manifest_sha256": hashlib.sha256(manifest_path.read_bytes()).hexdigest(),
        "analyzer_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
        "hashed_files": len(manifest["inputs"]) + sum("file" in entry for entry in entries.values()),
        "onchain": rpc_checks, "warnings": warnings,
        "freshness_scope": "At capture time; fresh cache metadata does not establish metric observation freshness or present-day readiness",
        "source_freshness": source_freshness, "metric_freshness": metric_freshness,
    })
    print(f"Verified {len(entries)} sources; {len(rows)} vault rows; {len(docs)} documentation pages")
    print(f"Onchain checks: {rpc_checks['performed']}; warnings: {len(warnings)}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--snapshot", required=True, type=Path)
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--expected-dir", type=Path, help="Compare regenerated tables with saved study results")
    args = parser.parse_args()
    try:
        validate_paths(args.snapshot, args.output_dir, args.expected_dir)
    except ValueError as error:
        parser.error(str(error))
    analyze(args.snapshot, args.output_dir)
    if args.expected_dir:
        for name in ["summary.json", "vaults.csv", "reports.csv", "pps.csv", "verification.json"]:
            if (args.output_dir / name).read_bytes() != (args.expected_dir / name).read_bytes():
                raise ValueError(f"Regenerated artifact differs: {name}")
        print("Offline replay matches all five saved artifacts")


if __name__ == "__main__":
    main()
