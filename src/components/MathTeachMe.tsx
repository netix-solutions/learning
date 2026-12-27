"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { SunBuddy } from "@/components/ui/SunBuddy";
import { FitBox } from "@/components/app/FitBox";
import { AnimatedMath, buildNarration } from "@/components/AnimatedMath";
import { speak, stop } from "@/lib/speech";
import type { ParsedArithmetic } from "@/lib/math-parse";

/**
 * Pre-answer math helper: shows the animated worked solution and reads a
 * friendly voiceover explaining each step. Opened from a "Teach me how" button
 * below a math problem, so a kid who's stuck can watch and listen instead of
 * guessing.
 *
 * The voiceover is started by the tap that opens this (and by "Play again"),
 * so iOS lets the audio play — both are real user gestures. The animation runs
 * on its own timers alongside.
 */
export function MathTeachMe({
  parsed,
  onClose,
}: {
  parsed: ParsedArithmetic;
  onClose: () => void;
}) {
  // Bumping the key remounts AnimatedMath so the animation restarts from step 1.
  const [playKey, setPlayKey] = useState(0);

  function playAgain() {
    speak("math-teach", buildNarration(parsed)); // inside a tap → iOS-safe
    setPlayKey((k) => k + 1);
  }

  function close() {
    stop();
    onClose();
  }

  return (
    <div
      className="teach-sheet"
      onClick={close}
    >
      <div
        className="teach-card"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center gap-2 px-5 pt-4">
          <SunBuddy sizes="80px" className="h-16 w-16 shrink-0" />
          <div className="flex-1">
            <p className="headline text-2xl">Let&apos;s solve it!</p>
            <p className="text-sm text-slate-600">Watch and listen — you&apos;ve got this</p>
          </div>
          <button
            onClick={close}
            aria-label="Close"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-slate-100"
          >
            <Icon name="close" />
          </button>
        </header>

        <FitBox hug min={0.5} className="teach-body">
          <div className="rounded-2xl bg-slate-50 p-4">
            <AnimatedMath key={playKey} parsed={parsed} />
          </div>
        </FitBox>

        <footer className="teach-actions">
          <button
            onClick={playAgain}
            className="btn-pop w-full bg-sky-700 px-6 py-3 text-lg text-white"
          >
            <Icon name="retry" /> Play again
          </button>
          <button
            onClick={close}
            className="btn-pop w-full bg-slate-100 px-6 py-2.5 text-base"
          >
            I&apos;m ready to try!
          </button>
        </footer>
      </div>
    </div>
  );
}
