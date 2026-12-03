import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../../design-system/controls/button.tsx";

interface StepButtonsProps {
  readonly unit: string;
  readonly onPrevious: () => void;
  readonly onNext: () => void;
  readonly nextDisabled: boolean;
}

export function StepButtons({ unit, onPrevious, onNext, nextDisabled }: StepButtonsProps) {
  return (
    <>
      <Button aria-label={`Previous ${unit}`} onClick={onPrevious} size="icon" variant="ghost">
        <ChevronLeft />
      </Button>
      <Button
        aria-label={`Next ${unit}`}
        disabled={nextDisabled}
        onClick={onNext}
        size="icon"
        variant="ghost"
      >
        <ChevronRight />
      </Button>
    </>
  );
}
