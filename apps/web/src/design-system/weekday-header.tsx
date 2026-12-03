import { cva, type VariantProps } from "class-variance-authority";

const weekdayHeaderVariants = cva("grid grid-cols-7 text-center text-sm", {
  variants: {
    position: {
      inline: "pb-2",
      sticky: "sticky top-16 z-10 bg-surface px-2 pb-1",
    },
  },
  defaultVariants: { position: "inline" },
});

type WeekdayHeaderProps = VariantProps<typeof weekdayHeaderVariants> & {
  readonly names: readonly string[];
};

export function WeekdayHeader({ names, position }: WeekdayHeaderProps) {
  return (
    <div className={weekdayHeaderVariants({ position })}>
      {names.map((name) => (
        <span key={name}>{name}</span>
      ))}
    </div>
  );
}
