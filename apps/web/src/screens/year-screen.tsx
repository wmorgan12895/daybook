import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router";
import { MonthGrid } from "../components/month-grid.tsx";
import { NavMenu } from "../components/nav-menu.tsx";
import { TopBar } from "../components/top-bar.tsx";
import { Button } from "../components/ui/button.tsx";
import { useEntries } from "../data/entries-context.ts";
import {
  dayOfMonth,
  formatMonthTitle,
  type IsoDate,
  WEEKDAY_NAMES,
  type YearMonth,
  yearMonthOf,
} from "../domain/dates.ts";
import { useToday } from "../lib/today.ts";
import { cn } from "../lib/utils.ts";

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

/** Every day of a year as a tile, filled when it has an entry. */
function YearScreen() {
  const today = useToday();
  const currentYear = yearMonthOf(today).year;
  const [params, setParams] = useSearchParams();
  const requested = Number.parseInt(params.get("year") ?? "", 10);
  const year = Number.isInteger(requested) && requested <= currentYear ? requested : currentYear;

  return (
    <div className="flex min-h-full flex-col">
      <TopBar
        leading={<NavMenu />}
        subtitle={String(year)}
        title="Calendar"
        trailing={
          <>
            <Button
              aria-label="Previous year"
              onClick={() => setParams({ year: String(year - 1) })}
              size="icon"
              variant="ghost"
            >
              <ChevronLeft />
            </Button>
            <Button
              aria-label="Next year"
              disabled={year >= currentYear}
              onClick={() => setParams({ year: String(year + 1) })}
              size="icon"
              variant="ghost"
            >
              <ChevronRight />
            </Button>
          </>
        }
      />
      <div className="sticky top-16 z-10 grid grid-cols-7 bg-surface px-2 pb-1 text-center text-sm">
        {WEEKDAY_NAMES.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <div className="mx-auto w-full max-w-xl px-2 pb-6">
        {MONTHS.map((month) => (
          <YearMonthBlock
            isCurrent={year === currentYear && month === yearMonthOf(today).month}
            key={month}
            today={today}
            yearMonth={{ year, month }}
          />
        ))}
      </div>
    </div>
  );
}

function YearMonthBlock({
  yearMonth,
  today,
  isCurrent,
}: {
  readonly yearMonth: YearMonth;
  readonly today: IsoDate;
  readonly isCurrent: boolean;
}) {
  const { entries } = useEntries();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (isCurrent) {
      ref.current?.scrollIntoView({ block: "start" });
    }
  }, [isCurrent]);
  return (
    <section aria-label={formatMonthTitle(yearMonth)} className="scroll-mt-24" ref={ref}>
      <h2 className="py-3 text-center text-lg text-muted">{formatMonthTitle(yearMonth)}</h2>
      <MonthGrid
        className="gap-1"
        renderDay={(date) => (
          <DayTile date={date} future={date > today} hasEntry={entries.has(date)} />
        )}
        yearMonth={yearMonth}
      />
    </section>
  );
}

function DayTile({
  date,
  future,
  hasEntry,
}: {
  readonly date: IsoDate;
  readonly future: boolean;
  readonly hasEntry: boolean;
}) {
  const className = cn(
    "flex aspect-square items-center justify-center rounded-sm text-lg",
    hasEntry ? "bg-tile text-accent-foreground" : "bg-tile-empty text-muted",
  );
  if (future) {
    return <span className={cn(className, "opacity-40")}>{dayOfMonth(date)}</span>;
  }
  return (
    <Link aria-label={date} className={className} to={`/day/${date}`}>
      {dayOfMonth(date)}
    </Link>
  );
}

export { YearScreen };
