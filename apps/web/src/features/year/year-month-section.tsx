import { useRef } from "react";
import { DayTile } from "../../design-system/day-tile.tsx";
import { MonthGrid } from "../../design-system/month-grid.tsx";
import { Text } from "../../design-system/text.tsx";
import {
  dayOfMonth,
  formatMonthTitle,
  type IsoDate,
  monthDates,
  monthStartWeekday,
  type YearMonth,
} from "../../domain/dates.ts";
import { dayLabel } from "../../domain/entry-text.ts";
import { useScrollIntoView } from "../../hooks/use-scroll-into-view.ts";
import { dayPath } from "../../routing/paths.ts";
import { styles } from "./year.css.ts";

export function YearMonthSection({
  yearMonth,
  today,
  written,
  isCurrent,
}: {
  readonly yearMonth: YearMonth;
  readonly today: IsoDate;
  readonly written: Pick<ReadonlySet<IsoDate>, "has">;
  readonly isCurrent: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  useScrollIntoView(ref, isCurrent);
  const title = formatMonthTitle(yearMonth);

  return (
    <section aria-label={title} className={styles.month} ref={ref}>
      <Text align="center" as="h2" className={styles.monthTitle} size="lg" tone="muted">
        {title}
      </Text>
      <MonthGrid leadingDays={monthStartWeekday(yearMonth)} spacing="tiles">
        {monthDates(yearMonth).map((date) => (
          <DayTile
            day={dayOfMonth(date)}
            disabled={date > today}
            filled={written.has(date)}
            key={date}
            label={dayLabel(date, written.has(date))}
            to={dayPath(date)}
          />
        ))}
      </MonthGrid>
    </section>
  );
}
