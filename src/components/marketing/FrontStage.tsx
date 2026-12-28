"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { MarketingNav } from "@/components/marketing/MarketingNav";
import { Icon } from "@/components/ui/Icon";
import { TrailPips } from "@/components/world/TrailPips";
import { atStep, CHEST_EVERY, findAt, LAND_STEPS } from "@/lib/journey";
import type { FrontWorld } from "@/lib/park/front";
import type { ParkPose } from "@/lib/park/park";
import { playCorrect, playSound, playWrong, preloadSounds, unlockAudio } from "@/lib/sound";

/** Three questions, because a chest opens every third step. */
const QUESTIONS = [
  { subject: "Math", prompt: "What is 8 + 7?", choices: ["14", "15", "16"], answer: 1, hint: "8 and 2 make 10. Now add the other 5.", why: "8 + 2 makes 10, and 5 more is 15." },
  { subject: "Reading", prompt: "Which word rhymes with train?", choices: ["rain", "track", "trip"], answer: 0, hint: "Listen to how it ends: tr-ain.", why: "Train and rain end with the same sound." },
  { subject: "Science", prompt: "Which part of a plant takes in water from the soil?", choices: ["Petals", "Roots", "Leaves"], answer: 1, hint: "It is the part down in the soil.", why: "Roots take in water and hold the plant in place." },
];
/** Railway Junction, at its rainbow gate. */
const START = LAND_STEPS;
const TREASURE = findAt(START + CHEST_EVERY)!.name;
const READ_MS = 1500;
const FIND_MS = 2200;
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const KEYS: Record<string, [number, number]> = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

/** `ask` a question, `trip` along the trail, `chest` opening, and then the visitor may `roam`. */
type Phase = "ask" | "trip" | "chest" | "roam";

