import { useSearchParams } from "react-router";
import { useEntries } from "../../contexts/entries-context.ts";
import { Column } from "../../design-system/column.tsx";
import { EmptyState } from "../../design-system/empty-state.tsx";
import { Page } from "../../design-system/page.tsx";
import { Text } from "../../design-system/text.tsx";
import { TopBar } from "../../design-system/top-bar.tsx";
import {
  addDays,
  formatMonthDay,
  formatMonthTitle,
  isOnThisDay,
  yearMonthOf,
} from "../../domain/dates.ts";
import { entryPreview } from "../../domain/entry-text.ts";
import { useToday } from "../../hooks/use-today.ts";
import { readDate } from "../../routing/params.ts";
import { paths } from "../../routing/paths.ts";
import { DayRow } from "../diary/day-row.tsx";
import { BackLink } from "../navigation/back-link.tsx";
import { StepButtons } from "../navigation/step-buttons.tsx";
import { styles } from "./on-this-day.css.ts";

export function OnThisDayScreen() {
  const today = useToday();
  const [params, setParams] = useSearchParams();
  const date = readDate(params.get("date")) ?? today;
  const { entries } = useEntries();
  const matches = [...entries.values()]
    .filter((entry) => isOnThisDay(entry.date, date))
    .sort((a, b) => b.date.localeCompare(a.date));
  const showPreviousDay = () => setParams({ date: addDays(date, -1) });
  const showNextDay = () => setParams({ date: addDays(date, 1) });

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
              <DayRow date={entry.date} preview={entryPreview(entry)} />
            </section>
          ))
        )}
      </Column>
    </Page>
  );
}
