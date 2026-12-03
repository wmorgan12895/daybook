import { useRef, useState } from "react";
import { type Debounced, debounce } from "./debounce.ts";

/**
 * `schedule` is stable and always runs the latest `save`. Hand `flushPending` to whatever ends
 * the editing, so a waiting save is not lost.
 */
export function useAutosave(save: () => void, delayMs: number): Debounced {
  const latestSave = useRef(save);
  latestSave.current = save;
  const [saver] = useState(() => debounce(() => latestSave.current(), delayMs));
  return saver;
}
