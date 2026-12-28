import { ConeGeometry, Euler, Matrix4 } from "three";
import { playSound } from "@/lib/sound";
import { belt, lamps, scatter } from "../build";
import { Kit, TAU, type Triple } from "../kit";
import type { Look } from "../land";
import { sparks, type Site } from "../site";
import { made } from "../surface";

const CREAM = "#fff8f0";
const PINK = "#ff6fa8";
const PINK_TOP = "#ffc2da";
const MINT = "#5fe0c0";
const MINT_TOP = "#c4fbec";
const RED = "#ef3b4e";
const LEMON = "#ffd84d";
const ORANGE = "#ff9447";
const GRAPE = "#8f6bff";
const SKY = "#59c2ff";
const COCOA = "#6b3a22";
const COCOA_TOP = "#9a5c36";
const BISCUIT = "#d99a54";
const BISCUIT_TOP = "#f3c98a";
const SWEETS = [RED, LEMON, SKY, PINK, MINT, GRAPE, ORANGE];

made("enamel", RED, LEMON, ORANGE, GRAPE, SKY, PINK, MINT);
made("biscuit", BISCUIT, BISCUIT_TOP, COCOA, COCOA_TOP, "#b87a3c");

export const look: Look = {
  grass: "#8fe3b4", light: "#c6f5cf", far: "#ff9fc7", path: "#e8b377", edge: "#fff5ea", shore: "#ffe0ee",
  sky: ["#fff0f7", "#ffb9dc", "#8fb8ff"], fog: "#ffe3f1", shade: ["#fff2fa", "#a8dcc0"], sun: "#fff2dc",
  water: ["#7a4226", "#a9653c", "#ffe9d2"], blades: ["#6fd9a0", "#dcffd6"], woods: ["#8f4f78", "#e79abf"], air: "sprinkles", cloud: ["#ffc7e0", "#fff4fa"],
};

/** A lollipop with a swirl on both faces. */
function lolly(kit: Kit, at: Triple, r: number, tall: number, a: string, b: string, sway = 0.02) {
  kit.bar(at, [at[0], at[1] + tall, at[2]], r * 0.09, { color: CREAM, sway: 0 });
  const y = at[1] + tall + r * 0.8;
  kit.rod(r, r, r * 0.3, { color: a, at: [at[0], y, at[2]], turn: [Math.PI / 2, 0, 0], sway }, 28).ring(r, r * 0.15, { color: a, top: CREAM, at: [at[0], y, at[2]], sway });
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const t = i / 26; const w = t * TAU * 1.9; kit.ball({ color: b, at: [at[0] + Math.cos(w) * r * t * 0.92, y + Math.sin(w) * r * t * 0.92, at[2] + s * r * 0.15], size: [r * (0.07 + t * 0.07), r * (0.07 + t * 0.07), r * 0.04], sway }, 6); }
}
/** A striped candy cane. */
function cane(kit: Kit, at: Triple, tall: number, thick: number, turn = 0, stripe = RED) {
  const seen = kit.base.clone();
  kit.base = seen.clone().multiply(new Matrix4().makeRotationY(turn).setPosition(...at));
  const r = tall * 0.17;
  const n = Math.round(tall / (thick * 1.5));
  for (let i = 0; i < n; i++) kit.rod(thick, thick, tall / n, { color: i % 2 ? stripe : CREAM, at: [0, ((i + 0.5) / n) * tall, 0] }, 12);
  for (let i = 0; i < 7; i++) kit.ring(r, thick, { color: i % 2 ? CREAM : stripe, at: [r, tall, 0], turn: [0, 0, Math.PI * (1 - (i + 1) / 7)] }, Math.PI / 7 + 0.02, 5);
  kit.ball({ color: stripe, at: [r * 2, tall, 0], size: thick }, 10);
  kit.base = seen;
}
function gumdrop(kit: Kit, at: Triple, size: number, color: string) {
  kit.ball({ color, top: "#ffffff", at: [at[0], at[1] + size * 0.32, at[2]], size: [size, size * 0.95, size] }, 14);
}
/** Icing along an edge: a row of soft blobs. */
function icing(kit: Kit, from: Triple, to: Triple, size: number, color = CREAM) {
  const n = Math.max(2, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) / (size * 1.35)));
  for (let i = 0; i <= n; i++) { const t = i / n; kit.ball({ color, at: [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - (i % 2) * size * 0.35, from[2] + (to[2] - from[2]) * t], size }, 7); }
}
function donut(kit: Kit, at: Triple, r: number, glaze: string, turn: Triple = [0, 0, 0], random = Math.random) {
  kit.ring(r, r * 0.42, { color: BISCUIT, top: BISCUIT_TOP, at, turn }, TAU, 30, 12);
  const place = new Matrix4().makeRotationFromEuler(new Euler(...turn)).setPosition(...at);
  const front = new Matrix4().makeTranslation(0, 0, r * 0.1);
  const base = kit.base.clone();
  kit.base = base.clone().multiply(place).multiply(front);
  kit.ring(r, r * 0.4, { color: glaze, top: "#ffffff" }, TAU, 30, 12);
  for (let i = 0; i < 22; i++) { const a = random() * TAU; const o = r + (random() - 0.5) * r * 0.45; kit.box(r * 0.17, r * 0.05, r * 0.05, { color: SWEETS[i % 7], at: [Math.cos(a) * o, Math.sin(a) * o, r * 0.4], turn: [0, 0, random() * 3] }, 0.02, 1); }
  kit.base = base;
}

