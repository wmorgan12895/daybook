import { type IsoDate, localToday } from "../domain/dates.ts";

export function useToday(): IsoDate {
  return localToday(new Date());
}
