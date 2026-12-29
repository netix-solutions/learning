import { TAU } from "../park/kit";
import { smooth } from "../park/site";

/**
 * The lie of the land in Wizard World: a castle on a round hill in the north, a lake in the west with a
 * stream running east out of it, a village in the south, and hills all around. x is east, z is south.
 */
export const EDGE = 96;
/** Level of the lake and the stream. */
export const WATER = -0.62;
/** The castle hill: flat on top. */
export const KEEP = { x: 0, z: -46, y: 7, flat: 35, foot: 57 };
export const ISLAND = { x: -54, z: -4, r: 6.4 };
const STREAM = 2.9;
const streamAt = (x: number) => 18 + 3 * Math.sin(x * 0.06);

/** How far it is to the nearest water, in meters. Below zero is in it. */
export function shore(x: number, z: number) {
  const lake = (Math.hypot((x + 50) / 26, (z + 2) / 24) - 1) * 25;
  const stream = x < -34 ? 99 : Math.abs(z - streamAt(x)) - STREAM;
  // Where the stream leaves the lake, the two run together softly.
  const mix = Math.max(0, 1 - Math.abs(lake - stream) / 5);
  const water = Math.min(lake, stream) - mix * mix * 1.2;
  return Math.max(water, ISLAND.r - Math.hypot(x - ISLAND.x, z - ISLAND.z));
}
export function terrain(x: number, z: number) {
  const r = Math.hypot(x, z);
  const a = Math.atan2(x, z);
  const wet = shore(x, z);
  const dry = smooth(0, 11, wet);
  const hill = KEEP.y * (1 - smooth(KEEP.flat, KEEP.foot, Math.hypot(x - KEEP.x, z - KEEP.z)));
  const rolls = 0.55 * Math.sin(x * 0.075 + 1) * Math.cos(z * 0.066) * smooth(12, 30, Math.abs(x)) * smooth(30, 56, Math.hypot(x - KEEP.x, z - KEEP.z));
  const hills = smooth(92, 142, r) * (15 + 6 * Math.sin(a * 5 + 0.6) + 4 * Math.sin(a * 9 + 2) + 2 * Math.sin(a * 17));
  return (hill + rolls + hills) * dry - 1.9 * (1 - smooth(-3.4, 1.3, wet));
}

/** Something round that stops a walker, and a flyer who is lower than its top. */
export type Solid = { x: number; z: number; r: number; top: number; /** Its underside, for what hangs in the sky. */ low?: number };
/** A straight wall between two places. */
export type Wall = { x1: number; z1: number; x2: number; z2: number; half: number; top: number };
/** A floor above the ground. A bridge arches up in its middle, from one end in z to the other. */
export type Deck = { x1: number; x2: number; z1: number; z2: number; y: number; arch: number } | { x: number; z: number; r: number; hole: number; y: number };
/** A roof: whoever flies is over it or under it. */
export type Roof = { x1: number; x2: number; z1: number; z2: number; low: number; high: number };

export const BRIDGES = [
  { x1: -2.5, x2: 2.5, z1: 11.6, z2: 24.6, y: 0.12, arch: 1.35 },
  { x1: 49.8, x2: 54.2, z1: 11.8, z2: 24.4, y: 0.1, arch: 1.2 },
  { x1: ISLAND.x - 1.5, x2: ISLAND.x + 1.5, z1: 0.6, z2: 24.4, y: 0.22, arch: 0.5 },
];

/** Where feet and brooms can be. Everything that is built adds itself here. */
export class Stage {
  readonly solids: Solid[] = [];
  readonly walls: Wall[] = [];
  readonly decks: Deck[] = [...BRIDGES];
  readonly roofs: Roof[] = [];

  /** The floor under somebody whose feet are at `y`. */
  floor(x: number, z: number, y = 0) {
    let best = terrain(x, z);
    for (const deck of this.decks) {
      const at = deckAt(deck, x, z);
      // Nobody walks in the water under a bridge: they are lifted onto it.
      if (at !== null && at > best && (at <= y + 1 || (!("r" in deck) && at <= y + 3 && shore(x, z) < 0.5))) best = at;
    }
    return best;
  }
  private ring(x: number, z: number, y: number) { for (const deck of this.decks) if ("r" in deck && y > deck.y - 1 && y < deck.y + 2.4 && Math.hypot(x - deck.x, z - deck.z) < deck.r + 0.6) return deck; return null; }

