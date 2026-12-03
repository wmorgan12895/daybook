import { DiaryPane } from "../../components/diary-pane/diary-pane.tsx";
import { EmptyState } from "../../design-system/display/empty-state.tsx";
import { SplitView } from "../../design-system/layout/split-view.tsx";
import { useToday } from "../../hooks/use-today.ts";
import { yearMonthOf } from "../../lib/dates.ts";
import { useShownMonth } from "../../routing/location-state.ts";

export function DiaryScreen() {
  const today = useToday();
  const [yearMonth, showMonth] = useShownMonth(yearMonthOf(today));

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
