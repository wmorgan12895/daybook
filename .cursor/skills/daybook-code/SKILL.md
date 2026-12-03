---

name: daybook-code
description: >-
Writes or refactors daybook's React and TypeScript to the repo's guidelines. Use when adding a
screen, component, hook or data change in apps/web, or when the user asks to bring code in line
with the house style.
---

# Writing daybook code

**Source of truth:** [code-guidelines.md](../../../docs/code-guidelines.md). Also apply
[comment-criteria.md](../../../docs/comment-criteria.md) and
[test-criteria.md](../../../docs/test-criteria.md) to every file you touch.

## Workflow

1. Find the layer from [architecture.md](../../../docs/architecture.md): lib rule, data,
   context, routing, design system, shared component or screen.
2. Put the rule in a plain function first (`lib` or `data`), then a thin hook over it if React
   needs it.
3. Build the screen from design-system components; read
   [design-system.md](../../../docs/design-system.md) before writing any styling.
4. Run `just check`. A failing guard names the rule; fix the code rather than the guard. Changing
   a guard, cap or baseline needs the owner (see [AGENTS.md](../../../AGENTS.md)).
5. Run `just verify` before reporting; attach the screenshots it writes.
