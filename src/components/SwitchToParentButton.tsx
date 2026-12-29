"use client";

import { useActionState, useRef } from "react";
import { Icon } from "@/components/ui/Icon";
import { switchToParent, type FormState } from "@/app/actions/auth";

const initial: FormState = { error: null };

/** The parent's password, which takes this device back to their account. */
export function GrownUpForm({ onCancel, cancel = "Cancel" }: { onCancel: () => void; cancel?: string }) {
  const [state, action, pending] = useActionState(switchToParent, initial);
  return (
    <form action={action} className="mt-4 space-y-3">
      <input
        autoFocus
        name="password"
        type="password"
        autoComplete="current-password"
        aria-label="Parent password"
        placeholder="Parent password"
        className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-lg outline-none focus:border-[var(--brand-blue)]"
        required
      />
      {state.error && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-800">{state.error}</p>}
      <div className="flex gap-3">
        <button type="button" onClick={onCancel} className="btn-pop flex-1 bg-slate-100 px-4 py-3 text-slate-700">{cancel}</button>
        <button type="submit" disabled={pending} className="btn-pop flex-1 px-4 py-3 text-white" style={{ background: "var(--brand-blue)" }}>{pending ? "Checking…" : "Switch"}</button>
      </div>
    </form>
  );
}

/**
 * Kid-side control to hand the device back to a grown-up. Shown discreetly so
 * kids don't wander into it; tapping reveals a small password prompt. The parent
 * types their own password and the server swaps back to the parent account.
 */
export function SwitchToParentButton() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="btn-pop grown-up-button">
        <Icon name="user" size={20} />
        <span className="whitespace-nowrap">Grown-up</span>
      </button>
      {/* Tapping the dimmed area outside the prompt closes it. */}
      <dialog ref={dialog} aria-labelledby="grown-up-title" className="app-dialog" onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="app-dialog-card text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-sky-100 text-slate-800"><Icon name="lock" size={28} /></div>
          <h2 id="grown-up-title" className="headline mt-3 text-3xl text-slate-800">Grown-ups only</h2>
          <p className="mt-2 text-base text-slate-600">Enter your parent password to switch to your account.</p>
          <GrownUpForm onCancel={() => dialog.current?.close()} />
        </div>
      </dialog>
    </>
  );
}
