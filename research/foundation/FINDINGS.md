# Foundation findings

These findings describe the completed 2026-11-01 capture.
Use [summary.json](data/2026-11-01-complete-v3/summary.json) for full values and freshness statuses.
Use [verification.json](data/2026-11-01-complete-v3/verification.json) for corrected repeatable checks.
The [original analysis](data/2026-11-01-complete/) remains preserved.

## F01: public data supports repeatable research

The completed capture saved 71 successful responses and checked 78 hashed files.
It includes source files from eleven repositories and 295 documentation records.
Each request retains its URL, body, retrieval times and selected response headers.
The manifest also records tested repository commits.

Evidence: [manifest](snapshots/2026-11-01-complete/snapshot-manifest.json), [source catalog](sources.json).

The capture is a research foundation. It is not an exhaustive Yearn data warehouse.
Its report and accounting checks concern one Ethereum vault.

## F02: discovery needs explicit lifecycle filters

The Yearn-origin list returned 953 records across eleven chain IDs.
The editorial filter selected 53 visible, non-retired records with Yearn inclusion and at least $100,000 TVL.
Hidden and retired records also appear in the unfiltered response.

Evidence: [vault response](snapshots/2026-11-01-complete/evidence/kong-list.json), [derived rows](data/2026-11-01-complete-v3/vaults.csv).

These counts do not establish active vaults or current deposit availability.
Hydrate selected vaults and check their interfaces before promotion.

## F03: indexed USDC accounting matched direct reads

The sample is Ethereum USDC-1 at `0xBe53A109B494E5c9f97b9Cd39Fe969BE68BF6204`.
Direct reads matched the snapshot at block `26317916`.
The checks covered underlying asset, decimals, total assets, total supply and price per share.

```text
block hash: 0x18824634afa2dc3dbdf8840286b2ce89907e7564a2e46032419082573e1c479a
totalAssets raw: 18436121683885
totalSupply raw: 16409476018075
pricePerShare raw: 1123504
asset decimals: 6
```

Evidence: [snapshot](snapshots/2026-11-01-complete/evidence/usdc-snapshot.json), [RPC reads](snapshots/2026-11-01-complete/evidence/rpc/).

These reads verify state at one block.
They do not guarantee future return, liquidity or source freshness for other vaults.

## F04: REST and GraphQL report freshness differed

GraphQL returned 405 sample-vault reports. REST returned 349.
GraphQL's newest report occurred on 2026-11-01 at 03:04:47 UTC.
REST's newest report occurred on 2026-05-24 at 06:18:35 UTC.

The November event matched a successful onchain receipt, including its signature, strategy, log index and economic values.

```text
transaction: 0xfde0f2b559ee55ef20d9f0fd0df67e3f2f535b4d8e71532df7581f875a5493b2
block: 26317111
log index: 130
gain raw: 3253600952
loss raw: 0
total fees raw: 325360095
underlying decimals: 6
gain in USDC units: 3253.600952
```

Evidence: [GraphQL](snapshots/2026-11-01-complete/evidence/usdc-graphql.json), [REST](snapshots/2026-11-01-complete/evidence/usdc-reports-rest.json), [receipt](snapshots/2026-11-01-complete/evidence/rpc/report-receipt.json).

Use GraphQL plus receipt checks for this example.
The observation does not prove every REST feed is stale.
Neither endpoint's bounded results prove complete historical coverage.
Reported gain is accounting output. It is not treasury revenue or a personal realized return.

## F05: source scales and time units differ

The sample vault and underlying USDC both use six decimals.
Kong fee configuration uses basis points.
The stYFI global feed uses basis points for preview rates and USD cents for YFI price.
GraphQL index-head times use milliseconds. Report and PPS times use seconds.

Evidence: [live schema](snapshots/2026-11-01-complete/evidence/kong-schema.json), [stYFI feed](snapshots/2026-11-01-complete/evidence/styfi-global.json), pinned API source files.

Normalize explicitly. Do not infer reward-feed scales solely from the reward token's native decimals.

## F06: stYFI preview rates cannot supply the current headline

The feed was schema version 3 and epoch 19 during capture.
Its legacy preview rate fields omit the newer frontend's complete Vote Boost calculation.
The captured frontend documentation explicitly separates these calculations.
The analysis therefore leaves `headline_apr` unavailable.

Evidence: [Vote Boost calculation](snapshots/2026-11-01-complete/evidence/repos/governance-apps/docs/apps/styfi/vote-boost-apr.md.txt), [APR reader](snapshots/2026-11-01-complete/evidence/repos/governance-apps/lib/clients/styfi/apr-onchain.ts.txt).

