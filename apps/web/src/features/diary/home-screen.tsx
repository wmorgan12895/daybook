import { useSearchParams } from "react-router";
import { EmptyState } from "../../design-system/empty-state.tsx";
import { SplitView } from "../../design-system/split-view.tsx";
import { formatYearMonth, type YearMonth, yearMonthOf } from "../../domain/dates.ts";
import { useToday } from "../../hooks/use-today.ts";
import { readYearMonth } from "../../routing/params.ts";
import { DiaryPane } from "./diary-pane.tsx";

export function HomeScreen() {
  const today = useToday();
  const [params, setParams] = useSearchParams();
  const yearMonth = readYearMonth(params.get("month")) ?? yearMonthOf(today);
  const showMonth = (next: YearMonth) => setParams({ month: formatYearMonth(next) });

  return (
    <SplitView
      detail={<EmptyState space="fill">Choose a day to read or write.</EmptyState>}
      list={
        <DiaryPane
          onMonthChange={showMonth}
          selected={undefined}
          showNewEntryButton={true}
          yearMonth={yearMonth}
        />
      }
      primary="list"
    />
  );
}
