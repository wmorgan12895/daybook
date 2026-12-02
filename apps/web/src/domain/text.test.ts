import { describe, expect, it } from "vitest";
import { searchEntries } from "./search.ts";
import { entryPreview, toPlainText } from "./text.ts";

describe("toPlainText", () => {
  it.each([
    ["plain words", "plain words"],
    ["**bold** and *italic* and _also_", "bold and italic and also"],
    ["***both***", "both"],
    ["see [the venue](https://example.com) tonight", "see the venue tonight"],
    ["- one\n- two\n\n1. first\n2. second", "one two first second"],
    ["line one\n\nline two", "line one line two"],
    ["2 \\* 3 is 6", "2 * 3 is 6"],
    ["a * b * c", "a * b * c"],
  ])("%j becomes %j", (markdown, expected) => {
    expect(toPlainText(markdown)).toBe(expected);
  });
});

describe("entryPreview", () => {
  it("joins heading and body when both exist", () => {
    expect(entryPreview({ heading: "Thanksgiving", body: "Big *dinner*." })).toBe(
      "Thanksgiving — Big dinner.",
    );
    expect(entryPreview({ heading: "  ", body: "Only body" })).toBe("Only body");
    expect(entryPreview({ heading: "Only heading", body: "" })).toBe("Only heading");
  });
});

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
