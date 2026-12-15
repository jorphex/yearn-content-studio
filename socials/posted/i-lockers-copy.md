# Release I — yLockers (yCRV and yYB)

Posted 2026-11-11 on the Yearn account by J, with the film attached.
Film: `yearn-lockers-v1.mp4`, 1080 × 1080 at 30 fps, 10 s (300 frames); poster at `poster-lockers.png` (palette frame 299).
Link in the post opens the generic vault list at https://yearn.fi/vaults, not a single vault page.

## Copy

The posted copy is J's remix of Option H from [tweets.md](../drafts/post-i-lockers/tweets.md), with the handle moved into the first line and a generic landing link.

> Liquid lockers in @yearnfi: yCRV for Curve, yYB for Yield Basis.
>
> yvyCRV 16.01% realized APY over 30 days. yvyYB is estimated at 61.76% and realized 14.27% over the same window.
>
> yearn.fi/vaults

## Claims

Grounding: [claim-packet.json](../drafts/post-i-lockers/claim-packet.json) claims markets, locker-design, earn-paths, rates and staked shares. All figures were pulled at 2026-11-11T04:18Z, the same reads the film was rendered from.
"yCRV for Curve, yYB for Yield Basis" is the market mapping: yCRV wraps CRV max-locked in the veCRV system; 1 yYB represents 1 veYB permalocked to Yearn. yYB is a Yield Basis product, not a Curve product.
"16.01% realized APY over 30 days" is yvyCRV's realized 30-day rate in the Kong catalog (0.16006968927102916, snapshot block 26389089). It is asset-denominated share growth, so it is more yCRV rather than USD.
"estimated at 61.76%" is yvyYB's catalog estimate from `performance.oracle.netAPY` on $121,414 of TVL (snapshot block 26389015). The tweet drops the word oracle; the film prints `est APY (oracle)`.
"realized 14.27% over the same window" is yvyYB's realized 30-day rate from the same snapshot (0.14267579481895254).
The film adds the onchain staked shares the tweet leaves out: 87.5% of yCRV supply and 52.4% of yYB supply, read at block 26389241.

## Notes

Rates drift 3-12 basis points per 90 minutes, so the tweet's figures age within hours; the packet records both the 02:47Z and 04:18Z pulls.
The film's "no early exit" line is inference from the documented fixed lock term and veCRV being non-transferable; no docs sentence says it verbatim.
Docs state a 10% performance fee on yLocker revenue; Kong reports 0 bps vault fee fields for yvyYB, so no fee figure appears in the film or the tweet.
Liquidity-dependent exits, the 2.5x boost timing and the first unpaid week stay in the packet.
Preservation hashes for this release are in [verification/preservation.json](../../verification/preservation.json).
