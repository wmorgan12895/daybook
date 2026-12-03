import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { TopBar } from "../components/top-bar.tsx";
import { Button } from "../components/ui/button.tsx";
import { buttonVariants } from "../components/ui/button-variants.ts";
import { useEntries } from "../data/entries-context.ts";
import {
  addDays,
  formatDayTitle,
  formatYearMonth,
  type IsoDate,
  parseIsoDate,
  yearMonthOf,
} from "../domain/dates.ts";
import { EntryEditor } from "../editor/entry-editor.tsx";
import { useToday } from "../lib/today.ts";
import { DiaryPane } from "./diary-pane.tsx";

function DayScreen() {
  const date = parseIsoDate(useParams<"date">().date ?? "");
  if (date === undefined) {
    return <Navigate replace={true} to="/" />;
  }
  return <DayLayout date={date} key={date} />;
}

function DayLayout({ date }: { readonly date: IsoDate }) {
  const [sideMonth, setSideMonth] = useState(yearMonthOf(date));
  return (
    <div className="md:grid md:h-dvh md:grid-cols-[minmax(0,28rem)_1fr] md:grid-rows-[minmax(0,1fr)]">
      <aside className="hidden md:block md:min-h-0 md:border-border md:border-r">
        <DiaryPane
          onMonthChange={setSideMonth}
          selected={date}
          showNewEntryButton={false}
          yearMonth={sideMonth}
        />
      </aside>
      <EntryPane date={date} />
    </div>
  );
}

function EntryPane({ date }: { readonly date: IsoDate }) {
  const today = useToday();
  const navigate = useNavigate();
  const { entries, save } = useEntries();
  const isFuture = date > today;

  return (
    <main className="flex min-h-full flex-col md:min-h-0 md:overflow-y-auto">
      <TopBar
        leading={
          <Link
            aria-label="Back to diary"
            className={buttonVariants({ size: "icon", variant: "ghost" })}
            to={`/?month=${formatYearMonth(yearMonthOf(date))}`}
          >
            <ArrowLeft />
          </Link>
        }
        title={formatDayTitle(date)}
        trailing={
          <>
            <Button
              aria-label="Previous day"
              onClick={() => navigate(`/day/${addDays(date, -1)}`)}
              size="icon"
              variant="ghost"
            >
              <ChevronLeft />
            </Button>
            <Button
              aria-label="Next day"
              disabled={date >= today}
              onClick={() => navigate(`/day/${addDays(date, 1)}`)}
              size="icon"
              variant="ghost"
            >
              <ChevronRight />
            </Button>
          </>
        }
      />
      {isFuture ? (
        <p className="p-6 text-muted">This day hasn't happened yet.</p>
      ) : (
        <EntryEditor
          initial={entries.get(date)}
          onSave={(heading, body) => save(date, heading, body)}
        />
      )}
    </main>
  );
}

export { DayScreen };