  /** Keeps a body of this size out of walls, water and the far hills. `y` is how high its feet are, `flies` whether it is in the air. */
  keep(p: { x: number; z: number }, body: number, y: number, flies = false) {
    const high = flies ? null : this.ring(p.x, p.z, y);
    if (high) {
      // A balcony around a tower: between its wall and its railing.
      const d = Math.hypot(p.x - high.x, p.z - high.z) || 0.01;
      const to = Math.min(high.r - body - 0.3, Math.max(high.hole + body, d));
      p.x = high.x + ((p.x - high.x) / d) * to;
      p.z = high.z + ((p.z - high.z) / d) * to;
      return p;
    }
    // Twice, so that a corner between two walls holds.
    for (let pass = 0; pass < 2; pass++) {
      for (const { x, z, r, top, low } of this.solids) {
        const [dx, dz] = [p.x - x, p.z - z];
        const room = r + body;
        if ((low !== undefined && y < low) || Math.abs(dx) > room || Math.abs(dz) > room || y > top - (flies ? 0.9 : 0)) continue;
        const d = Math.hypot(dx, dz) || 0.001;
        if (d < room) { p.x = x + (dx / d) * room; p.z = z + (dz / d) * room; }
      }
      for (const wall of this.walls) {
        if (y > wall.top - (flies ? 0.9 : 0)) continue;
        const [x, z] = onWall(wall, p.x, p.z);
        const [dx, dz] = [p.x - x, p.z - z];
        const room = wall.half + body;
        const d = Math.hypot(dx, dz);
        if (d >= room) continue;
        if (d > 0.001) { p.x = x + (dx / d) * room; p.z = z + (dz / d) * room; } else { p.x += wall.z2 > wall.z1 ? room : 0; p.z += wall.z2 > wall.z1 ? 0 : room; }
      }
    }
    if (!flies) {
      const wet = shore(p.x, p.z);
      if (wet < 0.5) {
        const bridge = BRIDGES.find((b) => p.x > b.x1 && p.x < b.x2 && p.z > b.z1 && p.z < b.z2);
        if (bridge) p.x = Math.min(bridge.x2 - body - 0.15, Math.max(bridge.x1 + body + 0.15, p.x));
        else for (let i = 0; i < 4 && shore(p.x, p.z) < 0.5; i++) {
          const [gx, gz] = [shore(p.x + 0.2, p.z) - shore(p.x - 0.2, p.z), shore(p.x, p.z + 0.2) - shore(p.x, p.z - 0.2)];
          const long = Math.hypot(gx, gz) || 1;
          const out = 0.52 - shore(p.x, p.z);
          p.x += (gx / long) * out;
          p.z += (gz / long) * out;
        }
      }
    }
    const r = Math.hypot(p.x, p.z);
    if (r > EDGE) { p.x *= EDGE / r; p.z *= EDGE / r; }
    return p;
  }
  /** The top of whatever stands exactly here, for somebody who flies over it. */
  top(x: number, z: number, body: number) {
    let best = -Infinity;
    for (const s of this.solids) if (s.top > best && s.low === undefined && Math.abs(s.x - x) < s.r + body && Math.hypot(s.x - x, s.z - z) < s.r + body) best = s.top;
    for (const wall of this.walls) if (wall.top > best) { const [wx, wz] = onWall(wall, x, z); if (Math.hypot(wx - x, wz - z) < wall.half + body) best = wall.top; }
    for (const r of this.roofs) if (x > r.x1 && x < r.x2 && z > r.z1 && z < r.z2 && r.high > best) best = r.high;
    return best;
  }
  /** How high a flyer may be here. */
  ceiling(x: number, z: number, y: number) {
    for (const r of this.roofs) if (x > r.x1 && x < r.x2 && z > r.z1 && z < r.z2 && y > r.low && y < r.high) return y > (r.low + r.high) / 2 ? r.high : r.low;
    return y;
  }
  /** How much of the way from `a` to `b` nothing big stands in, from 0 to 1. */
  clear(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) {
    let free = 1;
    const [dx, dy, dz] = [b.x - a.x, b.y - a.y, b.z - a.z];
    const long = dx * dx + dz * dz || 0.001;
    for (const { x, z, r, top, low } of this.solids) {
      if (r < 1.7 || (low !== undefined && a.y < low - 2)) continue;
      const [ox, oz] = [a.x - x, a.z - z];
      const room = r + 0.35;
      const half = (ox * dx + oz * dz) / long;
      const under = half * half - (ox * ox + oz * oz - room * room) / long;
      if (under < 0) continue;
      const t = -half - Math.sqrt(under);
      if (t > 0 && t < free && a.y + dy * t < top) free = t;
    }
    for (const { x1, z1, x2, z2, half, top } of this.walls) {
      const [wx, wz] = [x2 - x1, z2 - z1];
      const cross = dx * wz - dz * wx;
      if (Math.abs(cross) < 1e-6) continue;
      const t = ((x1 - a.x) * wz - (z1 - a.z) * wx) / cross;
      const s = ((x1 - a.x) * dz - (z1 - a.z) * dx) / cross;
      const near = t - (half + 0.35) / Math.max(0.2, Math.abs(cross) / (Math.hypot(wx, wz) || 1));
      if (t > 0 && near < free && s > -0.02 && s < 1.02 && a.y + dy * t < top) free = Math.max(0, near);
    }
    return free;
  }
}
const deckAt = (deck: Deck, x: number, z: number) => {
  if ("r" in deck) { const d = Math.hypot(x - deck.x, z - deck.z); return d < deck.r && d > deck.hole - 0.6 ? deck.y : null; }
  if (x < deck.x1 || x > deck.x2 || z < deck.z1 || z > deck.z2) return null;
  return deck.y + Math.sin(((z - deck.z1) / (deck.z2 - deck.z1)) * Math.PI) * deck.arch;
};
export function onWall({ x1, z1, x2, z2 }: Wall, x: number, z: number): [number, number] {
  const [dx, dz] = [x2 - x1, z2 - z1];
  const t = Math.min(1, Math.max(0, ((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz || 1)));
  return [x1 + dx * t, z1 + dz * t];
}

/* ---- The paths ------------------------------------------------------------------------- */
export type Way = [number, number][];
export const WAYS: { line: Way; wide: number }[] = [
  { line: [[0, 74], [0, 60], [0, 40], [0, 24], [0, 12], [0, -2], [0, -14], [0, -26]], wide: 3.1 },
  { line: [[0, -26], [0, -36], [0, -54]], wide: 3.1 },
  { line: [[0, -36], [10, -37], [19, -40]], wide: 1.8 },
  { line: [[0, -36], [-10, -36], [-17, -36]], wide: 1.8 },
  { line: [[-3, -37], [-8, -46], [-13.5, -52]], wide: 1.5 },
  { line: [[0, 28], [14, 27], [30, 30], [46, 40]], wide: 1.7 },
  { line: [[46, 40], [52, 30], [52, 12], [56, -2], [62, -18], [63, -30], [72, -42]], wide: 1.6 },
  { line: [[0, -13], [14, -11], [32, -17], [46, -24], [62, -18]], wide: 1.6 },
  { line: [[34, -18], [38, -34], [38, -54], [32, -74], [13, -83]], wide: 1.1 },
  { line: [[0, 28], [-14, 29], [-28, 36], [-42, 34], [-54, 26]], wide: 1.7 },
  { line: [[-42, 34], [-50, 44], [-60, 50]], wide: 1.7 },
  { line: [[0, -13], [-14, -11], [-32, -19], [-44, -31], [-62, -31.5], [-70.7, -32.5], [-70.7, -37]], wide: 1.5 },
  { line: [[-54, 26], [-54, 20], [-54, 4], [-54, -3]], wide: 1.3 },
];
/** More ways that nobody has trodden. The firefly that shows children where to go knows them. */
export const TRAILS: Way[] = [
  [[0, -36], [-3, -37]], [[32, -17], [34, -18]],
  [[0, 40], [-8, 41.5], [-17, 40], [-21, 50]], [[0, 28], [-6, 26], [-17.5, 38]], [[46, 40], [54, 47], [60, 56]], [[19, -40], [22, -44]],
  [[0, 60], [-8, 63]], [[62, -18], [72, -14], [82, -14]], [[52, 30], [66, 27], [80, 26]], [[-60, 50], [-65, 43], [-73, 44]], [[0, -54], [0, -67]],
  [[-70.7, -37], [-70.7, -39], [-75.4, -39], [-75.4, -53], [-66, -53], [-66, -48.4], [-70.7, -48.4], [-70.7, -43.7], [-66, -43.7]],
];
/** 1 in the middle of a path, 0 beside it. */
export function trodden(x: number, z: number) {
  let best = 1 - smooth(6.4, 7.6, Math.hypot(x, z + 36) + 0.4 * Math.sin(x + z));
  for (const { line, wide } of WAYS) for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1];
    const [bx, bz] = line[i];
    const [dx, dz] = [bx - ax, bz - az];
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const d = Math.hypot(x - ax - dx * t, z - az - dz * t) + 0.5 * Math.sin(x * 0.5 + z * 0.37);
    best = Math.max(best, 1 - smooth(wide - 0.6, wide + 0.9, d));
  }
  return best;
}
/** Angle from one place to another, the way a character faces: 0 is south, a quarter turn is east. */
export const heading = (x: number, z: number) => Math.atan2(x, z);
export const turnTo = (from: number, to: number) => { const off = (to - from) % TAU; return off > Math.PI ? off - TAU : off < -Math.PI ? off + TAU : off; };
