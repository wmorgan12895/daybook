import { describe, expect, it } from "vitest";
import { readDate, readYear, readYearMonth } from "./params.ts";

describe("URL parameters", () => {
  it("read valid values", () => {
    expect(readDate("2024-02-29")).toBe("2024-02-29");
    expect(readYearMonth("2026-11")).toEqual({ year: 2026, month: 11 });
    expect(readYear("2025")).toBe(2025);
  });

  it("ignore anything hand-typed that does not parse", () => {
    for (const value of [null, undefined, "", "2025-02-29", "tomorrow"]) {
      expect(readDate(value)).toBeUndefined();
    }
    for (const value of [null, "", "2026-13", "11-2026"]) {
      expect(readYearMonth(value)).toBeUndefined();
    }
    for (const value of [null, "", "0", "20x6", "2026.5"]) {
      expect(readYear(value)).toBeUndefined();
    }
  });
});
