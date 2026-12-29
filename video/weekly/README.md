# Weekly Yearn cards

Run the vault yield, stYFI, and Flex cards from the studio root.

## Setup

Use uv, FFmpeg, FFprobe, Python 3.12, and the [licensed fonts](../../docs/HANDOFF.md#full-production-workspace).
Install the Chromium version for the pinned Playwright release.

```sh
uv run --no-project --python 3.12 --with playwright==1.64.0 playwright install chromium
uv run --no-project python video/weekly/weekly_build.py
```

The builder reads the local yHelper API at `http://127.0.0.1:8000` and the public Kong API.
Set `YEARN_WEEKLY_API` to use another yHelper endpoint.
Keep the weekly run in OpenWendy. The studio owns its scripts and templates.
Copy the last reviewed run when moving this workflow to another machine.

## Run and deliver

1. Open `video/output/weekly/YYYY-MM-DD/`. The folder uses the UTC date.
2. Read `brief.md`, `sources.json`, and `verification.json`.
3. Stop on stale data. Disclose delayed data and verify the affected claims before delivery.
4. Save the three drafts in `drafts.md` beside the MP4s. Check that copy and video use the saved figures.
5. Mark the run reviewed after the copy check.

```sh
uv run --no-project python video/weekly/weekly_build.py --reviewed
```

The prior reviewed run supplies comparisons. A new draft cannot change it.
Use `--refresh` if figures drift before review. Prior drafts stay in hidden dated folders.
Deliver the paste-ready copy and clips to the requester. Keep posting manual.
Archive confirmed posts with their exact copy, URLs, and selected videos in `socials/posted/weekly/`.

## Evidence and replay

Each run saves seven yHelper responses, Kong PPS, the baseline, page source, and video checks.
The board ranks tracked Ethereum vaults by mean 7-day realized yield over 30 calendar days.
It shows the min–max range. Vaults need recent PPS and at least 20 complete windows.
Locked yvUSD combines the parent yield and extra locker yield.
Use the pulse API's `change_7d`. Pair stYFIx current APR with its own base APR.
The brief matches each Flex event to its market by chain and address.
It uses token decimals from `/api/flex/markets` to format collateral, debt, and annual rates.
One percentage point is `10 ** (borrow token decimals - 2)` raw.
Older captures without market metadata replay with trove details omitted.

Use `--replay` with the saved run and the same date. Supply an output root for the replay.
Seed that root with the same preceding reviewed baseline to reproduce week-over-week labels.