/** Sweet Town: gingerbread houses around a lake of chocolate. */
export function* build(site: Site): Generator<void> {
  const { random } = site;
  let kit = site.still;

  /* 0. Gingerbread house */
  site.stop(0, 17);
  kit.box(3.6, 2.3, 2.7, { color: BISCUIT, top: BISCUIT_TOP, at: [0, 1.15, 0] }, 0.1);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) kit.box(4.1, 0.24, 0.62, { color: i % 2 ? PINK : PINK_TOP, at: [0, 3.75 - i * 0.37, s * (0.2 + i * 0.38)], turn: [s * 0.78, 0, 0] }, 0.1);
    icing(kit, [-2.05, 2.05, s * 1.85], [2.05, 2.05, s * 1.85], 0.17);
  }
  for (const x of [-1.72, 1.72]) kit.add(new ConeGeometry(1.75, 1.7, 4), { color: BISCUIT, top: BISCUIT_TOP, at: [x, 2.95, 0], turn: [0, 0, 0], size: [0.12, 1, 0.95] });
  icing(kit, [-1.8, 0.05, 1.42], [1.8, 0.05, 1.42], 0.16);
  kit.box(0.85, 1.45, 0.14, { color: COCOA, top: COCOA_TOP, at: [0, 0.74, 1.36] }, 0.12).ball({ color: LEMON, at: [0.25, 0.75, 1.46], size: 0.08 }, 8).ring(0.5, 0.1, { color: RED, at: [0, 1.45, 1.36] }, Math.PI);
  for (const x of [-1.15, 1.15]) { kit.box(0.72, 0.72, 0.1, { color: SKY, top: "#d2f0ff", at: [x, 1.35, 1.36] }, 0.1); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.ball({ color: SWEETS[i % 7], at: [x + Math.cos(a) * 0.5, 1.35 + Math.sin(a) * 0.5, 1.4], size: 0.11 }, 8); } }
  for (const x of [-1.8, 1.8]) for (let i = 0; i < 5; i++) kit.ball({ color: SWEETS[i], at: [x, 0.35 + i * 0.42, 1.36], size: 0.15 }, 8);
  kit.rod(0.3, 0.3, 1.1, { color: RED, top: PINK, at: [1.1, 3.7, -0.5] }, 12); icing(kit, [0.9, 4.25, -0.5], [1.3, 4.25, -0.5], 0.18);
  cane(kit, [-2.35, 0, 1.6], 1.7, 0.13); cane(kit, [2.35, 0, 1.6], 1.7, 0.13, Math.PI);
  site.solid(2.2);
  site.play("Gingerbread house", { hit: [0, 1.8, 0.6], reach: 2.7, stand: [0, 0, 5] }, () => site.poke(null, [0, 2.4, 1.6], SWEETS, undefined, 5));

  /* 1. Lollipop grove */
  site.stop(1, 18.6);
  [[-2.1, 0, 1.0, 2.2, RED], [-0.9, -0.9, 1.2, 3.1, GRAPE], [0.4, 0.2, 1.05, 2.1, SKY], [1.6, -0.7, 1.2, 2.9, ORANGE], [2.6, 0.3, 0.8, 1.7, PINK]].forEach(([x, z, r, h, c]) => lolly(kit, [x as number, 0, z as number], r as number, h as number, c as string, CREAM));
  site.solid(1, [-1.5, 0, -0.4]); site.solid(1, [1.1, 0, -0.3]);
  site.play("Lollipops", { hit: [0.2, 2.3, 0], reach: 2.6, stand: [0, 0, 2.6] }, () => site.poke(null, [0, 3, 0.4], [RED, GRAPE, SKY, ORANGE, PINK], undefined, 4));
  site.settle(); kit = site.still;
  yield;

  /* 2. Cupcake carousel */
  site.stop(2, 17.3);
  kit.rod(3, 2.9, 0.3, { color: PINK, top: PINK_TOP, at: [0, 0.15, 0] }, 40);
  const cups = new Kit();
  cups.rod(0.3, 0.3, 2.9, { color: CREAM, at: [0, 1.7, 0] }, 14);
  for (let i = 0; i < 12; i++) cups.add(new ConeGeometry(2.9, 1.3, 3, 1, true, (i / 12) * TAU, TAU / 12), { color: i % 2 ? CREAM : MINT, at: [0, 3.7, 0] });
  gumdrop(cups, [0, 4.3, 0], 0.4, RED);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    cups.base = new Matrix4().makeTranslation(Math.sin(a) * 2, 0.35, Math.cos(a) * 2);
    cups.rod(0.42, 0.62, 0.6, { color: SWEETS[i], top: CREAM, at: [0, 0.3, 0] }, 18);
    for (let k = 0; k < 14; k++) { const b = (k / 14) * TAU; cups.bar([Math.sin(b) * 0.44, 0.02, Math.cos(b) * 0.44], [Math.sin(b) * 0.63, 0.6, Math.cos(b) * 0.63], 0.025, { color: CREAM }); }
    cups.ring(0.5, 0.17, { color: PINK_TOP, top: "#ffffff", at: [0, 0.66, 0], turn: [Math.PI / 2, 0, 0] });
  }
  const carousel = site.piece(cups);
  site.solid(3);
  site.play("Cupcake ride", { hit: [0, 1.6, 1], reach: 2.8, stand: [0, 0, 4.1] }, () => site.ride(carousel, [0, 0.72, 2], Math.PI / 2, 9));

  /* 3. Chocolate fountain */
  site.stop(3, 17.6);
  for (const [r, y] of [[2, 0.3], [1.25, 1.6], [0.75, 2.7]]) kit.rod(r * 0.75, r, 0.4, { color: "#ffe2c4", top: CREAM, at: [0, y, 0] }, 32).rod(r * 0.92, r * 0.92, 0.08, { color: COCOA, top: COCOA_TOP, at: [0, y + 0.2, 0] }, 32);
  kit.rod(0.3, 0.22, 3, { color: CREAM, at: [0, 1.6, 0] }, 14);
  for (const [r, top, low] of [[0.74, 2.85, 1.75], [1.24, 1.75, 0.45]]) for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; kit.bar([Math.sin(a) * r, top, Math.cos(a) * r], [Math.sin(a) * (r + 0.13), low, Math.cos(a) * (r + 0.13)], 0.09 + (i % 3) * 0.02, { color: COCOA, top: COCOA_TOP, sway: 0.015 }); }
  kit.ball({ color: COCOA, top: COCOA_TOP, at: [0, 3.2, 0], size: [0.3, 0.42, 0.3] }, 14);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.ball({ color: RED, top: "#ff7a80", at: [Math.sin(a) * 2.4, 0.26, Math.cos(a) * 2.4], size: [0.24, 0.3, 0.24], turn: [Math.PI, 0, 0] }, 10).cone(0.16, 0.12, { color: "#3fbf5f", at: [Math.sin(a) * 2.4, 0.54, Math.cos(a) * 2.4] }, 6); }
  site.solid(2.3);
  site.play("Chocolate fountain", { hit: [0, 1.6, 0], reach: 2.4, stand: [0, 0, 3.5] }, () => { playSound("splash"); return site.poke(null, [0, 3.2, 0], [COCOA, COCOA_TOP, CREAM], undefined, 6); });
  site.settle(); kit = site.still;
  yield;

  /* 4. Wafer swing under two canes */
  site.stop(4, 19.4);
  cane(kit, [-2.1, 0, 0], 3.7, 0.2); cane(kit, [2.1, 0, 0], 3.7, 0.2, Math.PI);
  const swingKit = new Kit();
  for (const x of [-0.6, 0.6]) for (let i = 0; i < 8; i++) swingKit.ball({ color: SWEETS[i % 7], at: [x, -0.2 - i * 0.32, 0], size: 0.12 }, 8);
  swingKit.box(1.6, 0.18, 0.62, { color: BISCUIT, top: BISCUIT_TOP, at: [0, -2.75, 0] }, 0.05);
  for (let i = -2; i <= 2; i++) swingKit.box(0.04, 0.2, 0.64, { color: COCOA_TOP, at: [i * 0.32, -2.75, 0] }, 0.01, 1);
  kit.bar([-0.9, 4.25, 0], [0.9, 4.25, 0], 0.13, { color: CREAM });
  const swing = site.piece(swingKit, [0, 4.25, 0]);
  site.solid(0.4, [-2.1, 0, 0]); site.solid(0.4, [2.1, 0, 0]);
  let pushed = 0;
  site.play("Candy swing", { hit: [0, 2, 0], reach: 2, stand: [0, 0, 2.6] }, () => { pushed = 7; return site.ride(swing, [0, -2.65, 0], 0, 7); });

  /* 5. Ice cream mountain with a slide */
  site.stop(5, 17);
  kit.rod(1.2, 2.3, 1.7, { color: BISCUIT, top: BISCUIT_TOP, at: [0, 0.85, -0.3] }, 26);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.bar([Math.sin(a) * 1.22, 0.05, Math.cos(a) * 1.22 - 0.3], [Math.sin(a + 0.5) * 2.32, 1.7, Math.cos(a + 0.5) * 2.32 - 0.3], 0.04, { color: "#b87a3c" }).bar([Math.sin(a) * 1.22, 0.05, Math.cos(a) * 1.22 - 0.3], [Math.sin(a - 0.5) * 2.32, 1.7, Math.cos(a - 0.5) * 2.32 - 0.3], 0.04, { color: "#b87a3c" }); }
  kit.ball({ color: "#ff9ac2", top: "#ffd9e8", at: [-1, 2.4, -0.3], size: 1.35 }, 22).ball({ color: MINT, top: MINT_TOP, at: [1, 2.4, -0.4], size: 1.35 }, 22).ball({ color: "#fff1c9", top: "#fffdf2", at: [0, 3.9, -0.4], size: 1.4 }, 22);
  for (let i = 0; i < 20; i++) kit.box(0.22, 0.07, 0.07, { color: SWEETS[i % 7], at: [Math.sin(i * 2.4) * 1.1, 4.4 + Math.cos(i * 1.7) * 0.5, -0.4 + Math.cos(i * 2.4) * 1.15], turn: [i, i * 2, i * 3] }, 0.03, 1);
  kit.ball({ color: RED, top: "#ff8a90", at: [0, 5.5, -0.4], size: 0.42 }, 16).bar([0, 5.8, -0.4], [0.3, 6.5, -0.4], 0.04, { color: "#3f8f4f" });
  for (let i = 0; i <= 10; i++) { const t = i / 10; kit.box(1.2, 0.14, 0.62, { color: PINK, top: PINK_TOP, at: [0, 3.2 * (1 - t) ** 1.3 + 0.18, 1.1 + t * 3], turn: [0.75 * (1 - t), 0, 0] }, 0.05); for (const x of [-0.62, 0.62]) kit.ball({ color: CREAM, at: [x, 3.2 * (1 - t) ** 1.3 + 0.32, 1.1 + t * 3], size: 0.19 }, 8); }
  site.solid(2.5);
  site.play("Ice cream slide", { hit: [0, 3, 0.8], reach: 2.8, stand: [0, 0, 5] }, () => site.along([[1.6, 0, 4.4], [2.6, 1, 1.6], [1.8, 3, 0.2], [0, 3.7, 0.9], [0, 2.7, 1.5], [0, 1.4, 2.4], [0, 0.4, 3.7], [0, 0, 5.2]], 5));
  site.settle(); kit = site.still;
  yield;

  /* 6. Jelly bean jars */
  site.stop(6, 19.4);
  [[-1.9, SKY, 1.7], [0, PINK, 2.2], [1.9, LEMON, 1.6]].forEach(([x, c, h], j) => {
    const tall = h as number;
    for (let i = 0; i < 60; i++) { const a = i * 2.4; const r = 0.62 * Math.sqrt((i % 12) / 12 + 0.08); kit.ball({ color: SWEETS[(i + j) % 7], at: [(x as number) + Math.sin(a) * r, 0.18 + (i / 60) * tall * 0.86, Math.cos(a) * r], size: [0.17, 0.12, 0.12], turn: [i, i, 0] }, 6); }
    kit.ring(0.82, 0.05, { color: "#e6f8ff", at: [x as number, 0.08, 0], turn: [Math.PI / 2, 0, 0] }).ring(0.82, 0.07, { color: "#e6f8ff", at: [x as number, tall, 0], turn: [Math.PI / 2, 0, 0] }).rod(0.9, 0.86, 0.3, { color: c as string, top: CREAM, at: [x as number, tall + 0.18, 0] }, 24);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.bar([(x as number) + Math.sin(a) * 0.82, 0.08, Math.cos(a) * 0.82], [(x as number) + Math.sin(a) * 0.82, tall, Math.cos(a) * 0.82], 0.025, { color: "#e6f8ff" }); }
    gumdrop(kit, [x as number, tall + 0.3, 0], 0.22, RED);
  });
  site.solid(1, [-1.9, 0, 0]); site.solid(1); site.solid(1, [1.9, 0, 0]);
  site.play("Jelly bean jars", { hit: [0, 1.4, 0], reach: 2.6, stand: [0, 0, 2.7] }, () => { playSound("pop"); return site.poke(null, [0, 2.7, 0], SWEETS, undefined, 6); });

  /* 7. Biscuit bridge */
  site.stop(7, 18.4);
  for (let i = 0; i < 11; i++) { const a = -0.95 + i * 0.19; kit.box(0.72, 0.24, 1.7, { color: BISCUIT, top: BISCUIT_TOP, at: [Math.sin(a) * 3.2, Math.cos(a) * 3.2 - 1.6, 0], turn: [0, 0, -a] }, 0.08); for (const z of [-0.8, 0.8]) kit.ball({ color: SWEETS[i % 7], at: [Math.sin(a) * 3.35, Math.cos(a) * 3.35 - 1.42, z], size: 0.2 }, 10); }
  kit.ball({ color: "#ffb3d4", top: "#ffffff", at: [0, 0.05, 0], size: [1.9, 0.12, 1.2] }, 20);
  for (const x of [-3.1, 3.1]) gumdrop(kit, [x, 0, 0.9], 0.45, x < 0 ? GRAPE : MINT);
  site.play("Biscuit bridge", { hit: [0, 1.4, 0], reach: 2.6, stand: [-3.2, 0, 1.2] }, () => site.along([[-3.2, 0, 1], [-2.7, 0.4, 0], [-1.5, 1.3, 0], [0, 1.75, 0], [1.5, 1.3, 0], [2.7, 0.4, 0], [3.2, 0, 1], [0, 0, 2.6]], 5));
  site.settle(); kit = site.still;
  yield;

  /* 8. Birthday cake stage */
  site.stop(8, 17.2);
  kit.rod(2.7, 2.7, 0.9, { color: "#ffb0d0", top: PINK_TOP, at: [0, 0.45, 0] }, 40).rod(1.8, 1.8, 0.9, { color: MINT, top: MINT_TOP, at: [0, 1.35, 0] }, 36).rod(1, 1, 0.8, { color: "#fff1c9", top: CREAM, at: [0, 2.2, 0] }, 30);
  for (const [r, y, c] of [[2.7, 0.9, CREAM], [1.8, 1.8, CREAM], [1, 2.6, PINK]] as [number, number, string][]) for (let i = 0; i < r * 12; i++) { const a = (i / Math.round(r * 12)) * TAU; kit.ball({ color: c, at: [Math.sin(a) * r, y - (i % 2) * 0.1, Math.cos(a) * r], size: 0.16 }, 7); }
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; const x = Math.sin(a) * 0.62; const z = Math.cos(a) * 0.62; kit.rod(0.07, 0.07, 0.6, { color: SWEETS[i], top: CREAM, at: [x, 2.95, z] }, 8).ball({ color: "#ffb21f", top: "#fff4a8", at: [x, 3.38, z], size: [0.08, 0.15, 0.08], sway: 0.03 }, 8); }
  site.solid(2.8);
  site.play("Birthday cake", { hit: [0, 1.7, 0.6], reach: 2.7, stand: [0, 0, 3.7] }, () => { playSound("win"); return site.bounce([0, 0.92, 2.2], 4, 1.4); });

  /* 9. Cotton candy trees */
  site.stop(9, 18.8);
  [[-2, 0, "#ffa3cf", "#ffe0f0", 1.25], [0.2, -0.8, "#a6b8ff", "#e6ebff", 1.5], [2.2, 0.1, "#9fe8dc", "#e6fffa", 1.15]].forEach(([x, z, c, t, s]) => { kit.cone(0.26, 2.2, { color: CREAM, top: "#ffe3b8", at: [x as number, 1.1, z as number], turn: [Math.PI, 0, 0] }, 14); for (let i = 0; i < 9; i++) kit.ball({ color: c as string, top: t as string, at: [(x as number) + Math.sin(i * 2.4) * (s as number) * 0.55, 2.7 + (i % 3) * 0.45 * (s as number), (z as number) + Math.cos(i * 2.4) * (s as number) * 0.55], size: (s as number) * 0.72, sway: 0.05 }, 12); });
  site.solid(0.7, [-2, 0, 0]); site.solid(0.8, [0.2, 0, -0.8]); site.solid(0.7, [2.2, 0, 0]);
  site.play("Cotton candy", { hit: [0, 2.7, 0], reach: 2.7, stand: [0, 0, 2.3] }, () => site.poke(null, [0, 3, 0.4], ["#ffa3cf", "#a6b8ff", "#9fe8dc", "#ffffff"], undefined, 2.4, true));

  /* 10. Sweet shop cart */
  site.stop(10, 19.8);
  kit.box(2.6, 1.1, 1.2, { color: GRAPE, top: "#c9b6ff", at: [0, 1.05, 0] }, 0.14).box(2.8, 0.14, 1.4, { color: CREAM, at: [0, 1.66, 0] }, 0.05);
  for (const x of [-0.8, 0.8]) donut(kit, [x, 0.5, 0.68], 0.36, x < 0 ? PINK : SKY, [0, 0, 0], random);
  for (const x of [-1.25, 1.25]) { for (let i = 0; i < 9; i++) kit.rod(0.08, 0.08, 0.2, { color: i % 2 ? RED : CREAM, at: [x, 1.8 + i * 0.2, 0.45] }, 10); }
  for (let i = 0; i < 9; i++) kit.box(0.34, 0.1, 1.9, { color: i % 2 ? CREAM : PINK, at: [-1.36 + i * 0.34, 3.68, 0.2], turn: [0.14, 0, 0] }, 0.03);
  for (let i = 0; i < 5; i++) lolly(kit, [-0.9 + i * 0.45, 1.72, 0.1], 0.19, 0.4, SWEETS[i], CREAM, 0);
  site.solid(1.6);
  site.play("Sweet cart", { hit: [0, 1.9, 0], reach: 2.1, stand: [0, 0, 2.3] }, () => { playSound("pop"); return site.poke(null, [0, 2.6, 0.4], SWEETS, undefined, 4.5); });

  /* 11. Sherbet geyser */
  site.stop(11, 19.6);
  kit.cone(1.9, 1.3, { color: "#ffcf6b", top: "#fff2b8", at: [0, 0.5, 0] }, 22).rod(0.62, 0.62, 0.1, { color: MINT, at: [0, 1.02, 0] }, 20);
  for (let i = 0; i < 9; i++) gumdrop(kit, [Math.sin(i * 0.7) * 2.1, 0, Math.cos(i * 0.7) * 2.1], 0.28, SWEETS[i % 7]);
  const geyser = site.world([0, 1.1, 0]);
  site.solid(1.7);
  let fizz = 0;
  site.play("Sherbet geyser", { hit: [0, 1, 0], reach: 2, stand: [0, 0, 3] }, () => { fizz = 3; playSound("splash", 1.1); return site.poke(null, [0, 1.3, 0], [MINT, LEMON, PINK, CREAM], undefined, 9); });
  site.settle(); kit = site.still;
  yield;

  lamps(site, { post: [RED, CREAM], glow: "#ffd0e6", flags: [PINK, LEMON, SKY, MINT, GRAPE] });
  yield;
  belt(site, 9, 44, (k, place, far) => {
    k.base = place;
    const pick = random();
    const c = SWEETS[Math.floor(random() * 7)];
    if (pick < 0.4) lolly(k, [0, 0, 0], far ? 1.5 : 0.9, far ? 3.4 : 1.8, c, CREAM, 0.04);
    else if (pick < 0.65) cane(k, [0, 0, 0], far ? 4.6 : 2.6, far ? 0.3 : 0.2, random() * TAU, random() < 0.5 ? RED : MINT);
    else { const tones = [["#ffa3cf", "#ffe6f2"], ["#a6b8ff", "#e6ebff"], ["#9fe8dc", "#e6fffa"]][Math.floor(random() * 3)]; k.rod(0.26, 0.18, 2, { color: CREAM, at: [0, 1, 0] }, 8); for (let i = 0; i < 6; i++) k.ball({ color: tones[0], top: tones[1], at: [Math.sin(i * 2.4) * 0.8, 2.8 + (i % 3) * 0.6, Math.cos(i * 2.4) * 0.8], size: 1.15, sway: 0.05 }, 10); }
  });
  site.settle(); kit = site.still;
  yield;
  kit.base = new Matrix4();
  for (let i = 0; i < 40; i++) { const a = random() * TAU; const r = i % 2 ? 21.9 + random() * 0.5 : 14 + random() * 0.8; gumdrop(kit, [Math.sin(a) * r, 0, Math.cos(a) * r], 0.26 + random() * 0.24, SWEETS[i % 7]); }
  scatter(site, 24, "stone", [COCOA, BISCUIT_TOP]);
  site.settle();
  yield;
  // Marshmallows and a gondola made from a banana drift on the chocolate.
  site.here = new Matrix4();
  const floats = Array.from({ length: 6 }, (_, i) => site.piece(new Kit().rod(0.5, 0.5, 0.62, { color: i % 2 ? PINK_TOP : CREAM, top: "#ffffff", at: [0, 0.1, 0] }, 18)));
  const banana = new Kit();
  for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.225; banana.ball({ color: "#ffc72e", top: "#fff0a0", at: [Math.sin(a) * 1.9, 1.6 - Math.cos(a) * 1.75, 0], size: [0.36, 0.3, 0.42 - Math.abs(i - 4) * 0.05], turn: [0, 0, a] }, 10); }
  for (const [x, c] of [[-0.7, "#ff9ac2"], [0, "#fffdf2"], [0.7, COCOA_TOP]] as [number, string][]) banana.ball({ color: c, top: "#ffffff", at: [x, 0.42, 0], size: 0.42 }, 14);
  const boat = site.piece(banana);

  site.treasure(0, () => {
    const k = site.still;
    k.rod(1.7, 1.8, 0.2, { color: CREAM, at: [0, 0.1, 0] }, 32);
    const jelly = site.piece(new Kit().rod(1.55, 1.15, 1.1, { color: "#ff5f8f", top: "#ffb3cb", at: [0, 0.55, 0] }, 28).ball({ color: "#ff7da5", top: "#ffd0de", at: [0, 1.05, 0], size: [1.13, 0.3, 1.13] }, 24), [0, 0.2, 0]);
    let dip = 0;
    site.tick((t, dt) => { dip = Math.max(0, dip - dt * 2); const w = Math.sin(dip * 14) * dip * 0.14 + Math.sin(t * 3) * 0.012; jelly.scale.set(1 + w, 1 - w * 1.4, 1 + w); });
    site.solid(1.8);
    site.play("Jelly bouncer", { hit: [0, 0.9, 0], reach: 2, stand: [0, 0, 2.6] }, () => site.bounce([0, 1.48, 0], 6, 4.8, () => { dip = 1; }));
  });
  site.treasure(1, () => {
    const k = site.still;
    k.rod(0.95, 0.75, 1.2, { color: RED, top: "#ff7a80", at: [0, 0.6, 0] }, 22).ring(0.8, 0.12, { color: LEMON, at: [0, 1.25, 0], turn: [Math.PI / 2, 0, 0] }).box(0.6, 0.5, 0.2, { color: LEMON, at: [0, 0.62, 0.8] }, 0.08).ball({ color: IRON, at: [0, 0.55, 0.92], size: [0.18, 0.14, 0.04] }, 10);
    const balls = new Kit();
    for (let i = 0; i < 90; i++) { const y = 1 - ((i + 0.5) / 90) * 2; const r = Math.sqrt(1 - y * y); const a = i * 2.4; balls.ball({ color: SWEETS[i % 7], at: [Math.sin(a) * r, y, Math.cos(a) * r], size: 0.21 }, 7); }
    const globe = site.piece(balls, [0, 2.3, 0]);
    k.rod(0.5, 0.42, 0.28, { color: RED, at: [0, 3.5, 0] }, 18).ball({ color: LEMON, at: [0, 3.72, 0], size: 0.18 }, 10);
    let roll = 0;
    site.tick((_t, dt) => { roll = Math.max(0, roll - dt); globe.rotation.y += dt * (0.12 + Math.min(1, roll) * 5); });
    site.solid(1.1);
    site.play("Gumball machine", { hit: [0, 1.8, 0], reach: 2, stand: [0, 0, 2.4] }, () => {
      roll = 3; let next = 0.05;
      const show = site.poke(null, [0, 0.8, 1], SWEETS, undefined, 3);
      const from = site.world([0, 1, 1]);
      return { seconds: 3.4, frame: (t, dt, hero) => { if (t > next) { next += 0.09; playSound("pop", 0.9 + t * 0.5); sparks.burst(from, SWEETS, 7, 6, 0.19); } show.frame(Math.min(1, t), dt, hero); } };
    });
  });
  site.treasure(2, () => {
    const k = site.still;
    for (const s of [-1, 1]) k.bar([s * 1.5, 0, 0.7], [0, 3.2, 0.7], 0.12, { color: MINT }).bar([s * 1.5, 0, -0.7], [0, 3.2, -0.7], 0.12, { color: MINT });
    const ring = new Kit();
    donut(ring, [0, 0, 0], 2, PINK, [0, 0, 0], random);
    ring.bar([0, 0, -0.75], [0, 0, 0.75], 0.14, { color: LEMON });
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; ring.bar([Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0], [-Math.cos(a) * 1.4, -Math.sin(a) * 1.4, 0], 0.07, { color: CREAM }); }
    const wheel = site.piece(ring, [0, 3.2, 0]);
    const seatKit = new Kit().rod(0.4, 0.62, 0.5, { color: LEMON, top: "#fff1a6", at: [0, -1, 0] }, 18).bar([-0.5, -0.8, 0], [0, 0, 0], 0.04, { color: CREAM }).bar([0.5, -0.8, 0], [0, 0, 0], 0.04, { color: CREAM });
    const seat = site.piece(seatKit, [0, 3.2, 0.95]);
    let turn = 0; let on = 0;
    site.tick((_t, dt) => { on = Math.max(0, on - dt); turn += dt * (0.2 + Math.min(1, on) * 0.75); wheel.rotation.z = turn; seat.position.set(Math.cos(turn) * 2.1, Math.sin(turn) * 2.1, 0); });
    site.solid(1.7);
    site.play("Donut wheel", { hit: [0, 3, 0], reach: 2.8, stand: [0, 0, 2.6] }, () => { on = 10; return site.ride(seat, [0, -0.86, 0], 0, 10); });
  });

  let turning = 0;
  let swinging = 0;
  site.tick((t, dt, glee) => {
    pushed = Math.max(0, pushed - dt); fizz = Math.max(0, fizz - dt);
    turning += dt * (0.3 + glee * 1.5); carousel.rotation.y = turning;
    swinging += dt * 1.6; swing.rotation.x = Math.sin(swinging) * (0.2 + glee * 0.4 + Math.min(1, pushed / 2) * 0.5);
    if (fizz > 0 && Math.random() < dt * 22) sparks.burst(geyser, [MINT, LEMON, PINK, CREAM], 3, 8, 0.15);
    floats.forEach((f, i) => { const a = t * 0.04 + i * 1.05; const r = 5 + (i % 3) * 1.7; f.position.set(Math.sin(a) * r, -0.42 + Math.sin(t * 1.4 + i) * 0.05, Math.cos(a) * r); f.rotation.set(Math.sin(t + i) * 0.12, a * 3, Math.cos(t * 0.8 + i) * 0.12); });
    const b = -t * 0.055; boat.position.set(Math.sin(b) * 3, -0.4, Math.cos(b) * 3); boat.rotation.y = b;
  });
}
const IRON = "#2f3147";
