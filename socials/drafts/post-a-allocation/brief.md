# Post A brief — One deposit, many strategies

Status: approved and posted 2026-11-01. The film and tweet copy are final; release record in [a-allocation-copy.md](../../posted/a-allocation-copy.md).

Draft for [topic T04](../../TOPICS.md). Claim packet: [claim-packet.json](claim-packet.json).
Evidence: [fresh vault snapshot](evidence/usdc-snapshot-2026-11-01T0742Z.json) and the [foundation study](../../../research/foundation/README.md).

| Field | Value |
| --- | --- |
| Audience | DeFi users who know vaults exist, not how multi-strategy vaults split deposits |
| Lesson | One lesson: an allocator vault sends deposits to several strategies as debt; each strategy earns on its own source |
| Format | 1080 × 1080 film at 30 fps, about 18 s, four beats |
| Production | `video/remotion`, theme tokens from `assets/public/brand/tokens.json` |

## Beat plan

1. Deposit, about 0 to 5 s: USDC coins fly into the safe at center; the share token mints out with the real marks.
2. Allocation, about 4 to 9 s: the safe moves left; four lines extend right to strategy icons; tokens ride the lines out; each balance counts up as its tokens land.
3. Earn, about 9 to 12 s: the icons work, with a staggered blue pulse.
4. Backflow, about 12 to 18 s: yield coins fly back to the safe; the share-price chip ticks up.

## Copy draft

| Beat | Line |
| --- | --- |
| 1 | "Deposit USDC. Get shares." |
| 2 | "Your deposit splits across multiple strategies." |
| 3 | "Each strategy earns on a different source." |
| 4 | "Yield flows back. Share value climbs." |

Keep lines under the voice rules: no opening questions, no return promises.

## Visual plan

- Headline top left: `Multi-strategy vaults`. The Yearn symbol stays top right.
- The middle is a web: the safe at left, four blue lines extending right to icon nodes, one per strategy.
- Icons mark each strategy: a piggy bank (depositor), a handshake (lender), a brain (the automated Yearn strategy), a laptop (the market strategy). Tabler marks (MIT) recolored to the cream ink; the safe is the drawn box safe.
- Strategy name and current balance sit beside each icon; no bars, no trunk. The balance counts up as its tokens land.
- The share symbol `yvUSDC-1` labels the safe from the start and moves with it; no standalone data block. Tokens ride the lines out from the safe and back during the backflow beat; the share-price chip appears low left, above the caption.

## Data rules

- Use the claim packet for every number. Keep full precision in data files; round display values only.
- Flow coin amounts and the share-price tick are mock; the claim packet discloses it. Allocation values are real, dated block 26318364.
- The Spark strategy holds no debt and does not appear in the film; the count is never stated.
- Refresh the snapshot under the freshness policy, at most one hour before the final render.
- Allocation is policy and changes over time; the date stays in the claim packet.
- Do not claim the vault automates itself; keepers belong to Post B.

## Verification

- Save the refreshed snapshot and final packet check beside the render.
- The share price, idle balance and debts use block 26318364 as the observation anchor.
- Direct contract reads at block 26317916 already verified the accounting scale; see foundation findings F03.
