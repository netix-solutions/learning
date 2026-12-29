import { BoxGeometry, Color, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, OctahedronGeometry, SphereGeometry, TorusGeometry, Vector3, type Object3D } from "three";
import { puffs } from "../park/build";
import { TAU, type Triple } from "../park/kit";
import { Kit } from "./kit";
import { playSound } from "../sound";
import { BELL, FOUNTAIN, LANTERN, library, SCOPE, STONES } from "./castle";
import { BLOWER } from "./fun";
import { isles, makeWavy } from "./isles";
import { BRIDGES, ISLAND, KEEP, terrain } from "./ground";
import { BEAM, chestKits, bigBook, FOOT, GLOW, GOLD, HONEY, mushroom, OAK, posy, ROCK, starGeometry, TEAL, TRIM, turned, VIOLET, pane, type Yard } from "./parts";
import { BOOKS, CHESTS, TREASURES, type Treasure } from "./spells";

/** Something a spell can hit. `root` stands with its feet on its place. */
export type Thing = { root: Object3D; r: number; tall: number; kind: "target" | "dummy" | "prop" | "creature" | "wizard" | "lamp" | "bubble"; hit?: () => void;
  /** Takes hold of somebody who moves by themselves: lifted, turned, tilted and grown. Called without anything, it lets go. */
  pose?: (lift?: number, turn?: number, tilt?: number, size?: number) => void };
/** Something to use from close by. */
export type Spot = { id: string; label: string; at: Vector3; reach: number; /** Where a finger can touch it, and how big that is. */ mid: Vector3; size: number };
export type Pad = { x: number; z: number; r: number; y: number; power: number; on: () => void };

export type Places = {
  things: Thing[];
  spots: Spot[];
  /** Little things that nobody sees from afar. */
  small: Object3D[];
  /** Round places that throw a walker into the air, or make a sound. */
  pads: Pad[];
  treasures: Map<string, { info: Treasure; root: Group; open(on: boolean, now?: boolean): void; shake(): void }>;
  dragon: { root: Group; body: Group; wings: Group[]; head: Group; tail: Group };
  wavy: ReturnType<typeof makeWavy>;
  /** Lights this many of the crystals around the fountain. */
  crystals(count: number): void;
  wake(id: string): void;
  advance(time: number, dt: number, near: Vector3): void;
};

