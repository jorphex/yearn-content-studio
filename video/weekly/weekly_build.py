#!/usr/bin/env python3
"""Build a dated Yearn draft from one set of saved inputs."""

import argparse
import fcntl
import hashlib
import json
import os
import re
import shutil
import subprocess
from datetime import UTC, date, datetime
from decimal import Decimal
from pathlib import Path
from tempfile import NamedTemporaryFile, mkdtemp
from urllib.request import Request, urlopen

from vault_board import calculate_board, capture_prices, vault_roster

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
TEMPLATES = HERE / "templates"
OUTPUT = ROOT / "video/output/weekly"
SLOTS = ("vault-steady", "styfi-epoch", "flex")
FEEDS = {
    "changes": "/api/changes?window=7d",
    "discover": "/api/discover?limit=40",
    "pulse": "/api/overview-pulse",
    "styfi": "/api/styfi",
    "flex": "/api/flex/protocol",
    "flexact": "/api/flex/activity",
    "flexmarkets": "/api/flex/markets",
}
RENDER = [
    "uv", "run", "--no-project", "--python", "3.12", "--with", "playwright==1.64.0",
    "--with", "imageio-ffmpeg==0.8.2", "python", str(HERE / "render.py"),
]


def read_json(path):
    return json.loads(path.read_text())


def write_json(path, document):
    path.write_text(json.dumps(document, indent=2, ensure_ascii=False, allow_nan=False) + "\n")


def date_arg(text):
    try:
        parsed = date.fromisoformat(text)
        if parsed.isoformat() == text:
            return parsed
    except ValueError:
        pass
    raise argparse.ArgumentTypeError("Use a date in YYYY-MM-DD format.")


def freshness(document):
    for holder in (document.get("freshness"), document.get("source_freshness"), document.get("pulse")):
        if isinstance(holder, dict) and (holder.get("data_state") or holder.get("state")):
            state = holder.get("data_state") or holder["state"]
            timestamp = holder.get("indexed_through") or holder.get("refreshed_at")
            return state, timestamp
    timestamp = (document.get("freshness") or {}).get("latest_snapshot_at")
    return ("snapshot" if timestamp else "unknown"), timestamp


def load_feeds(api, replay, sources, force):
    documents, status = {}, {}
    for name, route in FEEDS.items():
        if replay:
            saved = replay / "sources" / f"{name}.json"
            if name == "flexmarkets" and not saved.is_file():
                document = {"rows": []}  # pre-flexmarkets runs: no trove detail
            else:
                document = read_json(saved)
        else:
            request = Request(api.rstrip("/") + route, headers={"User-Agent": "Mozilla/5.0"})
            with urlopen(request, timeout=30) as response:
                document = json.load(response)
        if not isinstance(document, dict):
            raise ValueError(f"Expected an object from {name}")
        state, timestamp = freshness(document)
        status[name] = {"state": state, "source_timestamp": timestamp}
        write_json(sources / f"{name}.json", document)
        documents[name] = document
    stale = [name for name, item in status.items() if item["state"] == "stale"]
    if stale and not force:
        raise ValueError("Stale feeds: " + ", ".join(stale))
    return documents, status


def previous_run(output, run_date):
    for directory in sorted(output.iterdir(), reverse=True):
        if (
            directory.name < run_date.isoformat()
            and re.fullmatch(r"\d{4}-\d{2}-\d{2}", directory.name)
            and (directory / "reviewed").is_file()
        ):
            payload = (directory / "baseline.json").read_bytes()
            if (directory / "reviewed").read_text().strip() != hashlib.sha256(payload).hexdigest():
                raise ValueError(f"Reviewed baseline changed in {directory}")
            baseline = json.loads(payload)
            if baseline["date"] != directory.name:
                raise ValueError(f"Baseline date mismatch in {directory}")
            return baseline
    return {}


def make_baseline(run_date, feeds, board, scale_max):
    pulse = feeds["pulse"]["pulse"]
    staking = feeds["styfi"]["summary"]
    reward = feeds["styfi"]["current_reward_state"]
    flex = feeds["flex"]["summary"]
    return {
        "date": run_date.isoformat(),
        "board": board,
        "scale_max": scale_max,
        "pulse_now": pulse["latest_7d_apy"] * 100,
        "pulse_chg": pulse["change_7d"] * 100,
        "styfi_epoch": reward["epoch"],
        "styfi_hero": reward["styfix_current_apr"] * 100,
        "styfi_base": reward["styfix_base_apr"] * 100,
        "styfi_boost": reward["max_vote_boost_multiplier"],
        "styfi_combined": staking["combined_staked"],
        "styfi_direct": staking["styfi_staked"],
        "styfi_lockers": staking["liquid_lockers_staked"],
        "styfi_migrated": staking["migrated_yfi"],
        "flex_coll": flex["collateral_usd"],
        "flex_debt": flex["debt_usd"],
        "flex_util": flex["utilization"] * 100,
        "flex_lend": flex["weighted_lender_apr"] * 100,
        "flex_borrow": flex["weighted_average_borrow_rate"] * 100,
        "flex_idle": flex["idle_liquidity_usd"],
    }


