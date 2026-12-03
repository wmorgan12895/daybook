import { entryPreview } from "./entry-text.ts";

interface Searchable {
  readonly date: string;
  readonly heading: string;
  readonly body: string;
}

const COMBINING_MARKS = /\p{M}/gu;
const SPACES = /\s+/u;

function normalize(text: string): string {
  return text.normalize("NFKD").replace(COMBINING_MARKS, "").toLowerCase();
}

/** Entries containing every word of the query, newest first. */
export function searchEntries<T extends Searchable>(entries: Iterable<T>, query: string): T[] {
  const words = normalize(query).split(SPACES).filter(Boolean);
  if (words.length === 0) {
    return [];
  }
  return [...entries]
    .filter((entry) => {
      const haystack = normalize(entryPreview(entry));
      return words.every((word) => haystack.includes(word));
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}
