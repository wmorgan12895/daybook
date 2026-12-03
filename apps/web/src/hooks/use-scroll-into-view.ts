import { type RefObject, useEffect } from "react";

export function useScrollIntoView(ref: RefObject<HTMLElement | null>, when: boolean): void {
  useEffect(() => {
    if (when) {
      ref.current?.scrollIntoView({ block: "start" });
    }
  }, [ref, when]);
}
