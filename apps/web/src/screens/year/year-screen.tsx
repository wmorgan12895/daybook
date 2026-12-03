import { NavMenu } from "../../components/navigation/nav-menu.tsx";
import { StepButtons } from "../../components/navigation/step-buttons.tsx";
import { useDiaryEntries } from "../../contexts/diary-entries-context.ts";
import { WeekdayHeader } from "../../design-system/calendar/weekday-header.tsx";
import { Column } from "../../design-system/layout/column.tsx";
import { Page } from "../../design-system/layout/page.tsx";
import { TopBar } from "../../design-system/layout/top-bar.tsx";
import { useToday } from "../../hooks/use-today.ts";
import { WEEKDAY_NAMES, yearMonthOf } from "../../lib/dates.ts";
import { useShownYear } from "../../routing/location-state.ts";
import { styles } from "./year.css.ts";
import { YearMonthSection } from "./year-month-section.tsx";

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

export function YearScreen() {
  const today = useToday();
  const current = yearMonthOf(today);
  const { entries } = useDiaryEntries();
  const [requested, showYear] = useShownYear(current.year);
  const year = Math.min(requested, current.year);
  const showPreviousYear = () => showYear(year - 1);
  const showNextYear = () => showYear(year + 1);

  return (
    <Page>
      <TopBar
        leading={<NavMenu />}
        subtitle={String(year)}
        title="Calendar"
        trailing={
          <StepButtons
            nextDisabled={year >= current.year}
            onNext={showNextYear}
            onPrevious={showPreviousYear}
            unit="year"
          />
        }
      />
      <WeekdayHeader names={WEEKDAY_NAMES} position="sticky" />
      <Column className={styles.months} width="narrow">
        {MONTHS.map((month) => (
          <YearMonthSection
            isCurrent={year === current.year && month === current.month}
            key={month}
            today={today}
            written={entries}
            yearMonth={{ year, month }}
          />
        ))}
      </Column>
    </Page>
  );
}
