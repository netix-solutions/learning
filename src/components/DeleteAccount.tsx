"use client";

import { useActionState, useState } from "react";
import { deleteMyAccount } from "@/app/actions/account";
import type { FormState } from "@/app/actions/auth";

const initial: FormState = { error: null };

/** Lets a parent close the family account for good. Apple requires this inside the app. */
export function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(deleteMyAccount, initial);

  return (
    <section className="panel">
      <h2>Delete account</h2>
      <p className="panel-lede">
        This permanently deletes your account, your children&apos;s logins, and all of their progress and rewards. Any paid plan stops right away. It can&apos;t be undone.
      </p>
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="p-link mt-3">Delete my family&apos;s account</button>
      ) : (
        <form action={action} className="mt-5">
          <label htmlFor="delete-password" className="p-label">Enter your password to confirm</label>
          <input id="delete-password" name="password" type="password" autoComplete="current-password" className="p-input" required />
          {state.error && <p role="alert" className="p-message p-message-error mt-3">{state.error}</p>}
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => setOpen(false)} disabled={pending} className="p-button p-button-soft">Keep my account</button>
            <button type="submit" disabled={pending} className="p-button p-button-danger">{pending ? "Deleting…" : "Delete everything"}</button>
          </div>
        </form>
      )}
    </section>
  );
}
