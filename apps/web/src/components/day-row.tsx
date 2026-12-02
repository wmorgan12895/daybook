import { Link } from "react-router";
import type { Entry } from "../data/client.ts";
import { dayOfMonth, type IsoDate, weekdayShort } from "../domain/dates.ts";
import { entryPreview } from "../domain/text.ts";

export function DayRow({
  date,
  entry,
}: {
  readonly date: IsoDate;
  readonly entry?: Entry | undefined;
}) {
  return (
    <Link
      className="flex min-h-24 gap-3 border-border border-b px-3 py-3 hover:bg-surface"
      to={`/day/${date}`}
    >
      <div className="flex w-12 shrink-0 flex-col items-center justify-center">
        <span className="text-sm">{weekdayShort(date)}</span>
        <span className="font-medium text-3xl text-accent">{dayOfMonth(date)}</span>
      </div>
      {entry === undefined ? (
        <p className="self-center text-lg text-muted">No entry</p>
      ) : (
        <p className="line-clamp-4 self-center text-lg">{entryPreview(entry)}</p>
      )}
    </Link>
  );
}
