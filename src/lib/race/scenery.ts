import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry, Quaternion, SphereGeometry,
  SRGBColorSpace, Vector3, type Material,
} from "three";
import { bunting, fir, hotAirBalloon, puffs, tree } from "../park/build";
import { BUMP, dice, Kit, matte, TAU, type Triple } from "../park/kit";
import { smooth } from "../park/site";
import { GRASS, made, pictures, type Surface } from "../park/surface";
import { bends, beside, COUNT, CURB, ground, GROUND, HALF, isBridge, LENGTH, nearest, RAMPS, roadAt, terrain } from "./track";

const ASPHALT = "#565b66";
const RED = "#d9342e";
const WHITE = "#f4f1e8";
const BLUE = "#2563d8";
const YELLOW = "#f5c02c";
const CONCRETE = "#bdbab0";
const STEEL = "#aab2bb";
const WOOD = "#a9773f";
made("stone", CONCRETE);
made("wood", WOOD);
made("steel", STEEL);

/** Something round that stops a car. */
export type Solid = { x: number; z: number; r: number };
/** Where cars wait in front of the garage, and which way they face. */
export const PIT = { x: 22, z: 46.5, yaw: 0 };

/** A sheet through rows of points, its picture laid out in meters. */
function sheet(rows: Triple[][], along: number[], across: number[], colors?: (row: number, column: number) => Color) {
  const geometry = new BufferGeometry();
  const wide = across.length;
  const index: number[] = [];
  rows.forEach((_, i) => { if (i) for (let k = 1; k < wide; k++) { const a = i * wide + k; const b = a - wide; index.push(b - 1, a - 1, b, b, a - 1, a); } });
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(rows.flat(2)), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(rows.flatMap((_, i) => across.flatMap((u) => [u, along[i]]))), 2));
  if (colors) geometry.setAttribute("color", new BufferAttribute(new Float32Array(rows.flatMap((row, i) => row.flatMap((_, k) => { const c = colors(i, k); return [c.r, c.g, c.b]; }))), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return Object.assign(geometry, { type: "Sheet" });
}
/** A strip that follows the road from `from` to `to` meters, between places across it given as [beside, lift]. */
function strip(kit: Kit, from: number, to: number, places: [number, number][], color: string, of: Surface, step = 2, fine = 1) {
  // From right to left, so that it faces up.
  const across = [...places].reverse();
  const count = Math.max(1, Math.round((to - from) / step));
  const along = Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
  const wide = [0];
  for (let k = 1; k < across.length; k++) wide.push(wide[k - 1] + Math.hypot(across[k][0] - across[k - 1][0], across[k][1] - across[k - 1][1]));
  kit.add(sheet(along.map((s) => across.map(([lat, lift]) => beside(s, lat, lift))), along.map((s) => (s - from) * fine), wide.map((w) => w * fine)), { color, of });
}
const facing = (x: number, y: number, z: number, yaw: number) => new Matrix4().makeRotationY(yaw).setPosition(x, y, z);

function road(kit: Kit) {
  const edge = HALF + CURB;
  // In pieces whose picture numbers stay small, for the sake of old graphics chips.
  for (let s = 0; s < LENGTH; s += LENGTH / 18) strip(kit, s, s + LENGTH / 18, [[-HALF, 0], [-HALF / 2, 0.02], [0, 0.03], [HALF / 2, 0.02], [HALF, 0]], ASPHALT, "gravel", 2, 2.6);
  const curb = 2.2;
  const curbs = Math.round(LENGTH / curb);
  for (let i = 0; i < curbs; i++) {
    const [from, to] = [(i / curbs) * LENGTH, ((i + 1) / curbs) * LENGTH];
    const color = i % 2 ? RED : WHITE;
    for (const side of [-1, 1]) {
      const line: [number, number][] = [[HALF, 0.005], [HALF + 0.25, 0.07], [edge - 0.2, 0.09], [edge, 0.02], [edge + 0.02, -0.5]];
      strip(kit, from, to, side > 0 ? line : line.map(([lat, lift]) => [-lat, lift] as [number, number]).reverse(), color, "plain", 1.1);
    }
  }
  for (const side of [-1, 1]) strip(kit, 0, LENGTH, [[side * (HALF - 0.42) - 0.09, 0.035], [side * (HALF - 0.42) + 0.09, 0.035]], WHITE, "plain", 3);
  for (let s = 12; s < LENGTH - 6; s += 7) strip(kit, s, s + 2.8, [[-0.09, 0.045], [0.09, 0.045]], WHITE, "plain", 1.4);
  // The checkered line, and a painted box for every car behind it.
  const cell = (HALF * 2) / 12;
  for (let i = 0; i < 12; i++) for (let k = 0; k < 3; k++) strip(kit, k * cell, (k + 1) * cell, [[-HALF + i * cell, 0.05], [-HALF + (i + 1) * cell, 0.05]], (i + k) % 2 ? "#15171d" : WHITE, "plain");
  for (let i = 0; i < 6; i++) { const { s, lat } = gridSpot(i); strip(kit, s + 2.3, s + 2.45, [[lat - 1.3, 0.05], [lat + 1.3, 0.05]], WHITE, "plain"); for (const x of [-1.3, 1.3]) strip(kit, s + 1.2, s + 2.45, [[lat + x - 0.07, 0.05], [lat + x + 0.07, 0.05]], WHITE, "plain"); }
}
/** Where the cars line up: two by two, the first ones closest to the line. */
export const gridSpot = (i: number) => ({ s: -5 - i * 4, lat: i % 2 ? 2.5 : -2.5 });

/** The bridge: a deck, walls that keep every car on it, and pillars beside the road below. */
function bridge(kit: Kit) {
  const high = Array.from({ length: COUNT }, (_, i) => i).filter(isBridge);
  const [from, to] = [high[0] - 5, high[high.length - 1] + 5].map((i) => (i / COUNT) * LENGTH);
  const out = HALF + CURB;
  strip(kit, from, to, [[out, -0.5], [out - 0.6, -1], [-out + 0.6, -1], [-out, -0.5]], CONCRETE, "stone");
  for (const side of [-1, 1]) {
    const wall: [number, number][] = [[out - 0.35, 0.02], [out - 0.3, 0.72], [out, 0.78], [out + 0.12, 0.7], [out + 0.12, -0.6]];
    strip(kit, from, to, side > 0 ? wall : wall.map(([lat, lift]) => [-lat, lift] as [number, number]).reverse(), CONCRETE, "stone");
    for (let s = from; s < to; s += 3) { const [x, y, z] = beside(s, side * (out - 0.02), 0.78); kit.rod(0.05, 0.05, 0.55, { color: STEEL, at: [x, y + 0.27, z] }, 8); }
    for (let s = from; s < to - 3; s += 3) kit.bar(beside(s, side * (out - 0.02), 1.32), beside(s + 3, side * (out - 0.02), 1.32), 0.05, { color: BLUE, of: "enamel" });
  }
  for (let s = from + 6; s < to - 4; s += 7) for (const lat of [-4.4, 4.4]) {
    const [x, y, z] = beside(s, lat, -0.9);
    const down = terrain(x, z);
    const below = nearest(x, z);
    if (y - down < 0.8 || below.far < HALF + CURB + 0.9) continue;
    kit.rod(0.5, 0.42, y - down + 0.3, { color: CONCRETE, at: [x, (y + down) / 2 - 0.1, z] }, 14);
  }
}

/** Ground of short grass, mown in broad stripes, with real blades up close. */
function lawn() {
  const all = ground();
  const { across, cell, side } = GROUND;
  const [dark, light, dry, far] = ["#4f9a38", "#7cba47", "#a8bd5c", "#5c9150"].map((c) => new Color(c));
  const color = new Color();
  const line = Array.from({ length: across }, (_, i) => i * cell - side);
  const geometry = sheet(line.map((z, j) => line.map((x, i) => [x, all[j * across + i], z] as Triple)), line, line, (j, i) => {
    const [x, z] = [line[i], line[j]];
    color.copy(dark).lerp(light, 0.5 + 0.5 * Math.sin(x * 0.09) * Math.sin(z * 0.08 + 1)).lerp(dry, 0.35 * smooth(0.55, 1, Math.sin(x * 0.045 + 2) * Math.cos(z * 0.05)));
    return color.lerp(far, smooth(108, 150, Math.hypot(x, z)) * 0.8).clone();
  });
  const material = new MeshLambertMaterial({ vertexColors: true });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.parkSkins = pictures.skins;
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 parkGround;").replace("#include <begin_vertex>", "#include <begin_vertex>\nparkGround = position.xz;");
    shader.fragmentShader = matte(shader.fragmentShader)
      .replace("#include <common>", `#include <common>\nvarying vec2 parkGround;\nuniform mediump sampler2DArray parkSkins;\n${BUMP}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec4 parkBroad = texture(parkSkins, vec3(parkGround * 0.041, ${GRASS}.0));
        vec4 parkFine = texture(parkSkins, vec3(parkGround * 0.37, ${GRASS}.0));
        diffuseColor.rgb *= 0.44 + parkFine.r * 0.72 + (parkBroad.r - 0.5) * 0.8;
        diffuseColor.rgb *= 1.0 + 0.09 * smoothstep(-0.12, 0.12, sin((parkGround.x + parkGround.y) * 0.55));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.4, 1.1, 0.8), parkBroad.a * 0.6);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        normal = parkBump(normal, -vViewPosition, parkGround, (parkFine.gb * 2.0 - 1.0) * 1.0 / (1.0 + vViewPosition.z * 0.06));`);
  };
  const mesh = new Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}

