/**
 * The race car a child builds. Two colors and the first car are free, and the rest is bought once with the
 * tokens a child gets for right answers. Names and prices are repeated in the database
 * (supabase/migrations/20261229050000_race_shop.sql), and the database has the last word.
 */
export type Slot = "body" | "paint" | "stripe" | "wheels" | "wing";
export type Boost = "engine" | "tires" | "turbo";
export type RaceLook = Record<Slot, string>;
export type RacePart = { id: string; name: string; price: number; color?: string };

export const PARTS: Record<Slot, RacePart[]> = {
  paint: [
    { id: "red", name: "Red", price: 0, color: "#e5322d" },
    { id: "blue", name: "Blue", price: 0, color: "#1f62e6" },
    { id: "yellow", name: "Yellow", price: 10, color: "#ffcb05" },
    { id: "green", name: "Green", price: 10, color: "#21a34d" },
    { id: "pink", name: "Pink", price: 10, color: "#f0569b" },
    { id: "purple", name: "Purple", price: 10, color: "#7a45d6" },
    { id: "orange", name: "Orange", price: 10, color: "#f47a1c" },
    { id: "white", name: "White", price: 10, color: "#eef1f6" },
    { id: "black", name: "Midnight", price: 20, color: "#1d2130" },
    { id: "silver", name: "Silver", price: 30, color: "#b9c2cd" },
    { id: "gold", name: "Gold", price: 40, color: "#f2b632" },
  ],
  stripe: [
    { id: "none", name: "Plain", price: 0 },
    { id: "lines", name: "Racing stripes", price: 15 },
    { id: "star", name: "Stars", price: 20 },
    { id: "bolt", name: "Lightning", price: 20 },
    { id: "flames", name: "Flames", price: 25 },
  ],
  wheels: [
    { id: "steel", name: "Steel wheels", price: 0 },
    { id: "red", name: "Red wheels", price: 10 },
    { id: "gold", name: "Gold wheels", price: 20 },
    { id: "glow", name: "Glow wheels", price: 30 },
  ],
  wing: [
    { id: "none", name: "No wing", price: 0 },
    { id: "small", name: "Small wing", price: 15 },
    { id: "big", name: "Big wing", price: 25 },
  ],
  body: [
    { id: "roadster", name: "Roadster", price: 0 },
    { id: "formula", name: "Formula car", price: 60 },
    { id: "rocket", name: "Rocket car", price: 90 },
  ],
};
/** Three steps each, one after the other. */
export const LEVELS = 3;
export const LEVEL_PRICES = [15, 30, 45];
export const BOOSTS: { id: Boost; name: string; does: string }[] = [
  { id: "engine", name: "Engine", does: "Go faster" },
  { id: "tires", name: "Tires", does: "Zoom through turns" },
  { id: "turbo", name: "Turbo", does: "Longer turbo" },
];
export const FIRST_LOOK: RaceLook = { body: "roadster", paint: "red", stripe: "none", wheels: "steel", wing: "none" };

/** What the database keeps: everything bought ("stripe-star", "engine-2"), how the car looks, and the best cup won, 0 to 3. */
export type RaceGarage = { balance: number; owned: string[]; look: RaceLook; cup: number };
export const levelOf = (owned: string[], boost: Boost) => { let level = 0; while (level < LEVELS && owned.includes(`${boost}-${level + 1}`)) level++; return level; };
export const owns = (owned: string[], slot: Slot, id: string) => PARTS[slot].some((part) => part.id === id && (!part.price || owned.includes(`${slot}-${id}`)));
/** The look with every part the child does not own put back to the one in `last`, or to the free one. */
export const paidLook = (look: RaceLook, owned: string[], last = FIRST_LOOK) => Object.fromEntries((Object.keys(look) as Slot[]).map((slot) => [slot, [look, last, FIRST_LOOK].find((from) => owns(owned, slot, from[slot]))![slot]])) as RaceLook;
/** Keeps only what exists, so an old or broken look still gives a car. */
export function readLook(data: unknown): RaceLook {
  const given = (data ?? {}) as Partial<RaceLook>;
  return Object.fromEntries((Object.keys(PARTS) as Slot[]).map((slot) => [slot, PARTS[slot].some((part) => part.id === given[slot]) ? given[slot] : FIRST_LOOK[slot]])) as RaceLook;
}
export function readGarage(data: unknown): RaceGarage | null {
  const { balance, owned, look, cup } = (data ?? {}) as Partial<RaceGarage>;
  if (!Number.isFinite(balance) || !Array.isArray(owned)) return null;
  return { balance: balance!, owned, look: readLook(look), cup: Math.max(0, Math.min(CUPS.length, cup ?? 0)) };
}
export const priceOf = (part: string) => {
  const [kind, id] = part.split("-");
  return kind in PARTS ? PARTS[kind as Slot].find((other) => other.id === id)?.price ?? 0 : LEVEL_PRICES[Number(id) - 1];
};

/** Three cups. Winning one opens the next. The first can be won with the car every child starts with. */
export const CUPS = [
  { name: "Sunny Cup", color: "#c97b3a", top: [20.6, 24.2], grip: 14.2 },
  { name: "Thunder Cup", color: "#aeb9c6", top: [24.6, 27.8], grip: 18.4 },
  { name: "Champion Cup", color: "#f0b429", top: [28.4, 32], grip: 25.4 },
];
export const LAPS = 2;
export const RACERS = 6;
export const ordinal = (n: number) => `${n}${["th", "st", "nd", "rd"][n] ?? "th"}`;

/** Meters per second, sideways grip, and seconds. */
export const carPower = (owned: string[]) => {
  const [engine, tires, turbo] = (["engine", "tires", "turbo"] as const).map((boost) => levelOf(owned, boost));
  return { top: 22.5 + engine * 2.8, push: 9 + engine * 2.2, grip: 13 + tires * 4.6, grass: 0.5 + tires * 0.13, turbo: 1.7 + turbo * 0.6, refill: 10 - turbo * 1.6 };
};
export type CarPower = ReturnType<typeof carPower>;
