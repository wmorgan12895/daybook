import type { LucideIcon } from "lucide-react";
import { NavLink } from "react-router";

interface DrawerLinkProps {
  readonly to: string;
  readonly icon: LucideIcon;
  readonly label: string;
  readonly onSelect: () => void;
}

export function DrawerLink({ to, icon: Icon, label, onSelect }: DrawerLinkProps) {
  return (
    <NavLink
      className="flex items-center gap-3 rounded-md px-3 py-3 hover:bg-surface-raised aria-[current=page]:bg-surface-raised aria-[current=page]:text-accent"
      end={true}
      onClick={onSelect}
      to={to}
    >
      <Icon className="size-5" />
      {label}
    </NavLink>
  );
}
