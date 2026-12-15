# Release H — yBOLD

Posted 2026-11-10 on the Yearn account by J, with the film attached.
Film: `yearn-ybold-v1.mp4`, 1080 × 1080 at 30 fps, 10 s (300 frames); poster at `poster-ybold.png` (palette frame 299).
Link in the post opens the yBOLD vault page at https://yearn.fi/vaults/1/0x9F4330700a36B29952869fac9b33f45EEdd8A3d8.

## Copy

The posted copy is J's remix of Option B from [tweets.md](../drafts/post-h-ybold/tweets.md), with the vault link instead of the generic landing.

> BOLD, the ETH-backed stablecoin, parked in Liquity's Stability Pools. Stake @yearnfi's yBOLD for 5.59% APY.
>
> https://yearn.fi/vaults/1/0x9F4330700a36B29952869fac9b33f45EEdd8A3d8

## Claims

Grounding: [claim-packet.json](../drafts/post-h-ybold/claim-packet.json) claims backing, wrapper, yield-sources and compounder.
"BOLD, the ETH-backed stablecoin" follows Liquity's own copy: BOLD is over-collateralized and backed only by WETH, wstETH and rETH, redeemable for $1-worth of protocol collateral.
"parked in Liquity's Stability Pools" is the yBOLD wrapper: 1 yBOLD = 1 BOLD, onchain convertToAssets(1e18) = 1e18 at block 26383665.
"5.59% APY" is ysyBOLD's rate from the Kong catalog 2026-11-10T09:37Z: est APY 5.59% (yearn_ui.ybold_max_staked_oracle_weekly), realized 7d 5.59%, realized 30d 5.05%. The tweet states the est figure without the est label; the film and packet label it est.
The film's rates beat shows the same figures plus the onchain compounding note: 1 ysyBOLD redeems 1.103017 yBOLD (convertToAssets at block 26383663), and the chip "bare yBOLD earns 0" carries the T12 lesson: bare yBOLD does not accrue yield, only staked yBOLD does.

## Notes

No rate drift inside the render window; the film was rendered from the same Kong pull (2026-11-10T09:37Z) and onchain reads (09:38Z) that ground the packet.
Exits, risks and the 30-minute rebalance stay in the packet and film, not the tweet.
Preservation hashes for this release are in [verification/preservation.json](../../verification/preservation.json).
