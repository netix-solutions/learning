"use client";

import { Icon } from "@/components/ui/Icon";
import { MAX_KIDS } from "@/lib/billing";

/** Pick how many kids, 1 to the most an account can have. */
export function KidStepper({ kids, onChange }: { kids: number; onChange: (kids: number) => void }) {
  return (
    <div className="seat-stepper" role="group" aria-label="How many kids">
      <button type="button" onClick={() => onChange(kids - 1)} disabled={kids <= 1} aria-label="Fewer kids">
        <Icon name="minus" size={28} />
      </button>
      <p aria-live="polite">
        <strong>{kids}</strong>
        {kids === 1 ? "kid" : "kids"}
      </p>
      <button type="button" onClick={() => onChange(kids + 1)} disabled={kids >= MAX_KIDS} aria-label="More kids">
        <Icon name="plus" size={28} />
      </button>
    </div>
  );
}
