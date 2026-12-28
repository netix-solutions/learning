"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { LandPicture } from "@/components/world/LandPicture";
import { Icon } from "@/components/ui/Icon";
import { answersTo, atStep, LAND_STEPS, LANDS, type LandId } from "@/lib/journey";

const COPY: Record<LandId, string> = {
  park: "Swings, a merry-go-round, a duck pond and balloons to ride.",
  trains: "Steam engines, a station clock that tells the real time, a turntable, a tunnel and trains to drive.",
  beach: "Climb the lighthouse, splash down the slide and say hello to the whale.",
  dinos: "Slide down a long neck, dig for bones and see what hatches.",
  candy: "Lollipop trees, a gingerbread house and a cupcake carousel.",
  snow: "An igloo, a snowball cannon, penguins and a sleigh.",
  space: "Bounce on the moon, drive a rover and launch the rocket.",
};

/** Scrolling walks the trail: the same path runs through all seven lands, and each opens over the one before. */
export function LandTrail({ pictures, children }: { pictures: ReactNode[]; children: ReactNode }) {
  const trail = useRef<HTMLElement>(null);
  const [here, setHere] = useState(0);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const box = trail.current?.getBoundingClientRect();
      if (!box) return;
      const gone = -box.top / Math.max(1, box.height - innerHeight);
      setHere(Math.max(0, Math.min(LANDS.length - 1, Math.floor(gone * LANDS.length))));
    };
    const ask = () => { frame ||= requestAnimationFrame(read); };
    read();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", ask); removeEventListener("resize", ask); };
  }, []);

  function go(land: number) {
    const element = trail.current;
    if (!element) return;
    const long = element.offsetHeight - innerHeight;
    const top = element.getBoundingClientRect().top + scrollY + (long * (land + 0.5)) / LANDS.length;
    // Straight there: rolling through every land in between would take a while.
    window.scrollTo({ top, behavior: "instant" });
  }

  const land = LANDS[here];
  return <section ref={trail} className="trail" aria-labelledby="lands-heading" data-silent-click>
    <div className="trail-stage" data-land={land.id}>
      {pictures.map((picture, i) => <div key={LANDS[i].id} className="trail-land" data-open={i <= here || undefined} aria-hidden="true">{picture}</div>)}
      <div className="trail-words wrap">{children}</div>
      <div className="trail-dock wrap">
        <div className="trail-card" aria-live="polite">
          <p className="trail-card-step">{here ? `About ${answersTo(atStep(0), here * LAND_STEPS)} right answers in, for grade 2` : "Open from the first question"}</p>
          <h3>{land.name}</h3>
          <p>{COPY[land.id]}</p>
          <p className="trail-card-chests"><Icon name="gift" size={22} /><span><span className="sr-only">In its chests: </span>{land.treasures.join(", ")}</span></p>
        </div>
        <div className="trail-map" role="group" aria-label="Go to a land">{LANDS.map((item, i) => <button key={item.id} type="button" aria-label={item.name} title={item.name} aria-current={i === here || undefined} onClick={() => go(i)}><LandPicture id={item.id} sizes="96px" /></button>)}</div>
      </div>
    </div>
  </section>;
}
