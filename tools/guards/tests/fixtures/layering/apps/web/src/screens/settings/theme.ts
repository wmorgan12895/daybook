import { z } from "zod";

export function readTheme(storage: Storage): string {
  return z.string().catch("forest").parse(storage.getItem("theme"));
}
