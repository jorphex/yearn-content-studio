# Release F — stYFI intro

Posted 2026-11-07 on the Yearn account by J, with the film attached.
Film: `yearn-styfi-v1.mp4`, 1080 × 1080 at 30 fps, 8 s (240 frames); poster at `poster-styfi.png` (palette frame 210).
Link in the post opens https://styfi.yearn.fi.

## Copy

The posted copy is J's saved candidate from [tweets.md](../drafts/post-f-styfi/tweets.md), edited by J (added "@yearnfi" before "contributors").

> Yearn's revenue flows to YFI stakers. Leave the voting up to @yearnfi contributors with stYFIx: 32.52% est APR. Or vote yourself with stYFI: 13.01% to 32.52% est APR. Rewards are paid in yvUSDC, which earns est APY 5.49% on its own.
>
> Stake your YFI: https://styfi.yearn.fi

273 weighted, 7 characters of margin. The link counts as 23 characters.

## Claims

Grounding: [claim-packet.json](../drafts/post-f-styfi/claim-packet.json) claims 1–5.
"32.52% est APR" is the stYFIx full-participation estimate: feed snapshot 2026-11-07T14:40Z (base aprBps 1301) times the onchain component scale M = 2.5 (staking 4/1, Vote Boost 6/1, latest read 2026-11-07T14:43Z); the site's own stYFIx card showed the same figure at J's check 2026-11-07T14:38Z. The card's displayed headline was lower at the same time (pool APR 31.94%; est 32.19% at a capture five minutes later): live rates drift with staking flow.
"13.01% to 32.52% est APR" is the stYFI range from the same sources (claim 3); the top requires voting on every counted proposal in the rolling window.
"est APY 5.49%" is the yvUSDC-1 vault's estimated APY from the Kong snapshot 2026-11-07T14:41Z (0.0549287, block 26363508) — a different metric from the stYFI APRs, labeled est on both.
All rates are projections at unchanged balances and prices, not realized or guaranteed returns.

## Notes

The film shows the same three figures as the tweet, so the post and the attached video stay consistent. Claim mechanics (separate claim step, no auto-compounding on stYFIx) stay in the packet; exits are deferred to a future T07 film.
Live-rate drift is the known limitation: the on-site figures move with each staking flow, so the post's numbers are the 2026-11-07T14:40Z–14:46Z readings.
Preservation hashes for this release are in [verification/preservation.json](../../verification/preservation.json).
