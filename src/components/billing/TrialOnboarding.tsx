"use client";

import { useState, useTransition } from "react";
import { startCheckout } from "@/app/actions/billing";
import { Icon } from "@/components/ui/Icon";
import { KidStepper } from "@/components/billing/KidStepper";
import { RedeemCoupon } from "@/components/billing/RedeemCoupon";
import { priceForKids, formatCents, BASE_PRICE_CENTS, EXTRA_PRICE_CENTS, TRIAL_DAYS } from "@/lib/billing";
import { gaEvent } from "@/lib/gtag";

/**
 * For an account with no plan yet: someone who left Stripe's page without
 * finishing, made their account in the app, or whose free code ended. They pick
 * how many kids, then enter a card at Stripe to start the free trial.
 */
export function TrialOnboarding({ kidsOnAccount = 0 }: { kidsOnAccount?: number }) {
  const [kids, setKids] = useState(Math.max(1, kidsOnAccount));
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <section className="trial-card">
      <h2>Start your {TRIAL_DAYS}-day free trial</h2>
      <p className="panel-lede">How many kids will use SunSharp?</p>
      <KidStepper kids={kids} onChange={setKids} />

      <p className="mt-6 text-lg">
        Free for {TRIAL_DAYS} days, then <strong className="text-2xl">{formatCents(priceForKids(kids))}</strong> a year
      </p>
      <p className="p-note !mt-1">
        {formatCents(BASE_PRICE_CENTS)} for one child, plus {formatCents(EXTRA_PRICE_CENTS)} for each extra child
      </p>

      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setError(null);
          gaEvent("begin_checkout");
          start(async () => {
            const res = await startCheckout(kids);
            if (res?.error) setError(res.error);
          });
        }}
        className="p-button"
      >
        {pending ? "One sec…" : "Start free trial"}
        <Icon name="right" />
      </button>
      {error && <p role="alert" className="p-message p-message-error mt-3">{error}</p>}
      <p className="p-note">
        You&apos;ll need a card, but it isn&apos;t charged until the trial ends. Renews every year until you
        cancel. Cancel anytime in Plan &amp; billing.
      </p>

      <div className="mt-7 border-t border-slate-200 pt-6">
        <p className="p-label">Have a code?</p>
        <RedeemCoupon compact />
      </div>
    </section>
  );
}
