"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { prefersStill } from "@/lib/particles";
import { isAppRoute, studentTab } from "@/lib/student-routes";

const ORDER = ["home", "practice", "learn", "rewards"];
const FLOOD_MS = 400;
/** The old screen stays put until the color covers it, then the next one opens underneath. */
const LEAVE_MS = 340;
/** How long to wait for a screen before giving the old one back. */
const GIVE_UP_MS = 8000;

type Flood = { element: HTMLElement; picture: HTMLElement | null; filled: Promise<unknown>; timer: ReturnType<typeof setTimeout> };

/**
 * Pours a tile's color over the whole screen from the place it was tapped, while
 * its picture flies to the middle. The next screen then opens out of that color.
 * Mark the link with `data-flood`, and the picture with `data-flood-art`.
 */
function pour(link: HTMLElement, x: number, y: number): Flood {
  const source = link.closest<HTMLElement>("[data-flood-color]") ?? link;
  const element = document.createElement("div");
  element.className = "screen-flood";
  element.setAttribute("aria-hidden", "true");
  const pool = document.createElement("div");
  const reach = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 8;
  pool.className = "screen-flood-pool";
  pool.style.cssText = `left:${x - reach}px;top:${y - reach}px;width:${reach * 2}px;height:${reach * 2}px;background:${getComputedStyle(source).backgroundColor}`;
  element.append(pool);

  const art = source.querySelector<HTMLElement>("[data-flood-art]");
  const box = art?.getBoundingClientRect();
  let picture: HTMLElement | null = null;
  if (art && box?.width) {
    picture = art.cloneNode(true) as HTMLElement;
    picture.style.cssText = `position:fixed;inset:auto;margin:0;left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;animation:none;z-index:1`;
    element.append(picture);
    const size = Math.min(230, innerWidth * 0.5, innerHeight * 0.4) / Math.max(box.width, box.height);
    const moveX = innerWidth / 2 - box.left - box.width / 2;
    const moveY = innerHeight * 0.45 - box.top - box.height / 2;
    picture.animate(
      [
        { transform: "none" },
        { transform: `translate(${moveX * 0.45}px, ${moveY * 0.45 - 46}px) scale(${(1 + size) / 2 + 0.12}) rotate(-9deg)`, offset: 0.45 },
        { transform: `translate(${moveX}px, ${moveY}px) scale(${size})` },
      ],
      { duration: FLOOD_MS + 120, easing: "cubic-bezier(.3, .9, .3, 1)", fill: "forwards" },
    );
  }
  document.body.append(element);
  const filled = pool.animate([{ transform: "scale(0)" }, { transform: "scale(1)" }], { duration: FLOOD_MS, easing: "cubic-bezier(.45, .05, .35, 1)", fill: "forwards" }).finished.catch(() => {});
  return { element, picture, filled, timer: setTimeout(() => element.remove(), GIVE_UP_MS) };
}

/** Drains the color away once the new screen is behind it. */
async function drain({ element, picture, filled, timer }: Flood) {
  clearTimeout(timer);
  await filled;
  const { transform } = picture ? getComputedStyle(picture) : { transform: "none" };
  picture?.animate([{ transform, opacity: 1 }, { transform: `${transform} scale(1.25)`, opacity: 0 }], { duration: 240, easing: "ease-out", fill: "forwards" });
  await element.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: "ease-in", fill: "forwards" }).finished.catch(() => {});
  element.remove();
}

/**
 * Moves between screens the way an app does: tabs slide in from the side they
 * live on, leaving a full screen settles back, and tiles flood into the screen they open.
 */
export function ScreenMotion() {
  const path = usePathname() ?? "/";
  const router = useRouter();
  const previous = useRef<string | null>(null);
  const flood = useRef<Flood | null>(null);

  useEffect(() => {
    let leaving: ReturnType<typeof setTimeout>;
    const open = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>("a[data-flood]");
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || prefersStill()) return;
      const next = new URL(link.href);
      if (next.pathname === window.location.pathname) return;
      // Next's own link handler stands back once the click is handled here.
      event.preventDefault();
      if (flood.current?.element.isConnected) return;
      const box = link.getBoundingClientRect();
      // A keyboard "click" has no position, so it pours from the middle of the link.
      flood.current = pour(link, event.detail ? event.clientX : box.left + box.width / 2, event.detail ? event.clientY : box.top + box.height / 2);
      leaving = setTimeout(() => router.push(next.pathname + next.search), LEAVE_MS);
    };
    document.addEventListener("click", open, { capture: true });
    return () => {
      document.removeEventListener("click", open, { capture: true });
      clearTimeout(leaving);
      flood.current?.element.remove();
    };
  }, [router]);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = path;
    if (from === null || from === path) return;
    if (flood.current?.element.isConnected) {
      void drain(flood.current);
      flood.current = null;
      return;
    }
    if (!isAppRoute(path) || prefersStill()) return;
    const screen = document.getElementById("main-content");
    if (!screen?.animate) return;
    const a = ORDER.indexOf(studentTab(from));
    const b = ORDER.indexOf(studentTab(path));
    const back = b < a || (a === b && from.startsWith(`${path}/`));
    const settling = back && a === 1;
    screen.animate(
      settling
        ? [{ transform: "scale(1.09)", opacity: 0 }, { transform: "none", opacity: 1 }]
        : [{ transform: `translate3d(${back ? -90 : 90}px, 0, 0)`, opacity: 0 }, { opacity: 1, offset: 0.5 }, { transform: "none", opacity: 1 }],
      { duration: settling ? 380 : 460, easing: "cubic-bezier(.2, 1.15, .35, 1)" },
    );
  }, [path]);

  return null;
}
