import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "../controls/button.tsx";

interface DrawerProps {
  readonly label: string;
  readonly title: string;
  readonly closeLabel: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}

function showAsModal(dialog: HTMLDialogElement | null) {
  if (dialog !== null && !dialog.open) {
    dialog.showModal();
  }
}

/** A navigation panel over the page; Escape or a tap beside it closes it. */
export function Drawer({ label, title, closeLabel, onClose, children }: DrawerProps) {
  return (
    <dialog
      aria-label={title}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-foreground backdrop:bg-transparent"
      onClose={onClose}
      ref={showAsModal}
    >
      <div className="flex h-full">
        <nav aria-label={label} className="flex w-72 flex-col gap-1 bg-surface p-3 shadow-xl">
          <div className="mb-2 flex items-center justify-between pl-3">
            <span className="text-lg">{title}</span>
            <Button aria-label={closeLabel} onClick={onClose} size="icon" variant="ghost">
              <X />
            </Button>
          </div>
          {children}
        </nav>
        <button
          aria-label={closeLabel}
          className="flex-1 bg-black/50"
          onClick={onClose}
          type="button"
        />
      </div>
    </dialog>
  );
}
