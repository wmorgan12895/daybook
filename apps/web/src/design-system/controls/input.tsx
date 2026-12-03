import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

const inputVariants = cva(
  "w-full bg-transparent text-foreground text-lg outline-none placeholder:text-muted",
  {
    variants: {
      variant: {
        default: "",
        heading: "font-medium text-muted focus:text-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

type InputProps = Omit<ComponentProps<"input">, "className"> & VariantProps<typeof inputVariants>;

export function Input({ variant, ...props }: InputProps) {
  return <input className={inputVariants({ variant })} {...props} />;
}
