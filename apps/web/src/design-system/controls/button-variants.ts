import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-medium text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-5",
  {
    variants: {
      variant: {
        default: "bg-accent text-accent-foreground hover:bg-accent/90",
        ghost:
          "text-foreground hover:bg-surface-raised aria-pressed:bg-surface-raised aria-pressed:text-accent",
      },
      size: {
        default: "h-10 px-4",
        icon: "size-10",
        fab: "fixed right-5 bottom-6 size-14 rounded-2xl shadow-lg [&_svg]:size-7",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
