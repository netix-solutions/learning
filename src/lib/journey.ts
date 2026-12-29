/**
 * The adventure: a trail through seven lands. A step takes a few right answers, more
 * of them in the higher grades, and a miss that was worked out counts for half. A chest
 * waits every third step, and the twelfth opens the next land once the child gets most
 * answers right. Past the last land the trail starts again under a new sky.
 *
 * The server counts all of it from the saved work (see journey_progress in
 * supabase/migrations). Everything a child has unlocked follows from the steps, so
 * nothing here can be lost or fall out of step.
 */
export const LAND_STEPS = 12;
export const CHEST_EVERY = 3;
export const CHEST_TOKENS = 3;

export type LandId = "park" | "trains" | "beach" | "dinos" | "candy" | "snow" | "space";
export type Land = {
  id: LandId;
  name: string;
  /** What the three chests hold: new things to ride and play with in this land. */
  treasures: [string, string, string];
  color: string;
};
export const LANDS: Land[] = [
  { id: "park", name: "Sunny Park", treasures: ["Bubble machine", "Trampoline", "Hot-air balloon"], color: "#79cf4b" },
  { id: "trains", name: "Railway Junction", treasures: ["Handcar", "Bullet train", "Engine driver’s seat"], color: "#5f95ff" },
  { id: "beach", name: "Sandy Shore", treasures: ["Sandcastle drum", "Whale spout", "Pirate ship swing"], color: "#ffd98a" },
  { id: "dinos", name: "Dinosaur Valley", treasures: ["Hatching egg", "Dino slide", "Flying reptile ride"], color: "#4fb35a" },
  { id: "candy", name: "Sweet Town", treasures: ["Jelly bouncer", "Gumball machine", "Donut wheel"], color: "#ff9cc6" },
  { id: "snow", name: "Snowy Peaks", treasures: ["Snowball cannon", "Ice slide", "Sleigh ride"], color: "#bfe6ff" },
  { id: "space", name: "Star Station", treasures: ["Moon bouncer", "Planet spinner", "Rocket ride"], color: "#8f7bff" },
];
/** The light changes each time the whole trail is finished. */
export const SKIES = ["day", "sunset", "night"] as const;
export type SkyTime = (typeof SKIES)[number];

export type Place = { steps: number; lap: number; land: number; stop: number; sky: SkyTime };
export function placeAt(steps: number): Place {
  const safe = Math.max(0, Math.floor(steps) || 0);
  const lands = Math.floor(safe / LAND_STEPS);
  const lap = Math.floor(lands / LANDS.length);
  return { steps: safe, lap, land: lands % LANDS.length, stop: safe % LAND_STEPS, sky: SKIES[lap % SKIES.length] };
}
/** How many lands the child has set foot in: 1 to 7. */
export const landsOpen = (steps: number) => Math.min(LANDS.length, Math.floor(Math.max(0, steps) / LAND_STEPS) + 1);
/** How many of a land's three chests are open. */
export function chestsOpen(steps: number, land: number) {
  const into = steps - land * LAND_STEPS;
  return Math.max(0, Math.min(3, Math.floor(into / CHEST_EVERY)));
}

export type Find = { kind: "treasure" | "land" | "tokens"; name: string; land: number; chest: number };
/** What reaching this step gives. Null for an ordinary step. */
export function findAt(step: number): Find | null {
  if (step <= 0 || step % CHEST_EVERY) return null;
  const { land, stop, lap } = placeAt(step);
  if (stop === 0) return { kind: "land", name: LANDS[land].name, land, chest: 0 };
  const chest = stop / CHEST_EVERY;
  // The toys of a land are found once. On later trips its chests hold tokens.
  return lap ? { kind: "tokens", name: `${CHEST_TOKENS} tokens`, land, chest } : { kind: "treasure", name: LANDS[land].treasures[chest - 1], land, chest };
}
/** The next thing to look forward to, and how many steps away it is. */
export function nextFind(steps: number) {
  const left = CHEST_EVERY - (placeAt(steps).steps % CHEST_EVERY);
  return { left, find: findAt(placeAt(steps).steps + left)! };
}

/** Points in one step. */
export const STEP_POINTS = 24;
/** How far a child is, as the server counted it. */
export type Progress = {
  steps: number;
  /** Points toward the next step, up to STEP_POINTS. */
  part: number;
  /** Points one right answer gives in the child's grade. */
  each: number;
  /** Waiting at the gate of the next land: `need` of the last ten answers have to be right on the first try. */
  gate: { right: number; need: number } | null;
};
/** Standing exactly on a step, in grade 2. */
export const atStep = (steps: number): Progress => ({ steps, part: 0, each: 8, gate: null });
/** Reads what get_my_journey answered. A database that only counts steps gives one for each right answer. */
export function readProgress(data: unknown): Progress | null {
  const { steps, part = 0, each = STEP_POINTS, gate = null } = (data ?? {}) as Partial<Progress>;
  return Number.isFinite(steps) ? { steps: steps!, part, each, gate } : null;
}
/** Right answers still needed to reach a step. */
export const answersTo = (progress: Progress, step: number) =>
  Math.max(0, Math.ceil(((step - progress.steps) * STEP_POINTS - progress.part) / progress.each));
export const moreAnswers = (count: number) => `${count} more right ${count === 1 ? "answer" : "answers"}`;
export function nextFindWords(progress: Progress) {
  const { left, find } = nextFind(progress.steps);
  if (progress.gate) return `${progress.gate.right} of ${progress.gate.need} right on the first try to open ${find.name}`;
  return `${moreAnswers(answersTo(progress, progress.steps + left))} to ${find.kind === "land" ? find.name : "a treasure chest"}`;
}

export type Journey = Progress & {
  /** The child's own picture, which picks the figure that walks the trail. */
  avatar: string;
  /** Pictures of the friends the child brought along, longest first. */
  friends: string[];
};
export const NEW_JOURNEY: Journey = { ...atStep(0), avatar: "fox", friends: [] };

/** Characters with a 3D figure in public/figures. */
const FIGURES = new Set(
  ("fox panda monkey lion tiger frog octopus unicorn dog cat turtle penguin owl bee dino whale koala bunny bear pig superhero starhero astronaut doctor chef firefighter police scientist artist robot ninja wizard pirate alien knight " +
  "astro-cat dino-rex mermaid-star robo-buddy unicorn-sparkle ninja-frog surf-shark wizard-owl pirate-parrot dragon-ember space-pup queen-bee slither-sam shelly-turtle pete-pelican gecko-splash bella-butterfly flo-flamingo ollie-octopus luna-sloth rascal-raccoon gator-gus dottie-dolphin sunny-seaturtle manny-manatee florida-panther popsicle-yeti sandy-crab snorkel-puppy").split(" "),
);
/** An avatar is an id such as "fox", or the picture of a shop character such as "/shop/astro-cat.png". */
export const figureFor = (avatar: string | null | undefined) => (hasFigure(avatar) ? figureId(avatar) : "fox");
const figureId = (avatar: string | null | undefined) => avatar?.split("/").pop()?.replace(/\.\w+$/, "") ?? "";
export const hasFigure = (avatar: string | null | undefined) => FIGURES.has(figureId(avatar));

/** How many friends fit on the trail behind a child. */
export const MOST_FRIENDS = 3;
/** The figures that walk along. A friend who looks just like the child waits at home. */
export function companions({ avatar, friends }: Journey) {
  const own = figureFor(avatar);
  return [...new Set(friends.filter(hasFigure).map(figureId))].filter((figure) => figure !== own).slice(-MOST_FRIENDS);
}
