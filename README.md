# Daybook

A personal daily diary: write about the day, look back by month, year and "on this day".

## Run it

Needs Docker.

```sh
just up        # http://localhost:8080
```

Locally the app runs on a synthetic diary in a `dev-data` folder next to this file (ignored by
git): most days from the start of the year before last until yesterday, with holidays, a leap
day, lists, links and a few gaps. It is created on first run; `just seed` replaces it with a fresh
copy. The seeder refuses to overwrite a folder it did not create, so it cannot clobber a real
diary.

## Develop

Needs Node 24+, pnpm, uv, just, Docker and gitleaks.

```sh
just setup     # dependencies, browser for end-to-end tests, git hooks
just dev       # API on :8080 and the web dev server on :5173, both on the synthetic diary
just verify    # every check, then the real container driven by Playwright
```

See [AGENTS.md](AGENTS.md) for how changes are made.
