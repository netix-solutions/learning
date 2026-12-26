"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * Keeps its content inside the space the layout gives it, on any screen, by
 * choosing the largest size that fits. Text re-wraps at each size, so this is
 * closer to "pick a smaller type size" than to shrinking a picture.
 *
 * `fill` boxes take the room they are given. `hug` boxes (dialogs) are as tall
 * as their content until they reach their CSS max-height.
 *
 * If even the smallest size cannot fit (a very small window, or a browser set
 * to very large text) the box scrolls, so nothing is ever unreachable.
 */
export function FitBox({
  children,
  className = "",
  innerClassName = "",
  min = 0.6,
  max = 1,
  hug = false,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  min?: number;
  max?: number;
  hug?: boolean;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const meterRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const outer = outerRef.current;
    const meter = meterRef.current;
    const inner = innerRef.current;
    if (!outer || !meter || !inner) return;
    let frame = 0;

    // The meter is outside the zoom, and layout height ignores transforms, so
    // this reads the same in every browser and while things are animating.
    const fits = (zoom: number) => {
      inner.style.setProperty("zoom", String(zoom));
      const style = getComputedStyle(outer);
      const room = outer.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      return meter.offsetHeight <= room + 1;
    };
    const fit = () => {
      if (!outer.clientWidth || !outer.clientHeight) return;
      outer.style.overflowY = "hidden";
      // Growing past normal size is for roomy screens; on a phone it would break words.
      const top = outer.clientWidth < 520 ? Math.min(1, max) : max;
      let zoom = top;
      let ok = fits(top);
      if (!ok) {
        let low = min;
        let high = top;
        ok = fits(min);
        for (let i = 0; ok && i < 7; i++) {
          const middle = (low + high) / 2;
          if (fits(middle)) low = middle;
          else high = middle;
        }
        zoom = Math.floor(low * 100) / 100;
        if (ok) ok = fits(zoom);
        else fits(zoom);
      }
      outer.dataset.fit = String(zoom);
      if (ok) delete outer.dataset.fitOverflow;
      else outer.dataset.fitOverflow = "true";
      outer.style.overflowY = ok ? "hidden" : "auto";
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };

    fit();
    const sizes = new ResizeObserver(schedule);
    sizes.observe(outer);
    sizes.observe(meter);
    const content = new MutationObserver(schedule);
    content.observe(inner, { childList: true, subtree: true, characterData: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      content.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [min, max]);

  return (
    <div ref={outerRef} data-fit="1" className={`fit-box ${hug ? "fit-box-hug" : ""} ${className}`}>
      <div ref={meterRef} className="fit-box-meter">
        <div ref={innerRef} className={innerClassName}>{children}</div>
      </div>
    </div>
  );
}
