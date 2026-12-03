import { style } from "@vanilla-extract/css";
import { vars } from "../../design-system/foundations/tokens.ts";

export const styles = {
  months: style({
    paddingInline: vars.space.sm,
    paddingBottom: vars.space.xl,
  }),
  month: style({ scrollMarginTop: vars.size.stickyTopBar }),
  monthTitle: style({ paddingBlock: vars.space.md }),
};
