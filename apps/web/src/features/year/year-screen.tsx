import { useSearchParams } from "react-router";
import { useEntries } from "../../contexts/entries-context.ts";
import { Column } from "../../design-system/column.tsx";
import { Page } from "../../design-system/page.tsx";
import { TopBar } from "../../design-system/top-bar.tsx";
import { WeekdayHeader } from "../../design-system/weekday-header.tsx";
import { WEEKDAY_NAMES, yearMonthOf } from "../../domain/dates.ts";
import { useToday } from "../../hooks/use-today.ts";
import { readYear } from "../../routing/params.ts";
import { NavMenu } from "../navigation/nav-menu.tsx";
import { StepButtons } from "../navigation/step-buttons.tsx";
import { styles } from "./year.css.ts";
import { YearMonthSection } from "./year-month-section.tsx";

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

export function YearScreen() {
  const today = useToday();
  const current = yearMonthOf(today);
  const { entries } = useEntries();
  const [params, setParams] = useSearchParams();
  const requested = readYear(params.get("year")) ?? current.year;
  const year = Math.min(requested, current.year);
  const showPreviousYear = () => setParams({ year: String(year - 1) });
  const showNextYear = () => setParams({ year: String(year + 1) });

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
