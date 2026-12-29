import {
  BoxGeometry, type BufferGeometry, CanvasTexture, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Euler, ExtrudeGeometry, Group, IcosahedronGeometry, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, Object3D, Path, PlaneGeometry, Quaternion, Shape,
  SphereGeometry, SRGBColorSpace, Vector2, Vector3, type Material,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { dice, TAU, type Triple } from "../park/kit";
import { Kit } from "./kit";
import { made, type Surface } from "../park/surface";
import { terrain, type Stage } from "./ground";

/* ---- Colors of Wizard World, and what each is made of ---- */
export const HONEY = "#dcbc88";
export const TRIM = "#f3e2bd";
export const FOOT = "#a98d68";
export const VIOLET = "#6245b5";
export const TEAL = "#1b8694";
export const GOLD = "#f5b52a";
export const OAK = "#8f5e36";
export const BEAM = "#5d3c25";
export const GLOW = "#ffd27a";
export const ROCK = "#9a92a0";
made("brick", HONEY);
made("stone", TRIM, FOOT, ROCK);
made("slate", VIOLET, TEAL);
made("gloss", GOLD);
made("wood", OAK, BEAM);

export const facing = (x: number, y: number, z: number, yaw = 0, size = 1) => new Matrix4().makeRotationY(yaw).scale(new Vector3(size, size, size)).setPosition(x, y, z);

/** A five-pointed star, lying in the x and y plane. */
export function starShape(out: number, inner = 0.46) {
  const star = new Shape();
  for (let i = 0; i < 10; i++) { const [r, a] = [i % 2 ? out * inner : out, (i / 10) * TAU]; star[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r); }
  star.closePath();
  return star;
}
export const starGeometry = (out: number, deep = out * 0.3) => new ExtrudeGeometry(starShape(out), { depth: deep, bevelEnabled: true, bevelSize: out * 0.07, bevelThickness: deep * 0.3, bevelSegments: 1 }).translate(0, 0, -deep / 2);
/** A turned shape: how wide it is at every height, from the bottom up. */
export const turned = (line: [number, number][], sides = 24) => new LatheGeometry(line.map(([r, y]) => new Vector2(r, y)), sides);
/** A wall with an arched way through it, standing on the ground, its front on +z. */
export function archway(wide: number, high: number, deep: number, open: number, tall: number) {
  const wall = new Shape();
  wall.moveTo(-wide / 2, 0); wall.lineTo(-open / 2, 0);
  wall.lineTo(-open / 2, tall - open / 2);
  wall.absarc(0, tall - open / 2, open / 2, Math.PI, 0, true);
  wall.lineTo(open / 2, 0); wall.lineTo(wide / 2, 0); wall.lineTo(wide / 2, high); wall.lineTo(-wide / 2, high);
  wall.closePath();
  return new ExtrudeGeometry(wall, { depth: deep, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -deep / 2);
}
/** An arched pane, for windows and doors. */
export function pane(wide: number, high: number, deep = 0.1) {
  const shape = new Shape();
  shape.moveTo(-wide / 2, 0); shape.lineTo(wide / 2, 0); shape.lineTo(wide / 2, high - wide / 2);
  shape.absarc(0, high - wide / 2, wide / 2, 0, Math.PI, false);
  shape.closePath();
  return new ExtrudeGeometry(shape, { depth: deep, bevelEnabled: false, curveSegments: 6 });
}
/** Without the side that lies against the wall. */
function hollow(geometry: BufferGeometry) {
  const { position, normal } = geometry.attributes;
  const index: number[] = [];
  for (let i = 0; i < position.count; i += 3) if (normal.getZ(i) > -0.9) index.push(i, i + 1, i + 2);
  geometry.setIndex(index);
  return geometry;
}
function frame(wide: number, high: number, thick: number, deep: number) {
  const outline = (w: number, h: number, path: Shape | Path, foot: number) => { path.moveTo(-w / 2, foot); path.lineTo(w / 2, foot); path.lineTo(w / 2, h - w / 2); path.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); path.closePath(); return path; };
  const shape = outline(wide + thick * 2, high + thick, new Shape(), -thick) as Shape;
  shape.holes.push(outline(wide, high, new Path(), 0) as Path);
  return hollow(new ExtrudeGeometry(shape, { depth: deep, bevelEnabled: false, curveSegments: 5 }));
}
/** Collects everything that is built, in few drawings: what stands still, and what glows. */
export class Yard {
  readonly group = new Group();
  readonly random = dice(11);
  /** Windows, lamps and everything else that shines by itself. */
  readonly shine = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  still = new Kit();
  lit = new Kit();
  /** What is only drawn while somebody is this near. */
  readonly details: { meshes: Object3D[]; far: number }[] = [];
  /** Where a soft glow hangs in the air, and where lamps light the ground. */
  readonly glows: { at: Vector3; size: number; color: string }[] = [];
  readonly pools: { x: number; z: number; r: number }[] = [];
  private words: { text: string; wide: number; tall: number; back: string; ink: string; place: Matrix4 }[] = [];
  constructor(readonly paint: Material, readonly leafy: Material, readonly stage: Stage) {}

  glow(at: Triple, size: number, color = "#ffb35c") { this.glows.push({ at: this.world(at), size, color }); }
  /** Letters on a board, with its front along `yaw`. All of them share one picture. */
  sign(text: string, wide: number, tall: number, back: string, ink: string, at: Triple, yaw = 0) { this.words.push({ text, wide, tall, back, ink, place: this.still.base.clone().multiply(facing(...at, yaw)) }); }
  /** Paints every sign, once the last one hangs. */
  letter() {
    const canvas = document.createElement("canvas");
    const pen = canvas.getContext("2d")!;
    const rows = this.words.map(({ wide, tall }) => Math.round((512 * tall) / wide));
    canvas.width = 512;
    canvas.height = rows.reduce((a, b) => a + b, 0);
    const family = getComputedStyle(document.body).fontFamily || "sans-serif";
    let y = 0;
    const planes = this.words.map(({ text, wide, tall, back, ink, place }, i) => {
      const high = rows[i];
      pen.fillStyle = back;
      pen.fillRect(0, y, 512, high);
      pen.strokeStyle = pen.fillStyle = ink;
      pen.lineWidth = 7;
      pen.strokeRect(12, y + 12, 488, high - 24);
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      let size = high * 0.6;
      do { pen.font = `800 ${size}px ${family}`; size *= 0.95; } while (pen.measureText(text).width > 430);
      pen.fillText(text, 256, y + high * 0.53);
      const plane = new PlaneGeometry(wide, tall).applyMatrix4(place);
      const { uv } = plane.attributes;
      for (let k = 0; k < uv.count; k++) uv.setY(k, 1 - (y + (1 - uv.getY(k)) * high) / canvas.height);
      y += high;
      return plane;
    });
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    this.group.add(new Mesh(mergeGeometries(planes), new MeshBasicMaterial({ map, toneMapped: false })));
  }

  /** Everything added next stands here. */
  at(x: number, z: number, yaw = 0, y = terrain(x, z), size = 1) { this.still.base = this.lit.base = facing(x, y, z, yaw, size); return this.still; }
  world(p: Triple) { return new Vector3(...p).applyMatrix4(this.still.base); }
  /** Pours what was collected into the scene. */
  settle(shadows = true, far = 0) {
    const before = this.group.children.length;
    const { base } = this.still;
    if (!this.still.empty) { const part = this.still.mesh(this.paint); part.castShadow = part.receiveShadow = shadows; this.group.add(part); }
    const green = this.still.takeLeaves()?.mesh(this.leafy);
    if (green) { green.castShadow = green.receiveShadow = shadows; this.group.add(green); }
    if (!this.lit.empty) this.group.add(this.lit.mesh(this.shine));
    if (far) this.details.push({ meshes: this.group.children.slice(before), far });
    this.still = new Kit();
    this.lit = new Kit();
    this.still.base = this.lit.base = base;
  }
  /** Something that moves by itself. */
  piece(kit: Kit, at: Vector3 | Triple = [0, 0, 0], yaw = 0, material = this.paint, into: Object3D = this.group) {
    const holder = new Group();
    holder.position.set(...(at instanceof Vector3 ? (at.toArray() as Triple) : at));
    holder.rotation.y = yaw;
    if (!kit.empty) holder.add(kit.mesh(material));
    into.add(holder);
    return holder;
  }
  solid(r: number, top: number, p: Triple = [0, 0, 0]) { const { x, y, z } = this.world(p); this.stage.solids.push({ x, z, r, top: y + top }); }
  wall(from: [number, number], to: [number, number], half: number, top: number) {
    const [a, b] = [this.world([from[0], 0, from[1]]), this.world([to[0], 0, to[1]])];
    this.stage.walls.push({ x1: a.x, z1: a.z, x2: b.x, z2: b.z, half, top: a.y + top });
  }

  /* ---- Pieces of buildings ---- */
  /** A lit window with a stone frame. `at` is the middle of its sill, and it looks along `yaw`. */
  window(at: Triple, yaw: number, wide = 0.9, high = 1.9, color = GLOW) {
    const [still, lit] = [this.still, this.lit];
    still.add(frame(wide, high, 0.16, 0.3), { color: TRIM, at, turn: [0, yaw, 0] });
    lit.add(pane(wide, high, 0.12), { color, top: "#fff0c0", at, turn: [0, yaw, 0], of: "plain" });
    const [s, c] = [Math.sin(yaw), Math.cos(yaw)];
    still.box(0.06, high, 0.05, { color: BEAM, at: [at[0] + s * 0.15, at[1] + high / 2, at[2] + c * 0.15], turn: [0, yaw, 0] }, 0.01, 1);
    for (const h of [0.36, 0.68]) still.box(wide, 0.06, 0.05, { color: BEAM, at: [at[0] + s * 0.15, at[1] + high * h, at[2] + c * 0.15], turn: [0, yaw, 0] }, 0.01, 1);
    this.glow([at[0] + s * 0.4, at[1] + high * 0.5, at[2] + c * 0.4], high * 1.7, "#7a4a1c");
  }
  /** A window of colored glass, held by dark lead. */
  stained(at: Triple, yaw: number, wide: number, high: number, inside = true) {
    const { still, lit } = this;
    const [s, c] = [Math.sin(yaw), Math.cos(yaw)];
    const place = (x: number, y: number, out: number): Triple => [at[0] + c * x + s * out, at[1] + y, at[2] - s * x + c * out];
    still.add(frame(wide, high, 0.18, 0.34), { color: TRIM, at, turn: [0, yaw, 0] }).add(pane(wide, high, 0.1), { color: "#3a2f55", of: "plain", at, turn: [0, yaw, 0] });
    const JEWELS = ["#ff6f8a", "#ffc53d", "#4fbcf5", "#5fd689", "#a97cff"];
    const rows = Math.max(3, Math.round((high - wide / 2) / 0.62));
    const step = (high - wide / 2) / rows;
    for (const side of inside ? [1, -1] : [1]) {
      const out = side > 0 ? 0.13 : -0.03;
      const turn = side > 0 ? yaw : yaw + Math.PI;
      for (let row = 0; row < rows; row++) for (let k = -1; k <= 1; k++) lit.add(new PlaneGeometry(wide / 3 - 0.07, step - 0.07), { color: JEWELS[(row * 2 + Math.abs(k) * 3) % 5], of: "plain", at: place((k * wide) / 3, (row + 0.5) * step, out), turn: [0, turn, 0] });
      for (let k = 0; k < 5; k++) lit.add(new CircleGeometry(wide / 2 - 0.06, 3, (k / 5) * Math.PI + 0.06, Math.PI / 5 - 0.12), { color: JEWELS[(k * 2) % 5], of: "plain", at: place(0, high - wide / 2 + 0.03, out), turn: [0, turn, 0] });
    }
    this.glow(place(0, high * 0.5, 0.5), wide * 2.2, "#7a5fae");
  }
  /** Ivy that climbs up a wall, wide at its foot and thin at the top. */
  ivy(at: Triple, yaw: number, wide: number, high: number, flowers: string | null = null) {
    const { still, random } = this;
    const [s, c] = [Math.sin(yaw), Math.cos(yaw)];
    const light = new Vector3(s, 0.7, c).normalize();
    const face = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw);
    const roll = new Quaternion();
    const [dark, bright] = [new Color("#24583a"), new Color("#86b84f")];
    const count = Math.round(wide * high * 1.5);
    for (let i = 0; i < count; i++) {
      const t = (i + random()) / count;
      const x = (random() - 0.5) * wide * (1 - 0.7 * t) + Math.sin(t * 5 + at[0]) * wide * 0.14;
      const out = 0.1 + random() * 0.2;
      const size = 0.75 + random() * 0.55;
      const tone = dark.clone().lerp(bright, 0.15 + random() * 0.55 + t * 0.2);
      const spot = new Vector3(at[0] + c * x + s * out, at[1] + t * high, at[2] - s * x + c * out);
      still.leaf(i % 3 ? "hedge" : "twig", spot, face.clone().multiply(roll.setFromEuler(new Euler((random() - 0.5) * 0.7, (random() - 0.5) * 0.7, random() * TAU))), size, size, light, tone.clone().multiplyScalar(0.7), tone, 0.012);
      if (flowers && i % 4 === 0) still.add(new IcosahedronGeometry(0.1, 0), { color: flowers, of: "gloss", at: [spot.x + s * 0.2, spot.y, spot.z + c * 0.2] });
    }
  }
  /** A pointed roof that flares at its foot, with a golden ball and a pennant. */
  spire(at: Triple, r: number, high: number, color: string, flag = "#ff8a3d", sides = 20) {
    const { still } = this;
    still.add(turned([[r * 1.16, 0], [r * 0.98, high * 0.1], [r * 0.66, high * 0.36], [r * 0.3, high * 0.7], [0.03, high]], sides), { color, at });
    still.ring(r * 1.13, 0.09, { color: GOLD, at: [at[0], at[1] + 0.02, at[2]], turn: [Math.PI / 2, 0, 0] }, TAU, 20, 4);
    still.ball({ color: GOLD, at: [at[0], at[1] + high + 0.1, at[2]], size: 0.17 + r * 0.03 }, 10).rod(0.045, 0.035, 1.7, { color: GOLD, at: [at[0], at[1] + high + 0.9, at[2]] }, 6);
    still.add(new ConeGeometry(0.34, 1.3, 3), { color: flag, at: [at[0] + 0.68, at[1] + high + 1.35, at[2]], turn: [0, 0, -Math.PI / 2], size: [1, 1, 0.12], sway: 0.09 });
  }
  /** Teeth along the top of a round tower. */
  teeth(at: Triple, r: number, color = HONEY) {
    const count = Math.max(6, Math.round(r * 3.1));
    for (let i = 0; i < count; i++) { const a = (i / count) * TAU; this.still.box((r * TAU) / count / 1.9, 0.85, 0.42, { color, at: [at[0] + Math.sin(a) * r, at[1] + 0.42, at[2] + Math.cos(a) * r], turn: [0, a, 0] }, 0.04, 1); }
  }
  /** A round tower. Stands a little in the ground, so that no gap shows on a slope. */
  tower(at: Triple, r: number, high: number, { roof = null as string | null, roofHigh = r * 2.6, windows = 3, turn = 0, color = HONEY, solid = true, flag = "#ff8a3d", sink = 2.5 } = {}) {
    const [x, y, z] = at;
    const { still } = this;
    still.add(new CylinderGeometry(r * 0.94, r, high + sink, 20, 1, true), { color, at: [x, y + (high - sink) / 2, z] });
    if (sink > 1) still.add(new CylinderGeometry(r * 1.05, r * 1.2, sink + 0.9, 20, 1), { color: FOOT, at: [x, y + (0.9 - sink) / 2, z] });
    still.add(turned([[r * 0.93, -1], [r * 1.14, -0.25], [r * 1.14, 0.2], [0, 0.2]], 20), { color: TRIM, at: [x, y + high, z] });
    still.ring(r * 0.99, 0.13, { color: TRIM, at: [x, y + high * 0.56, z], turn: [Math.PI / 2, 0, 0] }, TAU, 22, 4);
    still.ring(r * 1.0, 0.1, { color: FOOT, at: [x, y + high * 0.3, z], turn: [Math.PI / 2, 0, 0] }, TAU, 24, 4);
    const brackets = Math.round(r * 4);
    for (let i = 0; i < brackets; i++) { const a = (i / brackets) * TAU; still.box(0.26, 0.62, 0.3, { color: TRIM, at: [x + Math.sin(a) * r * 1.0, y + high - 1.05, z + Math.cos(a) * r * 1.0], turn: [0.3, a, 0] }, 0); }
    if (roof) this.spire([x, y + high + 0.15, z], r, roofHigh, roof, flag); else this.teeth([x, y + high + 0.15, z], r * 1.02, color);
    for (let i = 0; i < windows; i++) {
      const a = turn + i * 2.1;
      const up = high * (0.24 + (i / Math.max(1, windows)) * 0.62);
      const out = r * (1 - 0.06 * (up / high)) - 0.1;
      this.window([x + Math.sin(a) * out, y + up, z + Math.cos(a) * out], a, Math.min(0.95, r * 0.34), Math.min(2, r * 0.7));
    }
    if (solid) this.solid(r * 1.12, high + (roof ? roofHigh * 0.7 : 1), at);
  }
  /** A castle wall from one place to another, in the yard's own directions. */
  rampart([x1, z1]: [number, number], [x2, z2]: [number, number], y: number, high: number, thick = 1.5) {
    const long = Math.hypot(x2 - x1, z2 - z1);
    const yaw = Math.atan2(x2 - x1, z2 - z1) - Math.PI / 2;
    const [mx, mz] = [(x1 + x2) / 2, (z1 + z2) / 2];
    const place = (along: number, up: number, out: number): Triple => [mx + Math.cos(yaw) * along + Math.sin(yaw) * out, y + up, mz - Math.sin(yaw) * along + Math.cos(yaw) * out];
    const { still } = this;
    still.add(new BoxGeometry(long, high + 3, thick), { color: HONEY, at: place(0, (high - 3) / 2, 0), turn: [0, yaw, 0] });
    still.add(new BoxGeometry(long, 3.9, thick + 0.5), { color: FOOT, at: place(0, -1.05, 0), turn: [0, yaw, 0] });
    still.box(long, 0.32, thick + 0.5, { color: TRIM, at: place(0, high, 0), turn: [0, yaw, 0] }, 0.05, 1);
    const count = Math.round(long / 1.7);
    for (let i = 0; i < count; i++) for (const s of [-1, 1]) still.add(new BoxGeometry(0.85, 0.85, 0.36), { color: HONEY, at: place(-long / 2 + ((i + 0.5) * long) / count, high + 0.55, s * (thick / 2 + 0.05)), turn: [0, yaw, 0] });
    // Buttresses, with an arrow slit in the outer side between every two.
    const bays = Math.max(1, Math.round(long / 5.6));
    for (let i = 0; i <= bays; i++) for (const s of [-1, 1]) {
      const along = -long / 2 + (i * long) / bays;
      if (i && i < bays) still.box(0.95, high - 1.1, 0.7, { color: HONEY, at: place(along, (high - 1.1) / 2 - 0.4, s * (thick / 2 + 0.28)), turn: [0, yaw, 0] }, 0.05).box(1.15, 0.28, 0.95, { color: TRIM, at: place(along, high - 1.4, s * (thick / 2 + 0.3)), turn: [0, yaw, 0] }, 0);
      if (i < bays) {
        const mid = along + long / bays / 2;
        still.box(0.2, 1.6, 0.08, { color: "#453a55", of: "plain", at: place(mid, high * 0.56, s * (thick / 2 + 0.02)), turn: [0, yaw, 0] }, 0).box(0.62, 0.2, 0.08, { color: "#453a55", of: "plain", at: place(mid, high * 0.6, s * (thick / 2 + 0.02)), turn: [0, yaw, 0] }, 0.02);
        still.box(0.95, 0.16, 0.2, { color: TRIM, at: place(mid, high * 0.56 - 0.98, s * (thick / 2 + 0.06)), turn: [0, yaw, 0] }, 0);
      }
    }
    // A darker course of stone along the foot of the parapet.
    still.box(long, 0.22, thick + 0.34, { color: FOOT, at: place(0, high - 0.36, 0), turn: [0, yaw, 0] }, 0.04);
    this.wall([x1, z1], [x2, z2], thick / 2 + 0.25, y - this.still.base.elements[13] + high + 1);
  }
  /** A lamp on a post. */
  lamp(x: number, z: number, y = terrain(x, z)) {
    const { still, lit } = this;
    const keep = still.base;
    still.base = lit.base = facing(x, y, z);
    still.rod(0.16, 0.1, 0.4, { color: BEAM, of: "iron", at: [0, 0.2, 0] }, 8).rod(0.06, 0.05, 2.7, { color: BEAM, of: "iron", at: [0, 1.5, 0] }, 7);
    this.lantern([0, 2.85, 0], 0.9);
    this.pools.push({ x, z, r: 5.4 });
    this.stage.solids.push({ x, z, r: 0.22, top: y + 3.4 });
    still.base = lit.base = keep;
  }
  lantern(at: Triple, size = 1) {
    const [x, y, z] = at;
    this.glow([x, y + 0.26 * size, z], 2.9 * size);
    this.lit.add(new CylinderGeometry(0.24 * size, 0.17 * size, 0.46 * size, 6), { color: GLOW, top: "#fff4d0", at: [x, y + 0.26 * size, z], of: "plain" });
    this.still.rod(0.2 * size, 0.2 * size, 0.06 * size, { color: GOLD, at: [x, y, z] }, 6).cone(0.32 * size, 0.28 * size, { color: VIOLET, at: [x, y + 0.63 * size, z] }, 6);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + TAU / 12; this.still.bar([x + Math.sin(a) * 0.17 * size, y, z + Math.cos(a) * 0.17 * size], [x + Math.sin(a) * 0.25 * size, y + 0.5 * size, z + Math.cos(a) * 0.25 * size], 0.018 * size, { color: GOLD }); }
  }
}

