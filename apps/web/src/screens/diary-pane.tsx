import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Link } from "react-router";
import { DayRow } from "../components/day-row.tsx";
import { MonthCalendar } from "../components/month-calendar.tsx";
import { NavMenu } from "../components/nav-menu.tsx";
import { TopBar } from "../components/top-bar.tsx";
import { Button } from "../components/ui/button.tsx";
import { buttonVariants } from "../components/ui/button-variants.ts";
import { useEntries } from "../data/entries-context.ts";
import {
  addMonths,
  formatMonthTitle,
  formatYearMonth,
  type IsoDate,
  monthDates,
  type YearMonth,
  yearMonthOf,
} from "../domain/dates.ts";
import { useToday } from "../lib/today.ts";
import { cn } from "../lib/utils.ts";

/** Month calendar above the list of that month's days, newest first. */
export function DiaryPane({
  yearMonth,
  onMonthChange,
  selected,
  showNewEntryButton,
}: {
  readonly yearMonth: YearMonth;
  readonly onMonthChange: (yearMonth: YearMonth) => void;
  readonly selected?: IsoDate | undefined;
  readonly showNewEntryButton: boolean;
}) {
  const today = useToday();
  const { entries } = useEntries();
  const atCurrentMonth = formatYearMonth(yearMonth) >= formatYearMonth(yearMonthOf(today));
  const days = monthDates(yearMonth)
    .filter((date) => date <= today)
    .reverse();

  return (
    <div className="flex min-h-full flex-col md:h-full md:min-h-0">
      <TopBar
        leading={<NavMenu />}
        title={formatMonthTitle(yearMonth)}
        trailing={
          <>
            <Button
              aria-label="Previous month"
              onClick={() => onMonthChange(addMonths(yearMonth, -1))}
              size="icon"
              variant="ghost"
            >
              <ChevronLeft />
            </Button>
            <Button
              aria-label="Next month"
              disabled={atCurrentMonth}
              onClick={() => onMonthChange(addMonths(yearMonth, 1))}
              size="icon"
              variant="ghost"
            >
              <ChevronRight />
            </Button>
          </>
        }
      />
      <div className="bg-surface px-2 pb-3">
        <MonthCalendar
          hasEntry={(date) => entries.has(date)}
          selected={selected}
          today={today}
          yearMonth={yearMonth}
        />
      </div>
      <section aria-label="Days" className="flex-1 md:min-h-0 md:overflow-y-auto">
        {days.map((date) => (
          <DayRow date={date} entry={entries.get(date)} key={date} />
        ))}
      </section>
      {showNewEntryButton ? (
        <Link
          aria-label="Write today's entry"
          className={cn(buttonVariants({ size: "fab" }), "fixed right-5 bottom-6")}
          to={`/day/${today}`}
        >
          <Plus />
        </Link>
      ) : null}
    </div>
  );
}
