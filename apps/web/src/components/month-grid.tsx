import type { ReactNode } from "react";
import { type IsoDate, monthDates, weekdayIndex, type YearMonth } from "../domain/dates.ts";
import { cn } from "../lib/utils.ts";

const COLUMN_START = [
  "col-start-1",
  "col-start-2",
  "col-start-3",
  "col-start-4",
  "col-start-5",
  "col-start-6",
  "col-start-7",
] as const;

/** A month's days in Sunday-first weekday columns. */
export function MonthGrid({
  yearMonth,
  renderDay,
  className,
}: {
  readonly yearMonth: YearMonth;
  readonly renderDay: (date: IsoDate) => ReactNode;
  readonly className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-7", className)}>
      {monthDates(yearMonth).map((date, index) => (
        <div className={index === 0 ? COLUMN_START[weekdayIndex(date)] : undefined} key={date}>
          {renderDay(date)}
        </div>
      ))}
    </div>
  );
}
