import { createContext, useContext } from "react";
import type { DiaryEntries, DiaryEntriesStatus } from "../data/diary-entries-store.ts";

interface DiaryEntriesContextValue {
  readonly status: DiaryEntriesStatus;
  readonly entries: DiaryEntries;
  readonly save: (date: string, heading: string, body: string) => Promise<void>;
}

const DiaryEntriesContext = createContext<DiaryEntriesContextValue | undefined>(undefined);

function useDiaryEntries(): DiaryEntriesContextValue {
  const value = useContext(DiaryEntriesContext);
  if (value === undefined) {
    throw new Error("useDiaryEntries must be used inside DiaryEntriesProvider");
  }
  return value;
}

export { DiaryEntriesContext, useDiaryEntries };
