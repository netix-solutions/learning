"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { callNative, isNativeApp } from "@/lib/native-app";

/** Too big to do in your head at eight, easy enough at thirty. */
function newQuestion() {
  const a = 13 + Math.floor(Math.random() * 7);
  const b = 6 + Math.floor(Math.random() * 4);
  return { a, b };
}

/**
 * Runs only inside the iPhone and iPad app. Takes away the launch picture once
 * the page is ready, and asks for a grown-up before anything that leaves the
 * app (websites, phone calls, email) or opens a new account. Apple requires
 * that check in apps made for kids.
 */
export function NativeApp() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [question, setQuestion] = useState({ a: 13, b: 6 });
  const [answer, setAnswer] = useState("");
  const [wrong, setWrong] = useState(false);

  const ask = useCallback(() => {
    setQuestion(newQuestion());
    setAnswer("");
  }, []);

  useEffect(() => {
    if (!isNativeApp()) return;
    callNative("SplashScreen", "hide").catch(() => {});
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link) return;
      const url = new URL(link.href, location.href);
      const leaves = url.origin !== location.origin;
      const newAccount = url.pathname === "/signup" && location.pathname !== "/signup";
      if (!leaves && !newAccount) return;
      // The offline practice pages are part of the app.
      if (url.protocol === "capacitor:") return;
      event.preventDefault();
      event.stopPropagation();
      setTarget(leaves ? url.href : url.pathname);
      setWrong(false);
      ask();
      dialog.current?.showModal();
      // Not the answer box: on an iPhone that opens the keyboard over the buttons.
      title.current?.focus();
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [ask]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (Number(answer) !== question.a * question.b) {
      setWrong(true);
      ask();
      return;
    }
    dialog.current?.close();
    if (!target) return;
    if (target.startsWith("/")) router.push(target);
    // The app hands every outside address to Safari, Phone or Mail.
    else window.location.assign(target);
  }

  return (
    <dialog ref={dialog} aria-labelledby="gate-title" className="app-dialog gate-dialog">
      <div className="app-dialog-card text-center">
        <h2 id="gate-title" ref={title} tabIndex={-1} className="headline text-3xl outline-none">Grown-ups only</h2>
        <p className="mt-2 text-base">Answer this to keep going.</p>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <label htmlFor="gate-answer" className="block text-2xl font-bold">{question.a} × {question.b} = ?</label>
          <input id="gate-answer" className="p-input text-center" inputMode="numeric" autoComplete="off" value={answer} onChange={(e) => setAnswer(e.target.value)} required />
          {wrong && <p role="alert" className="p-message p-message-error">That&apos;s not it. Here&apos;s a new one.</p>}
          <div className="flex gap-3">
            <button type="button" onClick={() => dialog.current?.close()} className="p-button p-button-soft flex-1">Go back</button>
            <button type="submit" className="p-button flex-1">Continue</button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