/* ---- Small things ---- */
/** The face of a flower: petals around a middle, looking up. */
export function petals(r: number) {
  const face = new CircleGeometry(r, 10).rotateX(-Math.PI / 2);
  const p = face.attributes.position;
  for (let i = 1; i < p.count; i++) if (i % 2) p.setXYZ(i, p.getX(i) * 0.5, 0.012, p.getZ(i) * 0.5); else p.setY(i, r * 0.3);
  face.computeVertexNormals();
  return face;
}
/** A handful of flowers with leaves between them, over a patch this wide and deep. */
export function posy(kit: Kit, random: () => number, at: Triple, wide: number, deep: number, count: number, colors: readonly string[]) {
  const up = new Vector3(0, 1, 0);
  const [dark, bright] = [new Color("#2f6b45"), new Color("#8fc25c")];
  for (let i = 0; i < count; i++) {
    const [x, z] = [at[0] + (random() - 0.5) * wide, at[2] + (random() - 0.5) * deep];
    const high = 0.2 + random() * 0.24;
    const s = 0.11 + random() * 0.06;
    if (i % 2 === 0) kit.leaf("tuft", new Vector3(x, at[1] - 0.05, z), new Quaternion().setFromAxisAngle(up, random() * TAU), 0.75, 0.34 + random() * 0.14, up, dark, bright, 0.012, false, false);
    kit.add(petals(s), { color: colors[i % colors.length], of: "gloss", at: [x, at[1] + high, z], turn: [0.25 + random() * 0.4, random() * TAU, 0], sway: 0.012 });
    kit.add(new CircleGeometry(s * 0.34, 5).rotateX(-Math.PI / 2), { color: "#ffc93a", of: "gloss", at: [x, at[1] + high + 0.022, z], turn: [0.25, 0, 0], sway: 0.012 });
  }
}
/** A row of books on a shelf, `long` meters wide. */
export function shelfOfBooks(kit: Kit, random: () => number, at: Triple, long: number, yaw = 0) {
  const COLORS = ["#a8324a", "#2f6fb0", "#2f8a5f", "#d9912e", "#6a45b0", "#c25a2e", "#1d7f86", "#8a2f6a"];
  for (let x = -long / 2 + 0.08; x < long / 2 - 0.08;) {
    const [wide, high] = [0.1 + random() * 0.1, 0.5 + random() * 0.22];
    if (random() > 0.09) kit.add(new BoxGeometry(wide * 0.94, high, 0.34), { color: COLORS[Math.floor(random() * COLORS.length)], at: [at[0] + Math.cos(yaw) * (x + wide / 2), at[1] + high / 2, at[2] - Math.sin(yaw) * (x + wide / 2)], turn: [0, yaw, random() < 0.1 ? 0.14 : 0], of: "gloss" });
    x += wide;
  }
}
/** A closed or open book lying flat, about a meter wide. */
export function bigBook(open: boolean, cover: string) {
  const kit = new Kit();
  if (open) {
    for (const s of [-1, 1]) {
      kit.box(0.62, 0.05, 0.86, { color: cover, of: "gloss", at: [s * 0.31, 0.03, 0], turn: [0, 0, s * 0.1] }, 0.02, 1).box(0.56, 0.1, 0.78, { color: "#fff3d6", at: [s * 0.29, 0.1, 0], turn: [0, 0, s * 0.12] }, 0.03);
      for (let i = 0; i < 5; i++) kit.box(0.4, 0.008, 0.04, { color: "#8a6a4a", at: [s * 0.3, 0.165 + 0.008, -0.27 + i * 0.13], turn: [0, 0, s * 0.12] }, 0.002, 1);
    }
  } else {
    kit.box(0.66, 0.06, 0.9, { color: cover, of: "gloss", at: [0, 0.03, 0] }, 0.02, 1).box(0.6, 0.16, 0.82, { color: "#fff3d6", at: [0.01, 0.13, 0] }, 0.02, 1).box(0.66, 0.06, 0.9, { color: cover, of: "gloss", at: [0, 0.23, 0] }, 0.02, 1).box(0.07, 0.24, 0.9, { color: cover, of: "gloss", at: [-0.33, 0.13, 0] }, 0.03, 1);
    for (const z of [-0.38, 0.38]) kit.box(0.7, 0.29, 0.07, { color: GOLD, at: [0, 0.13, z] }, 0.02, 1);
    kit.add(starGeometry(0.2, 0.05).rotateX(-Math.PI / 2), { color: GOLD, at: [0, 0.27, 0] });
    kit.box(0.16, 0.2, 0.12, { color: GOLD, at: [0.36, 0.14, 0] }, 0.03);
  }
  return kit;
}
/** The two halves of a treasure chest, about 1.3 meters wide, with its front on +z. The lid turns around its back edge. */
export function chestKits(wood: string, metal = GOLD) {
  const base = new Kit();
  base.box(1.3, 0.62, 0.86, { color: wood, of: "wood", at: [0, 0.36, 0] }, 0.05).box(1.36, 0.1, 0.92, { color: metal, at: [0, 0.08, 0] }, 0.03, 1).box(1.36, 0.08, 0.92, { color: metal, at: [0, 0.65, 0] }, 0.03, 1);
  for (const x of [-0.45, 0.45]) base.box(0.12, 0.66, 0.92, { color: metal, at: [x, 0.36, 0] }, 0.03, 1);
  for (const x of [-0.55, 0.55]) for (const z of [-0.34, 0.34]) base.ball({ color: metal, at: [x, 0.05, z], size: 0.09 }, 8);
  const lid = new Kit();
  lid.add(new CylinderGeometry(0.43, 0.43, 1.3, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), { color: wood, of: "wood", at: [0, 0, 0.43], size: [1, 0.85, 1] });
  for (const x of [-0.45, 0.45, -0.62, 0.62]) lid.add(new CylinderGeometry(0.455, 0.455, 0.11, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), { color: metal, at: [x, 0, 0.43], size: [1, 0.86, 1] });
  lid.box(0.26, 0.34, 0.1, { color: metal, at: [0, -0.04, 0.88] }, 0.04).ball({ color: "#3a2a20", at: [0, -0.03, 0.93], size: [0.045, 0.06, 0.02] }, 8);
  return { base, lid };
}
/** A mushroom as tall as a house. */
export function mushroom(yard: Yard, x: number, z: number, high: number, cap: string, spots: string, glow: boolean) {
  const { still, lit, random } = yard;
  yard.at(x, z, random() * TAU);
  const r = high * 0.52;
  still.add(turned([[high * 0.17, -0.5], [high * 0.13, high * 0.2], [high * 0.1, high * 0.55], [high * 0.14, high * 0.78]], 14), { color: "#efe0c8", of: "plain" });
  still.add(turned([[0, high * 0.7], [r * 0.6, high * 0.7], [r * 0.98, high * 0.72], [r, high * 0.77], [r * 0.86, high * 0.92], [r * 0.5, high * 1.06], [0.01, high * 1.11]], 22), { color: cap, of: "gloss" });
  for (let i = 0; i < 9; i++) {
    const [a, up] = [i * 2.4, 0.25 + ((i * 0.37) % 0.7)];
    const out = r * Math.cos(up * 1.4) * 0.97;
    (glow ? lit : still).ball({ color: spots, at: [Math.sin(a) * out, high * (0.77 + 0.33 * Math.sin(up * 1.35)), Math.cos(a) * out], size: [high * 0.07, high * 0.045, high * 0.07], of: "plain" }, 8);
  }
  if (glow) yard.glow([0, high * 0.8, 0], high * 1.5, new Color(spots).lerp(new Color(cap), 0.5).multiplyScalar(0.6).getStyle());
  if (glow) lit.ring(r * 0.55, high * 0.02, { color: spots, at: [0, high * 0.69, 0], turn: [Math.PI / 2, 0, 0], of: "plain" }, TAU, 20, 5);
  yard.solid(high * 0.17, high * 0.8);
}
export const hue = (color: string, dark: number) => `#${new Color(color).multiplyScalar(dark).getHexString()}`;
export { SphereGeometry, type Surface };
