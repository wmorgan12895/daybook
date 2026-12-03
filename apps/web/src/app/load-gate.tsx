import type { ReactNode } from "react";
import { useDiaryEntries } from "../contexts/diary-entries-context.ts";
import { EmptyState } from "../design-system/display/empty-state.tsx";

export function LoadGate({ children }: { readonly children: ReactNode }) {
  const { status } = useDiaryEntries();
  if (status === "loading") {
    return <EmptyState space="page">Loading your diary…</EmptyState>;
  }
  if (status === "error") {
    return (
      <EmptyState space="page" tone="plain">
        Couldn't load your diary. Is the server running?
      </EmptyState>
    );
  }
  return children;
}
