import { describe, expect, it } from "vitest";
import type { DiaryEntry, DiaryEntryRepository } from "./client.ts";
import { applyChange, type DiaryEntries, saveDay } from "./save-day.ts";

const NOW = new Date("2026-11-25T12:00:00Z");

function memoryRepository(
  initial: DiaryEntries,
): DiaryEntryRepository & { readonly stored: DiaryEntries } {
  const stored = new Map(initial);
  return {
    stored,
    list: () => Promise.resolve([...stored.values()]),
    save(date, write) {
      const entry: DiaryEntry = { schemaVersion: 1, date, ...write };
      stored.set(date, entry);
      return Promise.resolve(entry);
    },
    remove(date) {
      stored.delete(date);
      return Promise.resolve();
    },
  };
}

const existing: DiaryEntry = {
  schemaVersion: 1,
  date: "2026-11-24",
  heading: "Rain",
  body: "Stayed in.",
  updatedAt: "2026-11-24T20:00:00.000Z",
};

describe("saveDay", () => {
  it("stores a written day and adds it to the entries", async () => {
    const repository = memoryRepository(new Map());
    const write = { date: "2026-11-25", heading: "", body: "Walked the canal." };
    const change = await saveDay(repository, write, NOW);
    const entries = applyChange(new Map(), change);
    expect(entries.get("2026-11-25")?.body).toBe("Walked the canal.");
    expect(repository.stored.get("2026-11-25")?.updatedAt).toBe(NOW.toISOString());
  });

  it("deletes a day whose heading and text were cleared", async () => {
    const before = new Map([[existing.date, existing]]);
    const repository = memoryRepository(before);
    const write = { date: existing.date, heading: "  ", body: "\n" };
    const entries = applyChange(before, await saveDay(repository, write, NOW));
    expect(entries.has(existing.date)).toBe(false);
    expect(repository.stored.has(existing.date)).toBe(false);
  });
});
