import { type IsoDate, localToday } from "../lib/dates.ts";

export function useToday(): IsoDate {
  return localToday(new Date());
}
