import { BufferAttribute, BufferGeometry, ConeGeometry, Matrix4 } from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { playSound } from "@/lib/sound";
import { belt, fir, lamps, scatter } from "../build";
import { Kit, TAU, type Triple } from "../kit";
import type { Look } from "../land";
import { sparks, type Site } from "../site";
import { made } from "../surface";
import { Steam } from "../vapor";

const SNOW = "#dcebfb";
const SNOW_TOP = "#ffffff";
const ICE = "#8fd3f7";
const ICE_TOP = "#e0f7ff";
const RED = "#e8434a";
const LEMON = "#ffd35c";
const GREEN = "#2f9e6b";
const BLUE = "#3577e6";
const WOOD = "#8a5a38";
const WOOD_LIGHT = "#c48d58";
const INK = "#2a2f4a";
const CARROT = "#ff8a3c";
const STONE = "#8b97b3";
const FLAKES = ["#ffffff", "#e0f3ff", "#bfe6ff"];

made("snow", SNOW, SNOW_TOP);
made("ice", ICE, ICE_TOP);
made("wood", WOOD, WOOD_LIGHT, "#9c693f", "#e6bd88", "#6b3a22");
made("stone", STONE);
made("enamel", RED, LEMON, GREEN, BLUE);

/** One mountain with ridges: bare rock below, snow above a ragged line. */
function peak(wide: number, tall: number, seed: number) {
  const around = 40;
  const up = 14;
  const at = (i: number, k: number) => {
    const a = (i / around) * TAU;
    const h = k / up;
    const ridge = 1 + 0.2 * Math.sin(a * 3 + seed) + 0.12 * Math.sin(a * 7 + seed * 2 + h * 3) + 0.07 * Math.sin(a * 17 + h * 9);
    const r = wide * (1 - h) ** 1.18 * ridge;
    return [Math.sin(a) * r, h * tall + (h < 1 ? Math.sin(a * 5 + k) * tall * 0.012 : 0), Math.cos(a) * r];
  };
  const faces: Record<"rock" | "snow", number[]> = { rock: [], snow: [] };
  for (let k = 0; k < up; k++) for (let i = 0; i < around; i++) {
    const line = 0.36 + 0.13 * Math.sin((i / around) * TAU * 6 + seed) + 0.09 * Math.sin((i / around) * TAU * 13 + seed * 3);
    const [p, q, r, s] = [at(i, k), at(i + 1, k), at(i, k + 1), at(i + 1, k + 1)];
    faces[(k + 0.5) / up > line ? "snow" : "rock"].push(...p, ...q, ...r, ...r, ...q, ...s);
  }
  return (["rock", "snow"] as const).map((of) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(faces[of]), 3));
    const smooth = mergeVertices(geometry, 0.01);
    smooth.computeVertexNormals();
    return { geometry: smooth, color: of === "rock" ? "#6f7f9c" : "#e8f0f9", of: of === "rock" ? "stone" as const : "snow" as const };
  });
}

export const look: Look = {
  grass: "#e6f1fc", light: "#ffffff", far: "#b3cdec", path: "#c6dcf2", edge: "#ffffff", shore: "#d6e9fa",
  sky: ["#f0f8ff", "#a9d6fb", "#5fa4ee"], fog: "#e2f1ff", shade: ["#f4faff", "#b8cdea"], sun: "#fffaf2",
  water: ["#7cc0ea", "#c3e9fb", "#ffffff"], blades: null, air: "snow", cloud: ["#d3e4f7", "#ffffff"],
};

