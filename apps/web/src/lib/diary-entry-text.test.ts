import { describe, expect, it } from "vitest";
import { diaryEntryPreview, toPlainText } from "./diary-entry-text.ts";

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

describe("diaryEntryPreview", () => {
  it("joins heading and body when both exist", () => {
    expect(diaryEntryPreview({ heading: "Thanksgiving", body: "Big *dinner*." })).toBe(
      "Thanksgiving — Big dinner.",
    );
    expect(diaryEntryPreview({ heading: "  ", body: "Only body" })).toBe("Only body");
    expect(diaryEntryPreview({ heading: "Only heading", body: "" })).toBe("Only heading");
  });
});
