# Yearn Content Studio handoff

Start with the [project map](../README.md), [release list](../socials/README.md), and [research guide](../research/README.md).
Use the [posted verification index](../verification/releases/README.md) for checks from final renders.

## Fresh checkout

Install Node.js, npm, uv, Python 3.11 or later, and make.
Run these checks from the project root:

```sh
npm ci
make public-check
```

This checks shared paths, asset and report hashes, documentation, and TypeScript.

## Full production workspace

Get licensed fonts and approved local inputs from the project owner.
Place the fonts in `assets/public/fonts/`. Match the [catalog](../assets/catalog.json).
Supply the archived research corpus for full offline replay.
Keep original evidence and its hashes together.
Run `make check` with those inputs and the local agent docs.

Install FFmpeg and Chromium for rendering. Use the same Chromium for rendering and playback checks.

```sh
export CHROME_EXECUTABLE=/path/to/chromium
make video-render COMPOSITION=brand-card
make video-verify COMPOSITION=brand-card
```

## Weekly cards

Follow the [weekly guide](../video/weekly/README.md) for the yHelper API and Playwright setup.
OpenWendy runs the same command on its weekly schedule.
Keep the last reviewed run with the local handoff so week-over-week comparisons continue.
Copy the dated folder and its target if the folder is a symlink.
Keep the source data, review marker, and clips together.

## Archive and sharing

Posted MP4s, posters, and captions live in `socials/posted/`.
For each weekly post, save the final clip, exact caption, and post URL in `socials/posted/weekly/`.
The [verification index](../verification/releases/README.md) keeps the reports beside stable links.
Original release notes may link to render files in the local `video/output/` tree.
The preservation manifest records both local and checked-out files.

Agent docs, commercial fonts, selected research evidence, and team-only Wrapped media stay in the local workspace.
Confirm what Yearn approves for sharing. Record the approved code license and asset permissions before public release.
