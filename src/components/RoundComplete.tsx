"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { PreKRoundComplete } from "@/components/prek/PreKRoundComplete";
import { CountUp } from "@/components/app/CountUp";
import { FitBox } from "@/components/app/FitBox";
import { Icon } from "@/components/ui/Icon";
import { Token } from "@/components/ui/Art";
import { DriftShapes } from "@/components/app/DriftShapes";
import { SwitchPlayerButton } from "@/components/SwitchPlayer";
import { SunBuddy } from "@/components/ui/SunBuddy";
import { LandOffer, openedBetween } from "@/components/world/LandOffer";
import { LandPicture } from "@/components/world/LandPicture";
import { TrailPips } from "@/components/world/TrailPips";
import { tellWorldTime } from "@/components/world/useWorldTime";
import { findAt, LANDS, nextFindWords } from "@/lib/journey";
import { hereAtStart, hereNow, journeyNow, newJourney, onJourney } from "@/lib/park/cues";
import { prefersStill } from "@/lib/particles";
import { playSound } from "@/lib/sound";
import type { Grade } from "@/lib/types";
import { minutes, moreTimeWords, type WorldTime } from "@/lib/world-time";

/** The end of a round: what they did, counted up star by star, and where to go next. */
type Props = { grade: Grade; total: number; correct: number; fixed?: number; from: number; preview: boolean; onAgain: () => void };
export function RoundComplete(props: Props) {
  return props.grade === "PK" ? <PreKRoundComplete from={props.from} total={props.total} preview={props.preview} onAgain={props.onAgain} /> : <Results {...props} />;
}

function Results({ grade, total, correct, fixed = 0, from, preview, onAgain }: Props) {
  // Each star rings as it lands (the delay matches .round-complete-stars), a little higher every time.
  useEffect(() => {
    if (prefersStill()) return;
    const timers = Array.from({ length: Math.min(correct, 12) }, (_, i) =>
      setTimeout(() => playSound("star", 1 + Math.min(i, 7) * 0.04), 1150 + i * 130));
    return () => timers.forEach(clearTimeout);
  }, [correct]);

  // Time to play, which the round has just added to.
  const [time, setTime] = useState<WorldTime | null>(null);
  useEffect(() => {
    if (preview) return;
    let gone = false;
    void tellWorldTime().then((now) => { if (!gone) setTime(now); });
    return () => { gone = true; };
  }, [preview]);
  const locked = time?.left === 0;

  // Where the round took the child on the trail, and what turned up on the way.
  const journey = useSyncExternalStore(onJourney, journeyNow, newJourney);
  const { steps } = journey;
  const here = useSyncExternalStore(onJourney, hereNow, hereAtStart);
  const opened = openedBetween(from, steps);
  // A right answer or a worked-out miss is a token (see tokens_earned).
  const tokens = correct + fixed;
  const finds = Array.from({ length: Math.max(0, steps - from) }, (_, i) => ({ step: from + i + 1, ...findAt(from + i + 1) })).filter((find) => find.name && find.kind !== "land");

  return (
    <main data-grade={grade} className="app-screen grade-quiz round-complete">
      <DriftShapes />
      <span className="sun-rays-spin" aria-hidden="true" />
      <FitBox className="round-complete-fit" innerClassName="round-complete-inner" min={0.5} max={1.35}>
        <SunBuddy mood="joy" ticklish className="round-complete-sun" />
        <div>
          <h1 className="headline">{total > 1 && correct === total ? "Perfect round!" : "You kept learning!"}</h1>
          <p className="round-complete-score"><CountUp value={correct} /> of {total} right</p>
          <div className="round-complete-stars" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => <span key={i} data-on={i < correct} style={{ "--i": i } as React.CSSProperties}><Icon name="star" size={30} /></span>)}
          </div>
          {tokens > 0 && <p className="round-complete-tokens" style={{ "--wait": `${1.25 + Math.min(correct, 12) * 0.13}s` } as React.CSSProperties}>
            {Array.from({ length: Math.min(tokens, 6) }, (_, i) => <span key={i} className="flying-token" aria-hidden="true" style={{ "--i": i } as React.CSSProperties}><Token size={34} /></span>)}
            <Token size={34} /> <strong>+{tokens}</strong> {tokens === 1 ? "token" : "tokens"}
          </p>}
          {preview && <p className="round-complete-note">Preview complete · nothing was saved.</p>}
          <div className="round-trail">
            <span className="round-trail-picture"><LandPicture id={LANDS[here].id} sizes="130px" /></span>
            <p><TrailPips progress={journey} /><span aria-hidden="true">{nextFindWords(journey)}</span></p>
          </div>
          {opened !== null && <LandOffer land={opened} />}
          {finds.length > 0 && <p className="round-finds">{finds.map((find) => <span key={find.step}><Icon name="gift" size={22} /> {find.name}</span>)}</p>}
          {time && <p className="round-finds"><span><Icon name="clock" size={22} /> {locked ? moreTimeWords(time) : `${minutes(time.left)} to play in your world`}</span></p>}
          {fixed > 0 && <p className="round-complete-fixed"><Icon name="check" size={22} /> You worked out {fixed} tricky {fixed === 1 ? "one" : "ones"}</p>}
          <div className="round-complete-actions">
            {!locked && <Link href="/world" className="btn-pop is-main"><Icon name="world" size={24} /> Play in my world</Link>}
            <button type="button" onClick={onAgain} className={`btn-pop ${locked ? "is-main" : ""}`}>Practice again</button>
            <Link href="/home" className="btn-pop">Done for now</Link>
          </div>
        </div>
      </FitBox>
      <SwitchPlayerButton />
    </main>
  );
}
