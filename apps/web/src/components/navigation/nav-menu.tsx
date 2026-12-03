import { BookOpen, CalendarDays, History, Menu, Search, Settings } from "lucide-react";
import { useCallback, useState } from "react";
import { Button } from "../../design-system/controls/button.tsx";
import { Drawer } from "../../design-system/layout/drawer.tsx";
import { DrawerLink } from "../../design-system/layout/drawer-link.tsx";
import { paths } from "../../routing/paths.ts";

const LINKS = [
  { to: paths.diary, label: "Diary", icon: BookOpen },
  { to: paths.calendar, label: "Calendar", icon: CalendarDays },
  { to: paths.onThisDay, label: "On this day", icon: History },
  { to: paths.search, label: "Search", icon: Search },
  { to: paths.settings, label: "Settings", icon: Settings },
] as const;

export function NavMenu() {
  const [open, setOpen] = useState(false);
  const closeMenu = useCallback(() => setOpen(false), []);

  return (
    <>
      <Button aria-label="Open menu" onClick={() => setOpen(true)} size="icon" variant="ghost">
        <Menu />
      </Button>
      {open ? (
        <Drawer closeLabel="Close menu" label="Main" onClose={closeMenu} title="Daybook">
          {LINKS.map(({ to, label, icon }) => (
            <DrawerLink icon={icon} key={to} label={label} onSelect={closeMenu} to={to} />
          ))}
        </Drawer>
      ) : null}
    </>
  );
}
