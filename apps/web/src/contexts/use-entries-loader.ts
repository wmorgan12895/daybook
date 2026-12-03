import { type Dispatch, type SetStateAction, useEffect, useState } from "react";
import type { EntryRepository } from "../data/client.ts";
import type { Entries } from "../data/save-day.ts";
import type { EntriesStatus } from "./entries-context.ts";

interface LoadedEntries {
  readonly status: EntriesStatus;
  readonly entries: Entries;
  readonly setEntries: Dispatch<SetStateAction<Entries>>;
}

export function useEntriesLoader(repository: EntryRepository): LoadedEntries {
  const [status, setStatus] = useState<EntriesStatus>("loading");
  const [entries, setEntries] = useState<Entries>(new Map());

  useEffect(() => {
    let cancelled = false;
    repository.list().then(
      (list) => {
        if (!cancelled) {
          setEntries(new Map(list.map((entry) => [entry.date, entry])));
          setStatus("ready");
        }
      },
      () => {
        if (!cancelled) {
          setStatus("error");
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [repository]);

  return { status, entries, setEntries };
}
