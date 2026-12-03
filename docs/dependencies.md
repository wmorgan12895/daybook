# Dependencies

The allowlist read by `tools/guards/src/daybook_guards/dependencies.py`: every package in a manifest
appears here with a reason, and every row here is in a manifest. Adding a runtime dependency needs
the owner's approval.

| Package                        | Ecosystem | Scope   | Why                                                                                                                     |
| ------------------------------ | --------- | ------- | ----------------------------------------------------------------------------------------------------------------------- |
| `react`                        | npm       | runtime | UI library.                                                                                                             |
| `react-dom`                    | npm       | runtime | Renders React in the browser.                                                                                           |
| `react-router`                 | npm       | runtime | URL routes for the screens, so back and deep links work.                                                                |
| `@tiptap/react`                | npm       | runtime | The entry editor.                                                                                                       |
| `@tiptap/pm`                   | npm       | runtime | ProseMirror, the engine under Tiptap; a required peer.                                                                  |
| `@tiptap/starter-kit`          | npm       | runtime | Paragraphs, bold, italic, lists and links for the editor.                                                               |
| `@tiptap/extension-list`       | npm       | runtime | Replaces the ordered-list tokenizer that turned "J. went" into a list.                                                  |
| `@tiptap/markdown`             | npm       | runtime | Stores entries as Markdown rather than editor JSON.                                                                     |
| `class-variance-authority`     | npm       | runtime | Shadcn component variants.                                                                                              |
| `clsx`                         | npm       | runtime | Shadcn class name joining.                                                                                              |
| `tailwind-merge`               | npm       | runtime | Shadcn class conflict resolution.                                                                                       |
| `lucide-react`                 | npm       | runtime | Icons, as used by Shadcn.                                                                                               |
| `zod`                          | npm       | runtime | Validates data entering the app: API responses, browser storage and URL parameters.                                     |
| `@vanilla-extract/css`         | npm       | runtime | Typed, build-time styles for screens and shared components, next to the component; emits plain CSS.                     |
| `@vanilla-extract/vite-plugin` | npm       | dev     | Compiles `*.css.ts` style files during the Vite build.                                                                  |
| `typescript`                   | npm       | dev     | `tsc` 7 type checks the repo; the web app pins 5.8 only because openapi-typescript needs the TypeScript 5 compiler API. |
| `@biomejs/biome`               | npm       | dev     | Formatter and linter for TypeScript, JSON and CSS.                                                                      |
| `knip`                         | npm       | dev     | Finds unused files, exports and dependencies.                                                                           |
| `pyright`                      | npm       | dev     | Strict Python type checking.                                                                                            |
| `vite`                         | npm       | dev     | Dev server and production build.                                                                                        |
| `@vitejs/plugin-react`         | npm       | dev     | React support for Vite.                                                                                                 |
| `tailwindcss`                  | npm       | dev     | Styling.                                                                                                                |
| `@tailwindcss/vite`            | npm       | dev     | Tailwind build integration.                                                                                             |
| `vitest`                       | npm       | dev     | Unit and property tests.                                                                                                |
| `@vitest/coverage-v8`          | npm       | dev     | Coverage floor for the date and data modules.                                                                           |
| `fast-check`                   | npm       | dev     | Property tests with 500 cases.                                                                                          |
| `jsdom`                        | npm       | dev     | Browser APIs for the editor tests.                                                                                      |
| `@playwright/test`             | npm       | dev     | Drives the real container in `just verify`.                                                                             |
| `openapi-typescript`           | npm       | dev     | Generates TypeScript types from the OpenAPI snapshot.                                                                   |
| `@types/node`                  | npm       | dev     | Types for config files.                                                                                                 |
| `@types/react`                 | npm       | dev     | Types for React.                                                                                                        |
| `@types/react-dom`             | npm       | dev     | Types for React DOM.                                                                                                    |
| `fastapi`                      | python    | runtime | The API and its OpenAPI contract.                                                                                       |
| `pydantic`                     | python    | runtime | The entry schema, the single source of the entry format.                                                                |
| `uvicorn`                      | python    | runtime | Serves the API in the container.                                                                                        |
| `pytest`                       | python    | dev     | Test runner.                                                                                                            |
| `pytest-cov`                   | python    | dev     | Coverage floor.                                                                                                         |
| `hypothesis`                   | python    | dev     | Property tests with 500 cases.                                                                                          |
| `httpx2`                       | python    | dev     | FastAPI's test client; the maintained fork without the deprecation warning that fails the tests.                        |
| `ruff`                         | python    | dev     | Python formatter and linter.                                                                                            |
