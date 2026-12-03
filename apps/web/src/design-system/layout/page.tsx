import type { ReactNode } from "react";

export function Page({ children }: { readonly children: ReactNode }) {
  return <div className="flex min-h-full flex-col">{children}</div>;
}
