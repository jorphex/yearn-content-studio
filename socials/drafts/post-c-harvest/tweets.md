# Post C tweets

Posted 2026-11-03 on the Yearn account with the film. Release record: [c-harvest-copy.md](../../posted/c-harvest-copy.md).
Grounding: [claim-packet.json](claim-packet.json) claims 1–4; voice rules from Posts A and B (no opening questions, no return promises, no automation or operator claims). Weighted counts treat links as 23 characters.

## Posted copy

> Harvest day at @yearnfi. An example at block 26317111 for yvUSDC-1: a keeper called report with 3,253.60 USDC gain, 325.36 in fees, 0 losses. Smooth and predictable, profit unlocks gradually over profitMaxUnlockTime.
>
> Put your tokens to work: https://yearn.fi/vaults/1/0xBe53A109B494E5c9f97b9Cd39Fe969BE68BF6204

266 weighted, 14 characters of margin. The closer merges the airtight framing ("over profitMaxUnlockTime": the setting as window, not actor) with benefit-first order; "smooth and predictable" is the captured docs' own framing for unlocks. The CTA follows Post A's named-vault precedent, pointing at the yvUSDC-1 vault page.

## Notes worth keeping

- Tweet numbers are the receipt values rounded to two decimals; the exact 6-decimal raw units live in the film and the packet (claims 1–3).
- "An example at block 26317111" keeps the single-receipt framing (packet: "one receipt does not establish complete report history"); never "every report".
- No "10%" (the ratio is a display-level summary); no day/week duration is claimed because `profit_max_unlock_time` was not read onchain; fee destination and accountant stay in the packet.
- "Called report with … gain" matches the `StrategyReported` event fields; loss 0 does not claim strategies never lose.
- The film carries the exact receipt rows and the unlock chart; the tweet carries the display values.

## Rejected angles, do not reuse

- Mechanic-first openers ("A keeper calls report for @yearnfi…", receipt-as-subject): reads report-focused, not harvest-focused.
- Staccato tag-ons on the closing line ("no mystery, it's all public"): AI slop rhythm.
- Em dashes anywhere in the copy.
- "Every report looks like this" as tweet copy: universalizing from one receipt contradicts the packet's limitation.
- "Audited by its own keepers": keepers report; audit implies a different function.
- Any explicit "10% fees": the ratio is a display-level summary; the amounts speak.
- "profitMaxUnlockTime unlocks profit": hands the verb to the setting; profit unlocks over that window at the `profitUnlockingRate`.
- Duration claims ("over the coming days/weeks"): the unlock window value was not read onchain.
- "Harvest profits!" hype openers: Posts A/B never shout.
- Reusing B's rejected hooks (negation openers, definition openers, "record profits").
- A `Beep boop.`-style hook: J dropped it from B; stay dropped.
