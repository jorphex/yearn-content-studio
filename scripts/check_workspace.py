import argparse
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_PATHS = [
    "README.md",
    "Makefile",
    ".gitignore",
    "docs/BRAND.md",
    "docs/HANDOFF.md",
    "assets/README.md",
    "assets/catalog.json",
    "assets/public/brand/tokens.json",
    "assets/references/presskit-2026-11-01/presskit-capture.md",
    "research/README.md",
    "research/SOURCES.md",
    "research/API.md",
    "research/METRICS.md",
    "research/ONCHAIN.md",
    "research/PRODUCTS.md",
    "research/foundation/README.md",
    "research/foundation/FINDINGS.md",
    "research/foundation/collect.py",
    "research/foundation/analyze.py",
    "research/foundation/sources.json",
    "docs/CONTENT_WORKFLOW.md",
    "docs/templates/claim-packet.json",
    "socials/README.md",
    "socials/TOPICS.md",
    "video/README.md",
    "video/weekly/README.md",
    "video/weekly/weekly_build.py",
    "video/weekly/vault_board.py",
    "video/weekly/render.py",
    "video/weekly/templates/vault-steady.html",
    "video/weekly/templates/styfi-epoch.html",
    "video/weekly/templates/flex.html",
    "video/weekly/templates/tokens.css",
    "video/weekly/templates/chart.js",
    "verification/README.md",
    "verification/preservation.json",
    "verification/releases/README.md",
]
LOCAL_PATHS = ["AGENTS.md", "PLAN.md", "NOTES.md"]


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    parser = argparse.ArgumentParser(description="Check workspace paths and catalog hashes.")
    parser.add_argument("--public", action="store_true", help="Check the files included in a handoff checkout.")
    args = parser.parse_args()
    paths = REQUIRED_PATHS if args.public else REQUIRED_PATHS + LOCAL_PATHS
    failures = []
    for rel in paths:
        if not (ROOT / rel).is_file():
            failures.append(f"missing required path: {rel}")

    items = []
    catalog_path = ROOT / "assets/catalog.json"
    if catalog_path.is_file():
        catalog = json.loads(catalog_path.read_text())
        items = catalog.get("items", [])
        if args.public:
            items = [item for item in items if not item["file"].startswith("public/fonts/")]
        for item in items:
            file_path = ROOT / "assets" / item["file"]
            if not file_path.is_file():
                failures.append(f"missing catalog file: {item['file']}")
                continue
            expected = item.get("sha256")
            if expected and sha256(file_path) != expected:
                failures.append(f"hash mismatch: {item['file']}")
    else:
        failures.append("missing assets/catalog.json")

    archive = ROOT / "verification/preservation.json"
    reports = []
    if archive.is_file():
        hashes = json.loads(archive.read_text())["protected_sha256"]
        reports = [rel for rel in hashes if rel.startswith("verification/releases/")]
        for rel in reports:
            path = ROOT / rel
            if not path.is_file() or sha256(path) != hashes[rel]:
                failures.append(f"missing or changed release report: {rel}")

    if failures:
        for line in failures:
            print(line)
        return 1
    print(f"workspace ok: {len(paths)} required paths, {len(items)} catalog items, {len(reports)} release reports")
    return 0


if __name__ == "__main__":
    sys.exit(main())
