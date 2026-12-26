"use client";

import { useState, useTransition } from "react";
import { startCheckout, openBillingPortal } from "@/app/actions/billing";
import { gaEvent } from "@/lib/gtag";

/** Subscribe / Manage buttons that drive the Stripe Checkout & Portal flows. */
export function BillingButtons({
  mode,
  label,
}: {
  mode: "subscribe" | "manage";
  label?: string;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = mode === "subscribe" ? startCheckout : openBillingPortal;

  return (
    <div>
      <button
        disabled={pending}
        onClick={() => {
          setError(null);
          if (mode === "subscribe") gaEvent("begin_checkout");
          start(async () => {
            const res = await run();
            if (res?.error) setError(res.error);
          });
        }}
        className="p-button"
      >
        {pending
          ? "One sec…"
          : label
            ? label
            : mode === "subscribe"
              ? "Start subscription"
              : "Manage plan"}
      </button>
      {error && <p role="alert" className="p-message p-message-error mt-3">{error}</p>}
    </div>
  );
}
