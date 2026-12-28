import { ConeGeometry, Matrix4, SphereGeometry } from "three";
import { playSound } from "@/lib/sound";
import { belt, lamps, scatter } from "../build";
import { Kit, TAU, type Triple } from "../kit";
import type { Look } from "../land";
import { sparks, type Site } from "../site";
import { made } from "../surface";

const WHITE = "#f4f6ff";
const SILVER = "#aab4d6";
const SILVER_TOP = "#eef1ff";
const NAVY = "#2b2f6b";
const VIOLET = "#8f6bff";
const VIOLET_TOP = "#cdbcff";
const PINK = "#ff6fc4";
const CYAN = "#3fd9ff";
const CYAN_TOP = "#c6f6ff";
const LIME = "#9df25f";
const ORANGE = "#ff8a3c";
const LEMON = "#ffe066";
const RED = "#ff4f63";
const ROCK = "#7a6bb8";
const ROCK_TOP = "#b9abea";
const STARS = [LEMON, "#ffffff", CYAN, PINK];

made("enamel", WHITE, VIOLET, PINK, CYAN, LIME, ORANGE, LEMON, RED);
made("steel", SILVER, SILVER_TOP, "#454b7d", "#565ca8");
made("stone", ROCK, ROCK_TOP, "#9a8bd6", "#8273c4");

export const look: Look = {
  grass: "#a99be0", light: "#c9befa", far: "#6f5fbe", path: "#e7dcff", edge: "#7df0ff", shore: "#c2b4f5",
  sky: ["#5a4bd0", "#2f2a8f", "#161a5c"], fog: "#5a4fc4", shade: ["#d6d0ff", "#7f74cf"], sun: "#fff1dc",
  water: ["#0fae9a", "#5ff7c0", "#eaffb8"], blades: null, air: "stars", cloud: null,
};

const crater = (kit: Kit, at: Triple, r: number) => kit.ring(r, r * 0.22, { color: "#9a8bd6", top: "#dcd3ff", at: [at[0], at[1] + 0.02, at[2]], turn: [Math.PI / 2, 0, 0], size: [1, 1, 0.8] }).rod(r * 0.95, r * 0.95, 0.05, { color: "#8273c4", at: [at[0], at[1] + 0.03, at[2]] }, 22);
export function rocket(kit: Kit, scale: number, body: string, trim: string, at: Triple = [0, 0, 0]) {
  const s = scale;
  const seen = kit.base.clone();
  kit.base = seen.clone().multiply(new Matrix4().makeScale(s, s, s).setPosition(...at));
  kit.rod(0.72, 0.9, 1.2, { color: body, top: "#ffffff", at: [0, 1.4, 0] }, 26).rod(0.9, 0.86, 1.2, { color: body, top: "#ffffff", at: [0, 2.6, 0] }, 26);
  kit.add(new SphereGeometry(0.86, 26, 14, 0, TAU, 0, Math.PI / 2), { color: trim, top: "#ffd0b0", at: [0, 3.2, 0], size: [1, 1.9, 1] }).ball({ color: LEMON, at: [0, 4.9, 0], size: 0.12 }, 8);
  for (const y of [0.85, 2, 3.18]) kit.ring(y === 0.85 ? 0.72 : 0.89, 0.06, { color: trim, at: [0, y, 0], turn: [Math.PI / 2, 0, 0] });
  for (const y of [2.55, 1.55]) kit.ring(0.33, 0.08, { color: SILVER, top: SILVER_TOP, at: [0, y, 0.86] }).ball({ color: CYAN, top: CYAN_TOP, at: [0, y, 0.83], size: [0.3, 0.3, 0.1] }, 16);
  const hull = kit.base.clone();
  for (let i = 0; i < 4; i++) { kit.base = hull.clone().multiply(new Matrix4().makeRotationY((i / 4) * TAU + Math.PI / 4)); kit.box(0.16, 1.25, 0.7, { color: trim, top: "#ffb78a", at: [0, 0.92, 1], turn: [-0.42, 0, 0] }, 0.07).ball({ color: trim, at: [0, 0.3, 1.32], size: 0.15 }, 8); }
  kit.base = hull;
  kit.rod(0.52, 0.36, 0.5, { color: "#454b7d", at: [0, 0.6, 0] }, 20);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.ball({ color: SILVER, at: [Math.sin(a) * 0.9, 2.05, Math.cos(a) * 0.9], size: 0.035 }, 5); }
  kit.base = seen;
}
function planet(kit: Kit, at: Triple, r: number, color: string, top: string, ring?: string) {
  kit.ball({ color, top, at, size: r }, 26);
  for (let i = 0; i < 5; i++) { const y = -0.6 + i * 0.3; kit.ring(Math.sqrt(1 - y * y) * r * 0.985, r * 0.045, { color: top, at: [at[0], at[1] + y * r, at[2]], turn: [Math.PI / 2, 0, 0] }); }
  if (ring) for (const [k, w] of [[1.45, 0.09], [1.7, 0.06], [1.9, 0.035]]) kit.ring(r * k, r * w, { color: ring, at, turn: [Math.PI / 2 + 0.35, 0.2, 0], size: [1, 1, 0.35] }, TAU, 44, 6);
}
function dome(kit: Kit, x: number, z: number, r: number, color: string) {
  kit.rod(r * 1.05, r, r * 0.55, { color: SILVER, top: SILVER_TOP, at: [x, r * 0.27, z] }, 24).add(new SphereGeometry(r, 26, 12, 0, TAU, 0, Math.PI / 2), { color, top: "#ffffff", at: [x, r * 0.55, z] });
  for (let i = 0; i < 6; i++) kit.add(new SphereGeometry(r * 1.012, 2, 12, (i / 6) * TAU, 0.07, 0, Math.PI / 2), { color: SILVER_TOP, at: [x, r * 0.55, z] });
  kit.ring(r, r * 0.06, { color: LEMON, at: [x, r * 0.55, z], turn: [Math.PI / 2, 0, 0] });
}

