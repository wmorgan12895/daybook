import { formatYearMonth, type IsoDate, type YearMonth } from "../domain/dates.ts";

const paths = {
  diary: "/",
  calendar: "/calendar",
  onThisDay: "/on-this-day",
  search: "/search",
  settings: "/settings",
} as const;

function dayPath(date: IsoDate): string {
  return `/day/${date}`;
}

function diaryMonthPath(yearMonth: YearMonth): string {
  return `/?month=${formatYearMonth(yearMonth)}`;
}

export { dayPath, diaryMonthPath, paths };
