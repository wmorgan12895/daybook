import { z } from "zod";

/** Each id has a matching [data-theme] block in src/design-system/theme.css. */
const THEMES = [
  { id: "forest", label: "Forest" },
  { id: "midnight", label: "Midnight" },
  { id: "ember", label: "Ember" },
  { id: "paper", label: "Paper" },
] as const;

type ThemeId = (typeof THEMES)[number]["id"];

const DEFAULT_THEME: ThemeId = "forest";
const STORAGE_KEY = "daybook.theme";

const themeSchema = z.enum(THEMES.map((theme) => theme.id)).catch(DEFAULT_THEME);

type ThemeStorage = Pick<Storage, "getItem" | "setItem">;

function parseTheme(value: unknown): ThemeId {
  return themeSchema.parse(value);
}

/** The theme is a per-device preference, so it lives in the browser rather than the diary. */
function loadTheme(storage: ThemeStorage): ThemeId {
  try {
    return parseTheme(storage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_THEME;
  }
}

function saveTheme(storage: ThemeStorage, theme: ThemeId): void {
  try {
    storage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable (private browsing); the choice then lasts for this visit.
  }
}

function applyTheme(theme: ThemeId, root: HTMLElement): void {
  root.setAttribute("data-theme", theme);
  const surface = getComputedStyle(root).getPropertyValue("--color-surface").trim();
  const meta = root.ownerDocument.querySelector('meta[name="theme-color"]');
  if (meta !== null && surface !== "") {
    meta.setAttribute("content", surface);
  }
}

export type { ThemeId };
export { applyTheme, DEFAULT_THEME, loadTheme, parseTheme, saveTheme, THEMES };
