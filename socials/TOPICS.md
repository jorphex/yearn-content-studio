# Topic recipes

Choose one lesson per post. Prepare a [claim packet](../docs/CONTENT_WORKFLOW.md) before production.

| ID | Topic / visual | Evidence | Claim limit |
| --- | --- | --- | --- |
| T01 | Vault shares / balance and value | Vault identity, two PPS observations, decimals, underlying conversion | State dates and underlying versus USD return |
| T02 | Stablecoin yields / ranking | Comparison group, vault snapshots, common historical period, TVL threshold, exclusions | Compare historical APYs; separate projections and points |
| T03 | Estimated and historical yield / two cards | Same vault's estimate, historical period, observation times | Explain the difference; avoid return guarantees |
| T04 | Vault allocation / strip | Allocator snapshot, `debts`, idle assets, strategy metadata | Use debt over total assets; verify identities and block |
| T05 | Strategy report / event animation | GraphQL event, successful receipt, deployed ABI, token decimals | Match signature, emitter and log index; separate gain, fees and refunds |
| T06 | stYFI and stYFIx / reward flow | Current docs, staking contracts, reward token | Show separate claims; stYFIx does not auto-compound |
| T07 | stYFI unstaking / timeline | Current stream duration and reset behavior | Show linear unlocking and reset after an added unstake |
| T08 | stYFI APR / component bars | Frontend calculation, completed reward epoch, participation, weights, valuation | Global-feed APR alone is insufficient |
| T09 | yvUSD / chain map | APR service, strategy debt, remote-chain metadata | Show funded strategies with positive debt |
| T10 | Locked yvUSD / withdrawal timeline | Current cooldown, withdrawal window, wrapper, bonus component | Distinguish it from the stYFI stream |
| T11 | Liquid lockers / claim or compound | Current yCRV/yYB docs, stake/vault contracts, reward assets | Explain irreversible minting and liquidity-dependent exits |
| T12 | yBOLD and ysyBOLD / yield flow | Wrapper and auto-compounder docs, contracts, share value | Bare yBOLD does not earn the auto-compounder yield |
| T13 | Curation / direct vault to allocator | Current Morpho vaults, markets, wrappers, fee layers | Separate curation and vault TVL; avoid overlap |
| T14 | TVL / composition | Fixed product set, categories, valuation time, overlap method | Label the denominator; filtered coverage is not protocol TVL |
| T15 | Lifetime earnings / history | Dataset release, pricing coverage, incident rules, cutoffs, source revision | Gross P&L is not treasury revenue or depositor net earnings |
| T17 | Keepers / strategy automation | Strategy writing guide and vault management docs; TKS and Gelato naming | Mechanics only; no claim about current operator status |
| T18 | Fees per report / fee only on gains | `StrategyReported` gain and fee fields, catalog fee basis points, one vault snapshot at a block | Match the fee to the reported gain; state token units and time |
| T19 | One vault, several lanes / blend versus best lane | Strategy names, status, per-strategy realized APY and debt in one snapshot | A blend is not the best lane; an inactive lane holds no debt |
| T23 | stYFI promo / yield on yield | Post J packet: dashboard max estimate, yvUSDC snapshot, claim events | Rates are estimates; the reward token is yvUSDC, not raw USDC |

## Existing evidence

| Topics | Starting evidence |
| --- | --- |
| T01, T03, T05 | [USDC example](../research/foundation/README.md) |
| T06, T07 | Captured staking docs and contracts |
| T08 | stYFI intro evidence in the Post F packet: `socials/drafts/post-f-styfi/evidence/`; governance follow-up evidence in the Post G packet: `socials/drafts/post-g-styfi-gov/evidence/` |
| T09, T10 | Captured yvUSD API responses and docs; plus the 2026-11-05 dashboard snapshot in the T09 packet |
| T11 | Post I packet evidence: `socials/drafts/post-i-lockers/evidence/` |
| T12 | Post H packet evidence: `socials/drafts/post-h-ybold/evidence/` |
| T18, T19 | Live reads on 2026-11-14: Kong catalog details for yvUSDC-1, yvWETH-1 and yvWETH-2; dashboard changes and reports feeds. Capture into a packet before production |
| T23 | Post J packet evidence: `socials/drafts/post-j-styfi-promo/evidence/` |

