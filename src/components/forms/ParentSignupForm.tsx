"use client";

import { useActionState, useState } from "react";
import { signUpParent, type FormState } from "@/app/actions/auth";
import { KidStepper } from "@/components/billing/KidStepper";
import { formatCents, priceForKids, TRIAL_DAYS } from "@/lib/billing";

const initial: FormState = { error: null };
const inputClass =
  "w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-lg outline-none focus:border-[var(--brand-blue)]";

/**
 * Create a family account. With `plan`, the same form picks how many kids and
 * takes a code, and the button leads to Stripe's card page (or straight in, with
 * a free code). Without it, the account is simply free.
 */
export function ParentSignupForm({ plan }: { plan?: { kids: number; code: string } }) {
  const [state, action, pending] = useActionState(signUpParent, initial);
  const [kids, setKids] = useState(plan?.kids ?? 1);
  const [code, setCode] = useState(plan?.code ?? "");
  const [codeOpen, setCodeOpen] = useState(!!plan?.code);
  // React empties a form after its action runs; keep what was typed when it failed.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  return (
    <form action={action} className="auth-form auth-form-wide">
      <div>
        <label htmlFor="signup-name" className="mb-1.5 block">Your name</label>
        <input id="signup-name" name="name" type="text" autoComplete="name" placeholder="Alex Parent" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label htmlFor="signup-email" className="mb-1.5 block">Email</label>
        <input id="signup-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div>
        <label htmlFor="signup-password" className="mb-1.5 block">Password</label>
        <input id="signup-password" name="password" type="password" autoComplete="new-password" minLength={8} placeholder="At least 8 characters" className={inputClass} required />
      </div>
      <div>
        <label htmlFor="signup-phone" className="mb-1.5 block">Cell phone <span className="font-normal">(optional)</span></label>
        <input id="signup-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="(813) 555-1234" className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} />
        <p className="auth-hint mt-1 text-sm text-slate-600">Helps us find your account if you call.</p>
      </div>

      {plan && (
        <section className="signup-plan">
          <KidStepper kids={kids} onChange={setKids} />
          <input type="hidden" name="kids" value={kids} />
          <p>
            Free for {TRIAL_DAYS} days,
            <br />
            then <strong>{formatCents(priceForKids(kids))}</strong> a year
          </p>
          {!codeOpen && (
            <button type="button" className="signup-code-open" onClick={() => setCodeOpen(true)}>
              I have a code
            </button>
          )}
        </section>
      )}
      {plan && codeOpen && (
        <div>
          <label htmlFor="signup-code" className="mb-1.5 block">Code</label>
          <input id="signup-code" name="code" type="text" autoCapitalize="none" autoComplete="off" spellCheck={false} className={inputClass} value={code} onChange={(e) => setCode(e.target.value)} />
        </div>
      )}

      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-2 font-semibold text-red-600">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn-pop min-h-14 w-full px-6 text-lg text-white"
        style={{ background: "var(--brand-blue)" }}
      >
        {pending ? "One sec…" : !plan ? "Create my family account" : code.trim() ? "Create my account" : "Start my free trial"}
      </button>
      {plan && (
        <p className="signup-terms">
          {code.trim()
            ? "A free code needs no card."
            : `Next, add a card. It isn't charged until the ${TRIAL_DAYS} days are up. Renews every year until you cancel, anytime in Plan & billing.`}
        </p>
      )}
    </form>
  );
}
