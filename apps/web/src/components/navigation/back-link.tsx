import { ArrowLeft } from "lucide-react";
import { ButtonLink } from "../../design-system/controls/button-link.tsx";

export function BackLink({ to }: { readonly to: string }) {
  return (
    <ButtonLink aria-label="Back to diary" size="icon" to={to} variant="ghost">
      <ArrowLeft />
    </ButtonLink>
  );
}
