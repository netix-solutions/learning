"use client";

import { useActionState } from "react";
import { signUpParent, type FormState } from "@/app/actions/auth";

const initial: FormState = { error: null };
const inputClass =
  "w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-lg outline-none focus:border-[var(--brand-blue)]";

export function ParentSignupForm() {
  const [state, action, pending] = useActionState(signUpParent, initial);

  return (
    <form action={action} className="auth-form auth-form-wide">
      <div>
        <label className="mb-1.5 block">Your name</label>
        <input
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Alex Parent"
          className={inputClass}
          required
        />
      </div>
      <div>
        <label className="mb-1.5 block">Email</label>
        <input
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className={inputClass}
          required
        />
      </div>
      <div>
        <label className="mb-1.5 block">Cell phone <span className="font-normal">(optional)</span></label>
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="(813) 555-1234"
          className={inputClass}
        />
        <p className="auth-hint mt-1 text-sm text-slate-600">
          Helps us find your account if you call.
        </p>
      </div>
      <div>
        <label className="mb-1.5 block">Password</label>
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          className={inputClass}
          required
        />
      </div>

      {state.error && (
        <p className="rounded-xl bg-red-50 px-4 py-2 font-semibold text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn-pop min-h-14 w-full px-6 text-lg text-white"
        style={{ background: "var(--brand-blue)" }}
      >
        {pending ? "Creating…" : "Create my family account"}
      </button>
    </form>
  );
}
