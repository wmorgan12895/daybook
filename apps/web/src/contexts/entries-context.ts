import { createContext, useContext } from "react";
import type { Entries } from "../data/save-day.ts";

type EntriesStatus = "loading" | "ready" | "error";

interface EntriesContextValue {
  readonly status: EntriesStatus;
  readonly entries: Entries;
  readonly save: (date: string, heading: string, body: string) => Promise<void>;
}

const EntriesContext = createContext<EntriesContextValue | undefined>(undefined);

function useEntries(): EntriesContextValue {
  const value = useContext(EntriesContext);
  if (value === undefined) {
    throw new Error("useEntries must be used inside EntriesProvider");
  }
  return value;
}

export type { EntriesStatus };
export { EntriesContext, useEntries };
