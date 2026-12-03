import type { VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../foundations/cn.ts";
import { buttonVariants } from "./button-variants.ts";

type ButtonProps = Omit<ComponentProps<"button">, "className"> &
  VariantProps<typeof buttonVariants>;

export function Button({ variant, size, type = "button", ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }))} type={type} {...props} />;
}
