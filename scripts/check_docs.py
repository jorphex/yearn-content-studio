import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

DOCS = [
    "README.md",
    "docs/BRAND.md",
    "docs/HANDOFF.md",
    "assets/README.md",
    "research/README.md",
    "research/SOURCES.md",
    "research/API.md",
    "research/METRICS.md",
    "research/ONCHAIN.md",
    "research/PRODUCTS.md",
    "research/foundation/README.md",
    "research/foundation/FINDINGS.md",
    "docs/CONTENT_WORKFLOW.md",
    "socials/README.md",
    "socials/TOPICS.md",
    "video/README.md",
    "video/weekly/README.md",
    "verification/README.md",
    "verification/releases/README.md",
    "assets/references/presskit-2026-11-01/presskit-capture.md",
]
LOCAL_DOCS = ["AGENTS.md", "PLAN.md", "NOTES.md"]

MAX_WORDS = 20

LINE_RE = re.compile(r"`[^`]*`")


def prose_lines(text):
    in_fence = False
    for i, line in enumerate(text.splitlines(), 1):
        stripped = line.strip()
        if stripped.startswith("```"):
            in_fence = not in_fence
            continue
        if in_fence or stripped.startswith(("|", "#")) or not stripped:
            continue
        yield i, line


def check_line(i, line, rel, failures):
    line = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", line)
    line = LINE_RE.sub(" code ", line)
    for sentence in re.split(r"(?<=[.!?])\s+", line):
        sentence = sentence.strip()
        if not sentence or sentence.startswith('"'):
            continue
        sentence = sentence.strip('"')
        words = re.findall(r"\S+", sentence)
        if len(words) > MAX_WORDS:
            failures.append(f"{rel}:{i}: {len(words)} words: {sentence}")


def main():
    parser = argparse.ArgumentParser(description="Check documentation readability.")
    parser.add_argument("--public", action="store_true", help="Check the docs included in a handoff checkout.")
    args = parser.parse_args()
    docs = DOCS if args.public else DOCS + LOCAL_DOCS
    failures = []
    for rel in docs:
        path = ROOT / rel
        if not path.is_file():
            failures.append(f"missing doc: {rel}")
            continue
        for i, line in prose_lines(path.read_text()):
            check_line(i, line, rel, failures)

    if failures:
        for line in failures:
            print(line)
        return 1
    print(f"docs ok: {len(docs)} files, sentences <= {MAX_WORDS} words")
    return 0


if __name__ == "__main__":
    sys.exit(main())
