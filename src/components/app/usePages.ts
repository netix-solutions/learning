"use client";

import { useEffect, useState, type RefObject } from "react";

/** Tracks which page of a sideways-swiping strip is showing, and moves between them. */
export function usePages(strip: RefObject<HTMLDivElement | null>, count: number, gap: number) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const element = strip.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const step = element.clientWidth + gap;
        if (step > gap) setIndex(Math.max(0, Math.min(count - 1, Math.round(element.scrollLeft / step))));
      });
    };
    update();
    element.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("scroll", update);
    };
  }, [strip, count, gap]);

  const go = (page: number, smooth = true) => {
    const element = strip.current;
    if (!element) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left: page * (element.clientWidth + gap), behavior: smooth && !still ? "smooth" : "instant" });
  };

  return { index: Math.min(index, Math.max(0, count - 1)), go };
}
