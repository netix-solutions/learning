import { BoxGeometry, ConeGeometry, CylinderGeometry, DodecahedronGeometry, Euler, Group, type InstancedMesh, Matrix4, Mesh, type Object3D, PlaneGeometry, Quaternion, Vector3 } from "three";
import { playSound } from "@/lib/sound";
import { belt, scatter, tree } from "../build";
import { Kit, TAU, type Triple } from "../kit";
import { height, spot, type Look } from "../land";
import { sparks, type Act, type Site } from "../site";
import { made } from "../surface";
import { tunnel } from "../tunnel";
import { shades, Steam } from "../vapor";

const CREAM = "#efe3c8";
const RED = "#b02a22";
const RED_TOP = "#c94434";
const BLUE = "#1f4a94";
const GREEN = "#1f5e3c";
const LEMON = "#e3aa2c";
const BRASS = "#d9a441";
const BRASS_TOP = "#f0cc7a";
const IRON = "#2b2f3f";
const STEEL = "#8f959c";
const STEEL_TOP = "#c9ced4";
const BRICK = "#a2553c";
const BRICK_TOP = "#b5674b";
const SLATE = "#4c535e";
const SLATE_TOP = "#626b78";
const WOOD = "#6e4c30";
const WOOD_LIGHT = "#b08a5a";
const STONE = "#96948c";
const STONE_TOP = "#b9b6ab";
const GLASS = "#5f8496";
const GLOW = "#fff0a8";

made("brick", BRICK, BRICK_TOP);
made("wood", WOOD, WOOD_LIGHT, "#a5713f", "#e6bd88", "#9c6a3e");
made("stone", STONE, STONE_TOP, "#b9bbc8");
made("slate", SLATE, SLATE_TOP);
made("iron", IRON, STEEL, STEEL_TOP, "#5a6480", "#3a3f55");
made("brass", BRASS, BRASS_TOP);
made("enamel", RED, RED_TOP, BLUE, GREEN, LEMON, CREAM, "#8c2f3b", "#1d3b33", "#8a2d2a");
made("gloss", "#f4f7ff", "#163f8f", "#101420");
made("glass", GLASS, "#243056");
made("coal", "#23222e");

/** The two lines: the main line right beside the path, and a branch line around the lake. */
const MAIN = 20.7;
const BRANCH = 13;
/**
 * The bullet train runs high above the grass, behind the camera of a practice round. Its line
 * swings out behind the treasures and in again before the big places.
 */
const BULLET = 42.2;
const swerve = (angle: number) => 2.6 * Math.cos(angle * 4);

export const look: Look = {
  grass: "#6a9a3a", light: "#92ae48", far: "#5f8a48", path: "#a48a66", edge: "#8a7350", shore: "#8d8060",
  sky: ["#dfe9ee", "#94bfe0", "#3a74b8"], fog: "#c9d9e2", shade: ["#cfe0f2", "#6d6a4a"], sun: "#ffe2b4",
  water: ["#12353c", "#3d6a62", "#e8efe8"], blades: ["#557f2e", "#a4c456"], air: null, cloud: ["#a9b9cb", "#fffaf2"],
};

/* ---- Rolling stock. Everything is built with its nose toward +x. ---- */
type Stock = { body: Kit; wheels: { x: number; r: number }[]; long: number };

/** A lump of coal, broken along flat faces. */
function lump(kit: Kit, i: number, at: Triple, size: number) { return kit.add(new DodecahedronGeometry(1, 0), { color: "#23222e", at, turn: [i * 1.3, i * 2.1, i * 0.7], size: [size * 1.15, size * 0.85, size] }); }
/** Wheels of this size or bigger are the ones that drive an engine. */
const DRIVING = 0.45;
/** Where a wheel's middle is when it stands on the rail. */
const axle = (r: number) => r + 0.035;
const CRANK = 0.3 / 0.52;
/**
 * A pair of steel wheels on an axle, one meter in radius: a bright tire that rolls on the rail and
 * a wider flange that keeps it there. Driving wheels have spokes, a counterweight and a crank pin.
 */
