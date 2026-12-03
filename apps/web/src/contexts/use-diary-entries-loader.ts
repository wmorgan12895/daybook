import { type Dispatch, type SetStateAction, useEffect, useState } from "react";
import type { DiaryEntryRepository } from "../data/client.ts";
import type { DiaryEntries } from "../data/save-day.ts";
import type { DiaryEntriesStatus } from "./diary-entries-context.ts";

interface LoadedDiaryEntries {
  readonly status: DiaryEntriesStatus;
  readonly entries: DiaryEntries;
  readonly setEntries: Dispatch<SetStateAction<DiaryEntries>>;
}

export function useDiaryEntriesLoader(repository: DiaryEntryRepository): LoadedDiaryEntries {
  const [status, setStatus] = useState<DiaryEntriesStatus>("loading");
  const [entries, setEntries] = useState<DiaryEntries>(new Map());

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
