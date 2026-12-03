import { useState } from "react";
import { SplitView } from "../../design-system/split-view.tsx";
import { type IsoDate, yearMonthOf } from "../../domain/dates.ts";
import { DiaryPane } from "../diary/diary-pane.tsx";
import { EntryPane } from "./entry-pane.tsx";

export function DayView({ date }: { readonly date: IsoDate }) {
  const [sideMonth, setSideMonth] = useState(yearMonthOf(date));
  return (
    <SplitView
      detail={<EntryPane date={date} />}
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
