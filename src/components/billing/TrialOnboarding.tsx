"use client";

import { useState, useTransition } from "react";
import { startCheckout } from "@/app/actions/billing";
import { Icon } from "@/components/ui/Icon";
import { RedeemCoupon } from "@/components/billing/RedeemCoupon";
import {
  priceForKids,
  formatCents,
  BASE_PRICE_CENTS,
  EXTRA_PRICE_CENTS,
  TRIAL_DAYS,
  MAX_KIDS,
} from "@/lib/billing";

/**
 * First-run onboarding gate. The parent picks HOW MANY kids (the seat count),
 * then we send them to Stripe Checkout to start the free trial with a card on
 * file. They create the actual kid logins afterwards, once the trial is active.
 */
export function TrialOnboarding() {
  const [kids, setKids] = useState(1);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const dec = () => setKids((k) => Math.max(1, k - 1));
  const inc = () => setKids((k) => Math.min(MAX_KIDS, k + 1));

  return (
    <section className="trial-card">
      <h2>Start your {TRIAL_DAYS}-day free trial</h2>
      <p className="panel-lede">
        How many kids are you signing up? You can always change this later.
      </p>

      <div className="seat-stepper">
        <button type="button" onClick={dec} disabled={kids <= 1} aria-label="Fewer kids">
          <Icon name="minus" size={28} />
        </button>
        <p aria-live="polite">
          <strong>{kids}</strong>
          {kids === 1 ? "kid" : "kids"}
        </p>
        <button type="button" onClick={inc} disabled={kids >= MAX_KIDS} aria-label="More kids">
          <Icon name="plus" size={28} />
        </button>
      </div>

      <p className="mt-6 text-lg">
        <strong className="text-2xl">{formatCents(priceForKids(kids))}</strong>/mo after trial
      </p>
      <p className="p-note !mt-1">
        {formatCents(BASE_PRICE_CENTS)} first kid + {formatCents(EXTRA_PRICE_CENTS)} each extra
      </p>

      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setError(null);
          start(async () => {
            const res = await startCheckout(kids);
            if (res?.error) setError(res.error);
          });
        }}
        className="p-button"
      >
        {pending ? "One sec…" : `Start ${TRIAL_DAYS}-day free trial`}
        <Icon name="right" />
      </button>
      {error && <p role="alert" className="p-message p-message-error mt-3">{error}</p>}
      <p className="p-note">Card required, no charge today, cancel anytime</p>

      {/* Coupon: a free code skips checkout entirely; an extended-trial code
          lengthens the trial you start above. */}
      <div className="mt-7 border-t border-slate-200 pt-6">
        <p className="p-label">Have a code?</p>
        <RedeemCoupon compact />
      </div>
    </section>
  );
}
