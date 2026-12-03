import { useNavigate } from "react-router";
import { useEntries } from "../../contexts/entries-context.ts";
import { EmptyState } from "../../design-system/empty-state.tsx";
import { TopBar } from "../../design-system/top-bar.tsx";
import { addDays, formatDayTitle, type IsoDate, yearMonthOf } from "../../domain/dates.ts";
import { useToday } from "../../hooks/use-today.ts";
import { dayPath, diaryMonthPath } from "../../routing/paths.ts";
import { BackLink } from "../navigation/back-link.tsx";
import { StepButtons } from "../navigation/step-buttons.tsx";
import { EntryEditor } from "./entry-editor.tsx";

export function EntryPane({ date }: { readonly date: IsoDate }) {
  const today = useToday();
  const navigate = useNavigate();
  const { entries, save } = useEntries();
  const entry = entries.get(date);
  const showPreviousDay = () => navigate(dayPath(addDays(date, -1)));
  const showNextDay = () => navigate(dayPath(addDays(date, 1)));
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
        <EntryEditor
          initialBody={entry?.body ?? ""}
          initialHeading={entry?.heading ?? ""}
          onSave={saveDay}
        />
      )}
    </>
  );
}
