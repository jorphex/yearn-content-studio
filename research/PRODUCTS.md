# Product research routes

Select sources here. Recheck availability and deployed configuration for each brief.
Reviewed: 2026-11-01.

| Product or topic | Verified starting point | Data route | Content qualification |
| --- | --- | --- | --- |
| V3 multi-strategy vaults | [V3 overview](https://docs.yearn.fi/getting-started/products/yvaults/v3) | Kong list, snapshot, debts, reports and PPS | Identify the allocator and its underlying asset |
| Tokenized strategies | [V3 development](https://docs.yearn.fi/developers/v3/overview) | Exact strategy snapshot and matching source | A strategy can be a standalone ERC-4626 vault |
| V2 vaults | [V2 overview](https://docs.yearn.fi/getting-started/products/yvaults/v2) | Version-specific Kong fields and V2 ABI | Historical and current lifecycle states vary |
| yvUSD | [Product overview](https://docs.yearn.fi/getting-started/products/yvaults/yvusd) | Specialized APR service, strategy metadata and contract reads | Cross-chain exposure adds bridge, duration and possible leverage risks |
| Locked yvUSD | [Cooldown vault](https://docs.yearn.fi/developers/yvusd/locked-yvusd) | APR components and deployed cooldown parameters | Cooldown plus withdrawal window differs from stYFI's linear stream |
| stYFI / stYFIx | [Governance staking](https://docs.yearn.fi/contributing/governance/styfi) | Global feed, official APR reader and reward contracts | stYFI retains direct governance; stYFIx delegates voting |
| veYFI migration | [Migration guide](https://docs.yearn.fi/contributing/governance/migrating-from-veyfi) | Migration dashboard and exact deployment sources | Legacy mechanics do not describe current staking automatically |
| yCRV / yvyCRV | [yCRV overview](https://docs.yearn.fi/getting-started/products/ylockers/ycrv/overview) | Product UI, addresses, boosted staker and vault data | yCRV cannot be redeemed for locked CRV; market exit depends on liquidity |
| yYB / yvyYB | [yYB overview](https://docs.yearn.fi/getting-started/products/ylockers/yyb/overview) | Product UI, addresses, boosted staker and vault data | yYB cannot be redeemed for locked YB |
| yBOLD / ysyBOLD | [yBOLD overview](https://docs.yearn.fi/getting-started/products/yvaults/yBold) | Exact wrapper and auto-compounder contracts | Bare yBOLD and yield-bearing ysyBOLD are different positions |
| Morpho curation | [Curation overview](https://docs.yearn.fi/getting-started/products/curating/morpho-curating) | Yearn docs, exact Morpho vault, underlying markets and incentive sources | Direct curated vaults differ from Yearn strategies and allocator vaults |
| yTranche | [YIP-91](https://docs.yearn.fi/contributing/governance/yips/yip-91) | Vote, [contract repository](https://github.com/yearn/ytranche), verified controllers and tranche APIs | Passed governance does not establish a live deployment |
| Earnings and fees | [Lifetime earnings](https://docs.yearn.fi/developers/data-services/metrics/lifetime-earnings) | Published `yearn-metrics` datasets and release metadata | Gross accounting output differs from treasury revenue |
| Security and roles | [Security documentation](https://docs.yearn.fi/developers/security) | Version-specific audit, roles and deployed configuration | An audit does not guarantee safety |

## Mechanics

stYFI and stYFIx distribute separately claimable yvUSDC rewards.
stYFIx does not auto-compound them.
Unstaking starts a 14-day linear stream. Adding an unstake resets the combined stream.
Privileged withdrawal paths can differ.

Locked yvUSD wraps yvUSD shares.
Management can change its cooldown and withdrawal window.
Check current values before drawing timelines. See [captured values](foundation/FINDINGS.md#f08-yvusd-needs-specialized-rates-and-configuration-checks) for the historical example.

For yCRV or yYB, identify the staking contract or auto-compounding vault.
Record its reward asset. Market exits depend on liquidity.

Only ysyBOLD accrues the auto-compounder yield. Bare yBOLD does not.

## Legacy material

Current documentation places yETH under deprecated products.
Use veYFI and dYFI guidance for legacy migration research.
yPrisma documentation also includes legacy material.
Confirm current product status before promotion or tutorials.

For a new topic, follow the [content workflow](../docs/CONTENT_WORKFLOW.md).
Use deployed evidence for launch claims and explicit dates for historical claims.
