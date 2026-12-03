import { Navigate } from "react-router";
import { paths } from "./paths.ts";

export function RedirectToDiary() {
  return <Navigate replace={true} to={paths.diary} />;
}
