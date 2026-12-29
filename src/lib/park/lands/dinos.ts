import { Matrix4 } from "three";
import { playSound } from "@/lib/sound";
import { belt, lamps, puffs, scatter } from "../build";
import { Kit, TAU, type Triple } from "../kit";
import { height, trail, type Look } from "../land";
import type { Site } from "../site";
import { made } from "../surface";
import { Steam } from "../vapor";

const CREAM = "#fff3d6";
const BONE = "#fbeecb";
const RED = "#f2574a";
const LEMON = "#ffd84d";
const TEAL = "#22b8a6";
const VIOLET = "#9277f2";
const ORANGE = "#ff9447";
const ROCK = "#8d7a6b";
const ROCK_TOP = "#cbb49a";
const LEAF = "#1f8f4e";
const LEAF_TOP = "#8be05c";
const INK = "#1c1a2e";
/** Side on to the path, nose toward +x. */
const ALONG = Math.PI / 2;

made("stone", ROCK, ROCK_TOP, "#8f6a56", "#7a5a4e", "#b98d6e");
made("wood", "#a5713f", "#a87643", "#9a6d42", "#6d4a2c", "#8a5a34", "#b57c48", "#d6a566", "#a4683a");
made("plain", BONE);

export const look: Look = {
  grass: "#5dbb4c", light: "#93db58", far: "#2f9a58", path: "#d9b27a", edge: "#f3dcae", shore: "#c9a874",
  sky: ["#fff0d2", "#8fdcf2", "#3fa9ec"], fog: "#e4f2d8", shade: ["#fff6e2", "#86b85c"], sun: "#ffe9b8",
  water: ["#1f9fa8", "#6fe0c8", "#f2fff6"], blades: ["#3fa53f", "#b6ea62"], air: "leaves", cloud: ["#ffe9cf", "#ffffff"],
};

export function fern(kit: Kit, random: () => number, place: Matrix4, size = 1) {
  kit.base = place;
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + random(); kit.ball({ color: LEAF, top: LEAF_TOP, at: [Math.sin(a) * 0.62 * size, 0.5 * size, Math.cos(a) * 0.62 * size], size: [0.16 * size, 0.05 * size, 0.78 * size], turn: [-0.5, a, 0], sway: 0.04 }, 7); }
}
function jungle(kit: Kit, random: () => number, place: Matrix4) {
  kit.base = place;
  if (random() < 0.4) {
    // A tree fern.
    const tall = 3 + random() * 1.6;
    kit.rod(0.3, 0.2, tall, { color: "#6d4a2c", top: "#9a6d42", at: [0, tall / 2, 0] }, 9);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; kit.ball({ color: LEAF, top: LEAF_TOP, at: [Math.sin(a) * 1.25, tall + 0.2, Math.cos(a) * 1.25], size: [0.36, 0.09, 1.4], turn: [0.3, a, 0], sway: 0.07 }, 8); }
    return;
  }
  const tall = 2.6 + random() * 1.4;
  kit.rod(0.42, 0.26, tall, { color: "#6d4a2c", top: "#9a6d42", at: [0, tall / 2, 0] }, 9);
  puffs(kit, random, [0, tall + 1.3, 0], 1.9, 1.35, random() < 0.5 ? "#17804a" : "#2c9440", random() < 0.5 ? "#6fd257" : "#a4e35a", 0.05, 6);
}
function rock(kit: Kit, at: Triple, size: Triple) { kit.ball({ color: ROCK, top: ROCK_TOP, at, size }, 9); }

