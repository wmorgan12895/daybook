import { style } from "@vanilla-extract/css";
import { vars } from "../../design-system/tokens.ts";

export const styles = {
  searchBox: style({
    borderBottom: vars.border.hairline,
    paddingInline: vars.space.lg,
    paddingBlock: vars.space.md,
  }),
};
