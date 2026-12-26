"use client";

import { signOut } from "@/app/actions/auth";

export function SignOutButton({ className = "" }: { className?: string }) {
  return (
    <form action={signOut}>
      <button
        type="submit"
        className={`btn-pop bg-slate-100 px-4 py-2 text-[15px] text-slate-700 ${className}`}
      >
        Sign out
      </button>
    </form>
  );
}
