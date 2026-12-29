/**
 * Everything a young wizard can learn, wear and find. Two spells and the first clothes are free, and the
 * rest is bought once with the tokens a child gets for right answers. Names and prices are repeated in the
 * database (supabase/migrations/20261229120000_wizard_world.sql), and the database has the last word.
 */
export const WORLD_NAME = "Wizard World";
export const CASTLE_NAME = "Lantern Hill Castle";

export type SpellId =
  | "spark" | "glow" | "bubbles" | "paint" | "float" | "bloom" | "dance" | "frost" | "frog" | "giant" | "fireworks" | "dragon"
  | "moon" | "butterflies" | "leap" | "tiny";
export type Spell = {
  id: SpellId; name: string;
  /** What it does, in words a child knows. */
  does: string;
  price: number;
  /** The light that flies from the wand. */
  color: string; light: string;
  /** Flies to something. The others happen to the child, or all around. */
  aims: boolean;
  /** Seconds until the wand is ready again. */
  rest: number;
  /** Written in one of the hidden spell books, never sold. */
  secret?: boolean;
};
export const SPELLS: Spell[] = [
  { id: "spark", name: "Spark", does: "Zap a target!", price: 0, color: "#ffb01f", light: "#fff2b0", aims: true, rest: 0.45 },
  { id: "glow", name: "Glow", does: "Light up lanterns", price: 0, color: "#ffd85a", light: "#fffbe0", aims: false, rest: 1.2 },
  { id: "bubbles", name: "Bubbles", does: "Catch things in a bubble", price: 10, color: "#4fc8ff", light: "#e2f8ff", aims: true, rest: 0.8 },
  { id: "paint", name: "Paint", does: "Change a color", price: 15, color: "#ff5fa8", light: "#ffd9ea", aims: true, rest: 0.5 },
  { id: "float", name: "Float", does: "Lift things into the air", price: 15, color: "#9a7bff", light: "#e9e2ff", aims: true, rest: 0.7 },
  { id: "bloom", name: "Bloom", does: "Grow giant flowers", price: 20, color: "#4fcf5c", light: "#e0ffd9", aims: true, rest: 0.9 },
  { id: "dance", name: "Dance", does: "Everybody dances!", price: 20, color: "#ff7a3d", light: "#ffe3d2", aims: false, rest: 2 },
  { id: "frost", name: "Frost", does: "Freeze things in ice", price: 25, color: "#5fd6f2", light: "#effdff", aims: true, rest: 0.8 },
  { id: "frog", name: "Frog", does: "Turn things into frogs", price: 30, color: "#62c93a", light: "#e5ffcf", aims: true, rest: 0.8 },
  { id: "giant", name: "Giant", does: "Grow very, very big", price: 35, color: "#ff8f2a", light: "#ffe9c9", aims: false, rest: 2 },
  { id: "fireworks", name: "Fireworks", does: "Light up the sky", price: 45, color: "#f0476b", light: "#ffe0e6", aims: false, rest: 1.2 },
  { id: "dragon", name: "Star dragon", does: "Call a dragon of light", price: 80, color: "#37d3d6", light: "#e0ffff", aims: false, rest: 6 },
  { id: "moon", name: "Moonlight", does: "Turn day into night", price: 0, color: "#7f9cff", light: "#eef1ff", aims: false, rest: 2, secret: true },
  { id: "butterflies", name: "Butterflies", does: "Call a cloud of butterflies", price: 0, color: "#ff8fd0", light: "#fff0fa", aims: false, rest: 1.5, secret: true },
  { id: "leap", name: "Moon jump", does: "Jump as high as a house", price: 0, color: "#6fe0b0", light: "#e8fff5", aims: false, rest: 1, secret: true },
  { id: "tiny", name: "Tiny", does: "Shrink as small as a mouse", price: 0, color: "#c48bff", light: "#f5eaff", aims: false, rest: 2, secret: true },
];
export const spellOf = (id: SpellId) => SPELLS.find((spell) => spell.id === id)!;

