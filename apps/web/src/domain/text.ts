/** Plain-text views of an entry's Markdown, for list previews and search. */

const LINK = /\[(?<text>[^\]]*)\]\([^)]*\)/gu;
const LIST_MARKER = /^\s*(?:[-*+]|\d+[.)])\s+/gmu;
const EMPHASIS = /(?<marker>\*\*|__|\*|_)(?=\S)(?<text>[\s\S]*?\S)\k<marker>/gu;
const ESCAPE = /\\(?<character>[\\`*_[\]()#+\-.!])/gu;
const WHITESPACE = /\s+/gu;

export function toPlainText(markdown: string): string {
  return markdown
    .replace(LINK, "$<text>")
    .replace(LIST_MARKER, "")
    .replace(EMPHASIS, "$<text>")
    .replace(EMPHASIS, "$<text>")
    .replace(ESCAPE, "$<character>")
    .replace(WHITESPACE, " ")
    .trim();
}

export function entryPreview(entry: { readonly heading: string; readonly body: string }): string {
  return [entry.heading.trim(), toPlainText(entry.body)].filter(Boolean).join(" — ");
}
