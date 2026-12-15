"""Check layout, capture fixed frames and verify the encoded weekly clips."""

import hashlib
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import imageio_ffmpeg
from playwright.sync_api import sync_playwright

from weekly_build import usd

WIDTH, HEIGHT, FPS = 1600, 900, 24
EXPECTED_SECONDS = {"vault-steady": 6.0, "styfi-epoch": 3.6, "flex": 3.6}
LAYOUT = """
() => {
  const rect = e => e.getBoundingClientRect();
  const footer = rect(document.querySelector('.footer'));
  const content = [...document.querySelectorAll('.layer > :not(.footer)')];
  const gap = footer.top - Math.max(...content.map(el => rect(el).bottom));
  const strip = document.querySelector('#strip svg');
  const clippedStrip = strip && [...strip.querySelectorAll('text')].some(
    el => rect(el).left < rect(strip).left || rect(el).right > rect(strip).right
  );
  const overflow = Boolean(clippedStrip) || content.some(el => rect(el).left < 0 || rect(el).right > innerWidth)
    || document.querySelector('.layer').scrollWidth > innerWidth
    || document.querySelector('.layer').scrollHeight > innerHeight;
  const bars = [...document.querySelectorAll('#chart svg rect')];
  const bands = [...document.querySelectorAll('#chart svg text.value')]
    .filter(el => el.textContent.includes('–'));
  const bandGap = bars.length && bars.length === bands.length
    ? Math.min(...bars.map((bar, index) => rect(bands[index]).left - rect(bar).right))
    : null;
  return {
    footer_gap_px: gap, overflow, vault_band_gap_px: bandGap,
    logo: document.querySelector('.mark').naturalWidth > 0,
    fonts: [...document.fonts].length === 4
      && [...document.fonts].every(font => font.status === 'loaded'),
  };
}
"""


def check_numbers(page, slot, baseline):
    if page.locator(".footer").inner_text() != baseline["date"]:
        raise ValueError(f"{slot}: rendered date does not match the baseline")
    if slot == "vault-steady":
        rows = [row[col] for row in baseline["board"] for col in ("label", "delta", "fmt")]
        actual = page.locator("#chart text").all_text_contents()
        if any(value not in actual for value in rows):
            raise ValueError(f"{slot}: rendered vault rows do not match the baseline")
    elif slot == "styfi-epoch":
        if page.locator(".hero").inner_text() != f"{baseline['styfi_hero']:.2f}%":
            raise ValueError(f"{slot}: rendered APR does not match the baseline")
        if f"base {baseline['styfi_base']:.2f}%" not in page.locator(".herolabel").inner_text():
            raise ValueError(f"{slot}: rendered base APR does not match the baseline")
        if page.locator(".strip-title").text_content() != f"combined · {baseline['styfi_combined']:,.2f} YFI":
            raise ValueError(f"{slot}: rendered combined stake does not match the baseline")
    else:
        if page.locator(".hero").inner_text() != f"{baseline['flex_util']:.2f}%":
            raise ValueError(f"{slot}: rendered utilization does not match the baseline")
        stats = page.locator(".stat .v").all_text_contents()
        expected = (
            usd(baseline["flex_coll"]), usd(baseline["flex_debt"]),
            f"{baseline['flex_lend']:.2f}% · borrow {baseline['flex_borrow']:.2f}%",
            usd(baseline["flex_idle"]),
        )
        if not all(value.startswith(match) for value, match in zip(stats, expected, strict=True)):
            raise ValueError(f"{slot}: rendered Flex stats do not match the baseline")


def render(browser, directory, slot, baseline):
    page = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=2)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("requestfailed", lambda request: errors.append(request.url))
    try:
        page.goto((directory / f"{slot}.html").as_uri())
        page.evaluate("() => Promise.all([...document.fonts].map(font => font.load()))")
        seconds = page.evaluate("window.animSetup()")
        if seconds != EXPECTED_SECONDS[slot]:
            raise ValueError(f"{slot}: unexpected animation duration {seconds}")
        page.evaluate("(t) => window.animFrame(t)", seconds / 2)
        layout = page.evaluate(LAYOUT)
        check_numbers(page, slot, baseline)
        gap = layout["vault_band_gap_px"]
        if (
            errors or not layout["logo"] or not layout["fonts"] or layout["overflow"]
            or layout["footer_gap_px"] <= 0 or (slot == "vault-steady" and (gap is None or gap < 24))
        ):
            raise ValueError(f"{slot}: layout check failed: {layout}; browser errors: {errors}")
        print(f"{slot}: layout passed ({layout['footer_gap_px']:.0f}px footer clearance)", flush=True)
        with TemporaryDirectory(prefix="yearn-weekly-frames-") as temporary:
            frame_dir = Path(temporary)
            frame_count = int(seconds * FPS) + 1
            for frame in range(frame_count):
                page.evaluate("(t) => window.animFrame(t)", min(seconds, frame / FPS))
                page.screenshot(path=frame_dir / f"f{frame:04d}.png")
            if errors:
                raise ValueError(f"{slot}: browser errors: {errors}")
            clip = directory / f"{slot}.mp4"
            subprocess.run([
                imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-framerate", str(FPS),
                "-i", str(frame_dir / "f%04d.png"), "-c:v", "libx264", "-preset", "fast",
                "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", str(clip),
            ], check=True)
    finally:
        page.close()

    probe = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
        "stream=codec_name,width,height,pix_fmt,avg_frame_rate,nb_frames",
        "-of", "json", str(clip),
    ]))["streams"][0]
    expected = {
        "codec_name": "h264", "width": WIDTH * 2, "height": HEIGHT * 2,
        "pix_fmt": "yuv420p", "avg_frame_rate": f"{FPS}/1", "nb_frames": str(frame_count),
    }
    if probe != expected:
        raise ValueError(f"{slot}: unexpected stream {probe}")
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-xerror", "-i", str(clip),
                    "-f", "null", "-"], check=True)
    with clip.open("rb") as file:
        digest = hashlib.file_digest(file, "sha256").hexdigest()
    print(f"{slot}: {frame_count} frames verified", flush=True)
    return {"file": clip.name, "sha256": digest, "layout": layout, **probe}


def main():
    directory = Path(sys.argv[1]).resolve()
    baseline = json.loads((directory / "baseline.json").read_text())
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            clips = {slot: render(browser, directory, slot, baseline) for slot in sys.argv[2:]}
        finally:
            browser.close()
    (directory / "verification.json").write_text(json.dumps({"clips": clips}, indent=2) + "\n")


if __name__ == "__main__":
    main()