export type WizardSlot = "robe" | "hat" | "wand" | "broom";
export type WizardLook = Record<WizardSlot, string>;
export type WizardItem = { id: string; name: string; price: number; color?: string };
export const WEAR: Record<WizardSlot, WizardItem[]> = {
  robe: [
    { id: "blue", name: "Blue", price: 0, color: "#2f5fd0" },
    { id: "red", name: "Berry", price: 0, color: "#b8304f" },
    { id: "green", name: "Forest", price: 10, color: "#2f8a4f" },
    { id: "purple", name: "Violet", price: 10, color: "#6a3fc0" },
    { id: "orange", name: "Sunset", price: 10, color: "#e0702a" },
    { id: "teal", name: "Lagoon", price: 10, color: "#178f95" },
    { id: "pink", name: "Blossom", price: 10, color: "#e0609a" },
    { id: "stars", name: "Starry night", price: 30, color: "#1f2560" },
    { id: "gold", name: "Golden", price: 40, color: "#e0a526" },
  ],
  hat: [
    { id: "none", name: "No hat", price: 0 },
    { id: "point", name: "Pointy hat", price: 0 },
    { id: "star", name: "Star hat", price: 15 },
    { id: "flower", name: "Flower hat", price: 15 },
    { id: "moon", name: "Moon hat", price: 20 },
    { id: "crown", name: "Crown", price: 30 },
  ],
  wand: [
    { id: "twig", name: "Twig wand", price: 0 },
    { id: "star", name: "Star wand", price: 15 },
    { id: "vine", name: "Vine wand", price: 20 },
    { id: "crystal", name: "Crystal wand", price: 25 },
    { id: "moon", name: "Moon wand", price: 30 },
    { id: "sun", name: "Sun wand", price: 45 },
  ],
  broom: [
    { id: "straw", name: "Straw broom", price: 0 },
    { id: "swift", name: "Swift broom", price: 40 },
    { id: "star", name: "Star broom", price: 75 },
  ],
};
/** Meters per second in the air. */
export const BROOM_SPEED: Record<string, number> = { straw: 11, swift: 14.5, star: 18 };
export const FIRST_LOOK: WizardLook = { robe: "blue", hat: "point", wand: "twig", broom: "straw" };

