import type { ReactNode } from "react";

export function Toolbar({
  label,
  children,
}: {
  readonly label: string;
  readonly children: ReactNode;
}) {
  return (
    <div aria-label={label} className="flex gap-1" role="toolbar">
      {children}
    </div>
  );
}
