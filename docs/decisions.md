# Decisions

Choices that code cannot show, with the reason. Change one only with the owner.

## Product

- One user, data keyed by user ID so more could be added. One entry per day: optional heading and
  Markdown text (bold, italic, bulleted and numbered lists, links). Photos come in phase 4.
- Screens follow Diarium: month calendar with the day list (the start screen), entry editor, year
  grid, on this day, plus search.
- No app lock, tags, ratings, location or "missing days" banner.
- Future days cannot be written. The rule lives in the editor, not the API, because the phone and
  the server can disagree about what today is.
- Markdown lists are numbered with digits only, so a sentence starting "J. went" stays a sentence.
- The theme is a per-device preference kept in the browser, not part of the diary, so the API and
  entry format do not change for it.
- Local development always uses a synthetic diary, never real entries, so the real diary (in the
  cloud from phase 3) and the test one cannot be confused.

## Data

- Plain JSON files, one per day, rather than a database: readable without the app, trivially
  backed up, identical locally and in the bucket.
- Conflicts: the newer edit wins. The bucket (phase 3) keeps every version forever, so a lost
  edit can be recovered.
- No end-to-end encryption; the bucket is private to the owner's Google account.
- Real diary content never enters the repo, and deploy automation cannot read the diary bucket.

## Platform

- Phases 1 and 2 run only locally, in the same container that phase 3 deploys to Cloud Run.
- Android (phase 6) wraps the same web build with Capacitor and works offline.

## Guardrails

- Strictest presets for Biome, TypeScript, Ruff and Pyright; exceptions are listed with reasons in
  the config and pinned by `tools/guards/src/daybook_guards/strict_config.py`.
- Suppression caps start at zero and only go down.
- Tests run on the host with locked versions rather than inside a test image: the guards need git,
  and the container step already proves the shipped image works.
- The web app keeps TypeScript 5.8 next to the root's TypeScript 7 only because openapi-typescript
  needs the TypeScript 5 compiler API.
- Coverage floors are 75%: high enough to catch an untested module, low enough that nobody pads
  toward them with tests the test criteria would delete.
- Biome's `all` preset reports some rules, including the 50-line function limit, only as
  information, which `biome ci` lets through; verify fails on any of them instead.

## Code style

- Tailwind is for the component library, not for every element: it lives in the design system,
  and screens compose those components. A per-file ratchet, rather than a hard folder ban,
  holds everything else at its baseline (zero today), so a rare exception can be approved.
- A look only one screen has is written with vanilla-extract in a `*.css.ts` beside the
  component: typed, compiled to plain CSS, tokens only. Chosen over CSS Modules (untyped under
  the strict TypeScript settings) and styled-components (a runtime cost).
- Zod checks everything entering the app: API responses, browser storage and URL parameters. The
  API schema is checked against the generated OpenAPI types, so the two cannot drift apart.
- Code is organised by screen, because that is how the app is navigated: a file lives with the
  one screen that uses it, and moves to `components` once a second screen needs it.
- The record is called a diary entry everywhere in code (`DiaryEntry`, `useDiaryEntries`). The
  `/api/entries` paths and the `entries` folder on disk keep their names, so stored data and
  the HTTP contract are unchanged.
- Where a screen is looking (the open day, the shown month or year, the search) stays in the
  URL, so Android's back button, a refresh and links all restore it without a hand-built back
  stack. Screens reach it only through `routing` hooks, so moving it into context state later
  would change one folder.
- No effects. `useEffect` does many jobs and makes each one ambiguous, so every job has one
  named tool instead (listed in the code guidelines), and a guard holds the count at zero. The
  diary is a store read with `useSyncExternalStore`, which is also the shape the phase 6 offline
  store needs. The drawer is a native `<dialog>`, which handles Escape and traps focus itself.
- End-to-end tests run in Playwright's pinned Docker image on linux/amd64, locally and in CI, so
  there is one set of screenshot baselines and fonts match everywhere. On Apple silicon that
  step is emulated and takes under a minute rather than seconds; flaky screenshots would cost more.