/** The top of the front page: the real 3D world, with real questions that move a toy through it. */
export function FrontStage({ picture, children, cta }: { picture: ReactNode; children: ReactNode; cta: string }) {
  const stage = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const world = useRef<FrontWorld | null>(null);
  const [live, setLive] = useState(false);
  const [phase, setPhase] = useState<Phase>("ask");
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [found, setFound] = useState(false);
  const [note, setNote] = useState("");
  const question = QUESTIONS[index];
  const right = picked === question.answer;
  const steps = START + index + (phase === "roam" || found ? 1 : 0);

  /** Where the world has to put the toys and the hills, so they stand clear of the words and the card. */
  const pose = useCallback((): ParkPose => {
    const box = stage.current!.getBoundingClientRect();
    const { width: w, height: h } = box;
    const top = (words.current!.getBoundingClientRect().bottom - box.top) / h;
    const card = dock.current!.getBoundingClientRect();
    const floor = (card.top - box.top) / h;
    const side = (w - card.width) / 2;
    if (side > 150) {
      const size = Math.min(side * 0.72, h * 0.27, 250);
      const x = Math.max(0.09, (side * 0.56) / w);
      return { horizon: Math.min(0.56, Math.max(0.42, top + 0.1)), spots: [[x, 0.95], [1 - x, 0.95]], size, sun: { x: 0.91, y: Math.min(0.32, top * 0.82), size: Math.min(190, h * 0.22, w * 0.13) } };
    }
    // On an upright screen the toys look over the top of the card, close enough to stand in front of the railway.
    const horizon = Math.min(0.62, top + (floor - top) * 0.22);
    const feet = Math.min(0.99, Math.max(floor - 0.01, horizon + 0.33));
    const size = (feet - floor) * h + Math.min((floor - top) * h * 0.44, w * 0.32);
    return { horizon, spots: [[0.25, feet], [0.75, feet]], size, sun: null };
  }, []);

  useEffect(() => {
    let left = false;
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    // The words and the picture come first. The world is fetched when the page has nothing else to do.
    const begin = () => {
      if (left) return;
      import("@/lib/park/front").then(({ openFront }) => openFront(host.current!, [words.current!, dock.current!], {
        steps: START, avatar: "fox", buddy: "rascal-raccoon", pose,
        onFind: (find) => setFound(!!find),
        onLost: () => { world.current = null; setLive(false); setPhase((now) => (now === "roam" ? "ask" : now)); },
      })).then((opened) => { if (left) opened.close(); else { world.current = opened; setLive(true); } }).catch(() => { /* No graphics chip: the picture stays. */ });
    };
    const idle = () => { if ("requestIdleCallback" in window) requestIdleCallback(begin, { timeout: 1500 }); else setTimeout(begin, 200); };
    if (document.readyState === "complete") idle(); else addEventListener("load", idle, { once: true });
    preloadSounds("correct", "wrong", "hop", "chest", "star");
    return () => { left = true; removeEventListener("load", idle); world.current?.close(); world.current = null; };
  }, [pose]);

  async function choose(choice: number) {
    if (right || phase !== "ask") return;
    unlockAudio();
    setPicked(choice);
    if (choice !== question.answer) { playWrong(); world.current?.miss(); return; }
    playCorrect(index);
    world.current?.right(index + 1);
    const last = index === QUESTIONS.length - 1;
    await wait(READ_MS);
    if (!stage.current) return;
    const focused = dock.current?.contains(document.activeElement);
    setPhase(last ? "chest" : "trip");
    if (world.current) await world.current.travel(START + index + 1);
    else if (last) { playSound("chest"); setFound(true); await wait(FIND_MS); }
    if (!stage.current) return;
    if (last) {
      setPhase("roam");
      setFound(false);
      world.current?.explore((event) => setNote(event.type === "play" ? event.name : event.type === "locked" ? "This chest opens with more right answers." : ""));
    } else {
      setPicked(null);
      setIndex(index + 1);
      setPhase("ask");
    }
    if (focused) requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }

  const roaming = phase === "roam" && live;
  const drive = (event: React.KeyboardEvent, down: boolean) => {
    if (!roaming || !KEYS[event.key]) return;
    event.preventDefault();
    world.current?.drive(...(down ? KEYS[event.key] : [0, 0] as [number, number]));
  };
  return <section ref={stage} className="front" data-phase={phase} data-live={live || undefined} data-silent-click aria-labelledby="landing-title">
    <div className="front-scene">
      {picture}
      <div ref={host} className="front-world" {...(roaming ? { role: "application", tabIndex: 0, "aria-label": "Railway Junction. Use the arrow keys to walk, or tap where to go." } : { "aria-hidden": true })}
        onClick={(event) => { const box = event.currentTarget.getBoundingClientRect(); world.current?.tap(event.clientX - box.left, event.clientY - box.top); }}
        onKeyDown={(event) => drive(event, true)} onKeyUp={(event) => drive(event, false)} onBlur={() => world.current?.drive(0, 0)} />
    </div>
    <MarketingNav over />
    <div ref={words} className="front-words wrap">{children}</div>
    <div role="status" className="front-find">{found && <p><Icon name="gift" size={34} /><span>You found a treasure!<strong>{TREASURE}</strong></span></p>}</div>
    <div ref={dock} className="front-dock">
      {phase === "roam" ? <div className="front-card is-done">
        <div>
          <h2 ref={heading} tabIndex={-1}>{live ? "Now it’s yours to explore." : `The ${TREASURE.toLowerCase()} is yours!`}</h2>
          <p role="status">{note || (live ? "Tap the ground to walk. Tap a gold gem to play." : "More right answers open more chests.")}</p>
        </div>
        <Link href="/signup" className="cta">{cta}<Icon name="right" size={24} /></Link>
      </div> : <div className="front-card">
        <div className="front-card-top"><span>{question.subject}, grade 2</span><TrailPips progress={atStep(steps)} /></div>
        <h2 ref={heading} tabIndex={-1}>{question.prompt}</h2>
        <div className="front-answers" role="group" aria-label="Choose your answer">{question.choices.map((choice, i) => <button key={choice} type="button" aria-pressed={picked === i} aria-disabled={right} className={picked === i ? (right ? "is-correct" : "try-again") : ""} onClick={() => choose(i)}>{choice}</button>)}</div>
        <p role="status" className="front-hint">{picked === null ? (index ? `${CHEST_EVERY - index} more to open the chest.` : "Answer three to open this chest.") : right ? question.why : question.hint}</p>
      </div>}
    </div>
  </section>;
}
