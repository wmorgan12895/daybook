import type { ReactNode } from "react";

export function TopBar({
  leading,
  title,
  subtitle,
  trailing,
}: {
  readonly leading?: ReactNode;
  readonly title: string;
  readonly subtitle?: string;
  readonly trailing?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-1 bg-surface px-2">
      {leading}
      <div className="min-w-0 flex-1 px-2">
        <h1 className="truncate text-2xl">{title}</h1>
        {subtitle === undefined ? null : <p className="text-muted text-sm">{subtitle}</p>}
      </div>
      {trailing}
    </header>
  );
}
