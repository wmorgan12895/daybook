import { useOpenDay } from "../../routing/location-state.ts";
import { RedirectToDiary } from "../../routing/redirect-to-diary.tsx";
import { DayView } from "./day-view.tsx";

export function DayScreen() {
  const date = useOpenDay();
  if (date === undefined) {
    return <RedirectToDiary />;
  }
  return <DayView date={date} key={date} />;
}
