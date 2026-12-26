"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { PageControls } from "./PageControls";
import { usePages } from "./usePages";

const GAP = 24;

/**
 * Lays long content out the way an e-book does: it flows into screen-sized
 * columns, and you swipe from page to page instead of scrolling down. On wide
 * screens two columns sit side by side.
 */
export function PagedFlow({ children, label, className = "", columns = 2 }: { children: ReactNode; label: string; className?: string; columns?: 1 | 2 }) {
  const strip = useRef<HTMLDivElement>(null);
  const flow = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(1);
  const { index, go } = usePages(strip, pages, GAP);

  useLayoutEffect(() => {
    const element = flow.current;
    const box = strip.current;
    if (!element || !box) return;
    let frame = 0;
    const measure = () => {
      if (box.clientWidth) setPages(Math.max(1, Math.ceil((element.scrollWidth + GAP - 4) / (box.clientWidth + GAP))));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    const sizes = new ResizeObserver(schedule);
    sizes.observe(box);
    const content = new MutationObserver(schedule);
    content.observe(element, { childList: true, subtree: true, characterData: true });
    // Opening a "more" section changes the length without changing the box.
    element.addEventListener("toggle", schedule, true);
    element.addEventListener("load", schedule, true);
    void document.fonts?.ready.then(schedule);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      content.disconnect();
      element.removeEventListener("toggle", schedule, true);
      element.removeEventListener("load", schedule, true);
    };
  }, []);

  return (
    <div className={`pager paged-flow ${className}`} data-ready="true">
      <div ref={strip} className="pager-strip" data-pager role="group" aria-label={label}>
        <div ref={flow} className="paged-flow-content" data-columns={columns} style={{ columnGap: GAP }}>{children}</div>
        {/* Swipes settle on these; columns themselves cannot be snapped to. */}
        {Array.from({ length: pages }, (_, i) => <span key={i} aria-hidden="true" className="paged-flow-stop" style={{ left: `calc(${i} * (100% + ${GAP}px))` }} />)}
      </div>
      <div className="paged-flow-controls">{pages > 1 && <PageControls index={index} count={pages} onGo={go} label={label} />}</div>
    </div>
  );
}