export function* places(yard: Yard): Generator<void, Places> {
  const { stage, random, group } = yard;
  const things: Thing[] = [];
  const spots: Spot[] = [];
  const pads: Pad[] = [];
  const small: Object3D[] = [];
  const ticks: ((time: number, dt: number, near: Vector3) => void)[] = [];
  const wakes: Record<string, () => void> = {};
  const spot = (id: string, label: string, at: Vector3, reach: number, mid = at.clone().setY(at.y + 1.2), size = 1.6) => { const made = { id, label, at, reach, mid, size }; spots.push(made); return made; };

  /* ---- The fountain and its crystals ---- */
  {
    yard.at(FOUNTAIN.x, FOUNTAIN.z);
    const { still } = yard;
    still.add(turned([[3.1, -0.3], [3.15, 0.75], [2.95, 0.85], [2.75, 0.75], [2.7, 0.2], [0, 0.2]], 36), { color: TRIM });
    still.add(turned([[0.5, 0], [0.36, 0.9], [0.3, 1.6], [1.25, 2], [1.3, 2.12], [0.2, 2.05], [0.2, 2.9], [0.62, 3.1], [0, 3.05]], 28), { color: TRIM });
    still.add(starGeometry(0.75, 0.22), { color: GOLD, at: [0, 4, 0] });
    const wet = new MeshBasicMaterial({ color: "#7fdcf0", transparent: true, opacity: 0.62, depthWrite: false });
    const pool = new Kit();
    pool.add(new CylinderGeometry(2.74, 2.74, 0.02, 32), { color: "#ffffff", at: [0, 0.62, 0] }).add(new CylinderGeometry(1.2, 1.2, 0.02, 26), { color: "#ffffff", at: [0, 2.08, 0] });
    const mesh = pool.mesh(wet);
    group.add(mesh);
    mesh.position.copy(yard.world([0, 0, 0]));
    const drops = new Kit();
    drops.add(new IcosahedronGeometry(0.085, 0), { color: "#d9f6ff", of: "gloss" });
    const spray = drops.many(new MeshBasicMaterial({ color: "#e2f8ff" }), 72);
    const mid = yard.world([0, 0, 0]);
    let glee = 0;
    wakes.fountain = () => { glee = 5; playSound("splash"); };
    ticks.push((time, dt, near) => {
      spray.visible = near.distanceToSquared(mid) < 3600;
      if (!spray.visible) return;
      glee = Math.max(0, glee - dt);
      for (let i = 0; i < 72; i++) {
        const t = (time * 0.75 + i * 0.618) % 1;
        const a = i * 2.39996;
        const wide = (i % 3 ? 2.1 : 0.9) * (glee ? 1.15 : 1);
        const up = (i % 3 ? 2.1 : 3.1) + (4 * t * (1 - t)) * (glee ? 3.4 : 1.1) - t * (i % 3 ? 1.5 : 1);
        spray.setMatrixAt(i, put.makeTranslation(mid.x + Math.sin(a) * wide * (0.12 + t), mid.y + up, mid.z + Math.cos(a) * wide * (0.12 + t)));
      }
      spray.instanceMatrix.needsUpdate = true;
    });
    spray.frustumCulled = false;
    group.add(spray);
    yard.solid(3, 4);
    spot("fountain", "Splash", mid.clone(), 5.2, mid.clone().setY(mid.y + 1.6), 2.4);
  }
  const gems = Array.from({ length: CHESTS.length }, (_, i) => {
    const a = ((i + 0.5) / CHESTS.length) * TAU;
    const [x, z] = [FOUNTAIN.x + Math.sin(a) * 5.6, FOUNTAIN.z + Math.cos(a) * 5.6];
    yard.at(x, z, a);
    yard.still.add(turned([[0.45, -0.2], [0.42, 0.15], [0.24, 0.3], [0.2, 0.95], [0.38, 1.1], [0.38, 1.2], [0, 1.2]], 14), { color: TRIM });
    yard.solid(0.42, 2);
    return yard.world([0, 1.85, 0]);
  });
  const crystal = new InstancedMesh(new OctahedronGeometry(0.36).scale(1, 1.6, 1), new MeshBasicMaterial({ toneMapped: false }), gems.length);
  gems.forEach((at, i) => { crystal.setMatrixAt(i, put.makeTranslation(at.x, at.y, at.z)); crystal.setColorAt(i, tone.set("#8d86a6")); });
  group.add(crystal);
  let lit = 0;
  const COLORS = ["#ff7ab8", "#ffd23f", "#5fd0ff", "#7df0a0", "#c79bff", "#ff9a55", "#6fe8e0", "#fff2b8"];
  ticks.push((time, dt, near) => {
    crystal.visible = near.distanceToSquared(gems[0]) < 4900;
    if (!crystal.visible) return;
    gems.forEach((at, i) => crystal.setMatrixAt(i, put.makeRotationY(time * (i < lit ? 1.4 : 0.15) + i).setPosition(at.x, at.y + (i < lit ? 0.1 + Math.sin(time * 1.8 + i) * 0.1 : 0), at.z)));
    crystal.instanceMatrix.needsUpdate = true;
  });
  yard.settle();
  yield;

  /* ---- Stones that sing, a bell and a telescope ---- */
  {
    const notes = [0.8, 0.9, 1.01, 1.07, 1.2, 1.35, 1.5, 1.5];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const [x, z] = [STONES.x + Math.sin(a) * 3.1, STONES.z + Math.cos(a) * 3.1];
      yard.at(x, z);
      const kit = new Kit();
      kit.add(new CylinderGeometry(0.98, 1.05, 0.24, 22), { color: COLORS[i], of: "gloss" }).add(starGeometry(0.5, 0.05).rotateX(-Math.PI / 2), { color: "#fffdf0", at: [0, 0.13, 0] });
      const stone = yard.piece(kit, yard.world([0, 0.06, 0]));
      small.push(stone);
      let pressed = 0;
      pads.push({ x, z, r: 1, y: terrain(x, z), power: 0, on: () => { pressed = 1; playSound("bell", notes[i]); } });
      ticks.push((_t, dt) => { pressed = Math.max(0, pressed - dt * 2.4); stone.position.y = terrain(x, z) + 0.06 - pressed * 0.12; });
    }
    yard.at(BELL.x, BELL.z, 0.9);
    for (const s of [-1, 1]) yard.still.bar([s * 1.5, 0, 0.6], [s * 1.1, 3.6, 0], 0.13, { color: OAK, of: "wood" }).bar([s * 1.5, 0, -0.6], [s * 1.1, 3.6, 0], 0.13, { color: OAK, of: "wood" });
    yard.still.box(2.8, 0.24, 0.3, { color: OAK, at: [0, 3.6, 0] }, 0.04).box(3.6, 0.14, 1.6, { color: TEAL, at: [0, 4.1, 0], turn: [0, 0, 0] }, 0.05);
    const kit = new Kit();
    kit.add(turned([[0.78, -1.5], [0.7, -1.35], [0.5, -0.8], [0.42, -0.35], [0.2, -0.1], [0, -0.08]], 24), { color: GOLD }).ball({ color: BEAM, at: [0, -1.5, 0], size: 0.17 }, 10);
    const bell = yard.piece(kit, yard.world([0, 3.5, 0]), 0.9);
    yard.solid(1.5, 4);
    let swing = 0;
    let beat = 0;
    wakes.bell = () => { swing = 3.4; beat = 0; };
    ticks.push((_t, dt) => {
      if (swing <= 0) return;
      swing = Math.max(0, swing - dt);
      beat -= dt;
      if (beat <= 0 && swing > 0.5) { beat = 0.75; playSound("bell", 0.8); }
      bell.rotation.x = Math.sin(swing * 8.4) * swing * 0.17;
    });
    spot("bell", "Ring", yard.world([0, 0, 0]), 3.6, yard.world([0, 2.4, 0]), 1.4);
    yard.at(SCOPE.x, SCOPE.z, 0.5);
    yard.still.add(turned([[1.5, -0.3], [1.5, 0.25], [1.3, 0.32], [0, 0.32]], 26), { color: TRIM });
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; yard.still.bar([Math.sin(a) * 0.8, 0.3, Math.cos(a) * 0.8], [0, 1.7, 0], 0.07, { color: OAK, of: "wood" }); }
    yard.still.bar([0.5, 1.25, 0.95], [-0.75, 2.6, -1.3], 0.2, { color: VIOLET, of: "gloss" }).bar([-0.72, 2.56, -1.24], [-1, 2.86, -1.74], 0.27, { color: GOLD }).bar([0.48, 1.27, 0.9], [0.62, 1.12, 1.16], 0.14, { color: GOLD });
    yard.solid(1.1, 2.5);
    spot("scope", "Look", yard.world([0.6, 0, 1.6]), 2.8, yard.world([0, 1.8, 0]), 1.3);
  }
  const books = library(yard);
  small.push(books.group);
  ticks.push((time, dt, near) => { if (Math.hypot(near.x, near.z + 63) < 26) books.advance(time, dt); });
  wakes.globe = () => { books.whirl(); playSound("whoosh", 1.2); };
  spot("globe", "Spin", new Vector3(5.6, KEEP.y, -68.6), 3.2, new Vector3(5.6, KEEP.y + 1.8, -68.6), 1.2);
  // A ring of light that lifts a visitor up to the great lantern, and one that brings them down.
  for (const [id, label, x, y, z] of [["lift", "Go up", LANTERN.x + 5, KEEP.y, LANTERN.z + 6.6], ["drop", "Go down", LANTERN.x - 1.2, LANTERN.y, LANTERN.z + 4.9]] as const) {
    yard.at(x, z, 0, y);
    yard.still.add(new CylinderGeometry(1.25, 1.35, 0.16, 28), { color: TRIM, at: [0, 0.05, 0] });
    yard.lit.ring(1.05, 0.06, { color: "#8ff0ff", at: [0, 0.16, 0], turn: [Math.PI / 2, 0, 0], of: "plain" }, TAU, 30, 5).add(starGeometry(0.6, 0.03).rotateX(-Math.PI / 2), { color: "#e9fdff", at: [0, 0.15, 0], of: "plain" });
    spot(id, label, new Vector3(x, y, z), id === "lift" ? 2.2 : 1.7, new Vector3(x, y + 0.6, z), 1.4);
  }
  yard.settle();
  yield;

  /* ---- The village ---- */
  const HOUSES: { x: number; z: number; yaw: number; roof: string; wall: string; sign?: string; id?: string; wide?: number }[] = [
    { x: 10.5, z: 47, yaw: -Math.PI / 2, roof: VIOLET, wall: "#f3dfc0", sign: "SPELLS", id: "shop-spell", wide: 8 },
    { x: -10.5, z: 47, yaw: Math.PI / 2, roof: TEAL, wall: "#ecd3dc", sign: "ROBES & HATS", id: "shop-robe", wide: 8 },
    { x: 10.8, z: 36, yaw: -Math.PI / 2, roof: "#a8433a", wall: "#dfe6d2", sign: "WANDS & BROOMS", id: "shop-wand", wide: 7.4 },
    { x: -10.8, z: 36.5, yaw: Math.PI / 2, roof: "#c07a2e", wall: "#f1e2bb" },
    { x: 13, z: 58, yaw: -1.9, roof: TEAL, wall: "#f1e2bb" },
    { x: -13.4, z: 58.5, yaw: 1.9, roof: "#a8433a", wall: "#d6e2ec" },
    { x: -27, z: 52, yaw: 2.4, roof: VIOLET, wall: "#f3dfc0" },
  ];
  const chimneys: Vector3[] = [];
  for (const [i, { x, z, yaw, roof, wall, sign, id, wide = 6.4 }] of HOUSES.entries()) {
    yard.at(x, z, yaw);
    const { still, lit } = yard;
    const deep = 5.6;
    still.box(wide + 0.3, 1.4, deep + 0.3, { color: FOOT, at: [0, 0.1, 0] }, 0.1, 1);
    still.box(wide, 3.6, deep, { color: wall, of: "plain", at: [0, 2.2, 0] }, 0.06, 1);
    // The upper floor hangs out over the street, the way old houses do.
    still.box(wide + 0.9, 2.7, deep + 0.9, { color: wall, of: "plain", at: [0, 5.1, 0.1] }, 0.06, 1);
    const beam = (a: Triple, size: Triple, turn = 0) => still.box(...size, { color: BEAM, at: a, turn: [0, 0, turn] }, 0.03, 1);
    for (const s of [-1, 1]) for (const f of [-1, 1]) { beam([s * (wide / 2 - 0.1), 2.2, f * (deep / 2)], [0.26, 3.6, 0.26]); beam([s * (wide / 2 + 0.36), 5.1, 0.1 + f * (deep / 2 + 0.42)], [0.26, 2.7, 0.24]); }
    for (const y of [3.86, 6.4]) beam([0, y, deep / 2 + 0.56], [wide + 1.1, 0.26, 0.22]);
    for (const s of [-1, 1]) beam([s * wide * 0.33, 5.1, deep / 2 + 0.56], [0.18, 2.9, 0.14], s * 0.62);
    // A tall roof that leans a little, each house its own way.
    const tilt = (i % 2 ? 1 : -1) * 0.05;
    const base = still.base.clone();
    still.base = lit.base = base.clone().multiply(new Matrix4().makeRotationZ(tilt)).multiply(new Matrix4().makeTranslation(0, 6.45, 0));
    const roofing = turned([[4.9, -0.1], [4.15, 0.55], [2.5, 2.7], [1.2, 5], [0.05, 7.2]], 4).rotateY(Math.PI / 4);
    roofing.computeVertexNormals();
    still.add(roofing, { color: roof, of: "slate", size: [(wide + 2) / 6.95, 1, (deep + 2) / 6.95] });
    still.ball({ color: GOLD, at: [0, 7.3, 0], size: 0.2 }, 10).add(starGeometry(0.42, 0.1), { color: GOLD, at: [0, 8, 0] });
    still.box(0.9, 3.4, 0.9, { color: "#b0654a", of: "brick", at: [wide * 0.3, 3, -0.9] }, 0.04, 1).box(1.15, 0.25, 1.15, { color: FOOT, at: [wide * 0.3, 4.75, -0.9] }, 0.04, 1);
    // A little window that looks out of the roof.
    still.box(1.5, 1.7, 1.6, { color: wall, of: "plain", at: [0, 1.5, 2.2] }, 0.05, 1).cone(1.45, 1.4, { color: roof, of: "slate", at: [0, 3, 2.2], turn: [0, Math.PI / 4, 0] }, 4);
    yard.window([0, 0.95, 3], 0, 0.7, 1.2);
    still.base = lit.base = base;
    still.add(pane(1.5, 2.7, 0.18), { color: OAK, at: [0, 0.7, deep / 2 - 0.02] }).ball({ color: GOLD, at: [0.5, 1.9, deep / 2 + 0.22], size: 0.09 }, 8).box(2.2, 0.35, 1, { color: TRIM, at: [0, 0.35, deep / 2 + 0.5] }, 0.05, 1);
    for (const s of [-1, 1]) {
      yard.window([s * wide * 0.33, 1.25, deep / 2], 0, 1.3, 1.9);
      yard.window([s * wide * 0.27, 4.4, deep / 2 + 0.54], 0, 0.85, 1.5);
      still.box(1.5, 0.3, 0.45, { color: OAK, at: [s * wide * 0.33, 1.05, deep / 2 + 0.3] }, 0.04, 1);
      posy(still, random, [s * wide * 0.33, 1.2, deep / 2 + 0.34], 1.3, 0.3, 12, [["#ff7fb0", "#ffffff"], ["#ffd23f", "#ff9a6a"], ["#b48bf0", "#ffb3d4"]][i % 3]);
    }
    yard.lantern([1.15, 3, deep / 2 + 0.75], 0.9);
    // The other three sides have windows, beams and climbing plants too.
    for (const s of [-1, 1]) {
      const out = (s * wide) / 2;
      const turn = (s * Math.PI) / 2;
      yard.window([out, 1.3, -0.9], turn, 1.1, 1.8);
      yard.window([out + s * 0.45, 4.4, 1.1], turn, 0.85, 1.5);
      yard.window([out + s * 0.45, 4.4, -1.1], turn, 0.85, 1.5);
      beam([out + s * 0.46, 3.86, 0.1], [0.2, 0.26, deep + 1.1]);
      beam([out + s * 0.46, 6.4, 0.1], [0.2, 0.26, deep + 1.1]);
      beam([out + s * 0.03, 2.2, 0.5], [0.12, 3.6, 0.2]);
      still.box(0.14, 3, 0.18, { color: BEAM, at: [out + s * 0.44, 5.1, 2.3], turn: [s * 0.62, 0, 0] }, 0.03).box(0.14, 3, 0.18, { color: BEAM, at: [out + s * 0.44, 5.1, -2.1], turn: [s * -0.62, 0, 0] }, 0.03);
      if ((i + (s > 0 ? 1 : 0)) % 2) yard.ivy([out + s * 0.08, 0.6, 1.7], turn, 1.6, 3.1, ["#ffb3d4", null, "#ffe07a"][i % 3]);
      yard.window([s * wide * 0.27, 1.3, -deep / 2], Math.PI, 1, 1.7);
      yard.window([s * wide * 0.27, 4.4, -deep / 2 - 0.35], Math.PI, 0.85, 1.5);
    }
    for (const y of [3.86, 6.4]) beam([0, y, -deep / 2 - 0.36], [wide + 1.1, 0.26, 0.2]);
    beam([0, 2.2, -deep / 2 - 0.02], [0.2, 3.6, 0.14]);
    chimneys.push(yard.world([wide * 0.3 + (i % 2 ? -1 : 1) * 0.5, 11.4, -0.9]));
    // What people leave beside their doors.
    if (i % 2) {
      still.box(0.8, 0.7, 0.8, { color: OAK, at: [-wide / 2 + 0.7, 0.35, deep / 2 + 0.8] }, 0.04).box(0.6, 0.55, 0.6, { color: BEAM, at: [-wide / 2 + 0.6, 0.98, deep / 2 + 0.75], turn: [0, 0.4, 0] }, 0.04);
      yard.solid(0.6, 1.2, [-wide / 2 + 0.7, 0, deep / 2 + 0.8]);
    } else {
      still.rod(0.3, 0.42, 0.7, { color: "#b0654a", of: "brick", at: [-1.3, 0.4, deep / 2 + 0.75] }, 12);
      puffs(still, random, [-1.3, 1.15, deep / 2 + 0.75], 0.5, 0.55, "#2f6b45", "#8fc25c", 0.012, 2, "hedge");
      yard.solid(0.45, 1.3, [-1.3, 0, deep / 2 + 0.75]);
    }
    if (sign) {
      const back = { "shop-spell": "#3f2a86", "shop-robe": "#11646f", "shop-wand": "#7c2a26" }[id!]!;
      yard.sign(sign, 4.6, 0.95, back, "#ffe08a", [0, 3.75, deep / 2 + 0.98]);
      still.box(4.8, 1.15, 0.12, { color: GOLD, at: [0, 3.75, deep / 2 + 0.9] }, 0.04, 1);
      // A striped awning.
      for (let k = 0; k < 8; k++) still.box(wide / 8, 0.08, 1.7, { color: k % 2 ? "#fff3dc" : back, of: "plain", at: [-wide / 2 + ((k + 0.5) * wide) / 8, 3.05, deep / 2 + 1.05], turn: [0.32, 0, 0] }, 0.02, 1);
      spot(id!, "Shop", yard.world([0, 0, deep / 2 + 2]), 3, yard.world([0, 1.9, deep / 2]), 1.9);
    }
    yard.wall([-(wide - deep) / 2 - 0.3, 0], [(wide - deep) / 2 + 0.3, 0], deep / 2 + 0.35, 13.5);
    if (i % 3 === 2) { yard.settle(); yield; }
  }
  for (const z of [61, 53, 41.6, 31.4]) for (const x of [-4.6, 4.6]) yard.lamp(x, z);
  for (const [x, z] of [[-4.4, 8], [4.4, 8], [-4.6, -4], [4.6, -4], [-4.6, -14], [4.6, -14], [30, 33], [-26, 32], [54, 4]]) yard.lamp(x, z);
  // Smoke curls out of every chimney.
  {
    const puff = new Kit();
    puff.add(new IcosahedronGeometry(1, 1), { color: "#ffffff", of: "plain" });
    const EACH = 5;
    const smoke = puff.many(new MeshBasicMaterial({ color: "#f3e6fa", transparent: true, opacity: 0.42, depthWrite: false }), chimneys.length * EACH);
    group.add(smoke);
    ticks.push((time, dt, near) => {
      smoke.visible = near.z > -20;
      if (!smoke.visible) return;
      chimneys.forEach((top, i) => { for (let k = 0; k < EACH; k++) { const t = (time * 0.13 + k / EACH + i * 0.37) % 1; const s = (0.2 + t * 0.75) * Math.min(1, t * 6) * Math.min(1, (1 - t) * 3); smoke.setMatrixAt(i * EACH + k, put.makeScale(s, s * 0.85, s).setPosition(top.x + Math.sin(t * 5 + i + k) * 0.35 + t * 1.6, top.y + t * 4.6, top.z + Math.cos(t * 4 + k) * 0.3)); } });
      smoke.instanceMatrix.needsUpdate = true;
    });
  }
  // Signposts where paths meet.
  for (const [x, z, arms] of [[3.6, 26.9, [["CASTLE", Math.PI / 2, 2.5], ["MEADOW", 0, 2.05], ["DRAGON", 0, 1.6]]], [3.4, -9.6, [["CASTLE", Math.PI / 2, 2.5], ["FOREST", 0, 2.05], ["LAKE", 0, 1.6]]]] as const) {
    yard.at(x, z);
    yard.still.rod(0.11, 0.08, 3, { color: BEAM, of: "bark", at: [0, 1.5, 0] }, 7).ball({ color: GOLD, at: [0, 3.05, 0], size: 0.13 }, 8);
    arms.forEach(([words, , y], k) => {
      const side = k === 1 ? 1 : k === 2 ? -1 : 0;
      const to: Triple = [side * 0.62, y, 0.1];
      yard.still.box(1.5, 0.38, 0.08, { color: OAK, at: to }, 0.03);
      if (side) yard.still.add(new ConeGeometry(0.27, 0.3, 4), { color: OAK, at: [side * 1.5, y, 0.1], turn: [0, 0, (-side * Math.PI) / 2], size: [1, 1, 0.2] }); else yard.still.add(new ConeGeometry(0.27, 0.3, 4), { color: OAK, at: [0, y + 0.33, 0.1], size: [1, 1, 0.2] });
      yard.sign(words, 1.42, 0.32, "#8f5e36", "#ffe9b8", [to[0], y, 0.15]);
      yard.sign(words, 1.42, 0.32, "#8f5e36", "#ffe9b8", [to[0], y, 0.05], Math.PI);
    });
    yard.solid(0.2, 3);
  }
  // A market stall with fruit, and a cart full of flowers.
  {
    yard.at(-4.9, 45.6, Math.PI / 2 - 0.25);
    const { still } = yard;
    still.box(2.6, 0.9, 1.1, { color: OAK, at: [0, 0.45, 0] }, 0.04);
    for (const s of [-1, 1]) still.rod(0.06, 0.06, 2.6, { color: BEAM, at: [s * 1.2, 1.3, -0.45] }, 6).rod(0.06, 0.06, 2.3, { color: BEAM, at: [s * 1.2, 1.15, 0.5] }, 6);
    for (let k = 0; k < 7; k++) still.box(0.4, 0.07, 1.6, { color: k % 2 ? "#fff3dc" : "#d9508f", of: "plain", at: [-1.2 + k * 0.4, 2.52, 0.02], turn: [0.3, 0, 0] }, 0.02);
    for (const [bx, color] of [[-0.85, "#e0483f"], [0, "#ffb03f"], [0.85, "#8ac34a"]] as const) {
      still.box(0.74, 0.2, 0.85, { color: BEAM, at: [bx, 0.98, 0.05], turn: [0.16, 0, 0] }, 0.03);
      for (let k = 0; k < 12; k++) still.add(new SphereGeometry(0.1, 7, 5), { color, of: "gloss", at: [bx - 0.24 + (k % 4) * 0.16, 1.12 - Math.floor(k / 4) * 0.04, -0.2 + Math.floor(k / 4) * 0.23] });
    }
    yard.solid(1.35, 2.6);
    yard.at(5, 34.4, -1.9);
    still.base = yard.still.base;
    still.box(1.9, 0.6, 1.05, { color: "#3f6fa8", of: "wood", at: [0, 0.75, 0] }, 0.05).bar([-0.9, 0.7, 0.3], [-1.9, 0.95, 0.3], 0.045, { color: OAK, of: "wood" }).bar([-0.9, 0.7, -0.3], [-1.9, 0.95, -0.3], 0.045, { color: OAK, of: "wood" });
    for (const s of [-1, 1]) { still.ring(0.42, 0.06, { color: BEAM, at: [0.3, 0.45, s * 0.62] }, TAU, 16, 5); for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI; still.bar([0.3 - Math.sin(a) * 0.4, 0.45 - Math.cos(a) * 0.4, s * 0.62], [0.3 + Math.sin(a) * 0.4, 0.45 + Math.cos(a) * 0.4, s * 0.62], 0.03, { color: OAK }); } }
    posy(still, random, [0, 1.04, 0], 1.7, 0.85, 36, ["#ff8fc0", "#ffe07a", "#b79bff", "#ffffff"]);
    yard.solid(0.95, 1.4);
  }
  yard.settle();
  // Flags across the lane.
  yard.at(0, 0, 0, 0);
  for (const z of [53, 41.6]) for (let k = 0; k < 17; k++) { const t = (k + 0.5) / 17; const x = -7.2 + t * 14.4; const up = (n: number) => terrain(0, z) + 6.1 - Math.sin(n * Math.PI) * 1.1; yard.still.bar([x - 0.43, up(t - 0.03) + 0.28, z], [x + 0.43, up(t + 0.03) + 0.28, z], 0.02, { color: "#fff6e0" }).add(new ConeGeometry(0.24, 0.55, 3), { color: COLORS[k % 7], at: [x, up(t), z], turn: [Math.PI, 0, 0], size: [1, 1, 0.25], sway: 0.05 }); }
  // A wishing well where the lanes meet.
  yard.at(-6.2, 24.6);
  yard.still.add(turned([[1.3, -0.2], [1.3, 0.9], [1.05, 0.95], [1, 0.1]], 24), { color: ROCK });
  for (const s of [-1, 1]) yard.still.rod(0.08, 0.08, 2.4, { color: OAK, of: "wood", at: [s * 1.1, 1.9, 0] }, 8);
  yard.still.cone(1.75, 1.2, { color: TEAL, at: [0, 3.5, 0], turn: [0, Math.PI / 4, 0] }, 4).bar([-1.1, 2.6, 0], [1.1, 2.6, 0], 0.07, { color: OAK, of: "wood" }).rod(0.24, 0.3, 0.42, { color: OAK, of: "wood", at: [0, 1.6, 0] }, 12);
  yard.lit.add(new CylinderGeometry(1, 1, 0.02, 22), { color: "#6fe0ff", at: [0, 0.55, 0], of: "plain" });
  yard.glow([0, 0.8, 0], 3.2, "#3f9ab5");
  yard.solid(1.3, 3.5);
  spot("well", "Wish", yard.world([0, 0, 0]), 3.3, yard.world([0, 1.4, 0]), 1.5);
  yard.settle();
  yield;

  /* ---- The potion garden: three cauldrons that bubble ---- */
  const brew = ["#6fe04a", "#ff6fc0", "#5fb8ff"];
  const bubble = new Kit();
  bubble.add(new IcosahedronGeometry(1, 1), { color: "#ffffff", tint: true });
  const steam = bubble.many(new MeshBasicMaterial({ transparent: true, opacity: 0.8 }), 36);
  steam.frustumCulled = false;
  group.add(steam);
  const pots = ([[-21, 42, 1.25], [-25, 45.4, 1], [-24.5, 39, 0.85]] as const).map(([x, z, s], i) => {
    yard.at(x, z, i, undefined, s);
    yard.still.add(turned([[0.5, 0.25], [0.95, 0.45], [1.15, 0.95], [1.02, 1.4], [1.16, 1.52], [1.05, 1.58], [0.9, 1.42]], 26), { color: "#3d3a4c", of: "iron" });
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; yard.still.bar([Math.sin(a) * 0.7, 0.5, Math.cos(a) * 0.7], [Math.sin(a) * 1.05, 0, Math.cos(a) * 1.05], 0.09, { color: "#3d3a4c", of: "iron" }); yard.still.bar([Math.sin(a) * 0.9, 0.08, Math.cos(a) * 0.9], [-Math.sin(a) * 0.4, 0.14, -Math.cos(a) * 0.4], 0.09, { color: BEAM, of: "bark" }); }
    yard.lit.add(new CylinderGeometry(0.98, 0.98, 0.02, 24), { color: brew[i], at: [0, 1.42, 0], of: "plain" });
    for (let k = 0; k < 5; k++) yard.lit.cone(0.16, 0.5, { color: "#ff8a2a", top: "#ffe066", at: [Math.sin(k * 1.3) * 0.4, 0.22, Math.cos(k * 1.3) * 0.4], of: "plain" }, 7);
    yard.glow([0, 1.6, 0], 3.4, ["#3f8a2f", "#8f3f70", "#35659a"][i]);
    yard.solid(1.2 * s, 1.6 * s);
    const mid = yard.world([0, 1.45, 0]);
    let glee = 0;
    wakes[`pot-${i}`] = () => { glee = 1; playSound("bubbles", 0.9 + i * 0.15); };
    spot(`pot-${i}`, "Taste", yard.world([0, 0, 0]), 3, mid, 1.4);
    ticks.push((time, dt) => {
      glee = Math.max(0, glee - dt * 0.4);
      for (let k = 0; k < 12; k++) {
        const t = (time * (0.35 + glee) + k * 0.31 + i * 0.2) % 1;
        const a = k * 2.4 + i;
        const size = s * (0.09 + (k % 4) * 0.035) * Math.sin(Math.min(1, t * 1.2) * Math.PI) * (1 + glee * 1.5);
        steam.setMatrixAt(i * 12 + k, put.makeScale(size, size, size).setPosition(mid.x + Math.sin(a) * 0.62 * s * (1 + glee * t), mid.y + t * (0.7 + glee * 3), mid.z + Math.cos(a) * 0.62 * s * (1 + glee * t)));
      }
      steam.instanceMatrix.needsUpdate = true;
    });
    return i;
  });
  for (const i of pots) for (let k = 0; k < 12; k++) steam.setColorAt(i * 12 + k, tone.set(brew[i]).lerp(white, 0.25));
  for (const [x, z, n] of [[-17.2, 43.6, 0], [-20.4, 36.6, 1]]) {
    // Shelves with bottles of every color.
    yard.at(x, z, n ? 0.3 : -1.2);
    for (const s of [-1, 1]) yard.still.box(0.12, 2.2, 0.6, { color: OAK, at: [s * 1.1, 1.1, 0] }, 0.03, 1);
    for (const y of [0.45, 1.1, 1.75, 2.2]) yard.still.box(2.4, 0.08, 0.66, { color: OAK, at: [0, y, 0] }, 0.02, 1);
    for (let k = 0; k < 15; k++) { const [bx, by] = [-0.85 + (k % 5) * 0.42, 0.49 + Math.floor(k / 5) * 0.65]; yard.lit.ball({ color: COLORS[(k * 3 + n) % 7], at: [bx, by + 0.14, 0], size: [0.13, 0.14 + (k % 3) * 0.03, 0.13], of: "plain" }, 9); yard.still.rod(0.045, 0.045, 0.16, { color: "#e9e2d0", at: [bx, by + 0.32, 0] }, 7); }
    yard.solid(1, 2.4);
  }
  yard.settle();
  yield;

  /* ---- Things to practice spells on ---- */
  const thing = (kind: Thing["kind"], kit: Kit, x: number, z: number, yaw: number, r: number, tall: number, solid = r * 0.8, hit?: (root: Group) => void) => {
    const root = yard.piece(kit, [x, terrain(x, z), z], yaw);
    root.children.forEach((c) => { c.castShadow = false; });
    if (solid) stage.solids.push({ x, z, r: solid, top: terrain(x, z) + tall * 0.9 });
    const made: Thing = { root, r, tall, kind, hit: hit && (() => hit(root)) };
    things.push(made);
    return made;
  };
  for (const [x, z] of [[41, 52], [46.5, 54.5], [52.5, 54.2], [57.4, 50.6]]) {
    const kit = new Kit();
    for (const s of [-1, 1]) kit.bar([s * 0.75, 0, -0.35], [s * 0.35, 2.6, 0], 0.07, { color: OAK, of: "wood" });
    kit.bar([0, 0, -0.9], [0, 2.4, 0], 0.07, { color: OAK, of: "wood" });
    [[1.15, "#ffffff"], [0.92, "#e0483f"], [0.68, "#ffffff"], [0.45, "#3a7fe0"], [0.2, "#ffd23f"]].forEach(([r, color], k) => kit.add(new CylinderGeometry(r as number, r as number, 0.16 + k * 0.03, 30).rotateX(Math.PI / 2), { color: color as string, of: "plain", at: [0, 1.75, 0.08] }));
    thing("target", kit, x, z, Math.atan2(48 - x, 40 - z), 1.15, 2.9, 0.8);
  }
  for (const [x, z, robe] of [[36.5, 46, "#a8324a"], [39.6, 41.5, "#2f6fb0"], [58.5, 44.5, "#2f8a5f"]] as const) {
    // Straw wizards who do not mind being turned into frogs.
    const kit = new Kit();
    kit.rod(0.07, 0.07, 1.4, { color: OAK, of: "wood", at: [0, 0.7, 0] }, 8).add(turned([[0.62, 0.55], [0.5, 1], [0.32, 1.75], [0, 1.8]], 16), { color: robe, of: "plain" }).bar([-0.95, 1.45, 0], [0.95, 1.45, 0], 0.13, { color: "#e3bf62", of: "sand" }).ball({ color: "#ecca72", of: "sand", at: [0, 2.05, 0], size: 0.4 }, 14);
    for (const s of [-1, 1]) kit.ball({ color: "#2c2430", at: [s * 0.14, 2.12, 0.36], size: 0.055 }, 8);
    kit.ring(0.14, 0.025, { color: "#2c2430", at: [0, 1.99, 0.36], turn: [0, 0, Math.PI] }, Math.PI, 10, 5).cone(0.46, 0.95, { color: robe, of: "plain", at: [0.05, 2.75, 0], turn: [0, 0, -0.12] }, 18).ring(0.45, 0.07, { color: GOLD, at: [0, 2.33, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 20, 6);
    thing("dummy", kit, x, z, Math.atan2(48 - x, 40 - z), 0.8, 2.9, 0.5);
  }
  const pumpkin = (s: number, color: string) => { const kit = new Kit(); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; kit.ball({ color, of: "gloss", at: [Math.sin(a) * 0.32 * s, 0.42 * s, Math.cos(a) * 0.32 * s], size: [0.32 * s, 0.42 * s, 0.32 * s] }, 10); } kit.rod(0.09 * s, 0.05 * s, 0.32 * s, { color: "#4f7a34", at: [0, 0.92 * s, 0], turn: [0, 0, 0.25] }, 7); return kit; };
  for (const [x, z, s] of [[5.2, 57, 1.1], [-5.4, 49.6, 0.9], [6, 30.2, 1.2], [-20, 33.6, 1], [33, 38, 1.4], [44, 47, 1], [-10.4, -30.4, 1], [13, -29, 1.2], [-46, 40, 1.1]]) thing("prop", pumpkin(s, s > 1.05 ? "#f08a2c" : "#f4b64a"), x, z, x, 0.65 * s, 1 * s, 0.55 * s);
  for (const [x, z] of [[-5.6, 40.6], [5.4, 42.4], [-12, -25.4], [14.6, -25.2], [43, 34.6]]) {
    const kit = new Kit();
    kit.add(turned([[0.36, 0], [0.48, 0.5], [0.36, 1], [0, 1]], 16), { color: OAK, of: "wood" });
    for (const y of [0.18, 0.5, 0.82]) kit.ring(0.4 + (y === 0.5 ? 0.09 : 0.03), 0.035, { color: "#4a4652", of: "iron", at: [0, y, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 20, 5);
    thing("prop", kit, x, z, 0, 0.55, 1.05, 0.48);
  }
  // Big lanterns that a spark lights up.
  for (const [x, z] of [[-9, 14], [9, 13], [36, 24], [-34, 38], [60, -12]]) {
    yard.at(x, z);
    const kit = new Kit();
    kit.rod(0.5, 0.42, 0.7, { color: ROCK, at: [0, 0.3, 0] }, 10).cone(0.62, 0.6, { color: VIOLET, at: [0, 1.9, 0] }, 8);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; kit.bar([Math.sin(a) * 0.4, 0.65, Math.cos(a) * 0.4], [Math.sin(a) * 0.46, 1.6, Math.cos(a) * 0.46], 0.035, { color: GOLD }); }
    const glass = new Kit();
    glass.add(new CylinderGeometry(0.4, 0.34, 0.9, 8), { color: "#ffffff", of: "plain", at: [0, 1.12, 0] });
    const material = new MeshBasicMaterial({ color: "#6c6484" });
    let on = 0;
    const made = thing("lamp", kit, x, z, 0, 0.6, 2.2, 0.5, () => { on = 14; playSound("star", 1.2); });
    made.root.add(glass.mesh(material));
    ticks.push((time, dt) => { on = Math.max(0, on - dt); material.color.set("#6c6484").lerp(tone.set(GLOW), Math.min(1, on) * (0.85 + 0.15 * Math.sin(time * 7))); });
  }
  yield;

  // The bubble machine: a kettle on legs with a big horn, and a board that says what it is.
  yard.at(BLOWER.x, BLOWER.z, -0.9);
  yard.still.add(turned([[0.35, 0.55], [0.85, 0.8], [0.95, 1.25], [0.6, 1.65], [0.3, 1.75], [0.26, 2.1]], 20), { color: "#d98a2b", of: "brass" }).add(turned([[0.26, 2.05], [0.34, 2.3], [0.72, 2.75], [0.78, 2.78], [0.5, 2.5], [0.2, 2.2]], 20), { color: "#d9508f", of: "gloss" });
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; yard.still.bar([Math.sin(a) * 0.55, 0.8, Math.cos(a) * 0.55], [Math.sin(a) * 0.85, -0.05, Math.cos(a) * 0.85], 0.07, { color: BEAM, of: "iron" }); }
  yard.still.box(2.3, 0.62, 0.1, { color: OAK, at: [0, 1.15, 1.02] }, 0.04);
  yard.sign("BUBBLE GAME", 2.15, 0.5, "#7a2f86", "#ffe08a", [0, 1.15, 1.08]);
  for (const [bx, by, bz, b] of [[0.2, 3, 0, 0.26], [-0.2, 3.3, 0.15, 0.18], [0.05, 3.62, -0.1, 0.13]]) yard.lit.ball({ color: "#bdeeff", of: "plain", at: [bx, by, bz], size: b }, 10);
  yard.solid(0.95, 2.6);
  spot("bubbles", "Play", yard.world([0, 0, 1.2]), 3.2, yard.world([0, 1.4, 0.4]), 1.7);
  yard.settle();
  yield;

  /* ---- The forest: giant mushrooms and a ring of stones ---- */
  for (const [x, z, h, cap, dots, glow] of [[84.5, -17, 5.2, "#e0483f", "#fff3dc", false], [79.4, -9.6, 4, "#8a5fe0", "#c8f5ff", true], [86, -9.8, 3.4, "#2fa3a8", "#fff6b0", true], [77.6, -18.2, 3, "#ff8a5c", "#fff3dc", false], [55, -38, 3.6, "#8a5fe0", "#c8f5ff", true], [73.6, -36.4, 4.2, "#d9508f", "#fff3dc", false], [54.6, -10.6, 2.8, "#e0483f", "#fff3dc", false], [44.4, -30.4, 2.6, "#2fa3a8", "#fff6b0", true]] as const) mushroom(yard, x, z, h, cap, dots, glow);
  // Low, wide ones to bounce on.
  for (const [x, z, color] of [[66.4, -10.6, "#ff6f91"], [70.6, -12.4, "#ffb03f"], [74.4, -9.4, "#6fd0ff"], [50.6, -20.4, "#9adf5f"], [35, 41, "#ff6f91"], [-32, 31.4, "#ffb03f"]] as const) {
    const kit = new Kit();
    kit.rod(0.5, 0.42, 0.6, { color: "#efe0c8", at: [0, 0.1, 0] }, 14).add(turned([[0, 0.3], [1.3, 0.32], [1.42, 0.45], [1.1, 0.72], [0, 0.84]], 24), { color, of: "gloss" });
    for (let k = 0; k < 7; k++) { const a = k * 0.9; kit.ball({ color: "#fffbe8", of: "plain", at: [Math.sin(a) * 0.85, 0.7, Math.cos(a) * 0.85], size: [0.17, 0.07, 0.17] }, 8); }
    const y = terrain(x, z);
    const cap = yard.piece(kit, [x, y, z]);
    let squash = 0;
    pads.push({ x, z, r: 1.35, y, power: 12.5, on: () => { squash = 1; playSound("boing", 0.9 + Math.random() * 0.4); } });
    ticks.push((_t, dt) => { if (squash <= 0) return; squash = Math.max(0, squash - dt * 1.9); const s = 1 - Math.sin(squash * 11) * squash * 0.3; cap.scale.set(2 - s, s, 2 - s); });
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.35;
    if (Math.cos(a) > 0.82) continue;
    const [x, z] = [64 + Math.sin(a) * 7, -31 + Math.cos(a) * 7];
    yard.at(x, z, a, terrain(x, z) - 0.4);
    const h = 3.2 + ((i * 7) % 4) * 0.45;
    yard.still.box(1.25, h, 0.75, { color: ROCK, at: [0, h / 2, 0], turn: [0, 0, (i % 2 ? 1 : -1) * 0.06] }, 0.2, 2);
    yard.lit.add(starGeometry(0.28, 0.05), { color: "#8ff0ff", at: [0, h * 0.62, -0.4], turn: [0, Math.PI, 0], of: "plain" });
    yard.glow([0, h * 0.62, -0.7], 2.2, "#3f8fa5");
    if (i % 3 === 0) { const b = ((i + 1) / 9) * TAU + 0.35; if (Math.cos(b) <= 0.82) yard.still.box(5.2, 0.6, 0.9, { color: ROCK, at: [2.3, 4.5, 0.75], turn: [0, 0.35, 0] }, 0.14, 2); }
    yard.solid(0.75, 4.4);
  }
  yard.settle();
  yield;

  /* ---- The hedge maze ---- */
  {
    const plan = [
      "#########.#",
      "#.....#...#",
      "#.###.#.#.#",
      "#.#...#.#.#",
      "#.#.###.#.#",
      "#.#.....#.#",
      "#.#######.#",
      "#.........#",
      "###.#######",
    ];
    const cell = 2.35;
    const [cx, cz] = [MAZE.x, MAZE.z];
    yard.at(0, 0, 0, 0);
    // Letters read from north to south; the way in is on the side of the castle.
    for (let j = 0; j < plan.length; j++) for (let i = 0; i < plan[j].length; i++) {
      if (plan[j][i] !== "#") continue;
      const x = cx + (i - 5) * cell;
      const z = cz + (j - 4) * cell;
      for (const [di, dj] of [[1, 0], [0, 1]]) {
        if (plan[j + dj]?.[i + di] !== "#") continue;
        const [x2, z2] = [x + di * cell, z + dj * cell];
        const y = (terrain(x, z) + terrain(x2, z2)) / 2;
        yard.still.add(new BoxGeometry(di ? cell + 0.7 : 0.7, 1.75, dj ? cell + 0.7 : 0.7), { color: "#2f6440", at: [(x + x2) / 2, y + 0.75, (z + z2) / 2], of: "turf" });
        for (let k = 0; k < 2; k++) puffs(yard.still, random, [x + di * cell * (k + 0.3) * 0.6, y + 1.35, z + dj * cell * (k + 0.3) * 0.6], 0.66, 0.5, "#2c6a44", "#7fbf5c", 0.006, 2, "hedge");
        stage.walls.push({ x1: x, z1: z, x2, z2, half: 0.42, top: y + 1.9 });
      }
    }
    yard.settle();
  }
  yield;

  /* ---- The hill of the dragon ---- */
  const dragon = makeDragon(yard);
  spot("dragon", "Ride", new Vector3(-61, terrain(-61, 47), 47), 6.5, new Vector3(-66, terrain(-66, 52) + 2.4, 52), 3.4);
  {
    // A cave of big rocks behind it.
    for (let i = 0; i < 11; i++) {
      const a = -2.6 + i * 0.33;
      const [x, z] = [-71 + Math.sin(a) * 9.5, 57 + Math.cos(a) * 9.5];
      yard.at(x, z, i);
      const s = 2.6 + ((i * 5) % 4) * 0.55;
      yard.still.ball({ color: ROCK, at: [0, s * 0.45, 0], size: [s, s * (1 + (i % 3) * 0.2), s * 0.9] }, 9);
      stage.solids.push({ x, z, r: s * 0.9, top: terrain(x, z) + s * 1.4 });
    }
    // Its hoard: gold, gems, and a very large teddy bear's worth of cushions.
    yard.at(-71, 53);
    for (let i = 0; i < 70; i++) { const [a, r] = [i * 2.4, Math.sqrt(i / 70) * 2.6]; yard.still.add(new CylinderGeometry(0.2, 0.2, 0.06, 10), { color: GOLD, at: [Math.sin(a) * r, 0.75 * (1 - r / 2.8) + 0.06, Math.cos(a) * r], turn: [random() * 0.7, a, random() * 0.7] }); }
    for (let i = 0; i < 8; i++) yard.lit.add(new OctahedronGeometry(0.2), { color: COLORS[i], at: [Math.sin(i * 2) * 1.4, 0.65, Math.cos(i * 2) * 1.4], of: "plain" });
    yard.solid(2.3, 1);
    yard.settle();
  }
  yield;

  /* ---- Bridges, the island and a boat ---- */
  for (const bridge of BRIDGES) {
    const { x1, x2, z1, z2, y, arch } = bridge;
    const steps = Math.round((z2 - z1) / 0.55);
    yard.at(0, 0, 0, 0);
    const wooden = arch < 1.3;
    for (let i = 0; i < steps; i++) {
      const t = (i + 0.5) / steps;
      const up = y + Math.sin(t * Math.PI) * arch;
      const z = z1 + (z2 - z1) * t;
      const slope = Math.atan((Math.cos(t * Math.PI) * Math.PI * arch) / (z2 - z1));
      yard.still.box(x2 - x1 + 0.3, 0.2, wooden ? 0.48 : 0.6, { color: wooden ? OAK : TRIM, at: [(x1 + x2) / 2, up - 0.1, z], turn: [-slope, 0, 0] }, 0, 1);
      for (const x of [x1, x2]) {
        if (wooden) { if (i % 4 === 0) yard.still.rod(0.08, 0.08, 1.5, { color: BEAM, of: "bark", at: [x, up + 0.3, z] }, 7); yard.still.box(0.1, 0.1, 0.62, { color: OAK, at: [x, up + 0.9, z], turn: [-slope, 0, 0] }, 0.02, 1); }
        else yard.still.box(0.4, 0.95 + (i % 4 === 0 ? 0.25 : 0), 0.62, { color: HONEY, at: [x, up + 0.35, z], turn: [-slope, 0, 0] }, 0, 1);
      }
      if (!wooden && i % 2 === 0 && Math.abs(t - 0.5) > 0.2) yard.still.box(x2 - x1, 2 * Math.abs(t - 0.5) + up, 1.1, { color: HONEY, at: [(x1 + x2) / 2, up / 2 - Math.abs(t - 0.5) - 0.5, z] }, 0, 1);
    }
    for (const z of [z1, z2]) for (const x of [x1, x2]) yard.lamp(x + (x === x1 ? -0.5 : 0.5), z);
  }
  {
    // A willow that hangs over the book on the island.
    yard.at(ISLAND.x + 3, ISLAND.z - 2.4);
    const kit = yard.still;
    kit.bar([0, -0.4, 0], [-0.5, 2.6, 0.2], 0.42, { color: "#6b5340", of: "bark" }).bar([-0.5, 2.5, 0.2], [-1.1, 4.4, 0.4], 0.3, { color: "#6b5340", of: "bark" });
    puffs(kit, random, [-1.1, 5, 0.4], 2.8, 1.3, "#3f8a6a", "#b0e08a", 0.05, 8);
    for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU; puffs(kit, random, [-1.1 + Math.sin(a) * 2.6, 3.5 - (i % 3) * 0.3, 0.4 + Math.cos(a) * 2.6], 0.45, 1.5, "#3f8a6a", "#a8d880", 0.09, 1); }
    yard.solid(0.7, 5);
    yard.at(ISLAND.x - 3.6, ISLAND.z + 2);
    mushroom(yard, ISLAND.x - 3.6, ISLAND.z + 2, 2.2, "#ff8a5c", "#fff3dc", false);
    const boat = new Kit();
    boat.add(new SphereGeometry(1, 18, 10, 0, TAU, Math.PI / 2, Math.PI / 2), { color: "#a8433a", of: "wood", size: [0.85, 0.7, 2] }).ring(1, 0.07, { color: GOLD, turn: [Math.PI / 2, 0, 0], size: [0.85, 2, 1] }, TAU, 30, 6).box(1.4, 0.08, 0.4, { color: OAK, at: [0, -0.12, 0] }, 0.02, 1).rod(0.06, 0.05, 3.2, { color: OAK, of: "wood", at: [0, 1.4, 0.5] }, 7);
    boat.add(new ConeGeometry(1.3, 2.4, 3, 1), { color: "#fff3dc", at: [0, 1.8, -0.2], turn: [0, Math.PI / 6, 0], size: [0.06, 1, 0.9], sway: 0.02 });
    const float = yard.piece(boat, [-38, -0.35, -6], 0.7);
    ticks.push((time) => { const a = time * 0.05; float.position.set(-66 + Math.sin(a) * 3.5, -0.3 + Math.sin(time * 1.1) * 0.06, 8 + Math.cos(a) * 3.5); float.rotation.set(Math.sin(time * 0.9) * 0.04, a + Math.PI / 2, Math.sin(time * 1.3) * 0.05); });
  }
  yard.settle();
  yield;

  /* ---- The lake dragon, and islands in the sky ---- */
  const wavy = makeWavy(yard);
  yard.at(DOCK.x, DOCK.z);
  yard.still.add(new CylinderGeometry(1.7, 1.9, 0.3, 26), { color: TRIM, at: [0, 0.05, 0] }).add(new CylinderGeometry(1.25, 1.25, 0.06, 26), { color: TEAL, at: [0, 0.2, 0] }).add(starGeometry(0.7, 0.04).rotateX(-Math.PI / 2), { color: GOLD, at: [0, 0.25, 0] });
  yard.lamp(DOCK.x + 1.2, DOCK.z + 2.6);
  yard.lamp(DOCK.x + 1.2, DOCK.z - 2.6);
  spot("wavy", "Ride", new Vector3(DOCK.x, terrain(DOCK.x, DOCK.z), DOCK.z), 3.4, new Vector3(DOCK.x - 5, 1.6, DOCK.z), 2.4);
  yard.settle();
  yield* isles(yard, spot, pads, ticks, wakes);
  yield;

  /* ---- Magic books and chests ---- */
  const treasures: Places["treasures"] = new Map();
  for (const info of [...TREASURES, WANDERER]) {
    const { x, z, yaw } = info;
    const y = info.y ?? terrain(x, z);
    const root = new Group();
    root.position.set(x, y, z);
    root.rotation.y = yaw;
    group.add(root);
    let open = false;
    let gap = 0;
    let shake = 0;
    const halo = new Mesh(new TorusGeometry(1.15, 0.045, 6, 40).rotateX(Math.PI / 2), new MeshBasicMaterial({ color: info.kind === "book" ? "#c79bff" : "#ffd23f", toneMapped: false }));
    root.add(halo);
    let lid: Group | null = null;
    let shut: Group;
    let wide: Group | null = null;
    if (info.kind === "book") {
      const stand = new Kit();
      stand.add(turned([[0.62, -0.25], [0.6, 0.12], [0.3, 0.3], [0.22, 0.8], [0.44, 1.02], [0, 1.02]], 18), { color: TRIM });
      yard.piece(stand, [0, 0, 0], 0, yard.paint, root);
      const cover = COVERS[BOOKS.indexOf(info) % COVERS.length];
      shut = yard.piece(bigBook(false, cover), [0, 1.12, 0.02], 0, yard.paint, root);
      wide = yard.piece(bigBook(true, cover), [0, 1.12, 0.02], 0, yard.paint, root);
      shut.rotation.x = wide.rotation.x = 0.42;
      stage.solids.push({ x, z, r: 0.6, top: y + 1.6 });
    } else {
      const { base, lid: top } = chestKits(info.id === WANDERER.id ? "#3f3a9e" : ["#8f4a36", "#3f6fa8", "#4f8a4a", "#8a4a96"][CHESTS.indexOf(info) % 4]);
      shut = yard.piece(base, [0, 0, 0], 0, yard.paint, root);
      lid = yard.piece(top, [0, 0.68, -0.43], 0, yard.paint, root);
      if (info.id !== WANDERER.id) stage.solids.push({ x, z, r: 0.72, top: y + 1.2 });
    }
    treasures.set(info.id, {
      info, root,
      open: (on, now = false) => { open = on; if (now) gap = on ? 1 : 0; },
      shake: () => { shake = 0.6; },
    });
    spot(info.id, "Open", root.position.clone(), 2.7, root.position.clone().setY(y + 1), 1.2);
    ticks.push((time, dt, near) => {
      if (near.distanceToSquared(root.position) > 4200 && gap === (open ? 1 : 0)) return;
      gap += (Number(open) - gap) * (1 - Math.exp(-5 * dt));
      shake = Math.max(0, shake - dt);
      root.rotation.z = Math.sin(shake * 40) * shake * 0.12;
      halo.visible = !open;
      halo.position.y = 0.12 + (Math.sin(time * 1.7 + x) * 0.5 + 0.5) * 0.5;
      halo.scale.setScalar(1 + Math.sin(time * 1.7 + x) * 0.05);
      if (lid) lid.rotation.x = -1.9 * gap;
      if (wide) { shut.visible = gap < 0.5; wide.visible = !shut.visible; }
    });
  }
  yard.settle();

  return {
    things, spots, small, pads, treasures, dragon, wavy,
    crystals: (count) => { lit = count; gems.forEach((_, i) => crystal.setColorAt(i, tone.set(i < count ? COLORS[i] : "#8d86a6"))); crystal.instanceColor!.needsUpdate = true; },
    wake: (id) => wakes[id]?.(),
    advance: (time, dt, near) => { for (const tick of ticks) tick(time, dt, near); },
  };
}
/** Where the lake dragon waits for riders. */
export const DOCK = { x: -21.6, z: -3 };
export const MAZE = { x: -66, z: -46 };
const COVERS = ["#2f9a78", "#c2478a", "#7a49c4", "#2f4fb0"];
/** The chest that never stays in one place. It always has a new puzzle and a surprise. */
export const WANDERER: Treasure = { id: "chest-wander", kind: "chest", name: "Mystery chest", hint: "It never stays in one place!", locks: [], x: 8, z: 24.5, yaw: -0.6 };
/** Where it goes, one place after the other. */
export const WANDER = [[8.2, 26.6, -0.7], [22.6, -26, -0.5], [37, 30.6, 0.3], [-18.6, 26, 0.8], [-22, -52, 1.2], [58, 8.4, -1.4], [-6.6, 64, 2.4], [70, -24.6, -0.6]] as const;

