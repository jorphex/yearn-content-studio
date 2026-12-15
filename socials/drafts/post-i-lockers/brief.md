# Post I brief — yLockers: locked, still liquid

Topic [T11](../../TOPICS.md). Lesson: yLocker tokens are not redeemable for the locked token; they stay liquid through DEX markets.

## Angle (user request)

Show a different product family. Promo first, explainer second: lead with the vault rate, then the lock trade-off.

## Beats

1. Hook, frames 2-52: `16.01% realized 30d` big, `On locked CRV, still liquid`. No periods.
2. Card `CURVE + YIELD BASIS`, frames 56-136. Left: veCRV · veYB locked up to 4 years, cannot be transferred, no early exit. Right: yCRV · yYB minted 1:1, tradable on any DEX, never redeemable. No chips.
3. Earn paths, frames 142-206: the Boosted Staker pays weekly crvUSD with boost up to 2.5x. The auto-compounder claims weekly and buys more yCRV or yYB. No chips.
4. Card `SAME PLAYBOOK, TWO MARKETS`, frames 212-300: yCRV (Curve / CRV) 16.01% 30d realized, 24.33% 7d realized, 87.5% of supply staked. yYB (Yield Basis / YB) 61.76% est APY (oracle), 14.27% 30d realized, 52.4% of supply staked. Stamp `yearn.fi`.

Timing holds the last card longest. Beats run 1.9 s, 2.9 s, 2.4 s, then 2.9 s. The final card settles by frame 242 and holds 1.9 s to the cut.

## Claim limits kept

- Headline rate is 30-day realized on yvyCRV, asset-denominated. Label says realized.
- All figures are as of 2026-11-11 04:18 UTC (blocks 26389089, 26389015, 26389241). Rates drift 3-12 bps per 90 minutes.
- yvyCRV has no catalog estimate; do not print an "est APY" for it.
- yvyYB 61.76% is an oracle estimate on $121k TVL; keep the est label and the 30d realized row beside it.
- yYB belongs to Yield Basis, not Curve. Name both markets on the card; crvUSD rewards cover both.
- No redemption claim: yCRV cannot be unwrapped. Exit is a DEX swap at market price.
- Boost claims stay at the documented cap and timing (2.5x, under four weeks, first week unpaid).

## Release plan

Film `yearn-lockers-v1.mp4`, entry `lockers`, 10 s, palette frame 299, sha256 `20b645b77c6539baa01e33f21f92e1de5533e6369e593726b19f170b93db8c01`. Landing link for tweets: `https://yearn.fi/vaults/1/0x27B5739e22ad9033bcBf192059122d163b60349D` (yvyCRV). Secondary: `https://yearn.fi/vaults/1/0x1F6f16945e395593d8050d6Cc33e4328a515B648` (yvyYB) or `https://ycrv.yearn.fi`.
