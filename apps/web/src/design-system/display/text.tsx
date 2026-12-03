import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "../foundations/cn.ts";

const textVariants = cva("", {
  variants: {
    size: {
      xs: "text-xs",
      sm: "text-sm",
      base: "",
      lg: "text-lg",
      xl: "text-xl",
    },
    tone: {
      default: "",
      muted: "text-muted",
      accent: "text-accent",
    },
    lines: {
      all: "",
      three: "line-clamp-3",
      four: "line-clamp-4",
    },
    align: {
      start: "",
      center: "text-center",
    },
  },
  defaultVariants: { size: "base", tone: "default", lines: "all", align: "start" },
});

type TextProps = HTMLAttributes<HTMLElement> &
  VariantProps<typeof textVariants> & {
    readonly as?: "p" | "span" | "h2" | "legend";
  };

/** Body text in the type scale. `className` is for a feature's `*.css.ts` layout only. */
export function Text({
  as: Element = "p",
  size,
  tone,
  lines,
  align,
  className,
  ...props
}: TextProps) {
  return (
    <Element className={cn(textVariants({ size, tone, lines, align }), className)} {...props} />
  );
}
