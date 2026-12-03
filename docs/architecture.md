# Architecture

One container serves the website and the API from the same origin.

- `apps/web`: React app. `apps/web/src/domain` holds pure date, text and search rules;
  `apps/web/src/data` is the only code that talks to the API; `apps/web/src/screens` are the
  routes; `apps/web/src/editor` is the Markdown editor.
- `services/api`: FastAPI. Requests flow `routes -> service -> storage`; only
  `services/api/src/daybook_api/storage` touches files. `services/api/src/daybook_api/settings.py`
  is the only reader of environment variables.
- `services/api/openapi.json` is the committed contract. `apps/web/src/data/api-types.ts` is
  generated from it by `just contracts`, and verify fails if either drifts.
- `tools/guards`: the repo's own checks. `tools/verify/run.py`: the single verify command.
- `tools/seed`: writes the synthetic development diary through the API's own model and storage,
  so it always matches the real format. Verify uses its own small, fixed fixture instead
  (`tools/verify/fixtures`), so screenshots never change with the date.

## Storage

Each day is one JSON file, at the same path locally and (from phase 3) in the bucket:

```text
users/{userId}/entries/{yyyy}/{yyyy-mm-dd}.json
```

A save carries the time it was written; the server keeps whichever version is newer
(`PUT /api/entries/{day}`). An empty entry is deleted rather than stored.

## Settings

| Variable              | Meaning                                                                         |
| --------------------- | ------------------------------------------------------------------------------- |
| DAYBOOK_ENV           | `local` is the only value until sign-in exists; anything else refuses to start. |
| DAYBOOK_DATA_DIR      | Folder holding the users tree above.                                            |
| DAYBOOK_STATIC_DIR    | Built website to serve; unset in development, where Vite serves it.             |
| DAYBOOK_BLOCK_NETWORK | `1` refuses every outbound connection except loopback; used by verify.          |
