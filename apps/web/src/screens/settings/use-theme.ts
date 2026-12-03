import { useCallback, useState } from "react";
import { applyTheme, loadTheme, saveTheme, type ThemeId } from "./theme.ts";

export function useTheme(): readonly [ThemeId, (theme: ThemeId) => void] {
  const [theme, setTheme] = useState(() => loadTheme(globalThis.localStorage));
  const choose = useCallback((next: ThemeId) => {
    saveTheme(globalThis.localStorage, next);
    applyTheme(next, document.documentElement);
    setTheme(next);
  }, []);
  return [theme, choose];
}
