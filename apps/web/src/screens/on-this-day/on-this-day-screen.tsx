import { DayRow } from "../../components/diary-pane/day-row.tsx";
import { BackLink } from "../../components/navigation/back-link.tsx";
import { StepButtons } from "../../components/navigation/step-buttons.tsx";
import { useDiaryEntries } from "../../contexts/diary-entries-context.ts";
import { EmptyState } from "../../design-system/display/empty-state.tsx";
import { Text } from "../../design-system/display/text.tsx";
import { Column } from "../../design-system/layout/column.tsx";
import { Page } from "../../design-system/layout/page.tsx";
import { TopBar } from "../../design-system/layout/top-bar.tsx";
import { useToday } from "../../hooks/use-today.ts";
import {
  addDays,
  formatMonthDay,
  formatMonthTitle,
  isOnThisDay,
  yearMonthOf,
} from "../../lib/dates.ts";
import { diaryEntryPreview } from "../../lib/diary-entry-text.ts";
import { useShownDate } from "../../routing/location-state.ts";
import { paths } from "../../routing/paths.ts";
import { styles } from "./on-this-day.css.ts";

export function OnThisDayScreen() {
  const today = useToday();
  const [date, showDate] = useShownDate(today);
  const { entries } = useDiaryEntries();
  const matches = [...entries.values()]
    .filter((entry) => isOnThisDay(entry.date, date))
    .sort((a, b) => b.date.localeCompare(a.date));
  const showPreviousDay = () => showDate(addDays(date, -1));
  const showNextDay = () => showDate(addDays(date, 1));

  return (
    <Page>
      <TopBar
        leading={<BackLink to={paths.diary} />}
        subtitle={formatMonthDay(date)}
        title="On this day"
        trailing={
          <StepButtons
            nextDisabled={false}
            onNext={showNextDay}
            onPrevious={showPreviousDay}
            unit="day"
          />
        }
      />
      <Column gap="md" padding="sm">
        {matches.length === 0 ? (
          <EmptyState>Nothing from earlier years on {formatMonthDay(date)}.</EmptyState>
        ) : (
          matches.map((entry) => (
            <section aria-label={formatMonthTitle(yearMonthOf(entry.date))} key={entry.date}>
              <Text align="center" as="h2" className={styles.yearBanner} size="xl">
                {formatMonthTitle(yearMonthOf(entry.date))}
              </Text>
              <DayRow date={entry.date} preview={diaryEntryPreview(entry)} />
            </section>
          ))
        )}
      </Column>
    </Page>
  );
}
