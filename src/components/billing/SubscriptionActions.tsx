"use client";

import { useState, useTransition } from "react";
import {
  openBillingPortal,
  cancelSubscription,
  resumeSubscription,
} from "@/app/actions/billing";

/**
 * The self-service controls on a parent's billing page: update the saved card
 * (via Stripe's hosted portal — card entry must stay on Stripe), and cancel or
 * resume the plan in place. `cancelScheduled` reflects whether the plan is
 * already set to end at the period close.
 */
export function SubscriptionActions({
  cancelScheduled,
  periodEndLabel,
}: {
  cancelScheduled: boolean;
  periodEndLabel: string | null;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function runPortal() {
    setError(null);
    start(async () => {
      const res = await openBillingPortal();
      if (res?.error) setError(res.error);
    });
  }

  function runCancel() {
    const msg = periodEndLabel
      ? `Cancel your subscription? You'll keep full access until ${periodEndLabel}, then it won't renew.`
      : "Cancel your subscription? You'll keep access until the end of the current period, then it won't renew.";
    if (!confirm(msg)) return;
    setError(null);
    start(async () => {
      const res = await cancelSubscription();
      if (res?.error) setError(res.error);
      else window.location.reload(); // refreshing in place can hang
    });
  }

  function runResume() {
    setError(null);
    start(async () => {
      const res = await resumeSubscription();
      if (res?.error) setError(res.error);
      else window.location.reload(); // refreshing in place can hang
    });
  }

  return (
    <div>
      <button disabled={pending} onClick={runPortal} className="p-button">
        {pending ? "One sec…" : "Update payment method"}
      </button>
      <button disabled={pending} onClick={cancelScheduled ? runResume : runCancel} className="p-link mt-2">
        {pending ? "One sec…" : cancelScheduled ? "Resume subscription" : "Cancel subscription"}
      </button>
      {error && <p role="alert" className="p-message p-message-error mt-3">{error}</p>}
    </div>
  );
}
