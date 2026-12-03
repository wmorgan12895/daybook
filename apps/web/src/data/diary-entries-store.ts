import type { DiaryEntry, DiaryEntryRepository } from "./client.ts";

type DiaryEntries = ReadonlyMap<string, DiaryEntry>;

type DiaryEntriesStatus = "loading" | "ready" | "error";

interface DiaryEntriesSnapshot {
  readonly status: DiaryEntriesStatus;
  readonly entries: DiaryEntries;
}

/** The diary in memory. React reads it with `useSyncExternalStore`; the snapshot only changes on load or save. */
interface DiaryEntriesStore {
  readonly subscribe: (listener: () => void) => () => void;
  readonly getSnapshot: () => DiaryEntriesSnapshot;
  /** Saves the day, or deletes it when heading and text are both blank. */
  readonly save: (date: string, heading: string, body: string) => Promise<void>;
}

function createDiaryEntriesStore(
  repository: DiaryEntryRepository,
  now: () => Date = () => new Date(),
): DiaryEntriesStore {
  let snapshot: DiaryEntriesSnapshot = { status: "loading", entries: new Map() };
  const listeners = new Set<() => void>();
  const publish = (next: DiaryEntriesSnapshot) => {
    snapshot = next;
    for (const listener of listeners) {
      listener();
    }
  };
  const changeEntries = (change: (entries: Map<string, DiaryEntry>) => void) => {
    const entries = new Map(snapshot.entries);
    change(entries);
    publish({ ...snapshot, entries });
  };

  repository.list().then(
    (list) =>
      publish({ status: "ready", entries: new Map(list.map((entry) => [entry.date, entry])) }),
    () => publish({ ...snapshot, status: "error" }),
  );

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => snapshot,
    async save(date, heading, body) {
      if (heading.trim() === "" && body.trim() === "") {
        await repository.remove(date);
        changeEntries((entries) => entries.delete(date));
        return;
      }
      const entry = await repository.save(date, { heading, body, updatedAt: now().toISOString() });
      changeEntries((entries) => entries.set(entry.date, entry));
    },
  };
}

export type { DiaryEntries, DiaryEntriesStatus, DiaryEntriesStore };
export { createDiaryEntriesStore };