Other topics need focused collection.
Apply the [comparison rules](../research/METRICS.md#yield-comparisons) and [final check](../docs/CONTENT_WORKFLOW.md#final-check).
Use a mechanics explainer when numeric evidence is incomplete.

## Planned posts

Ten short films share one evidence base; each carries one lesson.

| Post | Topic and lesson | Format | Status |
| --- | --- | --- | --- |
| A — One deposit, many strategies | T04: the vault allocates deposits to strategies as debt | 1080 × 1080 film, 18 s | Posted 2026-11-01: `socials/posted/`, release record `socials/posted/a-allocation-copy.md` |
| B — Who runs the robots | T17: keepers report and tend strategies; TKS and Gelato | 1080 × 1080 film, 12 s | Posted 2026-11-02: `socials/posted/`, release record `socials/posted/b-keepers-copy.md` |
| C — Harvest day | T05: a report event, fees and the profit unlock to depositors | 1080 × 1080 film, 15 s | Posted 2026-11-03: `socials/posted/`, release record `socials/posted/c-harvest-copy.md` |
| D — Where yvUSD earns | T09: yvUSD earns through six funded strategies; one earns on another network | 1080 × 1080 film, 15 s | Posted 2026-11-05: `socials/posted/`, release record `socials/posted/d-chainmap-copy.md` |
| E — The 14-day lock | T10: Locked yvUSD pays the bonus for a committed withdrawal timeline, 14 days then a 5-day window | 1080 × 1080 film, 10 s | Posted 2026-11-06: `socials/posted/`, release record `socials/posted/e-cooldown-copy.md` |
| F — stYFI intro | T06/T08: Yearn's revenue flows to YFI stakers; two paths at one APR scale | 1080 × 1080 film, 8 s | Posted 2026-11-07: `socials/posted/`, release record `socials/posted/f-styfi-copy.md` |
| G — stYFI governance | T06 follow-up: 90% of revenue to stakers, stake 1:1, vote, earn with the 2.5x boost | 1080 × 1080 film, 10 s | Posted 2026-11-08: `socials/posted/`, release record `socials/posted/g-styfi-gov-copy.md` |
| H — yBOLD earns | T12: BOLD parked in Liquity's Stability Pools; bare yBOLD stays 1.00, staked ysyBOLD compounds | 1080 × 1080 film, 10 s | Posted 2026-11-10: `socials/posted/`, release record `socials/posted/h-ybold-copy.md` |
| I — Liquid lockers | T11: yCRV for Curve and yYB for Yield Basis; the locked token stays put, the locker token trades | 1080 × 1080 film, 10 s | Posted 2026-11-11: `socials/posted/`, release record `socials/posted/i-lockers-copy.md` |
| J — stYFI promo | T23: stake YFI, earn stables; the reward token is a Yearn USDC vault share, so rewards earn too | 1080 × 1080 film, 10 s | Posted 2026-11-17: `socials/posted/`, release record `socials/posted/j-styfi-promo-copy.md` |
| K — Locked yvUSD rate promo | USDC enters a lock and flips into the official yvUSD seal | 1080 × 1080 film, 4 s | Posted 2026-11-25. [Release K](posted/k-locked-yvusd-promo.md) |
| L — BOLD NUMBERS | Staked yBOLD closes on its official icon and the annualized seven-day rate | 1080 × 1080 film, 4 s | Posted 2026-11-26. [Release L](posted/l-ybold-rate-promo.md) |
| M — USDS-1 rate promo | Estimated APY, the official USDS mark, and the Spark and Grove strategies | 1080 × 1080 film, 4 s | Posted 2026-11-27. [Release M](posted/m-usds-rate-promo.md) |
| N — yvSWAN rate promo | Estimated APY and a lit SWAN coin. The caption flips to Only on Yearn | 1080 × 1080 film, 4 s | Posted 2026-11-27. [Release N](posted/n-yvswan-rate-promo.md) |

Posts A and B use the foundation study and pinned developer docs; no new collection needed.
Post C reuses the verified report receipt from the foundation study.
Post E reads the wrapper parameters directly onchain (block 26347417) and reuses the T09 dashboard snapshot for the rate pair.
Refresh live vault values under the [freshness policy](../research/SOURCES.md#freshness-policy) before each final render.
