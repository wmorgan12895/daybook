import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";

const emptyStateVariants = cva("", {
  variants: {
    space: {
      page: "p-6",
      section: "p-4",
      fill: "flex flex-1 items-center justify-center",
    },
    tone: {
      muted: "text-muted",
      plain: "",
    },
  },
  defaultVariants: { space: "section", tone: "muted" },
});

type EmptyStateProps = VariantProps<typeof emptyStateVariants> & { readonly children: ReactNode };

/** What a view says when there is nothing to show yet, or it failed. */
export function EmptyState({ space, tone, children }: EmptyStateProps) {
  return <p className={emptyStateVariants({ space, tone })}>{children}</p>;
}