/** Star Station: a moon base with rockets, rovers and a glowing pool. */
export function* build(site: Site): Generator<void> {
  const { random } = site;
  let kit = site.still;

  /* 0. Launch pad */
  site.stop(0, 16.8);
  kit.rod(2.4, 2.2, 0.35, { color: SILVER, top: SILVER_TOP, at: [0, 0.17, 0] }, 34);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.box(0.5, 0.06, 0.24, { color: i % 2 ? NAVY : LEMON, at: [Math.sin(a) * 1.95, 0.37, Math.cos(a) * 1.95], turn: [0, a, 0] }, 0.02, 1); }
  for (let i = 0; i < 9; i++) { for (const x of [-2.6, -1.8]) for (const z of [-0.9, -0.1]) kit.bar([x, i * 0.62, z], [x, (i + 1) * 0.62, z], 0.05, { color: RED }); kit.bar([-2.6, i * 0.62, -0.1], [-1.8, (i + 1) * 0.62, -0.1], 0.03, { color: WHITE }); }
  kit.box(1.4, 0.14, 0.5, { color: RED, at: [-1.4, 3.4, -0.4] }, 0.04).ball({ color: LEMON, at: [-2.2, 5.8, -0.5], size: 0.16 }, 10);
  const ship = site.piece(((k: Kit) => { rocket(k, 1, WHITE, ORANGE); return k; })(new Kit()), [0, 0.35, 0]);
  site.solid(2.4); site.solid(0.8, [-2.2, 0, -0.5]);
  let launch = 0;
  const flame = site.world([0, 0.6, 0]);
  site.play("Launch pad", { hit: [0, 2.4, 0.4], reach: 2.8, stand: [0, 0, 5.4] }, () => { launch = 5; playSound("rocket"); return site.poke(null, [0, 0.4, 1.4], [ORANGE, LEMON, "#ffffff"], undefined, 4); });

  /* 1. Moon base */
  site.stop(1, 17);
  dome(kit, -1.6, -0.3, 1.5, CYAN); dome(kit, 1.7, 0, 1.15, PINK);
  kit.rod(0.5, 0.5, 1.8, { color: SILVER, top: SILVER_TOP, at: [0.1, 0.55, -0.1], turn: [0, 0, Math.PI / 2] }, 18);
  kit.rod(0.62, 0.62, 0.3, { color: NAVY, at: [-1.6, 0.6, 1.2], turn: [Math.PI / 2, 0, 0] }, 22).ring(0.62, 0.1, { color: ORANGE, at: [-1.6, 0.6, 1.36] });
  kit.rod(0.05, 0.05, 1.8, { color: SILVER, at: [1.7, 2.5, 0] }, 8).ball({ color: RED, at: [1.7, 3.45, 0], size: 0.13 }, 10);
  crater(kit, [0.4, 0, 1.9], 0.5);
  site.solid(1.7, [-1.6, 0, -0.3]); site.solid(1.4, [1.7, 0, 0]);
  site.play("Moon base", { hit: [0, 1.2, 0], reach: 2.8, stand: [-1.4, 0, 5] }, () => site.poke(null, [-1.6, 2.3, 0.4], STARS, undefined, 4.5));
  site.settle(); kit = site.still;
  yield;

  /* 2. Big telescope */
  site.stop(2, 18);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; kit.bar([0, 1.9, 0], [Math.sin(a) * 1.4, 0, Math.cos(a) * 1.4], 0.1, { color: SILVER, top: SILVER_TOP }); }
  const scope = site.piece(new Kit().rod(0.5, 0.62, 2.6, { color: VIOLET, top: VIOLET_TOP, at: [0, 0.4, 0] }, 22).rod(0.36, 0.42, 0.9, { color: NAVY, at: [0, -1.2, 0] }, 18).ring(0.64, 0.09, { color: LEMON, at: [0, 1.7, 0], turn: [Math.PI / 2, 0, 0] }).ring(0.52, 0.07, { color: LEMON, at: [0, -0.8, 0], turn: [Math.PI / 2, 0, 0] }).rod(0.56, 0.56, 0.04, { color: CYAN_TOP, at: [0, 1.72, 0] }, 22), [0, 2.4, 0]);
  site.solid(1.4);
  site.play("Telescope", { hit: [0, 2.2, 0], reach: 2, stand: [0, 0, 2.4] }, () => { playSound("star"); return site.poke(null, [0, 4, 0.6], STARS, undefined, 5, true); });

  /* 3. Moon rover */
  site.stop(3, 19);
  const buggy = new Kit();
  buggy.box(1.5, 0.3, 2.3, { color: WHITE, at: [0, 0.75, 0] }, 0.1).box(1.3, 0.14, 0.7, { color: ORANGE, at: [0, 0.98, -0.25] }, 0.05).box(1.3, 0.6, 0.12, { color: ORANGE, at: [0, 1.3, -0.62] }, 0.05).bar([0, 0.9, 0.7], [0, 1.4, 0.45], 0.05, { color: NAVY }).ring(0.22, 0.04, { color: NAVY, at: [0, 1.42, 0.43], turn: [-0.5, 0, 0] });
  for (const x of [-0.95, 0.95]) for (const z of [-0.8, 0.8]) { buggy.ring(0.36, 0.17, { color: NAVY, top: "#565ca8", at: [x, 0.5, z], turn: [0, Math.PI / 2, 0] }).ball({ color: SILVER_TOP, at: [x, 0.5, z], size: 0.18 }, 10); }
  buggy.bar([-0.5, 0.9, -1], [-0.5, 2.3, -1], 0.04, { color: SILVER }).add(new SphereGeometry(0.5, 18, 8, 0, TAU, 0, 1), { color: SILVER_TOP, at: [-0.5, 2.1, -1], turn: [2.4, 0, 0] });
  for (const x of [-0.45, 0.45]) buggy.ball({ color: LEMON, top: "#fffbe0", at: [x, 0.85, 1.17], size: 0.13 }, 10);
  const rover = site.piece(buggy);
  let drive = 0; let driven = 0;
  site.play("Moon rover", { hit: [0, 1, 0], reach: 2.3, stand: [0, 0, 2.9] }, () => { drive = 9; return site.ride(rover, [0, 1.05, -0.2], 0, 9); });
  site.settle(); kit = site.still;
  yield;

  /* 4. Planet garden */
  site.stop(4, 17.4);
  for (const [x, z, h, r, a, b, ring] of [[-2.1, 0, 1.7, 0.7, ORANGE, "#ffc48a", undefined], [0.2, -0.6, 2.7, 1.05, VIOLET, VIOLET_TOP, LEMON], [2.3, 0.1, 1.9, 0.75, CYAN, CYAN_TOP, undefined]] as [number, number, number, number, string, string, string | undefined][]) { kit.rod(0.34, 0.16, h, { color: SILVER, top: SILVER_TOP, at: [x, h / 2, z] }, 14); planet(kit, [x, h + r, z], r, a, b, ring); }
  site.solid(0.7, [-2.1, 0, 0]); site.solid(0.9, [0.2, 0, -0.6]); site.solid(0.7, [2.3, 0, 0.1]);
  site.play("Planet garden", { hit: [0, 2.6, 0], reach: 2.7, stand: [0, 0, 3] }, () => site.poke(null, [0.2, 4.6, -0.3], [ORANGE, VIOLET, CYAN, LEMON], undefined, 5));

  /* 5. Flying saucer ride */
  site.stop(5, 16.8);
  kit.rod(1, 0.55, 1.6, { color: NAVY, top: VIOLET, at: [0, 0.8, 0] }, 20);
  const arms = new Kit();
  arms.ball({ color: LEMON, at: [0, 0.2, 0], size: 0.5 }, 16);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; const [x, z] = [Math.sin(a) * 2.5, Math.cos(a) * 2.5]; arms.bar([0, 0.1, 0], [x, 0, z], 0.1, { color: SILVER_TOP }).ball({ color: [PINK, CYAN, LIME, ORANGE][i], top: "#ffffff", at: [x, 0, z], size: [0.9, 0.26, 0.9] }, 20).ring(0.86, 0.06, { color: LEMON, at: [x, 0, z], turn: [Math.PI / 2, 0, 0] }).rod(0.44, 0.48, 0.24, { color: NAVY, at: [x, 0.22, z] }, 16); for (let k = 0; k < 8; k++) { const b = (k / 8) * TAU; arms.ball({ color: LEMON, at: [x + Math.sin(b) * 0.72, 0.17, z + Math.cos(b) * 0.72], size: 0.07 }, 6); } }
  const saucers = site.piece(arms, [0, 1.9, 0]);
  site.solid(2.7);
  let whirl = 0;
  site.play("Flying saucers", { hit: [0, 1.8, 0.8], reach: 3, stand: [0, 0, 4.4] }, () => { whirl = 9; playSound("whoosh"); return site.ride(saucers, [0, 0.3, 2.5], Math.PI / 2, 9); });
  site.settle(); kit = site.still;
  yield;

  /* 6. Friendly robot */
  site.stop(6, 19);
  kit.rod(1, 0.95, 0.2, { color: SILVER, top: SILVER_TOP, at: [0, 0.1, 0] }, 26);
  const bot = new Kit();
  bot.box(1.25, 1.3, 0.95, { color: CYAN, top: CYAN_TOP, at: [0, 1.4, 0] }, 0.24).box(0.8, 0.6, 0.08, { color: NAVY, at: [0, 1.45, 0.48] }, 0.06).box(1.05, 0.8, 0.85, { color: WHITE, at: [0, 2.55, 0] }, 0.24).box(0.84, 0.46, 0.1, { color: NAVY, at: [0, 2.56, 0.42] }, 0.12).bar([0, 2.95, 0], [0, 3.35, 0], 0.04, { color: SILVER }).ball({ color: RED, at: [0, 3.42, 0], size: 0.13 }, 10).rod(0.3, 0.3, 0.2, { color: SILVER, at: [0, 2.12, 0] }, 14);
  for (const s of [-1, 1]) bot.ball({ color: LIME, at: [s * 0.2, 2.6, 0.47], size: [0.1, 0.13, 0.05] }, 10).box(0.4, 0.8, 0.5, { color: NAVY, top: "#565ca8", at: [s * 0.32, 0.55, 0] }, 0.12).box(0.5, 0.22, 0.75, { color: ORANGE, at: [s * 0.32, 0.22, 0.08] }, 0.08).ball({ color: ORANGE, at: [s * 0.74, 1.8, 0], size: 0.2 }, 12);
  for (let i = 0; i < 3; i++) bot.ball({ color: [RED, LEMON, LIME][i], at: [-0.22 + i * 0.22, 1.45, 0.53], size: 0.08 }, 8);
  bot.ring(0.13, 0.03, { color: LIME, at: [0, 2.46, 0.48], turn: [0, 0, Math.PI] }, Math.PI);
  const robot = site.piece(bot, [0, 0.15, 0]);
  const robotArms = [-1, 1].map((s) => { const a = site.piece(new Kit().rod(0.11, 0.11, 0.85, { color: SILVER, top: SILVER_TOP, at: [0, -0.42, 0] }, 10).ball({ color: ORANGE, at: [0, -0.92, 0], size: 0.19 }, 12), [s * 0.8, 1.95, 0]); return a; });
  let dance = 0;
  site.solid(1.1);
  site.play("Dancing robot", { hit: [0, 1.7, 0], reach: 2, stand: [0, 0, 2.6] }, () => { dance = 6; playSound("boing"); return site.bounce([0, 0, 2.6], 5, 1); });

  /* 7. Crystal cave */
  site.stop(7, 17.2);
  for (const [x, z, s] of [[-2.2, 0, 1.6], [2.2, 0, 1.6], [0, -1.2, 2], [-1.2, -0.7, 1.9], [1.2, -0.7, 1.9]]) kit.ball({ color: ROCK, top: ROCK_TOP, at: [x, s * 0.72, z], size: [s, s * 1.05, s * 0.9] }, 9);
  kit.ball({ color: ROCK, top: ROCK_TOP, at: [0, 3.05, -0.2], size: [2.3, 0.85, 1.4] }, 10).ball({ color: "#241f57", at: [0, 1.1, 0.1], size: [1.15, 1.45, 0.75] }, 16);
  for (let i = 0; i < 14; i++) { const a = -1.9 + i * 0.29; const side = Math.sin(a) * 1.75; const h = 0.8 + (i % 4) * 0.35; kit.add(new ConeGeometry(0.22, h, 6), { color: [CYAN, PINK, LIME, VIOLET][i % 4], top: "#ffffff", at: [side, 0.2 + (Math.abs(i - 6.5) < 3 ? 2.9 : 0.1) + h * 0.2, 0.9 + Math.cos(a) * 0.3], turn: [0.3, 0, -side * 0.25] }); }
  site.solid(2.4, [0, 0, -0.4]);
  site.play("Crystal cave", { hit: [0, 1.6, 0.6], reach: 2.7, stand: [0, 0, 4.6] }, () => { playSound("star", 1.1); return site.along([[0, 0, 4.6], [0, 0, 2.4], [0, 0.1, 0.7], [0, 0.1, 0.6], [0, 0, 2.6], [0, 0, 4.8]], 5); });
  site.settle(); kit = site.still;
  yield;

  /* 8. Radar dish */
  site.stop(8, 18);
  kit.rod(0.95, 0.6, 1.5, { color: SILVER, top: SILVER_TOP, at: [0, 0.75, 0] }, 18).box(0.6, 0.8, 0.1, { color: NAVY, at: [0, 0.6, 0.86] }, 0.05);
  const plate = new Kit();
  for (let i = 0; i < 4; i++) plate.rod(0.4 + i * 0.52, 0.92 + i * 0.52, 0.18 + i * 0.1, { color: i % 2 ? WHITE : SILVER_TOP, top: "#ffffff", at: [0, 0.1 + i * 0.2 + i * i * 0.03, 0] }, 30);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; plate.bar([Math.sin(a) * 1.9, 0.9, Math.cos(a) * 1.9], [0, 2.1, 0], 0.04, { color: RED }); }
  plate.ball({ color: RED, at: [0, 2.15, 0], size: 0.2 }, 12);
  const dish = site.piece(plate, [0, 1.6, 0]);
  site.solid(1.3);
  site.play("Radar dish", { hit: [0, 2, 0], reach: 2.3, stand: [0, 0, 3] }, () => { playSound("bell", 1.25); return site.poke(null, [0, 3.4, 0.8], [RED, LEMON, "#ffffff"], undefined, 5); });

  /* 9. Alien village */
  site.stop(9, 18.4);
  [[-2.2, LIME, 1.1], [0, PINK, 1.45], [2.2, CYAN, 1]].forEach(([x, c, s]) => {
    const k = s as number; const px = x as number;
    kit.rod(0.5 * k, 0.36 * k, 1.5 * k, { color: "#efe6ff", at: [px, 0.75 * k, 0] }, 16).add(new SphereGeometry(1.1 * k, 22, 10, 0, TAU, 0, Math.PI * 0.52), { color: c as string, top: "#ffffff", at: [px, 1.4 * k, 0], size: [1, 0.85, 1] });
    for (let i = 0; i < 7; i++) { const a = i * 0.9; kit.ball({ color: "#ffffff", at: [px + Math.sin(a) * 0.8 * k, 1.4 * k + 0.55 * k, Math.cos(a) * 0.8 * k], size: 0.14 * k }, 8); }
    kit.box(0.4 * k, 0.75 * k, 0.1, { color: NAVY, at: [px, 0.4 * k, 0.48 * k] }, 0.14).ball({ color: LEMON, at: [px, 1.12 * k, 0.42 * k], size: [0.13 * k, 0.13 * k, 0.05] }, 10);
  });
  const locals = [-1.15, 1.1].map((x, i) => {
    const p = new Kit().ball({ color: i ? LIME : VIOLET, top: i ? "#dcffb8" : VIOLET_TOP, at: [0, 0.42, 0], size: [0.34, 0.42, 0.32] }, 16);
    for (let e = -1; e <= 1; e++) p.bar([e * 0.12, 0.75, 0], [e * 0.24, 1.05, 0], 0.03, { color: i ? LIME : VIOLET }).ball({ color: "#ffffff", at: [e * 0.25, 1.12, 0.02], size: 0.12 }, 10).ball({ color: "#17164a", at: [e * 0.25, 1.13, 0.12], size: 0.055 }, 8);
    p.ring(0.13, 0.03, { color: NAVY, at: [0, 0.42, 0.31], turn: [0, 0, Math.PI] }, Math.PI);
    return site.piece(p, [x, 0, 1.3]);
  });
  let hello = 0;
  site.solid(0.9, [-2.2, 0, 0]); site.solid(1.1); site.solid(0.9, [2.2, 0, 0]);
  site.play("Alien village", { hit: [0, 1.4, 0.5], reach: 2.7, stand: [0, 0, 3] }, () => { hello = 5; playSound("boing", 1.2); return site.bounce([0, 0, 3], 4, 1.1); });
  site.settle(); kit = site.still;
  yield;

  /* 10. Low gravity field */
  site.stop(10, 18.6);
  kit.rod(2.4, 2.4, 0.16, { color: NAVY, top: "#4a4fa0", at: [0, 0.08, 0] }, 36).ring(2.4, 0.13, { color: CYAN, top: CYAN_TOP, at: [0, 0.18, 0], turn: [Math.PI / 2, 0, 0] }).ring(1.5, 0.07, { color: PINK, at: [0, 0.17, 0], turn: [Math.PI / 2, 0, 0] }).ring(0.7, 0.07, { color: LEMON, at: [0, 0.17, 0], turn: [Math.PI / 2, 0, 0] });
  const rocks = Array.from({ length: 7 }, (_, i) => site.piece(new Kit().ball({ color: ROCK, top: ROCK_TOP, size: [0.3 + (i % 3) * 0.12, 0.26 + (i % 2) * 0.1, 0.32] }, 7), [Math.sin(i * 0.9) * 1.9, 0.8, Math.cos(i * 0.9) * 1.9]));
  site.play("Low gravity", { hit: [0, 0.8, 0], reach: 2.5, stand: [0, 0, 3.1] }, () => { playSound("whoosh", 0.8); return site.along([[0, 0.1, 2.6], [0.4, 1.6, 0.6], [0.8, 3, -0.6], [-0.6, 3.7, 0.4], [-0.5, 3, 0.8], [0, 1.4, 1.4], [0, 0, 3.1]], 7, 1, 1.25); });

  /* 11. Star signpost with comet */
  site.stop(11, 18.8);
  kit.rod(0.14, 0.1, 3.6, { color: SILVER, top: SILVER_TOP, at: [0, 1.8, 0] }, 12);
  [[2.8, CYAN, 0.2], [2.15, PINK, -0.25], [1.5, LIME, 0.12]].forEach(([y, c, t], i) => kit.box(1.8, 0.42, 0.12, { color: c as string, top: "#ffffff", at: [(i % 2 ? -1 : 1) * 0.55, y as number, 0.12], turn: [0, t as number, 0] }, 0.08).add(new ConeGeometry(0.3, 0.4, 3), { color: c as string, at: [(i % 2 ? -1 : 1) * 1.6, y as number, 0.12], turn: [0, 0, (i % 2 ? 1 : -1) * Math.PI / 2], size: [1, 1, 0.3] }));
  const starKit = new Kit();
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; starKit.add(new ConeGeometry(0.36, 0.95, 4), { color: LEMON, top: "#fff8c8", at: [Math.sin(a) * 0.62, Math.cos(a) * 0.62, 0], turn: [0, 0, -a], size: [1, 1, 0.55] }); }
  starKit.ball({ color: LEMON, top: "#fff8c8", size: [0.52, 0.52, 0.3] }, 14);
  const star = site.piece(starKit, [0, 4.4, 0]);
  site.play("Lucky star", { hit: [0, 2.8, 0], reach: 2.4, stand: [0, 0, 2] }, () => site.poke(star, [0, 4.4, 0], STARS, undefined, 6));
  site.settle(); kit = site.still;
  yield;

  lamps(site, { post: [NAVY, VIOLET], glow: CYAN_TOP, flags: null });
  yield;
  belt(site, 7, 40, (k, place, far) => {
    k.base = place;
    const pick = random();
    if (pick < 0.45) { const c = [CYAN, PINK, VIOLET, LIME][Math.floor(random() * 4)]; for (let i = 0; i < 5; i++) { const h = (far ? 3.6 : 1.8) - i * 0.4; k.add(new ConeGeometry(0.5, h, 6), { color: c, top: "#ffffff", at: [Math.sin(i * 2.4) * i * 0.3, h / 2, Math.cos(i * 2.4) * i * 0.3], turn: [Math.cos(i * 2.4) * 0.2, i, -Math.sin(i * 2.4) * 0.2] }); } }
    else if (pick < 0.75) { for (let i = 0; i < 3; i++) k.ball({ color: ROCK, top: ROCK_TOP, at: [i * 1.1 - 1.1, 0.8 - (i % 2) * 0.2, 0], size: [1.4 - i * 0.2, 1.3 + random() * 0.6, 1.2] }, 8); }
    else { const c = [LIME, PINK, CYAN][Math.floor(random() * 3)]; let x = 0; for (let i = 0; i < 6; i++) { const nx = Math.sin(i * 0.9) * 0.5; k.bar([x, i * 0.55, 0], [nx, (i + 1) * 0.55, 0], 0.17 - i * 0.012, { color: "#4fb8a0", top: "#9ff0d8" }); x = nx; } k.ball({ color: c, top: "#ffffff", at: [x, 3.7, 0], size: 0.85, sway: 0.05 }, 14); for (let i = 0; i < 5; i++) k.ball({ color: LEMON, at: [x + Math.sin(i * 1.3) * 0.75, 3.7 + Math.cos(i * 1.3) * 0.5, 0.5], size: 0.13, sway: 0.05 }, 7); }
  });
  site.settle(); kit = site.still;
  yield;
  scatter(site, 24, "stone", [ROCK, ROCK_TOP]);
  kit.base = new Matrix4();
  for (let i = 0; i < 22; i++) { const a = random() * TAU; const r = i % 2 ? 29 + random() * 9 : 14.2 + random(); crater(kit, [Math.sin(a) * r, 0.12, Math.cos(a) * r], 0.4 + random() * 0.6); }
  // Worlds in the sky, far away.
  planet(kit, [62, 46, -70], 13, "#ff8f5a", "#ffd0a0", "#ffe9b8"); planet(kit, [-80, 38, 40], 9, CYAN, CYAN_TOP); planet(kit, [10, 52, 88], 8, PINK, "#ffd3ee"); planet(kit, [-50, 60, -76], 6, LIME, "#ecffd0", VIOLET_TOP);
  site.settle();
  yield;
  site.here = new Matrix4();
  const bubbles = Array.from({ length: 9 }, (_, i) => site.piece(new Kit().ball({ color: "#b8ffdc", top: "#ffffff", size: 0.25 + (i % 3) * 0.12 }, 12)));
  const ufoKit = new Kit().ball({ color: SILVER, top: SILVER_TOP, size: [1.7, 0.42, 1.7] }, 26).add(new SphereGeometry(0.85, 20, 10, 0, TAU, 0, Math.PI / 2), { color: CYAN, top: "#ffffff", at: [0, 0.22, 0] });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; ufoKit.ball({ color: [RED, LEMON, LIME][i % 3], at: [Math.sin(a) * 1.4, -0.12, Math.cos(a) * 1.4], size: 0.14 }, 8); }
  const ufo = site.piece(ufoKit);

  site.treasure(0, () => {
    const k = site.still;
    k.rod(1.75, 1.75, 0.3, { color: SILVER, top: SILVER_TOP, at: [0, 0.15, 0] }, 30).ring(1.75, 0.13, { color: PINK, at: [0, 0.3, 0], turn: [Math.PI / 2, 0, 0] });
    const pad = new Kit().ball({ color: "#dfd6ff", top: "#ffffff", at: [0, 0, 0], size: [1.6, 0.62, 1.6] }, 26);
    for (let i = 0; i < 6; i++) pad.ball({ color: "#b8a9f0", at: [Math.sin(i * 1.1) * 0.95, 0.46, Math.cos(i * 1.1) * 0.95], size: [0.24, 0.06, 0.24] }, 10);
    const moon = site.piece(pad, [0, 0.5, 0]);
    let dip = 0;
    site.tick((_t, dt) => { dip = Math.max(0, dip - dt * 2); moon.scale.set(1 + dip * 0.08, 1 - dip * 0.25, 1 + dip * 0.08); });
    site.solid(1.8);
    site.play("Moon bouncer", { hit: [0, 0.8, 0], reach: 2, stand: [0, 0, 2.6] }, () => site.bounce([0, 1.1, 0], 5, 6.5, () => { dip = 1; }));
  });
  site.treasure(1, () => {
    const k = site.still;
    k.rod(0.7, 0.4, 1.5, { color: NAVY, top: VIOLET, at: [0, 0.75, 0] }, 20);
    const ball = new Kit();
    planet(ball, [0, 0, 0], 1.05, ORANGE, "#ffd0a0");
    ball.ring(2, 0.2, { color: LEMON, top: "#fff6c8", turn: [Math.PI / 2, 0, 0], size: [1, 1, 0.35] }, TAU, 44, 8).ring(2.4, 0.1, { color: PINK, turn: [Math.PI / 2, 0, 0], size: [1, 1, 0.35] }, TAU, 44, 8);
    const spin = site.piece(ball, [0, 2.4, 0]);
    let on = 0;
    site.tick((t, dt) => { on = Math.max(0, on - dt); spin.rotation.y += dt * (0.3 + Math.min(1, on) * 1.6); spin.rotation.x = Math.sin(t * 0.8) * 0.12; });
    site.solid(1.2);
    site.play("Planet spinner", { hit: [0, 2.2, 0], reach: 2.5, stand: [0, 0, 3] }, () => { on = 9; return site.ride(spin, [0, 0.1, 2.05], Math.PI / 2, 9); });
  });
  site.treasure(2, () => {
    const k = site.still;
    k.rod(1.5, 1.4, 0.2, { color: SILVER, top: SILVER_TOP, at: [0, 0.1, 0] }, 28);
    const fly = new Kit();
    // A rocket lying along its flight, with an open seat.
    const lying = new Kit();
    rocket(lying, 0.85, WHITE, RED);
    fly.adopt(lying.geometry().applyMatrix4(new Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 1.25, -2.1)));
    fly.rod(0.5, 0.56, 0.24, { color: NAVY, at: [0, 1.98, -0.3] }, 18).ring(0.55, 0.08, { color: LEMON, at: [0, 2.1, -0.3], turn: [Math.PI / 2, 0, 0] });
    const craft = site.piece(fly, [0, 0.1, 0]);
    site.solid(1.5);
    site.play("Rocket ride", { hit: [0, 1.4, 0], reach: 2.5, stand: [2, 0, 1] }, () => { playSound("rocket"); return site.fly(craft, [0, 1.98, -0.3], 15, 20, 16, -0.2); });
  });

  site.tick((t, dt, glee) => {
    launch = Math.max(0, launch - dt); drive = Math.max(0, drive - dt); whirl = Math.max(0, whirl - dt); dance = Math.max(0, dance - dt); hello = Math.max(0, hello - dt);
    // The rocket goes up, looks around and lands again.
    const flight = launch > 0 ? Math.sin((1 - launch / 5) * Math.PI) : 0;
    ship.position.y = flight * 9; ship.rotation.y = flight * 3; ship.rotation.z = launch > 4.4 ? Math.sin(t * 60) * 0.012 : 0;
    if (launch > 0.4 && Math.random() < dt * 26) sparks.burst(flame.clone().setY(flame.y + flight * 9), [ORANGE, LEMON, "#ffffff"], 3, 1.6, 0.26);
    scope.rotation.set(0.75, Math.sin(t * 0.22) * 0.9, 0, "YXZ");
    if (drive > 0) driven += dt * 1.5;
    rover.position.set(Math.sin(driven) * 1.9, Math.abs(Math.sin(driven * 7)) * 0.07 * Math.min(1, drive), 1.9 - Math.cos(driven) * 1.9); rover.rotation.y = driven + Math.PI / 2;
    saucers.rotation.y += dt * (0.35 + Math.min(1, whirl) * 1.3 + glee * 1.3); saucers.position.y = Math.sin(t * 1.3) * 0.25 + Math.min(1, whirl) * 0.7; saucers.rotation.z = Math.sin(t * 0.9) * 0.08;
    const beat = Math.min(1, dance + glee);
    robot.rotation.y = Math.sin(t * 5) * 0.4 * beat; robot.position.y = Math.abs(Math.sin(t * 6)) * 0.18 * beat;
    robotArms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (0.25 + beat * (1.5 + Math.sin(t * 8 + i * 2) * 0.8)); });
    dish.rotation.set(0.55, t * 0.35, 0, "YXZ");
    locals.forEach((p, i) => { p.position.y = Math.abs(Math.sin(t * 4 + i)) * 0.4 * Math.min(1, hello + glee); p.rotation.y = Math.sin(t * 0.7 + i * 2) * 0.6; });
    rocks.forEach((r, i) => { r.position.y = Math.sin(t * 0.7 + i * 1.3) * 0.6 + (i % 3) * 0.5; r.rotation.set(t * 0.3 + i, t * 0.2, 0); });
    star.rotation.y = t * 1.1;
    bubbles.forEach((b, i) => { const s = (t * 0.12 + i / 9) % 1; b.position.set(Math.sin(i * 2.4) * (3 + (i % 4) * 1.6), -0.6 + s * 2.8, Math.cos(i * 2.4) * (3 + (i % 4) * 1.6)); b.scale.setScalar(Math.sin(s * Math.PI)); });
    const a = t * 0.12; ufo.position.set(Math.sin(a) * 14, 8.5 + Math.sin(t * 0.8) * 0.8, Math.cos(a) * 14); ufo.rotation.set(Math.sin(t) * 0.1, t * 0.9, 0.1);
  });
}
