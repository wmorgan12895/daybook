import { NavMenu } from "../components/nav-menu.tsx";
import { TopBar } from "../components/top-bar.tsx";
import { cn } from "../lib/utils.ts";
import { THEMES } from "../settings/theme.ts";
import { useTheme } from "../settings/use-theme.ts";

const SWATCHES = ["bg-surface", "bg-accent", "bg-tile-empty"] as const;

export function SettingsScreen() {
  const [theme, setTheme] = useTheme();

  return (
    <div className="flex min-h-full flex-col">
      <TopBar leading={<NavMenu />} title="Settings" />
      <div className="mx-auto w-full max-w-2xl p-4">
        <fieldset>
          <legend className="mb-3 text-lg">Theme</legend>
          <div className="grid grid-cols-2 gap-3">
            {THEMES.map(({ id, label }) => (
              <label
                className={cn(
                  "flex cursor-pointer flex-col gap-3 rounded-lg border-2 bg-background p-3 text-foreground has-focus-visible:ring-2 has-focus-visible:ring-accent",
                  theme === id ? "border-accent" : "border-border",
                )}
                data-theme={id}
                key={id}
              >
                <input
                  checked={theme === id}
                  className="sr-only"
                  name="theme"
                  onChange={() => setTheme(id)}
                  type="radio"
                  value={id}
                />
                <span aria-hidden={true} className="flex gap-1.5">
                  {SWATCHES.map((swatch) => (
                    <span
                      className={cn("size-6 rounded-full border border-border", swatch)}
                      key={swatch}
                    />
                  ))}
                </span>
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
