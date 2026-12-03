import { OrderedList } from "@tiptap/extension-list";
import { Markdown } from "@tiptap/markdown";
import { StarterKit } from "@tiptap/starter-kit";

const DIGIT_MARKER = /^\s*\d+[.)]\s/u;
const NON_DIGIT_MARKER_LINE = /^\s*[a-zA-Z]{1,2}[.)]\s|^\s*[ivxlcdmIVXLCDM]+[.)]\s/u;

const tiptapTokenizer = OrderedList.config.markdownTokenizer;
if (tiptapTokenizer === undefined) {
  throw new Error("@tiptap/extension-list no longer provides an ordered-list tokenizer");
}

/**
 * Tiptap's ordered-list tokenizer also accepts letters and Roman numerals as markers, so a
 * paragraph like "J. and I went out" would become a list item and lose the "J.". Lists only
 * start at a digit marker here, and stop before the first letter or numeral marker.
 */
const DigitOrderedList = OrderedList.extend({
  markdownTokenizer: {
    ...tiptapTokenizer,
    tokenize(src, tokens, lexer) {
      if (!DIGIT_MARKER.test(src)) {
        return;
      }
      const lines = src.split("\n");
      const end = lines.findIndex((line) => NON_DIGIT_MARKER_LINE.test(line));
      const digitLines = end === -1 ? src : lines.slice(0, end).join("\n");
      return tiptapTokenizer.tokenize(digitLines, tokens, lexer);
    },
  },
});

/** Exactly the formatting entries support: bold, italic, lists and links, stored as Markdown. */
export const editorExtensions = [
  StarterKit.configure({
    heading: false,
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
    underline: false,
    dropcursor: false,
    gapcursor: false,
    trailingNode: false,
    orderedList: false,
    link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
  }),
  DigitOrderedList,
  Markdown,
];
