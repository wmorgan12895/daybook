import { useRef, useState } from "react";
import { debounce } from "./debounce.ts";

type SaveStatus = "idle" | "saving" | "saved" | "error";

interface Autosave {
  readonly schedule: () => void;
  readonly flushPending: () => void;
  readonly status: SaveStatus;
}

/**
 * `schedule` is stable and always runs the latest `save`. The status reads "saved" only once the
 * newest edit is stored, so leaving on "saved" never loses typing. Hand `flushPending` to whatever
 * ends the editing, so a waiting save is not lost.
 */
function useAutosave(save: () => Promise<void>, delayMs: number): Autosave {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const latestSave = useRef(save);
  latestSave.current = save;
  const edits = useRef(0);
  const [saver] = useState(() => {
    const settle = (edit: number, next: SaveStatus) => {
      if (edits.current === edit) {
        setStatus(next);
      }
    };
    const debounced = debounce(() => {
      const edit = edits.current;
      latestSave.current().then(
        () => settle(edit, "saved"),
        () => settle(edit, "error"),
      );
    }, delayMs);
    const schedule = () => {
      edits.current += 1;
      setStatus("saving");
      debounced.schedule();
    };
    return { schedule, flushPending: debounced.flushPending };
  });
  return { ...saver, status };
}

export type { SaveStatus };
export { useAutosave };