function wheel(driving: boolean, color: string) {
  const kit = new Kit();
  const lying: Triple = [Math.PI / 2, 0, 0];
  kit.rod(0.14, 0.14, 1.2, { color: STEEL, turn: lying }, 8);
  for (const s of [-1, 1]) {
    kit.add(new CylinderGeometry(1.1, 1.1, 0.035, 22, 1, driving), { color: STEEL, top: STEEL, at: [0, 0, s * 0.535], turn: lying });
    if (!driving) {
      kit.add(new CylinderGeometry(1, 1, 0.12, 22), { color: STEEL, top: STEEL, at: [0, 0, s * 0.61], turn: lying });
      kit.rod(0.84, 0.84, 0.02, { color, top: color, at: [0, 0, s * 0.669], turn: lying }, 18).rod(0.3, 0.3, 0.05, { color: STEEL, top: STEEL, at: [0, 0, s * 0.69], turn: lying }, 12);
      // The holes that show it turning.
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; kit.rod(0.11, 0.11, 0.01, { color: "#14151d", top: "#14151d", at: [Math.cos(a) * 0.57, Math.sin(a) * 0.57, s * 0.68], turn: lying }, 8); }
      continue;
    }
    kit.ring(0.93, 0.075, { color: STEEL_TOP, at: [0, 0, s * 0.61], size: [1, 1, 0.85] }, TAU, 32, 6).ring(0.84, 0.05, { color, at: [0, 0, s * 0.63], size: [1, 1, 0.9] }, TAU, 28, 5);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.bar([0, 0, s * 0.62], [Math.cos(a) * 0.86, Math.sin(a) * 0.86, s * 0.62], 0.035, { color }); }
    kit.rod(0.2, 0.2, 0.13, { color, at: [0, 0, s * 0.63], turn: lying }, 14).rod(0.1, 0.1, 0.16, { color: STEEL_TOP, at: [0, 0, s * 0.63], turn: lying }, 10);
    // The pins of the two sides sit half a turn apart, each with its weight across from it.
    kit.rod(0.1, 0.1, 0.32, { color: STEEL_TOP, at: [-s * CRANK, 0, s * 0.74], turn: lying }, 10);
    kit.add(new CylinderGeometry(0.84, 0.84, 0.09, 10, 1, false, (s * Math.PI) / 2 - 0.55, 1.1), { color, at: [0, 0, s * 0.63], turn: lying });
  }
  return kit;
}
/** The iron frame that holds the wheels under a car, with an axle box and a spring at every wheel. */
function truck(kit: Kit, axles: number[], r: number) {
  const y = axle(r);
  const [from, to] = [Math.min(...axles), Math.max(...axles)];
  for (const s of [-1, 1]) {
    const z = s * 0.77;
    if (to > from) kit.box(to - from + 0.3, 0.09, 0.06, { color: IRON, at: [(from + to) / 2, y + 0.13, z] }, 0.02, 1);
    for (const x of axles) {
      kit.box(0.17, 0.17, 0.1, { color: IRON, at: [x, y, z] }, 0.03, 1).rod(0.05, 0.05, 0.03, { color: STEEL, at: [x, y, z + s * 0.055], turn: [Math.PI / 2, 0, 0] }, 8);
      for (const side of [-1, 1]) kit.bar([x + side * 0.08, y, z], [x + side * 0.2, 0.74, z * 0.9], 0.025, { color: IRON });
      for (let i = 0; i < 3; i++) kit.box(0.46 - i * 0.12, 0.028, 0.07, { color: STEEL, at: [x, y + 0.24 - i * 0.03, z] }, 0.008, 1);
    }
  }
}
/** A steam engine with a brass dome, a cow catcher, pipes, a lamp and a cab you can sit in. */
export function steam(paintwork: string, bright: string, trim = RED): Stock {
  const k = new Kit();
  k.box(4.5, 0.16, 1.15, { color: IRON, at: [0, 0.82, 0] }, 0.04).box(4.6, 0.1, 1.42, { color: trim, at: [0, 0.94, 0] }, 0.03);
  // Boiler with brass bands.
  k.rod(0.62, 0.62, 2.7, { color: paintwork, top: bright, at: [0.75, 1.64, 0], turn: [0, 0, Math.PI / 2] }, 26);
  for (const x of [-0.35, 0.3, 0.95, 1.6]) k.ring(0.63, 0.035, { color: BRASS, top: BRASS_TOP, at: [x, 1.64, 0], turn: [0, Math.PI / 2, 0] });
  k.rod(0.66, 0.66, 0.34, { color: IRON, at: [2.2, 1.64, 0], turn: [0, 0, Math.PI / 2] }, 26).ball({ color: IRON, top: "#4a5068", at: [2.36, 1.64, 0], size: [0.14, 0.58, 0.58] }, 20);
  k.ring(0.3, 0.04, { color: BRASS, at: [2.5, 1.64, 0], turn: [0, Math.PI / 2, 0] }).ball({ color: BRASS, at: [2.52, 1.64, 0], size: 0.07 }, 8);
  // Chimney, domes, whistle and bell.
  k.rod(0.19, 0.17, 0.62, { color: IRON, at: [1.85, 2.5, 0] }, 16).rod(0.19, 0.34, 0.34, { color: IRON, top: "#4a5068", at: [1.85, 2.92, 0] }, 18).ring(0.32, 0.04, { color: BRASS, at: [1.85, 3.09, 0], turn: [Math.PI / 2, 0, 0] });
  k.rod(0.28, 0.24, 0.34, { color: BRASS, top: BRASS_TOP, at: [0.95, 2.36, 0] }, 18).ball({ color: BRASS, top: BRASS_TOP, at: [0.95, 2.53, 0], size: [0.24, 0.2, 0.24] }, 14);
  k.rod(0.24, 0.2, 0.26, { color: trim, at: [0.15, 2.32, 0] }, 16).ball({ color: trim, top: RED_TOP, at: [0.15, 2.45, 0], size: [0.2, 0.15, 0.2] }, 12);
  k.rod(0.04, 0.04, 0.34, { color: BRASS, at: [-0.28, 2.42, 0.2] }, 8).ball({ color: BRASS, at: [-0.28, 2.6, 0.2], size: 0.07 }, 8);
  k.bar([1.35, 2.2, -0.14], [1.35, 2.62, -0.14], 0.025, { color: BRASS }).bar([1.35, 2.2, 0.14], [1.35, 2.62, 0.14], 0.025, { color: BRASS }).cone(0.15, 0.22, { color: BRASS, top: BRASS_TOP, at: [1.35, 2.5, 0] }, 14);
  // Hand rails and pipes.
  for (const z of [-0.7, 0.7]) { k.bar([-0.5, 1.95, z], [2.1, 1.95, z], 0.028, { color: BRASS }); for (const x of [-0.3, 0.7, 1.8]) k.ball({ color: BRASS, at: [x, 1.95, z * 0.96], size: 0.05 }, 6); k.bar([-0.4, 1.3, z * 0.98], [1.9, 1.3, z * 0.98], 0.04, { color: STEEL }); k.rod(0.24, 0.24, 0.72, { color: trim, top: RED_TOP, at: [1.75, 0.72, z * 1.12], turn: [0, 0, Math.PI / 2] }, 16).rod(0.07, 0.07, 0.8, { color: STEEL_TOP, at: [1.15, 0.72, z * 1.12], turn: [0, 0, Math.PI / 2] }, 8); }
  // Front: lamp, buffer beam and catcher.
  k.box(0.34, 0.36, 0.34, { color: IRON, at: [2.34, 2.42, 0] }, 0.06).ball({ color: GLOW, top: "#fffbe0", at: [2.54, 2.42, 0], size: [0.08, 0.15, 0.15] }, 12).box(0.14, 0.34, 1.5, { color: trim, at: [2.36, 0.86, 0] }, 0.04);
  for (let i = -3; i <= 3; i++) k.bar([2.42, 0.86, i * 0.2], [2.98 - Math.abs(i) * 0.12, 0.2, i * 0.15], 0.04, { color: trim, top: RED_TOP });
  for (const z of [-0.55, 0.55]) k.rod(0.13, 0.13, 0.12, { color: STEEL, at: [2.5, 1.06, z], turn: [0, 0, Math.PI / 2] }, 12);
  // Cab, open at the back, with a curved roof and round windows.
  k.box(0.1, 1.25, 1.36, { color: paintwork, top: bright, at: [-0.66, 1.62, 0] }, 0.03);
  for (const z of [-0.66, 0.66]) { k.box(1.35, 0.72, 0.09, { color: paintwork, top: bright, at: [-1.36, 1.34, z] }, 0.03); k.bar([-0.72, 1.7, z], [-0.72, 2.62, z], 0.05, { color: BRASS }).bar([-2, 1.7, z], [-2, 2.62, z], 0.05, { color: BRASS }); k.box(0.62, 0.3, 0.03, { color: LEMON, at: [-1.36, 1.36, z * 1.07] }, 0.02); }
  for (const z of [-0.36, 0.36]) k.ball({ color: GLASS, at: [-0.6, 2, z], size: [0.05, 0.18, 0.18] }, 12);
  for (let i = 0; i < 7; i++) { const a = -0.75 + i * 0.25; k.box(1.75, 0.07, 0.27, { color: trim, top: RED_TOP, at: [-1.32, 2.56 + Math.cos(a) * 0.36 - 0.12, Math.sin(a) * 1.08], turn: [a * 0.62, 0, 0] }, 0.03); }
  k.box(1.3, 0.1, 1.2, { color: WOOD, at: [-1.36, 1, 0] }, 0.02);
  // Arches over the tops of the driving wheels, and the iron that guides the rods.
  for (const s of [-1, 1]) {
    for (const x of [-0.55, 0.55]) for (let i = -2; i <= 2; i++) k.box(0.23, 0.035, 0.24, { color: paintwork, top: bright, at: [x + Math.sin(i * 0.36) * 0.64, axle(0.52) + Math.cos(i * 0.36) * 0.64, s * 0.62], turn: [0, 0, -i * 0.36] }, 0.01, 1);
    k.box(0.85, 0.04, 0.08, { color: STEEL, at: [0.95, 0.83, s * 0.87] }, 0.01, 1);
  }
  return { body: k, wheels: [{ x: -1.45, r: 0.36 }, { x: -0.55, r: 0.52 }, { x: 0.55, r: 0.52 }, { x: 1.75, r: 0.3 }], long: 5.4 };
}
function coal(paintwork: string, bright: string): Stock {
  const k = new Kit();
  k.box(2.4, 0.14, 1.2, { color: IRON, at: [0, 0.78, 0] }, 0.03).box(2.3, 0.85, 1.35, { color: paintwork, top: bright, at: [0, 1.26, 0] }, 0.08).box(2.4, 0.08, 1.45, { color: BRASS, at: [0, 1.66, 0] }, 0.03);
  for (let i = 0; i < 16; i++) lump(k, i, [-0.85 + (i % 6) * 0.34, 1.75 + (i % 3) * 0.1, -0.42 + (i % 4) * 0.28], 0.2);
  for (const z of [-0.69, 0.69]) k.ball({ color: LEMON, at: [0, 1.25, z], size: [0.26, 0.26, 0.03] }, 14);
  truck(k, [-0.7, 0.7], 0.34);
  return { body: k, wheels: [{ x: -0.7, r: 0.34 }, { x: 0.7, r: 0.34 }], long: 2.9 };
}
function carriage(paintwork: string, bright: string, open = false): Stock {
  const k = new Kit();
  k.box(4, 0.14, 1.2, { color: IRON, at: [0, 0.76, 0] }, 0.03).box(4, 0.8, 1.4, { color: paintwork, top: bright, at: [0, 1.2, 0] }, 0.08).box(4.06, 0.09, 1.46, { color: CREAM, at: [0, 1.5, 0] }, 0.03);
  if (open) {
    for (const x of [-1.3, 0, 1.3]) k.box(0.7, 0.12, 1.15, { color: WOOD_LIGHT, at: [x, 1.66, 0] }, 0.04).box(0.1, 0.6, 1.15, { color: WOOD_LIGHT, at: [x - 0.35, 1.9, 0] }, 0.04);
  } else {
    k.box(3.9, 0.85, 1.34, { color: CREAM, at: [0, 1.92, 0] }, 0.08);
    for (const z of [-0.68, 0.68]) for (let i = 0; i < 5; i++) k.box(0.52, 0.52, 0.04, { color: GLASS, top: "#e4f7ff", at: [-1.5 + i * 0.75, 1.95, z] }, 0.04).box(0.6, 0.06, 0.07, { color: BRASS, at: [-1.5 + i * 0.75, 1.67, z] }, 0.02);
    for (let i = 0; i < 7; i++) { const a = -0.75 + i * 0.25; k.box(4.3, 0.08, 0.28, { color: paintwork, top: bright, at: [0, 2.3 + Math.cos(a) * 0.36 - 0.14, Math.sin(a) * 1.1], turn: [a * 0.62, 0, 0] }, 0.03); }
    for (const x of [-1.2, 0, 1.2]) k.rod(0.12, 0.12, 0.2, { color: BRASS, at: [x, 2.62, 0] }, 10);
  }
  for (const x of [-2.05, 2.05]) k.box(0.16, 0.08, 1, { color: IRON, at: [x, 0.9, 0] }, 0.02);
  truck(k, [-1.4, -0.9], 0.32);
  truck(k, [0.9, 1.4], 0.32);
  return { body: k, wheels: [{ x: -1.4, r: 0.32 }, { x: -0.9, r: 0.32 }, { x: 0.9, r: 0.32 }, { x: 1.4, r: 0.32 }], long: 4.5 };
}
function freight(kind: "logs" | "tank" | "fruit" | "toys"): Stock {
  const k = new Kit();
  k.box(3, 0.16, 1.2, { color: IRON, at: [0, 0.78, 0] }, 0.03);
  if (kind === "logs") {
    k.box(3, 0.1, 1.3, { color: WOOD, at: [0, 0.9, 0] }, 0.03);
    [[-0.42, 1.12], [0, 1.12], [0.42, 1.12], [-0.21, 1.46], [0.21, 1.46], [0, 1.8]].forEach(([z, y]) => { k.rod(0.2, 0.2, 2.7, { color: "#9c6a3e", top: "#b98353", at: [0, y, z], turn: [0, 0, Math.PI / 2] }, 12); for (const x of [-1.36, 1.36]) k.ball({ color: "#f0cd97", at: [x, y, z], size: [0.03, 0.17, 0.17] }, 10); });
    for (const x of [-1, 1]) for (const z of [-0.64, 0.64]) k.bar([x, 0.9, z], [x, 1.7, z], 0.05, { color: STEEL });
  } else if (kind === "tank") {
    k.rod(0.6, 0.6, 2.6, { color: LEMON, top: "#fff0a0", at: [0, 1.52, 0], turn: [0, 0, Math.PI / 2] }, 24);
    for (const x of [-1.3, 1.3]) k.ball({ color: LEMON, at: [x, 1.52, 0], size: [0.16, 0.6, 0.6] }, 18);
    for (const x of [-0.8, 0.8]) k.ring(0.61, 0.04, { color: IRON, at: [x, 1.52, 0], turn: [0, Math.PI / 2, 0] });
    k.rod(0.2, 0.2, 0.26, { color: BRASS, at: [0, 2.2, 0] }, 14).ball({ color: RED, at: [0, 1.52, 0.6], size: [0.28, 0.28, 0.04] }, 14);
  } else {
    k.box(3, 0.72, 1.4, { color: kind === "fruit" ? GREEN : BLUE, top: kind === "fruit" ? "#5cc98a" : "#6fa1ff", at: [0, 1.22, 0] }, 0.05);
    for (let i = 0; i < 6; i++) for (const z of [-0.71, 0.71]) k.box(0.07, 0.72, 0.05, { color: CREAM, at: [-1.25 + i * 0.5, 1.22, z] }, 0.02);
    for (let i = 0; i < 18; i++) { const at: Triple = [-1.2 + (i % 6) * 0.48, 1.66 + (i % 2) * 0.12, -0.42 + Math.floor(i / 6) * 0.42]; if (kind === "fruit") k.ball({ color: [RED, "#ff9447", "#8bd450"][i % 3], at, size: 0.23 }, 9); else if (i % 2) k.box(0.36, 0.36, 0.36, { color: [LEMON, "#ff8dbb", "#5fe0c0"][i % 3], at, turn: [0, i, 0] }, 0.05); else k.ball({ color: [RED, "#9a86ff"][i % 4 ? 0 : 1], at, size: 0.24 }, 10); }
  }
  truck(k, [-0.95], 0.32);
  truck(k, [0.95], 0.32);
  return { body: k, wheels: [{ x: -0.95, r: 0.32 }, { x: 0.95, r: 0.32 }], long: 3.4 };
}
function caboose(): Stock {
  const k = new Kit();
  k.box(3, 0.14, 1.2, { color: IRON, at: [0, 0.76, 0] }, 0.03).box(2.2, 1.35, 1.35, { color: RED, top: RED_TOP, at: [0.1, 1.5, 0] }, 0.07).box(2.6, 0.12, 1.6, { color: IRON, at: [0.1, 2.22, 0] }, 0.05).box(0.9, 0.55, 1, { color: RED, top: RED_TOP, at: [0.1, 2.5, 0] }, 0.06).box(1.1, 0.1, 1.2, { color: IRON, at: [0.1, 2.82, 0] }, 0.04);
  for (const z of [-0.69, 0.69]) for (const x of [-0.5, 0.7]) k.box(0.45, 0.45, 0.04, { color: GLASS, at: [x, 1.65, z] }, 0.04);
  for (const z of [-0.6, 0, 0.6]) k.bar([-1.45, 0.85, z], [-1.45, 1.5, z], 0.035, { color: BRASS });
  k.bar([-1.45, 1.5, -0.6], [-1.45, 1.5, 0.6], 0.04, { color: BRASS }).ball({ color: "#ff5a4f", at: [-1.5, 1.7, 0], size: 0.12 }, 10);
  truck(k, [-0.85], 0.32);
  truck(k, [0.95], 0.32);
  return { body: k, wheels: [{ x: -0.85, r: 0.32 }, { x: 0.95, r: 0.32 }], long: 3.4 };
}
/**
 * A point on the smooth shell of a bullet train. `along` runs from 0 where the nose begins to 1 at
 * its tip and is below 0 on the straight part, `up` from -1 at the bottom to 1 on the roof.
 */
