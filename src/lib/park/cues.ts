/**
 * How the practice screens tell the park what just happened. The screens only
 * send cues; they never touch 3D code, so a device without the park simply has
 * nobody listening. A park that opens late asks for `parkState()` and catches up.
 */
export type ParkCue =
  /** A round is getting ready. */
  | { type: "gather" }
  /** A new question is on the screen: walk to its spot in the park. */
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
