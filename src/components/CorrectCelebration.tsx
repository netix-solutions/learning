"use client";

import { useEffect, useState, type CSSProperties } from "react";

// Flat paper shapes in the brand palette, flung outward on each correct answer.
const COLORS = ["#ffc91f", "#ff5a3c", "#2f55f0", "#12a865", "#ff9fb8", "#17164a"];
const SHAPES = ["50%", "4px", "50% 50% 0 50%"];

type Particle = {
  id: string;
  color: string;
  shape: string;
  tx: number;
  ty: number;
  spin: number;
  delay: number;
  size: number;
};

/**
 * Big "you got it!" moment. Bump `fire` to re-trigger. Renders, from screen
 * center: an expanding success ring, a radial burst of paper shapes, a soft green
 * flash, and a bouncing cheer badge. Everything auto-clears, and the whole
 * thing is suppressed under `prefers-reduced-motion` via CSS.
 */
export function CorrectCelebration({
  fire,
  cheer,
}: {
  fire: number;
  cheer: string;
}) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!fire) return;
    const count = 22;
    const next: Particle[] = Array.from({ length: count }).map((_, i) => {
      // Spread evenly around the circle, with a little jitter and varied reach.
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const dist = 130 + Math.random() * 170;
      return {
        id: `${fire}-${i}`,
        color: COLORS[i % COLORS.length],
        shape: SHAPES[i % SHAPES.length],
        tx: Math.cos(angle) * dist,
        ty: Math.sin(angle) * dist - 30, // bias upward so it feels like it lifts
        spin: Math.random() * 720 - 360,
        delay: Math.random() * 0.08,
        size: 0.8 + Math.random() * 1.1,
      };
    });
    setParticles(next);
    const t = setTimeout(() => setParticles([]), 1700);
    return () => clearTimeout(t);
  }, [fire]);

  if (!particles.length) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60]">
      <div className="success-flash" />

      <span
        className="ripple-ring"
        style={{
          width: 90,
          height: 90,
          borderWidth: 5,
          borderColor: "var(--brand-sun)",
        }}
      />
      <span
        className="ripple-ring"
        style={{
          width: 90,
          height: 90,
          borderWidth: 3,
          borderColor: "#12a865",
          animationDelay: "0.1s",
        }}
      />

      {particles.map((p) => (
        <span
          key={p.id}
          className="burst-particle"
          style={
            {
              "--tx": `${p.tx}px`,
              "--ty": `${p.ty}px`,
              "--spin": `${p.spin}deg`,
              width: `${p.size}rem`,
              height: `${p.size}rem`,
              background: p.color,
              borderRadius: p.shape,
              animationDelay: `${p.delay}s`,
            } as CSSProperties
          }
        />
      ))}

      <span className="cheer-badge">
        <span
          className="inline-block rounded-full px-7 py-3 headline text-4xl text-white sm:text-5xl"
          style={{
            background: "var(--ink)",
          }}
        >
          {cheer}
        </span>
      </span>
    </div>
  );
}
