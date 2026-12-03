import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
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
  parseIsoDate,
  parseYearMonth,
  weekdayIndex,
  weekdayShort,
  yearMonthOf,
} from "./dates.ts";

const anyDate = fc
  .date({
    min: new Date("1900-01-01T00:00:00Z"),
    max: new Date("2999-12-31T00:00:00Z"),
    noInvalidDate: true,
  })
  .map((date) => date.toISOString().slice(0, 10));
const nearbyDay = fc.tuple(
  anyDate,
  fc.integer({ min: 1, max: 30 }),
  fc.integer({ min: -2, max: 2 }),
);
const datePairs = fc.oneof(
  fc.tuple(anyDate, anyDate),
  nearbyDay.map(([today, yearsBack, days]): [string, string] => {
    const year = String(Number(today.slice(0, 4)) - yearsBack);
    return [addDays(`${year}${today.slice(4, 8)}01`, Number(today.slice(8)) - 1 + days), today];
  }),
  fc
    .integer({ min: 1901, max: 2999 })
    .map((year): [string, string] => ["1896-02-29", `${year}-02-28`]),
);
const anyYearMonth = fc.record({
  year: fc.integer({ min: 1900, max: 2999 }),
  month: fc.integer({ min: 1, max: 12 }),
});

describe("parsing", () => {
  it("accepts real dates and round-trips them", () => {
    fc.assert(
      fc.property(anyDate, (date) => {
        expect(parseIsoDate(date)).toBe(date);
      }),
    );
  });

  it.each(["2026-02-30", "2026-13-01", "2026-1-01", "20261101", "", "2026-11-25T00:00"])(
    "rejects %s",
    (value) => {
      expect(parseIsoDate(value)).toBeUndefined();
    },
  );

  it("parses year-months", () => {
    expect(parseYearMonth("2026-11")).toEqual({ year: 2026, month: 11 });
    expect(parseYearMonth("2026-13")).toBeUndefined();
    fc.assert(
      fc.property(anyYearMonth, (yearMonth) => {
        expect(parseYearMonth(formatYearMonth(yearMonth))).toEqual(yearMonth);
      }),
    );
  });
});

describe("arithmetic", () => {
  it("adding then subtracting days is the identity", () => {
    fc.assert(
      fc.property(anyDate, fc.integer({ min: -4000, max: 4000 }), (date, days) => {
        expect(addDays(addDays(date, days), -days)).toBe(date);
      }),
    );
  });

  it("consecutive days are strictly increasing", () => {
    fc.assert(
      fc.property(anyDate, (date) => {
        expect(addDays(date, 1) > date).toBe(true);
      }),
    );
  });

  it("adding months keeps months in range and is reversible", () => {
    fc.assert(
      fc.property(anyYearMonth, fc.integer({ min: -600, max: 600 }), (yearMonth, months) => {
        const moved = addMonths(yearMonth, months);
        expect(moved.month).toBeGreaterThanOrEqual(1);
        expect(moved.month).toBeLessThanOrEqual(12);
        expect(addMonths(moved, -months)).toEqual(yearMonth);
      }),
    );
  });

  it("uses the device's calendar date", () => {
    expect(localToday(new Date(2026, 10, 28, 23, 59))).toBe("2026-11-28");
    expect(localToday(new Date(2026, 0, 1, 0, 0))).toBe("2026-01-01");
  });
});

describe("months", () => {
  it("lists every day of the month once, in order, each a day after the last", () => {
    fc.assert(
      fc.property(anyYearMonth, (yearMonth) => {
        const dates = monthDates(yearMonth);
        expect(dates[0]).toBe(isoDate(yearMonth.year, yearMonth.month, 1));
        dates.slice(1).forEach((date, index) => {
          expect(date).toBe(addDays(dates[index] ?? "", 1));
          expect(weekdayIndex(date)).toBe((weekdayIndex(dates[index] ?? "") + 1) % 7);
        });
        expect(yearMonthOf(addDays(dates.at(-1) ?? "", 1))).toEqual(addMonths(yearMonth, 1));
      }),
    );
  });

  it("knows weekdays", () => {
    expect(weekdayIndex("2026-11-01")).toBe(0);
    expect(weekdayIndex("2026-11-28")).toBe(6);
  });

  it("knows month lengths", () => {
    expect(monthDates({ year: 2024, month: 2 })).toHaveLength(29);
    expect(monthDates({ year: 2026, month: 2 })).toHaveLength(28);
    expect(monthDates({ year: 2026, month: 11 })).toHaveLength(30);
  });
});

describe("on this day", () => {
  it("matches the same month and day in earlier years only", () => {
    expect(isOnThisDay("2025-12-01", "2026-12-01")).toBe(true);
    expect(isOnThisDay("2024-12-01", "2026-12-01")).toBe(true);
    expect(isOnThisDay("2026-12-01", "2026-12-01")).toBe(false);
    expect(isOnThisDay("2025-12-02", "2026-12-01")).toBe(false);
  });

  it("shows 29 February on 28 February in non-leap years", () => {
    expect(isOnThisDay("2024-02-29", "2026-02-28")).toBe(true);
    expect(isOnThisDay("2024-02-29", "2028-02-28")).toBe(false);
    expect(isOnThisDay("2024-02-29", "2028-02-29")).toBe(true);
  });

  it("never matches a date in the same or a later year", () => {
    fc.assert(
      fc.property(anyDate, anyDate, (candidate, today) => {
        fc.pre(candidate.slice(0, 4) >= today.slice(0, 4));
        expect(isOnThisDay(candidate, today)).toBe(false);
      }),
    );
  });

  it("matches the same month and day in every earlier year", () => {
    fc.assert(
      fc.property(anyDate, fc.integer({ min: 1, max: 120 }), (today, yearsBack) => {
        const year = String(Number(today.slice(0, 4)) - yearsBack).padStart(4, "0");
        const candidate = `${year}${today.slice(4)}`;
        fc.pre(parseIsoDate(candidate) !== undefined);
        expect(isOnThisDay(candidate, today)).toBe(true);
      }),
    );
  });

  it("only matches when the month and day agree, apart from the leap-day rule", () => {
    fc.assert(
      fc.property(datePairs, ([candidate, today]) => {
        const sameDay = candidate.slice(5) === today.slice(5);
        const leapRule = candidate.slice(5) === "02-29" && today.slice(5) === "02-28";
        expect(!isOnThisDay(candidate, today) || sameDay || leapRule).toBe(true);
      }),
    );
  });

  it("knows leap years", () => {
    expect([1900, 2000, 2024, 2026].map(isLeapYear)).toEqual([false, true, true, false]);
  });
});

describe("formatting", () => {
  it("matches Diarium's labels", () => {
    expect(formatDayTitle("2026-11-25")).toBe("Wed, Nov 25, 26");
    expect(formatMonthTitle({ year: 2026, month: 11 })).toBe("November 2026");
    expect(formatMonthDay("2026-12-01")).toBe("December 1");
    expect(weekdayShort("2026-11-25")).toBe("WED");
    expect(dayOfMonth("2026-11-25")).toBe(25);
    expect(yearMonthOf("2026-11-25")).toEqual({ year: 2026, month: 11 });
    expect(isoDate(2026, 1, 5)).toBe("2026-01-05");
  });
});
