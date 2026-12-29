import { CatmullRomCurve3, Vector3 } from "three";
import { smooth } from "../park/site";

/** Half the width of the road, and of the painted curb beside it. */
export const HALF = 5.6;
export const CURB = 0.9;
/** Where the ground ends for a car. */
export const EDGE = 128;

/** The line of the road, start first: a figure eight that crosses over itself on a bridge. */
const LINE: [number, number, number][] = [
  [-36, 0, 64], [-8, 0, 65], [24, 0, 65], [58, 0, 56], [76, 0.4, 28], [64, 0.2, 0], [36, 0, -9], [8, 0, -10], [-24, 0, -13], [-54, 0, -28],
  [-72, 0.6, -56], [-58, 0.8, -84], [-28, 0.4, -88], [0, 0.3, -70], [11, 2.6, -40], [15, 6.4, -10], [8, 3.4, 13], [-14, 0.5, 25], [-42, 0, 22], [-70, 0, 24], [-87, 0, 44], [-68, 0, 64],
];
const curve = new CatmullRomCurve3(LINE.map(([x, y, z]) => new Vector3(x, y, z)), true, "centripetal");
/** One place every meter, more or less. */
export const COUNT = Math.round(curve.getLength());
export const LENGTH = curve.getLength();
const spots = curve.getSpacedPoints(COUNT).slice(0, COUNT);
export const wrapIndex = (i: number) => ((Math.round(i) % COUNT) + COUNT) % COUNT;
export const turnTo = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

const soften = (values: number[], reach: number) => values.map((_, i) => { let sum = 0; for (let k = -reach; k <= reach; k++) sum += values[wrapIndex(i + k)]; return sum / (reach * 2 + 1); });
const yaws = spots.map((_, i) => { const a = spots[wrapIndex(i - 1)]; const b = spots[wrapIndex(i + 1)]; return Math.atan2(b.x - a.x, b.z - a.z); });
/** Radians per meter. More than 0 turns left. */
export const bends = soften(yaws.map((yaw, i) => turnTo(yaws[wrapIndex(i - 1)], yaws[wrapIndex(i + 1)]) / 2), 4);
/** The outside of a turn is higher. */
const banks = soften(bends.map((bend) => Math.max(-0.13, Math.min(0.13, bend * 3))), 6);
const heights = soften(spots.map((p) => Math.max(0, p.y)), 5);
/** The road stands on pillars here, between walls. */
const HIGH = 1.9;
/** Whoever is this far below the road drives under it. */
export const UNDER = 1;
export const isBridge = (i: number) => heights[wrapIndex(i)] > HIGH;

/** How far from the middle a car can go: up to the walls of the bridge, and in a race up to the curb. Close to the bridge it narrows bit by bit. */
const narrow = [false, true].map((race) => spots.map((_, i) => { let room = race ? HALF + 0.9 : Infinity; for (let k = -16; k <= 16; k++) if (isBridge(i + k)) room = Math.min(room, HALF - 0.45 + Math.abs(k) * 0.12); return room; }));
export const wallAt = (i: number, race: boolean) => narrow[race ? 1 : 0][wrapIndex(i)];

export type RoadPoint = { x: number; y: number; z: number; yaw: number; bend: number; bank: number };
/** The middle of the road, any number of meters from the start. */
export function roadAt(s: number): RoadPoint {
  const at = (((s / LENGTH) * COUNT) % COUNT + COUNT) % COUNT;
  const i = Math.floor(at);
  const j = (i + 1) % COUNT;
  const t = at - i;
  const mix = (a: number, b: number) => a + (b - a) * t;
  return { x: mix(spots[i].x, spots[j].x), y: mix(heights[i], heights[j]), z: mix(spots[i].z, spots[j].z), yaw: yaws[i] + turnTo(yaws[i], yaws[j]) * t, bend: mix(bends[i], bends[j]), bank: mix(banks[i], banks[j]) };
}
/** A place beside the middle, `lat` meters to the right. */
export function beside(s: number, lat: number, lift = 0): [number, number, number] {
  const { x, y, z, yaw, bank } = roadAt(s);
  return [x - Math.cos(yaw) * lat, y + bank * Math.max(-HALF - CURB, Math.min(HALF + CURB, lat)) + lift, z + Math.sin(yaw) * lat];
}

