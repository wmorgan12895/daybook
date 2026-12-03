import { useNavigate, useParams, useSearchParams } from "react-router";
import { formatYearMonth, type IsoDate, type YearMonth } from "../lib/dates.ts";
import { readDate, readYear, readYearMonth } from "./params.ts";
import { dayPath } from "./paths.ts";

/**
 * Where each screen is looking. It lives in the URL so back, refresh and links restore it;
 * screens use these hooks so that choice stays in this folder.
 */
type Shown<Value> = readonly [Value, (next: Value) => void];

function useOpenDay(): IsoDate | undefined {
  return readDate(useParams<"date">().date);
}

function useOpenDayAction(): (date: IsoDate) => void {
  const navigate = useNavigate();
  return (date) => navigate(dayPath(date));
}

function useShownMonth(fallback: YearMonth): Shown<YearMonth> {
  const [params, setParams] = useSearchParams();
  const show = (next: YearMonth) => setParams({ month: formatYearMonth(next) });
  return [readYearMonth(params.get("month")) ?? fallback, show];
}

function useShownYear(fallback: number): Shown<number> {
  const [params, setParams] = useSearchParams();
  const show = (next: number) => setParams({ year: String(next) });
  return [readYear(params.get("year")) ?? fallback, show];
}

function useShownDate(fallback: IsoDate): Shown<IsoDate> {
  const [params, setParams] = useSearchParams();
  const show = (next: IsoDate) => setParams({ date: next });
  return [readDate(params.get("date")) ?? fallback, show];
}

function useSearchQuery(): Shown<string> {
  const [params, setParams] = useSearchParams();
  const show = (next: string) => setParams({ q: next }, { replace: true });
  return [params.get("q") ?? "", show];
}

export { useOpenDay, useOpenDayAction, useSearchQuery, useShownDate, useShownMonth, useShownYear };