function shell(along: number, up: number, lift = 0): Triple {
  const u = Math.min(1, Math.max(0, along));
  const top = 0.5 + 1.46 * Math.pow(1 - Math.pow(u, 1.75), 0.85);
  const low = 0.2 + 0.12 * u;
  const wide = 0.73 * Math.pow(1 - Math.pow(u, 2.8), 0.5);
  const y = Math.min(1, Math.max(-1, up));
  // Rounded at the roof and straight down at the sides, so it covers the wheels. Rounder at the tip.
  const square = y < 0 ? 22 - 19 * u : 4.6 - 2.3 * u;
  return [1.55 + along * 2.05, (top + low) / 2 + ((top - low) / 2 + lift) * y, wide * Math.pow(1 - Math.pow(Math.abs(y), square), 1 / square) + lift];
}
/** A patch of that shell on the side `side` of the train, from one end to the other. */
function skin(kit: Kit, side: number, [from, to]: [number, number], [low, high]: [(u: number) => number, (u: number) => number], steps: [number, number], lift: number, part: { color: string; top?: string }, s: number, at: number) {
  const sheet = new PlaneGeometry(1, 1, ...steps);
  const { position } = sheet.attributes;
  // Mirrored patches would show their inside, so those are laid out the other way around.
  const mirrored = side * s < 0;
  for (let i = 0; i < position.count; i++) {
    // Closer together toward the tip, where the shell bends most.
    const t = 1 - Math.pow(1 - (mirrored ? 0.5 - position.getX(i) : position.getX(i) + 0.5), 1.5);
    const along = from + (to - from) * t;
    const v = low(along) + (high(along) - low(along)) * (position.getY(i) + 0.5);
    // Even steps around the curve, also where the roof is flat.
    const [x, y, z] = shell(along, Math.sin((v * Math.PI) / 2), lift);
    position.setXYZ(i, at + x * s, y, v > 0.999 ? 0 : z * side);
  }
  sheet.computeVertexNormals();
  kit.add(sheet, part);
}
const flat = (n: number) => () => n;
function bullet(part: "nose" | "middle" | "tail"): Stock {
  const k = new Kit();
  const s = part === "tail" ? -1 : 1;
  const mid = part === "middle" ? 0 : -0.3 * s;
  const rear = (-2.5 - 1.55) / 2.05;
  // The middle car is straight, so it stays on the part of the shell before the nose.
  const slide = part === "middle" ? 0.65 : 0;
  const ends: [number, number] = part === "middle" ? [(-2.2 - 1.55 - slide) / 2.05, (2.2 - 1.55 - slide) / 2.05] : [rear, 1];
  const long: [number, number] = [part === "middle" ? 2 : 26, 12];
  for (const side of [-1, 1]) {
    skin(k, side, ends, [flat(-1), flat(1)], long, 0, { color: "#f4f7ff", top: "#ffffff" }, s, slide * s);
    skin(k, side, ends, [flat(-0.12), flat(0.02)], [part === "middle" ? 1 : 26, 1], 0.008, { color: "#163f8f", top: "#163f8f" }, s, slide * s);
    // One dark band of windows, with the frames between them.
    const [a, b] = part === "middle" ? [ends[0] + 0.1, ends[1] - 0.1] : [rear + 0.1, -0.12];
    skin(k, side, [a, b], [flat(0.17), flat(0.4)], [1, 2], 0.008, { color: "#101420", top: "#243056" }, s, slide * s);
    const count = 7;
    for (let i = 1; i < count; i++) { const x = a + ((b - a) * i) / count; skin(k, side, [x - 0.025, x + 0.025], [flat(0.17), flat(0.4)], [1, 2], 0.014, { color: "#f4f7ff" }, s, slide * s); }
    if (part === "middle") continue;
    // The windshield wraps over the top of the nose, with a headlight below it on each side.
    skin(k, side, [0.16, 0.5], [(u) => 0.42 + Math.abs(u - 0.33) * 0.9, flat(1)], [8, 6], 0.01, { color: "#101420", top: "#243056" }, s, 0);
    const [x, y, z] = shell(0.72, 0.1);
    k.ball({ color: GLOW, at: [x * s, y, z * side], size: [0.13, 0.045, 0.05] }, 10);
  }
  // What shows between two cars.
  for (const x of part === "middle" ? [-2.2, 2.2] : [-2.5 * s]) k.box(0.34, 1.5, 1.2, { color: "#1b1d28", at: [x, 1.05, 0] }, 0.05, 1);
  return { body: k, wheels: [-1.62, -1.08, 1.08, 1.62].map((x) => ({ x: mid + x, r: 0.2 })), long: part === "middle" ? 4.7 : 5.3 };
}

