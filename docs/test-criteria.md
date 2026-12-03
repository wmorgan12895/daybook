# Test criteria

Which unit tests to keep, write or delete. End-to-end behaviour is covered by the Playwright
suite that `just verify` runs against the real container.

## The filter

Keep or write a test only if someone could get the behaviour wrong and the failure would be a
real product bug: a lost entry, the wrong day, a broken list, a crash on bad input.

Ask: what wrong behaviour could ship if this broke? If the answer is "TypeScript would catch it",
"the language works" or "a mock was called with the obvious argument", do not write the test.

High value in daybook:

- Date rules: time zones, month edges, leap days, "On this day".
- Markdown round trips, so nothing the editor writes is lost or mangled.
- Data at the boundary: malformed responses, hand-typed URLs, unavailable storage.
- Saving: blank entries are deleted, and a waiting save survives leaving the page.

## Prefer no test over a partial one

If a suite never exercises the unit's real job, delete it rather than keep side-path coverage.
A coverage floor (75%) catches untested modules; it is not a target to pad toward.

## Shape

- Assert outcomes, not calls: what the user would see or what was stored, not which function ran.
- Case count follows risk, not file size. Fewer sharp cases beat combinatorial padding.
- Test titles teach the rule, so a reader learns the product behaviour from them.
- Property tests (fast-check, Hypothesis) run 500 cases; the `suppressions` guard keeps it so.
- Data is synthetic. Never copy real diary text into a test.

## Clean up as you go

When editing tests, or code with nearby tests, delete ones that fail this filter rather than
leave tautological coverage.
