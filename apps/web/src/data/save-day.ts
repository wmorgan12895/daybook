import type { DiaryEntry, DiaryEntryRepository } from "./client.ts";

type DiaryEntries = ReadonlyMap<string, DiaryEntry>;

type DayChange =
  | { readonly kind: "stored"; readonly entry: DiaryEntry }
  | { readonly kind: "removed"; readonly date: string };

/** Saves the day, or deletes it when heading and text are both blank. */
async function saveDay(
  repository: DiaryEntryRepository,
  write: { readonly date: string; readonly heading: string; readonly body: string },
  now: Date,
): Promise<DayChange> {
  const { date, heading, body } = write;
  if (heading.trim() === "" && body.trim() === "") {
    await repository.remove(date);
    return { kind: "removed", date };
  }
  const entry = await repository.save(date, { heading, body, updatedAt: now.toISOString() });
  return { kind: "stored", entry };
}

function applyChange(entries: DiaryEntries, change: DayChange): DiaryEntries {
  const next = new Map(entries);
  if (change.kind === "removed") {
    next.delete(change.date);
  } else {
    next.set(change.entry.date, change.entry);
  }
  return next;
}

export type { DiaryEntries };
export { applyChange, saveDay };
