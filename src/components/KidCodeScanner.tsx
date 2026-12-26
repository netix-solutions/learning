"use client";

import { useEffect, useRef, useState } from "react";
import { KID_CODE_PATH, readKidCode } from "@/lib/kid-code";
import { Icon } from "@/components/ui/Icon";

/**
 * Kid-side: reads a parent's QR code with this device's camera. An iPad's own
 * Camera app opens links in Safari, which doesn't share its sign-in with the
 * home-screen app, so the app needs a scanner of its own.
 */
export function KidCodeScanner() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="kid-scan-button">
        <Icon name="qr" size={26} />
        Scan a grown-up&apos;s code
      </button>
      {open && <ScannerDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function ScannerDialog({ onClose }: { onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<"looking" | "other-code" | "found" | "no-camera">("looking");

  useEffect(() => {
    let stopped = false;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function start() {
      const [{ default: jsQR }, camera] = await Promise.all([
        import("jsqr"),
        navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }).then((s) => {
          stream = s;
          // Closed while the permission question was still on screen.
          if (stopped) s.getTracks().forEach((t) => t.stop());
          return s;
        }),
      ]);
      const video = videoRef.current;
      if (stopped || !video) return;
      video.srcObject = camera;
      await video.play();

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("no canvas");

      const look = () => {
        if (stopped) return;
        if (video.videoWidth) {
          const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
          canvas.width = Math.round(video.videoWidth * scale);
          canvas.height = Math.round(video.videoHeight * scale);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const text = jsQR(image.data, image.width, image.height, { inversionAttempts: "dontInvert" })?.data;
          const token = text ? readKidCode(text) : null;
          if (token) {
            setStatus("found");
            // Only the token is taken from the code: never follow a scanned address.
            window.location.assign(`${KID_CODE_PATH}#${token}`);
            return;
          }
          if (text) setStatus("other-code");
        }
        timer = setTimeout(look, 150);
      };
      look();
    }

    start().catch(() => {
      if (!stopped) setStatus("no-camera");
    });

    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className="p-scrim" role="dialog" aria-modal="true" aria-labelledby="kid-scan-title">
      <div className="p-dialog animate-pop">
        <button type="button" onClick={onClose} aria-label="Close" className="p-dialog-close">
          <Icon name="close" />
        </button>
        {status === "no-camera" ? (
          <>
            <h2 id="kid-scan-title">We can&apos;t see the camera</h2>
            <p role="alert">Ask a grown-up to allow the camera for SunSharp, or log in with your username and PIN.</p>
            <button type="button" onClick={onClose} className="p-button mt-5">OK</button>
          </>
        ) : (
          <>
            <h2 id="kid-scan-title">Point at the code</h2>
            <p role="status">
              {status === "found"
                ? "Got it! Opening your account…"
                : status === "other-code"
                  ? "That’s a different code. Ask your grown-up to tap “Play on another device”."
                  : "Hold this up to the code on your grown-up’s screen."}
            </p>
            <video ref={videoRef} className="kid-scan-video" playsInline muted />
          </>
        )}
      </div>
    </div>
  );
}
