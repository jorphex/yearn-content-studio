# Source map

Select the source that can prove the claim. Last reviewed: 2026-11-01.

| Claim | Source | Required check |
| --- | --- | --- |
| Product mechanics | [Yearn docs](https://docs.yearn.fi/) and deployed code | Confirm product status and contract version |
| Vault identity | [Kong list](https://kong.yearn.fi/api/rest/list/vaults?origin=yearn) and vault snapshot | Check chain, address, version and lifecycle flags |
| Estimated yield | Vault snapshot, product API and frontend calculation | Identify APR/APY, fees, incentives and time |
| Historical yield | PPS history or historical APY fields | State the period, sampling and gaps |
| Vault accounting | Contract reads | Use one block; save its number, hash and timestamp |
| Strategy report | Kong GraphQL and receipt | Match emitter, signature, transaction and log index |
| Aggregate TVL | [Kong aggregate](https://kong.yearn.fi/api/rest/tvl) | Retain the universe and overlap method |
| Governance | YIP, forum and vote | Confirm approval and executed deployment separately |
| stYFI APR | Official frontend reader and contract inputs | Include Vote Boost, reward epoch and valuation freshness |
| yvUSD APR | [yvUSD API](https://yvusd-api.yearn.fi/api/aprs) | Check health and `computed_at` |
| Lifetime earnings | Published dataset and accounting method | Retain release, cutoffs, pricing coverage and incident adjustments |
| Security | Audit and deployed code | State the audited version, scope and limitations |

## Repository routing

Use the [catalog](foundation/sources.json) for tested commits and the capture manifest for exact source URLs.
Verify the deployed version before using repository HEAD to explain behavior.
See [source updates](../verification/README.md#source-updates) for refreshing commit pins.

| Repository | Use | Start here |
| --- | --- | --- |
| [yearn-devdocs](https://github.com/yearn/yearn-devdocs) | Products, addresses, YIPs | `docs/` |
| [kong](https://github.com/yearn/kong) | APIs, filters, yields, TVL | `packages/web/app/api/`, `packages/ingest/abis/yearn/lib/apy.ts` |
| [yearn.fi](https://github.com/yearn/yearn.fi) | Displayed yield and product UI | `apps/yearn/src/components/pages/vaults/` |
| [yearn-vaults-v3](https://github.com/yearn/yearn-vaults-v3) | Allocator accounting | `contracts/VaultV3.vy` |
| [tokenized-strategy](https://github.com/yearn/tokenized-strategy) | Standalone ERC-4626 strategies | `src/TokenizedStrategy.sol` |
| [vault-periphery](https://github.com/yearn/vault-periphery) | Registries, accountants, debt allocation | Match the deployed component and release |
| [stYFI](https://github.com/yearn/stYFI) | Staking and rewards | `deployment.json`, `contracts/` |
| [governance-apps](https://github.com/yearn/governance-apps) | stYFI APR and dashboards | `docs/apps/styfi/vote-boost-apr.md`, `lib/clients/styfi/` |
| [yearn-yvusd-apr-service](https://github.com/yearn/yearn-yvusd-apr-service) | Debt-weighted yvUSD APR | `lib/apr-engine.ts`, `README.md` |
| [ydaemon](https://github.com/yearn/ydaemon) | REST metadata | `external/vaults/route.vaults.go` |
| [yearn-metrics](https://github.com/yearn/yearn-metrics) | Earnings, fees, TVL | `docs/earnings-and-fees.md`, `docs/earnings-pricing.md` |
| [yearn-security](https://github.com/yearn/yearn-security) | Audits and disclosures | `README.md`, `audits/`, `SECURITY.md` |
| [ylockers-ui](https://github.com/yearn/ylockers-ui) | Liquid-locker interfaces | Follow the product's source links |
| [yearn-vaults-v2](https://github.com/yearn/yearn-vaults-v2) | Historical V2 behavior | Archived; match the deployed release |

## Search documentation

Discover the [plaintext corpus](https://docs.yearn.fi/ai/docs.jsonl) through the [AI manifest](https://docs.yearn.fi/ai/manifest.json).
Search `title`, `headings` and `text`. Cite `canonicalUrl`.
Use `source.rawPath` for exact Markdown. Do not guess documentation routes.

```sh
rg -n 'stYFI|yvUSD|yCRV|yTranche' research/foundation/snapshots/2026-11-01-complete/evidence/docs-corpus.jsonl
```

For connected Yearn tools, check index freshness with `repo_context_status`.
Fetch exact repository excerpts with `fetch_repo_artifacts` after searching.
Resolve the vault and chain before requesting reports.

Dashboard cohort totals describe analytics coverage, not protocol TVL.
Use public endpoints when connected tools are unavailable.

## Freshness policy

These editorial thresholds do not describe source update frequency.

| Evidence | Maximum age at final check | Action |
| --- | --- | --- |
| Live yield, TVL, allocation, fees | One hour | Refresh the source and check observation time |
| stYFI epoch, price, rewards | One hour | Recheck the epoch and price validity |
| Daily PPS coverage | 36 hours | Show the last returned bucket date |
| Mechanics, addresses, availability | Each brief | Compare docs, deployed code and UI |
| Historical event | Fixed identity | Retain receipt and block evidence; state the date |
| Governance announcement | Before publication | Recheck status, vote and execution |

Record retrieval and observation times separately.
Check cache refresh times and metric observation times independently.
Use the [timestamp definitions](METRICS.md#tvl-and-flows) to interpret bucket dates.

The analyzer evaluates age at capture completion and allows five minutes of future clock difference.
It flags missing, malformed, stale and future times.
Replay success does not establish present-day freshness.

Block present-tense numeric claims when freshness is unknown.
Historical claims can use older evidence with explicit dates.

## Resolve conflicts

1. Match the chain, address, version, metric and period.
2. Compare observation times and cache ages.
3. Read the pinned API and frontend code.
4. Check contract state at the same finalized block.
5. Save both responses and explain the conflict in the claim packet.

Keep conflicting values separate. Do not substitute a different metric for missing data.
See [captured conflicts](foundation/FINDINGS.md) for worked examples.
