import { globalStyle, style } from "@vanilla-extract/css";
import { vars } from "../../../design-system/foundations/tokens.ts";

const prose = style({
  outline: "none",
  minHeight: vars.size.editorMinHeight,
  fontSize: vars.text.lg,
  lineHeight: vars.lineHeight.prose,
});

globalStyle(`${prose} p + p`, { marginTop: vars.space.md });

globalStyle(`${prose} ul`, { listStyle: "disc", paddingLeft: vars.space.xl });

globalStyle(`${prose} ol`, { listStyle: "decimal", paddingLeft: vars.space.xl });

globalStyle(`${prose} a`, { color: vars.color.accent, textDecoration: "underline" });

export const styles = { prose };
