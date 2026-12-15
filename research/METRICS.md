# Metric definitions

Record the field, units and observation time with each value.
Preserve null values. Unknown values are not zero.

| Metric | Field or method | Units | Limit |
| --- | --- | --- | --- |
| Identity | `chainId`, `address`, `apiVersion` | Chain and contract | Names and symbols are insufficient |
| Product TVL | List `tvl` | USD | Nested products can overlap |
| Snapshot TVL | `tvl.close`, `tvl.blockTime` | USD and seven-day bucket start | Bucket time does not establish observation freshness |
| Aggregate TVL | `/api/rest/tvl` | USD | Source-defined coverage and overlap deductions |
| Estimated yield | `performance.estimated.apr`, `apy`, `type`, `components` | Reported annual rates | Retain type, gross fields and components |
| Oracle yield | `performance.oracle.netAPR`, `netAPY` | Decimal annual rates | Keep separate from specialized estimates |
| Historical yield | `performance.historical.weeklyNet`, `monthlyNet` | Annualized APY | Not weekly or monthly return |
| Selected historical APY | `apy.net` | Annualized APY | Selected lookback varies by chain and available data |
| Share value | `pricePerShare()` | Underlying base-unit scale per whole share | Check share and asset decimals |
| Assets | `totalAssets()` | Underlying base units | Accounting value, not idle liquidity |
| Allocation ratio | `totalDebt / totalAssets` | Fraction | Strategy allocation, not borrower utilization |
| Idle assets | `totalIdle` | Underlying base units | Not a withdrawal guarantee |
| Fees | `fees.managementFee`, `performanceFee` | Basis points | Configuration, not collected fees |
| Report gain/loss | `StrategyReported` fields | Underlying base units | Accounting output, not company revenue |
| Report USD values | `gainUsd`, `lossUsd`, `priceSource` | Report-time USD estimate | Retain price source and coverage |
| stYFI preview rates | `current.aprBps`, `projected.aprBps` | Basis points | Insufficient for current Vote Boost APR |
| YFI price | `global.yfi.priceCts` | USD cents | Retain time and stale-price status |
| stYFI rewards | `global.rewards`, component `rewards` | Feed-specific integer scale | Check producer normalization |
| yvUSD rates | `/api/aprs` record `apr`, `apy` | Decimal annual rates | Cached debt-weighted estimate; retain component sources |
| Lifetime earnings | Adjusted report P&L | Historical USD | Gross output, not depositor net return |
| GraphQL index-head time | `latestBlocks.blockTime` | Milliseconds | Report and PPS times use seconds |

List `tvl` is a number. Snapshot `tvl` is an object.
`totalAssets`, `totalDebt` and `totalIdle` use underlying token base units.

## Rate conversions

```text
displayed_percent = decimal_rate * 100
displayed_percent = basis_points / 100
decimal_rate = basis_points / 10000
percentage_point_change = (new_decimal_rate - old_decimal_rate) * 100
relative_percent_change = (new_decimal_rate / old_decimal_rate - 1) * 100
```

A change from 4% to 5% is one percentage point, or a 25% relative increase.
Do not calculate relative change from zero.

## Share returns

```text
period_return = end_share_value / start_share_value - 1
annualized_apy = (1 + period_return) ** (seconds_per_year / elapsed_seconds) - 1
```

Use actual elapsed time. State the annualization convention.
Kong's captured historical helper uses 365.2425 days.
The stYFI APR reader uses 365 days.

Use exact block reads for exact endpoint returns.
The sample analyzer measures ratios between daily buckets with exact seven-day or thirty-day endpoints.
Missing endpoints produce unavailable results.
Include underlying USD prices for USD returns and underlying conversions for nested wrappers.

Prefer `convertToAssets(shares)` for ERC-4626 position values at a specified block.
Check underlying decimals before scaling reports.
Share decimals can differ from asset decimals in arbitrary ERC-4626 implementations.
See [verification limits](../verification/README.md#research-checks) for the archived V3 equality rule.

Treat V2 and V3 accounting separately.
A constant token balance does not establish constant value.
Profit unlocking can change share value between reports.
Retain negative observations when source displays clamp rates.

## Yield comparisons

Keep estimated APR, estimated APY, historical APY, incentive APR and points separate.
Specialized estimates can exist without oracle rates.
Use frontend calculation rules for combined estimates and incentives.
Do not add APYs as APR components.
Do not deduct fees again from documented net rates.

Unpriced points are not cash yield. Compounding depends on implementation and timing.

Compare the same metric, period, asset exposure, chain policy and observation date.
State the comparison group and minimum TVL threshold.
Report exclusions, unavailable yields and the eligible count.
The candidate CSV identifies research targets, not publication-ready rankings.

APY bands require a historical series.
Week-over-week changes require two dated observations, not current and projected epoch values.
A filtered leader does not establish the best vault across Yearn.

## TVL and flows

`tvl.blockTime` marks a seven-day sparkline bucket's start.
Its `close` is the latest qualifying value within that bucket.
The observation time is unavailable.
Use timestamped valuation evidence or block-pinned reads to establish observation freshness.
Cache refresh time alone is insufficient.

Do not sum allocators, their strategies and wrapped shares into one protocol total.
Kong deducts recognized overlaps. This does not prove all overlaps are resolved.
Its V3 aggregate excludes records that are both hidden and retired.
The editorial filter excludes either flag.

TVL change includes price movements, yield, flows and coverage changes.
Measure net flows from decoded deposits and withdrawals within explicit bounds.
Indexed vault counts do not establish active markets or users.
Unique addresses do not equal people. Routers and aggregators can represent many users.
Sampled deposit history cannot establish lifetime users or complete volume.

## Earnings and fees

Lifetime earnings aggregates adjusted, priced strategy P&L within a defined historical universe.
It excludes unpriced reports and does not deduct fees.
Missing prices do not imply zero economic output.

Retain the dataset release, cutoffs, pricing policy, incident adjustments and source revision.
Avoid counting nested economic gains twice.
Use the [published methodology](https://docs.yearn.fi/developers/data-services/metrics/lifetime-earnings).

Accountant fees can represent asset-equivalent share issuance, not treasury cash transfers.
Keep protocol fees, strategist fees, refunds and depositor returns separate.
