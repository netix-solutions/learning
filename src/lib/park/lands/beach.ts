import { CircleGeometry, Color, ConeGeometry, Matrix4, Quaternion, SphereGeometry, Vector3 } from "three";
import { playSound } from "@/lib/sound";
import { belt, lamps, scatter } from "../build";
import { Kit, TAU } from "../kit";
import type { Look } from "../land";
import type { Site } from "../site";
import { made } from "../surface";

const CREAM = "#fff8e8";
const RED = "#ff5f57";
const BLUE = "#2f7bf2";
const TEAL = "#1fc3bd";
const LEMON = "#ffdb4d";
const PINK = "#ff8dbb";
const SAND = "#f1c877";
const SAND_TOP = "#ffe6a8";
const WOOD = "#b98353";
const WOOD_LIGHT = "#e4bb86";

made("wood", WOOD, WOOD_LIGHT, "#a5713f", "#c58a52", "#9a5f2e", "#8a5230");
made("enamel", RED, BLUE, TEAL, LEMON, PINK);
made("sand", SAND, SAND_TOP, "#f0c983");

export const look: Look = {
  grass: "#f7dc96", light: "#ffedb8", far: "#8fd673", path: "#e2b877", edge: "#fff3d3", shore: "#ffeec2",
  sky: ["#d6f8ff", "#4fd0ff", "#1f9df5"], fog: "#d2f6ff", shade: ["#f2fcff", "#ead49a"], sun: "#fff3d0",
  water: ["#0fa7d8", "#5fe6e2", "#ffffff"], blades: null, air: null, cloud: ["#d8f2ff", "#ffffff"],
};

