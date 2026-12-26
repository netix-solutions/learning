"use client";

import { useActionState } from "react";
import { signInChild, type FormState } from "@/app/actions/auth";

const initial: FormState = { error: null };

export function KidLoginForm() {
  const [state, action, pending] = useActionState(signInChild, initial);

  return (
    <form action={action} className="auth-form">
      <div>
        <label htmlFor="kid-username" className="mb-1.5 block">
          Your username
        </label>
        <input
          id="kid-username"
          name="username"
          type="text"
          autoCapitalize="none"
          autoComplete="username"
          placeholder="sunnyfox"
          className="w-full rounded-2xl border-2 border-slate-200 bg-white px-5 py-3 text-2xl outline-none focus:border-[var(--brand-blue)]"
          required
        />
      </div>
      <div>
        <label htmlFor="kid-pin" className="mb-1.5 block">
          Secret PIN
        </label>
        <input
          id="kid-pin"
          name="pin"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          placeholder="••••"
          className="w-full rounded-2xl border-2 border-slate-200 bg-white px-5 py-3 text-3xl tracking-[0.5em] outline-none focus:border-[var(--brand-blue)]"
          required
        />
      </div>

      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-2 text-center font-semibold text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn-pop min-h-16 w-full px-6 text-2xl text-white"
        style={{ background: "var(--action)" }}
      >
        {pending ? "Let’s go…" : "Let’s go!"}
      </button>
    </form>
  );
}
