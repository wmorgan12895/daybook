import { describe, expect, it } from "vitest";
import { applyTheme, DEFAULT_THEME, loadTheme, parseTheme, saveTheme, THEMES } from "./theme.ts";

function memoryStorage() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      items.set(key, value);
    },
  };
}

const brokenStorage = {
  getItem: (): string | null => {
    throw new Error("storage disabled");
  },
  setItem: () => {
    throw new Error("storage disabled");
  },
};

describe("themes", () => {
  it("accepts only known theme ids", () => {
    for (const { id } of THEMES) {
      expect(parseTheme(id)).toBe(id);
    }
    expect(parseTheme(null)).toBe(DEFAULT_THEME);
    expect(parseTheme("neon")).toBe(DEFAULT_THEME);
  });

  it("remembers the chosen theme", () => {
    const storage = memoryStorage();
    expect(loadTheme(storage)).toBe(DEFAULT_THEME);
    saveTheme(storage, "paper");
    expect(loadTheme(storage)).toBe("paper");
  });

  it("falls back to the default when storage is unavailable", () => {
    expect(() => saveTheme(brokenStorage, "ember")).not.toThrow();
    expect(loadTheme(brokenStorage)).toBe(DEFAULT_THEME);
  });

  it("marks the document and the browser bar colour", () => {
    document.head.innerHTML = '<meta name="theme-color" content="#000000">';
    document.documentElement.style.setProperty("--color-surface", "#161c27");
    applyTheme("midnight", document.documentElement);
    expect(document.documentElement.getAttribute("data-theme")).toBe("midnight");
    expect(document.querySelector("meta")?.getAttribute("content")).toBe("#161c27");
  });
});
