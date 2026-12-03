export interface Debounced {
  readonly schedule: () => void;
  /** Runs now if a run is waiting, so leaving the page never drops a save. */
  readonly flushPending: () => void;
}

export function debounce(run: () => void, delayMs: number): Debounced {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const fire = () => {
    timer = undefined;
    run();
  };
  return {
    schedule() {
      clearTimeout(timer);
      timer = setTimeout(fire, delayMs);
    },
    flushPending() {
      if (timer !== undefined) {
        clearTimeout(timer);
        fire();
      }
    },
  };
}
