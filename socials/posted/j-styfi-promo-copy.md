# Release J — stYFI promo

Posted 2026-11-17 on the Yearn account by J, with the film attached.
Film: `yearn-styfi-promo-v1.mp4`, 1080 × 1080 at 30 fps, 10 s (300 frames); poster at `poster-styfipromo.png` (palette frame 299).
The film sha256 is `e1cc42bbde6f6e0bacf2c6915c1579e4fa680e5a59b7caf92a53114b5055a965`.

## Copy

The posted copy is Option A from [tweets.md](../drafts/post-j-styfi-promo/tweets.md) with two deltas: the `@yearnfi` handle inserted in the body and the link `https://styfi.yearn.fi`.

> Stake YFI, earn stables.
>
> stYFI pays rewards in a @yearnfi USDC vault. Your stables keep earning too, so rewards grow on top of rewards.
>
> https://styfi.yearn.fi

## Claims

Grounding: [claim-packet.json](../drafts/post-j-styfi-promo/claim-packet.json) claims product, reward token, rates, vault identity and film design.
The tweet carries no numbers, so the figures live in the film and packet.
"32.22% est APR with voting" is the stYFI dashboard max estimate (0.3222236863079106, block 26435131, 2026-11-17T13:42Z); the 12.89% base stays packet-only.
"4.42%" is yvUSDC's realized 30-day APY in the Kong catalog (0.04420440467304587, block 26435000, 2026-11-17T13:55Z).
The reward token is yvUSDC (0xBe53A109...6204), a USDC vault share token; the dashboard claim events name yvUSDC-1 as the claimed asset.
"stables" is the established yvUSDC shorthand from this series; the tweet does not claim raw USDC.
The tweet names the product stYFI; the film prints st-YFI for typographic legibility in the headline card.

## Notes

The posted film is the same-hour re-render on fresh 13:42-13:55Z reads, not the morning draft render.
The morning read held 13.16% base / 32.91% max; both fell 27-69 bps in about 2.5 hours, matching the known drift pattern.
Rates are estimates that drift with staking flow; the packet records both pulls and the film labels the figures est and realized.
stYFI does not auto-compound; the unstake mechanics stay packet-only per Post G.
Preservation hashes for this release are in [verification/preservation.json](../../verification/preservation.json).
