# Post B brief — Who runs the robots

Draft for [topic T17](../../TOPICS.md). Claim packet: [claim-packet.json](claim-packet.json).
Evidence: pinned developer docs, [strategy writing guide](https://docs.yearn.fi/developers/v3/strategy_writing_guide), captured in the [foundation corpus](../../../research/foundation/snapshots/2026-11-01-complete/snapshot-manifest.json) and refetched live 2026-11-02.
Target: 1080 × 1080 film, 360 frames at 30 fps (12 s). Fast pacing, big objects, short holds. Mechanic only; no operator status, uptime or compensation claims.

## Beat plan

1. Hook, about 0 to 3 s: strategies don't run themselves. Dormant strategy icon, dim.
2. Keepers, about 3 to 6 s: keepers call report to record profits (each strategy's `profitMaxUnlockTime` governs report cadence, not a fixed clock). Robot slides in, blue line snaps to the strategy, a report chip rides the line and docks, the strategy pulses, a quick tend tick.
3. Close, about 6 to 12 s: profits flow back to depositors. The vault safe slides in, a steady stream of USDC coins flows from the strategy to the safe; brief hold on the living end card.

## Copy

- `Strategies don't run themselves.`
- `Keepers call report to record profits.`
- `Profits flow back. Depositors earn.`

## Visual plan

- Headline `Who runs the robots` top left; Yearn symbol top right at 0.85.
- Keeper robot node left at the margin (144 px ring, 84 px icon); strategy brain icon right of center (128 px ring, 76 px icon); vault safe far right (128 px), no ring behind it. Objects big, one line.
- Inner-frame camera on the diagram only; UI stays fixed. Brain close-up, zoom out to a centered robot + brain pair, zoom out to the wide three-node view. Each phase is symmetric on screen.
- The docked chip reads `report`; when profits start flying it re-types to `harvest`. Lines carry marching-dash power while drawn.
- `report` rides as a mono chip on the line and docks under the strategy; `tend` docks under the robot, symmetric. No idle bobbing.
- Nodes enter with a light 3D turn; coins fly on an arc with fading trails. Frosted chips and film grain add texture. All CSS and SVG; no three.js.
- Chips are boxes with slightly rounded corners (10 px), frosted; text has room so nothing clips the border. Network names TKS and Gelato stay in the claim packet only; the film keeps to the mechanic.
- No footer. Captions low near the bottom edge, 48 px, cream.

## Voice notes

- Same rules as Post A: no opening questions, no return promises, no automation-status claims.
- The word "automated" is deferred to keepers themselves; Post B says what keepers do, not how networks are staffed.
- Name TKS and Gelato verbatim from the doc; nothing about who operates them today.