/** Marigold the dragon: big, round, and as gentle as a cat. Her body is built around her middle, with her nose on +z. */
function makeDragon(yard: Yard) {
  const [skin, belly, wing] = ["#f2913a", "#ffe0a0", "#ffc04a"];
  const scale = { color: skin, top: "#ffb35c", of: "gloss" as const };
  const root = new Group();
  yard.group.add(root);
  const [x, z] = [-66, 51];
  root.position.set(x, terrain(x, z), z);
  root.rotation.y = 2.35;
  const body = new Group();
  root.add(body);
  const trunk = new Kit();
  trunk.ball({ ...scale, at: [0, 1.7, 0], size: [1.45, 1.35, 2.1] }, 26).ball({ color: belly, of: "plain", at: [0, 1.35, 0.35], size: [1.2, 1.15, 1.85] }, 22);
  for (const s of [-1, 1]) {
    trunk.ball({ ...scale, at: [s * 1.15, 0.85, -0.95], size: [0.62, 0.95, 0.95] }, 16).ball({ ...scale, at: [s * 1.25, 0.28, -0.35], size: [0.45, 0.3, 0.75] }, 14).bar([s * 0.95, 1.2, 1.15], [s * 1.05, 0.25, 1.5], 0.34, scale).ball({ ...scale, at: [s * 1.05, 0.25, 1.65], size: [0.42, 0.27, 0.58] }, 14);
    for (let i = -1; i <= 1; i++) trunk.cone(0.09, 0.26, { color: "#fff6e0", at: [s * 1.05 + i * 0.2, 0.2, 2.2], turn: [Math.PI / 2, 0, 0] }, 8);
  }
  for (let i = 0; i < 6; i++) trunk.cone(0.26 - Math.abs(i - 2) * 0.03, 0.55, { color: "#d9508f", of: "gloss", at: [0, 2.95 - Math.abs(i - 2.2) ** 2 * 0.1, 1.2 - i * 0.55], turn: [-0.25, 0, 0], size: [0.5, 1, 1] }, 8);
  // A saddle for visitors.
  trunk.ball({ color: "#7a3fb0", of: "plain", at: [0, 2.82, 0.55], size: [0.75, 0.24, 0.62] }, 16).ring(1.46, 0.09, { color: "#7a3fb0", at: [0, 1.7, 0.55], size: [1, 0.93, 1] }, TAU, 34, 6);
  yard.piece(trunk, [0, 0, 0], 0, yard.paint, body);
  const head = new Kit();
  // The neck rises from the pivot, the head sits on top.
  for (let i = 0; i < 6; i++) { const t = i / 5; head.ball({ ...scale, at: [0, t * 1.7, Math.sin(t * 2) * 0.75], size: 0.78 - t * 0.22 }, 16); if (i % 2) head.cone(0.16, 0.4, { color: "#d9508f", of: "gloss", at: [0, t * 1.7 + 0.4, Math.sin(t * 2) * 0.75 - 0.6 + t * 0.14], turn: [-0.9, 0, 0] }, 7); }
  head.ball({ ...scale, at: [0, 2.35, 1.05], size: [0.88, 0.78, 0.92] }, 22).ball({ ...scale, at: [0, 2.1, 1.85], size: [0.66, 0.46, 0.68] }, 18).ball({ color: belly, of: "plain", at: [0, 1.95, 1.8], size: [0.6, 0.36, 0.66] }, 16);
  for (const s of [-1, 1]) {
    head.ball({ color: "#ffffff", of: "gloss", at: [s * 0.47, 2.72, 1.55], size: [0.27, 0.32, 0.2] }, 16).ball({ color: "#3a2a5a", of: "gloss", at: [s * 0.47, 2.74, 1.7], size: [0.15, 0.2, 0.1] }, 12).ball({ color: "#ffffff", at: [s * 0.43, 2.83, 1.79], size: 0.05 }, 8);
    head.ball({ color: "#6a3a20", at: [s * 0.24, 2.3, 2.42], size: [0.08, 0.06, 0.05] }, 8).cone(0.17, 0.75, { color: "#fff0c8", at: [s * 0.45, 3.2, 0.7], turn: [-0.5, 0, s * -0.25] }, 10).ball({ color: "#ffa0b0", at: [s * 0.62, 2.28, 1.85], size: [0.12, 0.12, 0.09] }, 10);
    head.add(new ConeGeometry(0.3, 0.8, 6), { color: wing, at: [s * 0.95, 2.6, 0.8], turn: [0, 0, s * -1.15], size: [1, 1, 0.3] });
  }
  head.ring(0.26, 0.035, { color: "#8a3a20", at: [0, 2.05, 2.36], turn: [0.25, 0, Math.PI], size: [1.2, 0.7, 1] }, Math.PI, 14, 5);
  const neck = yard.piece(head, [0, 2.1, 1.6], 0, yard.paint, body);
  const wings = [-1, 1].map((s) => {
    const kit = new Kit();
    // Four long fingers with skin between them.
    const tips: Triple[] = [[s * 3.9, 1.7, 0.4], [s * 4.3, 0.5, -0.9], [s * 3.6, -0.1, -2.1], [s * 2.2, -0.3, -2.7]];
    kit.bar([0, 0, 0], [s * 1.7, 1.25, 0.35], 0.16, scale);
    tips.forEach((tip, i) => { kit.bar([s * 1.7, 1.25, 0.35], tip, 0.075, scale); const next = tips[i + 1] ?? [0, -0.2, -1.4]; kit.add(triangle([s * 1.7, 1.25, 0.35], tip, next as Triple, s), { color: i % 2 ? wing : "#ffd27a", of: "plain" }); });
    kit.add(triangle([s * 1.7, 1.25, 0.35], [0, -0.2, -1.4], [0, 0, 0], s), { color: wing, of: "plain" });
    return yard.piece(kit, [s * 0.95, 2.4, 0.1], 0, yard.paint, body);
  });
  const tailKit = new Kit();
  for (let i = 0; i < 11; i++) { const t = i / 10; tailKit.ball({ ...scale, at: [Math.sin(t * 2.6) * 1.1, -t * 0.75, -t * 4.4], size: 0.85 * (1 - t) + 0.17 }, 13); if (i % 2 && i < 10) tailKit.cone(0.15 * (1.2 - t), 0.45 * (1.2 - t), { color: "#d9508f", of: "gloss", at: [Math.sin(t * 2.6) * 1.1, -t * 0.75 + 0.9 * (1 - t) + 0.12, -t * 4.4] }, 7); }
  tailKit.add(starGeometry(0.6, 0.25), { color: "#d9508f", at: [Math.sin(2.6) * 1.1, -0.6, -4.8], of: "gloss" });
  const tail = yard.piece(tailKit, [0, 1.35, -1.7], 0, yard.paint, body);
  yard.stage.solids.push({ x, z, r: 2.6, top: root.position.y + 3.4 });
  return { root, body, wings, head: neck, tail };
}
function triangle(a: Triple, b: Triple, c: Triple, side: number) {
  // Two sides, a hair apart, so that light falls on both.
  const geometry = new BoxGeometry(1, 1, 1);
  const lift = 0.03 * side;
  const p = geometry.attributes.position;
  const corners = [a, b, c, c];
  for (let i = 0; i < p.count; i++) { const k = (p.getX(i) > 0 ? 1 : 0) + (p.getZ(i) > 0 ? 2 : 0); const [x, y, z] = corners[[0, 1, 3, 2][k]]; p.setXYZ(i, x, y + (p.getY(i) > 0 ? lift : -lift), z); }
  geometry.computeVertexNormals();
  return geometry;
}
const put = new Matrix4();
const tone = new Color();
const white = new Color("#ffffff");