def usd(value):
    return f"${value / 1e6:.2f}M" if value >= 1e6 else f"~${round(value / 1e3)}K"


def comparison_label(data, prior):
    if not prior:
        return ""
    old = date.fromisoformat(prior["date"])
    return "w/w" if (date.fromisoformat(data["date"]) - old).days == 7 else f"vs {old:%m-%d}"


def change_label(current, previous, period):
    return f"{(current / previous - 1) * 100:+.0f}% {period}" if previous else ""


def small(text):
    return f" <small>{text}</small>" if text else ""


def make_pages(directory, data, prior):
    period = comparison_label(data, prior)
    base_change = ""
    if "styfi_base" in prior:
        base_change = f" ({data['styfi_base'] - prior['styfi_base']:+.2f} {period})"
    segments = [
        {"name": "direct staking", "v": round(data["styfi_direct"], 2), "hi": True},
        {"name": "locker + migrated", "v": round(data["styfi_lockers"] + data["styfi_migrated"], 2)},
    ]
    values = {
        "vault-steady": {
            "board": json.dumps(data["board"], ensure_ascii=False).replace("<", "\\u003c"),
            "scale_max": data["scale_max"],
        },
        "styfi-epoch": {
            "epoch": data["styfi_epoch"],
            "hero": f"{data['styfi_hero']:.2f}",
            "boost": data["styfi_boost"],
            "base": f"{data['styfi_base']:.2f}",
            "base_change": base_change,
            "combined": f"{data['styfi_combined']:,.2f}",
            "segments": json.dumps(segments),
        },
        "flex": {
            "utilization": f"{data['flex_util']:.2f}",
            "collateral": usd(data["flex_coll"]) + small(change_label(data["flex_coll"], prior.get("flex_coll"), period)),
            "debt": usd(data["flex_debt"]) + small(change_label(data["flex_debt"], prior.get("flex_debt"), period)),
            "lender": f"{data['flex_lend']:.2f}",
            "borrow": f"{data['flex_borrow']:.2f}",
            "idle": usd(data["flex_idle"]) + small(f"from {usd(prior['flex_idle'])}" if "flex_idle" in prior else ""),
        },
    }
    assets = directory / "assets"
    assets.mkdir()
    public = ROOT / "assets/public"
    source_assets = [
        public / "fonts" / name for name in (
            "Aeonik-Bold.ttf", "Aeonik-Regular.ttf", "AeonikMono-Bold.woff2", "AeonikMono-Regular.woff2",
        )
    ]
    source_assets.append(public / "brand/YEARN_SYMBOL_WHITE_RGB.svg")
    for source in source_assets:
        if not source.is_file():
            raise FileNotFoundError(source)
        (assets / source.name).symlink_to(os.path.relpath(source, assets))
    for name in ("tokens.css", "chart.js"):
        shutil.copyfile(TEMPLATES / name, directory / name)
    for slot, context in values.items():
        context["date"] = data["date"]
        template = (TEMPLATES / f"{slot}.html").read_text()
        page = re.sub(r"\{\{(\w+)\}\}", lambda match: str(context[match[1]]), template)
        (directory / f"{slot}.html").write_text(page)


