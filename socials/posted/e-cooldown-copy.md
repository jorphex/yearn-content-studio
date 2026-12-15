# Release E — The 14-day lock

Posted 2026-11-06 on the Yearn account by J, with the film attached.
Film: `yearn-cooldown-v1.mp4`, 1080 × 1080 at 30 fps, 10 s (300 frames); no poster was produced for this release.
Link in the post opens the Locked yvUSD vault page on yearn.fi.

## Copy

The posted copy is candidate B from [tweets.md](../drafts/post-e-cooldown/tweets.md), edited by J.

> Lock in to earn 9.2% est APY on your USDC at @yearnfi. To withdraw: start a 14-day cooldown, then use the 5-day window.
>
> Put your USDC to work: https://yearn.fi/vaults/1/0xAaaFEa48472f77563961Cdb53291DEDfB46F9040

167 weighted, 113 characters of margin. The link counts as 23 characters.

## Claims

Grounding: [claim-packet.json](../drafts/post-e-cooldown/claim-packet.json) claims 1–5.
"9.2% est APY" is the dashboard catalog snapshot at block 26346776: Locked yvUSD estimated APY 0.09229249975505827 (9.23%, rounded to 9.2 matching the film card); base yvUSD estimated APY 0.06646506538443431 (6.65%) (claim 4). The rate is a projection, not a realized return; realized APY at the same snapshot was 8.14% for Locked yvUSD.
"14-day cooldown" and "5-day window" are onchain reads at block 26347417: cooldownDuration() 1209600 s, withdrawalWindow() 432000 s (claims 1–2). Both parameters are management-configurable; the figures are the values at the recorded block.
The tweet names the cooldown as a step the user takes ("To withdraw: start a 14-day cooldown"), not a deposit term, per the user's framing decision. The restart-on-expiry rule (claim 2) stays in the packet, off screen and off copy.
"Lock in to earn" frames the lock as the paying feature; the bonus rationale (docs: the cooldown enables deployment into longer-duration and cross-chain strategies) lives in claim 4's evidence, not in the tweet.

## Notes

The film closes "Earn 9.2% APY on your USDC." with the "est APY, same snapshot" label visible in-frame throughout; the tweet keeps "est" in the caption itself.
No debt, weight, roster or chain-ID vocabulary on screen or in the tweet; the stYFI linear-stream contrast stays in the packet (claim 5).
Preservation hashes for this release are in [verification/preservation.json](../../verification/preservation.json).
