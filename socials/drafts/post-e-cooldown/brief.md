# Post E brief — Locked yvUSD withdrawal timeline

Draft for [topic T10](../../TOPICS.md). Claim packet: [claim-packet.json](claim-packet.json).
Evidence: onchain reads of the cooldown vault at block 26347417 ([locked-yvusd-timing-2026-11-05T0824Z.json](evidence/locked-yvusd-timing-2026-11-05T0824Z.json)) plus the 2026-11-05 dashboard snapshot shared with Post D.

## Story (user-facing)

The post answers the question Post D's locked rate raises: "9% sounds nice, but when can I get out?" All copy on screen avoids wrapper/jargon vocabulary (no "shares", no "cooldown vault", no chain IDs) per the user's Post D direction.

Beats (300 frames @ 30 fps, 10 s, hook-first pacing, one-shot pulses tie each caption to its element):

1. 0–75 hook: headline snaps at frame 2 (back easing), sub at 16, "est APY, same snapshot" at 22, rate rows draw 28–64 (steel then blue), caption 1 "Lock in to earn more." at 64 with a one-shot pulse on the Locked yvUSD bar and its 9.2% value.
2. 104–156: caption 1 out at 104; caption 2 "The lock: 14 days." at 112; cooldown segment draws 112–142 with its pulse; caption 2 out at 156.
3. 164–208: caption 3 "Then a 5-day window to withdraw." at 164; window segment draws 164–194 with its pulse; caption 3 out at 208.
4. 216–300: caption 4 "Earn 9.2% APY on your USDC." holds to the end (the rate callback is the attractor, est label visible in-frame); the restart-on-expiry rule stays in the claim packet, not on screen.

## Ground rules

- Rate figures are the same-snapshot dashboard estimates from T09 claim-5; the film labels them est APY and never calls them realized returns.
- Timeline is to scale (14:5) with both segment labels; restart-on-expiry is stated in copy, not implied by the graphic alone.
- stYFI contrast (claim-5) lives in the packet, not on screen: T07 covers the stream as its own post.
- Palette frame 270 must show the big blue-filled surfaces (locked rate bar + cooldown segment) so the exact-blue floor passes even under grain.

## Release plan

Film `yearn-cooldown-v1.mp4` (300 frames, 10 s), entry `cooldown`, stills [0,90,150,210,240,299], palette frame 240. Tweet copy links the Locked yvUSD vault page (0xAaaFEa48472f77563961Cdb53291DEDfB46F9040) since this post is about that product; the rate the reader clicks into matches the tweet.
