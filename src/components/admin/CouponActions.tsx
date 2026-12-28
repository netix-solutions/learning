"use client";

import { useState, useTransition } from "react";
import { adminSetCouponActive } from "@/app/actions/admin";

/** Copy a code's sign-up link, and expire it or turn it back on. */
export function CouponActions({ code, active, free, families }: { code: string; active: boolean; free: boolean; families: number }) {
  const [pending, start] = useTransition();
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const set = (on: boolean) =>
    start(async () => {
      const res = await adminSetCouponActive(code, on);
      if (!res.error) return window.location.reload(); // refreshing in place can hang
      setNote(res.error);
      setAsking(false);
    });
  const copy = async () => {
    const link = `${window.location.origin}/signup?code=${encodeURIComponent(code)}`;
    try {
      await navigator.clipboard.writeText(link);
      setNote("Link copied");
    } catch {
      setNote(link);
    }
  };
  const button = "rounded-lg px-3 py-2 text-sm font-bold disabled:opacity-50";

  if (asking)
    return (
      <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
        <span className="font-semibold text-slate-700">
          {free && families > 0
            ? `${families} ${families === 1 ? "family stops" : "families stop"} being free. Their progress is kept.`
            : "Nobody new can use it."}
        </span>
        <button disabled={pending} onClick={() => set(false)} className={`${button} bg-red-600 text-white`}>{pending ? "…" : "Expire it"}</button>
        <button disabled={pending} onClick={() => setAsking(false)} className={`${button} bg-slate-100 text-slate-700`}>Keep it</button>
      </div>
    );
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {note && <span role="status" className="break-all text-sm font-semibold text-slate-600">{note}</span>}
      {active && <button onClick={copy} className={`${button} bg-[var(--brand-blue)] text-white`}>Copy link</button>}
      <button disabled={pending} onClick={() => (active ? setAsking(true) : set(true))} className={`${button} bg-slate-100 text-slate-700`}>
        {pending ? "…" : active ? "Expire" : "Turn back on"}
      </button>
    </div>
  );
}