/** A train that runs around one of the lines, with turning wheels, driving rods and steam. */
class Train {
  readonly cars: { group: Group; behind: number; long: number }[] = [];
  /** All wheels of one kind are one drawing, and so are the soft shadows under the train. */
  private wheels: { mesh: InstancedMesh; rolling: { car: number; x: number; r: number }[] }[] = [];
  private under: InstancedMesh;
  private rods: { coupling: Object3D; push: Object3D; side: number }[] = [];
  private smoke: Steam | null = null;
  private rolled = 0;
  /** How far the line leaves its circle. */
  private bend: (angle: number) => number;
  angle: number;
  hurry = 0;
  constructor(site: Site, stock: Stock[], readonly radius: number, start: number, private speed: number, engine: { smoke?: string; rods?: boolean; bend?: (angle: number) => number } = {}, into: Group = site.group) {
    this.angle = start;
    this.bend = engine.bend ?? (() => 0);
    let behind = 0;
    const rolling: Train["wheels"][number]["rolling"] = [];
    stock.forEach((s, n) => {
      const group = new Group();
      group.add(s.body.mesh(site.paint));
      rolling.push(...s.wheels.map(({ x, r }) => ({ car: n, x, r })));
      if (!n && engine.rods) for (const side of [-1, 1]) {
        const z = side * 0.78;
        const both = new Kit().box(1.24, 0.09, 0.05, { color: STEEL_TOP }, 0.02);
        for (const x of [-0.55, 0.55]) both.rod(0.085, 0.085, 0.07, { color: STEEL_TOP, at: [x, 0, 0], turn: [Math.PI / 2, 0, 0] }, 12);
        // From the crank to the block that the steam pushes back and forth.
        const main = new Kit().box(REACH, 0.075, 0.045, { color: STEEL_TOP, at: [REACH / 2, 0, 0] }, 0.02).rod(0.09, 0.09, 0.07, { color: STEEL_TOP, turn: [Math.PI / 2, 0, 0] }, 12).box(0.17, 0.15, 0.1, { color: STEEL, at: [REACH, 0, 0] }, 0.02);
        const [coupling, push] = [both.mesh(site.paint), main.mesh(site.paint)];
        coupling.position.z = z;
        push.position.z = z + side * 0.07;
        group.add(coupling, push);
        this.rods.push({ coupling, push, side });
      }
      if (n) behind += s.long / 2;
      this.cars.push({ group, behind, long: s.long });
      behind += s.long / 2;
      into.add(group);
    });
    for (const driving of [true, false]) {
      const own = rolling.filter(({ r }) => r >= DRIVING === driving);
      if (own.length) this.wheels.push({ mesh: wheel(driving, driving ? RED : IRON).many(site.paint, own.length), rolling: own });
    }
    this.under = shades(this.cars.length);
    into.add(...this.wheels.map(({ mesh }) => mesh), this.under);
    if (engine.smoke) { this.smoke = new Steam(16, engine.smoke); into.add(this.smoke.mesh); }
    site.tick((t, dt, glee) => this.run(t, dt, glee));
    this.run(0, 0, 0);
  }
  private run(t: number, dt: number, glee: number) {
    this.hurry = Math.max(0, this.hurry - dt);
    const speed = this.speed * (1 + glee * 0.5 + Math.min(1, this.hurry) * 0.9);
    this.angle += (speed * dt) / this.radius;
    this.rolled += speed * dt;
    this.cars.forEach(({ group, behind, long }, n) => {
      const a = this.angle - behind / this.radius;
      const r = this.radius + this.bend(a);
      const x = Math.sin(a) * r;
      const z = Math.cos(a) * r;
      group.position.set(x, bed(this.radius) + 0.1 + Math.sin(this.rolled * 3 + n) * 0.012, z);
      group.rotation.y = a - Math.atan2((this.bend(a + 0.01) - this.bend(a - 0.01)) / 0.02, r);
      group.updateMatrix();
      this.under.setMatrixAt(n, placed.makeScale(long * 1.08, 1, 2.5).setPosition(0, 0.09, 0).premultiply(group.matrix));
    });
    for (const { mesh, rolling } of this.wheels) {
      rolling.forEach(({ car, x, r }, i) => mesh.setMatrixAt(i, placed.makeRotationZ(-this.rolled / r).multiply(sized.makeScale(r, r, 1)).setPosition(x, axle(r), 0).premultiply(this.cars[car].group.matrix)));
      mesh.instanceMatrix.needsUpdate = true;
    }
    this.under.instanceMatrix.needsUpdate = true;
    for (const { coupling, push, side } of this.rods) {
      const a = -this.rolled / 0.52 + (side > 0 ? Math.PI : 0);
      const [x, y] = [Math.cos(a) * 0.3, axle(0.52) + Math.sin(a) * 0.3];
      coupling.position.set(x, y, coupling.position.z);
      push.position.set(x - 0.55, y, push.position.z);
      push.rotation.z = Math.asin((0.72 - y) / REACH);
    }
    const lead = this.angle + 1.85 / this.radius;
    this.smoke?.run((i, count) => {
      const age = (t * 0.42 + i / count) % 1;
      const a = lead - (age * speed * 1.9) / this.radius;
      return { at: [Math.sin(a) * this.radius, bed(this.radius) + 3 + age * 3.4, Math.cos(a) * this.radius], size: 0.8 + age * 2.7, solid: Math.min(1, age * 9) * (1 - age) ** 0.8 * 1.7 };
    });
  }
}
/** The length of the rod between the crank and the piston. */
const REACH = 1.36;
const placed = new Matrix4();
const sized = new Matrix4();
/** The tracks lie level, whatever the ground does. */
const bed = (radius: number) => (radius === MAIN ? 0.42 : radius === BULLET ? 4 : 0.34);

function track(site: Site, radius: number) {
  const kit = site.still;
  kit.base = new Matrix4();
  const sleepers = Math.round((TAU * radius) / 0.62);
  kit.adopt(new Kit().ring(radius, 0.5, { color: "#8d8880", of: "gravel", turn: [Math.PI / 2, 0, 0], size: [1, 1, 0.55] }, TAU, 180, 7).geometry().translate(0, bed(radius) - 0.32, 0));
  for (const r of [radius - 0.62, radius + 0.62]) kit.adopt(new Kit().ring(r, 0.05, { color: STEEL, top: STEEL_TOP, turn: [Math.PI / 2, 0, 0], size: [1, 1, 1.5] }, TAU, 220, 5).geometry().translate(0, bed(radius) + 0.06, 0));
  for (let i = 0; i < sleepers; i++) {
    const a = (i / sleepers) * TAU;
    kit.base = new Matrix4().makeRotationY(a).setPosition(Math.sin(a) * radius, bed(radius) - 0.06, Math.cos(a) * radius);
    kit.add(new BoxGeometry(0.24, 0.12, 1.7), { color: WOOD, top: "#7d5a3a" });
  }
}
/** The bullet train's own line: a smooth white deck with two rails, on round pillars. */
function skyway(site: Site) {
  const kit = site.still;
  const deck = bed(BULLET);
  const hoop = (radius: number, thick: number, y: number, flat: number, color: string, of: "enamel" | "iron", sides: number) => {
    const ring = new Kit().ring(radius, thick, { color, of, turn: [Math.PI / 2, 0, 0], size: [1, 1, flat] }, TAU, 200, sides).geometry().translate(0, y, 0);
    const { position } = ring.attributes;
    for (let i = 0; i < position.count; i++) {
      const [x, z] = [position.getX(i), position.getZ(i)];
      const grow = 1 + swerve(Math.atan2(x, z)) / Math.hypot(x, z);
      position.setX(i, x * grow);
      position.setZ(i, z * grow);
    }
    kit.adopt(ring);
  };
  kit.base = new Matrix4();
  hoop(BULLET, 0.95, deck - 0.27, 0.27, "#e6ebf4", "enamel", 8);
  for (const s of [-1, 1]) { hoop(BULLET + s * 0.62, 0.05, deck + 0.05, 1.4, STEEL, "iron", 5); hoop(BULLET + s * 0.93, 0.09, deck - 0.2, 1.6, BLUE, "enamel", 5); }
  // The pillars keep clear of the side trails.
  const count = 24;
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5) / count) * TAU;
    const [x, y, z] = spot(a, BULLET + swerve(a));
    const tall = deck - 0.45 - y;
    kit.base = new Matrix4().makeRotationY(a).setPosition(x, y, z);
    kit.rod(0.3, 0.24, tall, { color: "#cfd3dc", of: "stone", at: [0, tall / 2, 0] }, 14).rod(0.26, 0.8, 0.6, { color: "#cfd3dc", of: "stone", at: [0, tall - 0.2, 0] }, 14).rod(0.55, 0.45, 0.22, { color: STONE, at: [0, 0.08, 0] }, 14);
    site.solids.push({ x, z, r: 0.4 });
  }
  kit.base = new Matrix4();
}
/** A wall. Its bricks or stones are in the picture laid over it. */
function wall(kit: Kit, wide: number, tall: number, deep: number, at: Triple, colors: [string, string] = [BRICK, BRICK_TOP]) {
  kit.box(wide, tall, deep, { color: colors[0], top: colors[1], at: [at[0], at[1] + tall / 2, at[2]] }, 0.02, 1);
}
function gable(kit: Kit, wide: number, deep: number, high: number, at: Triple, colors: [string, string] = [SLATE, SLATE_TOP]) {
  const slope = Math.atan2(high, deep / 2);
  const run = Math.hypot(high, deep / 2) + 0.25;
  for (const s of [-1, 1]) kit.box(wide, 0.1, run + 0.1, { color: colors[0], top: colors[1], at: [at[0], at[1] + high / 2 + 0.04, at[2] + s * (deep / 4 + 0.1)], turn: [s * slope, 0, 0] }, 0.03, 1);
  kit.box(wide + 0.1, 0.12, 0.2, { color: CREAM, at: [at[0], at[1] + high + 0.08, at[2]] }, 0.04);
}
const pane = (kit: Kit, x: number, y: number, z: number, wide: number, tall: number, frame = CREAM) => { kit.box(wide + 0.16, tall + 0.16, 0.08, { color: frame, at: [x, y, z] }, 0.03, 1).box(wide, tall, 0.1, { color: GLASS, top: "#e8f8ff", at: [x, y, z + 0.01] }, 0.02, 1).box(0.05, tall, 0.13, { color: frame, at: [x, y, z + 0.01] }, 0.01, 1).box(wide, 0.05, 0.13, { color: frame, at: [x, y, z + 0.01] }, 0.01, 1); };
function signal(kit: Kit, x: number, z: number, tall = 3.6) {
  kit.rod(0.09, 0.07, tall, { color: CREAM, at: [x, tall / 2, z] }, 10).ball({ color: BRASS, at: [x, tall + 0.1, z], size: 0.12 }, 10).box(0.34, 0.2, 0.34, { color: STONE, at: [x, 0.1, z] }, 0.04);
  for (let i = 0; i < 7; i++) kit.bar([x - 0.14, 0.5 + i * 0.4, z - 0.12], [x + 0.14, 0.5 + i * 0.4, z - 0.12], 0.02, { color: STEEL });
}
function lantern(kit: Kit, x: number, z: number, tall = 2.6) { kit.rod(0.09, 0.05, tall, { color: "#1d3b33", top: GREEN, at: [x, tall / 2, z] }, 10).bar([x - 0.28, tall, z], [x + 0.28, tall, z], 0.03, { color: GREEN }).box(0.24, 0.34, 0.24, { color: GLOW, top: "#fffbe0", at: [x, tall + 0.2, z] }, 0.05).cone(0.24, 0.18, { color: "#1d3b33", at: [x, tall + 0.46, z] }, 4); }
const crate = (kit: Kit, x: number, y: number, z: number, s: number, turn = 0) => { kit.box(s, s, s, { color: WOOD_LIGHT, top: "#f0cd97", at: [x, y + s / 2, z], turn: [0, turn, 0] }, 0.04).box(s * 1.04, s * 0.12, s * 1.04, { color: WOOD, at: [x, y + s * 0.12, z], turn: [0, turn, 0] }, 0.02, 1).box(s * 1.04, s * 0.12, s * 1.04, { color: WOOD, at: [x, y + s * 0.88, z], turn: [0, turn, 0] }, 0.02, 1); };
const trunk = (kit: Kit, x: number, y: number, z: number, color: string, turn = 0) => { kit.box(0.62, 0.4, 0.34, { color, at: [x, y + 0.2, z], turn: [0, turn, 0] }, 0.06).box(0.64, 0.05, 0.36, { color: BRASS, at: [x, y + 0.24, z], turn: [0, turn, 0] }, 0.02, 1); };

