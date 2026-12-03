/** Plain-text views of an entry's Markdown, for list previews and search. */

const LINK = /\[(?<text>[^\]]*)\]\([^)]*\)/gu;
const LIST_MARKER = /^\s*(?:[-*+]|\d+[.)])\s+/gmu;
const EMPHASIS = /(?<marker>\*\*|__|\*|_)(?=\S)(?<text>[\s\S]*?\S)\k<marker>/gu;
const ESCAPE = /\\(?<character>[\\`*_[\]()#+\-.!])/gu;
const WHITESPACE = /\s+/gu;

function toPlainText(markdown: string): string {
  return markdown
    .replace(LINK, "$<text>")
    .replace(LIST_MARKER, "")
    .replace(EMPHASIS, "$<text>")
    .replace(EMPHASIS, "$<text>")
    .replace(ESCAPE, "$<character>")
    .replace(WHITESPACE, " ")
    .trim();
}

interface DiaryEntryText {
  readonly heading: string;
  readonly body: string;
}

function diaryEntryPreview(entry: DiaryEntryText): string {
  return [entry.heading.trim(), toPlainText(entry.body)].filter(Boolean).join(" — ");
}

function previewOf(entry: DiaryEntryText | undefined): string | undefined {
  return entry === undefined ? undefined : diaryEntryPreview(entry);
}

/** How a calendar cell is announced, so screen readers hear which days were written. */
function dayLabel(date: string, hasEntry: boolean): string {
  return hasEntry ? `${date}, has entry` : date;
}

export { dayLabel, diaryEntryPreview, previewOf, toPlainText };
