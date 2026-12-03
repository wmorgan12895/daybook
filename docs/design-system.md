# Design system

Everything daybook looks like comes from `apps/web/src/design-system`. Screens arrange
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

| Need                                             | Put it                                                                            |
| ------------------------------------------------ | --------------------------------------------------------------------------------- |
| A colour, per theme                              | `apps/web/src/design-system/foundations/theme.css`, in every `[data-theme]` block |
| A spacing, size or other value for `*.css.ts`    | `apps/web/src/design-system/foundations/tokens.ts`                                |
| A look used, or likely to be used, in two places | A design-system component or a new variant on one                                 |
| A layout or look only one screen will have       | A `*.css.ts` file next to that component, using tokens                            |

Inside the design system, components use Tailwind classes and `cva` variants. Variant names
describe purpose (`ghost`, `muted`, `dated`), not appearance. When a variant overrides a base
class, pass the result through `cn` so the override wins.

Design-system components take props only. They never import contexts, data, routing helpers or
screens, so they work the same anywhere. `className` is accepted only by `Text` and `Column`,
and only for a screen's `*.css.ts` layout class.

Screen and component `*.css.ts` files use vanilla-extract and read every value from `apps/web/src/design-system/foundations/tokens.ts`; raw colours,
pixel or rem values are rejected by the `style tokens` guard. The `tailwind ratchet` guard counts
Tailwind classes outside the design system against `tools/guards/tailwind-baseline.json`, which may only go
down; it is empty today, and raising it needs the owner.

## Components

Each lives in the subfolder named in the first column. `foundations` holds no components: it has
the tokens, the themes and `cn`.

| Folder     | Component       | For                                                                   |
| ---------- | --------------- | --------------------------------------------------------------------- |
| `layout`   | `Page`          | The full-height column every screen sits in.                          |
| `layout`   | `Column`        | A centred reading column with width, gap and padding variants.        |
| `layout`   | `SplitView`     | List beside detail on wide screens; phones show the primary side.     |
| `layout`   | `TopBar`        | The sticky title bar with leading and trailing controls.              |
| `layout`   | `Drawer`        | The navigation panel; Escape or a tap beside it closes it.            |
| `layout`   | `DrawerLink`    | A link in the drawer, marked when it is the current page.             |
| `layout`   | `Toolbar`       | A labelled row of tool buttons.                                       |
| `controls` | `Button`        | Actions. Variants `default`, `ghost`; sizes `default`, `icon`, `fab`. |
| `controls` | `ButtonLink`    | A link that looks like a `Button`.                                    |
| `controls` | `Input`         | Text fields. Variant `heading` for the entry heading.                 |
| `controls` | `ChoiceCard`    | One option of a radio group drawn as a card, optionally in a theme.   |
| `controls` | `ThemeSwatches` | The active theme's main colours, for previews.                        |
| `display`  | `Text`          | Body text in the type scale: size, tone, line clamp and alignment.    |
| `display`  | `RowLink`       | One tappable row of a list. Layouts `dated` and `stacked`.            |
| `display`  | `DateBadge`     | Weekday over a large day number, at the start of a dated row.         |
| `display`  | `EmptyState`    | Loading, empty and error messages.                                    |
| `calendar` | `WeekdayHeader` | The weekday names above a month, inline or sticky.                    |
| `calendar` | `MonthGrid`     | Lays day cells out in Sunday-first weekday columns.                   |
| `calendar` | `CalendarDay`   | A day in the month calendar, with highlight and entry dot.            |
| `calendar` | `DayTile`       | A day in the year grid, filled when written.                          |
