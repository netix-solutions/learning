import { findAt, NEW_JOURNEY, type Find, type Journey } from "@/lib/journey";

/**
 * How the screens tell the 3D world what just happened. They only send cues and
 * never touch 3D code, so a device without the world simply has nobody listening.
 * A world that opens late asks for `parkState()` and catches up.
 */
export type ParkCue =
  /** A round is getting ready. */
  | { type: "gather" }
  /** A new question is on the screen. */
  | { type: "question"; index: number }
  /** An answer was chosen and is being checked. */
  | { type: "pick" }
  | { type: "right"; streak: number }
  | { type: "miss" }
  /** The short lesson after a miss is open. */
  | { type: "lesson" }
  /** The child worked out a question they first missed. */
  | { type: "fixed" }
  /** The round is over. */
  | { type: "finish" };

export type ParkState = { stage: "gather" | "round" | "finish"; index: number };

const listeners = new Set<(cue: ParkCue) => void>();
let state: ParkState = { stage: "gather", index: 0 };

export function parkCue(cue: ParkCue) {
  if (cue.type === "gather") state = { stage: "gather", index: 0 };
  else if (cue.type === "question") state = { stage: "round", index: cue.index };
  else if (cue.type === "finish") state = { ...state, stage: "finish" };
  listeners.forEach((listener) => listener(cue));
}
export const parkState = () => state;
export function onParkCue(listener: (cue: ParkCue) => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/* ---- Where the child is on the trail ------------------------------------------------- */
let journey: Journey = NEW_JOURNEY;
const watchers = new Set<() => void>();
export const journeyNow = () => journey;
export const newJourney = () => NEW_JOURNEY;
export function setJourney(next: Partial<Journey>) {
  journey = { ...journey, ...next };
  watchers.forEach((watch) => watch());
}
export function onJourney(watch: () => void) {
  watchers.add(watch);
  return () => { watchers.delete(watch); };
}

/* ---- Moving along it ------------------------------------------------------------------- */
type Traveler = (steps: number) => Promise<void>;
let traveler: Traveler | null = null;
export function setTraveler(next: Traveler | null) { traveler = next; }

let found: Find | null = null;
const finders = new Set<() => void>();
export const foundNow = () => found;
export const nothingFound = () => null;
export function onFound(watch: () => void) {
  finders.add(watch);
  return () => { finders.delete(watch); };
}
/** Announces a find on the screen, or takes the announcement down. */
export function showFind(find: Find | null) {
  if (find === found) return;
  found = find;
  finders.forEach((watch) => watch());
}

/** Longest a trip may hold up the next question, in milliseconds. */
const PATIENCE = 14_000;
const WITHOUT_WORLD = 1900;
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
/** One step along the trail. Settles when the child's character has arrived. */
export async function travel() {
  const steps = journey.steps + 1;
  setJourney({ steps });
  if (traveler) await Promise.race([traveler(steps), wait(PATIENCE)]);
  else {
    // No 3D on this device: the find is still announced.
    const find = findAt(steps);
    if (find) { showFind(find); await wait(WITHOUT_WORLD); }
  }
  showFind(null);
}
