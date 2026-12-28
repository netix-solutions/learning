"use client";

import { useActionState, useEffect, useState } from "react";
import { adminCreateCoupon, type CouponFormState } from "@/app/actions/admin";

const initial: CouponFormState = { error: null };
const inputClass =
  "w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 outline-none focus:border-[var(--brand-blue)]";

/** Make a code to hand out. Everything but the button is optional. */
export function AdminCouponForm() {
  const [state, action, pending] = useActionState(adminCreateCoupon, initial);
  useEffect(() => {
    if (state.code) window.location.assign(`/admin/coupons?made=${state.code}`);
  }, [state.code]);
  const [kind, setKind] = useState<"free" | "trial_days">("free");

  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <Field label="Code (blank = we make one up)">
        <input name="code" placeholder="e.g. grandma" autoCapitalize="none" autoComplete="off" className={inputClass} />
      </Field>
      <Field label="Note to yourself">
        <input name="description" placeholder="Who it's for" className={inputClass} />
      </Field>
      <Field label="What it gives">
        <select name="kind" value={kind} onChange={(e) => setKind(e.target.value as "free" | "trial_days")} className={inputClass}>
          <option value="free">Free, until you expire the code</option>
          <option value="trial_days">A longer free trial (needs a card)</option>
        </select>
      </Field>
      {kind === "free" ? (
        <Field label="Most kids per family (blank = any)">
          <input name="max_kids" type="number" min={1} className={inputClass} />
        </Field>
      ) : (
        <Field label="Days in the trial">
          <input name="trial_days" type="number" min={8} max={730} placeholder="30" className={inputClass} required />
        </Field>
      )}
      <Field label="How many families can use it (blank = any)">
        <input name="max_redemptions" type="number" min={1} className={inputClass} />
      </Field>

      <div className="sm:col-span-2">
        {state.error && <p role="alert" className="mb-2 text-sm font-semibold text-red-600">{state.error}</p>}
        <button type="submit" disabled={pending} className="btn-pop bg-[var(--brand-blue)] px-5 py-2.5 font-bold text-white disabled:opacity-50">
          {pending ? "Making it…" : "Make code"}
        </button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-slate-600">{label}</span>
      {children}
    </label>
  );
}
