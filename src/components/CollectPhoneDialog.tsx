"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { saveParentPhone, type PhoneState } from "@/app/actions/auth";

const initial: PhoneState = { error: null, saved: false };

/**
 * One-time prompt shown to a signed-in parent who has no cell number on file
 * (i.e. signed up before we asked). Saves to their auth metadata so support can
 * find them by the number they call from. Dismissible ("Not now") — it simply
 * reappears next visit until a number is provided.
 */
export function CollectPhoneDialog() {
  const router = useRouter();
  const [state, action, pending] = useActionState(saveParentPhone, initial);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (state.saved) {
      setOpen(false);
      router.refresh();
    }
  }, [state.saved, router]);

  if (!open) return null;

  return (
    <div className="p-scrim" role="dialog" aria-modal="true" aria-labelledby="phone-title">
      <div className="p-dialog animate-pop">
        <h2 id="phone-title">Add your cell number</h2>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="p-dialog-close">
          <Icon name="close" />
        </button>
        <p>
          So we can reach you about your account, and help you fast if you ever
          call support.
        </p>

        <form action={action} className="mt-6 grid gap-3">
          <input
            name="phone"
            type="tel"
            aria-label="Cell number"
            autoComplete="tel"
            inputMode="tel"
            placeholder="(813) 555-1234"
            required
            className="p-input"
          />
          {state.error && <p role="alert" className="p-message p-message-error">{state.error}</p>}
          <button type="submit" disabled={pending} className="p-button">
            {pending ? "Saving…" : "Save number"}
          </button>
          <button type="button" onClick={() => setOpen(false)} className="p-link justify-center">
            Not now
          </button>
        </form>
      </div>
    </div>
  );
}
