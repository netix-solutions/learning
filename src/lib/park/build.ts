import {
  BackSide, BufferAttribute, BufferGeometry, CircleGeometry, Color, ConeGeometry, type Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry,
  Quaternion, ShaderMaterial, SphereGeometry, Vector3, type Material,
} from "three";
import { clock, dice, Kit, TAU, type Triple } from "./kit";
import { facing, height, PATH, spot, STOPS } from "./land";

const STEP = TAU / STOPS;
const WOOD = "#c98a4e";
const WOOD_LIGHT = "#e9b878";
const CREAM = "#fff6e3";
const RED = "#f4574a";
const BLUE = "#2f6bf2";
const SKY = "#4cc6ff";
const PINK = "#ff8dbb";
const GREEN = "#2fbf77";
const VIOLET = "#9a86ff";
const ORANGE = "#ff9447";
const LEMON = "#ffd84d";

/** Things in the park that move. The engine turns, swings and bobs them. */
export type Movers = {
  swings: Object3D[];
  seesaw: Object3D;
  carousel: Object3D;
  windmill: Object3D;
  spinner: Object3D;
  ducks: Object3D[];
  boats: Object3D[];
  balloons: Object3D[];
  clouds: Object3D;
};

/** A leafy crown: round clumps, darker underneath. */
function puffs(kit: Kit, random: () => number, at: Triple, wide: number, tall: number, dark: string, bright: string, sway = 0.05, count = 6) {
  kit.ball({ color: dark, top: bright, at, size: [wide, tall, wide], sway }, 12);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + random();
    const up = (random() - 0.35) * tall * 0.9;
    const s = 0.5 + random() * 0.2;
    const out = wide * (0.62 - Math.max(0, up / tall) * 0.3);
    kit.ball({ color: dark, top: bright, at: [at[0] + Math.sin(a) * out, at[1] + up, at[2] + Math.cos(a) * out], size: [wide * s, tall * s, wide * s], sway }, 9);
  }
}

const LEAVES: [string, string][] = [["#2f9e4c", "#8fdf5e"], ["#3aa845", "#b4ea62"], ["#23946a", "#74dd8c"]];
function tree(kit: Kit, random: () => number, place: Matrix4) {
  kit.base = place;
  const kind = random();
  if (kind < 0.24) {
    // A tidy fir.
    kit.rod(0.24, 0.18, 1.2, { color: "#8a5a34", top: "#a8713f", at: [0, 0.6, 0] }, 8);
    for (let i = 0; i < 4; i++) kit.cone(1.75 - i * 0.36, 1.9, { color: "#1f8a5f", top: "#5fd191", at: [0, 1.7 + i * 1.05, 0], sway: 0.012 * (i + 1) }, 12);
  } else {
    const blossom = kind > 0.86;
    const [dark, bright] = blossom ? ["#f0699f", "#ffc6dc"] : LEAVES[Math.floor(random() * 3)];
    const tall = 1.9 + random() * 0.9;
    kit.rod(0.34, 0.2, tall, { color: "#8a5a34", top: "#b57c48", at: [0, tall / 2, 0] }, 8);
    puffs(kit, random, [0, tall + 1.35, 0], 1.65, 1.6, dark, bright, 0.05, 6);
  }
}

function bunting(kit: Kit, from: Triple, to: Triple, droop: number) {
  const flags = [RED, LEMON, SKY, PINK, GREEN, VIOLET];
  const steps = 9;
  let before = from;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const next: Triple = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * droop, from[2] + (to[2] - from[2]) * t];
    kit.bar(before, next, 0.02, { color: CREAM });
    if (i < steps) kit.add(new ConeGeometry(0.2, 0.44, 3), { color: flags[i % 6], at: [next[0], next[1] - 0.24, next[2]], turn: [Math.PI, Math.atan2(to[0] - from[0], to[2] - from[2]) + Math.PI / 2, 0], size: [1, 1, 0.25], sway: 0.05 });
    before = next;
  }
}

function hotAirBalloon(paint: Material, colors: [string, string]) {
  const kit = new Kit();
  const gores = 12;
  for (let i = 0; i < gores; i++) {
    const slice = new SphereGeometry(1, 3, 14, (i / gores) * TAU, TAU / gores);
    const p = slice.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const y = p.getY(k);
      // Narrow toward the basket, the way the real ones are.
      const pinch = y < 0 ? 1 - 0.5 * y * y : 1;
      p.setXYZ(k, p.getX(k) * pinch, y < 0 ? y * 1.22 : y, p.getZ(k) * pinch);
    }
    kit.add(slice, { color: colors[i % 2], top: colors[i % 2], size: 2.6, at: [0, 5.2, 0] });
  }
  kit.rod(0.62, 0.95, 0.5, { color: colors[0], at: [0, 1.95, 0] }, 16);
  kit.box(1.05, 0.78, 1.05, { color: "#a86a35", top: "#d69a5c", at: [0, 0.4, 0] }, 0.16);
  kit.box(1.18, 0.16, 1.18, { color: "#7d4b22", at: [0, 0.8, 0] }, 0.07);
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) kit.bar([x * 0.48, 0.8, z * 0.48], [x * 0.42, 1.9, z * 0.42], 0.022, { color: "#7d4b22" });
  return kit.mesh(paint);
}

