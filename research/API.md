# Public data recipes

Use public read requests. Save requests, responses, retrieval times and observation times.
The [initial capture](foundation/snapshots/2026-11-01-complete/) needed no API key for Yearn endpoints.
Apply the [metric definitions](METRICS.md) and [freshness policy](SOURCES.md#freshness-policy) to each selected result.

## Discover vaults

```sh
curl --fail-with-body --silent --show-error \
  'https://kong.yearn.fi/api/rest/list/vaults?origin=yearn'
```

Use `/list/vaults/1?origin=yearn` within the same REST base for Ethereum.
The global list has no pagination parameters in the captured implementation.
`origin=yearn` includes hidden and retired records.
Origin alone does not establish inclusion in the Yearn UI.
Check `isHidden`, `isRetired`, `inclusion`, `kind`, `category` and migration metadata.
Identify vaults by `(chainId, address)`.

The analyzer selects editorial candidates with:

- `inclusion.isYearn == true`.
- `isHidden == false` and `isRetired == false`.
- `tvl >= 100000` USD.

These filters do not establish availability, safety or complete coverage.
Fetch each selected vault's snapshot before publication.

## Read one vault

```sh
curl --fail-with-body --silent --show-error \
  'https://kong.yearn.fi/api/rest/snapshot/1/0xbe53a109b494e5c9f97b9cd39fe969be68bf6204'
```

Save the accounting block and nested metric times separately.
Use [METRICS.md](METRICS.md) for field scales, timestamp meanings and specialized estimates.

## Query GraphQL

Send POST requests to `https://kong.yearn.fi/api/gql`.
Check `errors` even when HTTP status is 200.
Use the [saved queries](foundation/queries/).

```sh
uv run --no-project python - <<'PY'
import json
import urllib.request
from pathlib import Path
query = Path('research/foundation/queries/usdc.graphql').read_text()
body = {'query': query, 'variables': {
    'chainId': 1, 'address': '0xBe53A109B494E5c9f97b9Cd39Fe969BE68BF6204'}}
request = urllib.request.Request('https://kong.yearn.fi/api/gql',
    data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
with urllib.request.urlopen(request, timeout=25) as response:
    result = json.load(response)
if result.get('errors'):
    raise SystemExit(result['errors'])
print(json.dumps(result, indent=2))
PY
```

| Query | Variables | Result |
| --- | --- | --- |
| `usdc.graphql` | `chainId`, `address` | Accounting, index head, reports |
| `pps.graphql` | `chainId`, `address`, `since` | Recent daily PPS buckets |
| `schema.graphql` | None | Fields and arguments |
| `vault-page.graphql` | `chainId`, `limit`, `offset` | Paged discovery |

Increase `offset` by the page size. Stop after a short page.
Deduplicate `(chainId, address)` across pages.
Save page counts and collection times. Live pagination is not an atomic historical snapshot.
Confirm limits through the schema and resolver sources.

## Fetch history

```sh
curl --fail-with-body --silent --show-error \
  'https://kong.yearn.fi/api/rest/timeseries/pps/1/0xbe53a109b494e5c9f97b9cd39fe969be68bf6204?components=raw'
```

| REST segment | Default component | Use |
| --- | --- | --- |
| `pps` | `humanized` | Share value; request `raw` explicitly when needed |
| `apy-historical` | `net` | Historical APY; request `weeklyNet` or `monthlyNet` for a fixed lookback |
| `apr-oracle` | `apr` | Oracle rate history |
| `tvl` | `tvl` | Cached USD TVL history |

Repeat `components` to request multiple series.
REST merges historical and recent rows by time and component.
It omits null observations. Missing dates do not mean zero values.
Numeric values can be strings.

GraphQL `timeseries` returns ascending buckets after `timestamp`.
Its limit selects the earliest matching buckets.
The captured resolver defaults to 100 rows and caps requests at 1000.
Allowed periods are `1 hour`, `1 day`, `1 week`, `1 month` and `1 year`.

Daily values average nonzero observations within buckets.
Use block reads for exact closing values.
Set a bounded query window. Check returned dates before calculating [returns](METRICS.md#share-returns).

## Inspect report events

Query `vaultReports` with the vault address and chain ID.
The REST route is `/api/rest/reports/<chainId>/<address>`.
Both implementations cap results at 1000 events without a continuation cursor.
Neither capped results nor an incomplete index establish complete history.

The captured USDC REST feed omitted newer GraphQL reports.
Use [receipt checks](ONCHAIN.md#verify-a-report) for selected events.
Complete historical studies need bounded RPC logs or a documented complete index.

## Read aggregate TVL

```sh
curl --fail-with-body --silent --show-error 'https://kong.yearn.fi/api/rest/tvl'
```

Use `?chainId=1` for one chain.
Retain the source's [coverage and overlap method](METRICS.md#tvl-and-flows) with the figure.

## Read stYFI state

```sh
curl --fail-with-body --silent --show-error 'https://styfi.yearn.fi/api/global-data'
```

Save `meta.version`, `meta.timestamp`, `meta.epoch` and `meta.blockNumber`.
Retain YFI price status, source and timestamp.
The feed's `aprBps` values are legacy previews, insufficient for current Vote Boost APR.
Use the pinned `governance-apps` reader with completed reward epochs, weights, participation, balances and valuation.
Projected epoch values are not week-over-week observations.

## Read yvUSD rates

```sh
curl --fail-with-body --silent --show-error 'https://yvusd-api.yearn.fi/api/health'
curl --fail-with-body --silent --show-error 'https://yvusd-api.yearn.fi/api/aprs'
```

Use `/api/aprs/<address>` for one vault.
Inspect `apr`, `apy`, `components`, `meta.strategies` and `computed_at`.
Retain offchain calculator sources. Locked yvUSD can add a locker bonus.
Recheck cooldown configuration before drawing withdrawal timelines.

Do not call `/api/sync`. It triggers synchronization.

## Fallbacks

[yDaemon](https://ydaemon.yearn.fi/1/vaults/all) defaults to 200 rows with `page` and `limit`.
Pagination starts at 1.
Fetch all pages before claiming complete coverage.
Its APR schema differs from Kong's.

The optional [yHelper dashboard](https://yhelper.app/) provides filtered discovery, reports and staking analytics.
Retain its filters and freshness metadata. Cohort totals describe analytics coverage, not protocol TVL.
See [verification](../verification/README.md) for collection and replay checks.
