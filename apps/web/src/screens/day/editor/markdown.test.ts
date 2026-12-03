import { Editor } from "@tiptap/react";
import fc from "fast-check";
import { afterAll, describe, expect, it } from "vitest";
import { toPlainText } from "../../../lib/diary-entry-text.ts";
import { editorExtensions } from "./extensions.ts";

const editor = new Editor({ extensions: editorExtensions });

afterAll(() => {
  editor.destroy();
});

function roundTrip(markdown: string): string {
  editor.commands.setContent(markdown, { contentType: "markdown" });
  return editor.getMarkdown();
}

const word = fc.stringMatching(/^[A-Za-z0-9][A-Za-z0-9'.,!?]{0,8}$/u);
const words = fc.array(word, { minLength: 1, maxLength: 6 }).map((parts) => parts.join(" "));
const inline = fc.oneof(
  words,
  words.map((text) => `**${text}**`),
  words.map((text) => `*${text}*`),
  fc.tuple(words, word).map(([text, path]) => `[${text}](https://example.com/${path})`),
);
const plainParagraph = fc
  .array(inline, { minLength: 1, maxLength: 4 })
  .map((parts) => parts.join(" "));
const initialParagraph = fc
  .tuple(fc.constantFrom("A.", "J.", "I.", "iv.", "B)"), plainParagraph)
  .map(([initial, text]) => `${initial} ${text}`);
const paragraph = fc.oneof(plainParagraph, initialParagraph);
const list = fc
  .tuple(fc.boolean(), fc.array(paragraph, { minLength: 1, maxLength: 4 }))
  .map(([ordered, items]) =>
    items.map((item, index) => `${ordered ? `${index + 1}.` : "-"} ${item}`).join("\n"),
  );
const document = fc
  .array(fc.oneof(paragraph, list), { minLength: 1, maxLength: 4 })
  .map((blocks) => blocks.join("\n\n"));

describe("editor markdown", () => {
  it("keeps examples from real entries unchanged", () => {
    const entry = "Biked in, **weird** temperature.\n\nListened to *my Buddhism*.\n\n- one\n- two";
    expect(roundTrip(entry)).toBe(entry);
  });

  it.each([
    "J. and I went to the movie.",
    "1. Dinner\n\nI. guess that was it.",
    "1. **Bold** start\n2. *italic* start",
  ])("keeps %j unchanged", (entry) => {
    expect(roundTrip(entry)).toBe(entry);
  });

  it("never loses text, and a second round trip changes nothing", () => {
    fc.assert(
      fc.property(document, (markdown) => {
        const once = roundTrip(markdown);
        expect(toPlainText(once)).toBe(toPlainText(markdown));
        expect(roundTrip(once)).toBe(once);
      }),
    );
  });
});