export type Near = { index: number; s: number; lat: number; far: number };
/** The place of the road nearest to a spot. With `from`, it looks only a few meters around it, so a car on the bridge never falls onto the road below. */
export function nearest(x: number, z: number, from?: number, y?: number): Near {
  let index = 0;
  let best = Infinity;
  const look = (i: number) => { const p = spots[i]; const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; index = i; } };
  if (from !== undefined) for (let k = -9; k <= 9; k++) look(wrapIndex(from + k));
  else for (let i = 0; i < COUNT; i++) if (y === undefined ? !isBridge(i) : heights[i] - y < UNDER && y - heights[i] < 2.4) look(i);
  const p = spots[index];
  const yaw = yaws[index];
  const dx = x - p.x;
  const dz = z - p.z;
  return { index, s: ((index + dx * Math.sin(yaw) + dz * Math.cos(yaw)) / COUNT) * LENGTH, lat: -dx * Math.cos(yaw) + dz * Math.sin(yaw), far: Math.sqrt(best) };
}

/* ---- Ramps on the grass to jump from --------------------------------------------------- */
export const RAMPS = [
  { x: -46, z: -1, yaw: Math.PI / 2, wide: 6, long: 9, high: 2.3 },
  { x: 42, z: 30, yaw: 0.2, wide: 6, long: 9, high: 2.3 },
  { x: -34, z: -56, yaw: -2.3, wide: 7, long: 10, high: 3 },
];
function rampAt(x: number, z: number) {
  for (const { x: rx, z: rz, yaw, wide, long, high } of RAMPS) {
    const along = (x - rx) * Math.sin(yaw) + (z - rz) * Math.cos(yaw);
    const across = -(x - rx) * Math.cos(yaw) + (z - rz) * Math.sin(yaw);
    if (Math.abs(across) < wide / 2 && Math.abs(along) < long / 2) return { rise: ((along / long + 0.5) ** 1.35) * high };
  }
  return null;
}

/* ---- The ground ------------------------------------------------------------------------- */
const CELL = 2.5;
const SIDE = 150;
const ACROSS = (SIDE * 2) / CELL + 1;
function shape(x: number, z: number) {
  const r = Math.hypot(x, z);
  const a = Math.atan2(x, z);
  const rolls = 0.55 * Math.sin(x * 0.06 + 1) * Math.cos(z * 0.055) + 0.2 * Math.sin(x * 0.17) * Math.sin(z * 0.15);
  const hills = smooth(112, 150, r) * (9 + 4 * Math.sin(a * 5 + 0.6) + 2.5 * Math.sin(a * 9 + 2));
  const near = nearest(x, z);
  const lat = Math.abs(near.lat) < near.far ? near.lat : near.far;
  const out = Math.max(0, near.far - HALF - CURB);
  // Level with the road beside it, a little lower under it, and free to roll farther off.
  const [, road] = beside(near.s, Math.sign(near.lat) * Math.min(Math.abs(lat), HALF + CURB));
  const under = near.far < HALF + CURB - 0.4 ? 0.5 : 0.07;
  const free = smooth(0.5, 13, out);
  return (road - under) * (1 - free) + (rolls + hills) * free;
}
let grid: Float32Array | null = null;
/** Heights of the ground, worked out once. */
export function ground() {
  if (grid) return grid;
  grid = new Float32Array(ACROSS * ACROSS);
  for (let j = 0; j < ACROSS; j++) for (let i = 0; i < ACROSS; i++) grid[j * ACROSS + i] = shape(i * CELL - SIDE, j * CELL - SIDE);
  return grid;
}
export const GROUND = { cell: CELL, side: SIDE, across: ACROSS };
export function terrain(x: number, z: number) {
  const all = ground();
  const u = Math.max(0, Math.min(ACROSS - 1.001, (x + SIDE) / CELL));
  const v = Math.max(0, Math.min(ACROSS - 1.001, (z + SIDE) / CELL));
  const i = Math.floor(u);
  const j = Math.floor(v);
  const [a, b] = [u - i, v - j];
  const at = (m: number, n: number) => all[n * ACROSS + m];
  return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
}
/** What a wheel stands on. */
export function floor(x: number, z: number, near: Near) {
  if (Math.abs(near.lat) <= HALF + CURB && near.far <= HALF + CURB + 1) return beside(near.s, near.lat)[1];
  const ramp = rampAt(x, z);
  const land = terrain(x, z) + (ramp ? ramp.rise : 0);
  // From the curb down to the grass, or up to it, over the width of a car.
  const out = Math.min(Math.abs(near.lat), near.far + 0.2) - HALF - CURB;
  if (out >= 2.2 || isBridge(near.index)) return land;
  const curb = beside(near.s, Math.sign(near.lat) * (HALF + CURB))[1];
  return Math.abs(curb - land) > 1.2 ? land : land + (curb - land) * (1 - smooth(0, 2.2, Math.max(0, out)));
}
