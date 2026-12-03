# Comment criteria

Comments are documentation that rots. Prefer clearer names and structure first; keep a comment
only when it still earns its place after the code is as readable as it can be.

## The filter

Keep or write a comment only if a reader would otherwise misread intent, usually because the code
looks wrong, surprising or incomplete without context that cannot live in a name.

Ask: what wrong conclusion would someone draw without this? If none, delete it. If they would not
know what a function does, rename or rewrite it first.

Worth keeping:

- Code that looks wrong but is load-bearing: a library quirk, a race, "do not simplify this".
- A diary rule that control flow does not show, such as leap-day handling on "On this day".
- A short JSDoc on an export, stating its main idea.
- The contract of a design-system component or prop, since callers should not need to read it.

Delete:

- Comments that restate the next line or the name.
- Prop or parameter JSDoc on screen and component code; rename the prop instead.
- Narration inside a function; it means the function needs splitting.
- Comments inside JSX (the `react structure` guard rejects them).
- Commented-out code.
- Long explanations papering over unclear code; refactor and keep only the invariant.

## Shape

- Short. Several sentences only when one cannot carry the rule.
- About stable things: formats, product rules, why something looks wrong. Not about control flow
  that will change.
- No links, except to a specific upstream bug or issue that a workaround depends on.

## Clean up as you go

When editing a file for any reason, apply these criteria to the whole file. Do not open unrelated
files only to scrub comments.
