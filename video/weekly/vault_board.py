"""Calculate the weekly vault board from captured Kong price-per-share data."""

import json
import math
import re
import statistics
from datetime import UTC, datetime, time, timedelta
from urllib.request import Request, urlopen

KONG = "https://kong.yearn.fi/api/gql"
LOCKED = "0xaaafea48472f77563961cdb53291dedfb46f9040"
PARENT = "0x696d02db93291651ed510704c9b286841d506987"


def vault_roster(changes, discover):
    roster = {
        item["symbol"]: item["vault_address"].lower()
        for group in ("risers", "fallers")
        for item in changes["movers"][group]
        if item["chain_id"] == 1
    }
    for item in discover["rows"]:
        if item.get("symbol") and item.get("vault_address") and item["chain_id"] == 1:
            roster.setdefault(item["symbol"], item["vault_address"].lower())
    return roster


def capture_prices(roster, date):
    start = int(datetime.combine(date - timedelta(days=38), time.min, UTC).timestamp())
    addresses = set(roster.values())
    if LOCKED in addresses:
        addresses.add(PARENT)
    prices = {}
    for address in sorted(addresses):
        if not re.fullmatch(r"0x[0-9a-f]{40}", address):
            raise ValueError(f"Invalid vault address: {address}")
        query = (
            '{ timeseries(chainId: 1, address: "%s", label: "pps", limit: 90, timestamp: %d)'
            ' { time value } }' % (address, start)
        )
        request = Request(
            KONG,
            data=json.dumps({"query": query}).encode(),
            headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"},
        )
        with urlopen(request, timeout=30) as response:
            result = json.load(response)
        if result.get("errors") or not isinstance(result.get("data", {}).get("timeseries"), list):
            raise ValueError(f"Kong PPS query failed for {address}")
        prices[address] = result["data"]["timeseries"]
    return prices


def calculate_board(roster, prices, date):
    latest = int(datetime.combine(date, time.min, UTC).timestamp())
    earliest = latest - 29 * 86400
    seven_days = 7 * 86400
    by_vault = {
        address: {
            int(point["time"]): float(point["value"])
            for point in points
            if earliest - seven_days <= int(point["time"]) <= latest and 0 < float(point["value"]) < 1e6
        }
        for address, points in prices.items()
    }
    ranked, skipped = [], []
    for symbol, address in roster.items():
        values = by_vault[address]
        parent = by_vault[PARENT] if address == LOCKED else None
        days = values.keys() & parent.keys() if parent is not None else values.keys()
        if not days or max(days) < latest - 86400:
            skipped.append(symbol)
            continue
        annualized = []
        for last in sorted(days):
            first = last - seven_days
            if last < earliest or first not in days:
                continue
            growth = values[last] / values[first]
            # The locker price series carries extra yield over the parent vault.
            if parent is not None:
                growth *= parent[last] / parent[first]
            annualized.append((growth - 1) * 365 / 7 * 100)
        if len(annualized) < 20:
            skipped.append(symbol)
            continue
        mean = statistics.mean(annualized)
        ranked.append((mean, symbol, min(annualized), max(annualized)))
    if len(ranked) < 5:
        raise ValueError(f"Only {len(ranked)} vaults have enough PPS history for the top five")
    top = sorted(ranked, key=lambda row: row[0], reverse=True)[:5]
    board = [
        {"label": symbol, "delta": f"{low:.2f}–{high:.2f}", "value": round(mean, 2), "fmt": f"{mean:.2f}%"}
        for mean, symbol, low, high in top
    ]
    return board, math.ceil(top[0][0] * 1.10), skipped