/* ---- What is hidden ------------------------------------------------------------------ */
export type PuzzleKind = "pattern" | "potion" | "scale" | "number" | "path" | "word";
export type Treasure = {
  id: string; kind: "book" | "chest"; name: string;
  /** Where to look, as a little riddle. */
  hint: string;
  /** One puzzle for each lock. */
  locks: PuzzleKind[];
  x: number; z: number; yaw: number;
  /** How high it stands, when that is not on the ground. */
  y?: number;
  spell?: SpellId;
};
export const TREASURES: Treasure[] = [
  { id: "book-leap", kind: "book", name: "The Book of Jumps", spell: "leap", hint: "It rests where all the castle’s books live.", locks: ["word", "pattern", "potion"], x: 0, z: -68.4, yaw: 0 },
  { id: "book-butterflies", kind: "book", name: "The Book of Wings", spell: "butterflies", hint: "Stones stand in a ring under the forest trees.", locks: ["pattern", "word", "scale"], x: 64, z: -31, yaw: -0.5 },
  { id: "book-tiny", kind: "book", name: "The Book of Small Things", spell: "tiny", hint: "Cross the long bridge over the lake.", locks: ["scale", "path", "word"], x: -54.6, z: -6.6, yaw: 0.2 },
  { id: "book-moon", kind: "book", name: "The Book of the Moon", spell: "moon", hint: "Go up, up, up to the great lantern.", locks: ["path", "number", "pattern"], x: -14, z: -55, yaw: 0.785, y: 31 },
  { id: "chest-village", kind: "chest", name: "Village chest", hint: "Look behind the shops, near the potion pots.", locks: ["potion"], x: -21, z: 50, yaw: 0.6 },
  { id: "chest-meadow", kind: "chest", name: "Meadow chest", hint: "Practice your spells and look past the targets.", locks: ["scale"], x: 60, z: 56, yaw: -2.4 },
  { id: "chest-yard", kind: "chest", name: "Castle chest", hint: "It hides in the castle garden, by the dome.", locks: ["number"], x: 22, z: -44, yaw: -1 },
  { id: "chest-maze", kind: "chest", name: "Maze chest", hint: "Find the middle of the hedge maze.", locks: ["path"], x: -66, z: -43.8, yaw: -1.57 },
  { id: "chest-mushroom", kind: "chest", name: "Mushroom chest", hint: "Giant mushrooms grow all around it.", locks: ["pattern"], x: 82, z: -14, yaw: -1.3 },
  { id: "chest-stream", kind: "chest", name: "Waterside chest", hint: "Follow the stream to the east.", locks: ["word"], x: 80, z: 26, yaw: 0.4 },
  { id: "chest-dragon", kind: "chest", name: "Dragon’s chest", hint: "Somebody big and sleepy guards it.", locks: ["number"], x: -73, z: 44, yaw: 0.9 },
  { id: "chest-hill", kind: "chest", name: "Hidden chest", hint: "It is behind the castle, where nobody looks.", locks: ["potion"], x: 13, z: -86, yaw: 0.2 },
];
export const BOOKS = TREASURES.filter(({ kind }) => kind === "book");
export const CHESTS = TREASURES.filter(({ kind }) => kind === "chest");
/** Every chest holds a star crystal for the castle. Four of them, and then all eight, call a pet. */
export const PETS = [{ at: 4, id: "wisp", name: "Lantern sprite" }, { at: 8, id: "hatchling", name: "Baby dragon" }] as const;
export const crystals = (opened: string[]) => CHESTS.filter(({ id }) => opened.includes(id)).length;
export const petOf = (opened: string[]) => [...PETS].reverse().find(({ at }) => crystals(opened) >= at) ?? null;
export const RINGS = 10;
/** Stars that fell out of the sky, to be found on every visit. */
export const STARS = 20;

/* ---- What the database keeps ----------------------------------------------------------- */
/** Everything bought ("spell-frost", "hat-star"), what the child wears, and which books and chests are open. */
export type WizardBook = { balance: number; owned: string[]; look: WizardLook; opened: string[] };
export const ownsItem = (owned: string[], slot: WizardSlot, id: string) => WEAR[slot].some((item) => item.id === id && (!item.price || owned.includes(`${slot}-${id}`)));
export const knowsSpell = (owned: string[], opened: string[], spell: Spell) =>
  spell.secret ? TREASURES.some((treasure) => treasure.spell === spell.id && opened.includes(treasure.id)) : !spell.price || owned.includes(`spell-${spell.id}`);
export const priceOf = (thing: string) => {
  const [kind, id] = thing.split("-");
  return (kind === "spell" ? SPELLS.find((spell) => spell.id === id) : WEAR[kind as WizardSlot]?.find((item) => item.id === id))?.price ?? 0;
};
/** Keeps only what exists, so an old or broken look still dresses a wizard. */
export function readLook(data: unknown): WizardLook {
  const given = (data ?? {}) as Partial<WizardLook>;
  return Object.fromEntries((Object.keys(WEAR) as WizardSlot[]).map((slot) => [slot, WEAR[slot].some((item) => item.id === given[slot]) ? given[slot] : FIRST_LOOK[slot]])) as WizardLook;
}
export const readOpened = (data: unknown): string[] => (Array.isArray(data) ? TREASURES.map(({ id }) => id).filter((id) => data.includes(id)) : []);
export function readWizard(data: unknown): WizardBook | null {
  const { balance, owned, look, opened } = (data ?? {}) as Partial<WizardBook>;
  if (!Number.isFinite(balance) || !Array.isArray(owned)) return null;
  return { balance: balance!, owned, look: readLook(look), opened: readOpened(opened) };
}
