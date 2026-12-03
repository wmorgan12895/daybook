import { describe, expect, it } from "vitest";
import type { DiaryEntry, DiaryEntryRepository } from "./client.ts";
import { createDiaryEntriesStore, type DiaryEntries } from "./diary-entries-store.ts";

const NOW = new Date("2026-11-25T12:00:00Z");

const existing: DiaryEntry = {
  schemaVersion: 1,
  date: "2026-11-24",
  heading: "Rain",
  body: "Stayed in.",
  updatedAt: "2026-11-24T20:00:00.000Z",
};

function memoryRepository(
  initial: DiaryEntries,
): DiaryEntryRepository & { readonly stored: Map<string, DiaryEntry> } {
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

async function loadedStore(repository: DiaryEntryRepository) {
  const store = createDiaryEntriesStore(repository, () => NOW);
  const loaded = new Promise<void>((resolve) => {
    store.subscribe(resolve);
  });
  await loaded;
  return store;
}

describe("the diary entries store", () => {
  it("loads every entry and tells subscribers", async () => {
    const store = await loadedStore(memoryRepository(new Map([[existing.date, existing]])));
    expect(store.getSnapshot().status).toBe("ready");
    expect(store.getSnapshot().entries.get(existing.date)).toEqual(existing);
  });

  it("reports an error when the diary cannot be loaded", async () => {
    const failing = {
      ...memoryRepository(new Map()),
      list: () => Promise.reject(new Error("down")),
    };
    const store = await loadedStore(failing);
    expect(store.getSnapshot().status).toBe("error");
  });

  it("hands React the same snapshot until something changes", async () => {
    const store = await loadedStore(memoryRepository(new Map()));
    expect(store.getSnapshot()).toBe(store.getSnapshot());
  });

  it("stores a written day with the time it was saved", async () => {
    const repository = memoryRepository(new Map());
    const store = await loadedStore(repository);
    await store.save("2026-11-25", "", "Walked the canal.");
    expect(store.getSnapshot().entries.get("2026-11-25")?.body).toBe("Walked the canal.");
    expect(repository.stored.get("2026-11-25")?.updatedAt).toBe(NOW.toISOString());
  });

  it("deletes a day whose heading and text were cleared", async () => {
    const repository = memoryRepository(new Map([[existing.date, existing]]));
    const store = await loadedStore(repository);
    await store.save(existing.date, "  ", "\n");
    expect(store.getSnapshot().entries.has(existing.date)).toBe(false);
    expect(repository.stored.has(existing.date)).toBe(false);
  });
});
