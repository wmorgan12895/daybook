import { type ReactNode, useCallback, useMemo } from "react";
import type { EntryRepository } from "../data/client.ts";
import { applyChange, saveDay } from "../data/save-day.ts";
import { EntriesContext } from "./entries-context.ts";
import { useEntriesLoader } from "./use-entries-loader.ts";

export function EntriesProvider({
  repository,
  children,
}: {
  readonly repository: EntryRepository;
  readonly children: ReactNode;
}) {
  const { status, entries, setEntries } = useEntriesLoader(repository);

  const save = useCallback(
    async (date: string, heading: string, body: string) => {
      const change = await saveDay(repository, { date, heading, body }, new Date());
      setEntries((current) => applyChange(current, change));
    },
    [repository, setEntries],
  );

  const value = useMemo(() => ({ status, entries, save }), [status, entries, save]);
  return <EntriesContext value={value}>{children}</EntriesContext>;
}
