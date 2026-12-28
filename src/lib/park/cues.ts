import { findAt, landsOpen, NEW_JOURNEY, placeAt, STEP_POINTS, type Find, type Journey, type Progress } from "@/lib/journey";
import { stayIn, stayOf } from "./stay";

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
/** Puts the child on the trail where the server says they are. A saved step is never taken back on this device. */
let walker = "";
export function beginJourney(who: string, progress: Progress, avatar: string, friends: string[]) {
  const further = who === walker && journey.steps * STEP_POINTS + journey.part > progress.steps * STEP_POINTS + progress.part;
  setJourney(further ? { avatar, friends } : { ...progress, avatar, friends });
  ahead = null;
  walker = who;
  known.forEach((tell) => tell());
  known = [];
}
/** Who is playing on this device right now. */
export const whoNow = () => walker;
let known: (() => void)[] = [];
/** Settles once a screen has said who is playing, so the world opens at the right place. */
export const journeyKnown = () => new Promise<void>((done) => { if (walker) done(); else known.push(done); });
export function onJourney(watch: () => void) {
  watchers.add(watch);
  return () => { watchers.delete(watch); };
}

/** The land a child is in: the one they picked, or the newest one. */
export function landOf(who: string, steps: number) {
  const stay = stayOf(who);
  return stay !== null && stay < landsOpen(steps) ? stay : placeAt(steps).land;
}
export const hereNow = () => landOf(walker, journey.steps);
export const hereAtStart = () => 0;
/** Moves the child to an open land, where they stay until they pick another. */
export function goTo(land: number) {
  stayIn(walker, land);
  watchers.forEach((watch) => watch());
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
/** How long a find stays up when there is no trip to watch. */
export const WITHOUT_WORLD = 1900;
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
/** What the server counted last, when the child's character still has to walk there. */
let ahead: Progress | null = null;
/** The server counted an answer. The trail fills up now, and the character sets off with `walkOn()`. */
export function learned(progress: Progress) {
  if (progress.steps < journey.steps) return;
  ahead = progress;
  setJourney(progress.steps > journey.steps ? { part: STEP_POINTS, gate: null } : progress);
}
/** Walks to where the server says the child is. Often that is right here. */
export async function walkOn() {
  while (ahead && ahead.steps > journey.steps) await travel();
  if (ahead) setJourney(ahead);
  ahead = null;
}
/** One step along the trail. Settles when the child's character has arrived. The page stays clear until `arrived()`. */
async function travel() {
  const steps = journey.steps + 1;
  // A new land is an offer. Until the child takes it, they stay where they are.
  if (findAt(steps)?.kind === "land") stayIn(walker, hereNow());
  setJourney({ steps, part: 0, gate: null });
  if (traveler || findAt(steps)) document.documentElement.dataset.traveling = "";
  if (traveler) await Promise.race([traveler(steps), wait(PATIENCE)]);
  else {
    // No 3D on this device: the find is still announced.
    const find = findAt(steps);
    if (find) { showFind(find); await wait(WITHOUT_WORLD); }
  }
  showFind(null);
}

/** The next question may come back on the screen. */
export function arrived() { delete document.documentElement.dataset.traveling; }