export function palm(kit: Kit, random: () => number, place: Matrix4) {
  kit.base = place;
  const lean = (random() - 0.5) * 1.6;
  const tall = 4.2 + random() * 1.6;
  let x = 0;
  for (let i = 0; i < 6; i++) { const next = lean * ((i + 1) / 6) ** 1.6; kit.bar([x, (i / 6) * tall, 0], [next, ((i + 1) / 6) * tall, 0], 0.22 - i * 0.018, { color: i % 2 ? "#8a7052" : "#7d6448", of: "bark" }); x = next; }
  // Each frond is two sheets of leaves, one rising from the crown and one hanging from its end.
  const [low, high] = [new Color("#4b6b2c"), new Color("#a3b85a")];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + random() * 0.4;
    const up = i % 2 ? 0.5 : 0.95;
    const way = new Vector3(Math.sin(a), 0, Math.cos(a));
    const light = way.clone().multiplyScalar(0.5).setY(0.85).normalize();
    const turn = (tilt: number) => new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), a).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), tilt));
    const root = new Vector3(x, tall, 0);
    const bend = root.clone().addScaledVector(way, Math.sin(Math.PI / 2 - up * 0.55) * 1.35).setY(tall + Math.cos(Math.PI / 2 - up * 0.55) * 1.35);
    kit.leaf("fir", root, turn(Math.PI / 2 - up * 0.55), 1.05, 1.4, light, low, high, 0.02, false, false);
    kit.leaf("fir", bend, turn(Math.PI / 2 + 0.55 + (i % 2) * 0.35), 1, 1.75, light, high, low, 0.05, false, false);
  }
  for (let i = 0; i < 3; i++) kit.ball({ color: "#7a4a24", top: "#a5713f", at: [x + Math.sin(i * 2.1) * 0.28, tall - 0.22, Math.cos(i * 2.1) * 0.28], size: 0.2 }, 8);
}
function umbrella(kit: Kit, x: number, z: number, colors: [string, string]) {
  kit.bar([x, 0, z], [x + 0.35, 3, z], 0.06, { color: CREAM });
  for (let i = 0; i < 10; i++) kit.add(new SphereGeometry(1.7, 3, 6, (i / 10) * TAU, TAU / 10, 0, Math.PI * 0.42), { color: colors[i % 2], at: [x + 0.28, 1.95, z], size: [1, 0.72, 1], turn: [0, 0, -0.12] });
}
const towel = (kit: Kit, x: number, z: number, color: string, turn = 0) => { kit.box(1, 0.06, 2, { color, at: [x, 0.05, z], turn: [0, turn, 0] }, 0.02).box(1, 0.07, 0.3, { color: CREAM, at: [x, 0.05, z], turn: [0, turn, 0] }, 0.02); };
function tower(kit: Kit, x: number, z: number, wide: number, tall: number, flag?: string) {
  kit.rod(wide, wide * 0.86, tall, { color: SAND, top: SAND_TOP, at: [x, tall / 2, z] }, 18);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.box(wide * 0.36, wide * 0.36, wide * 0.3, { color: SAND_TOP, at: [x + Math.sin(a) * wide * 0.76, tall + wide * 0.14, z + Math.cos(a) * wide * 0.76], turn: [0, a, 0] }, 0.03); }
  if (flag) kit.bar([x, tall, z], [x, tall + 1.1, z], 0.03, { color: CREAM }).box(0.55, 0.36, 0.03, { color: flag, at: [x + 0.29, tall + 0.92, z], sway: 0.03 }, 0.01);
}
function crab(shell: string) {
  const kit = new Kit();
  kit.ball({ color: shell, top: "#ff9a7a", at: [0, 0.36, 0], size: [0.5, 0.3, 0.36] });
  for (const x of [-1, 1]) {
    kit.bar([x * 0.2, 0.55, 0.2], [x * 0.2, 0.8, 0.24], 0.04, { color: shell }).ball({ color: "#ffffff", at: [x * 0.2, 0.86, 0.26], size: 0.11 }, 10).ball({ color: "#17164a", at: [x * 0.2, 0.87, 0.35], size: 0.06 }, 8);
    kit.bar([x * 0.4, 0.4, 0.15], [x * 0.75, 0.62, 0.3], 0.06, { color: shell }).ball({ color: shell, top: "#ff9a7a", at: [x * 0.8, 0.76, 0.34], size: [0.17, 0.2, 0.11] }, 10);
    for (const z of [-0.2, 0, 0.2]) kit.bar([x * 0.36, 0.28, z], [x * 0.68, 0, z * 1.4], 0.04, { color: shell });
  }
  return kit;
}
function shell(kit: Kit, x: number, z: number, size: number, color: string, turn = 0) {
  for (let i = -2; i <= 2; i++) kit.ball({ color, top: CREAM, at: [x + Math.sin(turn + i * 0.35) * size * 0.45, size * 0.12, z + Math.cos(turn + i * 0.35) * size * 0.45], size: [size * 0.17, size * 0.2, size * 0.5], turn: [0, turn + i * 0.35, 0] }, 8);
}

