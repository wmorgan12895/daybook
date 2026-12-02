set shell := ["bash", "-euo", "pipefail", "-c"]

web := "apps/web"
bin := "node_modules/.bin"

# Install locked dependencies, the Playwright browser and the git hooks.
setup:
    pnpm install --frozen-lockfile
    uv sync --locked
    {{web}}/{{bin}}/playwright install chromium
    git config core.hooksPath .githooks

# Every check, the tests, then the production container driven by Playwright.
verify *args:
    uv run --locked python tools/verify/run.py {{args}}

# Fast static checks only.
check:
    uv run --locked python tools/verify/run.py --only static

# Format everything in place.
fmt:
    {{bin}}/biome check --write .
    uv run ruff format .
    uv run ruff check --fix .

# Regenerate the OpenAPI snapshot and the TypeScript types made from it.
contracts:
    uv run python -m daybook_api.openapi_snapshot > services/api/openapi.json
    cd {{web}} && {{bin}}/openapi-typescript ../../services/api/openapi.json -o src/data/api-types.ts

# API on :8080 with local data, and the Vite dev server on :5173 proxying to it.
dev:
    trap 'kill 0' EXIT; \
    DAYBOOK_ENV=local DAYBOOK_DATA_DIR=data uv run uvicorn daybook_api.main:create_app \
      --factory --port 8080 --reload --reload-dir services/api/src & \
    (cd {{web}} && {{bin}}/vite) & \
    wait

# The production container on http://localhost:8080, storing entries in ./data.
up:
    docker compose up --build
