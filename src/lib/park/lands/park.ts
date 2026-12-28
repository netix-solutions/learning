import { CircleGeometry, ConeGeometry, Matrix4, SphereGeometry } from "three";
import { playSound } from "@/lib/sound";
import { belt, hotAirBalloon, lamps, puffs, scatter, tree } from "../build";
import { Kit, TAU, type Triple } from "../kit";
import type { Look } from "../land";
import type { Site } from "../site";
import { made } from "../surface";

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

made("wood", WOOD, WOOD_LIGHT, "#a8602c", "#83522c", "#8a5a34", "#b57c48", "#d9924a");
made("enamel", RED, BLUE, SKY, PINK, GREEN, VIOLET, ORANGE, LEMON);
made("iron", "#77809c", "#7b89a8", "#9fa9c4");
made("stone", "#dfe6f7", "#cfd6ea", "#e6ebf8");

export const look: Look = {
  grass: "#79cf4b", light: "#a5e35f", far: "#58b957", path: "#f8dfa4", edge: "#fff2cf", shore: "#f3dc9b",
  sky: ["#ccf2ff", "#5cccff", "#2e9efa"], fog: "#c3efff", shade: ["#eaf7ff", "#a6cf78"], sun: "#fff0cc",
  water: ["#299ef2", "#6bdbfa", "#ffffff"], blades: ["#62c13f", "#c2ef74"], air: null, cloud: ["#cfeaff", "#ffffff"],
};

