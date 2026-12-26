"use client";

import { useState } from "react";
import { createKidLoginToken } from "@/app/actions/auth";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/Avatar";

type Kid = { id: string; display_name: string; avatar: string };

/**
 * Parent-side, desktop-only: a "Play on a phone" button that shows a QR code
 * which logs one of the parent's kids into the app on a phone. One kid → QR
 * straight away; multiple kids → pick first. The QR encodes a single-use login
 * link minted server-side (see createKidLoginToken); scanning it opens the
 * child's account on the phone without touching the parent's session here.
 */
export function KidPhoneHandoff({ kids }: { kids: Kid[] }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qr, setQr] = useState<{ dataUrl: string; name: string } | null>(null);

  if (kids.length === 0) return null;

  function reset() {
    setQr(null);
    setError(null);
    setLoading(false);
  }

  async function generate(id: string) {
    setLoading(true);
    setError(null);
    setQr(null);
    const res = await createKidLoginToken(id);
    setLoading(false);
    if ("error" in res) setError(res.error);
    else setQr(res);
  }

  function openModal() {
    reset();
    setOpen(true);
    if (kids.length === 1) generate(kids[0].id);
  }

  function close() {
    setOpen(false);
    reset();
  }

  return (
    <>
      <button onClick={openModal} className="btn-pop handoff-button bg-[#e9ecfa] px-4 text-[15px]">
        <Icon name="phone" size={20} />
        Play on a phone
      </button>

      {open && (
        <div className="p-scrim" role="dialog" aria-modal="true" aria-labelledby="handoff-title">
          <div className="p-dialog animate-pop">
            <button onClick={close} aria-label="Close" className="p-dialog-close">
              <Icon name="close" />
            </button>

            {/* Pick a kid (only when there's more than one and nothing chosen yet) */}
            {!qr && !loading && !error && kids.length > 1 && (
              <>
                <h2 id="handoff-title">Play on a phone</h2>
                <p>Who&apos;s going to play?</p>
                <div className="mt-5 grid gap-2">
                  {kids.map((k) => (
                    <button key={k.id} onClick={() => generate(k.id)} className="kid-choice">
                      <span>
                        <Avatar id={k.avatar} className="h-full w-full" />
                      </span>
                      <span>{k.display_name}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {loading && <h2 id="handoff-title" role="status">Making a magic code…</h2>}

            {error && (
              <>
                <h2 id="handoff-title">That didn&apos;t work</h2>
                <p role="alert">{error}</p>
                <button
                  onClick={() => (kids.length === 1 ? generate(kids[0].id) : reset())}
                  className="p-button mt-5"
                >
                  Try again
                </button>
              </>
            )}

            {qr && (
              <>
                <h2 id="handoff-title">Scan to play as {qr.name}</h2>
                <p>
                  Open the camera on {qr.name}&apos;s phone and point it at this code.
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qr.dataUrl}
                  alt={`QR code to log in ${qr.name}`}
                  width={256}
                  height={256}
                  className="mx-auto mt-5"
                />
                <p className="p-note">
                  This code works once, for a little while. Then just make a new one.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button onClick={close} className="p-button">
                    Done
                  </button>
                  {kids.length > 1 && (
                    <button onClick={reset} className="p-button p-button-soft">
                      <Icon name="left" />
                      Another kid
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