const drift = (kit: Kit, at: Triple, wide: number, high = 0.35) => kit.ball({ color: SNOW, top: SNOW_TOP, at, size: [wide, high, wide * 0.8] }, 16);
const icicles = (kit: Kit, from: Triple, to: Triple, count: number) => { for (let i = 0; i < count; i++) { const t = i / (count - 1); const long = 0.25 + ((i * 7) % 5) * 0.08; kit.cone(0.07, long, { color: ICE_TOP, top: ICE, at: [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - long / 2, from[2] + (to[2] - from[2]) * t], turn: [Math.PI, 0, 0] }, 7); } };
function snowman(kit: Kit, x: number, z: number, s: number, scarf: string) {
  kit.ball({ color: SNOW, top: SNOW_TOP, at: [x, 0.75 * s, z], size: 0.85 * s }, 20).ball({ color: SNOW, top: SNOW_TOP, at: [x, 1.85 * s, z], size: 0.62 * s }, 18).ball({ color: SNOW, top: SNOW_TOP, at: [x, 2.7 * s, z], size: 0.46 * s }, 18);
  for (const e of [-1, 1]) kit.ball({ color: INK, at: [x + e * 0.16 * s, 2.8 * s, z + 0.41 * s], size: 0.055 * s }, 8).bar([x + e * 0.5 * s, 2 * s, z], [x + e * 1.2 * s, 2.5 * s, z + 0.1], 0.045 * s, { color: WOOD }).bar([x + e * 1.05 * s, 2.38 * s, z + 0.1], [x + e * 1.3 * s, 2.3 * s, z + 0.1], 0.03 * s, { color: WOOD });
  for (let i = -2; i <= 2; i++) kit.ball({ color: INK, at: [x + i * 0.085 * s, (2.54 + i * i * 0.018) * s, z + 0.43 * s], size: 0.034 * s }, 6);
  for (const y of [1.65, 1.95, 2.15]) kit.ball({ color: INK, at: [x, y * s, z + (0.6 - Math.abs(y - 1.85) * 0.25) * s], size: 0.06 * s }, 8);
  kit.cone(0.08 * s, 0.5 * s, { color: CARROT, at: [x, 2.68 * s, z + 0.65 * s], turn: [Math.PI / 2, 0, 0] }, 10).ring(0.42 * s, 0.11 * s, { color: scarf, at: [x, 2.33 * s, z], turn: [Math.PI / 2, 0, 0] }).box(0.2 * s, 0.7 * s, 0.09 * s, { color: scarf, at: [x + 0.25 * s, 1.98 * s, z + 0.55 * s], turn: [-0.2, 0, 0.1] }, 0.04);
  kit.rod(0.5 * s, 0.5 * s, 0.06 * s, { color: INK, at: [x, 3.08 * s, z] }, 20).rod(0.32 * s, 0.34 * s, 0.46 * s, { color: INK, top: "#454d73", at: [x, 3.3 * s, z] }, 20).rod(0.335 * s, 0.335 * s, 0.1 * s, { color: scarf, at: [x, 3.16 * s, z] }, 20);
}
/** One piece of ice in the wall of a castle or an igloo. */
const block = (kit: Kit, at: Triple, size: Triple, turn: Triple, i: number) => kit.box(...size, { color: i % 3 ? "#cfe8fb" : "#b6dcf7", top: SNOW_TOP, at, turn }, 0.06, 1);

