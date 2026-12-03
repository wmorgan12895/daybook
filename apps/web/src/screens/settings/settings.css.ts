import { style } from "@vanilla-extract/css";
import { vars } from "../../design-system/foundations/tokens.ts";

export const styles = {
  legend: style({ marginBottom: vars.space.md }),
  themes: style({
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: vars.space.md,
  }),
};
