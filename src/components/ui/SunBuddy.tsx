"use client";

import { useEffect, useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import blink from "@/assets/art/buddy/blink.webp";
import happy from "@/assets/art/buddy/happy.webp";
import joy from "@/assets/art/buddy/joy.webp";
import kind from "@/assets/art/buddy/kind.webp";
import rays from "@/assets/art/buddy/rays.webp";
import shadow from "@/assets/art/buddy/shadow.webp";
import think from "@/assets/art/buddy/think.webp";
import { burst, tap } from "@/lib/particles";
import { playSound } from "@/lib/sound";

export type SunMood = "happy" | "joy" | "think" | "kind";
const FACES: Record<SunMood | "blink", StaticImageData> = { happy, blink, joy, think, kind };

/**
 * The SunSharp sun, alive: its rays turn, it blinks, and its face follows the
 * mood. `watch` makes it look toward the pointer. `ticklish` makes it laugh
 * when it is tapped. It is always decoration, so it is hidden from screen readers.
 */
export function SunBuddy({ mood = "happy", moods, watch = false, ticklish = false, sizes = "(max-width: 700px) 200px, 320px", className = "" }: { mood?: SunMood; moods?: SunMood[]; watch?: boolean; ticklish?: boolean; sizes?: string; className?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const calm = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [laughs, setLaughs] = useState(0);
  const [laughing, setLaughing] = useState(false);
  const shown: SunMood = laughing ? "joy" : mood;
  const faces: (keyof typeof FACES)[] = [...new Set<keyof typeof FACES>(["happy", "blink", mood, ...(moods ?? []), ...(ticklish ? ["joy" as const] : [])])];

  useEffect(() => () => clearTimeout(calm.current), []);
  useEffect(() => {
    if (!watch) return;
    let frame = 0;
    const look = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = root.current?.getBoundingClientRect();
        if (!box?.width) return;
        const x = event.clientX - box.left - box.width / 2;
        const y = event.clientY - box.top - box.height / 2;
        const far = Math.max(box.width, Math.hypot(x, y));
        root.current?.style.setProperty("--look-x", `${((x / far) * 5).toFixed(2)}%`);
        root.current?.style.setProperty("--look-y", `${((y / far) * 5).toFixed(2)}%`);
      });
    };
    window.addEventListener("pointermove", look, { passive: true });
    window.addEventListener("pointerdown", look, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", look);
      window.removeEventListener("pointerdown", look);
    };
  }, [watch]);

  function tickle() {
    const box = root.current?.getBoundingClientRect();
    if (!box) return;
    tap();
    playSound("star", 0.95 + (laughs % 4) * 0.1);
    burst({ x: box.left + box.width / 2, y: box.top + box.height / 2, count: 16, power: 520, stars: 0.6 });
    setLaughs((n) => n + 1);
    setLaughing(true);
    clearTimeout(calm.current);
    calm.current = setTimeout(() => setLaughing(false), 1300);
  }

  return (
    <span ref={root} aria-hidden="true" data-mood={shown} className={`sun-buddy ${className}`}>
      <Image src={shadow} alt="" sizes="200px" loading="eager" draggable={false} className="sun-buddy-shadow" />
      <span key={laughs} className="sun-buddy-body">
        <span className="sun-buddy-turn"><Image src={rays} alt="" sizes={sizes} loading="eager" draggable={false} className="sun-buddy-rays" /></span>
        <span className="sun-buddy-head">
          {faces.map((face) => <Image key={face} src={FACES[face]} alt="" sizes={sizes} loading="eager" draggable={false} data-face={face} />)}
        </span>
      </span>
      {ticklish && <span className="sun-buddy-touch" onPointerDown={tickle} />}
    </span>
  );
}
