"use client";

import { useState } from "react";
import { createKidLoginToken } from "@/app/actions/auth";
import { Icon } from "@/components/ui/Icon";

/**
 * Parent-side: shows a QR code that signs one child in on another device, such
 * as an iPad. The code is a single-use link made on the server (see
 * createKidLoginToken), so the parent stays signed in on this device.
 */
export function KidQrButton({ childId, name }: { childId: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function makeCode() {
    setOpen(true);
    setDataUrl(null);
    setError(null);
    try {
      const res = await createKidLoginToken(childId);
      if ("error" in res) setError(res.error);
      else setDataUrl(res.dataUrl);
    } catch {
      setError("Please check your connection and try again.");
    }
  }

  const titleId = `kid-qr-${childId}`;

  return (
    <>
      <button onClick={makeCode} className="p-button p-button-soft">
        <Icon name="qr" />
        Play on another device
      </button>

      {open && (
        <div className="p-scrim" role="dialog" aria-modal="true" aria-labelledby={titleId}>
          <div className="p-dialog animate-pop">
            <button onClick={() => setOpen(false)} aria-label="Close" className="p-dialog-close">
              <Icon name="close" />
            </button>
            {error ? (
              <>
                <h2 id={titleId}>That didn&apos;t work</h2>
                <p role="alert">{error}</p>
                <button onClick={makeCode} className="p-button mt-5">Try again</button>
              </>
            ) : !dataUrl ? (
              <h2 id={titleId} role="status">Making {name}&apos;s code…</h2>
            ) : (
              <>
                <h2 id={titleId}>Scan to play as {name}</h2>
                <p>Point the camera on {name}&apos;s iPad, tablet or phone at this code, then tap the link.</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={dataUrl} alt={`QR code that signs ${name} in`} width={280} height={280} className="mx-auto mt-4" />
                <p className="p-note">
                  SunSharp already on their home screen? Open it there, go to Kids log in, and tap
                  &ldquo;Scan a grown-up&apos;s code&rdquo;.
                </p>
                <p className="p-note">Each code works once. You stay signed in here.</p>
                <button onClick={() => setOpen(false)} className="p-button mt-5">Done</button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
