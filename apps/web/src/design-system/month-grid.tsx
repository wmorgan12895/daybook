import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";

const LEADING_SPAN = [
  "hidden",
  "col-span-1",
  "col-span-2",
  "col-span-3",
  "col-span-4",
  "col-span-5",
  "col-span-6",
] as const;

const monthGridVariants = cva("grid grid-cols-7", {
  variants: {
    spacing: {
      calendar: "gap-y-1",
      tiles: "gap-1",
    },
  },
  defaultVariants: { spacing: "calendar" },
});

type MonthGridProps = VariantProps<typeof monthGridVariants> & {
  /** Weekday columns before the 1st, 0 when the month starts on Sunday. */
  readonly leadingDays: number;
  readonly children: ReactNode;
};

/** A month's day cells in Sunday-first weekday columns. */
export function MonthGrid({ leadingDays, spacing, children }: MonthGridProps) {
  return (
    <div className={monthGridVariants({ spacing })}>
      <div aria-hidden={true} className={LEADING_SPAN[leadingDays]} />
      {children}
    </div>
  );
}
