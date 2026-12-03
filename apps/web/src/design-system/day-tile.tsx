import { cva } from "class-variance-authority";
import { Link } from "react-router";

const dayTileVariants = cva("flex aspect-square items-center justify-center rounded-sm text-lg", {
  variants: {
    filled: {
      true: "bg-tile text-accent-foreground",
      false: "bg-tile-empty text-muted",
    },
    disabled: {
      true: "opacity-40",
      false: "",
    },
  },
});

interface DayTileProps {
  readonly day: number;
  readonly label: string;
  readonly to: string;
  readonly disabled: boolean;
  readonly filled: boolean;
}

/** A day in the year grid, filled when something was written. */
export function DayTile({ day, label, to, disabled, filled }: DayTileProps) {
  const className = dayTileVariants({ filled, disabled });
  if (disabled) {
    return <span className={className}>{day}</span>;
  }
  return (
    <Link aria-label={label} className={className} to={to}>
      {day}
    </Link>
  );
}
