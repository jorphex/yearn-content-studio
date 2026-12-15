# Verification

Run the [handoff checks](../docs/HANDOFF.md) with `make public-check`.
Run full checks with local inputs:

```sh
make check
```

This checks the directory map, asset hashes, documentation, research and TypeScript.

| Path | Contents |
| --- | --- |
| `work/` | Regenerated check outputs |
| `research-review.json` | Link, query, claim and evidence review |
| `research-e2e.json` | Repeatable research checks and code hashes |
| `docs-density.json` | Documentation counts, readability checks and preservation hashes |
| `preservation.json` | Hashes for releases, team archives, and evidence |
| [`releases/`](releases/README.md) | Saved reports for posted media |

## Research checks

```sh
make research-check
```

The checks run offline against saved evidence and transport fixtures.
They compare five regenerated artifacts with [version 3](../research/foundation/data/2026-11-01-complete-v3/).
Results go to `work/research/foundation/`.
The report is `research-e2e.json`.

Coverage includes collection failures, report identity, token scales, protected paths, return windows, estimates and freshness.
Both earlier analyzers replay against their preserved tables.
The report records code hashes and checks that historical files remain unchanged.

`verification.json` records the manifest hash, analyzer hash and onchain results.
`verification.ok` covers integrity and accounting checks. Inspect freshness statuses and warnings separately.
Replay assesses capture-time age. It does not establish current publication readiness.

The archived capture has a matched vault decimals read without a direct underlying-token decimals read.
Its V3 allocator uses the underlying token's decimals for vault shares.
Version 3 labels this checked rule as the archived scaling basis.
New onchain captures read the underlying token's decimals directly at the same block.
This equality rule does not apply to arbitrary ERC-4626 implementations.

One receipt verifies one event. Other exported reports remain indexed observations.
TVL observation freshness stays unknown when only the weekly bucket start is exposed.
Missing return endpoints produce unavailable values and warnings.

## Source updates

The collector uses tested source-code pins and live API data by default.
Add `--refresh-repos` to the [collection command](../research/foundation/README.md#capture-new-evidence) to resolve current GitHub branches.
Review implementation changes before updating catalog pins.
GitHub's anonymous rate limit can block this step.
Repository HEAD does not prove deployed behavior.

New manifests record planned and missing request IDs.
Malformed responses and aborted collections remain incomplete.
Received failure bodies remain in the capture.
Public RPC providers can reject historical reads or impose rate limits.
Retain those failures as evidence.

## Preserved analyses

| Version | Contents |
| --- | --- |
| [Original](../research/foundation/data/2026-11-01-complete/) | Initial tables and verification |
| [Version 2](../research/foundation/data/2026-11-01-complete-v2/) | Estimated-yield coverage and freshness corrections |
| [Version 3](../research/foundation/data/2026-11-01-complete-v3/) | Collection, scaling, report, path and return-window validation |

Corrected versions include `provenance/analyze.py` and its hash.
The original capture, captured tools and earlier tables remain unchanged.
Never rewrite preserved evidence to make a check pass.

## Retained attempts

These paths are within `research/foundation/snapshots/`.

| Capture | Result |
| --- | --- |
| `2026-11-01/` | Incomplete: PublicNode rejected historical contract reads |
| `2026-11-01-verified/` | Incomplete: GitHub blocked two repository head requests after rate limiting |
| `2026-11-01-complete/` | Complete: pinned sources, live APIs and matched-block verification |
| `2026-11-01-query-check/` | Two live GraphQL pages with distinct vault identities |
