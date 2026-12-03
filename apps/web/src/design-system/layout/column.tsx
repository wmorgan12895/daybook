import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "../foundations/cn.ts";

const columnVariants = cva("mx-auto flex w-full flex-col", {
  variants: {
    width: {
      default: "max-w-2xl",
      narrow: "max-w-xl",
    },
    gap: {
      none: "",
      md: "gap-3",
    },
    padding: {
      none: "",
      sm: "p-2",
      md: "p-4",
    },
  },
  defaultVariants: { width: "default", gap: "none", padding: "none" },
});

type ColumnProps = VariantProps<typeof columnVariants> & {
  readonly children: ReactNode;
  readonly className?: string;
};

/** A centred reading column. `className` is for a feature's `*.css.ts` layout only. */
export function Column({ width, gap, padding, className, children }: ColumnProps) {
  return <div className={cn(columnVariants({ width, gap, padding }), className)}>{children}</div>;
}
