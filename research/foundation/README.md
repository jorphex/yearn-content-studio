# Foundation study

Use this Ethereum USDC-1 example to collect and verify Yearn evidence.
The capture finished on 2026-11-01 at 06:15:41 UTC.
Refresh present-tense claims under the [freshness policy](../SOURCES.md#freshness-policy).

| Path | Use |
| --- | --- |
| [FINDINGS.md](FINDINGS.md) | Findings, conflicts and evidence limits |
| [sources.json](sources.json) | Endpoints and tested commit pins |
| [queries/](queries/) | GraphQL requests |
| [collect.py](collect.py) | Collection |
| [analyze.py](analyze.py) | Offline verification |
| [Completed capture](snapshots/2026-11-01-complete/) | Raw responses, provenance and manifest |
| [Current tables](data/2026-11-01-complete-v3/) | Derived data and verification |
| [Example claim](example-claim.json) | Historical report claim with receipt evidence |
| [Verification guide](../../verification/README.md) | Checks, archived versions and retained attempts |

The capture includes 71 responses, 295 documentation records and eleven repositories.
Its vault list contains 953 records across eleven chain IDs.
Of these, 53 pass the editorial filter.
These counts describe coverage, not active products, users or complete protocol activity.

## Capture new evidence

Use a new output directory. The collector refuses to overwrite an existing directory.

```sh
uv run --no-project python research/foundation/collect.py \
  --output-dir research/foundation/snapshots/NEW-UTC-CAPTURE \
  --rpc-url https://eth-pokt.nodies.app
```

Omit `--rpc-url` for API-only collection.
Check `complete`, `planned_source_ids`, `missing_source_ids` and each response status in the manifest.
API-only evidence cannot establish direct contract or receipt verification.

The default uses pinned code and live data endpoints.
See [source updates](../../verification/README.md#source-updates) to refresh code references.

## Analyze a capture

Write results outside the preserved capture.

```sh
uv run --no-project python research/foundation/analyze.py \
  --snapshot research/foundation/snapshots/NEW-UTC-CAPTURE \
  --output-dir verification/work/research/NEW-UTC-CAPTURE
```

The analyzer supports this USDC example. Use [API recipes](../API.md) for other vaults.

## Check saved results

```sh
make research-check
```

For direct comparison:

```sh
uv run --no-project python research/foundation/analyze.py \
  --snapshot research/foundation/snapshots/2026-11-01-complete \
  --output-dir verification/work/research/foundation \
  --expected-dir research/foundation/data/2026-11-01-complete-v3
```

Inspect freshness statuses and warnings separately from `verification.ok`.
The [verification guide](../../verification/README.md#research-checks) explains the checked scope and archived decimals evidence.
