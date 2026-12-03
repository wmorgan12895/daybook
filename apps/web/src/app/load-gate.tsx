import type { ReactNode } from "react";
import { useEntries } from "../contexts/entries-context.ts";
import { EmptyState } from "../design-system/empty-state.tsx";

export function LoadGate({ children }: { readonly children: ReactNode }) {
  const { status } = useEntries();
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
