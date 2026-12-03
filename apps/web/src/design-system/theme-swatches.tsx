const SWATCHES = ["bg-surface", "bg-accent", "bg-tile-empty"] as const;

/** The active theme's main colours, for previewing a theme. */
export function ThemeSwatches() {
  return (
    <span aria-hidden={true} className="flex gap-1.5">
      {SWATCHES.map((swatch) => (
        <span className={`size-6 rounded-full border border-border ${swatch}`} key={swatch} />
      ))}
    </span>
  );
}
