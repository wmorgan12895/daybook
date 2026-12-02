import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import type { Entry, EntryRepository } from "./client.ts";
import { EntriesContext, type EntriesContextValue } from "./entries-context.ts";

export function EntriesProvider({
  repository,
  children,
}: {
  readonly repository: EntryRepository;
  readonly children: ReactNode;
}) {
  const [status, setStatus] = useState<EntriesContextValue["status"]>("loading");
  const [entries, setEntries] = useState<ReadonlyMap<string, Entry>>(new Map());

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

  const save = useCallback(
    async (date: string, heading: string, body: string) => {
      if (heading.trim() === "" && body.trim() === "") {
        await repository.remove(date);
        setEntries((current) => {
          const next = new Map(current);
          next.delete(date);
          return next;
        });
        return;
      }
      const stored = await repository.save(date, {
        heading,
        body,
        updatedAt: new Date().toISOString(),
      });
      setEntries((current) => new Map(current).set(stored.date, stored));
    },
    [repository],
  );

  const value = useMemo(() => ({ status, entries, save }), [status, entries, save]);
  return <EntriesContext value={value}>{children}</EntriesContext>;
}
