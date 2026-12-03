# Code guidelines

How daybook's code is written. [AGENTS.md](../AGENTS.md) points here; comments and tests have
their own criteria in [comment-criteria.md](comment-criteria.md) and
[test-criteria.md](test-criteria.md), and styling in [design-system.md](design-system.md).

Every rule names what enforces it. A guard or lint rule is binding: `just verify` fails without
it. "review" means a person or agent checks it when reading the change. The `enforced by` guard
fails if a row names a check that does not exist, so this table cannot drift from the checks.

## Laws

Rules that are not broken. If one has to bend, say so in the change and add the reason here.

| Rule                                                                                                                           | Why                                                                                    | Enforced by                                    |
| ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- | ---------------------------------------------- |
| One component per file.                                                                                                        | Files stay small and each one has an obvious name to find it by.                       | guard: react structure                         |
| A file lives in the folder of the one screen that uses it; shared pieces go in `components`.                                   | You find code by the screen it is on, and deleting a screen deletes all of it.         | guard: layering                                |
| Screens read and change where they are through `routing` hooks, not react-router.                                              | The URL stays one choice in one folder; moving that state elsewhere touches only it.   | guard: layering                                |
| No `as` casts, `any`, or type-check suppressions.                                                                              | Each one switches TypeScript off from that point on.                                   | guard: suppressions, biome: noExplicitAny, tsc |
| The design system takes props only and imports nothing outside itself.                                                         | The bottom of every tree is reusable and behaves the same wherever it is placed.       | guard: layering                                |
| Hooks wrap plain functions; the rule itself lives in a function that can run without React.                                    | Business rules stay testable and reusable outside hooks.                               | review                                         |
| Screen and component code composes the design system; Tailwind stays in the design system.                                     | Utility classes on every element make each screen a one-off. Looks belong in variants. | guard: tailwind ratchet                        |
| A look only one screen or component has goes in a co-located `*.css.ts`, written with tokens; plain CSS only in `foundations`. | Typed, reviewable styles with no raw values and no inline styling.                     | guard: style tokens, guard: layering           |
| No functions inline in JSX props, except a one-line state setter such as `() => setOpen(true)`.                                | Named handlers keep the render readable and the logic findable.                        | guard: react structure                         |
| No comments inside JSX.                                                                                                        | The render should read on its own; names carry the meaning.                            | guard: react structure                         |
| No `useEffect` or `useLayoutEffect`; use the tool for the job, listed under the tables.                                        | Effects do every job ambiguously; one named tool per job keeps a single way to do it.  | guard: react structure                         |
| Data entering the app passes a Zod schema: API responses, browser storage and URL parameters.                                  | Those values are not ours until checked; everything past the boundary can trust types. | guard: layering, review                        |
| No console logging.                                                                                                            | Show the user what went wrong instead.                                                 | biome: noConsole                               |
| No commented-out code.                                                                                                         | It is forgotten; version control keeps the history.                                    | review                                         |

## Standards

Rules with some judgement in them. Follow them unless the change says why not.

| Rule                                                                                            | Why                                                                                  | Enforced by                                |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------ |
| Component files under 200 lines; other code under 300.                                          | A file should be readable whole. Longer usually hides a second component or concern. | guard: file size                           |
| Functions under 50 lines.                                                                       | Long functions are hard to read; split them into named helpers.                      | biome: noExcessiveLinesPerFunction, verify |
| Reuse a design-system component or variant before writing new markup.                           | One pattern applied everywhere beats many clever ones.                               | review                                     |
| Check for undefined around a component, not inside it; props are required by default.           | Components stay simple and the tree stops rendering sooner.                          | review                                     |
| Fetch data once, at the top, in a context; only `apps/web/src/data` talks to the network.       | Leaves can then be prop-based, and there is one place to look for loading.           | guard: layering                            |
| Props at the bottom of the tree are mostly primitives.                                          | Strings, numbers and booleans are predictable; big objects carry undefined corners.  | review                                     |
| Sizes are rem, from the tokens.                                                                 | Consistent and respects the reader's font size.                                      | guard: style tokens                        |
| Every view that loads designs its loading, empty and error states.                              | The app is honest about state.                                                       | review                                     |
| A distinct concern gets its own hook or component; one source of truth for each piece of state. | Big components are where bugs hide.                                                  | review                                     |

## Practices

Stylistic choices, kept for consistency.

| Rule                                                                                                           | Why                                       | Enforced by              |
| -------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------ |
| Named imports, including from React: `import { useState } from "react"`.                                       | One import style, and tree shaking works. | biome: noNamespaceImport |
| File names are kebab-case; a component's file is named after it.                                               | Easy to find from the component name.     | review                   |
| Names say what a thing is in the diary's words: no `utils`, `helpers` or `misc`.                               | Vague names collect unrelated code.       | review                   |
| Paths are built with `apps/web/src/routing/paths.ts`, never written by hand.                                   | One place to change a route.              | guard: layering          |
| Comments follow [comment-criteria.md](comment-criteria.md); tests follow [test-criteria.md](test-criteria.md). | Comments rot and partial tests mislead.   | review                   |

## Instead of an effect

- Something the user did: an event handler.
- A value worked out from other values: calculate it during render.
- State that should reset when a prop changes: give the component a `key`.
- Data or events from outside React that change over time: a store with `subscribe` and
  `getSnapshot`, read with `useSyncExternalStore` (see `apps/web/src/data/diary-entries-store.ts`).
- Doing something to a DOM node when it appears: a ref callback.
- A library's lifecycle, such as the editor closing: that library's own callback.
- Something that happens once when the app starts: `apps/web/src/main.tsx`, outside React.

## Python

The API, guards and seed tool use Ruff with every rule and Pyright strict; the comment and test
criteria apply there too.

| Rule                                                                | Why                                     | Enforced by                         |
| ------------------------------------------------------------------- | --------------------------------------- | ----------------------------------- |
| Every Ruff rule and strict Pyright, exceptions pinned with reasons. | The strictest settings, held in place.  | ruff, pyright, guard: strict config |
| Files only from storage; environment only from settings.            | One place for each kind of side effect. | guard: layering                     |
