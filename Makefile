.PHONY: check public-check workspace-check docs-check research-check video-check video-samples video-render video-verify

COMPOSITION ?= brand-card
COMPOSITION_ARG = -- --composition=$(COMPOSITION)

check: workspace-check docs-check research-check video-check

public-check: video-check
	uv run --no-project python scripts/check_workspace.py --public
	uv run --no-project python scripts/check_docs.py --public

workspace-check:
	uv run --no-project python scripts/check_workspace.py

docs-check:
	uv run --no-project python scripts/check_docs.py

research-check:
	uv run --no-project python scripts/verify_research_e2e.py

video-check:
	npm run check --workspace video/remotion

video-samples:
	npm run samples --workspace video/remotion $(COMPOSITION_ARG)

video-render:
	npm run render --workspace video/remotion $(COMPOSITION_ARG)

video-verify:
	npm run verify --workspace video/remotion $(COMPOSITION_ARG)
