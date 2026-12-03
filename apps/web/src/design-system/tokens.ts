/** The design tokens for `*.css.ts` files; the only place style values are written. */
const vars = {
  color: {
    background: "var(--color-background)",
    surface: "var(--color-surface)",
    surfaceRaised: "var(--color-surface-raised)",
    border: "var(--color-border)",
    foreground: "var(--color-foreground)",
    muted: "var(--color-muted)",
    accent: "var(--color-accent)",
  },
  space: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.5rem",
  },
  radius: {
    sm: "0.25rem",
  },
  text: {
    lg: "1.125rem",
  },
  lineHeight: {
    prose: "1.6",
  },
  size: {
    editorMinHeight: "12rem",
    stickyTopBar: "6rem",
  },
  border: {
    hairline: "1px solid var(--color-border)",
  },
} as const;

const media = {
  wide: "screen and (min-width: 48rem)",
} as const;

export { media, vars };
