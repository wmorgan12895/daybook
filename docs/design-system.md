# Design system

Everything daybook looks like comes from `apps/web/src/design-system`. Feature code arranges
those components; it does not style elements itself.

## Philosophy

A diary is read and written in quiet moments. The interface stays calm and gets out of the way of
the writing.

1. **The writing leads.** Chrome is compact and recedes; entries get the space.
2. **Less, but better.** Fewer patterns, applied the same way everywhere. Reuse a component or
   variant before adding one; delete before adding.
3. **Everything is semantic.** Colours, spacing and type come from tokens named by role, so every
   theme works without per-screen decisions.
4. **Accessible by default.** Every control is reachable by keyboard with a visible focus ring;
   icon-only buttons carry a label; state is never shown by colour alone.
5. **Honest about state.** Loading, empty, saving and failed states are designed, never silent.

## Where things go

| Need                                             | Put it                                                                |
| ------------------------------------------------ | --------------------------------------------------------------------- |
| A colour, per theme                              | `apps/web/src/design-system/theme.css`, in every `[data-theme]` block |
| A spacing, size or other value for `*.css.ts`    | `apps/web/src/design-system/tokens.ts`                                |
| A look used, or likely to be used, in two places | A design-system component or a new variant on one                     |
| A layout or look that only one feature will have | A `*.css.ts` file next to the feature component, using tokens         |

Inside the design system, components use Tailwind classes and `cva` variants. Variant names
describe purpose (`ghost`, `muted`, `dated`), not appearance. When a variant overrides a base
class, pass the result through `cn` so the override wins.

Design-system components take props only. They never import contexts, data, routing helpers or
features, so they work the same anywhere. `className` is accepted only by `Text` and `Column`,
and only for a feature's `*.css.ts` layout class.

Feature `*.css.ts` files use vanilla-extract and read every value from `apps/web/src/design-system/tokens.ts`; raw colours,
pixel or rem values are rejected by the `style tokens` guard. The `tailwind ratchet` guard counts
Tailwind classes in feature code against `tools/guards/tailwind-baseline.json`, which may only go
down; it is empty today, and raising it needs the owner.

## Components

| Component       | For                                                                   |
| --------------- | --------------------------------------------------------------------- |
| `Button`        | Actions. Variants `default`, `ghost`; sizes `default`, `icon`, `fab`. |
| `ButtonLink`    | A link that looks like a `Button`.                                    |
| `Input`         | Text fields. Variant `heading` for the entry heading.                 |
| `Text`          | Body text in the type scale: size, tone, line clamp and alignment.    |
| `Page`          | The full-height column every screen sits in.                          |
| `Column`        | A centred reading column with width, gap and padding variants.        |
| `SplitView`     | List beside detail on wide screens; phones show the primary side.     |
| `TopBar`        | The sticky title bar with leading and trailing controls.              |
| `RowLink`       | One tappable row of a list. Layouts `dated` and `stacked`.            |
| `DateBadge`     | Weekday over a large day number, at the start of a dated row.         |
| `EmptyState`    | Loading, empty and error messages.                                    |
| `WeekdayHeader` | The weekday names above a month, inline or sticky.                    |
| `MonthGrid`     | Lays day cells out in Sunday-first weekday columns.                   |
| `CalendarDay`   | A day in the month calendar, with highlight and entry dot.            |
| `DayTile`       | A day in the year grid, filled when written.                          |
| `Drawer`        | The navigation panel; Escape or a tap beside it closes it.            |
| `DrawerLink`    | A link in the drawer, marked when it is the current page.             |
| `ChoiceCard`    | One option of a radio group drawn as a card, optionally in a theme.   |
| `ThemeSwatches` | The active theme's main colours, for previews.                        |
| `Toolbar`       | A labelled row of tool buttons.                                       |