/** Sunny Park: a playground around a duck pond. */
export function* build(site: Site): Generator<void> {
  const { random, paint } = site;
  const still = site.still;
  let pushed = 0;
  let whoosh = 0;

  /* 0. Swings */
  site.stop(0, 19.6);
  for (const x of [-2.5, 2.5]) for (const z of [-1, 1]) still.bar([x + Math.sign(x) * 0.25, 0, z], [x, 3.5, 0], 0.11, { color: BLUE });
  still.bar([-2.7, 3.5, 0], [2.7, 3.5, 0], 0.13, { color: LEMON });
  const swings = [-1.15, 1.15].map((x, i) => {
    const seat = new Kit();
    for (const s of [-0.4, 0.4]) seat.bar([s, 0, 0], [s, -2.6, 0], 0.028, { color: "#77809c" });
    seat.box(1, 0.12, 0.44, { color: i ? RED : GREEN, at: [0, -2.6, 0] });
    return site.piece(seat, [x, 3.5, 0]);
  });

  site.solid(1.1, [-2.6, 0, 0]);
  site.solid(1.1, [2.6, 0, 0]);
  site.play("Swing", { hit: [0, 1.6, 0], reach: 2.4, stand: [0, 0, 2.4] }, () => { pushed = 7; return site.ride(swings[0], [0, -2.54, 0], 0, 7); });

  /* 1. Slide tower */
  site.stop(1, 19.2, 0.35);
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

  site.solid(1.7);
  site.play("Slide", { hit: [0, 2.2, 0.6], reach: 2.2, stand: [0, 0, 4.7] }, () => site.along([[0, 0, 4.7], [-1.8, 0.1, 2], [-1.2, 0.2, -1.5], [0, 1, -1.4], [0, 1.95, -0.4], [0, 1.95, 0.7], [0, 1.35, 1.6], [0, 0.65, 2.7], [0, 0.35, 3.9], [0, 0, 5]], 5.2));

  /* 2. Flower arch and bench */
  site.stop(2, 20.4);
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
  site.play("Flower arch", { hit: [0, 1.9, 0], reach: 2, stand: [0, 0, 1.4] }, () => site.poke(null, [0, 3.2, 0.2], [PINK, CREAM, "#ff5a4f", LEMON], undefined, 2.6));

  /* 3. Windmill */
  site.stop(3, 17.6);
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
  const windmill = site.piece(sails, [0, 4.35, 1.62]);

  site.solid(2.1);
  site.play("Windmill", { hit: [0, 3.4, 1.4], reach: 2.4, stand: [0, 0, 3.6] }, () => { whoosh = 5; return site.poke(null, [0, 4.4, 2], [SKY, CREAM, LEMON], undefined, 3.5); });

  /* 4. Picnic */
  site.stop(4, 20.6, 0.3);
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
  site.solid(1.4);
  site.play("Picnic", { hit: [0, 1.6, 0], reach: 1.9, stand: [0.4, 0, 2.7] }, () => site.poke(null, [0, 1.4, 0.4], [RED, GREEN, ORANGE], undefined, 4));

  /* 5. Carousel */
  site.stop(5, 17.4);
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
  const carousel = site.piece(ride);

  site.solid(3);
  site.play("Carousel", { hit: [0, 2, 1.2], reach: 2.9, stand: [0, 0, 4] }, () => site.ride(carousel, [0, 1.66, 2.2], Math.PI / 2, 9));

  /* 6. Seesaw */
  site.stop(6, 20.8, 0.25);
  still.cone(0.6, 0.95, { color: BLUE, top: "#6fa1ff", at: [0, 0.47, 0] }, 4);
  const plank = new Kit();
  plank.box(4.8, 0.15, 0.46, { color: ORANGE });
  for (const x of [-1, 1]) {
    plank.box(0.75, 0.14, 0.62, { color: x < 0 ? GREEN : VIOLET, at: [x * 2, 0.14, 0] });
    plank.bar([x * 1.5, 0.05, 0], [x * 1.5, 0.62, 0], 0.045, { color: CREAM }).bar([x * 1.5, 0.62, -0.24], [x * 1.5, 0.62, 0.24], 0.05, { color: CREAM });
  }
  const seesaw = site.piece(plank, [0, 0.98, 0]);

  site.play("Seesaw", { hit: [0, 1, 0], reach: 2.4, stand: [2.2, 0, 1.4] }, () => site.ride(seesaw, [2, 0.2, 0], -Math.PI / 2, 6));

  /* 7. Tree house */
  site.stop(7, 17.4, 0, 0.8);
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
  site.solid(1.5);
  site.play("Tree house", { hit: [0, 3.6, 0.8], reach: 2.4, stand: [0, 0, 3.7] }, () => site.along([[0, 0, 3.7], [0, 0.4, 2.7], [0, 2.4, 2.2], [0, 2.86, 1.7], [0.9, 2.86, 1.6], [0.9, 2.86, 1.6], [0, 2.86, 1.8], [0, 1.6, 2.5], [0, 0, 3.7]], 6));

  /* 8. Spring horses and a spinner */
  site.stop(8, 20.2);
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
  const whirl = site.piece(spinner);

  site.play("Spinner", { hit: [0, 0.8, 0], reach: 1.8, stand: [0, 0, 2.2] }, () => { whoosh = 5; return site.ride(whirl, [0, 0.45, 0.8], 0, 5.5); });

  /* 9. Ice cream cart */
  site.stop(9, 20.6, -0.3);
  still.box(2.3, 1.15, 1.15, { color: PINK, top: "#ffd0e2", at: [0, 1.05, 0] }, 0.16);
  still.box(2.45, 0.14, 1.3, { color: CREAM, at: [0, 1.68, 0] });
  for (const x of [-0.7, 0.7]) { still.ring(0.46, 0.08, { color: BLUE, at: [x, 0.52, 0.66] }); for (let i = 0; i < 4; i++) still.box(0.86, 0.05, 0.05, { color: CREAM, at: [x, 0.52, 0.66], turn: [0, 0, (i * Math.PI) / 4] }, 0.02); }
  for (const x of [-1.05, 1.05]) still.rod(0.05, 0.05, 1.7, { color: CREAM, at: [x, 2.55, 0] });
  for (let i = 0; i < 7; i++) still.box(0.37, 0.1, 1.7, { color: i % 2 ? CREAM : SKY, at: [-1.11 + i * 0.37, 3.42, 0.1], turn: [0.16, 0, 0] }, 0.03);
  still.cone(0.3, 0.75, { color: "#d9924a", top: "#efb571", at: [0, 2.1, 0.1], turn: [Math.PI, 0, 0] });
  still.ball({ color: "#ff9ac2", at: [0, 2.6, 0.1], size: 0.34 }).ball({ color: CREAM, at: [0, 2.95, 0.1], size: 0.27 }).ball({ color: RED, at: [0, 3.24, 0.1], size: 0.1 }, 8);

  site.solid(1.5);
  site.play("Ice cream", { hit: [0, 2, 0], reach: 2, stand: [0, 0, 2.2] }, () => site.poke(null, [0, 2.9, 0.2], ["#ff9ac2", CREAM, "#8a5a34", LEMON], undefined, 3.6));

  /* 10. Bandstand */
  site.stop(10, 17.6);
  still.rod(2.7, 2.6, 0.5, { color: "#dfe6f7", top: CREAM, at: [0, 0.25, 0] }, 8);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU;
    still.rod(0.11, 0.11, 2.6, { color: CREAM, at: [Math.sin(a) * 2.3, 1.8, Math.cos(a) * 2.3] }, 10);
    if (i !== 7 && i !== 0) still.bar([Math.sin(a) * 2.3, 1.15, Math.cos(a) * 2.3], [Math.sin(a + TAU / 8) * 2.3, 1.15, Math.cos(a + TAU / 8) * 2.3], 0.06, { color: CREAM });
  }
  still.cone(3, 1.5, { color: "#1c8f8f", top: "#5fe0cf", at: [0, 3.8, 0] }, 8).ball({ color: LEMON, at: [0, 4.68, 0], size: 0.22 });

  site.solid(2.9);
  site.play("Band", { hit: [0, 2, 1], reach: 2.7, stand: [0, 0, 3.6] }, () => { playSound("win"); return site.bounce([0, 0.5, 1.4], 4, 1.1); });

  /* 11. Fountain */
  site.stop(11, 20);
  still.rod(1.9, 2, 0.55, { color: "#cfd6ea", top: "#f4f6ff", at: [0, 0.27, 0] }, 32).rod(1.74, 1.74, 0.06, { color: "#58cdf7", at: [0, 0.54, 0] }, 32);
  still.rod(0.3, 0.2, 1.4, { color: "#dfe6f7", at: [0, 1, 0] }).rod(0.4, 1, 0.3, { color: "#dfe6f7", top: "#f4f6ff", at: [0, 1.75, 0] }, 28).rod(0.88, 0.88, 0.05, { color: "#7ddcff", at: [0, 1.9, 0] }, 28);
  for (let i = 0; i < 10; i++) for (let k = 1; k < 7; k++) {
    const a = (i / 10) * TAU;
    const t = k / 6;
    still.ball({ color: "#d8f6ff", at: [Math.sin(a) * (0.1 + t * 1.3), 2 + Math.sin(t * 2.6) * 0.75 - t * t * 1.9, Math.cos(a) * (0.1 + t * 1.3)], size: 0.085 + 0.03 * Math.sin(k), sway: 0.045 }, 6);
  }

  site.solid(2.1);
  site.play("Fountain", { hit: [0, 1.2, 0], reach: 2.1, stand: [0, 0, 2.9] }, () => site.poke(null, [0, 2.4, 0], ["#d8f6ff", "#7ddcff", CREAM], undefined, 6));

  site.settle();
  yield;
  lamps(site, { post: ["#1b36b4", BLUE], glow: "#ffe9a8", flags: [RED, LEMON, SKY, PINK, GREEN, VIOLET] });
  yield;
  // The path itself stays open for the walk.
  belt(site, 11, 46, (kit, place) => tree(kit, random, place));
  site.settle();
  yield;
  scatter(site, 40, "bush", ["#2f9e4c", "#8fdf5e"]);
  scatter(site, 26, "stone", ["#9fa9c4", "#e6ebf8"]);
  site.settle();
  yield;

  /* The pond and who lives on it */
  const duck = (body: string) => {
    const kit = new Kit();
    kit.ball({ color: body, at: [0, 0.18, 0], size: [0.36, 0.28, 0.52] }).ball({ color: body, at: [0, 0.32, -0.46], size: [0.16, 0.13, 0.2], turn: [0.5, 0, 0] });
    kit.ball({ color: body, at: [0, 0.62, 0.34], size: 0.25 }).ball({ color: ORANGE, at: [0, 0.56, 0.6], size: [0.13, 0.05, 0.14] }, 10);
    for (const x of [-1, 1]) kit.ball({ color: "#17164a", at: [x * 0.15, 0.7, 0.52], size: 0.045 }, 8).ball({ color: body, top: "#fffdf2", at: [x * 0.33, 0.24, -0.04], size: [0.08, 0.18, 0.32] }, 10);
    const mesh = kit.mesh(paint);
    site.group.add(mesh);
    return mesh;
  };
  const ducks = [duck("#fffaf0"), duck(LEMON), duck(LEMON), duck(LEMON)];
  ducks.slice(1).forEach((d) => d.scale.setScalar(0.62));
  const boats = [RED, SKY].map((sail) => {
    const kit = new Kit();
    kit.ball({ color: WOOD, top: WOOD_LIGHT, at: [0, 0.1, 0], size: [0.42, 0.26, 0.95] }).rod(0.04, 0.04, 2, { color: CREAM, at: [0, 1.1, 0] });
    kit.add(new ConeGeometry(0.75, 1.5, 3), { color: sail, at: [0, 1.25, -0.36], size: [0.12, 1, 0.8] }).add(new ConeGeometry(0.5, 1.1, 3), { color: CREAM, at: [0, 1.05, 0.38], size: [0.12, 1, 0.7] });
    const mesh = kit.mesh(paint);
    site.group.add(mesh);
    return mesh;
  });

  yield;
  const balloons = ([[RED, CREAM], [BLUE, LEMON], [PINK, CREAM], [GREEN, LEMON], [VIOLET, CREAM], [ORANGE, SKY]] as [string, string][]).map((colors) => { const b = hotAirBalloon(colors).mesh(paint); b.name = "balloon"; site.group.add(b); return b; });

  site.treasure(0, () => {
    // A machine that never runs out of bubbles.
    const kit = site.still;
    kit.box(1.5, 1.1, 1.1, { color: BLUE, top: "#6fa1ff", at: [0, 0.7, 0] }, 0.2);
    for (const x of [-0.5, 0.5]) kit.ring(0.24, 0.09, { color: CREAM, at: [x, 0.22, 0.5] });
    kit.rod(0.16, 0.42, 0.9, { color: LEMON, top: "#fff1a6", at: [0.35, 1.6, 0], turn: [0, 0, -0.4] }, 18);
    kit.ball({ color: RED, at: [-0.45, 1.34, 0.1], size: 0.17 }, 10).ball({ color: GREEN, at: [-0.1, 1.34, 0.1], size: 0.13 }, 10);
    const wheel = new Kit();
    for (let i = 0; i < 6; i++) { wheel.base = new Matrix4().makeRotationZ((i / 6) * TAU); wheel.ring(0.15, 0.035, { color: PINK, at: [0, 0.5, 0] }).bar([0, 0, 0], [0, 0.35, 0], 0.03, { color: CREAM }); }
    const fan = site.piece(wheel, [0.75, 2.1, 0.2]);
    site.tick((t) => { fan.rotation.z = t * 1.2; });
    site.play("Bubble machine", { hit: [0, 1.4, 0], reach: 1.7, stand: [0, 0, 2.2] }, () => {
      let next = 0;
      const show = site.poke(null, [0.9, 2.2, 0], BUBBLES, undefined, 2.4, true);
      return { seconds: 5, frame: (t, dt, hero) => {
        if (t > next) { next += 0.2; const more = site.poke(null, [0.9, 2.2, 0], BUBBLES, undefined, 2.4, true); more.frame(0, dt, hero); }
        show.frame(t, dt, hero);
      } };
    });
  });
  site.treasure(1, () => {
    const kit = site.still;
    kit.ring(1.5, 0.2, { color: BLUE, top: "#6fa1ff", at: [0, 0.7, 0], turn: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.bar([Math.sin(a) * 1.5, 0.65, Math.cos(a) * 1.5], [Math.sin(a) * 1.7, 0, Math.cos(a) * 1.7], 0.08, { color: LEMON }); }
    const sheet = new Kit();
    sheet.rod(1.42, 1.42, 0.05, { color: "#2a2f55", top: "#4a4f8a" }, 32).add(new CircleGeometry(0.5, 24), { color: LEMON, at: [0, 0.04, 0], turn: [-Math.PI / 2, 0, 0] });
    const top = site.piece(sheet, [0, 0.72, 0]);
    let dip = 0;
    site.tick((_t, dt) => { dip = Math.max(0, dip - dt * 2.4); top.scale.y = 1; top.position.y = -Math.sin(dip * Math.PI) * 0.25; });
    site.play("Trampoline", { hit: [0, 0.8, 0], reach: 1.9, stand: [0, 0, 2.6] }, () => site.bounce([0, 0.76, 0], 6, 4.6, () => { dip = 1; }));
  });
  site.treasure(2, () => {
    const craft = site.piece(hotAirBalloon([RED, LEMON]));
    site.solid(1.1);
    site.play("Hot-air balloon", { hit: [0, 3, 0], reach: 2.6, stand: [0, 0, 1.9] }, () => site.fly(craft, [0, 0.55, 0], 11, 21, 17));
  });

  let turning = 0;
  let swinging = 0;
  let aloft = 0;
  site.tick((t, dt, glee, party) => {
    pushed = Math.max(0, pushed - dt);
    whoosh = Math.max(0, whoosh - dt);
    aloft += (party - aloft) * (1 - Math.exp(-0.7 * dt));
    turning += dt * (0.32 + glee * 1.7);
    carousel.rotation.y = turning;
    windmill.rotation.z += -dt * (0.37 + glee * 1.9 + Math.min(1, whoosh) * 5);
    whirl.rotation.y += -dt * (0.45 + glee * 2.4 + Math.min(1, whoosh) * 3.2);
    swinging += dt * 1.7;
    swings.forEach((swing, i) => { swing.rotation.x = Math.sin(swinging + i * 1.9) * (0.26 + glee * 0.42 + (i ? 0 : Math.min(1, pushed / 2) * 0.55)); });
    seesaw.rotation.z = Math.sin(swinging * 0.8) * 0.21;
    ducks.forEach((d, i) => {
      const a = -t * 0.075 - (i ? 0.13 + i * 0.12 : 0);
      const r = 7.4 + Math.sin(a * 3) * 0.7;
      d.position.set(Math.sin(a) * r, -0.42 + 0.035 * Math.sin(t * 2 + i), Math.cos(a) * r);
      d.rotation.y = a - Math.PI / 2;
    });
    boats.forEach((boat, i) => {
      const a = t * 0.045 + i * 2.6;
      const r = 4 + i * 1.3;
      boat.position.set(Math.sin(a) * r, -0.45 + 0.04 * Math.sin(t * 1.3 + i), Math.cos(a) * r);
      boat.rotation.set(0.05 * Math.sin(t * 1.1 + i), a + Math.PI / 2, 0.06 * Math.sin(t * 0.9 + i));
    });
    balloons.forEach((balloon, i) => {
      const a = (i / balloons.length) * TAU + 0.35 + t * 0.006;
      const r = i % 2 ? 11 : 21;
      balloon.position.set(Math.sin(a) * r, (i % 2 ? 8.6 : 13) + 0.9 * Math.sin(t * 0.32 + i * 1.7) + aloft * (3 + (i % 3) * 2.2), Math.cos(a) * r);
      balloon.rotation.set(0.03 * Math.sin(t * 0.6 + i), t * 0.06 + i, 0.035 * Math.sin(t * 0.5 + i * 2));
      balloon.scale.setScalar(i % 2 ? 0.85 : 1.15);
    });
  });
}
const BUBBLES = ["#dff6ff", "#ffe1f0", "#e6e0ff", "#e2ffe9"];
