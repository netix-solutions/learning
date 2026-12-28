"use client";

import { useEffect, useRef } from "react";

const KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  KeyW: [0, 1], KeyS: [0, -1], KeyA: [-1, 0], KeyD: [1, 0],
};
/** A push smaller than this part of the pad is a resting thumb. */
const REST = 0.18;

/**
 * The round pad that walks and drives. A thumb pushes it, and the arrow keys (or W, A, S, D) move it
 * too. The rest of the screen stays free to look around at the same time.
 */
export function WalkPad({ onSteer, show }: { onSteer: (x: number, y: number) => void; /** Shows how it is pushed, for a child who has not walked yet. */ show: boolean }) {
  const pad = useRef<HTMLDivElement>(null);
  const thumb = useRef<number | null>(null);

  const push = (x: number, y: number) => {
    const long = Math.hypot(x, y);
    if (long > 1) { x /= long; y /= long; }
    pad.current?.style.setProperty("--x", x.toFixed(3));
    pad.current?.style.setProperty("--y", (-y).toFixed(3));
    pad.current?.toggleAttribute("data-pushed", long > REST);
    if (long > REST) onSteer(x, y); else onSteer(0, 0);
  };
  const follow = (event: React.PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    const reach = box.width * 0.36;
    push((event.clientX - box.left - box.width / 2) / reach, -(event.clientY - box.top - box.height / 2) / reach);
  };
  const release = (event: React.PointerEvent) => {
    if (event.pointerId !== thumb.current) return;
    thumb.current = null;
    push(0, 0);
  };

  useEffect(() => {
    const element = pad.current;
    const held = new Set<string>();
    const steer = () => { let x = 0; let y = 0; held.forEach((key) => { x += KEYS[key][0]; y += KEYS[key][1]; }); push(x, y); };
    const down = (event: KeyboardEvent) => {
      if (!KEYS[event.code] || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      if (event.repeat) return;
      held.add(event.code);
      steer();
    };
    const up = (event: KeyboardEvent) => { if (held.delete(event.code)) steer(); };
    const rest = () => { held.clear(); thumb.current = null; push(0, 0); };
    // iPads zoom and select on a long press unless the touch itself is refused.
    const refuse = (event: TouchEvent) => event.preventDefault();
    element?.addEventListener("touchstart", refuse, { passive: false });
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", rest);
    return () => {
      onSteer(0, 0);
      element?.removeEventListener("touchstart", refuse);
      window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", rest);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- push only reads refs and onSteer.
  }, [onSteer]);

  return <div ref={pad} className="walk-pad" data-show={show || undefined} data-silent-click aria-hidden="true"
    onPointerDown={(event) => { if (thumb.current !== null) return; thumb.current = event.pointerId; event.currentTarget.setPointerCapture(event.pointerId); follow(event); }}
    onPointerMove={(event) => { if (event.pointerId === thumb.current) follow(event); }}
    onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onContextMenu={(event) => event.preventDefault()}>
    <svg viewBox="0 0 100 100" className="walk-pad-ways"><path d="M42 15l8-8 8 8M42 85l8 8 8-8M15 42l-8 8 8 8M85 42l8 8-8 8" /></svg>
    <span className="walk-pad-knob"><svg viewBox="0 0 24 24"><path d="M9 11.5V4.8a1.8 1.8 0 0 1 3.6 0V10l5 1.1a2.2 2.2 0 0 1 1.7 2.5l-.7 4.2A4 4 0 0 1 14.7 21H12.5a4 4 0 0 1-3.1-1.5L5.4 14.6a1.7 1.7 0 0 1 2.5-2.3Z" /></svg></span>
  </div>;
}
