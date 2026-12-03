export function DateBadge({ weekday, day }: { readonly weekday: string; readonly day: number }) {
  return (
    <div className="flex w-12 shrink-0 flex-col items-center justify-center">
      <span className="text-sm">{weekday}</span>
      <span className="font-medium text-3xl text-accent">{day}</span>
    </div>
  );
}
