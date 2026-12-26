"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { openKidWithCode } from "@/app/actions/auth";
import { AuthLayout } from "@/components/AuthLayout";
import { readKidCode } from "@/lib/kid-code";

export function OpenWithCode() {
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    // The code works once, so never send it twice.
    if (started.current) return;
    started.current = true;

    const token = readKidCode(window.location.href);
    window.history.replaceState(window.history.state, "", window.location.pathname);

    async function open() {
      const res = await openKidWithCode(token ?? "");
      if (res?.error) setError(res.error);
    }
    open().catch(() => setError("Check your internet, then scan a new code."));
  }, []);

  return (
    <AuthLayout
      tone="kid"
      title={error ? "Let’s try that again." : "Here we go!"}
      intro="Practice a little, collect your favorites, and make something wonderful."
      formTitle={error ? "That code didn’t work" : "Opening your account…"}
    >
      {error && (
        <>
          <p role="alert">{error}</p>
          <Link href="/kids" className="p-button">Go to kids log in</Link>
        </>
      )}
    </AuthLayout>
  );
}
