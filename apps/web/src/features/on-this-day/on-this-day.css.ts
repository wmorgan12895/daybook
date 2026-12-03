import { style } from "@vanilla-extract/css";
import { vars } from "../../design-system/tokens.ts";

export const styles = {
  yearBanner: style({
    borderRadius: vars.radius.sm,
    backgroundColor: vars.color.surfaceRaised,
    padding: vars.space.lg,
  }),
};
