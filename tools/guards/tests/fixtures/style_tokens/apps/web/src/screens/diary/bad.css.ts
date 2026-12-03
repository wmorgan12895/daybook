import { style } from "@vanilla-extract/css";

export const styles = {
  raw: style({ color: "#fff", padding: "4px", margin: "1.5rem", background: "rgb(0, 0, 0)" }),
  tokens: style({ width: "100%", flex: 1, padding: vars.space.sm }),
};