def make_brief(data, prior, feeds, status, warnings):
    board = ", ".join(f"{row['label']} {row['fmt']} [{row['delta']}]" for row in data["board"])
    movers = feeds["changes"]["summary"]
    markets = feeds["flex"]["summary"]["markets"]
    period = comparison_label(data, prior)
    lines = [
        f"# Yearn weekly · {data['date']}",
        f"Comparison baseline: {prior.get('date', 'none')}",
        "",
        "## Vaults",
        f"{board}",
        f"Weighted 7d APY {data['pulse_now']:.2f}% ({data['pulse_chg']:+.2f} percentage points).",
        f"Vaults: {movers['riser_vaults']} up, {movers['faller_vaults']} down, {movers.get('flat_vaults', 'unknown')} flat.",
        "",
        "## stYFI",
        f"Epoch {data['styfi_epoch']}. stYFIx APR {data['styfi_hero']:.2f}%, base {data['styfi_base']:.2f}%, boost {data['styfi_boost']}×.",
        f"{data['styfi_combined']:,.2f} YFI combined. Direct {data['styfi_direct']:,.2f} YFI.",
        f"Lockers {data['styfi_lockers']:,.2f} YFI. Migrated {data['styfi_migrated']:,.2f} YFI.",
        f"Locker plus migrated {data['styfi_lockers'] + data['styfi_migrated']:,.2f} YFI.",
        "",
        "## Flex",
        f"Utilization {data['flex_util']:.2f}%. Collateral {usd(data['flex_coll'])} {change_label(data['flex_coll'], prior.get('flex_coll'), period)}.",
        f"Debt {usd(data['flex_debt'])} {change_label(data['flex_debt'], prior.get('flex_debt'), period)}. Idle liquidity {usd(data['flex_idle'])}.",
        f"Lender APR {data['flex_lend']:.2f}%. Borrow rate {data['flex_borrow']:.2f}%.",
        f"{markets['total']} markets, {markets['active']} active, {markets['unendorsed']} unendorsed.",
    ]
    # Multiple deployments of the same pair can have the same label.
    market_tokens = {
        (row["chain_id"], row["addresses"]["market"].lower()): (row["collateral_token"], row["borrow_token"])
        for row in feeds.get("flexmarkets", {}).get("rows", [])
    }
    events = []
    for row in feeds["flexact"]["rows"]:
        if row["event"] != "open_trove":
            continue
        tokens = market_tokens.get((row["chain_id"], row["market_address"].lower()))
        if tokens is None:
            continue
        collateral_token, borrow_token = tokens
        amounts = row["amounts"]
        collateral = Decimal(amounts["collateral_raw"]).scaleb(-collateral_token["decimals"])
        debt = Decimal(amounts["debt_raw"]).scaleb(-borrow_token["decimals"])
        # One percentage point is 10 ** (borrow decimals - 2) raw on Flex.
        rate = Decimal(amounts["annual_interest_rate_raw"]).scaleb(2 - borrow_token["decimals"])
        if 1 <= debt <= 10_000_000 and 0 <= rate <= 250 and collateral > 0:
            events.append((
                row["block_time"],
                f"- Open trove {row['block_time']} · {row['market_label']} · "
                f"{collateral:,.2f} {collateral_token['symbol']} vs {debt:,.2f} {borrow_token['symbol']} · "
                f"{rate:.2f}% annual · {row['tx_hash']}",
            ))
    lines.extend(entry for _, entry in sorted(events)[-3:])
    if prior:
        lines.extend(("", "## Changes since the reviewed baseline"))
        for key, old in prior.items():
            if key in data and isinstance(old, (float, int)) and isinstance(data[key], (float, int)):
                if round(old, 2) != round(data[key], 2):
                    lines.append(f"- {key}: {old:,.2f} → {data[key]:,.2f}")
    lines.extend(("", "## Source status"))
    lines.extend(f"- {name}: {item['state']} ({item['source_timestamp'] or 'timestamp unavailable'})" for name, item in status.items())
    lines.extend(f"- Warning: {warning}" for warning in warnings)
    return "\n".join(lines) + "\n"


def sha256(path):
    with path.open("rb") as file:
        return hashlib.file_digest(file, "sha256").hexdigest()


