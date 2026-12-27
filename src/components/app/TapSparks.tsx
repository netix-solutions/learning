"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { prefersStill } from "@/lib/particles";
import { isAppRoute } from "@/lib/student-routes";

const TARGETS = "button, a[href], [role='button'], summary, label";
const COLORS = ["#ffcf33", "#ffffff", "#ff9cc2", "#5cd3ff", "#ffcf33", "#ffffff"];

/** A ring and a few sparks where a finger lands, so every tap feels answered. */
export function TapSparks() {
  const active = isAppRoute(usePathname());

  useEffect(() => {
    if (!active) return;
    const spark = (event: PointerEvent) => {
      const target = (event.target as Element | null)?.closest?.(TARGETS);
      if (event.button !== 0 || !target || target.matches(":disabled, [aria-disabled=true]") || prefersStill()) return;
      const spot = document.createElement("div");
      spot.className = "tap-sparks";
      spot.setAttribute("aria-hidden", "true");
      spot.style.left = `${event.clientX}px`;
      spot.style.top = `${event.clientY}px`;
      const turn = Math.random() * 60;
      spot.append(document.createElement("i"), ...COLORS.map((color, i) => {
        const dot = document.createElement("b");
        dot.style.cssText = `background:${color};--angle:${turn + i * 60}deg`;
        return dot;
      }));
      // An open dialog is in the top layer, so the sparks have to be inside it.
      (target.closest("dialog[open]") ?? document.body).append(spot);
      setTimeout(() => spot.remove(), 560);
    };
    window.addEventListener("pointerdown", spark, { capture: true, passive: true });
    return () => window.removeEventListener("pointerdown", spark, { capture: true });
  }, [active]);

  return null;
}