/** Snowy Peaks: igloos, an ice castle and a frozen lake. */
export function* build(site: Site): Generator<void> {
  const { random } = site;
  let kit = site.still;

  /* 0. Igloo */
  site.stop(0, 17.4);
  let n = 0;
  const igloo = kit.base.clone();
  for (let row = 0; row < 6; row++) { const up = (row / 6.3) * (Math.PI / 2); const r = Math.cos(up) * 2.3; const count = Math.max(5, Math.round(r * 5.5)); for (let i = 0; i < count; i++) { const a = ((i + (row % 2) / 2) / count) * TAU; if (row < 3 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.42) continue; kit.base = igloo.clone().multiply(new Matrix4().makeRotationY(a)); block(kit, [0, Math.sin(up) * 2.3 + 0.2, r], [(TAU * r) / count * 0.94, 0.56, 0.34], [-up, 0, 0], n++); } }
  kit.base = igloo;
  kit.ball({ color: SNOW, top: SNOW_TOP, at: [0, 2.35, 0], size: [0.75, 0.24, 0.75] }, 14).ball({ color: "#33486f", at: [0, 0.65, 1.55], size: [0.75, 0.95, 0.6] }, 16);
  for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; block(kit, [Math.cos(a) * 1.05, Math.sin(a) * 1.15 + 0.1, 2.3 + k * 0.5], [0.42, 0.34, 0.48], [0, 0, a - Math.PI / 2], n++); }
  drift(kit, [-2.6, 0, 0.8], 0.9); drift(kit, [2.7, 0, 0.3], 1.1);
  site.solid(2.6);
  site.play("Igloo", { hit: [0, 1.3, 0.8], reach: 2.6, stand: [0, 0, 5] }, () => site.along([[0, 0, 5], [0, 0, 3], [0, 0, 1.2], [0, 0, 1], [0, 0, 2.6], [0, 0, 5.2]], 5));

  /* 1. Snowman family */
  site.stop(1, 19.4);
  snowman(kit, -1.7, 0, 1.05, RED); snowman(kit, 0.6, -0.4, 1.25, BLUE); snowman(kit, 2.5, 0.2, 0.72, LEMON); drift(kit, [0, 0, 0.3], 3, 0.18);
  site.solid(1, [-1.7, 0, 0]); site.solid(1.1, [0.6, 0, -0.4]); site.solid(0.7, [2.5, 0, 0.2]);
  site.play("Snowman family", { hit: [0.2, 1.8, 0], reach: 2.7, stand: [0, 0, 2.6] }, () => site.poke(null, [0.6, 3.6, 0], FLAKES, undefined, 4.5));
  site.settle(); kit = site.still;
  yield;

  /* 2. Log cabin */
  site.stop(2, 17);
  for (let i = 0; i < 7; i++) { for (const z of [-1.35, 1.35]) kit.rod(0.2, 0.2, 3.9, { color: i % 2 ? WOOD : "#9c693f", top: WOOD_LIGHT, at: [0, 0.2 + i * 0.36, z], turn: [0, 0, Math.PI / 2] }, 10); for (const x of [-1.7, 1.7]) kit.rod(0.2, 0.2, 3.1, { color: i % 2 ? "#9c693f" : WOOD, top: WOOD_LIGHT, at: [x, 0.38 + i * 0.36, 0], turn: [Math.PI / 2, 0, 0] }, 10); }
  for (const x of [-1.7, 1.7]) kit.add(new ConeGeometry(1.7, 1.4, 4), { color: WOOD, top: WOOD_LIGHT, at: [x, 3.2, 0], size: [0.14, 1, 1] });
  for (const s of [-1, 1]) kit.box(4.4, 0.2, 2.35, { color: WOOD, at: [0, 3.28, s * 0.95], turn: [s * 0.72, 0, 0] }, 0.05).box(4.6, 0.32, 2.3, { color: SNOW, top: SNOW_TOP, at: [0, 3.5, s * 0.95], turn: [s * 0.72, 0, 0] }, 0.15);
  icicles(kit, [-2.1, 2.62, 1.86], [2.1, 2.62, 1.86], 15);
  kit.box(0.85, 1.6, 0.14, { color: RED, top: "#ff7d78", at: [0, 0.85, 1.55] }, 0.06).ball({ color: LEMON, at: [0.26, 0.85, 1.65], size: 0.06 }, 8);
  for (const x of [-1.05, 1.05]) kit.box(0.75, 0.75, 0.12, { color: LEMON, top: "#fff2b8", at: [x, 1.35, 1.54] }, 0.04, 1).box(0.06, 0.8, 0.16, { color: WOOD, at: [x, 1.35, 1.56] }, 0.01, 1).box(0.8, 0.06, 0.16, { color: WOOD, at: [x, 1.35, 1.56] }, 0.01, 1).ball({ color: SNOW, top: SNOW_TOP, at: [x, 0.98, 1.62], size: [0.46, 0.09, 0.13] }, 10);
  kit.box(0.7, 1.7, 0.7, { color: STONE, top: "#b9c3da", at: [1.1, 4.1, -0.4] }, 0.08).ball({ color: SNOW_TOP, at: [1.1, 4.95, -0.4], size: [0.45, 0.14, 0.45] }, 12);
  for (let i = 0; i < 6; i++) kit.rod(0.15, 0.15, 0.9, { color: WOOD_LIGHT, at: [-2.6 + (i % 3) * 0.32, 0.16 + Math.floor(i / 3) * 0.28, 0.8], turn: [Math.PI / 2, 0, 0] }, 9);
  const smoke = new Steam(8, "#dfe6ef");
  smoke.mesh.applyMatrix4(site.here);
  site.group.add(smoke.mesh);
  site.solid(2.5);
  site.play("Log cabin", { hit: [0, 1.8, 1], reach: 2.6, stand: [0, 0, 4.9] }, () => { playSound("bell"); return site.poke(null, [0, 2.6, 2], [LEMON, "#ffffff", RED], undefined, 3.5); });

  /* 3. Ski hill */
  site.stop(3, 16.8);
  kit.ball({ color: SNOW, top: SNOW_TOP, at: [0, -0.2, -1.4], size: [3.6, 3.7, 2.7] }, 26);
  for (let i = 0; i < 9; i++) kit.box(1.7, 0.4, 0.75, { color: "#cfe6fa", top: SNOW_TOP, at: [0, 3.3 * (1 - i / 8) ** 1.35 + 0.05, -0.7 + i * 0.6], turn: [0.62 * (1 - i / 9), 0, 0] }, 0.15);
  for (let i = 0; i < 4; i++) for (const x of [-1.15, 1.15]) { const y = 3.3 * (1 - (i * 2) / 8) ** 1.35; kit.bar([x, y - 0.2, -0.5 + i * 1.2], [x, y + 1, -0.5 + i * 1.2], 0.04, { color: i % 2 ? RED : BLUE }).box(0.4, 0.28, 0.04, { color: i % 2 ? RED : BLUE, at: [x + 0.2, y + 0.85, -0.5 + i * 1.2], sway: 0.03 }, 0.01, 1); }
  site.solid(2.7, [0, 0, -1.2]);
  site.play("Ski hill", { hit: [0, 2, 0], reach: 3, stand: [0, 0, 5.4] }, () => { playSound("whoosh"); return site.along([[1.9, 0, 4.4], [2.5, 0, 1.8], [2.3, 1.95, 0], [1.4, 3.1, -1], [0, 3.62, -1], [0.4, 2.5, 0.4], [-0.4, 1.3, 1.8], [0.3, 0.4, 3.4], [0, 0, 5.6]], 5.5); });
  site.settle(); kit = site.still;
  yield;

  /* 4. Hot cocoa stand */
  site.stop(4, 19.8);
  kit.box(2.8, 1.05, 1, { color: WOOD, top: WOOD_LIGHT, at: [0, 0.53, 0] }, 0.05).box(3, 0.12, 1.2, { color: "#e6bd88", at: [0, 1.1, 0] }, 0.04);
  for (const x of [-1.35, 1.35]) kit.rod(0.07, 0.07, 2.1, { color: WOOD, at: [x, 2.1, 0.45] }, 8);
  for (let i = 0; i < 9; i++) kit.box(0.35, 0.1, 1.8, { color: i % 2 ? SNOW_TOP : RED, at: [-1.4 + i * 0.35, 3.15, 0.15], turn: [0.15, 0, 0] }, 0.03);
  drift(kit, [0, 3.28, 0], 1.6, 0.16);
  for (const [x, c] of [[-0.9, RED], [-0.3, BLUE], [0.3, GREEN]] as [number, string][]) kit.rod(0.17, 0.19, 0.34, { color: c, at: [x, 1.33, 0.2] }, 16).rod(0.16, 0.16, 0.04, { color: "#6b3a22", at: [x, 1.5, 0.2] }, 16).ring(0.1, 0.03, { color: c, at: [x + 0.22, 1.33, 0.2] }).ball({ color: "#ffffff", at: [x, 1.54, 0.22], size: [0.08, 0.05, 0.08] }, 8);
  kit.rod(0.34, 0.3, 0.6, { color: STONE, top: "#dfe6f4", at: [0.95, 1.46, -0.05] }, 18).ball({ color: "#dfe6f4", at: [0.95, 1.8, -0.05], size: [0.28, 0.1, 0.28] }, 14);
  site.solid(1.6);
  site.play("Hot cocoa", { hit: [0, 1.6, 0], reach: 2, stand: [0, 0, 2.2] }, () => site.poke(null, [0, 1.8, 0.3], ["#ffffff", "#f3e4d8", "#c9d6ea"], undefined, 2.2, true));

  /* 5. Ice castle */
  site.stop(5, 16.4);
  for (const [x, z, h, r] of [[-2.3, 0.6, 3.4, 0.75], [2.3, 0.6, 3.4, 0.75], [0, -0.6, 5, 1.1], [-1.2, -1.2, 4, 0.6], [1.2, -1.2, 4, 0.6]]) {
    kit.rod(r * 1.05, r * 0.95, h, { color: ICE, top: ICE_TOP, at: [x, h / 2, z] }, 14).rod(r * 1.15, r * 1.2, 0.3, { color: "#ffffff", at: [x, h, z] }, 14).cone(r * 1.25, r * 2.2, { color: BLUE, top: "#a9d2ff", at: [x, h + 0.15 + r * 1.1, z] }, 14).ball({ color: LEMON, at: [x, h + 0.25 + r * 2.2, z], size: 0.12 }, 8);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.box(r * 0.3, 0.26, 0.16, { color: ICE_TOP, at: [x + Math.sin(a) * r * 1.12, h + 0.27, z + Math.cos(a) * r * 1.12], turn: [0, a, 0] }, 0.03, 1); }
    kit.ball({ color: "#3f6fc0", at: [x, h * 0.68, z + r * 0.97], size: [r * 0.24, r * 0.4, 0.08] }, 12);
  }
  for (let i = 0; i < 8; i++) for (let row = 0; row < 5; row++) if (Math.abs(i - 3.5) > 1.2 || row > 3) block(kit, [-1.85 + i * 0.53 + (row % 2) * 0.1, 0.25 + row * 0.48, 0.8], [0.5, 0.45, 0.45], [0, 0, 0], i + row);
  kit.ring(0.72, 0.14, { color: "#ffffff", at: [0, 1.25, 1.05] }, Math.PI).box(1.3, 1.3, 0.1, { color: "#33589f", at: [0, 0.65, 0.95] }, 0.04);
  site.solid(2.9);
  site.play("Ice castle", { hit: [0, 2.6, 0.6], reach: 3, stand: [0, 0, 5.8] }, () => { playSound("gate"); return site.poke(null, [0, 5, 1], ["#ffffff", ICE, "#a9d2ff", LEMON], undefined, 5); });
  site.settle(); kit = site.still;
  yield;

  /* 6. Tubing carousel */
  site.stop(6, 17.4);
  kit.rod(2.9, 2.9, 0.12, { color: ICE, top: ICE_TOP, at: [0, 0.07, 0] }, 36).rod(0.2, 0.16, 1.7, { color: RED, at: [0, 0.85, 0] }, 12);
  const tubes = new Kit();
  tubes.ball({ color: LEMON, at: [0, 1.7, 0], size: 0.28 }, 12);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; tubes.bar([0, 1.6, 0], [Math.sin(a) * 2.2, 0.5, Math.cos(a) * 2.2], 0.05, { color: "#ffffff" }).ring(0.5, 0.24, { color: [RED, BLUE, LEMON, GREEN][i], top: "#ffffff", at: [Math.sin(a) * 2.2, 0.36, Math.cos(a) * 2.2], turn: [Math.PI / 2, 0, 0] }); }
  const tubing = site.piece(tubes);
  site.solid(2.8);
  site.play("Spinning tubes", { hit: [0, 1, 1], reach: 2.7, stand: [0, 0, 4] }, () => site.ride(tubing, [0, 0.44, 2.2], Math.PI / 2, 8));

  /* 7. Penguin parade */
  site.stop(7, 19.6);
  drift(kit, [0, 0, -0.3], 3.2, 0.3);
  const birds = [-2, -0.7, 0.7, 2].map((x, i) => {
    const p = new Kit();
    p.ball({ color: INK, top: "#46507e", at: [0, 0.62, 0], size: [0.42, 0.62, 0.38] }, 18).ball({ color: "#ffffff", at: [0, 0.55, 0.12], size: [0.31, 0.5, 0.3] }, 16).ball({ color: INK, top: "#46507e", at: [0, 1.22, 0], size: 0.34 }, 16);
    for (const s of [-1, 1]) p.ball({ color: "#ffffff", at: [s * 0.13, 1.24, 0.22], size: [0.13, 0.15, 0.13] }, 10).ball({ color: "#17164a", at: [s * 0.12, 1.27, 0.33], size: 0.05 }, 8).ball({ color: INK, at: [s * 0.44, 0.66, 0], size: [0.09, 0.36, 0.18], turn: [0, 0, s * 0.3] }, 10).ball({ color: CARROT, at: [s * 0.18, 0.05, 0.18], size: [0.16, 0.06, 0.24] }, 10);
    p.cone(0.1, 0.24, { color: CARROT, at: [0, 1.15, 0.4], turn: [Math.PI / 2, 0, 0] }, 10).ring(0.29, 0.08, { color: [RED, LEMON, GREEN, BLUE][i], at: [0, 0.98, 0], turn: [Math.PI / 2, 0, 0] });
    return site.piece(p, [x, 0.2, 0.2]);
  });
  let party = 0;
  site.solid(0.6, [-2, 0, 0]); site.solid(0.6, [-0.7, 0, 0]); site.solid(0.6, [0.7, 0, 0]); site.solid(0.6, [2, 0, 0]);
  site.play("Penguin parade", { hit: [0, 0.9, 0], reach: 2.7, stand: [0, 0, 2.4] }, () => { party = 5; playSound("boing"); return site.bounce([0, 0, 2.4], 4, 0.9); });

  /* 8. Ice crystals */
  site.stop(8, 18.8);
  for (let i = 0; i < 11; i++) { const a = i * 2.4; const r = 0.4 + (i % 4) * 0.55; const h = 3.4 - r * 1.3; kit.add(new ConeGeometry(0.42, h, 6), { color: i % 3 ? ICE : "#b6a8ff", top: "#ffffff", at: [Math.sin(a) * r, h / 2 - 0.1, Math.cos(a) * r], turn: [Math.cos(a) * r * 0.2, a, -Math.sin(a) * r * 0.2] }); }
  drift(kit, [0, 0, 0], 2.7, 0.3);
  site.solid(1.7);
  site.play("Singing crystals", { hit: [0, 1.6, 0], reach: 2.1, stand: [0, 0, 3] }, () => { playSound("star", 0.9); return site.poke(null, [0, 2.8, 0], ["#ffffff", ICE, "#b6a8ff"], undefined, 4, true); });
  site.settle(); kit = site.still;
  yield;

  /* 9. Snow fort with flags */
  site.stop(9, 18.6);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { if (row === 2 && i % 2) continue; const a = -1.35 + (i + (row % 2) * 0.5) * 0.31; block(kit, [Math.sin(a) * 2.5, 0.28 + row * 0.5, Math.cos(a) * 2.5 - 1.5], [0.76, 0.48, 0.55], [0, a, 0], i + row); }
  for (let i = 0; i < 10; i++) kit.ball({ color: SNOW, top: SNOW_TOP, at: [-0.5 + (i % 4) * 0.34, 0.18 + (i > 5 ? 0.28 : 0), -0.8 + Math.floor((i % 6) / 3) * 0.36], size: 0.2 }, 9);
  for (const x of [-2.1, 2.1]) kit.bar([x, 0, -0.8], [x, 2.7, -0.8], 0.05, { color: WOOD }).box(0.85, 0.5, 0.04, { color: x < 0 ? RED : BLUE, at: [x + 0.44, 2.4, -0.8], sway: 0.05 }, 0.02, 1);
  site.solid(0.8, [-1.6, 0, 0.5]); site.solid(0.8, [1.6, 0, 0.5]); site.solid(0.8, [0, 0, 1]);
  site.play("Snow fort", { hit: [0, 1, 0.4], reach: 2.6, stand: [0, 0, 2.8] }, () => { playSound("pop"); return site.poke(null, [0, 1.4, 0.4], FLAKES, undefined, 7); });

  /* 10. Skating bear pond */
  site.stop(10, 17.8);
  kit.rod(2.8, 2.8, 0.1, { color: ICE, top: "#e8f9ff", at: [0, 0.05, 0] }, 40);
  for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; kit.ball({ color: SNOW, top: SNOW_TOP, at: [Math.sin(a) * 2.9, 0.1, Math.cos(a) * 2.9], size: [0.5, 0.26, 0.5] }, 9); }
  const bearKit = new Kit();
  bearKit.ball({ color: "#e8eef9", top: "#ffffff", at: [0, 0.85, 0], size: [0.58, 0.66, 0.52] }, 18).ball({ color: "#eef3fc", top: "#ffffff", at: [0, 1.65, 0.05], size: 0.44 }, 18).ball({ color: "#ffffff", at: [0, 1.55, 0.42], size: [0.2, 0.15, 0.16] }, 12).ball({ color: INK, at: [0, 1.61, 0.56], size: [0.08, 0.06, 0.05] }, 8);
  for (const s of [-1, 1]) bearKit.ball({ color: INK, at: [s * 0.16, 1.75, 0.42], size: 0.05 }, 8).ball({ color: "#e8eef9", top: "#ffffff", at: [s * 0.32, 2.02, 0], size: 0.14 }, 10).ball({ color: "#e8eef9", at: [s * 0.62, 1.1, 0.1], size: [0.17, 0.4, 0.19], turn: [0, 0, s * 1.1] }, 10).ball({ color: "#e8eef9", at: [s * 0.24, 0.32, 0], size: [0.21, 0.33, 0.24] }, 10).box(0.1, 0.06, 0.55, { color: STONE, at: [s * 0.24, 0.05, 0.03] }, 0.02, 1);
  bearKit.ring(0.4, 0.1, { color: RED, at: [0, 1.3, 0], turn: [Math.PI / 2, 0, 0] });
  const bear = site.piece(bearKit, [0, 0.1, 0]);
  const skate = site.piece(new Kit().box(0.01, 0.01, 0.01, { color: ICE }), [0, 0.1, 0]);
  site.play("Skate with the bear", { hit: [0, 1, 0], reach: 2.7, stand: [0, 0, 3.6] }, () => site.ride(skate, [0, 0, 0], Math.PI / 2, 8, undefined, "walk"));

  /* 11. Northern bell arch */
  site.stop(11, 18.6);
  for (let i = 0; i < 15; i++) { const a = (i / 14) * Math.PI; block(kit, [Math.cos(a) * 1.9, Math.sin(a) * 2.6 + 0.2, 0], [0.58, 0.62, 0.8], [0, 0, a - Math.PI / 2], i); }
  icicles(kit, [-1.2, 2.45, 0.3], [1.2, 2.45, 0.3], 9);
  const bellKit = new Kit().rod(0.5, 0.24, 0.68, { color: LEMON, top: "#fff0a8", at: [0, -0.55, 0] }, 22).ball({ color: INK, at: [0, -0.95, 0], size: 0.12 }, 8).ball({ color: LEMON, at: [0, -0.16, 0], size: 0.16 }, 8);
  for (const s of [-1, 1]) bellKit.ball({ color: RED, at: [s * 0.24, -0.05, 0.05], size: [0.24, 0.15, 0.08], turn: [0, 0, s * 0.4] }, 10);
  const bell = site.piece(bellKit, [0, 2.4, 0]);
  site.solid(0.6, [-1.9, 0, 0]); site.solid(0.6, [1.9, 0, 0]);
  let ringing = 0;
  site.play("Winter bell", { hit: [0, 1.8, 0], reach: 2, stand: [0, 0, 2.6] }, () => { ringing = 4; playSound("bell"); return site.poke(null, [0, 1.8, 0.2], [LEMON, "#ffffff"], undefined, 4); });
  site.settle(); kit = site.still;
  yield;

  lamps(site, { post: [INK, "#5a6690"], glow: LEMON, flags: [RED, LEMON, GREEN, BLUE] });
  yield;
  belt(site, 11, 48, (k, place) => { k.base = place; fir(k, random, "#6f9888", "#ffffff"); });
  site.settle(); kit = site.still;
  yield;
  scatter(site, 26, "stone", [ICE, "#ffffff"]);
  kit.base = new Matrix4();
  for (let i = 0; i < 26; i++) { const a = random() * TAU; const r = i % 2 ? 22 : 14.4; drift(kit, [Math.sin(a) * r, 0, Math.cos(a) * r], 0.6 + random() * 0.5, 0.26); }
  // Great snowy mountains behind everything.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.2;
    const wide = 17 + random() * 10;
    const tall = wide * (0.95 + random() * 0.35);
    for (const g of peak(wide, tall, i)) kit.add(g.geometry, { color: g.color, of: g.of, at: [Math.sin(a) * 116, 2, Math.cos(a) * 116], turn: [0, i * 1.7, 0] });
  }
  site.settle();
  yield;
  site.here = new Matrix4();
  const floes = Array.from({ length: 5 }, (_, i) => site.piece(new Kit().rod(1.1 - (i % 3) * 0.2, 1, 0.3, { color: ICE, top: "#ffffff", at: [0, 0, 0] }, 7)));

  site.treasure(0, () => {
    const k = site.still;
    k.box(1.5, 0.3, 1.9, { color: WOOD, top: WOOD_LIGHT, at: [0, 0.55, 0] }, 0.06);
    for (const x of [-0.85, 0.85]) for (const z of [-0.6, 0.6]) k.ring(0.4, 0.09, { color: RED, at: [x, 0.42, z], turn: [0, Math.PI / 2, 0] }).ball({ color: LEMON, at: [x, 0.42, z], size: 0.13 }, 8);
    const gun = site.piece(new Kit().rod(0.55, 0.42, 1.9, { color: BLUE, top: "#7fb0ff", at: [0, 0.55, 0] }, 22).ring(0.44, 0.1, { color: LEMON, at: [0, 1.5, 0], turn: [Math.PI / 2, 0, 0] }).ring(0.55, 0.08, { color: LEMON, at: [0, 0.1, 0], turn: [Math.PI / 2, 0, 0] }).ball({ color: BLUE, at: [0, -0.35, 0], size: 0.56 }, 18), [0, 1.1, 0]);
    gun.rotation.x = 0.6;
    site.solid(1.3);
    site.play("Snowball cannon", { hit: [0, 1.2, 0], reach: 1.9, stand: [1.8, 0, 1] }, () => {
      let shot = 0; const from = site.world([0, 2.4, 1]);
      const cheer = site.poke(null, [0, 2.4, 1], FLAKES, undefined, 8);
      return { seconds: 3.4, back: 1.2, frame: (t, dt, hero) => { if (t > shot / 5) { shot++; playSound("pop", 0.8 + shot * 0.07); sparks.burst(from, FLAKES, 14, 10, 0.26); } gun.position.z = -Math.max(0, 0.4 - ((t * 5) % 1)) * 0.7; cheer.frame(t, dt, hero); } };
    });
  });
  site.treasure(1, () => {
    const k = site.still;
    const path = (t: number): Triple => { const a = t * TAU * 1.6; return [Math.cos(a) * 1.7, 4.4 * (1 - t) + 0.35, Math.sin(a) * 1.7]; };
    k.rod(0.34, 0.3, 5.1, { color: "#ffffff", top: ICE_TOP, at: [0, 2.55, 0] }, 16).rod(2.1, 2.1, 0.16, { color: ICE_TOP, at: [0, 4.6, 0], size: [0.5, 1, 0.5] }, 20).cone(1.5, 1.4, { color: BLUE, top: "#a9d2ff", at: [0, 6.1, 0] }, 14);
    for (let i = 0; i < 46; i++) { const t = i / 45; const p = path(t); const a = t * TAU * 1.6; k.box(0.95, 0.12, 0.42, { color: i % 2 ? ICE : "#b9e6fb", top: ICE_TOP, at: p, turn: [0, -a, 0] }, 0.04, 1).ball({ color: "#ffffff", at: [p[0] * 1.3, p[1] + 0.2, p[2] * 1.3], size: 0.2 }, 7); }
    for (let i = 0; i < 6; i++) k.bar([Math.cos(i) * 0.3, 0, Math.sin(i) * 0.3], [Math.cos(i) * 1, 4.6, Math.sin(i) * 1], 0.05, { color: "#ffffff" });
    site.solid(2.3);
    const line: Triple[] = [[2.6, 0, 1.6], [1, 2.4, 0.9], [0.4, 4.8, 0.2]];
    for (let i = 0; i <= 14; i++) { const p = path(i / 14); line.push([p[0], p[1] + 0.12, p[2]]); }
    line.push([0, 0, 3]);
    site.play("Ice slide", { hit: [0, 2.6, 0], reach: 2.6, stand: [0, 0, 3] }, () => { playSound("whoosh"); return site.along(line, 7, 0, 1.25); });
  });
  site.treasure(2, () => {
    const s = new Kit();
    for (const x of [-0.55, 0.55]) { s.bar([x, 0.08, -1.3], [x, 0.08, 1.2], 0.06, { color: LEMON }).ring(0.35, 0.06, { color: LEMON, at: [x, 0.43, 1.2], turn: [0, -Math.PI / 2, -Math.PI / 2] }, Math.PI); for (const z of [-0.7, 0.6]) s.bar([x, 0.08, z], [x * 0.9, 0.55, z], 0.045, { color: LEMON }); }
    s.box(1.3, 0.55, 2, { color: RED, top: "#ff7d78", at: [0, 0.75, -0.1] }, 0.2).box(1.3, 0.75, 0.3, { color: RED, top: "#ff7d78", at: [0, 1.3, -1], turn: [-0.2, 0, 0] }, 0.12).box(1.1, 0.16, 0.7, { color: "#fff3df", at: [0, 1.06, -0.5] }, 0.07).box(1.4, 0.1, 0.12, { color: LEMON, at: [0, 1.03, 0.88] }, 0.03);
    // Two reindeer in front.
    for (const x of [-0.45, 0.45]) {
      s.ball({ color: WOOD, top: WOOD_LIGHT, at: [x, 0.95, 2.7], size: [0.28, 0.3, 0.55] }, 14).ball({ color: WOOD, top: WOOD_LIGHT, at: [x, 1.5, 3.25], size: [0.2, 0.24, 0.28] }, 12).ball({ color: RED, at: [x, 1.45, 3.55], size: 0.08 }, 8).bar([x, 1.05, 3], [x, 1.4, 3.2], 0.13, { color: WOOD });
      for (const e of [-1, 1]) { s.bar([x + e * 0.08, 1.68, 3.2], [x + e * 0.3, 2.15, 3.1], 0.03, { color: "#e8cfa8" }).bar([x + e * 0.2, 1.93, 3.15], [x + e * 0.36, 1.95, 3.25], 0.025, { color: "#e8cfa8" }); for (const z of [2.35, 3.0]) s.bar([x + e * 0.14, 0.85, z], [x + e * 0.14, 0.05, z + e * 0.1], 0.05, { color: WOOD }); }
      s.bar([x, 1, 2.2], [x * 0.7, 0.9, 0.9], 0.025, { color: LEMON });
    }
    const sleigh = site.piece(s, [0, 0, -1]);
    site.solid(1.2);
    site.play("Sleigh ride", { hit: [0, 1, 0], reach: 2.3, stand: [1.9, 0, 0.6] }, () => { playSound("bell", 1.2); return site.fly(sleigh, [0, 1.1, -0.45], 10, 21, 16, -0.12); });
  });

  let turning = 0;
  site.tick((t, dt, glee) => {
    party = Math.max(0, party - dt); ringing = Math.max(0, ringing - dt);
    turning += dt * (0.45 + glee * 1.8); tubing.rotation.y = turning;
    birds.forEach((b, i) => { const hop = Math.abs(Math.sin(t * 5 + i * 0.8)) * Math.min(1, party + glee); b.position.y = hop * 0.55; b.rotation.z = Math.sin(t * 2.2 + i) * 0.09; b.rotation.y = Math.sin(t * 0.5 + i) * 0.5; });
    const a = t * 0.7; bear.position.set(Math.sin(a) * 1.5, 0, Math.cos(a) * 1.5); bear.rotation.set(0, a + Math.PI / 2, -0.12);
    skate.position.set(Math.sin(a + Math.PI) * 1.7, 0, Math.cos(a + Math.PI) * 1.7); skate.rotation.y = a + Math.PI;
    bell.rotation.z = Math.sin(t * 6) * (0.5 * Math.min(1, ringing) + 0.25 * glee) + Math.sin(t) * 0.04;
    smoke.run((i, count) => { const s = (t * 0.11 + i / count) % 1; return { at: [1.1 + Math.sin(s * 4 + i) * 0.25 + s * 1.3, 4.8 + s * 4.6, -0.4], size: 0.6 + s * 2, solid: Math.min(1, s * 8) * (1 - s) ** 1.3 }; });
    floes.forEach((f, i) => { const w = -t * 0.02 + i * 1.26; const r = 4 + (i % 3) * 2; f.position.set(Math.sin(w) * r, -0.4 + Math.sin(t + i) * 0.03, Math.cos(w) * r); f.rotation.y = w * 2; });
  });
}
