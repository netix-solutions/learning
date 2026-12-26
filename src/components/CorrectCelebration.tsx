"use client";

import { useEffect, useRef, useState } from "react";
import { burst, cannons, prefersStill, tap } from "@/lib/particles";
import { Icon } from "@/components/ui/Icon";

/**
 * The "you got it!" moment. Bump `fire` to play it. Paper bursts out of the
 * right answer, a star flies up to the progress bar, and from two in a row a
 * badge counts the streak. It leaves the question readable throughout.
 */
export function CorrectCelebration({ fire, streak }: { fire: number; streak: number }) {
  const [badge, setBadge] = useState<{ key: number; x: number; y: number; streak: number } | null>(null);
  const star = useRef<HTMLSpanElement>(null);
  const played = useRef(0);

  useEffect(() => {
    // The streak also changes on a miss, which is no reason to celebrate again.
    if (!fire || fire === played.current) return;
    played.current = fire;
    tap(streak >= 3 ? [12, 40, 18] : 12);
    if (prefersStill()) return;
    let flight: Animation | undefined;
    // Wait one frame, so the answer has moved to where it stays.
    const frame = requestAnimationFrame(() => {
      const answer = document.querySelector(".answer-correct") ?? document.querySelector(".quiz-card");
      const box = answer?.getBoundingClientRect();
      const x = box ? box.left + box.width / 2 : innerWidth / 2;
      const y = box ? box.top + box.height / 2 : innerHeight / 2;
      burst({ x, y, count: Math.min(60, 26 + streak * 6), power: 560 + Math.min(streak, 5) * 60 });
      if (streak === 5) cannons(70);
      if (streak >= 2) setBadge({ key: fire, x: Math.max(110, Math.min(innerWidth - 110, x)), y: Math.max(120, (box?.top ?? y) - 14), streak });

      const bar = document.querySelector(".practice-progress")?.getBoundingClientRect();
      const fill = document.querySelector<HTMLElement>(".practice-progress > div");
      if (!star.current || !bar || !fill) return;
      const toX = bar.left + (bar.width * parseFloat(fill.style.width || "0")) / 100;
      const toY = bar.top + bar.height / 2;
      flight = star.current.animate(
        [
          { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(.2) rotate(0deg)`, opacity: 0 },
          { transform: `translate(${x}px, ${y - 60}px) translate(-50%, -50%) scale(1.35) rotate(70deg)`, opacity: 1, offset: 0.35, easing: "cubic-bezier(.5, 0, .9, .5)" },
          { transform: `translate(${toX}px, ${toY}px) translate(-50%, -50%) scale(.55) rotate(360deg)`, opacity: 1 },
        ],
        { duration: 820, easing: "cubic-bezier(.2, .9, .4, 1)" },
      );
      flight.onfinish = () => {
        fill.animate([{ filter: "none", transform: "scaleY(1)" }, { filter: "brightness(1.25)", transform: "scaleY(1.55)" }, { filter: "none", transform: "scaleY(1)" }], { duration: 380, easing: "ease-out" });
        burst({ x: toX, y: toY, count: 7, power: 210, stars: 1 });
      };
    });
    return () => {
      cancelAnimationFrame(frame);
      flight?.cancel();
    };
  }, [fire, streak]);

  return (
    <div aria-hidden="true" className="celebration">
      <span ref={star} className="celebration-star"><Icon name="star" size={40} /></span>
      {badge && (
        <span key={badge.key} className="streak-badge" style={{ left: badge.x, top: badge.y }} onAnimationEnd={() => setBadge(null)}>
          <Icon name="bolt" size={22} /> {badge.streak} in a row!
        </span>
      )}
    </div>
  );
}
