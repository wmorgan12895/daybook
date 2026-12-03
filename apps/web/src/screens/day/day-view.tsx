import { useState } from "react";
import { DiaryPane } from "../../components/diary-pane/diary-pane.tsx";
import { SplitView } from "../../design-system/layout/split-view.tsx";
import { type IsoDate, yearMonthOf } from "../../lib/dates.ts";
import { DiaryEntryPane } from "./diary-entry-pane.tsx";

export function DayView({ date }: { readonly date: IsoDate }) {
  const [sideMonth, setSideMonth] = useState(yearMonthOf(date));
  return (
    <SplitView
      detail={<DiaryEntryPane date={date} />}
      list={
        <DiaryPane
          onMonthChange={setSideMonth}
          selected={date}
          showNewEntryButton={false}
          yearMonth={sideMonth}
        />
      }
      primary="detail"
    />
  );
}
