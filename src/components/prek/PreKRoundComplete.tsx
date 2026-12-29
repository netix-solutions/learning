"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { DriftShapes } from "@/components/app/DriftShapes";
import { FitBox } from "@/components/app/FitBox";
import { Icon } from "@/components/ui/Icon";
import { SwitchPlayerButton } from "@/components/SwitchPlayer";
import { SunBuddy } from "@/components/ui/SunBuddy";
import { LandOffer, offerWords, openedBetween } from "@/components/world/LandOffer";
import { LandPicture } from "@/components/world/LandPicture";
import { LANDS } from "@/lib/journey";
import { hereAtStart, hereNow, journeyNow, onJourney } from "@/lib/park/cues";
import { prefersStill } from "@/lib/particles";
import { playSound } from "@/lib/sound";
import { speak, stop } from "@/lib/speech";

const DONE = "You did it! Tap the big arrow to play again. Tap the picture to play in your world. Or tap the house to go home.";

/** A Pre-K child gets a star for every question they tried. There is no score to read. */
export function PreKRoundComplete({ from, total, preview, onAgain }: { from: number; total: number; preview: boolean; onAgain: () => void }) {
  const here = useSyncExternalStore(onJourney, hereNow, hereAtStart);
  const opened = openedBetween(from, journeyNow().steps);
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (!prefersStill()) for (let i = 0; i < Math.min(total, 12); i++) timers.push(setTimeout(() => playSound("star", 1 + Math.min(i, 7) * 0.04), 1150 + i * 130));
    if (!preview) timers.push(setTimeout(() => speak("prek-done", opened === null || opened === hereNow() ? DONE : `You did it! ${offerWords(opened, hereNow())}`), 1900));
    return () => { timers.forEach(clearTimeout); stop(); };
  }, [total, preview, opened]);

  return <main data-grade="PK" className="app-screen grade-quiz round-complete prek-complete">
    <DriftShapes />
    <span className="sun-rays-spin" aria-hidden="true" />
    <FitBox className="round-complete-fit" innerClassName="round-complete-inner" min={0.5} max={1.35}>
      <SunBuddy mood="joy" ticklish className="round-complete-sun" />
      <div>
        <h1 className="headline">You did it!</h1>
        <div className="round-complete-stars" aria-label={`${total} stars`} role="img">
          {Array.from({ length: total }, (_, i) => <span key={i} data-on="true" style={{ "--i": i } as React.CSSProperties}><Icon name="star" size={44} /></span>)}
        </div>
        {opened !== null && <LandOffer land={opened} />}
        <div className="prek-doors">
          <Link href="/home"><Icon name="home" size={52} /><span>Home</span></Link>
          <button type="button" className="is-main" onClick={onAgain}><Icon name="right" size={64} /><span>Play again</span></button>
          <Link href="/world"><span className="prek-more-world"><LandPicture id={LANDS[here].id} sizes="96px" /></span><span>My world</span></Link>
        </div>
      </div>
    </FitBox>
    <SwitchPlayerButton />
  </main>;
}
