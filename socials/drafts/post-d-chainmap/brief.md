# Post D brief — Where yvUSD earns

Draft for [topic T09](../../TOPICS.md). Claim packet: [claim-packet.json](claim-packet.json).
Evidence: fresh yvUSD APR service capture 2026-11-03 (`evidence/yvusd-aprs-2026-11-03T134217Z.json`, health ok, data computed 2026-11-03T13:27:16Z), plus captured docs.
Target: 1080 × 1080 film, 450 frames at 30 fps (15 s). Fast pacing, big objects, short holds. Mechanic and one observation only; no return guarantees, no aggregate TVL.

## Beat plan

1. Hook, about 0 to 2 s: headline "Where yvUSD earns" fades in; the yvUSD card slides up beneath it with the USDC asset stamp.
2. Map, about 2 to 8 s: six spokes draw one at a time from the vault card to funded strategy nodes; thickness carries the service's debt weight; each node shows the short strategy name and exact USDC debt.
3. Purge, about 8 to 10.5 s: the roster shows 17 strategy ticks; eleven zero-debt ghosts fade; six funded nodes remain.
4. Cross-chain, about 10.5 to 14 s: the Katana spoke extends to a remote node, chain 747474, remote vault vbUSDC yVault, with a bridge line.
5. Close, about 14 to 15 s: funded debt total 15010227.641888 USDC types on the card; service stamp `computed_at` 2026-11-03 13:27 UTC.

## Copy

- `One vault, seventeen strategies.`
- `Six carry positive debt.`
- `One earns on another chain.`
- `Debt sets the weight.`

## Visual plan

- Headline `Where yvUSD earns` top left; Yearn symbol top right at 0.85.
- The vault card is the hub: `yvUSD`, asset `USDC`, then the funded-debt total on close.
- Spokes are brand-blue lines, thickness `2 + weight × 14` px; nodes are frosted discs with short names (Morpho OG USDC, Grove USDS, Pendle PT sUSDS, Pendle PT USD3, Pawn Broker, Katana) and exact debt values, 24 px labels, 28 px values.
- The roster strip shows 17 ticks; eleven fade to ghosts. Only funded nodes keep their spokes.
- The remote node hangs off the Katana spoke: bridge line, chain label `chain 747474`, remote vault `vbUSDC yVault`.
- No APR numbers on screen; rates are cached debt-weighted estimates and belong to other topics.
- No aggregate TVL; the film never states a TVL number.
- Surfaces are boxes with slightly rounded corners; frosted; film grain. All CSS and SVG; no three.js.
- No footer. Captions low near the bottom edge, 48 px, cream.

## Voice notes

- Same rules as Posts A, B and C: no opening questions, no return promises, no automation-status claims.
- Numbers on screen are the verified service values; exact raw units, 6 decimals, no rounding.
- Debt-weighted pricing is the lesson; the film does not promise yield.
- Unfunded cross-chain rosters (Arbitrum, Base) exist but stay off the map; the film shows funded strategies only.
- Bridge, duration and leverage risks stay in the packet; the film does not price risk.
