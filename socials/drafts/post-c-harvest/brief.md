# Post C brief — Harvest day

Draft for [topic T05](../../TOPICS.md). Claim packet: [claim-packet.json](claim-packet.json).
Evidence: the [foundation study](../../../research/foundation/README.md) report receipt and verified reads, captured 2026-11-01, plus captured V3 developer docs.
Target: 1080 × 1080 film, 450 frames at 30 fps (15 s). Fast pacing, big objects, short holds. Mechanic and one receipt only; no return guarantees.

## Beat plan

1. Hook, about 0 to 2 s: headline "Harvest day" fades in; the receipt card slides up beneath it.
2. Receipt, about 2 to 8.7 s: a card types the verified rows. Gain +3,253.600952; fees 325.360095; loss 0; tx 0xfde0…93b2; block 26317111.
3. Unlock timeline, about 8.7 to 14 s: the receipt card stays as the anchor; the safe slides in; unlocked profit rises as a filled area from day 0 to full unlock over `profitMaxUnlockTime` ticks; USDC coins fly from the card to the safe as the blue leading edge advances.
4. Close, about 14 to 15 s: the safe pulses as profit arrives; brief hold on the end card.

## Copy

- `A keeper calls report.`
- `Reports look like this.`
- `Profit unlocks over time.`
- `That window is profitMaxUnlockTime.`

## Visual plan

- Headline `Harvest day` top left; Yearn symbol top right at 0.85.
- No diagram repeats Post B's layout; the robot and brain retire with Post B. The hook is the headline and the receipt card.
- Receipt card below the headline, 480 px wide, frosted, 10 px corners, mono rows; labels dim, values ink; values 28 px, labels 24 px. It settles lower and stays as the anchor.
- Safe slides in far right; USDC coins fly from the card's edge to the safe on an arc with fading trails.
- Unlock reads as an amount growing over time: blue time baseline with day ticks from "day 0" to "full unlock", a filled area rising linearly above it, the leading edge acting as the marker, label `profitMaxUnlockTime`.
- USDC coins fly on an arc with fading trails, same as the keepers film; safe pulses three times.
- Surfaces are boxes with slightly rounded corners; frosted; film grain. All CSS and SVG; no three.js.
- No footer. Captions low near the bottom edge, 48 px, cream.

## Voice notes

- Same rules as Posts A and B: no opening questions, no return promises, no automation-status claims.
- Numbers on screen are the verified receipt values; exact raw units, 6 decimals, no rounding.
- Accounting gain is not a personal return; one receipt is not the full report history. Losses can happen; this receipt recorded zero.
- The fee destination and accountant configuration stay out of the film; the packet records the 10% ratio and the accountant line.
- Profit unlocks gradually per the captured docs; the film shows unlocked profit as a linear filled area over `profitMaxUnlockTime` ticks.
- Continuity: the hook is the headline and the receipt card; no Post B imagery repeats.
