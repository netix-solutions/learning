"use client";

import type { CSSProperties } from "react";
import { FitBox } from "@/components/app/FitBox";
import { Trophy } from "@/components/race/CupPicker";
import { Icon } from "@/components/ui/Icon";
import { CUPS, ordinal } from "@/lib/race/parts";

export type Result = { place: number; seconds: number; /** Faster than ever before. */ best: boolean; cup: number; /** This win opened the next cup. */ opened: boolean };
const WORDS = ["", "You won!", "So close!", "Great driving!", "Good race!", "Good race!", "You made it!"];

export function RaceResult({ result: { place, seconds, best, cup, opened }, out, onAgain, onNext, onGarage, onDrive }: {
  result: Result;
  /** No playing time is left. */
  out: boolean;
  onAgain: () => void; onNext: () => void; onGarage: () => void; onDrive: () => void;
}) {
  const time = `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(1).padStart(4, "0")}`;
  return <FitBox className="world-over race-over" innerClassName="world-over-card" min={0.5} max={1.15}>
    {place === 1 ? <span style={{ "--cup": CUPS[cup].color } as CSSProperties}><Trophy /></span> : <span className="race-place">{ordinal(place)}</span>}
    <div role="status" className="world-over-words">
      <h2>{WORDS[place]}</h2>
      <p>{place === 1 ? `${CUPS[cup].name}, first place` : `${ordinal(place)} place`} in {time}</p>
      {(opened || best) && <p className="race-news">{opened ? `The ${CUPS[cup + 1].name} is open!` : "Your best time!"}</p>}
    </div>
    {out ? <button type="button" className="world-go" onClick={onDrive}><strong>OK</strong></button> : <>
      {opened
        ? <button type="button" className="world-go" onClick={onNext}><strong>{CUPS[cup + 1].name} <Icon name="right" size={26} /></strong></button>
        : <button type="button" className="world-go" onClick={onAgain}><strong>Race again <Icon name="retry" size={24} /></strong></button>}
      <div className="race-ways"><button type="button" onClick={onGarage}>Garage</button><button type="button" onClick={onDrive}>Drive around</button></div>
    </>}
  </FitBox>;
}
