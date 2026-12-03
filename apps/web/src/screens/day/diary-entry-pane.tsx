import { BackLink } from "../../components/navigation/back-link.tsx";
import { StepButtons } from "../../components/navigation/step-buttons.tsx";
import { useDiaryEntries } from "../../contexts/diary-entries-context.ts";
import { EmptyState } from "../../design-system/display/empty-state.tsx";
import { TopBar } from "../../design-system/layout/top-bar.tsx";
import { useToday } from "../../hooks/use-today.ts";
import { addDays, formatDayTitle, type IsoDate, yearMonthOf } from "../../lib/dates.ts";
import { useOpenDayAction } from "../../routing/location-state.ts";
import { diaryMonthPath } from "../../routing/paths.ts";
import { DiaryEntryEditor } from "./editor/diary-entry-editor.tsx";

export function DiaryEntryPane({ date }: { readonly date: IsoDate }) {
  const today = useToday();
  const openDay = useOpenDayAction();
  const { entries, save } = useDiaryEntries();
  const entry = entries.get(date);
  const showPreviousDay = () => openDay(addDays(date, -1));
  const showNextDay = () => openDay(addDays(date, 1));
  const saveDay = (heading: string, body: string) => save(date, heading, body);

  return (
    <>
      <TopBar
        leading={<BackLink to={diaryMonthPath(yearMonthOf(date))} />}
        title={formatDayTitle(date)}
        trailing={
          <StepButtons
            nextDisabled={date >= today}
            onNext={showNextDay}
            onPrevious={showPreviousDay}
            unit="day"
          />
        }
      />
      {date > today ? (
        <EmptyState space="page">This day hasn't happened yet.</EmptyState>
      ) : (
        <DiaryEntryEditor
          initialBody={entry?.body ?? ""}
          initialHeading={entry?.heading ?? ""}
          onSave={saveDay}
        />
      )}
    </>
  );
}
