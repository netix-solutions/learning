"use client";

import { useState, useSyncExternalStore } from "react";
import { LandPicture } from "@/components/world/LandPicture";
import { findAt, LANDS } from "@/lib/journey";
import { goTo, hereAtStart, hereNow, onJourney } from "@/lib/park/cues";
import { playSound } from "@/lib/sound";

/** The land a round opened last, if it opened one. */
export function openedBetween(from: number, steps: number): number | null {
  for (let step = steps; step > from; step--) { const find = findAt(step); if (find?.kind === "land") return find.land; }
  return null;
}
/** What a listening child hears about it. */
export const offerWords = (land: number, here: number) => `${LANDS[land].name} is open! Tap its picture to go there, or tap ${LANDS[here].name} to stay.`;

/** A new land is open: two pictures, one to move there and one to stay. The world behind the page follows. */
export function LandOffer({ land }: { land: number }) {
  const here = useSyncExternalStore(onJourney, hereNow, hereAtStart);
  // Moving changes where "here" is, but the choice stays on the screen until the child leaves.
  const [home] = useState(hereNow);
  if (home === land) return null;
  const choose = (next: number) => { if (next === here) return; playSound(next === land ? "gate" : "pop"); goTo(next); };
  return <div className="land-offer" role="group" aria-label={`${LANDS[land].name} is open. Where do you want to be?`}>
    <p>{LANDS[land].name} is open!</p>
    {[{ to: land, words: "Go there" }, { to: home, words: "Stay here" }].map(({ to, words }) => (
      <button key={to} type="button" aria-pressed={here === to} aria-label={`${words}: ${LANDS[to].name}`} onClick={() => choose(to)}>
        <span className="land-offer-picture"><LandPicture id={LANDS[to].id} sizes="180px" /></span>
        <strong>{words}</strong>
      </button>
    ))}
  </div>;
}