/** Sandy Shore: castles, palms and a lagoon with a whale in it. */
export function* build(site: Site): Generator<void> {
  const { random } = site;
  let kit = site.still;

  /* 0. The big sandcastle */
  site.stop(0, 19);
  tower(kit, -1.9, 0, 0.85, 2.3, RED); tower(kit, 1.9, 0, 0.85, 2.3, BLUE); tower(kit, 0, -0.6, 1.15, 3.5, LEMON);
  kit.box(3.4, 1.35, 1, { color: SAND, top: SAND_TOP, at: [0, 0.67, 0.1] }, 0.06);
  for (let i = 0; i < 5; i++) kit.box(0.36, 0.34, 0.5, { color: SAND_TOP, at: [-1.2 + i * 0.6, 1.48, 0.3] }, 0.04);
  kit.box(0.9, 1, 0.1, { color: "#9a5f2e", top: WOOD, at: [0, 0.5, 0.62] }, 0.05);
  shell(kit, -0.9, 1.3, 0.6, PINK); shell(kit, 1.1, 1.4, 0.5, "#b8a2ff", 1);
  site.solid(2.6);
  site.play("Sandcastle", { hit: [0, 1.8, 0], reach: 2.6, stand: [0, 0, 3.1] }, () => site.poke(null, [0, 3.6, 0], [SAND_TOP, LEMON, CREAM], undefined, 4.5));

  /* 1. Umbrellas and towels */
  site.stop(1, 20);
  umbrella(kit, -1.5, 0, [RED, CREAM]); umbrella(kit, 1.6, -0.6, [TEAL, CREAM]);
  towel(kit, -1.4, 0.8, BLUE, 0.2); towel(kit, 1.6, 0.6, PINK, -0.2);
  const ball = new Kit();
  for (let i = 0; i < 6; i++) ball.add(new SphereGeometry(0.55, 5, 14, (i / 6) * TAU, TAU / 6), { color: [RED, CREAM, BLUE, CREAM, LEMON, CREAM][i] });
  const bouncer = site.piece(ball, [0.1, 0.55, 2]);
  let toss = 0;
  site.play("Beach ball", { hit: [0.1, 0.8, 2], reach: 1.4, stand: [-1.1, 0, 2.4] }, () => { playSound("boing"); toss = 2.6; return site.poke(null, [0.1, 1, 2], [RED, BLUE, LEMON], undefined, 3); });

  /* 2. Surf shack */
  site.stop(2, 19, 0.2);
  kit.box(3, 2, 1.8, { color: TEAL, top: "#8ff0e2", at: [0, 1, 0] }, 0.08);
  for (let i = 0; i < 9; i++) kit.box(0.42, 0.14, 2.6, { color: i % 2 ? "#d9a45a" : "#f0c983", at: [-1.68 + i * 0.42, 2.35, 0.1], turn: [0.2, 0, 0] }, 0.05);
  kit.box(1.9, 0.75, 0.14, { color: "#17505c", at: [0, 1.35, 0.9] }, 0.04).box(2.2, 0.12, 0.6, { color: WOOD_LIGHT, at: [0, 0.92, 1.1] }, 0.04);
  [[-2, RED, LEMON], [2, BLUE, PINK], [2.6, LEMON, TEAL]].forEach(([x, a, b]) => { kit.ball({ color: a as string, at: [x as number, 1.35, 0.5], size: [0.38, 1.4, 0.08], turn: [-0.14, 0, 0] }, 14).ball({ color: b as string, at: [x as number, 1.35, 0.56], size: [0.09, 1.25, 0.06], turn: [-0.14, 0, 0] }, 10); });
  site.solid(2.4);
  site.play("Surf shack", { hit: [0, 1.6, 0.6], reach: 2.2, stand: [0, 0, 2.9] }, () => site.poke(null, [0, 1.6, 1.3], [LEMON, "#ff9447", PINK], undefined, 4));
  site.settle(); kit = site.still;
  yield;

  /* 3. Lighthouse */
  site.stop(3, 17.2);
  for (let i = 0; i < 5; i++) kit.rod(1.45 - i * 0.14, 1.31 - i * 0.14, 1.25, { color: i % 2 ? CREAM : RED, at: [0, 0.62 + i * 1.25, 0] }, 26);
  kit.rod(1.2, 1.2, 0.18, { color: BLUE, at: [0, 6.3, 0] }, 26).rod(0.62, 0.62, 0.95, { color: "#fff3a6", top: "#fffbe0", at: [0, 6.85, 0] }, 18).cone(0.98, 0.9, { color: RED, top: "#ff9a8a", at: [0, 7.75, 0] }, 22).ball({ color: LEMON, at: [0, 8.25, 0], size: 0.16 });
  kit.box(0.85, 1.4, 0.2, { color: BLUE, at: [0, 0.7, 1.36], turn: [-0.1, 0, 0] }, 0.08);
  const lamp = new Kit();
  for (const s of [0, Math.PI]) lamp.add(new ConeGeometry(0.8, 4.2, 14, 1, true), { color: "#fff6b8", top: "#fffde8", at: [Math.sin(s) * 2.5, 0, Math.cos(s) * 2.5], turn: [-Math.PI / 2, s, 0], size: [1, 1, 1] });
  const beam = site.piece(lamp, [0, 6.85, 0]);
  site.solid(1.9);
  let flash = 0;
  site.play("Lighthouse", { hit: [0, 3.6, 0], reach: 2.6, stand: [0, 0, 3] }, () => { playSound("bell"); flash = 5; return site.along([[0, 0, 3], [1.7, 0.8, 1.2], [1.5, 2.6, -1], [-1.4, 4, -0.9], [-1.1, 5.4, 0.8], [0.6, 6.4, 0.9], [1.2, 6.42, 0.1], [0.6, 6.4, 0.9], [1.8, 2.6, 2], [0, 0, 3.2]], 7.5); });

  /* 4. Crab dance */
  site.stop(4, 21);
  for (let i = 0; i < 5; i++) shell(kit, -2 + i, -0.9 + (i % 2) * 0.4, 0.5, [PINK, "#b8a2ff", LEMON, TEAL, "#ff9447"][i], i);
  const crabs = [-1.5, 0, 1.5].map((x, i) => site.piece(crab(["#ff5f57", "#ff7f3f", "#f2467a"][i]), [x, 0, 0.6]));
  let dance = 0;
  site.play("Crab dance", { hit: [0, 0.7, 0.6], reach: 2.2, stand: [0, 0, 2.5] }, () => { playSound("boing"); dance = 5; return site.bounce([0, 0, 2.5], 5, 0.9); });

  /* 5. Hammock */
  site.stop(5, 20);
  palm(kit, () => 0.62, site.here.clone().multiply(new Matrix4().makeTranslation(-2.5, 0, 0)));
  palm(kit, () => 0.38, site.here.clone().multiply(new Matrix4().makeTranslation(2.5, 0, 0)));
  const net = new Kit();
  for (let i = 0; i < 9; i++) { const s = (i - 4) / 4; net.box(0.5, 0.06, 1, { color: i % 2 ? CREAM : PINK, at: [s * 1.7, s * s * 0.62 - 0.8, 0], turn: [0, 0, s * 0.62] }, 0.02); }
  for (const x of [-1, 1]) for (const z of [-0.4, 0.4]) net.bar([x * 1.85, -0.1, z], [x * 2.35, 0.75, 0], 0.03, { color: CREAM });
  const hammock = site.piece(net, [0, 1.75, 0]);
  site.solid(0.5, [-2.5, 0, 0]); site.solid(0.5, [2.5, 0, 0]);
  site.play("Hammock", { hit: [0, 1.4, 0], reach: 2, stand: [0, 0, 2] }, () => site.ride(hammock, [0, -0.76, 0], 0, 6));
  site.settle(); kit = site.still;
  yield;

  /* 6. Rowing boat on the sand */
  site.stop(6, 19.6, 0.5);
  kit.ball({ color: RED, top: "#ff9a8a", at: [0, 0.42, 0], size: [2, 0.62, 0.82] }, 18).box(3.3, 0.14, 1.3, { color: WOOD_LIGHT, at: [0, 0.8, 0] }, 0.05);
  for (const x of [-0.8, 0.5]) kit.box(0.4, 0.12, 1.2, { color: WOOD, at: [x, 0.96, 0] }, 0.04);
  kit.bar([-0.4, 1, 0.6], [1.4, 0.3, 2], 0.06, { color: WOOD_LIGHT });
  site.solid(1.7);
  site.play("Rowing boat", { hit: [0, 0.9, 0], reach: 2, stand: [0, 0, 2.2] }, () => { playSound("splash"); return site.bounce([0.1, 0.9, 0], 4, 0.8); });

  /* 7. Tide pool slide */
  site.stop(7, 19, 0.25);
  for (const x of [-0.75, 0.75]) for (const z of [-0.75, 0.75]) kit.box(0.18, 2.7, 0.18, { color: CREAM, at: [x, 1.35, z] });
  kit.box(1.8, 0.16, 1.8, { color: LEMON, at: [0, 2.2, 0] });
  umbrella(kit, -0.2, 0, [BLUE, CREAM]);
  for (let i = 0; i <= 9; i++) { const t = i / 9; kit.box(1, 0.12, 0.5, { color: TEAL, top: "#8ff0e2", at: [0, 2.1 * (1 - t) ** 1.25 + 0.2, 0.9 + t * 3], turn: [0.58 * (1 - t * 0.85), 0, 0] }, 0.05); }
  kit.ring(1.25, 0.22, { color: PINK, at: [0, 0.15, 5], turn: [Math.PI / 2, 0, 0] }).add(new CircleGeometry(1.2, 28), { color: "#5fe6e2", at: [0, 0.14, 5], turn: [-Math.PI / 2, 0, 0] });
  for (let i = 0; i < 6; i++) kit.bar([-0.6, 0.3 + i * 0.34, -1.05], [0.6, 0.3 + i * 0.34, -1.05], 0.05, { color: RED });
  site.solid(1.5);
  site.play("Splash slide", { hit: [0, 2, 0.8], reach: 2.2, stand: [1.8, 0, 4.4] }, () => { playSound("whoosh");
    const run = site.along([[1.8, 0, 4.4], [1.9, 0.1, 1.5], [1.2, 0.3, -1.6], [0, 1.2, -1.3], [0, 2.3, -0.4], [0, 2.3, 0.6], [0, 1.6, 1.6], [0, 0.75, 2.8], [0, 0.35, 4], [0, 0.25, 5]], 5.2);
    let wet = false;
    return { ...run, frame: (t, dt, hero) => { run.frame(t, dt, hero); if (t > 0.93 && !wet) { wet = true; site.poke(null, [0, 0.5, 5], ["#5fe6e2", "#ffffff", "#8ff0e2"], undefined, 5.5); } } };
  });

  /* 8. Tiki faces */
  site.stop(8, 20.4);
  const tikis = [-1.6, 0, 1.6].map((x, i) => {
    const head = new Kit();
    const h = 1.7 + (i % 2) * 0.7;
    head.rod(0.52, 0.56, h, { color: WOOD, top: WOOD_LIGHT, at: [0, h / 2, 0] }, 16).box(0.9, 0.16, 0.2, { color: [RED, TEAL, LEMON][i], at: [0, h * 0.76, 0.46] }, 0.05);
    for (const s of [-1, 1]) head.ball({ color: "#ffffff", at: [s * 0.2, h * 0.6, 0.5], size: [0.15, 0.17, 0.07] }, 10).ball({ color: "#17164a", at: [s * 0.2, h * 0.6, 0.56], size: 0.07 }, 8);
    head.box(0.56, 0.24, 0.12, { color: "#ffffff", at: [0, h * 0.34, 0.52] }, 0.05);
    for (let k = 0; k < 5; k++) head.ball({ color: "#1f9e57", top: "#7fe06a", at: [(k - 2) * 0.17, h + 0.24, 0], size: [0.1, 0.42, 0.1], turn: [0, 0, -(k - 2) * 0.3], sway: 0.02 }, 8);
    return site.piece(head, [x, 0, 0]);
  });
  let drum = 0;
  site.play("Tiki band", { hit: [0, 1.2, 0], reach: 2.3, stand: [0, 0, 2.2] }, () => { playSound("win"); drum = 4; return site.poke(null, [0, 2.8, 0.3], [RED, TEAL, LEMON], undefined, 3.6); });
  site.solid(2, [0, 0, -0.4]);
  site.settle(); kit = site.still;
  yield;

  /* 9. Lemonade stand */
  site.stop(9, 20.4, -0.25);
  kit.box(2.4, 1.1, 0.9, { color: LEMON, top: "#fff0a0", at: [0, 0.55, 0] }, 0.08).box(2.6, 0.12, 1.1, { color: CREAM, at: [0, 1.14, 0] });
  for (const x of [-1.1, 1.1]) kit.rod(0.05, 0.05, 1.7, { color: CREAM, at: [x, 2, 0] });
  for (let i = 0; i < 7; i++) kit.box(0.38, 0.1, 1.5, { color: i % 2 ? CREAM : LEMON, at: [-1.14 + i * 0.38, 2.9, 0.1], turn: [0.16, 0, 0] }, 0.03);
  for (const x of [-0.6, 0, 0.6]) kit.rod(0.13, 0.17, 0.42, { color: "#ffe97a", top: "#fffbd6", at: [x, 1.4, 0.2] }, 12).bar([x, 1.4, 0.2], [x + 0.14, 1.85, 0.2], 0.02, { color: RED });
  kit.ball({ color: "#ffd21f", at: [0, 2.3, -0.2], size: [0.4, 0.32, 0.32] });
  site.solid(1.5);
  site.play("Lemonade", { hit: [0, 1.7, 0], reach: 1.9, stand: [0, 0, 2.1] }, () => { playSound("pop"); return site.poke(null, [0, 1.7, 0.3], ["#ffe97a", "#ffffff", LEMON], undefined, 4); });

  /* 10. Jetty */
  site.stop(10, 16);
  for (let i = 0; i < 12; i++) kit.box(1.9, 0.12, 0.42, { color: i % 2 ? WOOD : WOOD_LIGHT, at: [0, 0.42, 3 - i * 0.5] }, 0.03);
  for (const x of [-0.95, 0.95]) for (const z of [2.6, 0, -2.4]) kit.rod(0.12, 0.12, 2, { color: "#a5713f", at: [x, 0.1, z] });
  kit.ring(0.42, 0.13, { color: RED, at: [0.95, 0.95, 2.72] });
  site.play("Jetty jump", { hit: [0, 0.8, 0], reach: 2.2, stand: [0, 0, 3.9] }, () => { playSound("splash");
    const run = site.along([[0, 0, 3.9], [0, 0.5, 2.6], [0, 0.5, 0], [0, 0.5, -2.2], [0, 2.4, -3.6], [0, -0.6, -5], [0, -0.3, -4], [1.7, -0.3, -1], [1.8, 0.1, 2.6], [0, 0, 3.9]], 7, 0, 1.1, "sit");
    let wet = false;
    return { ...run, frame: (t, dt, hero) => { run.frame(t, dt, hero); if (t > 0.62 && !wet) { wet = true; site.poke(null, [0, -0.2, -4.9], ["#5fe6e2", "#ffffff", "#8ff0e2"], undefined, 6.5); } } };
  });

  /* 11. Kite and buckets */
  site.stop(11, 20.4);
  [[-1.2, RED], [0, LEMON], [1.2, BLUE]].forEach(([x, c]) => kit.rod(0.32, 0.45, 0.75, { color: c as string, at: [x as number, 0.38, 0] }, 18).ring(0.42, 0.04, { color: CREAM, at: [x as number, 0.76, 0] }, Math.PI));
  const kite = new Kit();
  kite.add(new ConeGeometry(0.9, 1.3, 4), { color: RED, top: LEMON, at: [0, 0.65, 0], size: [1, 1, 0.08] }).add(new ConeGeometry(0.9, 0.9, 4), { color: RED, top: PINK, at: [0, -0.45, 0], turn: [Math.PI, 0, 0], size: [1, 1, 0.08] });
  for (let i = 0; i < 5; i++) kite.ball({ color: [LEMON, TEAL, PINK][i % 3], at: [Math.sin(i) * 0.15, -1.1 - i * 0.34, 0], size: [0.15, 0.08, 0.03], sway: 0.08 }, 8);
  const flyer = site.piece(kite, [0.8, 5, -1]);
  let gust = 0;
  site.play("Kite", { hit: [0.8, 4.4, -1], reach: 2, stand: [0, 0, 2] }, () => { playSound("whoosh"); gust = 5; return site.poke(null, [0.8, 4.4, -1], [RED, LEMON, TEAL], undefined, 2.5); });
  site.settle();
  yield;

  lamps(site, { post: ["#1a9a94", TEAL], glow: "#ffe9a8", flags: [RED, LEMON, TEAL, PINK, CREAM] });
  yield;
  belt(site, 9, 38, (k, place) => palm(k, random, place));
  site.settle();
  yield;
  scatter(site, 22, "bush", ["#2fa564", "#a6e36a"]);
  scatter(site, 26, "stone", ["#c9b28e", "#fff0d0"]);
  kit = site.still;
  kit.base = new Matrix4();
  for (let i = 0; i < 34; i++) { const a = random() * TAU; const r = i % 2 ? 28.6 + random() * 9 : 21.4 + random() * 1.4; kit.base = new Matrix4().makeRotationY(a).setPosition(Math.sin(a) * r, 0.05, Math.cos(a) * r); shell(kit, 0, 0, 0.3 + random() * 0.25, [PINK, "#b8a2ff", "#ff9447", TEAL][i % 4]); }
  site.settle();
  yield;

  /* The whale in the lagoon */
  const whale = new Kit();
  whale.ball({ color: "#2f86d6", top: "#6db7f2", at: [0, 0.2, 0], size: [1.35, 1, 2] }, 20).ball({ color: "#e9f6ff", at: [0, -0.15, 0.3], size: [1.2, 0.8, 1.8] }, 16);
  for (const x of [-1, 1]) whale.ball({ color: "#17164a", at: [x * 1.05, 0.38, 1.25], size: 0.13 }, 10).ball({ color: "#ff9ac2", at: [x * 1.12, 0.1, 1.2], size: [0.1, 0.12, 0.18] }, 8).ball({ color: "#2f86d6", at: [x * 0.7, 0.75, -2.5], size: [0.75, 0.13, 0.42], turn: [0, x * 0.5, x * 0.2] }, 12);
  whale.ball({ color: "#2f86d6", at: [0, 0.4, -1.9], size: [0.4, 0.4, 0.75] }, 12);
  site.here = new Matrix4();
  const giant = site.piece(whale);

  let dipped = 0;
  site.treasure(0, () => {
    const d = new Kit();
    d.rod(0.95, 1.1, 1.3, { color: RED, top: "#ff9a8a", at: [0, 0.65, 0] }, 26).rod(1.12, 1.12, 0.1, { color: CREAM, at: [0, 1.34, 0] }, 26);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; d.bar([Math.sin(a) * 1.04, 0.15, Math.cos(a) * 1.04], [Math.sin(a + 0.4) * 1.12, 1.25, Math.cos(a + 0.4) * 1.12], 0.035, { color: LEMON }); }
    const top = site.piece(d);
    tower(site.still, -1.9, 0, 0.5, 1.2, BLUE); tower(site.still, 1.9, 0, 0.5, 1.2, LEMON);
    site.tick((_t, dt) => { dipped = Math.max(0, dipped - dt * 3); top.scale.set(1 + dipped * 0.07, 1 - dipped * 0.14, 1 + dipped * 0.07); });
    site.play("Sandcastle drum", { hit: [0, 1, 0], reach: 1.8, stand: [0, 0, 2.2] }, () => { playSound("boing"); return site.bounce([0, 1.38, 0], 7, 2.6, () => { dipped = 1; site.poke(null, [0, 1.5, 0], [LEMON, CREAM, PINK], undefined, 3); }); });
  });
  let spout = 0;
  site.treasure(1, () => {
    const k = site.still;
    k.ball({ color: "#2f86d6", top: "#7cc4f7", at: [0, 0.75, 0], size: [1.5, 1, 1.25] }, 20).ball({ color: "#e9f6ff", at: [0, 0.4, 0.35], size: [1.25, 0.6, 1.05] }, 16).ball({ color: "#2f86d6", at: [0, 1.1, -1.4], size: [0.8, 0.14, 0.42] }, 12);
    for (const x of [-1, 1]) k.ball({ color: "#17164a", at: [x * 0.62, 0.95, 1.04], size: 0.12 }, 10).ball({ color: "#ff9ac2", at: [x * 0.85, 0.65, 0.98], size: 0.13 }, 8);
    k.rod(0.3, 0.3, 0.14, { color: "#1f66b0", at: [0, 1.74, 0] }, 14);
    site.solid(1.5);
    site.play("Whale spout", { hit: [0, 1.2, 0], reach: 1.9, stand: [0, 0, 2.6] }, () => { playSound("splash");
      const lift = site.bounce([0, 1.8, 0], 3, 5.4, () => site.poke(null, [0, 1.8, 0], ["#8fe9ff", "#ffffff", "#5fd6f5"], undefined, 9));
      spout = 3; return lift;
    });
  });
  site.treasure(2, () => {
    const k = site.still;
    for (const x of [-2.2, 2.2]) for (const z of [-1, 1]) k.bar([x, 0, z], [x, 4.4, 0], 0.13, { color: WOOD });
    k.bar([-2.4, 4.4, 0], [2.4, 4.4, 0], 0.15, { color: WOOD_LIGHT });
    const s = new Kit();
    for (const x of [-1.6, 1.6]) s.bar([0, 0, 0], [x * 0.95, -3, 0], 0.07, { color: CREAM });
    s.ball({ color: "#8a5230", top: "#c58a52", at: [0, -3.2, 0], size: [2, 0.62, 0.78] }, 18).box(3.2, 0.13, 1.1, { color: WOOD_LIGHT, at: [0, -2.86, 0] }, 0.04).bar([0, -2.9, 0], [0, -1.1, 0], 0.06, { color: WOOD });
    s.box(1.3, 0.95, 0.05, { color: "#2a2f55", at: [0.1, -1.65, 0], sway: 0.05 }, 0.02).ball({ color: CREAM, at: [0.1, -1.6, 0.05], size: [0.2, 0.18, 0.04] }, 10);
    for (const x of [-1.9, 1.9]) s.ball({ color: LEMON, at: [x, -2.75, 0], size: 0.2 }, 10);
    const ship = site.piece(s, [0, 4.4, 0]);
    let wild = 0;
    site.tick((t, dt) => { wild = Math.max(0, wild - dt); ship.rotation.z = Math.sin(t * 1.8) * (0.16 + Math.min(1, wild / 1.5) * 0.75); });
    site.solid(2.2);
    site.play("Pirate ship swing", { hit: [0, 1.6, 0], reach: 2.5, stand: [0, 0, 2.6] }, () => { playSound("whoosh"); wild = 8; return site.ride(ship, [1, -2.8, 0], -Math.PI / 2, 8); });
  });

  site.tick((t, dt, glee) => {
    toss = Math.max(0, toss - dt); flash = Math.max(0, flash - dt); dance = Math.max(0, dance - dt); drum = Math.max(0, drum - dt); gust = Math.max(0, gust - dt); spout = Math.max(0, spout - dt);
    bouncer.position.y = Math.abs(Math.sin((toss + glee * t) * 2.6)) * (toss ? 3.2 : glee * 0.8);
    bouncer.rotation.x = t * (0.2 + toss * 2);
    beam.rotation.y += dt * (0.7 + Math.min(1, flash) * 4);
    crabs.forEach((c, i) => { const go = Math.min(1, dance) + glee * 0.7; c.position.x = Math.sin(t * (1.4 + go * 4) + i * 0.5) * (0.22 + go * 0.25); c.position.y = Math.abs(Math.sin(t * 7 + i)) * 0.35 * go; c.rotation.z = Math.sin(t * 5 + i) * 0.12 * go; });
    hammock.rotation.x = Math.sin(t * 1.3) * 0.16;
    tikis.forEach((h, i) => { const go = Math.min(1, drum) + glee * 0.6; h.position.y = Math.abs(Math.sin(t * 6 + i * 2.1)) * 0.4 * go; h.rotation.z = Math.sin(t * 6 + i * 2.1) * 0.1 * go; });
    flyer.position.set(Math.sin(t * 0.8) * 0.7, Math.sin(t * 1.3) * 0.4 + Math.min(1, gust) * 2, 0);
    flyer.rotation.z = Math.sin(t * 1.1) * 0.25 + Math.min(1, gust) * Math.sin(t * 9) * 0.5;
    const a = t * 0.07;
    giant.position.set(Math.sin(a) * 5.4, -0.85 + 0.45 * Math.sin(t * 0.5), Math.cos(a) * 5.4);
    giant.rotation.set(-0.16 * Math.cos(t * 0.5), a + Math.PI / 2, 0);
  });
}
