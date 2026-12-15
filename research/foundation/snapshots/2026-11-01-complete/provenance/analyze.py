"""Verify captured evidence and rebuild content research tables without network access."""

import argparse
import csv
import hashlib
import json
from datetime import datetime
from decimal import Decimal
from pathlib import Path

V3_REPORT_TOPIC = "0x7f2ad1d3ba35276f35ef140f83e3e0f17b23064fd710113d3f7a5ab30d267811"


def number(value):
    if value is None:
        return None
    result = Decimal(str(value))
    if not result.is_finite():
        raise ValueError("Non-finite numeric data")
    return result


def iso_seconds(value):
    return int(datetime.fromisoformat(value.replace("Z", "+00:00")).timestamp())


def write_json(path, value):
    path.write_text(json.dumps(value, indent=2, sort_keys=True) + "\n")


def write_csv(path, rows, fields):
    with path.open("w", newline="") as output:
        writer = csv.DictWriter(output, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)


def analyze(root, output):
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
    for key, entry in entries.items():
        refreshed = entry.get("headers", {}).get("x-last-refresh")
        if refreshed:
            try:
                age = as_of - iso_seconds(refreshed)
                source_freshness[key] = {"last_refresh": refreshed, "age_seconds": age}
                if age > 86400:
                    warnings.append(f"{key}: cache refresh is older than 24 hours")
                elif age < -300:
                    warnings.append(f"{key}: cache refresh is in the future")
            except ValueError:
                warnings.append(f"{key}: unrecognized refresh timestamp")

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
        row = {"chain_id": identity[0], "address": vault["address"], "name": vault["name"],
               "asset_symbol": (vault.get("asset") or {}).get("symbol"), "kind": vault.get("kind"),
               "category": vault.get("category"), "tvl_usd": tvl,
               "hidden": vault["isHidden"], "retired": vault["isRetired"],
               "editorial_candidate": eligible, "weekly_net_apy": number(history.get("weeklyNet")),
               "monthly_net_apy": number(history.get("monthlyNet")),
               "oracle_net_apy": number(oracle.get("netAPY"))}
        rows.append(row)
        key = str(identity[0])
        chain_counts[key] = chain_counts.get(key, 0) + 1

    graphql = read("usdc-graphql")["data"]
    snapshot = read("usdc-snapshot")
    expected_address = "0xbe53a109b494e5c9f97b9cd39fe969be68bf6204"
    for record in [snapshot, graphql["vault"]]:
        if int(record["chainId"]) != 1 or record["address"].lower() != expected_address:
            raise ValueError("Example vault identity mismatch")
    reports = graphql["vaultReports"]
    rest_reports = read("usdc-reports-rest")
    report_keys, report_rows = set(), []
    scale = Decimal(10) ** int(snapshot["asset"]["decimals"])
    for report in reports:
        identity = (int(report["chainId"]), report["transactionHash"].lower(), int(report["logIndex"]))
        if identity in report_keys:
            raise ValueError("Duplicate report event")
        report_keys.add(identity)
        report_rows.append({"transaction_hash": report["transactionHash"], "log_index": report["logIndex"],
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
    if latest_pps is None or as_of - latest_pps > 36 * 3600:
        warnings.append("USDC daily PPS is unavailable or older than 36 hours")
    returns = {}
    for days in [7, 30]:
        if not points:
            continue
        end, end_value = points[-1]
        anchors = [(t, v) for t, v in points if t <= end - days * 86400]
        if not anchors:
            continue
        start, start_value = anchors[-1]
        returns[str(days)] = {"start": start, "end": end, "elapsed_seconds": end - start,
                              "period_return": str(end_value / start_value - 1),
                              "basis": "Ratio of REST daily raw PPS buckets; not exact block endpoints or USD return"}

    feed = read("styfi-global")
    feed_age = as_of - int(feed["meta"]["timestamp"])
    if feed_age > 3600 or feed_age < -300:
        warnings.append("stYFI global feed falls outside the one-hour freshness policy")
    warnings.append("stYFI global aprBps fields are legacy previews; they do not establish current Vote Boost APR")
    yvusd = read("yvusd-aprs")
    for vault in yvusd.values():
        if as_of - iso_seconds(vault["computed_at"]) > 3600:
            warnings.append(f"yvUSD APR is older than one hour: {vault['address']}")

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
        receipt = rpc("report-receipt")
        report = reports[0]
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
                          report_transaction=report["transactionHash"], report_topic=log["topics"][0])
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
        "aggregate_tvl_api": tvl, "source_freshness": source_freshness,
        "example_vault": {"chain_id": 1, "address": snapshot["address"],
                          "snapshot_block": snapshot["blockNumber"], "snapshot_block_time": snapshot["blockTime"],
                          "graphql_reports": len(reports), "rest_reports": len(rest_reports),
                          "newest_graphql_report": newest_gql, "newest_rest_report": newest_rest,
                          "latest_daily_pps": latest_pps, "daily_pps_returns": returns},
        "styfi": {"meta": feed["meta"], "feed_age_seconds": feed_age,
                  "headline_apr": None, "reason": "Legacy preview is not current Vote Boost calculation"},
        "yvusd": [{"address": row["address"], "apr": row["apr"], "apy": row["apy"], "computed_at": row["computed_at"]}
                  for row in yvusd.values()],
        "onchain": rpc_checks, "warnings": warnings,
    }
    output.mkdir(parents=True, exist_ok=True)
    write_json(output / "summary.json", summary)
    write_csv(output / "vaults.csv", rows, list(rows[0]))
    write_csv(output / "reports.csv", report_rows,
              ["transaction_hash", "log_index", "block_number", "timestamp", "strategy",
               "gain_assets", "loss_assets", "fees_assets", "refunds_assets"])
    write_csv(output / "pps.csv", [{"timestamp": t, "pps_raw_bucket": v} for t, v in points],
              ["timestamp", "pps_raw_bucket"])
    write_json(output / "verification.json", {
        "ok": True, "manifest_sha256": hashlib.sha256(manifest_path.read_bytes()).hexdigest(),
        "hashed_files": len(manifest["inputs"]) + sum("file" in entry for entry in entries.values()),
        "onchain": rpc_checks, "warnings": warnings,
    })
    print(f"Verified {len(entries)} sources; {len(rows)} vault rows; {len(docs)} documentation pages")
    print(f"Onchain checks: {rpc_checks['performed']}; warnings: {len(warnings)}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--snapshot", required=True, type=Path)
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--expected-dir", type=Path, help="Compare regenerated tables with saved study results")
    args = parser.parse_args()
    if args.snapshot.resolve() == args.output_dir.resolve() or args.snapshot.resolve() in args.output_dir.resolve().parents:
        parser.error("Write regenerated results outside the preserved snapshot")
    analyze(args.snapshot, args.output_dir)
    if args.expected_dir:
        for name in ["summary.json", "vaults.csv", "reports.csv", "pps.csv", "verification.json"]:
            if (args.output_dir / name).read_bytes() != (args.expected_dir / name).read_bytes():
                raise ValueError(f"Regenerated artifact differs: {name}")
        print("Offline replay matches all five saved artifacts")


if __name__ == "__main__":
    main()
