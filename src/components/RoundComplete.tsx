"use client";

import { useEffect } from "react";
import Link from "next/link";
import { PreKRoundComplete } from "@/components/prek/PreKRoundComplete";
import { CountUp } from "@/components/app/CountUp";
import { FitBox } from "@/components/app/FitBox";
import { Icon } from "@/components/ui/Icon";
import { Sun } from "@/components/ui/Art";
import { prefersStill } from "@/lib/particles";
import { playSound } from "@/lib/sound";
import type { Grade } from "@/lib/types";

/** The end of a round: what they did, counted up star by star, and where to go next. */
type Props = { grade: Grade; total: number; correct: number; preview: boolean; onAgain: () => void };
export function RoundComplete(props: Props) {
  return props.grade === "PK" ? <PreKRoundComplete total={props.total} preview={props.preview} onAgain={props.onAgain} /> : <Results {...props} />;
}

function Results({ grade, total, correct, preview, onAgain }: Props) {
  // Each star rings as it lands (the delay matches .round-complete-stars), a little higher every time.
  useEffect(() => {
    if (prefersStill()) return;
    const timers = Array.from({ length: Math.min(correct, 12) }, (_, i) =>
      setTimeout(() => playSound("star", 1 + Math.min(i, 7) * 0.04), 1150 + i * 130));
    return () => timers.forEach(clearTimeout);
  }, [correct]);

  return (
    <main data-grade={grade} className="app-screen grade-quiz round-complete">
      <FitBox className="round-complete-fit" innerClassName="round-complete-inner" min={0.5} max={1.35}>
        <Sun className="round-complete-sun" sway />
        <div>
          <h1 className="headline">You kept learning!</h1>
          <p className="round-complete-score"><CountUp value={correct} /> of {total} right</p>
          <div className="round-complete-stars" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => <span key={i} data-on={i < correct} style={{ "--i": i } as React.CSSProperties}><Icon name="star" size={30} /></span>)}
          </div>
          <p className="round-complete-note">{preview ? "Preview complete · no answers or rewards saved." : "Every question you tried adds to your rewards."}</p>
          <div className="round-complete-actions">
            <Link href="/rewards" className="btn-pop is-main"><Icon name="gift" size={24} /> See my rewards</Link>
            <button type="button" onClick={onAgain} className="btn-pop">Practice again</button>
            <Link href="/home" className="btn-pop">Done for now</Link>
          </div>
        </div>
      </FitBox>
    </main>
  );
}
