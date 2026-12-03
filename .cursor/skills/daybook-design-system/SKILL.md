---

name: daybook-design-system
description: >-
Decides where a look belongs in daybook and builds it: a design-system component or variant, or
a co-located vanilla-extract style. Use when styling anything in apps/web, adding a
component, changing themes or tokens, or when the tailwind ratchet or style tokens guard fails.
---

# Styling daybook

**Source of truth:** [design-system.md](../../../docs/design-system.md).

## Decide

1. Is there a design-system component or variant that already does it? Use it.
2. Will it appear in two places, or plausibly will? Add a component or variant in
   `apps/web/src/design-system` (Tailwind and `cva` are fine there).
3. Only one screen will ever have it? Add a `*.css.ts` next to its component, with
   every value from `apps/web/src/design-system/foundations/tokens.ts`.
4. Need a colour or value that does not exist? Add the token (and the colour to every theme in
   `apps/web/src/design-system/foundations/theme.css`); never inline it.

## Check

- `just check` runs the `tailwind ratchet`, `style tokens` and `layering` guards.
- `just verify` compares screenshots; a visual change needs new baselines and the owner's eye.
