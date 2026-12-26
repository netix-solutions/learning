"use client";

import { useEffect, useRef } from "react";

/** Rolls a number up to its value. Screen readers and reduced motion get the final number. */
export function CountUp({ value, duration = 900 }: { value: number; duration?: number }) {
  const shown = useRef<HTMLSpanElement>(null);
  const from = useRef(0);

  useEffect(() => {
    const element = shown.current;
    const start = from.current;
    from.current = value;
    if (!element || start === value || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const began = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - began) / duration);
      element.textContent = String(Math.round(start + (value - start) * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      element.textContent = String(value);
    };
  }, [value, duration]);

  return <><span ref={shown} aria-hidden="true" className="tabular-nums">{value}</span><span className="sr-only">{value}</span></>;
}
