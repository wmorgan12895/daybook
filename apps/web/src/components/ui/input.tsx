import type { ComponentProps } from "react";
import { cn } from "../../lib/utils.ts";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "w-full bg-transparent text-foreground outline-none placeholder:text-muted",
        className,
      )}
      {...props}
    />
  );
}
