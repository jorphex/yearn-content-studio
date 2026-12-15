# Research to content

Prepare one brief for the audience, lesson and visual plan.
Attach a [claim packet](templates/claim-packet.json) for evidence and calculations.

## Prepare the brief

1. Select a [topic](../socials/TOPICS.md) or define one claim.
2. Identify the product, chain, contract and version.
3. Define the metric, units, comparison group and period.
4. Select [sources](../research/SOURCES.md) for the claim.
5. Collect evidence in a new dated study directory.
6. Verify the claim with [metric definitions](../research/METRICS.md) and [onchain checks](../research/ONCHAIN.md).
7. Complete the claim packet.

Use public protocol addresses when relevant. Keep private wallet and customer data out of public assets.
Public addresses alone do not identify people.

## Claim packet

| Field | Required information |
| --- | --- |
| Identity | Product, chain ID, address, version |
| Claim | Exact wording and evidence status |
| Value | Raw value, display value, units, source field |
| Time | Retrieval time, observation time, period |
| Source | Canonical URL, pinned revision, evidence path |
| Integrity | Manifest and evidence SHA-256 |
| Calculation | Formula, inputs, annualization, rounding |
| Comparison | Included group, thresholds, exclusions, denominator |
| Verification | Direct checks, API observations, conflicts |
| Limits | Fees, incentives, price exposure, gaps, product restrictions |
| Refresh | Final-check time and expiration policy |

Use `verified`, `api_observation`, `inference` or `blocked`.
State what each check proves. File hashes do not verify economic claims.
Block claims with unresolved identity, freshness, units or source conflicts.
Unfilled template fields do not establish readiness.

## Production handoff

Give the production agent the brief, claim packet and final display values.
Reference evidence for every numeric statement and chart series.
Keep full precision in data files. Round display values only.

Label hypothetical examples and illustrative animation.
Retain source IDs and observation dates in video data or the brief.
Preserve negative findings, comparison scope and product restrictions.
Follow [BRAND.md](BRAND.md) for voice and design.

## Final check

1. Refresh values under the [freshness policy](../research/SOURCES.md#freshness-policy).
2. Recalculate charts and display values.
3. Match the values and dates across copy, captions and visuals.
4. Check the official UI for availability and notices.
5. Resolve conflicts or label the claim as historical.
6. Save the verification artifact beside the brief.

Keep drafts in `socials/drafts/` and renders in `video/output/`.
Follow the [release workflow](../socials/README.md) after review. Research readiness does not authorize publication.
