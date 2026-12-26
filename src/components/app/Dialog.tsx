import type { ReactNode } from "react";
import { FitBox } from "@/components/app/FitBox";

/** A card over a dimmed screen. It is never taller than the display: its content is sized to fit. */
export function Dialog({ titleId, children }: { titleId: string; children: ReactNode }) {
  return (
    <div className="p-scrim" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <FitBox hug min={0.5} className="p-dialog" innerClassName="p-dialog-inner">{children}</FitBox>
    </div>
  );
}