Do not publish a current headline using `styfi.current.aprBps` or `styfix.current.aprBps` alone.
Do not use projected epoch previews as week-over-week changes.
The captured staking documentation also confirms separately claimable rewards and no stYFIx auto-compounding.

## F07: stYFI middleware references disagree

The documentation address table lists `0xc32bd1A70e831c43956Ff2f5F23f2Ee45a04C020` as staking middleware.
The captured contract deployment file labels that address `OLD_STAKING_MIDDLEWARE`.
It lists `0x24b267AA3946209ca19231d0f17110577be00A86` as `STAKING_MIDDLEWARE`.

Evidence: [address documentation](snapshots/2026-11-01-complete/evidence/repos/yearn-devdocs/docs/developers/addresses/styfi-contracts.md.txt), [deployment file](snapshots/2026-11-01-complete/evidence/repos/stYFI/deployment.json.txt).

This is a documented source disagreement.
The foundation did not verify the live middleware hook or current permissions.
Read the deployed staking hook before using either address for a current middleware claim.

## F08: yvUSD needs specialized rates and configuration checks

The service returned separate yvUSD and Locked yvUSD records.
Both records were computed at 05:57:15 UTC.
Their estimated APRs were approximately 6.7952% and 9.1956% respectively.
Their estimated APYs were approximately 7.0280% and 9.6253% respectively.
The Locked record reported a 14-day cooldown and a five-day withdrawal window.

Evidence: [APR response](snapshots/2026-11-01-complete/evidence/yvusd-aprs.json), [health response](snapshots/2026-11-01-complete/evidence/yvusd-health.json).

These are cached API observations. The foundation did not independently verify each strategy APR or cooldown parameter.
Some strategies use offchain calculators.
Refresh rates and contract configuration before using them in a new film.

## F09: aggregate TVL differs from product coverage

Kong's aggregate endpoint reported approximately $146.806 million during capture.
Its implementation deducts recognized wrapper and strategy overlaps.
Its lifecycle policy differs from the editorial candidate filter.

Evidence: [aggregate response](snapshots/2026-11-01-complete/evidence/kong-tvl.json), [aggregation source](snapshots/2026-11-01-complete/evidence/repos/kong/packages/web/app/api/rest/tvl/aggregate.ts.txt).

Attribute this figure to Kong's aggregation method and capture time.
Do not equate it with a dashboard cohort total or a summed discovery list.
This study did not reconcile every overlap or another provider's protocol universe.

## F10: reference material needs product-status checks

Current documentation routes yETH through deprecated products.
Legacy veYFI and dYFI explanations coexist with current stYFI guidance.
The lifetime-earnings page describes gross reported P&L with historical pricing and incident adjustments.

Evidence: [documentation capture index](snapshots/2026-11-01-complete/evidence/docs-manifest.json), [product routes](../PRODUCTS.md).
The captured text corpus is a local input.

Do not promote legacy mechanics as current behavior.
Do not relabel lifetime earnings as treasury revenue or depositor net return.

## F11: corrected field coverage and timestamp interpretation

The corrected analyzer retains specialized estimates separately from oracle yields.
The original capture contains 22 editorial candidates with estimates and no oracle value.
These estimates remain available in the corrected CSV with their types and components.

Snapshot `tvl.blockTime` is a seven-day bucket start.
It does not identify the actual observation time of `tvl.close`.
The corrected analysis therefore reports unknown TVL observation freshness.

Evidence: [corrected tables](data/2026-11-01-complete-v2/), [Kong bucket implementation](https://github.com/yearn/kong/blob/4738975b80dd6a2ed73258c86aab280dfa9d9d0c/packages/ingest/db.ts#L176).

Cache refresh checks use the one-hour editorial threshold.
Nested accounting, APY, staking and specialized-rate observation times receive separate checks.
These checks flag stale, missing, malformed and future times.
Integrity success does not establish publication freshness.

## F12: stricter collection and report validation

Version 3 preserves the original economic observations while adding validation checks.
All indexed report rows must match Ethereum, the selected vault and `StrategyReported`.
Exported rows retain chain, vault and event identities.

The archived capture contains a matched vault decimals read, without a direct underlying-token decimals read.
Its validated V3 allocator invariant ties the underlying scale to that read.
The verification artifact states this basis explicitly.
New captures also read the underlying token's decimals directly.

The saved seven-day and thirty-day windows have exact endpoint buckets.
Missing endpoints now yield unavailable results and warnings.
Overlapping output and reference paths are rejected before writing.
Malformed responses and aborted collections leave incomplete manifests.

Evidence: [version 3 tables](data/2026-11-01-complete-v3/), [E2E report](../../verification/research-e2e.json).
The original capture and both previous analysis versions remain unchanged.
