import type { ReactNode } from "react";

interface ChoiceCardProps<Value extends string> {
  readonly name: string;
  readonly value: Value;
  readonly label: string;
  readonly checked: boolean;
  readonly onSelect: (value: Value) => void;
  /** Rendering the card in another theme previews that theme. */
  readonly theme?: string;
  readonly children: ReactNode;
}

/** One option of a radio group, drawn as a card. */
export function ChoiceCard<Value extends string>({
  name,
  value,
  label,
  checked,
  onSelect,
  theme,
  children,
}: ChoiceCardProps<Value>) {
  const handleChange = () => onSelect(value);
  return (
    <label
      className={`flex cursor-pointer flex-col gap-3 rounded-lg border-2 bg-background p-3 text-foreground has-focus-visible:ring-2 has-focus-visible:ring-accent ${checked ? "border-accent" : "border-border"}`}
      data-theme={theme}
    >
      <input
        checked={checked}
        className="sr-only"
        name={name}
        onChange={handleChange}
        type="radio"
        value={value}
      />
      {children}
      <span>{label}</span>
    </label>
  );
}
