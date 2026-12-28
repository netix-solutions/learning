"use client";

import { journeyKnown } from "@/lib/park/cues";
import { useEffect, useRef } from "react";

/**
 * The living 3D park behind practice. The 3D code is only fetched here, after the
 * screen is up, so questions never wait for it. Until it arrives, or on a device
 * that can't draw it, the screen keeps its plain subject color.
 */
export function ParkBackdrop() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let left = false;
    let close: (() => void) | undefined;
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    Promise.all([import("@/lib/park/run"), journeyKnown()]).then(([{ openPark }]) => { if (!left && host.current) close = openPark(host.current).close; }).catch(() => {});
    return () => { left = true; close?.(); };
  }, []);
  return <div ref={host} aria-hidden="true" className="park" />;
}
