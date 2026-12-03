import { BookOpen, CalendarDays, History, Menu, Search, Settings, X } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import { Button } from "./ui/button.tsx";

const LINKS = [
  { to: "/", label: "Diary", icon: BookOpen },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/on-this-day", label: "On this day", icon: History },
  { to: "/search", label: "Search", icon: Search },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function NavMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    globalThis.addEventListener("keydown", close);
    return () => {
      globalThis.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <>
      <Button aria-label="Open menu" onClick={() => setOpen(true)} size="icon" variant="ghost">
        <Menu />
      </Button>
      {open ? (
        <div className="fixed inset-0 z-20 flex">
          <nav aria-label="Main" className="flex w-72 flex-col gap-1 bg-surface p-3 shadow-xl">
            <div className="mb-2 flex items-center justify-between pl-3">
              <span className="text-lg">Daybook</span>
              <Button
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                size="icon"
                variant="ghost"
              >
                <X />
              </Button>
            </div>
            {LINKS.map(({ to, label, icon: Icon }) => (
              <NavLink
                className="flex items-center gap-3 rounded-md px-3 py-3 hover:bg-surface-raised aria-[current=page]:bg-surface-raised aria-[current=page]:text-accent"
                end={true}
                key={to}
                onClick={() => setOpen(false)}
                to={to}
              >
                <Icon className="size-5" />
                {label}
              </NavLink>
            ))}
          </nav>
          <button
            aria-label="Close menu"
            className="flex-1 bg-black/50"
            onClick={() => setOpen(false)}
            type="button"
          />
        </div>
      ) : null}
    </>
  );
}
