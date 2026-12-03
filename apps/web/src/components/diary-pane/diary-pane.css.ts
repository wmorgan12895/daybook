import { style } from "@vanilla-extract/css";
import { media, vars } from "../../design-system/foundations/tokens.ts";

export const styles = {
  pane: style({
    display: "flex",
    flexDirection: "column",
    minHeight: "100%",
    "@media": { [media.wide]: { height: "100%", minHeight: 0 } },
  }),
  calendar: style({
    backgroundColor: vars.color.surface,
    paddingInline: vars.space.sm,
    paddingBottom: vars.space.md,
  }),
  days: style({
    flex: 1,
    "@media": { [media.wide]: { minHeight: 0, overflowY: "auto" } },
  }),
};
