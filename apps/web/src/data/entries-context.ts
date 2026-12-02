import { createContext, useContext } from "react";
import type { Entry } from "./client.ts";

interface EntriesContextValue {
  readonly status: "loading" | "ready" | "error";
  readonly entries: ReadonlyMap<string, Entry>;
  /** Saves the day, or deletes it when heading and text are both empty. */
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

export type { EntriesContextValue };
export { EntriesContext, useEntries };
