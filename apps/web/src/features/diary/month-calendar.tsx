import { CalendarDay } from "../../design-system/calendar-day.tsx";
import { MonthGrid } from "../../design-system/month-grid.tsx";
import { WeekdayHeader } from "../../design-system/weekday-header.tsx";
import {
  dayOfMonth,
  type IsoDate,
  monthDates,
  monthStartWeekday,
  WEEKDAY_NAMES,
  type YearMonth,
} from "../../domain/dates.ts";
import { dayLabel } from "../../domain/entry-text.ts";
import { dayPath } from "../../routing/paths.ts";

export function MonthCalendar({
  yearMonth,
  today,
  highlighted,
  written,
}: {
  readonly yearMonth: YearMonth;
  readonly today: IsoDate;
  readonly highlighted: IsoDate;
  readonly written: Pick<ReadonlySet<IsoDate>, "has">;
}) {
  return (
    <>
      <WeekdayHeader names={WEEKDAY_NAMES} />
      <MonthGrid leadingDays={monthStartWeekday(yearMonth)}>
        {monthDates(yearMonth).map((date) => (
          <CalendarDay
            day={dayOfMonth(date)}
            disabled={date > today}
            highlighted={date === highlighted}
            key={date}
            label={dayLabel(date, written.has(date))}
            marked={written.has(date)}
            to={dayPath(date)}
          />
        ))}
      </MonthGrid>
    </>
  );
}
