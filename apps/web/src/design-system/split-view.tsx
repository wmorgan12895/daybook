import type { ReactNode } from "react";

const GRID = "md:grid md:h-dvh md:grid-cols-[minmax(0,28rem)_1fr] md:grid-rows-[minmax(0,1fr)]";
const LIST = "md:min-h-0 md:border-border md:border-r";

/** The list beside the detail on wide screens; phones show only the primary side. */
export function SplitView({
  primary,
  list,
  detail,
}: {
  readonly primary: "list" | "detail";
  readonly list: ReactNode;
  readonly detail: ReactNode;
}) {
  if (primary === "list") {
    return (
      <div className={GRID}>
        <main className={LIST}>{list}</main>
        <div className="hidden md:flex md:min-h-0 md:flex-col">{detail}</div>
      </div>
    );
  }
  return (
    <div className={GRID}>
      <aside className={`hidden md:block ${LIST}`}>{list}</aside>
      <main className="flex min-h-full flex-col md:min-h-0 md:overflow-y-auto">{detail}</main>
    </div>
  );
}
