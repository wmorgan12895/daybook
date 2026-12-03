import { describe, expect, it } from "vitest";
import { searchEntries } from "./search.ts";

describe("searchEntries", () => {
  const entries = [
    { date: "2024-12-01", heading: "", body: "Played **cubitos** with Joe" },
    { date: "2025-12-01", heading: "The Beths!", body: "Great show, quesadilla after." },
    { date: "2026-11-25", heading: "", body: "Wild horse 9, so funny. Café after." },
  ];

  it("needs every word, ignores case and formatting, newest first", () => {
    expect(searchEntries(entries, "CUBITOS joe").map((e) => e.date)).toEqual(["2024-12-01"]);
    expect(searchEntries(entries, "after").map((e) => e.date)).toEqual([
      "2026-11-25",
      "2025-12-01",
    ]);
    expect(searchEntries(entries, "beths show")).toHaveLength(1);
    expect(searchEntries(entries, "cubitos beths")).toEqual([]);
  });

  it("ignores accents and empty queries", () => {
    expect(searchEntries(entries, "cafe")).toHaveLength(1);
    expect(searchEntries(entries, "   ")).toEqual([]);
  });
});
