import { useSearchParams } from "react-router";
import { formatYearMonth, parseYearMonth, yearMonthOf } from "../domain/dates.ts";
import { useToday } from "../lib/today.ts";
import { DiaryPane } from "./diary-pane.tsx";

export function HomeScreen() {
  const today = useToday();
  const [params, setParams] = useSearchParams();
  const yearMonth = parseYearMonth(params.get("month") ?? "") ?? yearMonthOf(today);

  return (
    <div className="md:grid md:h-dvh md:grid-cols-[minmax(0,28rem)_1fr] md:grid-rows-[minmax(0,1fr)]">
      <div className="md:min-h-0 md:border-border md:border-r">
        <DiaryPane
          onMonthChange={(next) => setParams({ month: formatYearMonth(next) })}
          showNewEntryButton={true}
          yearMonth={yearMonth}
        />
      </div>
      <div className="hidden items-center justify-center text-muted md:flex">
        Choose a day to read or write.
      </div>
    </div>
  );
}