/** Dinosaur Valley: a puffing volcano, nests, bones and big friendly dinosaurs. */
export function* build(site: Site): Generator<void> {
  const { random } = site;
  let kit = site.still;

  /* 0. Sleepy long-neck */
  site.stop(0, 18.6);
  const long = site.beast("wild-longneck", [-0.4, 0, 0], { size: 2.3, turn: ALONG }).root;
  site.solid(2);
  let nod = 0;
  site.play("Long-neck ride", { hit: [0.2, 2.2, 0], reach: 2.7, stand: [0, 0, 3] }, () => { playSound("roar"); nod = 7; return site.ride(long, [-0.35, 2.05, 0], Math.PI / 2, 7); });

  /* 1. Nest of eggs */
  site.stop(1, 20.6);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; kit.bar([Math.sin(a) * 1.4, 0.2, Math.cos(a) * 1.4], [Math.sin(a + 0.7) * 1.4, 0.45, Math.cos(a + 0.7) * 1.4], 0.12, { color: "#a87643", top: "#d6a566" }); }
  const eggs = [[-0.55, "#ffe1ea"], [0.1, "#dff4ff"], [0.7, "#fff0b8"]].map(([x, c], i) => { const e = new Kit(); e.ball({ color: c as string, top: "#ffffff", at: [0, 0.55, 0], size: [0.38, 0.52, 0.38] }, 16); for (let k = 0; k < 5; k++) e.ball({ color: [RED, TEAL, VIOLET][i], at: [Math.sin(k * 1.4) * 0.33, 0.4 + (k % 3) * 0.2, Math.cos(k * 1.4) * 0.33], size: 0.08 }, 6); return site.piece(e, [x as number, 0.1, i % 2 ? 0.35 : -0.15]); });
  let wiggle = 0;
  site.solid(1.4);
  site.play("Nest", { hit: [0, 0.8, 0], reach: 1.9, stand: [0, 0, 2.3] }, () => { wiggle = 3; return site.poke(null, [0, 1.1, 0], [CREAM, LEMON, "#dff4ff"], undefined, 3.5); });

  /* 2. Mud slide off a rock */
  site.stop(2, 18.8, 0.3);
  rock(kit, [0, 1, -0.6], [1.8, 1.7, 1.5]); rock(kit, [-1.4, 0.5, -0.2], [0.9, 0.8, 0.9]); rock(kit, [1.4, 0.4, -0.4], [0.8, 0.7, 0.8]);
  for (let i = 0; i <= 9; i++) { const t = i / 9; kit.box(1.15, 0.16, 0.55, { color: "#a4683a", top: "#c98a56", at: [0, 2.35 * (1 - t) ** 1.3 + 0.18, 0.4 + t * 3.4], turn: [0.62 * (1 - t * 0.85), 0, 0] }, 0.07); }
  site.solid(2);
  site.play("Mud slide", { hit: [0, 1.6, 0.4], reach: 2.4, stand: [1.4, 0, 4] }, () => { playSound("whoosh"); return site.along([[1.4, 0, 4], [2.2, 0.3, 1.4], [1.7, 1.2, -0.4], [0.4, 2.6, -0.8], [0, 2.75, -0.1], [0, 2.3, 0.9], [0, 1.2, 2], [0, 0.5, 3.2], [0, 0, 4.6]], 5, 0); });
  site.settle(); kit = site.still;
  yield;

  /* 3. Bone arch */
  site.stop(3, 20);
  for (let i = 0; i < 5; i++) kit.ring(1.75 - i * 0.12, 0.13, { color: BONE, top: "#ffffff", at: [0, 0.05, 0.9 - i * 0.55], size: [1, 1.25, 1] }, Math.PI);
  kit.bar([0, 2.2, 1.1], [0, 1.6, -1.6], 0.16, { color: BONE });
  kit.ball({ color: BONE, top: "#ffffff", at: [0, 2.3, 1.7], size: [0.62, 0.46, 0.7] }, 16).ball({ color: INK, at: [-0.26, 2.42, 2.22], size: [0.14, 0.15, 0.1] }, 10).ball({ color: INK, at: [0.26, 2.42, 2.22], size: [0.14, 0.15, 0.1] }, 10);
  for (let i = -2; i <= 2; i++) kit.cone(0.07, 0.2, { color: "#ffffff", at: [i * 0.17, 1.95, 2.25], turn: [Math.PI, 0, 0] }, 6);
  site.play("Bone tunnel", { hit: [0, 1.6, 0.6], reach: 2.2, stand: [0, 0, 2.8] }, () => site.along([[0, 0, 2.8], [0, 0, 1], [0, 0, -1.6], [2, 0, -2.6], [2.8, 0, 0], [1.6, 0, 2.6], [0, 0, 2.8]], 4, 0));

  /* 4. Plated friend */
  site.stop(4, 20);
  const plated = site.beast("wild-stego", [0, 0, 0], { size: 2, turn: ALONG }).root;
  site.solid(1.6);
  let wag = 0;
  site.play("Stegosaurus", { hit: [0, 1.4, 0], reach: 2.2, stand: [0, 0, 2.3] }, () => { playSound("roar"); wag = 5; return site.ride(plated, [0.62, 1.52, 0], Math.PI / 2, 5); });

  /* 5. Mushroom drums */
  site.stop(5, 20.4);
  const caps = [[-1.5, 0.95, 0.9, RED], [0, 0.8, 1.35, VIOLET], [1.5, 0.9, 1, TEAL]].map(([x, wide, tall, c]) => {
    kit.rod(0.3, 0.24, tall as number, { color: CREAM, at: [x as number, (tall as number) / 2, 0] }, 14);
    const cap = new Kit();
    cap.ball({ color: c as string, top: c as string, size: [wide as number, (wide as number) * 0.55, wide as number] }, 18);
    for (let k = 0; k < 6; k++) cap.ball({ color: "#ffffff", at: [Math.sin(k * 1.9) * (wide as number) * 0.6, (wide as number) * 0.42, Math.cos(k * 1.9) * (wide as number) * 0.6], size: [0.13, 0.07, 0.13] }, 8);
    return site.piece(cap, [x as number, tall as number, 0]);
  });
  const boing = [0, 0, 0];
  site.solid(1.9);
  site.play("Bouncy mushrooms", { hit: [0, 1.2, 0], reach: 2.3, stand: [0, 0, 2.3] }, () => { playSound("boing");
    const hops: Triple[] = [[-1.5, 1.4, 0], [0, 1.78, 0], [1.5, 1.48, 0], [0, 1.78, 0], [-1.5, 1.4, 0], [0, 1.78, 0]];
    const run = site.bounce([0, 0, 0], 6, 2);
    let seen = -1;
    return { ...run, frame: (t, dt, hero) => {
      run.frame(t, dt, hero);
      const n = Math.min(5, Math.floor(t * 6));
      if (n !== seen) { seen = n; boing[Math.round(hops[n][0] / 1.5) + 1] = 1; }
      const part = t * 6 - n;
      const a = hops[n];
      const b = hops[Math.min(5, n + 1)];
      const p = site.world([a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part, 0]);
      const o = site.world([0, 0, 0]);
      hero.carry(p.add(hero.at.clone().sub(o)), hero.root.quaternion.clone(), 1, "jump");
    } };
  });
  site.settle(); kit = site.still;
  yield;

  /* 6. Three-horn */
  site.stop(6, 19.8);
  const horns = site.beast("wild-trike", [0, 0, 0], { size: 2, turn: ALONG }).root;
  site.solid(1.6);
  site.play("Triceratops", { hit: [0, 1.3, 0], reach: 2.2, stand: [0, 0, 2.3] }, () => { playSound("roar"); wag = 5; return site.ride(horns, [-0.25, 1.7, 0], Math.PI / 2, 5); });

  /* 7. Fossil dig */
  site.stop(7, 20.6);
  kit.rod(1.9, 1.9, 0.12, { color: "#e2bd84", top: "#f3d8a4", at: [0, 0.05, 0] }, 30);
  for (let i = 0; i < 6; i++) kit.bar([-0.9 + i * 0.32, 0.14, -0.35], [-0.9 + i * 0.32, 0.14, 0.35], 0.06, { color: BONE });
  kit.bar([-1.1, 0.16, 0], [0.9, 0.16, 0], 0.08, { color: BONE }).ball({ color: BONE, at: [1.2, 0.2, 0], size: [0.34, 0.2, 0.28] }, 12);
  kit.bar([1.5, 0, -1], [1.75, 1.3, -1.2], 0.05, { color: "#a5713f" }).box(0.4, 0.5, 0.08, { color: "#7b89a8", at: [1.48, 0.2, -0.98] }, 0.05);
  site.play("Fossil dig", { hit: [0, 0.6, 0], reach: 2, stand: [0, 0, 1.2] }, () => { playSound("pop"); return site.poke(null, [0, 0.4, 0], ["#e2bd84", BONE, "#ffffff"], undefined, 6); });

  /* 8. Log bridge over a hot spring */
  site.stop(8, 19.4);
  kit.rod(1.7, 1.7, 0.1, { color: "#59d9d0", top: "#a4f5e4", at: [0, 0.05, 0] }, 28);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; rock(kit, [Math.sin(a) * 1.85, 0.15, Math.cos(a) * 1.85], [0.4, 0.32, 0.36]); }
  kit.rod(0.34, 0.34, 5, { color: "#8a5a34", top: "#b57c48", at: [0, 0.75, 0], turn: [0, 0, Math.PI / 2] }, 14);
  site.solid(1.7);
  site.play("Log bridge", { hit: [0, 1, 0], reach: 2.3, stand: [-2.9, 0, 0.8] }, () => site.along([[-2.9, 0, 0.8], [-2.5, 1.1, 0], [-1, 1.1, 0], [0.4, 1.1, 0], [2.2, 1.1, 0], [3, 0, 0.8]], 4));
  site.settle(); kit = site.still;
  yield;

  /* 9. Caveman's painted cave */
  site.stop(9, 18, 0, 1);
  rock(kit, [0, 1.3, -0.9], [2.6, 2.2, 1.7]); rock(kit, [-2, 0.7, 0], [1, 1, 1]); rock(kit, [2, 0.7, 0], [1, 1.1, 1]);
  kit.ball({ color: "#3a2c33", at: [0, 0.75, 0.5], size: [0.95, 1.1, 0.5] }, 18);
  [[-1.4, 2.1, RED], [1.35, 2.2, LEMON], [0.1, 2.75, TEAL]].forEach(([x, y, c]) => { kit.ball({ color: c as string, at: [x as number, y as number, 0.38], size: [0.24, 0.24, 0.1] }, 10); for (let k = -1; k <= 1; k++) kit.ball({ color: c as string, at: [(x as number) + k * 0.2, (y as number) + 0.34, 0.3], size: [0.07, 0.13, 0.08] }, 8); });
  site.solid(2.6, [0, 0, -0.8]);
  site.play("Echo cave", { hit: [0, 1.2, 0.4], reach: 2.2, stand: [0, 0, 2.4] }, () => { playSound("roar"); return site.along([[0, 0, 2.4], [0, 0, 1], [0, 0.1, -0.6], [0, 0.1, -0.7], [0, 0, 1], [0, 0, 2.6]], 4); });

  /* 10. Fruit bush */
  site.stop(10, 20.4);
  puffs(kit, random, [0, 1, 0], 1.6, 1, LEAF, LEAF_TOP, 0.03, 7);
  for (let i = 0; i < 11; i++) { const a = i * 1.7; kit.ball({ color: [RED, ORANGE, VIOLET][i % 3], at: [Math.sin(a) * 1.4, 0.8 + (i % 4) * 0.28, Math.cos(a) * 1.35], size: 0.17 }, 9); }
  site.solid(1.5);
  site.play("Berry bush", { hit: [0, 1.1, 0], reach: 2, stand: [0, 0, 2.3] }, () => { playSound("pop"); return site.poke(null, [0, 1.6, 0.4], [RED, ORANGE, VIOLET, LEAF_TOP], undefined, 5); });

  /* 11. Rex */
  site.stop(11, 19.8, -0.6);
  const rex = site.beast("wild-rex", [0, 0, 0], { size: 1.95, turn: ALONG }).root;
  let roar = 0;
  site.solid(1.3);
  site.play("Big Rex", { hit: [0.2, 1.8, 0], reach: 2.2, stand: [1.8, 0, 1.6] }, () => { playSound("roar"); roar = 3; return site.poke(null, [1.4, 2.5, 0], [LEMON, CREAM, ORANGE], undefined, 4); });
  site.settle();
  yield;

  lamps(site, { post: ["#6d4a2c", "#a5713f"], glow: "#ffcf6b", flags: null });
  yield;
  belt(site, 11, 48, (k, place) => jungle(k, random, place));
  site.settle();
  yield;
  scatter(site, 30, "bush", [LEAF, LEAF_TOP]);
  scatter(site, 30, "stone", [ROCK, ROCK_TOP]);
  kit = site.still;
  for (let i = 0; i < 34; i++) { let a = random() * TAU; const r = i % 2 ? 29 + random() * 9 : 21.2 + random() * 0.8; while (trail(a - 0.05, r) + trail(a + 0.05, r) > 0) a += 0.06; if (!site.taken(Math.sin(a) * r, Math.cos(a) * r, 1)) fern(kit, random, new Matrix4().setPosition(Math.sin(a) * r, height(Math.sin(a) * r, Math.cos(a) * r), Math.cos(a) * r), 0.7 + random() * 0.6); }
  site.settle();
  yield;

  /* The volcano on its island */
  kit = site.still;
  kit.base = new Matrix4();
  kit.rod(5.4, 1.5, 6.4, { color: "#7a5a4e", top: "#b98d6e", at: [0, 2.4, 0] }, 22).ring(1.45, 0.34, { color: "#8f6a56", at: [0, 5.6, 0], turn: [Math.PI / 2, 0, 0] }).rod(1.35, 1.35, 0.2, { color: "#ff7a2f", top: "#ffd23f", at: [0, 5.5, 0] }, 20);
  for (let i = 0; i < 5; i++) { const a = i * 1.3; for (let k = 0; k < 5; k++) { const r = 1.55 + k * 0.62; kit.ball({ color: "#ff7a2f", top: "#ffcf4a", at: [Math.sin(a + Math.sin(k) * 0.08) * r, 5.4 - k * 1, Math.cos(a + Math.sin(k) * 0.08) * r], size: [0.3, 0.52, 0.3] }, 8); } }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; fern(kit, random, new Matrix4().setPosition(Math.sin(a) * 5.6, -0.4, Math.cos(a) * 5.6), 1); }
  site.settle();
  site.here = new Matrix4();
  const plume = new Steam(9, "#e6d3cf");
  let billow = 0;
  plume.mesh.applyMatrix4(site.here);
  site.group.add(plume.mesh);
  site.play("Volcano", { hit: [0, 3.4, 0], reach: 4.6, stand: [0, 0, 13] }, () => { playSound("rocket"); erupt = 4; return site.poke(null, [0, 5.8, 0], ["#ff9447", "#ffd84d", "#ff9ac2", "#8fe3c0"], undefined, 11); });
  let erupt = 0;
  yield;

  site.treasure(0, () => {
    const e = new Kit();
    e.ball({ color: "#dff4ff", top: "#ffffff", at: [0, 1.15, 0], size: [0.95, 1.25, 0.95] }, 22);
    for (let k = 0; k < 12; k++) { const a = k * 2.4; const y = 0.5 + (k % 5) * 0.34; const r = 0.93 * Math.sqrt(Math.max(0, 1 - ((y - 1.15) / 1.25) ** 2)); e.ball({ color: [VIOLET, TEAL, ORANGE][k % 3], at: [Math.sin(a) * r, y, Math.cos(a) * r], size: 0.17 }, 8); }
    const egg = site.piece(e);
    const baby = site.beast("wild-hatchling", [0, 0, 0], { size: 2.1 }).root;
    baby.scale.setScalar(0.001);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; site.still.bar([Math.sin(a) * 1.25, 0.15, Math.cos(a) * 1.25], [Math.sin(a + 0.8) * 1.25, 0.4, Math.cos(a + 0.8) * 1.25], 0.12, { color: "#a87643", top: "#d6a566" }); }
    let hatch = 0;
    site.tick((t, dt) => {
      hatch = Math.max(0, hatch - dt);
      const out = hatch > 0 ? Math.min(1, (8 - hatch) * 1.5, hatch * 2) : 0;
      baby.scale.setScalar(Math.max(0.001, out * 0.62));
      baby.position.y = Math.abs(Math.sin(t * 6)) * 0.5 * out;
      baby.rotation.y = t * 2 * out;
      egg.scale.setScalar(Math.max(0.001, 1 - out));
      egg.rotation.z = Math.sin(t * 9) * (t % 4 < 0.8 ? 0.1 : 0.01);
    });
    site.solid(1.4);
    site.play("Hatching egg", { hit: [0, 1.1, 0], reach: 1.8, stand: [0, 0, 2.4] }, () => { playSound("pop"); hatch = 8; return site.poke(null, [0, 1.4, 0], ["#dff4ff", LEMON, "#63cf8f"], undefined, 5); });
  });
  site.treasure(1, () => {
    // A long-neck to slide down.
    const k = site.still;
    site.beast("wild-longneck", [0, 0, 0], { size: 2.3, turn: ALONG, color: "#c4f0c8" });
    // Steps up its tail.
    [0.7, 0.8, 0.95, 1.12, 1.33, 1.6, 1.86].forEach((y, i) => { const x = -2.95 + i * 0.28; k.bar([x, y, -0.36], [x, y, 0.36], 0.05, { color: LEMON }); });
    site.solid(1.9);
    site.play("Dino slide", { hit: [0.6, 2.4, 0], reach: 2.7, stand: [0, 0, 2.4] }, () => { playSound("whoosh"); return site.along([[0, 0, 2.4], [-2.4, 0.4, 0.8], [-1.6, 1.4, 0], [-0.2, 2.25, 0], [0.75, 2.7, 0], [1.3, 4.7, 0], [1.05, 3.6, 0], [0.6, 2.5, 0], [-0.3, 2.2, 0], [-1.4, 1.6, 0], [-2.7, 0.95, 0], [-3.7, 0, 0.6]], 7); });
  });
  site.treasure(2, () => {
    const flyer = site.beast("wild-pterosaur", [0, 0, 0], { size: 2 });
    const craft = flyer.root;
    site.tick((t) => { const { e0, e1 } = flyer.joint; if (e0 && e1) { e1.rotation.z = Math.sin(t * 3.2) * 0.22; e0.rotation.z = -e1.rotation.z; } });
    site.solid(1.2);
    site.play("Flying reptile ride", { hit: [0, 1.2, 0], reach: 2.2, stand: [0, 0, 2.6] }, () => { playSound("whoosh"); return site.fly(craft, [0, 1.12, -0.1], 9.5, 20, 14, 0.25); });
  });

  site.tick((t, dt, glee) => {
    nod = Math.max(0, nod - dt); wiggle = Math.max(0, wiggle - dt); wag = Math.max(0, wag - dt); roar = Math.max(0, roar - dt); erupt = Math.max(0, erupt - dt);
    const n = Math.min(1, nod);
    long.rotation.set(0, Math.sin(t * 0.4) * 0.12, Math.sin(t * (0.7 + n * 2.6)) * (0.03 + n * 0.09));
    long.position.y = Math.abs(Math.sin(t * 5.2)) * 0.18 * n;
    eggs.forEach((e, i) => { e.rotation.z = Math.sin(t * 13 + i) * (0.02 + Math.min(1, wiggle) * 0.2 + (Math.sin(t * 0.7 + i * 2) > 0.93 ? 0.13 : 0)); });
    for (const [i, d] of [plated, horns].entries()) { const go = Math.min(1, wag) + glee * 0.4; d.rotation.set(0, Math.sin(t * 0.5 + i) * 0.16, Math.sin(t * 6) * 0.05 * go); d.position.y = Math.abs(Math.sin(t * 6)) * 0.32 * go; }
    caps.forEach((c, i) => { boing[i] = Math.max(0, boing[i] - dt * 2.6); const s = boing[i] * 0.3; c.scale.set(1 + s * 0.4, 1 - s, 1 + s * 0.4); });
    const r = Math.min(1, roar) + glee * 0.5;
    rex.rotation.set(0, Math.sin(t * 0.45) * 0.25, 0.04 * Math.sin(t * 1.2) + r * Math.sin(t * 9) * 0.05);
    rex.position.y = Math.abs(Math.sin(t * 8)) * 0.3 * r;
    billow += dt * (0.1 + Math.min(1, erupt) * 0.28);
    plume.run((i, count) => { const s = (billow + i / count) % 1; return { at: [Math.sin(i * 2 + s * 3) * (0.3 + s * 1.8) + s * 2.4, 5.6 + s * 8.5, Math.cos(i * 2 + s * 3) * (0.3 + s * 1.4)], size: 1.6 + s * 4.6, solid: Math.min(1, s * 7) * (1 - s) ** 1.2 }; });
  });
}
