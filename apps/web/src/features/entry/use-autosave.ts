import { useEffect, useRef, useState } from "react";
import { debounce } from "./debounce.ts";

/** `schedule` is stable and always runs the latest `save`; a waiting save runs on unmount. */
export function useAutosave(save: () => void, delayMs: number): () => void {
  const latestSave = useRef(save);
  latestSave.current = save;
  const [saver] = useState(() => debounce(() => latestSave.current(), delayMs));
  useEffect(() => saver.flushPending, [saver]);
  return saver.schedule;
}
