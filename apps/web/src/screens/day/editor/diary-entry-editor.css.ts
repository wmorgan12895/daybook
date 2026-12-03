import { style } from "@vanilla-extract/css";
import { vars } from "../../../design-system/foundations/tokens.ts";

export const styles = {
  editor: style({
    display: "flex",
    flex: 1,
    flexDirection: "column",
    gap: vars.space.md,
    paddingInline: vars.space.lg,
    paddingBlock: vars.space.md,
  }),
  headingRow: style({
    display: "flex",
    alignItems: "center",
    gap: vars.space.sm,
  }),
  status: style({ flexShrink: 0 }),
  body: style({ position: "relative", flex: 1 }),
  placeholder: style({ position: "absolute", pointerEvents: "none" }),
};
