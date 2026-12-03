import { createContext, useContext } from "react";
import type { DiaryEntries } from "../data/save-day.ts";

type DiaryEntriesStatus = "loading" | "ready" | "error";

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

export type { DiaryEntriesStatus };
export { DiaryEntriesContext, useDiaryEntries };