/** Letters on a board. */
function sign(words: string, wide: number, tall: number, back: string, ink: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = Math.round((1024 * tall) / wide);
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = back;
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = ink;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  const family = getComputedStyle(document.body).fontFamily || "sans-serif";
  let size = canvas.height * 0.74;
  do { pen.font = `800 ${size}px ${family}`; size *= 0.95; } while (pen.measureText(words).width > canvas.width * 0.92);
  pen.fillText(words, canvas.width / 2, canvas.height * 0.53);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return new Mesh(new PlaneGeometry(wide, tall), new MeshBasicMaterial({ map, toneMapped: false }));
}

export type Scenery = {
  group: Group;
  solids: Solid[];
  /** Red, yellow and green over the start: 0 is off, 1 to 3 lights them one after the other, 4 is go. */
  lights(on: number): void;
  /** The people in the stands jump for this many seconds. */
  cheer(seconds: number): void;
  advance(time: number, dt: number): void;
  tufts: InstancedMesh;
};
/** The meters of road where arrows push a car forward. */
export const PADS = [{ s: 118, lat: 0 }, { s: 232, lat: -1.8 }, { s: 372, lat: 1.6 }, { s: 556, lat: 0 }];

/** Builds the whole speedway in short pieces, so the page never stutters. */
export function* build(paint: Material, leafy: Material, small: boolean): Generator<void, Scenery> {
  const group = new Group();
  const solids: Solid[] = [];
  const random = dice(4);
  let kit = new Kit();
  const settle = () => {
    const part = kit.mesh(paint);
    part.castShadow = part.receiveShadow = true;
    group.add(part);
    const green = kit.takeLeaves()?.mesh(leafy);
    if (green) { green.castShadow = green.receiveShadow = true; group.add(green); }
    kit = new Kit();
  };
  ground();
  yield;
  group.add(lawn());
  yield;
  road(kit);
  bridge(kit);
  settle();
  yield;

  /* The start: a gate over the road with a row of lights */
  const start = roadAt(1.5);
  const gate = facing(start.x, start.y, start.z, start.yaw);
  kit.base = gate;
  const span = HALF + 1.9;
  for (const s of [-1, 1]) {
    for (const z of [-0.4, 0.4]) kit.box(0.28, 7, 0.28, { color: BLUE, of: "enamel", at: [s * span, 3.5, z] }, 0.05);
    for (let i = 0; i < 6; i++) kit.bar([s * span, 0.6 + i, -0.4], [s * span, 1.6 + i, 0.4], 0.05, { color: STEEL });
    kit.box(1.3, 0.5, 1.7, { color: CONCRETE, at: [s * span, 0.2, 0] }, 0.08);
  }
  kit.box(span * 2 + 0.6, 1.5, 0.9, { color: BLUE, of: "enamel", at: [0, 6.5, 0] }, 0.1);
  for (const y of [5.62, 7.38]) for (let i = 0; i < 26; i++) kit.box((span * 2 + 0.6) / 26, 0.28, 1, { color: i % 2 ? WHITE : "#15171d", at: [-span - 0.3 + ((i + 0.5) * (span * 2 + 0.6)) / 26, y, 0] }, 0.01, 1);
  kit.box(4.4, 1.15, 0.5, { color: "#1c1f27", at: [0, 4.8, -0.35] }, 0.12);
  for (const s of [-1, 1]) solids.push({ x: start.x - Math.cos(start.yaw) * s * span, z: start.z + Math.sin(start.yaw) * s * span, r: 0.9 });
  const boards = [0, Math.PI].map((turn) => { const board = sign("SUNNY SPEEDWAY", 11.5, 1.2, "#2563d8", "#ffffff"); board.applyMatrix4(gate.clone().multiply(facing(0, 6.5, turn ? -0.47 : 0.47, turn))); return board; });
  group.add(...boards);
  const bulb = new Kit();
  bulb.ball({ color: "#ffffff", tint: true, of: "glass", size: [0.42, 0.42, 0.2] }, 20);
  const lamps = bulb.many(new MeshBasicMaterial({ toneMapped: false }), 3);
  [-1.35, 0, 1.35].forEach((x, i) => lamps.setMatrixAt(i, gate.clone().multiply(new Matrix4().makeTranslation(-x, 4.8, -0.62))));
  group.add(lamps);
  const glow = (on: number) => {
    for (let i = 0; i < 3; i++) lamps.setColorAt(i, new Color(on === 4 ? "#35e06a" : i < on ? "#ff3b30" : "#4a3030"));
    lamps.instanceColor!.needsUpdate = true;
  };
  glow(0);

  /* The stands, full of people */
  const seats: { at: Vector3; yaw: number; beat: number }[] = [];
  const stand = (s: number, lat: number, long: number, rows: number, roof: string) => {
    const place = roadAt(s);
    const [x, , z] = beside(s, lat);
    const turned = place.yaw + (lat > 0 ? Math.PI / 2 : -Math.PI / 2);
    const y = terrain(x, z);
    // From here z points at the road.
    kit.base = facing(x, y, z, turned);
    for (let row = 0; row < rows; row++) {
      kit.box(long, 0.7 + row * 0.62, 1.15, { color: CONCRETE, at: [0, (0.7 + row * 0.62) / 2, -row * 1.15] }, 0.04).box(long - 0.4, 0.09, 0.44, { color: row % 2 ? BLUE : RED, of: "enamel", at: [0, 0.82 + row * 0.62, -row * 1.15 + 0.05] }, 0.03);
      for (let i = 0; i < long / 0.86 - 1; i++) if (random() < 0.8) seats.push({ at: new Vector3(-long / 2 + 0.8 + i * 0.86 + (random() - 0.5) * 0.14, 0.82 + row * 0.62, -row * 1.15 + 0.05).applyMatrix4(kit.base), yaw: turned, beat: random() * TAU });
    }
    const [back, top] = [-(rows - 0.2) * 1.15, rows * 0.62 + 4];
    for (let i = 0; i <= 4; i++) { const px = -long / 2 + 0.3 + (i * (long - 0.6)) / 4; kit.bar([px, 0, back], [px, top, back], 0.13, { color: STEEL }).bar([px, top, back], [px, top + 0.7, 1.4], 0.1, { color: STEEL }); }
    for (let i = 0; i < long / 1.5; i++) kit.box(1.5, 0.1, rows * 1.15 + 2.2, { color: i % 2 ? WHITE : roof, of: "enamel", at: [-long / 2 + 0.75 + i * 1.5, top + 0.42, (back + 1.4) / 2], turn: [-0.7 / (1.4 - back), 0, 0] }, 0.02, 1);
    for (let i = 0; i < 5; i++) { const px = -long / 2 + 1 + (i * (long - 2)) / 4; kit.bar([px, top, back], [px, top + 2.4, back], 0.05, { color: WHITE }).box(1.1, 0.62, 0.04, { color: [RED, YELLOW, BLUE, "#2ea85a", "#ef6fa8"][i], at: [px + 0.57, top + 2.05, back], sway: 0.07 }, 0.01); }
    kit.box(long + 1, 1, 0.16, { color: WHITE, at: [0, 0.5, 2.2] }, 0.04).box(long + 1, 0.26, 0.18, { color: RED, of: "enamel", at: [0, 0.72, 2.2] }, 0.03);
    for (let i = 0; i <= long / 4; i++) { const p = new Vector3(-long / 2 + i * 4, 0, back / 2 + 0.6).applyMatrix4(kit.base); solids.push({ x: p.x, z: p.z, r: rows * 0.6 + 1.4 }); }
  };
  stand(16, -14, 33, small ? 4 : 5, BLUE);
  yield;
  stand(LENGTH - 24, -14, 21, 4, RED);
  yield;
  stand(148, -14.5, 18, 4, "#2ea85a");
  settle();
  yield;

  /* The garage beside the track, with an open door */
  {
    const y = terrain(PIT.x, PIT.z - 9);
    kit.base = facing(PIT.x, y - 0.2, PIT.z - 7.5, 0);
    kit.box(24, 4.6, 6, { color: "#e9e3d4", of: "stone", at: [0, 2.3, -1] }, 0.08).box(25, 0.5, 7.6, { color: RED, of: "enamel", at: [0, 4.8, -0.6] }, 0.12);
    for (const x of [-8, 0, 8]) {
      kit.box(6, 3.6, 0.2, { color: "#2a2d36", at: [x, 1.9, 2.02] }, 0.04).box(6.4, 0.3, 0.4, { color: BLUE, of: "enamel", at: [x, 3.8, 2.1] }, 0.05);
      for (let i = 0; i < (x ? 6 : 1); i++) kit.box(5.8, 0.52, 0.12, { color: i % 2 ? STEEL : "#c6ccd3", of: "steel", at: [x, 3.4 - i * 0.58, 2.14] }, 0.04);
      for (const s of [-1, 1]) kit.box(0.3, 3.9, 0.4, { color: BLUE, of: "enamel", at: [x + s * 3.1, 1.95, 2.1] }, 0.05);
    }
    // Tools, tires and a flag for the mechanics.
    for (const [x, n] of [[-4, 4], [4, 3], [12.6, 4]]) for (let i = 0; i < n; i++) kit.ring(0.36, 0.17, { color: "#23252b", at: [x, 0.35 + i * 0.32, 2.9], turn: [Math.PI / 2, 0, 0] }, TAU, 18, 7);
    kit.box(1.5, 1, 0.7, { color: RED, of: "gloss", at: [-12.8, 0.7, 2.8] }, 0.06).box(1.56, 0.08, 0.76, { color: STEEL, at: [-12.8, 1.22, 2.8] }, 0.02);
    kit.base = facing(PIT.x, terrain(PIT.x, PIT.z) - 0.06, PIT.z, 0);
    kit.box(26, 0.2, 9.4, { color: "#8b8e94", of: "stone", at: [0, 0.02, 0] }, 0.05);
    for (let i = 0; i < 24; i++) kit.box(1.08, 0.03, 0.35, { color: i % 2 ? "#15171d" : YELLOW, at: [-12.5 + i * 1.087, 0.125, 4.4] }, 0.01, 1);
    const board = sign("GARAGE", 7, 1, "#d9342e", "#ffffff");
    board.applyMatrix4(facing(PIT.x, y + 5.45, PIT.z - 4.2, 0));
    group.add(board);
    for (let i = -2; i <= 2; i++) solids.push({ x: PIT.x + i * 5.2, z: PIT.z - 8, r: 4.2 });
  }

  /* Tire walls and arrows where the road bends the most */
  for (let s = 0; s < LENGTH; s += 1.5) {
    const i = Math.round((s / LENGTH) * COUNT) % COUNT;
    const bend = bends[i];
    if (Math.abs(bend) < 0.034 || isBridge(i)) continue;
    const side = Math.sign(bend);
    const [x, , z] = beside(s, side * (HALF + 8.2));
    // Never on another piece of the road, or in front of the garage.
    if (nearest(x, z).far < HALF + 5 || Math.hypot(x - PIT.x, z - PIT.z) < 17 || nearest(x, z, undefined, 6).far < HALF + 2) continue;
    kit.base = facing(x, terrain(x, z), z, roadAt(s).yaw);
    for (let k = 0; k < 3; k++) kit.ring(0.4, 0.2, { color: Math.round(s / 1.5) % 4 < 2 ? RED : WHITE, of: "plain", at: [0, 0.2 + k * 0.37, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 14, 6);
    solids.push({ x, z, r: 0.85 });
    if (Math.round(s / 1.5) % 6) continue;
    const back = side * 1.7;
    for (const e of [-0.9, 0.9]) kit.rod(0.06, 0.06, 2.4, { color: STEEL, at: [-back, 1.2, e] }, 6);
    kit.box(0.12, 1.25, 2.6, { color: "#15171d", at: [-back, 2.1, 0] }, 0.05);
    for (const e of [-0.6, 0.35]) for (const d of [-1, 1]) kit.box(0.05, 0.2, 0.74, { color: YELLOW, at: [-back + side * 0.08, 2.1 + d * 0.22, e + 0.1], turn: [d * 0.75, 0, 0] }, 0.01, 1);
  }
  /* Ramps */
  for (const { x, z, yaw, wide, long, high } of RAMPS) {
    kit.base = facing(x, terrain(x, z), z, yaw);
    const steps = 9;
    const line = Array.from({ length: steps + 1 }, (_, i) => i / steps);
    for (let i = 0; i < steps; i++) {
      const [a, b] = [line[i], line[i + 1]].map((t) => [t ** 1.35 * high + 0.03, (t - 0.5) * long] as const);
      kit.add(sheet([[a, 0], [b, 1]].map(([p]) => [[wide / 2, (p as readonly [number, number])[0], (p as readonly [number, number])[1]], [-wide / 2, (p as readonly [number, number])[0], (p as readonly [number, number])[1]]] as Triple[]), [a[1], b[1]], [0, wide]), { color: i % 2 ? YELLOW : RED, of: "enamel" });
      for (const s of [-1, 1]) kit.box(0.2, a[0] + 0.1, long / steps, { color: WHITE, at: [(s * wide) / 2, a[0] / 2, (a[1] + b[1]) / 2] }, 0.02, 1);
    }
    kit.box(wide, high, 0.25, { color: WOOD, at: [0, high / 2, long / 2 - 0.15] }, 0.03);
  }
  settle();
  yield;

  /* A golden cup in the loop far from the start */
  {
    const [x, z] = [-50, -58];
    kit.base = facing(x, terrain(x, z), z, 0.9);
    const gold = { color: "#e9ab2b", of: "brass" as Surface };
    kit.box(5.4, 1, 5.4, { color: CONCRETE, at: [0, 0.4, 0] }, 0.1).box(3.8, 1.2, 3.8, { color: "#ded8c8", of: "stone", at: [0, 1.4, 0] }, 0.1).rod(1.1, 0.4, 1, { ...gold, at: [0, 2.5, 0] }, 24).rod(0.3, 0.34, 1, { ...gold, at: [0, 3.3, 0] }, 18).rod(0.5, 1.75, 2.2, { ...gold, at: [0, 4.8, 0] }, 32).ring(1.75, 0.12, { ...gold, at: [0, 5.9, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 36, 8);
    for (const s of [-1, 1]) kit.ring(0.85, 0.15, { ...gold, at: [s * 1.7, 5, 0] }, TAU, 26, 8);
    solids.push({ x, z, r: 3.6 });
  }
  /* Flags along the straight, over the pit wall */
  kit.base = new Matrix4();
  const poles = Array.from({ length: 8 }, (_, i) => { const [x, , z] = beside(LENGTH - 26 + i * 9.5, HALF + 3.4); return [x, terrain(x, z) + 4, z] as Triple; });
  poles.forEach(([x, y, z], i) => {
    kit.rod(0.09, 0.07, 4.2, { color: WHITE, of: "enamel", at: [x, y - 2, z] }, 8).ball({ color: YELLOW, of: "enamel", at: [x, y + 0.16, z], size: 0.16 }, 10);
    solids.push({ x, z, r: 0.35 });
    if (i) bunting(kit, poles[i - 1], [x, y, z], 0.9, [RED, YELLOW, BLUE, "#2ea85a", "#ef6fa8"]);
  });
  settle();
  yield;

  /* Trees wherever there is room, and woods on the hills */
  const free = (x: number, z: number, room: number) => nearest(x, z).far > HALF + room && nearest(x, z, undefined, 5).far > HALF + room - 1.5 && Math.hypot(x - PIT.x, z - PIT.z) > 21 && !RAMPS.some((r) => { const along = (x - r.x) * Math.sin(r.yaw) + (z - r.z) * Math.cos(r.yaw); const aside = Math.abs((x - r.x) * Math.cos(r.yaw) - (z - r.z) * Math.sin(r.yaw)); return aside < 7.5 && along > -20 && along < 34; }) && !solids.some((s) => Math.hypot(s.x - x, s.z - z) < s.r + 3.4);
  const many = small ? 70 : 100;
  for (let i = 0, tries = 0; i < many && tries < 1500; tries++) {
    const a = random() * TAU;
    const r = 118 * Math.sqrt(random());
    const [x, z] = [Math.sin(a) * r, Math.cos(a) * r];
    if (!free(x, z, r > 90 ? 8 : 12)) continue;
    const s = 1.05 + random() * 0.65;
    const place = new Matrix4().makeRotationY(random() * TAU).scale(new Vector3(s, s, s)).setPosition(x, terrain(x, z) - 0.1, z);
    if (i % 3) tree(kit, random, place); else { kit.base = place; fir(kit, random); }
    solids.push({ x, z, r: 0.75 });
    if (++i % 25 === 0) yield;
  }
  kit.base = new Matrix4();
  for (let i = 0, tries = 0; i < 44 && tries < 600; tries++) {
    const [x, z] = [(random() - 0.5) * 210, (random() - 0.5) * 210];
    if (!free(x, z, 5.5)) continue;
    const s = 0.6 + random() * 0.6;
    const y = terrain(x, z);
    if (i++ % 3) puffs(kit, random, [x, y + s * 0.5, z], s * 1.4, s, "#3f7a34", "#86b04a", 0.012, 4);
    else for (let k = 0; k < 3; k++) { const t = s * (1 - k * 0.28); kit.ball({ color: "#8f8c84", top: "#bcb8ac", of: "stone", at: [x + Math.sin(k * 2.2 + i) * s * k * 0.6, y + t * 0.2, z + Math.cos(k * 2.2 + i) * s * k * 0.6], size: [t * 1.1, t * 0.8, t * 0.9] }, 9); }
    solids.push({ x, z, r: s });
  }
  settle();
  yield;
  const [low, high, haze] = ["#2f5a2b", "#79a048", "#d3efff"].map((c) => new Color(c));
  const up = new Vector3(0, 1, 0);
  for (let i = 0; i < 230; i++) {
    const a = random() * TAU;
    const r = 124 + random() * 24;
    const place = new Vector3(Math.sin(a) * r, 0, Math.cos(a) * r);
    place.y = terrain(place.x, place.z);
    const s = 5.5 + random() * 4.5;
    for (let k = 0; k < 3; k++) {
      const tone = low.clone().lerp(high, 0.15 + random() * 0.6).lerp(haze, 0.05 + (r - 124) * 0.005);
      kit.leaf(k ? "hedge" : "twig", place.clone().add(new Vector3((random() - 0.5) * s, s * (0.3 + random() * 0.28), (random() - 0.5) * s)), new Quaternion().setFromAxisAngle(up, a + (random() - 0.5) * 0.9), s, s, new Vector3(-Math.sin(a) * 0.5, 0.9, -Math.cos(a) * 0.5).normalize(), tone.clone().multiplyScalar(0.55), tone);
    }
  }
  group.add(kit.takeLeaves()!.mesh(leafy));
  yield;

  /* Tufts of grass beside the road, where they rush by */
  const blade = new Kit();
  for (const a of [0.2, 1.75]) blade.leaf("tuft", new Vector3(0, -0.04, 0), new Quaternion().setFromAxisAngle(up, a), 1.15, 0.6, up, new Color("#4f8a33"), new Color("#a3c45c"), 0.035, true, false);
  const tufts = blade.takeLeaves()!.many(leafy, small ? 1500 : 2600);
  const put = new Matrix4();
  const tone = new Color();
  for (let i = 0, tries = 0; i < tufts.count && tries < 20000; tries++) {
    const s = random() * LENGTH;
    if (isBridge(Math.round((s / LENGTH) * COUNT))) continue;
    const [x, , z] = beside(s, (random() < 0.5 ? -1 : 1) * (HALF + CURB + 0.5 + random() ** 1.6 * 9));
    if (nearest(x, z).far < HALF + CURB + 0.4 || (Math.abs(x - PIT.x) < 14 && Math.abs(z - PIT.z + 4) < 10)) continue;
    const size = 0.5 + random() * 0.7;
    tufts.setMatrixAt(i, put.compose(new Vector3(x, terrain(x, z), z), new Quaternion().setFromAxisAngle(up, random() * TAU), new Vector3(size, size * (0.75 + random() * 0.5), size)));
    tufts.setColorAt(i++, tone.setRGB(0.86 + random() * 0.3, 0.9 + random() * 0.16, 0.8 + random() * 0.2));
  }
  tufts.receiveShadow = true;
  group.add(tufts);
  yield;

  /* The crowd: bears, foxes, cats and children in shirts of many colors */
  const fan = (skin: string, light: string, ears: "round" | "point" | "none") => {
    const k = new Kit();
    k.ball({ color: "#cfcfd6", top: "#ffffff", tint: true, at: [0, 0.3, 0], size: [0.25, 0.36, 0.2] }, 7);
    k.ball({ color: skin, at: [0, 0.82, 0], size: [0.23, 0.21, 0.2] }, 10);
    if (ears === "none") {
      k.ball({ color: "#cfcfd6", top: "#ffffff", tint: true, at: [0, 0.9, -0.03], size: [0.235, 0.16, 0.215] }, 8);
      k.rod(0.13, 0.13, 0.025, { color: "#e6e6ec", tint: true, at: [0, 0.945, 0.17], turn: [-0.05, 0, 0] }, 8);
      k.ring(0.055, 0.011, { color: "#8a3b3b", at: [0, 0.77, 0.188], turn: [0.25, 0, Math.PI] }, Math.PI, 6, 3);
    } else {
      k.ball({ color: light, at: [0, 0.76, 0.16], size: [0.11, 0.085, 0.09] }, 7);
      k.rod(0.03, 0.03, 0.03, { color: "#33262a", at: [0, 0.8, 0.245], turn: [Math.PI / 2, 0, 0] }, 5);
    }
    for (const x of [-1, 1]) {
      if (ears === "round") k.add(new SphereGeometry(1, 6, 4), { color: skin, at: [x * 0.17, 0.99, 0], size: [0.08, 0.08, 0.045] });
      if (ears === "point") k.cone(0.085, 0.2, { color: skin, at: [x * 0.13, 1.04, 0], turn: [0, 0, -x * 0.2] }, 4);
      k.rod(0.036, 0.036, 0.02, { color: "#241a1e", at: [x * 0.085, 0.855, 0.178], turn: [Math.PI / 2 - 0.15, 0, 0] }, 6);
      k.add(new CylinderGeometry(0.06, 0.07, 0.3, 6, 1, true), { color: "#dedee4", tint: true, at: [x * 0.275, 0.6, 0.035], turn: [0.24, 0, -x * 0.56] });
      k.add(new SphereGeometry(1, 5, 4), { color: skin, at: [x * 0.38, 0.79, 0.09], size: 0.075 });
    }
    return k;
  };
  const kinds = [fan("#8a5a36", "#d9b48a", "round"), fan("#d96a2b", "#f6e8d8", "point"), fan("#7d8190", "#e9e9ee", "point"), fan("#d99a6c", "", "none"), fan("#8d5a3b", "", "none")];
  const place = seats.map(() => Math.floor(random() * kinds.length));
  const crowd = kinds.map((k, kind) => k.many(paint, place.filter((p) => p === kind).length));
  const spot = seats.map((_, i) => place.slice(0, i).filter((p) => p === place[i]).length);
  seats.forEach(({ at, yaw }, i) => {
    crowd[place[i]].setMatrixAt(spot[i], put.makeRotationY(yaw).setPosition(at));
    crowd[place[i]].setColorAt(spot[i], tone.set([RED, BLUE, YELLOW, "#2ea85a", "#ef6fa8", "#8f5fe0", WHITE, "#f0852d"][Math.floor(random() * 8)]));
  });
  group.add(...crowd);

  /* Arrows on the road that push a car forward */
  const arrow = new Kit();
  for (const s of [-1, 1]) arrow.box(1.15, 0.03, 0.34, { color: "#ffffff", tint: true, at: [s * 0.42, 0, 0], turn: [0, s * 0.72, 0] }, 0.01, 1);
  const arrows = arrow.many(new MeshBasicMaterial({ toneMapped: false }), PADS.length * 3);
  PADS.forEach(({ s, lat }, i) => { for (let k = 0; k < 3; k++) { const [x, y, z] = beside(s + k * 1.1, lat, 0.075); arrows.setMatrixAt(i * 3 + k, new Matrix4().makeScale(1.7, 1, 1.5).premultiply(facing(x, y, z, roadAt(s).yaw))); } });
  group.add(arrows);
  const [cool, hot] = [new Color("#12b5e8"), new Color("#d8fbff")];

  /* Balloons in the sky */
  const balloons = [[RED, WHITE, 44, 27, -34], [YELLOW, BLUE, -92, 34, 12], ["#8f5fe0", YELLOW, 34, 40, 104]].map(([a, b, x, y, z]) => {
    const holder = new Object3D();
    holder.add(hotAirBalloon([a as string, b as string]).mesh(paint));
    holder.position.set(x as number, y as number, z as number);
    holder.scale.setScalar(1.7);
    group.add(holder);
    return holder;
  });

  let joy = 0;
  let seen = 0;
  return {
    group, solids, tufts,
    lights: glow,
    cheer: (seconds) => { joy = Math.max(joy, seconds); },
    advance: (time, dt) => {
      joy = Math.max(0, joy - dt);
      balloons.forEach((b, i) => { b.position.y += Math.sin(time * 0.4 + i * 2) * 0.35 * dt; b.rotation.y = time * 0.05 + i; });
      // The pads light up one arrow after the other. People move a dozen times a second, which is plenty.
      if (time - seen < 0.08) return;
      seen = time;
      for (let i = 0; i < arrows.count; i++) arrows.setColorAt(i, tone.copy(cool).lerp(hot, Math.max(0, Math.sin(time * 9 - (i % 3) * 1.4))));
      arrows.instanceColor!.needsUpdate = true;
      const part = Math.ceil(seats.length / (joy > 0 ? 1 : 4));
      const from = joy > 0 ? 0 : (Math.floor(time * 12) % 4) * part;
      for (let i = from; i < Math.min(seats.length, from + part); i++) {
        const { at, yaw, beat } = seats[i];
        const hop = joy > 0 ? Math.abs(Math.sin(time * 6.5 + beat)) * 0.42 : Math.max(0, Math.sin(time * 1.6 + beat)) * 0.05;
        crowd[place[i]].setMatrixAt(spot[i], put.makeRotationY(yaw + Math.sin(time * 2 + beat) * 0.12).setPosition(at.x, at.y + hop, at.z));
      }
      for (const some of crowd) some.instanceMatrix.needsUpdate = true;
    },
  };
}
