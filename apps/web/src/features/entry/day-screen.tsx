import { Navigate, useParams } from "react-router";
import { readDate } from "../../routing/params.ts";
import { paths } from "../../routing/paths.ts";
import { DayView } from "./day-view.tsx";

export function DayScreen() {
  const date = readDate(useParams<"date">().date);
  if (date === undefined) {
    return <Navigate replace={true} to={paths.diary} />;
  }
  return <DayView date={date} key={date} />;
}
