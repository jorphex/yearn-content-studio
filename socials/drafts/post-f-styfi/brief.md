# Post F brief — stYFI intro

Draft for [topics T06/T08](../../TOPICS.md). Claim packet: [claim-packet.json](claim-packet.json).
Evidence: stYFI dashboard (user site check 2026-11-07T14:38Z + headless capture 2026-11-07T14:46Z; live rates drift within the epoch), styfi feed (base 1301 bps, block 26363635), fresh onchain component scales (latest 2026-11-07T14:43Z: staking 4/1, boost 6/1, M = 2.5×), yvUSDC vault snapshot (estimated APY 5.49%, block 26363508). Token icons from yearn.fi's token-asset CDN, copied into `assets/public/tokens/{styfi,styfix,yfi}-token-official.png`.

## Lesson

Yearn's revenue flows to YFI stakers. Two ways to hold it: stYFI (vote yourself, boost your rewards) or stYFIx (the boost is done for you, delegated to YBC). Rewards are paid in yvUSDC, which earns its own vault APY while you hold it. The contributor/YBC delegation angle gets its own film later; the intro names it only in the stYFIx helper line.

## Film

8 s (240 frames @ 30 fps), hook-first pacing, 3D coins via `three` + `@remotion/three` (deterministic per-frame motion), flat 2D rows and captions. Row medallions only (no YFI cameo): stYFIx, stYFI, USDC. Each coin pops up from an invisible ground with a short bounce, does two decelerating turns, and settles facing front upright, then holds.

1. 0–28 hook: two-line headline "Yearn's revenue flows / to YFI stakers." with the Yearn mark top right.
2. 28–88 stYFIx row: stYFIx 32.52% est APR (site's full-participation estimate; headline 31.94% in packet). Caption: "Delegate to Yearn contributors for full boost." One-shot pulse on the number.
3. 88–160 stYFI row: stYFI 13.01%–32.52% est APR. Caption: "Or vote yourself and reach the boost." Pulse on the top of the range.
4. 160–240 close: yvUSDC row 5.49% APY, caption "yvUSDC rewards, yield on your yield." Blue stamp "styfi.yearn.fi" above the caption line, clear of Twitter's bottom video controls. Settled hold to the end.

Rates are the site's displayed figures (site capture evidence); no APR math beyond the site's own numbers on screen. Rates are white; the brand-blue source stamp carries the palette floor.

## Verification plan

`npm run check --workspace video/remotion` → `COMPOSITION=styfi make video-samples` → still probes (rows at beats, palette floor at 240, caption glyphs) → `COMPOSITION=styfi make video-render` + `make video-verify` → `make check` → attach MP4.

## Release plan

Film `yearn-styfi-v1.mp4` (sha256 0b453a98de48c2658379ee3ccf55ca906fa6a1d55b39deaaa7e5d3e8b2bffaaa), entry `styfi`, stills [0, 44, 120, 174, 210, 239], palette frame-210. Tweet links to the stYFI dashboard (styfi.yearn.fi). stYFIx delegation angle and the 14-day unstake stream (T07) are the planned follow-ups.