/** Railway Junction: two working lines, a grand station, sheds, a turntable, a tunnel and everything that keeps trains running. */
export function* build(site: Site): Generator<void> {
  const { random } = site;
  let kit = site.still;
  site.rails.push(() => MAIN, () => BRANCH, (angle) => BULLET + swerve(angle));
  track(site, MAIN);
  site.settle(); kit = site.still;
  yield;
  track(site, BRANCH);
  skyway(site);
  site.settle(); kit = site.still;
  yield;

  const express = new Train(site, [steam(GREEN, "#4fc487"), coal(GREEN, "#4fc487"), carriage("#8c2f3b", "#d0606c"), carriage("#8c2f3b", "#d0606c"), carriage(BLUE, "#6fa1ff", true)], MAIN, 0.1, 3.1, { smoke: "#e3ebf5", rods: true });
  yield;
  new Train(site, [steam(BLUE, "#5f95ff"), coal(BLUE, "#5f95ff"), freight("logs"), freight("tank"), freight("fruit"), freight("toys"), caboose()], BRANCH, 3.4, 2, { smoke: "#f1f4fa", rods: true });
  yield;
  /** Rides in one of the cars: the hero stays seated while the whole train goes round. */
  const aboard = (train: Train, car: number, seat: Triple, seconds: number, turn = Math.PI / 2): Act => {
    train.hurry = seconds;
    playSound("whistle");
    let puffed = 0;
    const ride = site.ride(train.cars[car].group, seat, turn, seconds);
    return { ...ride, back: 1.7, frame: (t, dt, hero) => { ride.frame(t, dt, hero); if (t > puffed) { puffed += 2.6 / seconds; playSound("chug"); } } };
  };

  /* 0. Grand station with a clock tower */
  site.stop(0, 16.7);
  kit.box(7.2, 0.62, 2.1, { color: STONE, top: STONE_TOP, at: [0, 0.31, 1.7] }, 0.05);
  for (let i = 0; i < 18; i++) kit.box(0.36, 0.05, 0.3, { color: i % 2 ? LEMON : CREAM, at: [-3.4 + i * 0.4, 0.64, 2.56] }, 0.01, 1);
  wall(kit, 6.2, 2.4, 2, [0, 0.3, -0.4]);
  gable(kit, 6.8, 2.5, 1.15, [0, 2.7, -0.4]);
  for (const x of [-2.4, -1.3, 1.3, 2.4]) pane(kit, x, 1.75, 0.62, 0.62, 0.95);
  kit.box(1.05, 1.75, 0.12, { color: GREEN, top: "#4fc487", at: [0, 1.2, 0.63] }, 0.05, 1).ball({ color: BRASS, at: [0.32, 1.15, 0.72], size: 0.06 }, 8);
  wall(kit, 1.5, 4.8, 1.5, [0, 0.3, -0.5]);
  kit.box(1.7, 0.16, 1.7, { color: CREAM, at: [0, 5.15, -0.5] }, 0.04).add(new ConeGeometry(1.3, 1.4, 4), { color: SLATE, top: SLATE_TOP, at: [0, 5.9, -0.5], turn: [0, Math.PI / 4, 0] }).bar([0, 6.5, -0.5], [0, 7.5, -0.5], 0.035, { color: BRASS }).ball({ color: BRASS, at: [0, 7.52, -0.5], size: 0.08 }, 8).add(new ConeGeometry(0.24, 0.62, 3), { color: RED, top: RED_TOP, at: [0.33, 7.24, -0.5], turn: [0, 0, -Math.PI / 2], size: [1, 1, 0.16] });
  kit.rod(0.58, 0.58, 0.1, { color: BRASS, at: [0, 4.35, 0.27], turn: [Math.PI / 2, 0, 0] }, 26).rod(0.5, 0.5, 0.14, { color: "#ffffff", at: [0, 4.35, 0.27], turn: [Math.PI / 2, 0, 0] }, 26);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.box(0.04, i % 3 ? 0.07 : 0.13, 0.03, { color: IRON, at: [Math.sin(a) * 0.41, 4.35 + Math.cos(a) * 0.41, 0.35], turn: [0, 0, -a] }, 0.01, 1); }
  const hand = (long: number, thick: number) => site.piece(new Kit().box(thick, long, 0.03, { color: IRON, at: [0, long / 2 - 0.04, 0] }, 0.01), [0, 4.35, 0.38]);
  const minute = hand(0.4, 0.045);
  const hour = hand(0.27, 0.06);
  // Canopy over the platform, on iron columns.
  for (const x of [-3.2, -1.6, 0, 1.6, 3.2]) { kit.rod(0.08, 0.06, 2.3, { color: "#1d3b33", top: GREEN, at: [x, 1.75, 2.1] }, 10).bar([x, 2.5, 2.1], [x - 0.4, 2.95, 2.1], 0.035, { color: GREEN }).bar([x, 2.5, 2.1], [x + 0.4, 2.95, 2.1], 0.035, { color: GREEN }); }
  for (let i = 0; i < 18; i++) kit.box(0.4, 0.08, 2.2, { color: i % 2 ? CREAM : RED, at: [-3.4 + i * 0.4, 3.08, 1.6], turn: [0.13, 0, 0] }, 0.02, 1).add(new ConeGeometry(0.17, 0.24, 3), { color: i % 2 ? CREAM : RED, at: [-3.4 + i * 0.4, 2.83, 2.7], turn: [Math.PI, 0, 0], size: [1, 1, 0.2] });
  for (const x of [-2.5, 2.4]) { kit.box(1.1, 0.09, 0.4, { color: WOOD_LIGHT, at: [x, 0.98, 1.15] }, 0.03).box(1.1, 0.4, 0.07, { color: WOOD_LIGHT, at: [x, 1.22, 0.94] }, 0.03); for (const s of [-0.45, 0.45]) kit.box(0.07, 0.36, 0.36, { color: IRON, at: [x + s, 0.8, 1.12] }, 0.02, 1); }
  trunk(kit, -1.2, 0.62, 1.6, "#a5533a", 0.2); trunk(kit, -1.15, 1.02, 1.6, BLUE, -0.1); trunk(kit, 1.1, 0.62, 1.7, GREEN, -0.3); crate(kit, 3, 0.62, 1.5, 0.5, 0.3);
  site.solid(3, [0, 0, -0.6]); site.solid(1.4, [-3, 0, 0.6]); site.solid(1.4, [3, 0, 0.6]);
  site.play("All aboard!", { hit: [0, 1.8, 1.4], reach: 3, stand: [0, 0, 5.6] }, () => { express.angle = -0.35; return aboard(express, 4, [-0.02, 1.72, 0], 15); });
  site.settle(); kit = site.still;
  yield;

  /* 1. Water tower */
  site.stop(1, 17);
  for (const x of [-0.8, 0.8]) for (const z of [-0.8, 0.8]) kit.bar([x * 1.25, 0, z * 1.25], [x, 3, z], 0.12, { color: WOOD });
  for (const [a, b] of [[[-1, 0.4, 1], [0.85, 2.5, 0.85]], [[1, 0.4, 1], [-0.85, 2.5, 0.85]]] as [Triple, Triple][]) kit.bar(a, b, 0.05, { color: WOOD_LIGHT });
  kit.rod(1.35, 1.3, 1.9, { color: "#a5713f", top: "#d9a86c", at: [0, 4, 0] }, 26);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; kit.box(0.04, 1.86, 0.04, { color: WOOD, at: [Math.sin(a) * 1.335, 4, Math.cos(a) * 1.335], turn: [0, a, 0] }, 0.01, 1); }
  for (const y of [3.3, 4, 4.7]) kit.ring(1.35, 0.045, { color: IRON, at: [0, y, 0], turn: [Math.PI / 2, 0, 0] });
  kit.cone(1.6, 0.95, { color: RED, top: RED_TOP, at: [0, 5.4, 0] }, 26).ball({ color: BRASS, at: [0, 5.9, 0], size: 0.13 }, 8);
  const pipe = site.piece(new Kit().rod(0.13, 0.13, 1.7, { color: IRON, at: [0, 0, 0.85], turn: [Math.PI / 2, 0, 0] }, 12).rod(0.16, 0.2, 0.5, { color: "#5a6480", at: [0, -0.2, 1.7] }, 12), [0, 3.25, 1.15]);
  site.solid(1.5);
  let pour = 0;
  site.play("Water tower", { hit: [0, 3, 0.6], reach: 2.4, stand: [0, 0, 5.4] }, () => { pour = 3; return site.poke(null, [0, 2.8, 2.9], ["#8fe1ff", "#ffffff", "#5fc8f5"], undefined, 3); });

  /* 2. Engine shed */
  site.stop(2, 16.6);
  for (const x of [-2.5, 0, 2.5]) wall(kit, 0.5, 2.9, 3, [x, 0, 0]);
  wall(kit, 5.5, 0.7, 0.4, [0, 2.9, 1.4]);
  for (const x of [-1.25, 1.25]) { kit.ring(1, 0.12, { color: CREAM, at: [x, 2.1, 1.52] }, Math.PI); gable(kit, 2.6, 3.4, 1, [x, 3.4, 0]); }
  kit.box(5.3, 2.9, 0.2, { color: "#4b3438", at: [0, 1.45, -1.4] }, 0.03);
  const parked = steam(RED, RED_TOP, "#2b2f3f");
  const berth = new Matrix4().makeRotationY(-Math.PI / 2).setPosition(-1.25, 0, -0.25);
  kit.adopt(parked.body.geometry().applyMatrix4(berth));
  parked.wheels.forEach(({ x, r }) => kit.adopt(wheel(r >= DRIVING, r >= DRIVING ? RED : IRON).geometry().applyMatrix4(new Matrix4().makeScale(r, r, 1).setPosition(x, r, 0)).applyMatrix4(berth)));
  for (let i = 0; i < 4; i++) kit.ring(0.34, 0.07, { color: STEEL, at: [0.6 + i * 0.06, 0.4, 1.6 + i * 0.1], turn: [0, 0.3, 0] });
  crate(kit, 1.7, 0, 1.2, 0.6, 0.4); crate(kit, 1.15, 0, 0.7, 0.5);
  site.solid(2.9);
  site.play("Engine shed", { hit: [-1.2, 1.6, 1], reach: 2.7, stand: [-1.2, 0, 5.7] }, () => { playSound("whistle", 1.15); return site.poke(null, [-1.25, 2.9, 2], ["#ffffff", "#e3ebf5", "#cfd9e8"], undefined, 5, true); });
  site.settle(); kit = site.still;
  yield;

  /* 3. Signal box */
  site.stop(3, 17.2);
  wall(kit, 2.6, 1.7, 1.9, [0, 0, 0]);
  kit.box(2.8, 1.35, 2.1, { color: GREEN, top: "#4fc487", at: [0, 2.4, 0] }, 0.05);
  for (const x of [-0.85, 0, 0.85]) pane(kit, x, 2.55, 1.05, 0.66, 0.72);
  gable(kit, 3.2, 2.5, 0.9, [0, 3.05, 0]);
  for (let i = 0; i < 8; i++) kit.box(0.7, 0.08, 0.3, { color: WOOD_LIGHT, at: [1.75, 0.2 + i * 0.22, 1.1 - i * 0.26] }, 0.02, 1);
  kit.box(1.5, 0.34, 0.06, { color: CREAM, at: [0, 1.45, 0.98] }, 0.02, 1);
  signal(kit, -2.2, 0.7);
  const arm = site.piece(new Kit().box(1.05, 0.2, 0.05, { color: RED, at: [0.45, 0, 0] }, 0.02).box(0.14, 0.2, 0.07, { color: CREAM, at: [0.72, 0, 0] }, 0.01).ball({ color: GREEN, at: [-0.14, 0, 0], size: 0.12 }, 10), [-2.2, 3.3, 0.86]);
  site.solid(1.9);
  let lever = 0;
  site.play("Signal box", { hit: [0, 2, 0.6], reach: 2.4, stand: [0, 0, 5.4] }, () => { lever = 5; playSound("bell"); return site.poke(null, [-2.2, 3.4, 0.9], [RED, GREEN, LEMON], undefined, 3); });

  /* 4. Turntable */
  site.stop(4, 16.6);
  kit.rod(2.5, 2.5, 0.16, { color: STONE, top: STONE_TOP, at: [0, 0.1, 0] }, 40).ring(2.5, 0.14, { color: BRICK_TOP, at: [0, 0.18, 0], turn: [Math.PI / 2, 0, 0] });
  const deck = new Kit();
  deck.box(4.6, 0.16, 1.7, { color: WOOD, top: WOOD_LIGHT, at: [0, 0, 0] }, 0.03);
  for (const z of [-0.62, 0.62]) deck.box(4.6, 0.12, 0.1, { color: STEEL_TOP, at: [0, 0.13, z] }, 0.02, 1);
  for (const z of [-0.95, 0.95]) { deck.bar([-2.2, 0.75, z], [2.2, 0.75, z], 0.04, { color: LEMON }); for (let i = 0; i < 6; i++) deck.bar([-2.2 + i * 0.88, 0, z], [-2.2 + i * 0.88, 0.75, z], 0.03, { color: LEMON }); }
  const shunter = steam(LEMON, "#ffe98a");
  deck.adopt(shunter.body.geometry().applyMatrix4(new Matrix4().makeScale(0.72, 0.72, 0.72).setPosition(0, 0.05, 0)));
  shunter.wheels.forEach(({ x, r }) => deck.adopt(wheel(r >= DRIVING, r >= DRIVING ? RED : IRON).geometry().applyMatrix4(new Matrix4().makeScale(0.72 * r, 0.72 * r, 0.72).setPosition(x * 0.72, 0.19 + r * 0.72, 0))));
  const table = site.piece(deck, [0, 0.3, 0]);
  site.solid(2.4);
  let spin = 0;
  site.play("Turntable", { hit: [0, 1.2, 0], reach: 2.6, stand: [0, 0, 5.8] }, () => { spin = 8; playSound("whistle", 1.2); return site.ride(table, [-0.98, 0.82, 0], Math.PI / 2, 8); });
  site.settle(); kit = site.still;
  yield;

  /* 5. Loading crane and freight yard */
  site.stop(5, 16.8);
  kit.box(4.6, 0.5, 2.6, { color: STONE, top: STONE_TOP, at: [0, 0.25, 0] }, 0.05);
  crate(kit, -1.8, 0.5, 0.6, 0.8); crate(kit, -1.8, 1.3, 0.55, 0.65, 0.3); crate(kit, -0.95, 0.5, 0.75, 0.62, 0.2); crate(kit, 1.9, 0.5, -0.5, 0.75, -0.2);
  for (const [x, z] of [[1.3, 0.8], [1.85, 0.6], [1.6, 0.25]]) { kit.rod(0.26, 0.26, 0.7, { color: "#a5713f", top: "#d3a066", at: [x, 0.85, z] }, 14); for (const y of [0.65, 1.05]) kit.ring(0.27, 0.025, { color: IRON, at: [x, y, z], turn: [Math.PI / 2, 0, 0] }); }
  const jib = new Kit();
  jib.box(1, 0.9, 1, { color: LEMON, top: "#ffe98a", at: [0, 0.45, 0] }, 0.08).box(0.5, 0.45, 0.04, { color: GLASS, at: [0, 0.55, 0.51] }, 0.03);
  for (const z of [-0.2, 0.2]) jib.bar([0, 0.8, z], [2.5, 3.6, z * 0.4], 0.07, { color: LEMON }).bar([0, 0.8, z], [-0.8, 1.9, z], 0.05, { color: LEMON }).bar([-0.8, 1.9, z], [2.5, 3.6, z * 0.4], 0.03, { color: IRON });
  for (let i = 1; i < 7; i++) jib.bar([i * 0.36, 0.8 + i * 0.4, -0.2 + i * 0.015], [i * 0.36 + 0.18, 1 + i * 0.4, 0.2 - i * 0.015], 0.03, { color: LEMON });
  jib.bar([2.5, 3.6, 0], [2.5, 1.9, 0], 0.025, { color: IRON }); crate(jib, 2.5, 1.2, 0, 0.7);
  const crane = site.piece(jib, [0, 0.5, -0.4]);
  site.solid(2.5);
  let hoist = 0;
  site.play("Loading crane", { hit: [0.4, 2, 0], reach: 2.7, stand: [0, 0, 5.5] }, () => { hoist = 8; return site.ride(crane, [2.5, 1.92, 0], 0, 8, undefined, "jump"); });

  /* 6. Tunnel hill: the branch line runs through it */
  site.stop(6, BRANCH);
  const slope = tunnel(site, BRANCH, { turf: ["#6a9a3a", "#a3c257"], stone: [STONE, STONE_TOP], brick: "#5a3a30", glow: GLOW });
  kit.rod(0.06, 0.05, 1.1, { color: CREAM, at: [0, slope(0) + 0.45, 0] }).box(0.8, 0.5, 0.05, { color: RED, at: [0.4, slope(0) + 0.75, 0], sway: 0.05 }, 0.02);
  const climb = (z: number, x = 0): Triple => [x, Math.max(0, slope(z)), z];
  site.play("Tunnel hill", { hit: [0, 3.4, 2], reach: 3.4, stand: [0, 0, 5.8] }, () => site.along([[0, 0, 5.8], climb(4.4), climb(3.4, 0.4), climb(1.8), climb(0.5, -0.3), climb(0.5), climb(1.8, -0.4), climb(3.4), climb(4.4), [0, 0, 6]], 5.5));
  site.settle(); kit = site.still;
  yield;

  /* 7. Level crossing */
  site.stop(7, MAIN);
  kit.box(2.6, 0.1, 6, { color: "#6b6f80", top: "#8d92a5", at: [0, 0.42, 0] }, 0.03);
  for (let i = 0; i < 4; i++) kit.box(0.3, 0.03, 0.9, { color: CREAM, at: [0, 0.48, -2.6 + i * 1.7] }, 0.01, 1);
  for (const [x, z] of [[-1.7, 1.7], [1.7, -1.7]]) {
    kit.rod(0.1, 0.1, 2.6, { color: CREAM, at: [x, 1.4, z] }, 10).box(0.4, 0.3, 0.4, { color: STONE, at: [x, 0.3, z] }, 0.04);
    for (const s of [-1, 1]) kit.box(1.2, 0.16, 0.04, { color: s > 0 ? CREAM : RED, at: [x, 2.55, z + 0.08], turn: [0, 0, s * 0.6] }, 0.02, 1);
    for (const s of [-0.22, 0.22]) kit.ball({ color: RED, top: "#ff8a7a", at: [x + s, 2, z + 0.1], size: 0.13 }, 10);
  }
  const bars = [[-1.7, 1.7, 1], [1.7, -1.7, -1]].map(([x, z, s]) => { const b = new Kit(); for (let i = 0; i < 7; i++) b.box(0.42, 0.13, 0.08, { color: i % 2 ? CREAM : RED, at: [s * (0.3 + i * 0.42), 0, 0] }, 0.02, 1); b.box(0.3, 0.34, 0.24, { color: IRON, at: [-s * 0.12, 0, 0] }, 0.04); return site.piece(b, [x, 1.15, z]); });
  let ding = 0;
  site.play("Level crossing", { hit: [0, 1.6, 1.4], reach: 2.3, stand: [0, 0, 3.7] }, () => { ding = 5; playSound("bell"); return site.poke(null, [-1.7, 2.3, 1.8], [RED, CREAM, LEMON], undefined, 3); });

  /* 8. Coal hopper and conveyor */
  site.stop(8, 16.8);
  for (const x of [-1, 1]) for (const z of [-0.8, 0.8]) kit.rod(0.13, 0.13, 2.4, { color: IRON, at: [x, 1.2, z] }, 10);
  kit.add(new CylinderGeometry(1.9, 0.7, 1.4, 4), { color: STEEL, top: STEEL_TOP, at: [0, 3, 0], turn: [0, Math.PI / 4, 0] }).box(2.9, 0.18, 2.9, { color: RED, at: [0, 3.75, 0] }, 0.04);
  for (let i = 0; i < 14; i++) lump(kit, i, [Math.sin(i * 2.4) * (0.4 + (i % 3) * 0.35), 3.85 + (i % 4) * 0.08, Math.cos(i * 2.4) * (0.4 + (i % 3) * 0.35)], 0.34);
  kit.box(4.2, 0.14, 0.7, { color: "#3a3f55", at: [-2.6, 2, 0], turn: [0, 0, 0.72] }, 0.03);
  for (const z of [-0.4, 0.4]) kit.bar([-4.2, 0.65, z], [-1, 3.45, z], 0.06, { color: LEMON });
  for (let i = 0; i < 12; i++) lump(kit, i, [-4.4 + (i % 5) * 0.4, 0.2 + (i % 2) * 0.2, -0.5 + (i % 3) * 0.5], 0.32);
  const lumps = Array.from({ length: 5 }, () => site.piece(lump(new Kit(), 1, [0, 0, 0], 0.24)));
  site.solid(1.8); site.solid(1.6, [-3, 0, 0]);
  let belted = 0;
  site.play("Coal hopper", { hit: [0, 2.6, 0], reach: 2.4, stand: [0, 0, 5.4] }, () => { belted = 6; return site.along([[-4.6, 0, 1], [-4.3, 0.75, 0], [-2.6, 2.2, 0], [-1, 3.6, 0], [0, 4.1, 0], [0, 4.1, 0.1], [0.4, 2.6, 2.4], [0, 0, 5.4]], 6); });
  site.settle(); kit = site.still;
  yield;

  /* 9. Footbridge over the main line */
  site.stop(9, MAIN);
  for (const z of [-1.9, 1.9]) { for (const x of [-0.6, 0.6]) kit.rod(0.13, 0.13, 3.7, { color: "#1d3b33", top: GREEN, at: [x, 1.85, z] }, 10); for (let i = 0; i < 10; i++) kit.box(0.4, 0.09, 1, { color: WOOD_LIGHT, at: [1 + i * 0.3, 3.55 - i * 0.37, z] }, 0.02, 1); kit.bar([0.7, 4.4, z - 0.5], [3.9, 0.8, z - 0.5], 0.05, { color: RED }).bar([0.7, 4.4, z + 0.5], [3.9, 0.8, z + 0.5], 0.05, { color: RED }); }
  for (let i = 0; i < 12; i++) kit.box(1.5, 0.1, 0.36, { color: i % 2 ? WOOD_LIGHT : "#e6bd88", at: [0, 3.72, -2.1 + i * 0.38] }, 0.02, 1);
  for (const x of [-0.72, 0.72]) { kit.bar([x, 4.5, -2.3], [x, 4.5, 2.3], 0.06, { color: RED }); for (let i = 0; i < 9; i++) kit.bar([x, 3.75, -2.2 + i * 0.55], [x, 4.5, -2.2 + i * 0.55], 0.03, { color: CREAM }); }
  site.play("Footbridge", { hit: [0, 3.4, 0.6], reach: 2.6, stand: [4.2, 0, 2.2] }, () => site.along([[4.2, 0, 2], [2.6, 1.9, 1.9], [0.6, 3.82, 1.9], [0, 3.82, 0], [0, 3.82, -1.9], [0, 3.82, 0.4], [0, 3.82, 1.9], [2.6, 1.9, 1.9], [4.2, 0, 2.2]], 7.5));

  /* 10. Little town: a row of shops */
  site.stop(10, 16.6);
  [[-2.3, "#ffb84d", "#ffe0a0", RED], [0, "#7fc8f0", "#c9ecff", BLUE], [2.3, "#ff9cba", "#ffd3e1", GREEN]].forEach(([x, c, top, roof], i) => {
    const h = 2.3 + (i % 2) * 0.7;
    kit.box(2.1, h, 1.8, { color: c as string, top: top as string, at: [x as number, h / 2, 0] }, 0.05);
    gable(kit, 2.3, 2.1, 1.05, [x as number, h, 0], i === 1 ? [SLATE, SLATE_TOP] : [BRICK, BRICK_TOP]);
    pane(kit, (x as number) - 0.42, h - 0.55, 0.92, 0.45, 0.55); pane(kit, (x as number) + 0.42, h - 0.55, 0.92, 0.45, 0.55);
    kit.box(0.55, 1.05, 0.1, { color: roof as string, at: [(x as number) + 0.58, 0.53, 0.92] }, 0.04, 1); pane(kit, (x as number) - 0.35, 0.72, 0.92, 0.9, 0.7);
    for (let k = 0; k < 6; k++) kit.box(0.34, 0.07, 0.7, { color: k % 2 ? CREAM : (roof as string), at: [(x as number) - 0.85 + k * 0.34, 1.42, 1.2], turn: [0.45, 0, 0] }, 0.02, 1);
    kit.box(0.3, 0.8, 0.3, { color: BRICK, at: [(x as number) + 0.6, h + 0.95, -0.4] }, 0.03);
  });
  lantern(kit, -1.15, 1.7); lantern(kit, 1.15, 1.7);
  site.solid(1.7, [-2.3, 0, 0]); site.solid(1.7); site.solid(1.7, [2.3, 0, 0]);
  site.play("Station bakery", { hit: [0, 1.5, 0.7], reach: 3, stand: [0, 0, 5.6] }, () => site.poke(null, [0, 1.8, 1.4], ["#ffb84d", "#ff9cba", "#fff6e3", "#c98a4e"], undefined, 5));
  site.settle(); kit = site.still;
  yield;

  /* 11. Garden of old wheels, and a big bell */
  site.stop(11, 17);
  for (const x of [-1.1, 1.1]) kit.box(0.24, 2.7, 0.24, { color: WOOD, top: WOOD_LIGHT, at: [x, 1.35, 0] }, 0.05);
  kit.box(2.9, 0.24, 0.34, { color: WOOD_LIGHT, at: [0, 2.8, 0] }, 0.05); gable(kit, 3, 1.3, 0.55, [0, 2.95, 0], [RED, RED_TOP]);
  const gong = new Kit().rod(0.62, 0.3, 0.85, { color: BRASS, top: BRASS_TOP, at: [0, -0.7, 0] }, 24).ring(0.6, 0.07, { color: BRASS_TOP, at: [0, -1.1, 0], turn: [Math.PI / 2, 0, 0] }).ball({ color: IRON, at: [0, -1.2, 0], size: 0.14 }, 10).ball({ color: BRASS, at: [0, -0.22, 0], size: 0.2 }, 10);
  const bell = site.piece(gong, [0, 2.65, 0]);
  for (const [x, r] of [[-2.4, 0.75], [2.4, 0.6]]) { kit.ring(r, 0.1, { color: STEEL, at: [x, r, 0.3] }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.bar([x, r, 0.3], [x + Math.cos(a) * r, r + Math.sin(a) * r, 0.3], 0.05, { color: RED }); } kit.ball({ color: BRASS, at: [x, r, 0.36], size: 0.14 }, 10); for (let k = 0; k < 6; k++) kit.ball({ color: ["#ff6fa8", LEMON, "#ffffff"][k % 3], at: [x - 0.5 + k * 0.2, 0.22, 0.7 + (k % 2) * 0.14], size: 0.13 }, 7); }
  site.solid(1.5);
  let swing = 0;
  site.play("Station bell", { hit: [0, 1.8, 0], reach: 2.1, stand: [0, 0, 5.2] }, () => { swing = 4; playSound("bell", 0.85); return site.poke(null, [0, 1.5, 0.3], [BRASS_TOP, LEMON, "#ffffff"], undefined, 4); });
  site.settle(); kit = site.still;
  yield;

  /* Along the lines: signals, lanterns, mile posts and a stone viaduct edge by the lake */
  kit.base = new Matrix4();
  for (let i = 0; i < 12; i++) {
    const [x, , z] = spot(((i + 0.5) / 12) * TAU, 22.55);
    kit.base = new Matrix4().makeRotationY(((i + 0.5) / 12) * TAU).setPosition(x, height(x, z), z);
    if (i % 3 === 1) { signal(kit, 0, 0, 3); kit.box(0.8, 0.16, 0.05, { color: i % 2 ? RED : LEMON, at: [0.4, 2.7, 0.08], turn: [0, 0, 0.4] }, 0.02, 1); } else lantern(kit, 0, 0);
    site.solids.push({ x, z, r: 0.35 });
  }
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; kit.base = new Matrix4().makeRotationY(a).setPosition(Math.sin(a) * 11.6, -0.25, Math.cos(a) * 11.6); kit.box(1.85, 0.7, 0.4, { color: i % 2 ? STONE : "#b9bbc8", top: STONE_TOP }, 0.05, 1); }
  site.settle(); kit = site.still;
  yield;
  belt(site, 0, 46, (k, place) => tree(k, random, place));
  site.settle(); kit = site.still;
  yield;
  scatter(site, 26, "bush", ["#2f9048", "#8fd45e"]);
  /* An iron railway bridge across the lake with a paddle steamer under it */
  kit.base = new Matrix4();
  for (let i = 0; i < 15; i++) { const x = -9.8 + i * 1.4; const up = Math.sin((i / 14) * Math.PI) * 2.6; const next = Math.sin(((i + 1) / 14) * Math.PI) * 2.6; for (const z of [-1, 1]) { kit.bar([x, 1.6, z], [x, 1.7 + up, z], 0.07, { color: RED }); if (i < 14) kit.bar([x, 1.7 + up, z], [x + 1.4, 1.7 + next, z], 0.11, { color: RED, top: RED_TOP }).bar([x, 1.6, z], [x + 1.4, 1.7 + next, z], 0.045, { color: RED_TOP }); } }
  kit.box(20.2, 0.22, 2.3, { color: "#8a2d2a", top: RED, at: [0, 1.5, 0] }, 0.05);
  for (const x of [-6, 0, 6]) for (const z of [-0.8, 0.8]) wall(kit, 0.9, 2.4, 0.6, [x, -1, z], [STONE, STONE_TOP]);
  site.settle();
  yield;
  const paddle = new Kit();
  paddle.ball({ color: CREAM, at: [0, 0.15, 0], size: [1.9, 0.5, 0.75] }, 18).box(2.4, 0.5, 1, { color: "#ffffff", at: [-0.1, 0.72, 0] }, 0.08).box(1.5, 0.4, 0.8, { color: CREAM, at: [-0.1, 1.15, 0] }, 0.06).box(2.7, 0.08, 1.2, { color: RED, at: [-0.1, 0.98, 0] }, 0.03);
  for (const z of [-0.3, 0.3]) paddle.rod(0.11, 0.13, 0.9, { color: IRON, at: [0.4, 1.75, z] }, 12).rod(0.14, 0.14, 0.12, { color: RED, at: [0.4, 2.15, z] }, 12);
  for (let i = 0; i < 6; i++) for (const z of [-0.51, 0.51]) paddle.box(0.22, 0.24, 0.03, { color: GLASS, at: [-1.1 + i * 0.4, 0.75, z] }, 0.03, 1);
  site.here = new Matrix4();
  const boat = site.piece(paddle);

  /* The treasures: things to drive */
  site.treasure(0, () => {
    // A handcar on its own little ring of track.
    const k = site.still;
    k.ring(1.75, 0.05, { color: STEEL_TOP, at: [0, 0.2, 0], turn: [Math.PI / 2, 0, 0] }).ring(2.25, 0.05, { color: STEEL_TOP, at: [0, 0.2, 0], turn: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; k.box(0.18, 0.1, 0.85, { color: WOOD, at: [Math.sin(a) * 2, 0.12, Math.cos(a) * 2], turn: [0, a, 0] }, 0.02, 1); }
    const c = new Kit();
    c.box(1.3, 0.14, 0.85, { color: RED, top: RED_TOP, at: [0, 0.5, 0] }, 0.05).bar([0, 0.5, 0], [0, 1.2, 0], 0.09, { color: IRON });
    const cart = site.piece(c);
    // The same steel wheels as the big trains, small enough for this track.
    const small = 0.16;
    const pairs = [-0.42, 0.42].map((x) => { const pair = new Mesh(wheel(false, IRON).geometry().applyMatrix4(new Matrix4().makeScale(small, small, 0.41)), site.paint); pair.position.set(x, 0.25 + small, 0); cart.add(pair); return pair; });
    const pump = new Kit().bar([-0.62, 0, 0], [0.62, 0, 0], 0.05, { color: LEMON }).bar([-0.62, 0, -0.3], [-0.62, 0, 0.3], 0.05, { color: LEMON }).bar([0.62, 0, -0.3], [0.62, 0, 0.3], 0.05, { color: LEMON }).mesh(site.paint);
    pump.position.set(0, 1.2, 0);
    cart.add(pump);
    let go = 0;
    let round = 0;
    site.tick((_t, dt) => { go = Math.max(0, go - dt); round += dt * (0.3 + Math.min(1, go) * 1.6); pairs.forEach((pair) => { pair.rotation.z = (-round * 2) / small; }); cart.position.set(Math.sin(round) * 2, 0, Math.cos(round) * 2); cart.rotation.y = round; pump.rotation.z = Math.sin(round * 6) * 0.38; });
    site.solid(2.2);
    site.play("Handcar", { hit: [0, 0.8, 0], reach: 2.4, stand: [0, 0, 3] }, () => { go = 9; return site.ride(cart, [-0.42, 0.57, 0], Math.PI / 2, 9, undefined, "stand"); });
  });
  let fast: Train | null = null;
  site.treasure(1, () => {
    const k = site.still;
    k.box(2.4, 0.4, 1.6, { color: "#dfe6f7", top: "#ffffff", at: [0, 0.2, 0] }, 0.06).box(0.12, 1.9, 0.12, { color: BLUE, at: [-1, 1.2, 0] }, 0.03).box(2.2, 0.75, 0.1, { color: BLUE, top: "#6fa1ff", at: [0, 2.2, 0] }, 0.06).box(0.12, 1.9, 0.12, { color: BLUE, at: [1, 1.2, 0] }, 0.03);
    k.ball({ color: "#ffffff", at: [0.1, 2.18, 0.05], size: [0.75, 0.2, 0.08] }, 16).ball({ color: "#243056", at: [0.5, 2.25, 0.09], size: [0.24, 0.08, 0.06] }, 10);
    site.solid(1.3);
    fast = new Train(site, [bullet("nose"), bullet("middle"), bullet("tail")], BULLET, 1, 9, { bend: swerve }, site.treasuring());
    site.play("Bullet train", { hit: [0, 1.3, 0], reach: 2, stand: [0, 0, 2.2] }, () => { playSound("whoosh"); return { ...site.ride(fast!.cars[0].group, [-0.6, 1.96, 0], Math.PI / 2, 12), back: 2.1 }; });
  });
  site.treasure(2, () => {
    const k = site.still;
    k.box(1.9, 0.2, 1.4, { color: IRON, at: [0, 0.1, 0] }, 0.05).box(1.5, 0.95, 0.6, { color: GREEN, top: "#4fc487", at: [0, 0.65, -0.3] }, 0.06);
    [[-0.45, RED], [0, LEMON], [0.45, "#ffffff"]].forEach(([x, c]) => k.bar([x as number, 1.1, -0.3], [(x as number) + 0.1, 1.75, -0.12], 0.045, { color: STEEL_TOP }).ball({ color: c as string, at: [(x as number) + 0.11, 1.8, -0.1], size: 0.13 }, 10));
    for (const x of [-0.4, 0.4]) k.rod(0.2, 0.2, 0.08, { color: "#ffffff", at: [x, 0.8, 0.03], turn: [Math.PI / 2, 0, 0] }, 18).ring(0.2, 0.03, { color: BRASS, at: [x, 0.8, 0.08] });
    k.cone(0.34, 0.6, { color: BRASS, top: BRASS_TOP, at: [0.95, 1.5, -0.3], turn: [0, 0, 1.2] }, 16);
    site.solid(1);
    site.play("Drive the engine", { hit: [0, 1.1, 0], reach: 1.8, stand: [0, 0, 1.8] }, () => aboard(express, 0, [-1.4, 1.06, 0], 16));
  });

  const tick = new Quaternion();
  site.tick((t, dt, glee) => {
    pour = Math.max(0, pour - dt); lever = Math.max(0, lever - dt); spin = Math.max(0, spin - dt); hoist = Math.max(0, hoist - dt); ding = Math.max(0, ding - dt); belted = Math.max(0, belted - dt); swing = Math.max(0, swing - dt);
    // The station clock tells the real time.
    const now = new Date();
    minute.setRotationFromQuaternion(tick.setFromEuler(new Euler(0, 0, -((now.getMinutes() + now.getSeconds() / 60) / 60) * TAU)));
    hour.setRotationFromQuaternion(tick.setFromEuler(new Euler(0, 0, -(((now.getHours() % 12) + now.getMinutes() / 60) / 12) * TAU)));
    pipe.rotation.x = 0.5 * Math.min(1, pour) + 0.03 * Math.sin(t);
    if (pour > 0.4 && Math.random() < dt * 24) sparks.burst(pourAt(pipe), ["#8fe1ff", "#ffffff"], 2, 0.6, 0.12);
    arm.rotation.z += ((lever > 0 || Math.sin(t * 0.25) > 0.3 ? -0.7 : 0) - arm.rotation.z) * Math.min(1, dt * 6);
    table.rotation.y += dt * (0.08 + Math.min(1, spin) * 1.1 + glee * 0.3);
    crane.rotation.y = Math.sin(t * 0.3) * 0.7 + Math.sin(hoist * 0.8) * 0.9 * Math.min(1, hoist);
    // The crossing closes when the express is near it, or when a child rings for it.
    const gap = Math.atan2(Math.sin(express.angle - (7 / 12) * TAU), Math.cos(express.angle - (7 / 12) * TAU));
    const closed = ding > 0 || (gap > -0.55 && gap < 1.05);
    bars.forEach((b, i) => { b.rotation.z += ((closed ? 0 : (i ? -1 : 1) * 1.25) - b.rotation.z) * Math.min(1, dt * 3.4); });
    lumps.forEach((l, i) => { const s = (t * (0.16 + Math.min(1, belted) * 0.4) + i / 5) % 1; l.position.set(-4.1 + s * 3, 0.95 + s * 2.65, 0); });
    bell.rotation.x = Math.sin(t * 6.5) * 0.55 * Math.min(1, swing) + Math.sin(t * 6.5) * 0.3 * glee;
    const a = -t * 0.05;
    boat.position.set(Math.sin(a) * 7.8, -0.42 + 0.03 * Math.sin(t * 1.4), Math.cos(a) * 7.8);
    boat.rotation.set(0.02 * Math.sin(t), a + Math.PI, 0);

  });
}
const pourAt = (pipe: Object3D) => { pipe.updateWorldMatrix(true, false); return new Vector3(0, -0.5, 1.7).applyMatrix4(pipe.matrixWorld); };
