# Yearn Content Studio

Research, assets, media and posted releases share one workspace.
Run commands from the root of this checkout.

| Path | Contents |
| --- | --- |
| `research/` | Yearn studies, evidence and offline analyzers |
| `assets/` | Official presskit marks and captured references |
| `video/` | Remotion films and [weekly cards](video/weekly/README.md) |
| `socials/` | Posted releases, exact copy and proposed topics |
| `docs/BRAND.md` | Yearn colors, type, marks and asset rules |
| `verification/` | Saved release checks and preservation hashes |
| `scripts/` | Workspace checks |

## Open references

- [Brand guide](docs/BRAND.md)
- [Asset catalog](assets/catalog.json)
- [Presskit capture](assets/references/presskit-2026-11-01/)
- [Strapline reference](assets/references/presskit-2026-11-01/strapline.png)
- [Tone of voice guide](assets/references/presskit-2026-11-01/YEARN_TONE_OF_VOICE_GUIDE.pdf)
- [Research and source guide](research/README.md)
- [Initial research findings](research/foundation/FINDINGS.md)
- [Content evidence workflow](docs/CONTENT_WORKFLOW.md)
- [Proposed topics and evidence recipes](socials/TOPICS.md)

## Work

```sh
npm ci
make public-check
```

See the [handoff guide](docs/HANDOFF.md) for setup and access to local inputs.
Run `make check` for full verification in the production workspace.

Use [research/README.md](research/README.md) for studies and data collection.
Use [video/README.md](video/README.md) for rendering, packaging and verification.
Use [socials/README.md](socials/README.md) for posted releases and copy.

Research describes saved snapshots at stated dates.
See the handoff guide for asset rights and publication status.
