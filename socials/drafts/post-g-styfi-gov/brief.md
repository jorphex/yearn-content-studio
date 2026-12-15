# Post G brief — stYFI governance

Draft for [topic T06 follow-up](../../TOPICS.md). Claim packet: [claim-packet.json](claim-packet.json).
Evidence (2026-11-08T13:57-14:01Z set): styfi feed (base 1314 bps, block 26370599), fresh onchain component scales (latest 13:59Z: staking 4/1, boost 6/1, M = 2.5x), site capture 14:00Z (stYFI est APR 13.14%-32.84%, stYFIx pool APR 32.6%, banner "Voting is open. 1 proposal awaits your vote."), yvUSDC vault snapshot (estimated APY 4.61%, block 26370389), YIP-88 Part 2 spec (90/10 default split), YIP-90 (temporary 80/10/10), on-chain RevenueRecipient realized routing (80/10, zero to recovery so far). The 12:54-12:58Z morning set is superseded (base 1299 -> 1314).

## Lesson

The vote is the product: stYFI holders vote on governance proposals, voting itself boosts est APR up to 2.5x, and 90% of protocol revenue is set aside for stakers per YIP-88. Stake YFI 1:1 into stYFI to join.

## Film

10 s (300 frames @ 30 fps), F's grammar carried over: 3D coin rig, white rates, sequential caption slot at 940, blue stamp top 832 right 88. New geometry: flat proposal card (beat 3) and 90/10 revenue bar (beat 5, brand-blue segment is the palette element).

1. 0-36 hook: two-line headline "90% of Yearn's revenue / goes to YFI stakers." Yearn mark top right.
2. 36-96 stake: YFI medallion pops, stYFI medallion pops beside it (1:1). Caption: "Stake YFI. You hold stYFI 1:1."
3. 96-156 vote: proposal card with AYE/NAY chips, a chip flips, card stamps PASSED. Caption: "stYFI holders vote on governance proposals."
4. 156-216 earn: two-row rig (stYFI 13.14%-32.84% est APR, yvUSDC 4.61% APY) + 2.5x boost chip. Caption: "Your vote rides the boost. Up to 2.5x est APR."
5. 216-258 split: revenue bar, blue 90% segment for stakers, remainder treasury. Caption: "90% of protocol revenue flows to YFI stakers."
6. 258-299 close: blue stamp "styfi.yearn.fi" top 832 right 88 (clear of Twitter's bottom video controls), recap "Stake. Vote. Earn."

Rates are the same-hour site/feed figures; est labels in packets and captions. Palette floor carried by the blue stamp + blue bar segment at frame 299.

## Verification plan

`npm run check --workspace video/remotion` → `COMPOSITION=styfigov make video-samples` → still probes (card at 120, rows at 180, bar at 240, palette floor at 299, caption glyphs) → `COMPOSITION=styfigov make video-render` + `make video-verify` → `make check` → attach MP4.

## Release plan (posted 2026-11-08)

Film `yearn-styfi-gov-v1.mp4` (sha256 36137683cc0db2b7d402972d37f61db4821a9c69a81c63e0c9fded8659b3afd4), entry `styfigov`, stills [0, 60, 120, 180, 240, 299], palette frame-299. Tweet links to styfi.yearn.fi. Posted copy and preservation hashes: `socials/posted/g-styfi-gov-copy.md` and [verification/preservation.json](../../../verification/preservation.json). stYFIx delegation (done, Post F) and the unstaking stream (T07) are sibling films.
