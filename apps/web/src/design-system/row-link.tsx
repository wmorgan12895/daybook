import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { Link } from "react-router";

const rowLinkVariants = cva("border-border border-b hover:bg-surface", {
  variants: {
    layout: {
      dated: "flex min-h-24 items-center gap-3 px-3 py-3",
      stacked: "px-4 py-3",
    },
  },
  defaultVariants: { layout: "stacked" },
});

type RowLinkProps = VariantProps<typeof rowLinkVariants> & {
  readonly to: string;
  readonly children: ReactNode;
};

/** One tappable row of a list, divided from the next. */
export function RowLink({ to, layout, children }: RowLinkProps) {
  return (
    <Link className={rowLinkVariants({ layout })} to={to}>
      {children}
    </Link>
  );
}
