# Media workflow

Run commands from the project root.

## Films

Remotion is the film pipeline for this workspace.
Use the square format: 1080 × 1080 at 30 fps.
Compositions: `BrandCard` at `video/remotion/src/compositions/brand-card/` (150 frames, 5 s)
and `Allocation` at `video/remotion/src/compositions/allocation/` (540 frames, 18 s), and `Keepers` at `video/remotion/src/compositions/keepers/` (360 frames, 12 s).
Some films use Three.js through Remotion.

```sh
npm ci
make video-check
COMPOSITION=allocation make video-samples
COMPOSITION=allocation make video-render
COMPOSITION=allocation make video-verify
```

`COMPOSITION` selects the composition; it defaults to `brand-card`.
`npm run studio` opens the Remotion studio with `assets/public/` as the public dir.
Sample stills and check reports land in `video/output/<composition>/verification/`.
`make video-render` writes the MP4 and poster; `make video-verify` plays it in Chromium offline.
Keep sources frame-driven: no timers, random values or wall-clock reads.
Follow [docs/BRAND.md](../docs/BRAND.md): official blue accents, dark canvas, white symbol.
See the [handoff guide](../docs/HANDOFF.md) for fonts and Chromium setup.

## Weekly cards

Use the [weekly pipeline](weekly/README.md) for vault yield, stYFI, and Flex cards.
It renders HTML templates in Chromium and saves evidence with each draft.

## Rules

Preview outputs stay in `video/output/`. Posted media moves to `socials/posted/` after review.
Keep posted files unchanged after publication.
Keep capture deterministic. Animate from frame numbers where practical.
