/**
 * Calendar dates as "YYYY-MM-DD" strings. Every date rule used by screens (and later by
 * notifications) lives here, computed in UTC so the device time zone never shifts a day.
 */

type IsoDate = string;

interface YearMonth {
  readonly year: number;
  /** 1 to 12 */
  readonly month: number;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/u;
const MS_PER_DAY = 86_400_000;
const MONTHS_PER_YEAR = 12;
const FEBRUARY = 2;
const LEAP_DAY = 29;
const YEAR_DIGITS = 4;
const ISO_DATE_LENGTH = "YYYY-MM-DD".length;
const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const DAY_TITLE = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "2-digit",
  timeZone: "UTC",
});
const MONTH_TITLE = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const MONTH_DAY = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});
const WEEKDAY = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" });

function toUtc(date: IsoDate): Date {
  return new Date(`${date}T00:00:00Z`);
}

function fromUtc(date: Date): IsoDate {
  return date.toISOString().slice(0, ISO_DATE_LENGTH);
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function isoDate(year: number, month: number, day: number): IsoDate {
  return `${String(year).padStart(YEAR_DIGITS, "0")}-${pad(month)}-${pad(day)}`;
}

function parseIsoDate(value: string): IsoDate | undefined {
  if (!ISO_DATE.test(value)) {
    return undefined;
  }
  const date = toUtc(value);
  return !Number.isNaN(date.getTime()) && fromUtc(date) === value ? value : undefined;
}

/** The calendar date on this device's clock. */
function localToday(now: Date): IsoDate {
  return isoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

function addDays(date: IsoDate, days: number): IsoDate {
  return fromUtc(new Date(toUtc(date).getTime() + days * MS_PER_DAY));
}

function yearMonthOf(date: IsoDate): YearMonth {
  const utc = toUtc(date);
  return { year: utc.getUTCFullYear(), month: utc.getUTCMonth() + 1 };
}

function addMonths(yearMonth: YearMonth, months: number): YearMonth {
  const index = yearMonth.year * MONTHS_PER_YEAR + (yearMonth.month - 1) + months;
  return { year: Math.floor(index / MONTHS_PER_YEAR), month: (index % MONTHS_PER_YEAR) + 1 };
}

function parseYearMonth(value: string): YearMonth | undefined {
  const date = parseIsoDate(`${value}-01`);
  return date === undefined ? undefined : yearMonthOf(date);
}

function formatYearMonth(yearMonth: YearMonth): string {
  return isoDate(yearMonth.year, yearMonth.month, 1).slice(0, "YYYY-MM".length);
}

function daysInMonth(yearMonth: YearMonth): number {
  return new Date(Date.UTC(yearMonth.year, yearMonth.month, 0)).getUTCDate();
}

function monthDates(yearMonth: YearMonth): IsoDate[] {
  return Array.from({ length: daysInMonth(yearMonth) }, (_, index) =>
    isoDate(yearMonth.year, yearMonth.month, index + 1),
  );
}

/** 0 for Sunday through 6 for Saturday. */
function weekdayIndex(date: IsoDate): number {
  return toUtc(date).getUTCDay();
}

/** Weekday columns before the 1st in a Sunday-first calendar. */
function monthStartWeekday(yearMonth: YearMonth): number {
  return weekdayIndex(isoDate(yearMonth.year, yearMonth.month, 1));
}

function isLeapYear(year: number): boolean {
  return daysInMonth({ year, month: FEBRUARY }) === LEAP_DAY;
}

/**
 * Whether an entry on `candidate` belongs on the "On this day" page for `today`: same month and
 * day in an earlier year. In non-leap years, 29 February entries show on 28 February.
 */
function isOnThisDay(candidate: IsoDate, today: IsoDate): boolean {
  const monthDay = today.slice("YYYY-".length);
  const candidateMonthDay = candidate.slice("YYYY-".length);
  if (candidate.slice(0, YEAR_DIGITS) >= today.slice(0, YEAR_DIGITS)) {
    return false;
  }
  if (candidateMonthDay === monthDay) {
    return true;
  }
  return (
    monthDay === "02-28" && candidateMonthDay === "02-29" && !isLeapYear(yearMonthOf(today).year)
  );
}

/** "Wed, Nov 25, 26" */
function formatDayTitle(date: IsoDate): string {
  return DAY_TITLE.format(toUtc(date));
}

/** "November 2026" */
function formatMonthTitle(yearMonth: YearMonth): string {
  return MONTH_TITLE.format(toUtc(isoDate(yearMonth.year, yearMonth.month, 1)));
}

/** "December 1" */
function formatMonthDay(date: IsoDate): string {
  return MONTH_DAY.format(toUtc(date));
}

/** "WED" */
function weekdayShort(date: IsoDate): string {
  return WEEKDAY.format(toUtc(date)).toUpperCase();
}

function dayOfMonth(date: IsoDate): number {
  return toUtc(date).getUTCDate();
}

export type { IsoDate, YearMonth };
export {
  addDays,
  addMonths,
  dayOfMonth,
  formatDayTitle,
  formatMonthDay,
  formatMonthTitle,
  formatYearMonth,
  isLeapYear,
  isOnThisDay,
  isoDate,
  localToday,
  monthDates,
  monthStartWeekday,
  parseIsoDate,
  parseYearMonth,
  WEEKDAY_NAMES,
  weekdayIndex,
  weekdayShort,
  yearMonthOf,
};
