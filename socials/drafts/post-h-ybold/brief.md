# Post H brief — yBOLD: 5.59% est APY on an ETH-backed stablecoin

Topic [T12](../../TOPICS.md). Lesson: bare yBOLD does not earn the auto-compounder yield.

## Angle (user request)

Promote the yBOLD vault rate. Lead with the APY, back it with the ETH-collateral hook and the liquidation mechanics. T12 lesson stays as the fine print: bare yBOLD does not earn.

## Beats

1. Hook: "5.59% est APY. On an ETH-backed stablecoin."
2. The earn path: BOLD -> yBOLD -> ysyBOLD; 1 yBOLD = 1 BOLD, redeemable anytime, no fees.
3. Why the yield exists: liquidations at ~5% discount + 75% of borrower interest; rebalances every 30 minutes.
4. Rates: est APY 5.59%, realized 7d 5.59%, realized 30d 5.05%; note "1 ysyBOLD already redeems 1.103017 yBOLD onchain"; chip "bare yBOLD earns 0". Close: yearn.fi.

## Evidence

- `evidence/docs-ybold.md` — Yearn yBOLD page quotes
- `evidence/liquity-bold.md` — BOLD backing quotes
- `evidence/kong-ybold.json` — APY/TVL figures
- `evidence/onchain-reads.json` — convertToAssets reads, blocks 26383663/26383665

## Limits

No forward rate promise; share value growth is historical; backing is protocol collateral, not a $1 guarantee.

## Release plan

Film `yearn-ybold-v1.mp4` (sha256 12ec988451970b44d6bb5125da19e78e9671618d469c9742e76021751aca4775, rendered 2026-11-10), entry `ybold`, 10 s, palette frame 299. Landing: https://yearn.fi. Keep tweet copy simple; recount before closeout.
