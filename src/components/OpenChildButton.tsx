"use client";

import { useState, useTransition } from "react";
import { switchToChild } from "@/app/actions/auth";

/**
 * Parent-side button: hand the device to a child by opening their account on
 * this device — no username/PIN needed. The server verifies the parent owns the
 * child and swaps the session, then redirects to the kid home.
 */
export function OpenChildButton({
  childId,
  name,
}: {
  childId: string;
  name: string;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="contents">
      <button
        disabled={pending}
        onClick={() => {
          setError(null);
          start(async () => {
            const res = await switchToChild(childId);
            if (res?.error) setError(res.error);
          });
        }}
        className="p-button p-button-sun"
      >
        {pending ? "Opening…" : `Let ${name} play`}
      </button>
      {error && <p role="alert" className="p-message p-message-error">{error}</p>}
    </div>
  );
}
