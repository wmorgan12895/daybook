# Daybook

A personal daily diary: write about the day, look back by month, year and "on this day".

## Run it

Needs Docker. Entries are stored as JSON files in a `data` folder next to this file.

```sh
just up        # http://localhost:8080
```

## Develop

Needs Node 24+, pnpm, uv, just, Docker and gitleaks.

```sh
just setup     # dependencies, browser for end-to-end tests, git hooks
just dev       # API on :8080 and the web dev server on :5173
just verify    # every check, then the real container driven by Playwright
```

See [AGENTS.md](AGENTS.md) for how changes are made.
