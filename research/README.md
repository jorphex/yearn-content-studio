# Research

Use the [content workflow](../docs/CONTENT_WORKFLOW.md) to prepare posts and videos.
Saved captures provide historical examples. Refresh live claims under the [freshness policy](SOURCES.md#freshness-policy).

| Guide | Use |
| --- | --- |
| [SOURCES.md](SOURCES.md) | Select sources; check freshness and conflicts |
| [API.md](API.md) | Fetch public data |
| [METRICS.md](METRICS.md) | Interpret fields, units, formulas and limits |
| [ONCHAIN.md](ONCHAIN.md) | Verify contract state and events |
| [PRODUCTS.md](PRODUCTS.md) | Check product mechanics and status |
| [Topic recipes](../socials/TOPICS.md) | Select a topic and its evidence |
| [Foundation study](foundation/README.md) | Collect and replay the worked example |

## Check research

```sh
make research-check
```

Read the [verification guide](../verification/README.md) for outputs, test coverage and archived analyses.

## Study layout

A study contains captures and analysis. A capture stores source responses and their collection records.

| Path | Contents |
| --- | --- |
| `snapshots/<capture>/evidence/` | Original responses and pinned source files |
| `snapshots/<capture>/provenance/` | Collector, analyzer, queries and source catalog |
| `snapshots/<capture>/snapshot-manifest.json` | Requests, times, hashes, failures and source revisions |
| `data/<capture>/` | Derived tables and verification results |
| `FINDINGS.md` | Findings, evidence links and qualifications |
| `collect.py` | Public data collection |
| `analyze.py` | Offline verification |

Save each refresh in a new directory. Keep completed captures unchanged.
Keep credentials out of saved files.
