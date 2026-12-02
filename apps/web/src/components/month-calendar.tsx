import { Link } from "react-router";
import { dayOfMonth, type IsoDate, WEEKDAY_NAMES, type YearMonth } from "../domain/dates.ts";
import { cn } from "../lib/utils.ts";
import { MonthGrid } from "./month-grid.tsx";

function MonthCalendar({
  yearMonth,
  today,
  hasEntry,
  selected,
}: {
  readonly yearMonth: YearMonth;
  readonly today: IsoDate;
  readonly hasEntry: (date: IsoDate) => boolean;
  readonly selected?: IsoDate | undefined;
}) {
  const highlighted = selected ?? today;
  return (
    <div className="bg-surface text-center">
      <div className="grid grid-cols-7 pb-2 text-sm">
        {WEEKDAY_NAMES.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <MonthGrid
        className="gap-y-1"
        renderDay={(date) => (
          <CalendarDay
            date={date}
            future={date > today}
            hasEntry={hasEntry(date)}
            highlighted={date === highlighted}
          />
        )}
        yearMonth={yearMonth}
      />
    </div>
  );
}

function CalendarDay({
  date,
  future,
  hasEntry,
  highlighted,
}: {
  readonly date: IsoDate;
  readonly future: boolean;
  readonly hasEntry: boolean;
  readonly highlighted: boolean;
}) {
  const content = (
    <>
      <span>{dayOfMonth(date)}</span>
      <span
        aria-hidden={true}
        className={cn("size-1 rounded-full", hasEntry ? "bg-current" : "bg-transparent")}
      />
    </>
  );
  const className = cn(
    "mx-auto flex size-10 flex-col items-center justify-center gap-0.5 rounded-full",
    highlighted && "bg-accent text-accent-foreground",
  );
  if (future) {
    return <span className={cn(className, "text-muted/60")}>{content}</span>;
  }
  return (
    <Link
      aria-label={`${date}${hasEntry ? ", has entry" : ""}`}
      className={cn(className, !highlighted && "hover:bg-surface-raised")}
      to={`/day/${date}`}
    >
      {content}
    </Link>
  );
}

export { MonthCalendar };