/** Builds the park a piece at a time. Each `yield` is a chance to let the page breathe. */
export function* buildPark(root: Group, paint: Material): Generator<void, Movers> {
  const random = dice(7);
  const still = new Kit();
  const settle = () => {
    const part = still.mesh(paint);
    part.castShadow = part.receiveShadow = true;
    root.add(part);
  };
  const movers = {} as Movers;
  const add = (kit: Kit, base: Matrix4, at: Triple = [0, 0, 0]) => {
    const holder = new Object3D();
    holder.applyMatrix4(base.clone().multiply(new Matrix4().makeTranslation(...at)));
    const part = kit.mesh(paint);
    part.castShadow = false;
    holder.add(part);
    root.add(holder);
    return part as Object3D;
  };

  /* 0. Swings */
  let base = facing(0, 19.6);
  still.base = base;
  for (const x of [-2.5, 2.5]) for (const z of [-1, 1]) still.bar([x + Math.sign(x) * 0.25, 0, z], [x, 3.5, 0], 0.11, { color: BLUE });
  still.bar([-2.7, 3.5, 0], [2.7, 3.5, 0], 0.13, { color: LEMON });
  movers.swings = [-1.15, 1.15].map((x, i) => {
    const seat = new Kit();
    for (const s of [-0.4, 0.4]) seat.bar([s, 0, 0], [s, -2.6, 0], 0.028, { color: "#77809c" });
    seat.box(1, 0.12, 0.44, { color: i ? RED : GREEN, at: [0, -2.6, 0] });
    return add(seat, base, [x, 3.5, 0]);
  });

  /* 1. Slide tower */
  still.base = facing(STEP, 19.2, 0.35);
  for (const x of [-0.85, 0.85]) for (const z of [-0.85, 0.85]) still.box(0.2, 3.5, 0.2, { color: WOOD, top: WOOD_LIGHT, at: [x, 1.75, z] });
  still.box(2, 0.16, 2, { color: WOOD_LIGHT, at: [0, 1.75, 0] });
  still.add(new ConeGeometry(1.85, 1.5, 4), { color: RED, top: "#ff8a6e", at: [0, 4.2, 0], turn: [0, Math.PI / 4, 0] });
  still.ball({ color: LEMON, at: [0, 5.05, 0], size: 0.2 }, 10);
  still.box(1.6, 0.6, 0.1, { color: SKY, at: [0, 2.25, -0.9] });
  for (const x of [-0.92, 0.92]) still.box(0.1, 0.6, 1.6, { color: x < 0 ? SKY : LEMON, at: [x, 2.25, 0] });
  for (let i = 0; i <= 9; i++) {
    const t = i / 9;
    const y = 1.72 * (1 - t) ** 1.25 + 0.22;
    still.box(1.05, 0.12, 0.5, { color: LEMON, at: [0, y, 0.95 + t * 3.1], turn: [0.52 * (1 - t * 0.85), 0, 0] }, 0.05);
    for (const x of [-0.55, 0.55]) still.box(0.12, 0.34, 0.5, { color: ORANGE, at: [x, y + 0.12, 0.95 + t * 3.1], turn: [0.52 * (1 - t * 0.85), 0, 0] }, 0.05);
  }
  for (let i = 0; i < 5; i++) still.bar([-0.7, 0.3 + i * 0.34, -1.15 + i * 0.05], [0.7, 0.3 + i * 0.34, -1.15 + i * 0.05], 0.06, { color: GREEN });

  /* 2. Flower arch and bench */
  still.base = facing(STEP * 2, 20.4);
  still.ring(1.75, 0.13, { color: CREAM, at: [0, 1.6, 0] }, Math.PI);
  for (const x of [-1.75, 1.75]) still.rod(0.13, 0.13, 1.6, { color: CREAM, at: [x, 0.8, 0] });
  for (let i = 0; i < 26; i++) {
    const a = (i / 25) * Math.PI;
    const at: Triple = [Math.cos(a) * 1.78 + (random() - 0.5) * 0.3, 1.6 + Math.sin(a) * 1.78 + (random() - 0.5) * 0.25, (random() - 0.5) * 0.4];
    still.ball({ color: "#2f9e4c", top: "#7ed957", at, size: 0.3, sway: 0.02 }, 8);
    still.ball({ color: [PINK, CREAM, RED][i % 3], at: [at[0], at[1] + 0.08, at[2] + 0.26], size: 0.15, sway: 0.02 }, 8);
  }
  still.box(1.9, 0.13, 0.62, { color: WOOD, top: WOOD_LIGHT, at: [0, 0.62, -0.1] });
  still.box(1.9, 0.62, 0.1, { color: WOOD, top: WOOD_LIGHT, at: [0, 1.12, -0.42], turn: [-0.15, 0, 0] });
  for (const x of [-0.75, 0.75]) still.box(0.13, 0.62, 0.55, { color: "#7b89a8", at: [x, 0.31, -0.1] });

  yield;
  /* 3. Windmill */
  base = facing(STEP * 3, 17.6);
  still.base = base;
  still.rod(1.75, 1.15, 4.6, { color: "#ffe9c4", top: CREAM, at: [0, 2.3, 0] }, 24);
  for (const y of [1.2, 2.7]) still.rod(1.76 - y * 0.115, 1.74 - y * 0.125, 0.22, { color: RED, at: [0, y, 0] }, 24);
  still.cone(1.5, 1.35, { color: "#e04438", top: "#ff8a6e", at: [0, 5.25, 0] }, 24);
  still.box(0.95, 1.55, 0.2, { color: "#1f55d8", top: "#5c93ff", at: [0, 0.78, 1.6], turn: [-0.12, 0, 0] }, 0.09);
  still.ball({ color: SKY, at: [0, 3.35, 1.25], size: [0.34, 0.34, 0.1] });
  const sails = new Kit();
  sails.ball({ color: LEMON, size: [0.32, 0.32, 0.24] });
  for (let i = 0; i < 4; i++) {
    sails.base = new Matrix4().makeRotationZ((i * Math.PI) / 2);
    sails.bar([0, 0, 0], [0, 2.9, 0], 0.07, { color: WOOD });
    sails.box(0.78, 2.1, 0.07, { color: i % 2 ? PINK : "#fffaf0", at: [0.42, 1.75, 0.03] }, 0.03);
    for (const y of [1.1, 1.75, 2.4]) sails.box(0.84, 0.06, 0.1, { color: WOOD, at: [0.42, y, 0.03] }, 0.02);
  }
  movers.windmill = add(sails, base, [0, 4.35, 1.62]);

  /* 4. Picnic */
  still.base = facing(STEP * 4, 20.6, 0.3);
  still.rod(1.3, 1.3, 0.13, { color: WOOD, top: WOOD_LIGHT, at: [0, 1.02, 0] }, 28);
  still.rod(0.16, 0.16, 1, { color: CREAM, at: [0, 0.5, 0] });
  still.rod(0.06, 0.06, 3, { color: CREAM, at: [0, 2.4, 0] });
  for (let i = 0; i < 10; i++) still.add(new SphereGeometry(2.1, 3, 8, (i / 10) * TAU, TAU / 10, 0, Math.PI * 0.42), { color: i % 2 ? CREAM : RED, at: [0, 2.55, 0], size: [1, 0.72, 1] });
  for (const a of [0.6, 2.7, 4.8]) {
    still.rod(0.42, 0.42, 0.14, { color: [SKY, LEMON, GREEN][Math.floor(a) % 3], at: [Math.sin(a) * 2, 0.6, Math.cos(a) * 2] }, 18);
    still.rod(0.08, 0.08, 0.56, { color: "#7b89a8", at: [Math.sin(a) * 2, 0.28, Math.cos(a) * 2] });
  }
  still.ball({ color: "#1f9e4a", top: "#59d26a", at: [0.45, 1.27, 0.35], size: [0.36, 0.24, 0.26] });
  still.ball({ color: RED, at: [-0.4, 1.2, 0.5], size: 0.14 }, 10).ball({ color: ORANGE, at: [-0.12, 1.2, 0.62], size: 0.14 }, 10);

  yield;
  /* 5. Carousel */
  base = facing(STEP * 5, 17.4);
  still.base = base;
  still.rod(3, 2.9, 0.34, { color: "#ffb9d3", top: CREAM, at: [0, 0.17, 0] }, 36);
  const ride = new Kit();
  ride.rod(0.36, 0.36, 3.4, { color: LEMON, top: CREAM, at: [0, 1.9, 0] }, 16);
  for (let i = 0; i < 12; i++) {
    ride.add(new ConeGeometry(3.05, 1.35, 3, 1, true, (i / 12) * TAU, TAU / 12), { color: i % 2 ? CREAM : RED, at: [0, 4.05, 0] });
    ride.box(0.82, 0.42, 0.09, { color: i % 2 ? SKY : LEMON, at: [Math.sin((i + 0.5) / 12 * TAU) * 2.94, 3.24, Math.cos((i + 0.5) / 12 * TAU) * 2.94], turn: [0, (i + 0.5) / 12 * TAU, 0] }, 0.04);
  }
  ride.ball({ color: LEMON, at: [0, 4.85, 0], size: 0.24 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    ride.base = new Matrix4().makeRotationY(a).multiply(new Matrix4().makeTranslation(0, i % 2 ? 0.25 : 0, 2.2));
    ride.bar([0, 0.3, 0], [0, 3.4, 0], 0.045, { color: LEMON });
    // A little rocking horse, nose toward the way it goes.
    const coat = ["#fff2dd", SKY, PINK, "#fff2dd", GREEN, VIOLET][i];
    ride.ball({ color: coat, at: [0, 1.35, 0], size: [0.5, 0.29, 0.25] }, 12);
    ride.ball({ color: coat, at: [0.46, 1.68, 0], size: [0.17, 0.34, 0.15], turn: [0, 0, -0.4] }, 10);
    ride.ball({ color: coat, at: [0.66, 1.92, 0], size: [0.25, 0.15, 0.13], turn: [0, 0, -0.35] }, 10);
    ride.ball({ color: "#a8602c", at: [0.34, 1.86, 0], size: [0.1, 0.3, 0.09], turn: [0, 0, -0.35] }, 8);
    ride.ball({ color: "#a8602c", at: [-0.54, 1.3, 0], size: [0.1, 0.27, 0.09], turn: [0, 0, -0.4] }, 8);
    ride.box(0.34, 0.1, 0.42, { color: RED, at: [-0.02, 1.62, 0] }, 0.04);
    for (const [x, z, lean] of [[0.3, 0.13, 0.5], [0.3, -0.13, 0.2], [-0.3, 0.13, -0.5], [-0.3, -0.13, -0.2]]) ride.bar([x, 1.2, z], [x + lean * 0.5, 0.72, z], 0.06, { color: coat });
  }
  movers.carousel = add(ride, base);

  /* 6. Seesaw */
  base = facing(STEP * 6, 20.8, 0.25);
  still.base = base;
  still.cone(0.6, 0.95, { color: BLUE, top: "#6fa1ff", at: [0, 0.47, 0] }, 4);
  const plank = new Kit();
  plank.box(4.8, 0.15, 0.46, { color: ORANGE });
  for (const x of [-1, 1]) {
    plank.box(0.75, 0.14, 0.62, { color: x < 0 ? GREEN : VIOLET, at: [x * 2, 0.14, 0] });
    plank.bar([x * 1.5, 0.05, 0], [x * 1.5, 0.62, 0], 0.045, { color: CREAM }).bar([x * 1.5, 0.62, -0.24], [x * 1.5, 0.62, 0.24], 0.05, { color: CREAM });
  }
  movers.seesaw = add(plank, base, [0, 0.98, 0]);

  /* 7. Tree house */
  still.base = facing(STEP * 7, 17.4, 0, 0.8);
  still.rod(0.95, 0.6, 3.4, { color: "#83522c", top: "#b57c48", at: [0, 1.7, 0] }, 14);
  for (const a of [0.5, 2.4, 4.4]) still.bar([0, 0.5, 0], [Math.sin(a) * 1.35, -0.05, Math.cos(a) * 1.35], 0.24, { color: "#83522c" });
  puffs(still, random, [0, 5.9, -0.5], 3, 2, "#2f9e4c", "#a4e65f", 0.05, 8);
  still.rod(1.85, 1.85, 0.18, { color: WOOD, top: WOOD_LIGHT, at: [0, 2.75, 0.3] }, 24);
  still.box(1.9, 1.5, 1.5, { color: SKY, top: "#a5e4ff", at: [0, 3.6, 0.7] }, 0.1);
  still.add(new ConeGeometry(1.75, 1, 4), { color: RED, top: "#ff8a6e", at: [0, 4.8, 0.7], turn: [0, Math.PI / 4, 0] });
  still.box(0.55, 0.95, 0.1, { color: LEMON, at: [-0.4, 3.35, 1.45] });
  still.ball({ color: CREAM, at: [0.5, 3.7, 1.45], size: [0.26, 0.26, 0.07] });
  for (const x of [-0.3, 0.3]) still.bar([x, 0, 2.6], [x, 2.75, 1.95], 0.06, { color: WOOD_LIGHT });
  for (let i = 0; i < 7; i++) still.bar([-0.3, 0.25 + i * 0.38, 2.54 - i * 0.09], [0.3, 0.25 + i * 0.38, 2.54 - i * 0.09], 0.05, { color: WOOD_LIGHT });

  yield;
  /* 8. Spring horses and a spinner */
  base = facing(STEP * 8, 20.2);
  still.base = base;
  for (const [x, coat] of [[-2.3, PINK], [2.3, SKY]] as [number, string][]) {
    for (let i = 0; i < 4; i++) still.ring(0.2, 0.05, { color: "#77809c", at: [x, 0.12 + i * 0.13, 0], turn: [Math.PI / 2, 0, 0] });
    still.ball({ color: coat, at: [x, 0.98, 0], size: [0.72, 0.4, 0.32] });
    still.ball({ color: coat, at: [x + 0.62, 1.42, 0], size: [0.32, 0.3, 0.27] });
    for (const z of [-0.18, 0.18]) still.ball({ color: "#17164a", at: [x + 0.8, 1.5, z], size: 0.055 }, 8);
    still.bar([x + 0.35, 1.45, -0.36], [x + 0.35, 1.45, 0.36], 0.05, { color: LEMON });
  }
  still.rod(1.5, 1.5, 0.12, { color: "#f8dfa4", at: [0, 0.05, 0] }, 30);
  const spinner = new Kit();
  for (let i = 0; i < 6; i++) spinner.add(new CircleGeometry(1.35, 5, (i / 6) * TAU, TAU / 6), { color: [RED, LEMON, SKY, PINK, GREEN, VIOLET][i], turn: [-Math.PI / 2, 0, 0], at: [0, 0.42, 0] });
  spinner.rod(1.35, 1.35, 0.14, { color: BLUE, at: [0, 0.34, 0] }, 30);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU;
    spinner.bar([Math.sin(a) * 1.15, 0.4, Math.cos(a) * 1.15], [Math.sin(a) * 1.15, 1.2, Math.cos(a) * 1.15], 0.05, { color: CREAM });
    spinner.bar([Math.sin(a) * 1.15, 1.2, Math.cos(a) * 1.15], [0, 1.2, 0], 0.05, { color: CREAM });
  }
  movers.spinner = add(spinner, base);

  /* 9. Ice cream cart */
  still.base = facing(STEP * 9, 20.6, -0.3);
  still.box(2.3, 1.15, 1.15, { color: PINK, top: "#ffd0e2", at: [0, 1.05, 0] }, 0.16);
  still.box(2.45, 0.14, 1.3, { color: CREAM, at: [0, 1.68, 0] });
  for (const x of [-0.7, 0.7]) { still.ring(0.46, 0.08, { color: BLUE, at: [x, 0.52, 0.66] }); for (let i = 0; i < 4; i++) still.box(0.86, 0.05, 0.05, { color: CREAM, at: [x, 0.52, 0.66], turn: [0, 0, (i * Math.PI) / 4] }, 0.02); }
  for (const x of [-1.05, 1.05]) still.rod(0.05, 0.05, 1.7, { color: CREAM, at: [x, 2.55, 0] });
  for (let i = 0; i < 7; i++) still.box(0.37, 0.1, 1.7, { color: i % 2 ? CREAM : SKY, at: [-1.11 + i * 0.37, 3.42, 0.1], turn: [0.16, 0, 0] }, 0.03);
  still.cone(0.3, 0.75, { color: "#d9924a", top: "#efb571", at: [0, 2.1, 0.1], turn: [Math.PI, 0, 0] });
  still.ball({ color: "#ff9ac2", at: [0, 2.6, 0.1], size: 0.34 }).ball({ color: CREAM, at: [0, 2.95, 0.1], size: 0.27 }).ball({ color: RED, at: [0, 3.24, 0.1], size: 0.1 }, 8);

  /* 10. Bandstand */
  still.base = facing(STEP * 10, 17.6);
  still.rod(2.7, 2.6, 0.5, { color: "#dfe6f7", top: CREAM, at: [0, 0.25, 0] }, 8);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU;
    still.rod(0.11, 0.11, 2.6, { color: CREAM, at: [Math.sin(a) * 2.3, 1.8, Math.cos(a) * 2.3] }, 10);
    if (i !== 7 && i !== 0) still.bar([Math.sin(a) * 2.3, 1.15, Math.cos(a) * 2.3], [Math.sin(a + TAU / 8) * 2.3, 1.15, Math.cos(a + TAU / 8) * 2.3], 0.06, { color: CREAM });
  }
  still.cone(3, 1.5, { color: "#1c8f8f", top: "#5fe0cf", at: [0, 3.8, 0] }, 8).ball({ color: LEMON, at: [0, 4.68, 0], size: 0.22 });

  /* 11. Fountain */
  still.base = facing(STEP * 11, 20);
  still.rod(1.9, 2, 0.55, { color: "#cfd6ea", top: "#f4f6ff", at: [0, 0.27, 0] }, 32).rod(1.74, 1.74, 0.06, { color: "#58cdf7", at: [0, 0.54, 0] }, 32);
  still.rod(0.3, 0.2, 1.4, { color: "#dfe6f7", at: [0, 1, 0] }).rod(0.4, 1, 0.3, { color: "#dfe6f7", top: "#f4f6ff", at: [0, 1.75, 0] }, 28).rod(0.88, 0.88, 0.05, { color: "#7ddcff", at: [0, 1.9, 0] }, 28);
  for (let i = 0; i < 10; i++) for (let k = 1; k < 7; k++) {
    const a = (i / 10) * TAU;
    const t = k / 6;
    still.ball({ color: "#d8f6ff", at: [Math.sin(a) * (0.1 + t * 1.3), 2 + Math.sin(t * 2.6) * 0.75 - t * t * 1.9, Math.cos(a) * (0.1 + t * 1.3)], size: 0.085 + 0.03 * Math.sin(k), sway: 0.045 }, 6);
  }

  /* Lamp posts with flags between them, all the way around the inside of the path */
  const post = (i: number): Triple => { const [x, y, z] = spot((i + 0.5) * STEP, 22.2); return [x, y + 3.1, z]; };
  still.base = new Matrix4();
  for (let i = 0; i < STOPS; i++) {
    const [x, y, z] = post(i);
    still.rod(0.1, 0.07, 3.2, { color: "#1b36b4", top: BLUE, at: [x, y - 1.55, z] }, 10);
    still.rod(0.2, 0.2, 0.12, { color: BLUE, at: [x, y + 0.05, z] }).ball({ color: "#ffe9a8", top: "#fffdf2", at: [x, y + 0.32, z], size: 0.27 }).cone(0.3, 0.22, { color: BLUE, at: [x, y + 0.62, z] });
    if (i % 2 === 0) bunting(still, [x, y - 0.15, z], (([a, b, c]) => [a, b - 0.15, c] as Triple)(post((i + 1) % STOPS)), 0.9);
  }

  settle();
  yield;

  /* Trees: a few by the pond, more beyond the path. The path itself stays open for the walk. */
  for (let i = 0; i < 11; i++) { const [x, y, z] = spot((i + 0.5) * STEP + (random() - 0.5) * 0.14, 14.6 + random() * 1.4); tree(still, random, new Matrix4().makeScale(0.8, 0.8, 0.8).setPosition(x, y, z)); }
  for (let i = 0; i < 46; i++) {
    const [x, y, z] = spot((i / 46) * TAU + random() * 0.1, 43 + random() * 15);
    const s = 1 + random() * 0.55;
    tree(still, random, new Matrix4().makeRotationY(random() * TAU).scale(new Vector3(s, s, s)).setPosition(x, y - 0.1, z));
    if (i % 23 === 22) { settle(); yield; }
  }
  still.base = new Matrix4();
  for (let i = 0; i < 40; i++) {
    const a = random() * TAU;
    const [x, y, z] = spot(a, i % 3 ? 21.4 + random() * 0.8 : 13 + random());
    const s = 0.42 + random() * 0.3;
    for (let k = 0; k < 3; k++) still.ball({ color: "#2f9e4c", top: "#8fdf5e", at: [x + (k - 1) * s * 0.8, y + s * 0.5, z + (random() - 0.5) * s], size: [s, s * 0.85, s], sway: 0.02 }, 10);
  }
  // Stones by the water.
  for (let i = 0; i < 26; i++) { const [x, y, z] = spot(random() * TAU, 10.6 + random() * 0.9); const s = 0.16 + random() * 0.26; still.ball({ color: "#9fa9c4", top: "#e6ebf8", at: [x, y + s * 0.2, z], size: [s * 1.3, s * 0.75, s] }, 9); }
  settle();
  yield;

  /* The pond and who lives on it */
  const water = new Mesh(new CircleGeometry(11.4, 64), new ShaderMaterial({
    uniforms: { time: clock },
    vertexShader: "varying vec2 at; void main() { at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 at; uniform float time;
      void main() {
        float r = length(at);
        float waves = sin(at.x * 2.1 + time * 0.9 + sin(at.y * 1.3 + time * 0.5) * 1.6) * sin(at.y * 2.6 - time * 0.7 + sin(at.x * 0.9) * 1.8);
        vec3 color = mix(vec3(0.16, 0.62, 0.95), vec3(0.42, 0.86, 0.98), smoothstep(3.0, 11.0, r));
        color += 0.05 * waves;
        color = mix(color, vec3(1.0), smoothstep(0.86, 0.95, waves) * 0.75);
        color = mix(color, vec3(0.93, 1.0, 1.0), smoothstep(0.25, 0.0, abs(r - 10.2 - 0.18 * sin(time * 1.1 + atan(at.y, at.x) * 9.0))) * 0.5);
        gl_FragColor = vec4(color, 1.0);
      }`,
  }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.42;
  root.add(water);
  const duck = (body: string) => {
    const kit = new Kit();
    kit.ball({ color: body, at: [0, 0.18, 0], size: [0.36, 0.28, 0.52] }).ball({ color: body, at: [0, 0.32, -0.46], size: [0.16, 0.13, 0.2], turn: [0.5, 0, 0] });
    kit.ball({ color: body, at: [0, 0.62, 0.34], size: 0.25 }).ball({ color: ORANGE, at: [0, 0.56, 0.6], size: [0.13, 0.05, 0.14] }, 10);
    for (const x of [-1, 1]) kit.ball({ color: "#17164a", at: [x * 0.15, 0.7, 0.52], size: 0.045 }, 8).ball({ color: body, top: "#fffdf2", at: [x * 0.33, 0.24, -0.04], size: [0.08, 0.18, 0.32] }, 10);
    const mesh = kit.mesh(paint);
    root.add(mesh);
    return mesh;
  };
  movers.ducks = [duck("#fffaf0"), duck(LEMON), duck(LEMON), duck(LEMON)];
  movers.ducks.slice(1).forEach((d) => d.scale.setScalar(0.62));
  movers.boats = [RED, SKY].map((sail) => {
    const kit = new Kit();
    kit.ball({ color: WOOD, top: WOOD_LIGHT, at: [0, 0.1, 0], size: [0.42, 0.26, 0.95] }).rod(0.04, 0.04, 2, { color: CREAM, at: [0, 1.1, 0] });
    kit.add(new ConeGeometry(0.75, 1.5, 3), { color: sail, at: [0, 1.25, -0.36], size: [0.12, 1, 0.8] }).add(new ConeGeometry(0.5, 1.1, 3), { color: CREAM, at: [0, 1.05, 0.38], size: [0.12, 1, 0.7] });
    const mesh = kit.mesh(paint);
    root.add(mesh);
    return mesh;
  });

  yield;
  /* Sky */
  movers.balloons = ([[RED, CREAM], [BLUE, LEMON], [PINK, CREAM], [GREEN, LEMON], [VIOLET, CREAM], [ORANGE, SKY]] as [string, string][]).map((colors) => { const b = hotAirBalloon(paint, colors); root.add(b); return b; });
  const cloud = new Kit();
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + random() * 0.3;
    const far = 92 + random() * 14;
    const at: Triple = [Math.sin(a) * far, 23 + random() * 20, Math.cos(a) * far];
    const s = 3 + random() * 1.8;
    for (let k = -2; k <= 2; k++) cloud.ball({ color: "#cfeaff", top: "#ffffff", at: [at[0] + Math.cos(a) * k * s * 0.85, at[1] + (k ? 0 : s * 0.25) + random(), at[2] - Math.sin(a) * k * s * 0.85], size: s * (1.05 - Math.abs(k) * 0.24) }, 14);
  }
  movers.clouds = cloud.mesh(new MeshBasicMaterial({ vertexColors: true, fog: false }));
  root.add(movers.clouds);
  root.add(sky());
  return movers;
}

function sky() {
  const dome = new Mesh(new SphereGeometry(160, 24, 16), new ShaderMaterial({
    side: BackSide, depthWrite: false,
    vertexShader: "varying float up; void main() { up = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying float up; void main() { vec3 c = mix(vec3(0.80, 0.95, 1.0), vec3(0.36, 0.80, 1.0), smoothstep(0.0, 0.26, up)); c = mix(c, vec3(0.18, 0.62, 0.98), smoothstep(0.2, 0.8, up)); gl_FragColor = vec4(c, 1.0); }",
  }));
  dome.renderOrder = -1;
  dome.frustumCulled = false;
  return dome;
}

/** Grass in tufts along the walk, thickest where the camera passes. */
export function grass(paint: Material, count: number) {
  const kit = new Kit();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    const [x, z, tall] = [Math.sin(a), Math.cos(a), 0.4 + (i % 2) * 0.16];
    // One curved blade: three triangles, lit like the ground it grows from.
    const blade = new BufferGeometry();
    const at = (out: number, up: number, wide: number) => [x * out + z * wide, up, z * out - x * wide];
    blade.setAttribute("position", new BufferAttribute(new Float32Array([...at(0.06, 0, -0.05), ...at(0.06, 0, 0.05), ...at(0.1, tall * 0.55, -0.034), ...at(0.1, tall * 0.55, 0.034), ...at(0.22, tall, 0)]), 3));
    blade.setAttribute("normal", new BufferAttribute(new Float32Array(Array.from({ length: 5 }, () => [x * 0.2, 0.97, z * 0.2]).flat()), 3));
    blade.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
    kit.add(blade, { color: "#62c13f", top: "#c2ef74", sway: 0.03 });
  }
  const mesh = kit.many(paint, count);
  const random = dice(21);
  const place = new Matrix4();
  const turn = new Quaternion();
  const up = new Vector3(0, 1, 0);
  for (let i = 0; i < count; i++) {
    let r = 27.6 + random() ** 1.4 * 11;
    if (i % 4 === 0) r = 13 + random() * 9;
    const s = 0.65 + random() * 0.75;
    place.compose(new Vector3(...spot(random() * TAU, r)), turn.setFromAxisAngle(up, random() * TAU), new Vector3(s, s, s));
    mesh.setMatrixAt(i, place);
  }
  mesh.receiveShadow = true;
  return mesh;
}

/** One flower: green stays green, the petals take the color of the instance. */
function flowerKit(kind: number) {
  const kit = new Kit();
  kit.rod(0.035, 0.028, 0.62, { color: "#2f9e4c", top: "#6fd05a", at: [0, 0.31, 0], sway: 0.02 }, 6);
  for (const x of [-1, 1]) kit.ball({ color: "#2f9e4c", top: "#7ed957", at: [x * 0.13, 0.2, 0], size: [0.15, 0.03, 0.06], turn: [0, 0, x * 0.6], sway: 0.01 }, 6);
  if (kind === 0) {
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.ball({ color: "#e9e9f2", top: "#ffffff", tint: true, at: [Math.sin(a) * 0.17, 0.66 + Math.cos(a) * 0.12, 0.03 + Math.cos(a) * -0.09], size: [0.1, 0.1, 0.045], turn: [-0.6, 0, 0], sway: 0.03 }, 6); }
    kit.ball({ color: "#ffb21f", top: "#ffd84d", at: [0, 0.67, 0.07], size: [0.1, 0.09, 0.07], sway: 0.03 }, 8);
  } else {
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; kit.ball({ color: "#d5d5e2", top: "#ffffff", tint: true, at: [Math.sin(a) * 0.08, 0.72, Math.cos(a) * 0.08], size: [0.085, 0.17, 0.06], turn: [Math.cos(a) * 0.2, a, -Math.sin(a) * 0.2], sway: 0.03 }, 6); }
  }
  return kit;
}

const PETALS = ["#ff6fa8", "#ffffff", "#ff5a4f", "#a78bff", "#ffd23f", "#ff9a4d", "#59b8ff"].map((c) => new Color(c));
/** Beds of flowers that are always there. */
export function flowerBeds(paint: Material, kind: number, count: number): InstancedMesh {
  const mesh = flowerKit(kind).many(paint, count);
  const random = dice(40 + kind);
  const place = new Matrix4();
  for (let i = 0; i < count; i++) {
    const bed = Math.floor(random() * 26);
    const a = (bed / 26) * TAU + kind * 0.1 + (random() - 0.5) * 0.1;
    const r = (bed % 2 ? 22.4 : PATH + 3.1) + (random() - 0.5) * 1.5;
    // The bed nearest the camera is planted smaller, so it never towers over the friends.
    const s = (bed % 2 ? 0.85 : 0.55) + random() * 0.4;
    place.makeRotationY(a + (random() - 0.5)).scale(new Vector3(s, s, s)).setPosition(...spot(a, r));
    mesh.setMatrixAt(i, place);
    mesh.setColorAt(i, PETALS[(bed + (random() < 0.2 ? 1 : 0)) % PETALS.length]);
  }
  return mesh;
}
/** Empty ground for the flowers a child grows. The engine plants them. */
export function garden(paint: Material, kind: number, count: number) {
  const mesh = flowerKit(kind).many(paint, count);
  mesh.count = 0;
  for (let i = 0; i < count; i++) { mesh.setMatrixAt(i, new Matrix4().makeScale(0, 0, 0)); mesh.setColorAt(i, PETALS[i % PETALS.length]); }
  return mesh;
}
export { PETALS };

export function rainbow() {
  const mesh = new Mesh(new PlaneGeometry(2, 1), new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { grown: { value: 0 }, thick: { value: 0.2 }, shown: { value: 1 } },
    vertexShader: "varying vec2 at; void main() { at = vec2(position.x, position.y + 0.5); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 at; uniform float grown; uniform float thick; uniform float shown;
      void main() {
        float r = length(at); float band = (0.985 - r) / thick;
        if (band < 0.0 || band > 1.0) discard;
        float along = 1.0 - atan(at.y, at.x) / 3.14159;
        if (along > grown) discard;
        vec3 c = band < 0.2 ? vec3(1.0, 0.42, 0.42) : band < 0.4 ? vec3(1.0, 0.69, 0.3) : band < 0.6 ? vec3(1.0, 0.9, 0.38) : band < 0.8 ? vec3(0.42, 0.89, 0.55) : vec3(0.44, 0.66, 1.0);
        float soft = smoothstep(0.0, 0.05, band) * smoothstep(1.0, 0.95, band);
        gl_FragColor = vec4(c, 0.86 * soft * shown * smoothstep(0.0, 0.12, at.y));
      }`,
  }));
  mesh.visible = false;
  return mesh;
}
export { height };
