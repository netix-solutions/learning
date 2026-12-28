"use client";

import Link from "next/link";
import { useEffect } from "react";
import { FitBox } from "@/components/app/FitBox";
import { SpeakButton } from "@/components/SpeakButton";
import { Icon } from "@/components/ui/Icon";
import { SunBuddy } from "@/components/ui/SunBuddy";
import { playSound } from "@/lib/sound";
import { speak, stop } from "@/lib/speech";
import { moreTimeWords, type WorldTime } from "@/lib/world-time";

/** Playing time has run out. Practice is the way back in. */
export function TimeUp({ time, listens, silent }: { time: WorldTime; listens: boolean; silent: boolean }) {
  const words = moreTimeWords(time);
  useEffect(() => {
    playSound("whoosh");
    if (listens && !silent) speak("world-time-up", `Time to practice! ${words}`);
    return stop;
  }, [words, listens, silent]);
  return <FitBox className="world-over" innerClassName="world-over-card" min={0.5} max={1.2}>
    <SunBuddy mood="happy" ticklish className="world-over-sun" />
    <div role="status" className="world-over-words">
      <h2>Time to practice!</h2>
      <p>{words}</p>
      <SpeakButton id="world-time-up" text={`Time to practice! ${words}`} label="Hear this" />
    </div>
    <Link href="/practice/daily" className="world-go"><strong>Practice <Icon name="right" size={26} /></strong></Link>
  </FitBox>;
}
