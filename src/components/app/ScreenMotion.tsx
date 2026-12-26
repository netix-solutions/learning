"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { isAppRoute, studentTab } from "@/lib/student-routes";

const ORDER = ["home", "practice", "learn", "rewards"];

/**
 * Slides each new screen in from the side it lives on, so moving between tabs
 * feels like moving through one app instead of loading web pages.
 */
export function ScreenMotion() {
  const path = usePathname() ?? "/";
  const previous = useRef<string | null>(null);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = path;
    if (from === null || from === path || !isAppRoute(path)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const screen = document.getElementById("main-content");
    if (!screen?.animate) return;
    const a = ORDER.indexOf(studentTab(from));
    const b = ORDER.indexOf(studentTab(path));
    const back = b < a || (a === b && from.startsWith(`${path}/`));
    screen.animate(
      [{ transform: `translate3d(${back ? -36 : 36}px, 0, 0)`, opacity: 0 }, { transform: "none", opacity: 1 }],
      { duration: 340, easing: "cubic-bezier(.22, 1, .36, 1)" },
    );
  }, [path]);

  return null;
}
