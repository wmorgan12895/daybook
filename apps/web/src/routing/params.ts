import { z } from "zod";
import { type IsoDate, parseIsoDate, parseYearMonth, type YearMonth } from "../domain/dates.ts";

const isoDateParam = z.string().transform(parseIsoDate).pipe(z.string());

const yearMonthParam = z
  .string()
  .transform(parseYearMonth)
  .pipe(z.object({ year: z.number(), month: z.number() }));

const yearParam = z
  .string()
  .regex(/^\d{4}$/u)
  .transform(Number);

/** URL values are typed by hand, so anything that fails to parse reads as missing. */
function readDate(value: string | null | undefined): IsoDate | undefined {
  return isoDateParam.safeParse(value).data;
}

function readYearMonth(value: string | null | undefined): YearMonth | undefined {
  return yearMonthParam.safeParse(value).data;
}

function readYear(value: string | null | undefined): number | undefined {
  return yearParam.safeParse(value).data;
}

export { readDate, readYear, readYearMonth };
