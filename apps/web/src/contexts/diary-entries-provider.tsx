import { type ReactNode, useMemo, useSyncExternalStore } from "react";
import type { DiaryEntriesStore } from "../data/diary-entries-store.ts";
import { DiaryEntriesContext } from "./diary-entries-context.ts";

export function DiaryEntriesProvider({
  store,
  children,
}: {
  readonly store: DiaryEntriesStore;
  readonly children: ReactNode;
}) {
  const { status, entries } = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const value = useMemo(() => ({ status, entries, save: store.save }), [status, entries, store]);
  return <DiaryEntriesContext value={value}>{children}</DiaryEntriesContext>;
}
