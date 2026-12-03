import { type ReactNode, useCallback, useMemo } from "react";
import type { DiaryEntryRepository } from "../data/client.ts";
import { applyChange, saveDay } from "../data/save-day.ts";
import { DiaryEntriesContext } from "./diary-entries-context.ts";
import { useDiaryEntriesLoader } from "./use-diary-entries-loader.ts";

export function DiaryEntriesProvider({
  repository,
  children,
}: {
  readonly repository: DiaryEntryRepository;
  readonly children: ReactNode;
}) {
  const { status, entries, setEntries } = useDiaryEntriesLoader(repository);

  const save = useCallback(
    async (date: string, heading: string, body: string) => {
      const change = await saveDay(repository, { date, heading, body }, new Date());
      setEntries((current) => applyChange(current, change));
    },
    [repository, setEntries],
  );

  const value = useMemo(() => ({ status, entries, save }), [status, entries, save]);
  return <DiaryEntriesContext value={value}>{children}</DiaryEntriesContext>;
}