def publish(staging, run, expected):
    # Hold the lock only for publication. Separate runs can collect and render concurrently.
    with (run.parent / f".{run.name}.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        if expected is None and run.exists():
            raise FileExistsError(f"Another build completed first: {run}")
        if expected is not None and (
            (run / "reviewed").exists() or not run.is_symlink() or run.stat().st_ino != expected
        ):
            raise ValueError(f"Draft changed during refresh: {run}")
        # Keep complete revisions beside the date link so page asset links retain their depth.
        # Publish by replacing one symlink. An interrupted refresh leaves the old draft visible.
        link = staging.with_name(f"{staging.name}.link")
        link.symlink_to(staging.name, target_is_directory=True)
        try:
            link.replace(run)
        finally:
            if link.is_symlink():
                link.unlink()


def mark_reviewed(run):
    with (run.parent / f".{run.name}.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        report = read_json(run / "verification.json")
        if set(report["clips"]) != set(SLOTS) or not (run / "drafts.md").read_text().strip():
            raise ValueError("Save the reviewed drafts beside all three verified clips first.")
        files = report["files_sha256"]
        files.update({clip["file"]: clip["sha256"] for clip in report["clips"].values()})
        for name, expected in files.items():
            if sha256(run / name) != expected:
                raise ValueError(f"File changed after verification: {name}")
        with NamedTemporaryFile(mode="w", prefix=".review-", dir=run, delete=False) as marker:
            marker.write(files["baseline.json"] + "\n")
        temporary = Path(marker.name)
        try:
            temporary.replace(run / "reviewed")
        finally:
            temporary.unlink(missing_ok=True)


def main():
    today = datetime.now(UTC).date()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--date", default=today, type=date_arg)
    parser.add_argument("--api", default=os.getenv("YEARN_WEEKLY_API", "http://127.0.0.1:8000"))
    parser.add_argument("--output-root", type=Path, default=OUTPUT)
    parser.add_argument("--replay", type=Path, help="Use the yHelper feeds and the Kong PPS capture from a saved run.")
    parser.add_argument("--force", action="store_true", help="Allow a stale source with an explicit warning.")
    parser.add_argument("--refresh", action="store_true", help="Refresh an unreviewed draft and retain the prior attempt.")
    parser.add_argument("--reviewed", action="store_true", help="Select the completed run as eligible for future comparisons.")
    args = parser.parse_args()
    run_date = args.date
    output = args.output_root.resolve()
    run = output / run_date.isoformat()
    if args.reviewed:
        if args.refresh or args.replay:
            parser.error("Choose a build or a review operation.")
        mark_reviewed(run)
        print(f"Reviewed baseline: {run}")
        return
    expected = None
    if args.refresh:
        if not run.is_symlink() or not run.is_dir() or (run / "reviewed").exists():
            parser.error("Refresh requires an existing unreviewed draft.")
        expected = run.stat().st_ino
    elif run.exists():
        parser.error(f"Run already exists: {run}. Refresh it explicitly or use a separate output root.")
    if args.replay:
        replay = args.replay.resolve()
        if read_json(replay / "baseline.json")["date"] != run_date.isoformat():
            parser.error("Replay date must match the saved run.")
    elif run_date != today:
        parser.error("A live run must use today's UTC date.")
    else:
        replay = None

    output.mkdir(parents=True, exist_ok=True)
    prior = previous_run(output, run_date)
    staging = Path(mkdtemp(prefix=f".{run_date}-", dir=output))
    published = False
    try:
        bundle = staging / "sources"
        bundle.mkdir()
        feeds, status = load_feeds(args.api, replay, bundle, args.force)
        roster = vault_roster(feeds["changes"], feeds["discover"])
        prices = read_json(replay / "sources/kong-pps.json") if replay else capture_prices(roster, run_date)
        write_json(bundle / "kong-pps.json", prices)
        board, scale_max, skipped = calculate_board(roster, prices, run_date)
        baseline = make_baseline(run_date, feeds, board, scale_max)
        warnings = [f"{name}: {item['state']}" for name, item in status.items() if item["state"] in {"stale", "delayed", "unknown"}]
        if skipped:
            warnings.append("Excluded for missing or stale daily PPS: " + ", ".join(skipped))
        write_json(staging / "baseline.json", baseline)
        write_json(staging / "sources.json", {
            "feeds": status,
            "built_at_utc": datetime.now(UTC).isoformat(),
            "comparison_date": prior.get("date"),
            "ethereum_vaults": roster,
            "excluded_from_board": skipped,
        })
        make_pages(staging, baseline, prior)
        brief = make_brief(baseline, prior, feeds, status, warnings)
        (staging / "brief.md").write_text(brief)
        subprocess.run([*RENDER, str(staging), *SLOTS], check=True)
        verification = staging / "verification.json"
        report = read_json(verification)
        report["files_sha256"] = {
            name: sha256(staging / name)
            for name in (
                "baseline.json", "brief.md", "sources.json", "tokens.css", "chart.js",
                *(f"{slot}.html" for slot in SLOTS),
                *(str(path.relative_to(staging)) for path in sorted(bundle.iterdir())),
            )
        }
        write_json(verification, report)
        publish(staging, run, expected)
        published = True
    finally:
        if not published and (not run.is_symlink() or run.resolve() != staging):
            shutil.rmtree(staging)
    print(brief)
    print(f"Verified draft run: {run}")


if __name__ == "__main__":
    main()
