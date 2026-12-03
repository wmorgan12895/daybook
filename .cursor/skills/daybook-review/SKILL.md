---

name: daybook-review
description: >-
Reviews a daybook change against the repo's guidelines, comment and test criteria, and design
system. Use when the user asks for a review of a branch, diff or pull request in daybook, or
before reporting finished work.
---

# Reviewing a daybook change

**Source of truth:** [code-guidelines.md](../../../docs/code-guidelines.md),
[design-system.md](../../../docs/design-system.md),
[comment-criteria.md](../../../docs/comment-criteria.md),
[test-criteria.md](../../../docs/test-criteria.md).

## Workflow

1. Run `just check`. Anything it reports is a finding; machines already enforce those rows, so
   do not re-review them by eye.
2. Read the diff against every guideline row whose "Enforced by" is review. Those are the rules
   only a reader can catch: hooks wrapping plain functions, Zod at boundaries, undefined checks
   around components, primitive props, honest loading and error states, clear names.
3. Apply the comment and test criteria to every touched file, not only changed lines.
4. Check styling went where the design system says it should.
5. If a mistake could have been caught by a check, propose the guard or fixture, as
   [AGENTS.md](../../../AGENTS.md) asks.

## Report

For each finding: the file and line, the rule it breaks (quote the row), and the smallest fix.
Order by impact. Say plainly when there are no findings.
