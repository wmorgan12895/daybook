import { cva } from "class-variance-authority";
import { Link } from "react-router";
import { cn } from "../foundations/cn.ts";

const calendarDayVariants = cva(
  "mx-auto flex size-10 flex-col items-center justify-center gap-0.5 rounded-full",
  {
    variants: {
      highlighted: {
        true: "bg-accent text-accent-foreground",
        false: "",
      },
      disabled: {
        true: "text-muted/60",
        false: "",
      },
    },
    compoundVariants: [{ highlighted: false, disabled: false, class: "hover:bg-surface-raised" }],
  },
);

interface CalendarDayProps {
  readonly day: number;
  readonly label: string;
  readonly to: string;
  readonly disabled: boolean;
  readonly highlighted: boolean;
  /** Shows a dot under the number. */
  readonly marked: boolean;
}

/** A day in the month calendar; disabled days are shown but cannot be opened. */
export function CalendarDay({ day, label, to, disabled, highlighted, marked }: CalendarDayProps) {
  const className = cn(calendarDayVariants({ highlighted, disabled }));
  const content = (
    <>
      <span>{day}</span>
      <span
        aria-hidden={true}
        className={marked ? "size-1 rounded-full bg-current" : "size-1 rounded-full bg-transparent"}
      />
    </>
  );
  if (disabled) {
    return <span className={className}>{content}</span>;
  }
  return (
    <Link aria-label={label} className={className} to={to}>
      {content}
    </Link>
  );
}
