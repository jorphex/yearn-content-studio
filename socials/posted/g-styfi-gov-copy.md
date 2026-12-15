# Release G — stYFI governance

Posted 2026-11-08 on the Yearn account by J, with the film attached.
Film: `yearn-styfi-gov-v1.mp4`, 1080 × 1080 at 30 fps, 10 s (300 frames); poster at `poster-styfigov.png` (palette frame 299).
Link in the post opens https://styfi.yearn.fi.

## Copy

The posted copy is J's remix of the B family from [tweets.md](../drafts/post-g-styfi-gov/tweets.md), tightened by J and edited (replaced "Yearn's" with "@yearnfi").

> 90% of @yearnfi revenue goes to YFI stakers. Stake YFI as stYFI 1:1, vote on governance proposals, and ride the 2.5x voting boost: 13.14% to 32.84% est APR. Rewards paid in yvUSDC, earning 4.61% est APY.
>
> Stake your YFI: https://styfi.yearn.fi

240 weighted, 40 characters of margin. The link counts as 23 characters.

## Claims

Grounding: [claim-packet.json](../drafts/post-g-styfi-gov/claim-packet.json) claims 1-6.
"90% of @yearnfi revenue" is YIP-88's governance default (claim 1); YIP-90's temporary 80/10/10 is active on-chain and the packet carries the realized routing detail.
"Stake YFI as stYFI 1:1" is claim 5 (YIP-88 Part 2 spec 5.2.1 item 2 + the StakedYFI.vy docstring).
"vote on governance proposals" is claim 2 (Yearn DAO governance docs); the epochs/ramp detail (claim 6) stays in the packet.
"13.14% to 32.84% est APR" is the stYFI range: site capture 2026-11-08T14:00Z displaying the feed's base aprBps 1314 (block 26370599) with the onchain component scales staking 4/1 + Vote Boost 6/1 = M 2.5 (latest read 13:59Z). The top requires voting on every counted proposal in the rolling window.
"4.61% est APY" is the yvUSDC-1 vault's estimated APY from the Kong snapshot 2026-11-08T13:58Z (0.0460699, block 26370389) - a different metric from the stYFI APRs, labeled est on both.
All rates are projections at unchanged balances and prices, not realized or guaranteed returns.

## Notes

The film shows the same three figures as the tweet, so the post and the attached video stay consistent. Rates drifted twice within the day (morning set 12.99%-32.47% at 12:54Z, afternoon set 13.14%-32.84% at 13:57Z); the film was re-rendered from the fresh pull before posting.
The film's beat-3 proposal card is a generic depiction, not a specific live proposal; the site banner showed "Voting is open. 1 proposal awaits your vote." the same day.
Exits are deferred to the queued T07 film (unstaking stream); stYFIx delegation was covered by Post F.
Preservation hashes for this release are in [verification/preservation.json](../../verification/preservation.json).
