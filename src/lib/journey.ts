/**
 * The adventure: a trail through seven lands. Every right answer, and every miss a
 * child works out, is one step. A chest waits every third step, and the twelfth
 * opens the next land. Past the last land the trail starts again under a new sky.
 *
 * Everything a child has unlocked follows from one number, the steps the server
 * counted (see get_my_journey), so nothing here can be lost or fall out of step.
 */
export const LAND_STEPS = 12;
export const CHEST_EVERY = 3;
export const CHEST_TOKENS = 3;

export type LandId = "park" | "trains" | "beach" | "dinos" | "candy" | "snow" | "space";
export type Land = {
  id: LandId;
  name: string;
  /** Who lives there, and comes along once the child arrives. */
  buddy: { name: string; figure: string };
  /** What the three chests hold: new things to ride and play with in this land. */
  treasures: [string, string, string];
  color: string;
};
export const LANDS: Land[] = [
  { id: "park", name: "Sunny Park", buddy: { name: "Clover the bunny", figure: "bunny" }, treasures: ["Bubble machine", "Trampoline", "Hot-air balloon"], color: "#79cf4b" },
  { id: "trains", name: "Railway Junction", buddy: { name: "Casey the raccoon", figure: "rascal-raccoon" }, treasures: ["Handcar", "Bullet train", "Engine driver’s seat"], color: "#5f95ff" },
  { id: "beach", name: "Sandy Shore", buddy: { name: "Shelly the turtle", figure: "shelly-turtle" }, treasures: ["Sandcastle drum", "Whale spout", "Pirate ship swing"], color: "#ffd98a" },
  { id: "dinos", name: "Dinosaur Valley", buddy: { name: "Rex the dinosaur", figure: "dino-rex" }, treasures: ["Hatching egg", "Dino slide", "Flying reptile ride"], color: "#4fb35a" },
  { id: "candy", name: "Sweet Town", buddy: { name: "Rusty the fox", figure: "fox" }, treasures: ["Jelly bouncer", "Gumball machine", "Donut wheel"], color: "#ff9cc6" },
  { id: "snow", name: "Snowy Peaks", buddy: { name: "Pip the penguin", figure: "penguin" }, treasures: ["Snowball cannon", "Ice slide", "Sleigh ride"], color: "#bfe6ff" },
  { id: "space", name: "Star Station", buddy: { name: "Zib the alien", figure: "alien" }, treasures: ["Moon bouncer", "Planet spinner", "Rocket ride"], color: "#8f7bff" },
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
export function nextFindWords(steps: number) {
  const { left, find } = nextFind(steps);
  return `${left} more right ${left === 1 ? "answer" : "answers"} to ${find.kind === "land" ? find.name : "a treasure chest"}`;
}

export type Journey = {
  steps: number;
  /** The child's own picture, which picks the figure that walks the trail. */
  avatar: string;
  characters: string[];
  dinosaurs: string[];
  treats: string[];
  engine: string;
  cars: string[];
  flowers: number;
};
export const NEW_JOURNEY: Journey = { steps: 0, avatar: "fox", characters: [], dinosaurs: [], treats: [], engine: "engine", cars: [], flowers: 0 };

/** Characters with a 3D figure in public/toys3d. */
const FIGURES = new Set(
  ("fox panda monkey lion tiger frog octopus unicorn dog cat turtle penguin owl bee dino whale koala bunny bear pig superhero starhero astronaut doctor chef firefighter police scientist artist robot ninja wizard pirate alien knight " +
  "astro-cat dino-rex mermaid-star robo-buddy unicorn-sparkle ninja-frog surf-shark wizard-owl pirate-parrot dragon-ember space-pup queen-bee slither-sam shelly-turtle pete-pelican gecko-splash bella-butterfly flo-flamingo ollie-octopus luna-sloth rascal-raccoon gator-gus dottie-dolphin sunny-seaturtle manny-manatee florida-panther popsicle-yeti sandy-crab snorkel-puppy").split(" "),
);
/** An avatar is an id such as "fox", or the picture of a shop character such as "/shop/astro-cat.png". */
export function figureFor(avatar: string | null | undefined) {
  const id = avatar?.split("/").pop()?.replace(/\.\w+$/, "") ?? "";
  return FIGURES.has(id) ? id : "fox";
}
