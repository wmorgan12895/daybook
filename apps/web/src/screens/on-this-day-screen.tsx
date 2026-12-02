import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { DayRow } from "../components/day-row.tsx";
import { TopBar } from "../components/top-bar.tsx";
import { Button } from "../components/ui/button.tsx";
import { buttonVariants } from "../components/ui/button-variants.ts";
import { useEntries } from "../data/entries-context.ts";
import {
  addDays,
  formatMonthDay,
  formatMonthTitle,
  isOnThisDay,
  parseIsoDate,
  yearMonthOf,
} from "../domain/dates.ts";
import { useToday } from "../lib/today.ts";

export function OnThisDayScreen() {
  const today = useToday();
  const [params, setParams] = useSearchParams();
  const date = parseIsoDate(params.get("date") ?? "") ?? today;
  const { entries } = useEntries();
  const matches = [...entries.values()]
    .filter((entry) => isOnThisDay(entry.date, date))
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="flex min-h-full flex-col">
      <TopBar
        leading={
          <Link
            aria-label="Back to diary"
            className={buttonVariants({ size: "icon", variant: "ghost" })}
            to="/"
          >
            <ArrowLeft />
          </Link>
        }
        subtitle={formatMonthDay(date)}
        title="On this day"
        trailing={
          <>
            <Button
              aria-label="Previous day"
              onClick={() => setParams({ date: addDays(date, -1) })}
              size="icon"
              variant="ghost"
            >
              <ChevronLeft />
            </Button>
            <Button
              aria-label="Next day"
              onClick={() => setParams({ date: addDays(date, 1) })}
              size="icon"
              variant="ghost"
            >
              <ChevronRight />
            </Button>
          </>
        }
      />
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 p-2">
        {matches.length === 0 ? (
          <p className="p-4 text-muted">Nothing from earlier years on {formatMonthDay(date)}.</p>
        ) : (
          matches.map((entry) => (
            <section aria-label={formatMonthTitle(yearMonthOf(entry.date))} key={entry.date}>
              <h2 className="rounded-sm bg-surface-raised px-4 py-4 text-center text-xl">
                {formatMonthTitle(yearMonthOf(entry.date))}
              </h2>
              <DayRow date={entry.date} entry={entry} />
            </section>
          ))
        )}
      </div>
    </div>
  );
}
