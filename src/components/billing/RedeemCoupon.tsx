"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { redeemCoupon } from "@/app/actions/billing";
import { gaEvent } from "@/lib/gtag";

/**
 * A small "have a code?" redeemer. A `free` code comps the account immediately
 * (we refresh so the gate/labels update); a `trial_days` code extends the trial
 * that applies at checkout, so we tell them to continue to checkout.
 */
export function RedeemCoupon({ compact = false }: { compact?: boolean }) {
  const [code, setCode] = useState("");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const router = useRouter();

  function submit() {
    const c = code.trim();
    if (!c) return;
    setError(null);
    setSuccess(null);
    start(async () => {
      const res = await redeemCoupon(c);
      if ("error" in res) {
        setError(res.error);
        return;
      }
      gaEvent("redeem_coupon", { kind: res.kind });
      if (res.kind === "free") {
        const cap = res.maxKids
          ? ` Your plan is free for up to ${res.maxKids} ${res.maxKids === 1 ? "kid" : "kids"}.`
          : " Your plan is free.";
        setSuccess(`Code applied!${cap}`);
      } else {
        setSuccess(
          `Code applied! Your free trial is now ${res.trialDays} days — continue to checkout to start it.`,
        );
      }
      setCode("");
      router.refresh();
    });
  }

  return (
    <div className={compact ? "" : "panel"}>
      {!compact && <h2 className="mb-4">Have a code?</h2>}
      <div className="coupon-row">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Enter code"
          aria-label="Coupon code"
          autoCapitalize="off"
          autoComplete="off"
          spellCheck={false}
          className="p-input min-w-0 flex-1"
        />
        <button type="button" onClick={submit} disabled={pending || !code.trim()} className="p-button">
          {pending ? "…" : "Apply"}
        </button>
      </div>
      {error && <p role="alert" className="p-message p-message-error mt-3">{error}</p>}
      {success && <p role="status" className="p-message mt-3">{success}</p>}
    </div>
  );
}
