import { Plus } from "lucide-react";
import { useDiaryEntries } from "../../contexts/diary-entries-context.ts";
import { ButtonLink } from "../../design-system/controls/button-link.tsx";
import { TopBar } from "../../design-system/layout/top-bar.tsx";
import { useToday } from "../../hooks/use-today.ts";
import {
  addMonths,
  formatMonthTitle,
  formatYearMonth,
  type IsoDate,
  monthDates,
  type YearMonth,
  yearMonthOf,
} from "../../lib/dates.ts";
import { previewOf } from "../../lib/diary-entry-text.ts";
import { dayPath } from "../../routing/paths.ts";
import { NavMenu } from "../navigation/nav-menu.tsx";
import { StepButtons } from "../navigation/step-buttons.tsx";
import { DayRow } from "./day-row.tsx";
import { styles } from "./diary-pane.css.ts";
import { MonthCalendar } from "./month-calendar.tsx";

export function DiaryPane({
  yearMonth,
  onMonthChange,
  selected,
  showNewEntryButton,
}: {
  readonly yearMonth: YearMonth;
  readonly onMonthChange: (yearMonth: YearMonth) => void;
  readonly selected: IsoDate | undefined;
  readonly showNewEntryButton: boolean;
}) {
  const today = useToday();
  const { entries } = useDiaryEntries();
  const atCurrentMonth = formatYearMonth(yearMonth) >= formatYearMonth(yearMonthOf(today));
  const days = monthDates(yearMonth)
    .filter((date) => date <= today)
    .reverse();
  const showPreviousMonth = () => onMonthChange(addMonths(yearMonth, -1));
  const showNextMonth = () => onMonthChange(addMonths(yearMonth, 1));

  return (
    <div className={styles.pane}>
      <TopBar
        leading={<NavMenu />}
        title={formatMonthTitle(yearMonth)}
        trailing={
          <StepButtons
            nextDisabled={atCurrentMonth}
            onNext={showNextMonth}
            onPrevious={showPreviousMonth}
            unit="month"
          />
        }
      />
      <div className={styles.calendar}>
        <MonthCalendar
          highlighted={selected ?? today}
          today={today}
          written={entries}
          yearMonth={yearMonth}
        />
      </div>
      <section aria-label="Days" className={styles.days}>
        {days.map((date) => (
          <DayRow date={date} key={date} preview={previewOf(entries.get(date))} />
        ))}
      </section>
      {showNewEntryButton ? (
        <ButtonLink aria-label="Write today's entry" size="fab" to={dayPath(today)}>
          <Plus />
        </ButtonLink>
      ) : null}
    </div>
  );
}
