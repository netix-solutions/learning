import { Color, CylinderGeometry, DoubleSide, Group, IcosahedronGeometry, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, ShaderMaterial, Vector2, Vector3 } from "three";
import { puffs } from "../park/build";
import { clock, TAU } from "../park/kit";
import { playSound } from "../sound";
import { terrain } from "./ground";
import { Kit } from "./kit";
import { GOLD, OAK, posy, ROCK, starGeometry, TRIM, VIOLET, type Yard } from "./parts";
import type { Pad, Spot } from "./places";

/** Islands that float in the sky. A ring of light leads up to the first, and from each one on to the next. */
export const ISLES = [
  { x: 31, z: 13, y: 27, r: 6.6, name: "Cloud Island" },
  { x: -27, z: 7, y: 29, r: 6.2, name: "Wishing Tree Island" },
  { x: 47, z: 50, y: 34, r: 6.4, name: "Rocket Island" },
] as const;
const UP = new Vector3(0, 1, 0);
const GRASSY = [new Color("#4a8a40"), new Color("#a9c95f")];
/** Where the ring of light on the ground stands, beside the way to the meadow. */
export const GATE = { x: 13, z: 30.6 };
/** The rings: where each stands, and which one it leads to. */
export const GATES: { id: string; label: string; at: Vector3; to: string }[] = [];

export function* isles(yard: Yard, spot: (id: string, label: string, at: Vector3, reach: number, mid?: Vector3, size?: number) => Spot, pads: Pad[], ticks: ((time: number, dt: number, near: Vector3) => void)[], wakes: Record<string, () => void>) {
  const { stage, random, group } = yard;
  GATES.length = 0;
  const ring = (id: string, label: string, x: number, y: number, z: number, to: string) => {
    yard.at(x, z, 0, y);
    yard.still.add(new CylinderGeometry(1.2, 1.32, 0.16, 24), { color: TRIM, at: [0, 0.05, 0] });
    yard.lit.ring(1, 0.06, { color: "#ffb3ea", at: [0, 0.16, 0], turn: [Math.PI / 2, 0, 0], of: "plain" }, TAU, 26, 4).add(starGeometry(0.58, 0.03).rotateX(-Math.PI / 2), { color: "#fff0fb", at: [0, 0.15, 0], of: "plain" });
    yard.glow([0, 0.6, 0], 4.2, "#b0589a");
    const at = new Vector3(x, y, z);
    GATES.push({ id, label, at, to });
    spot(id, label, at.clone(), 1.9, new Vector3(x, y + 0.6, z), 1.4);
  };
  ring("gate-0", "Sky islands", GATE.x, terrain(GATE.x, GATE.z), GATE.z, "gate-1");
  yard.settle();

  const falls = new Kit();
  for (const [n, { x, z, y, r }] of ISLES.entries()) {
    yard.at(x, z, n * 2.1, y);
    const { still } = yard;
    // Grass on top, layers of rock that taper off below.
    const lumpy = (line: [number, number][], rough: number, seed: number) => {
      const shape = new LatheGeometry(line.map(([a, b]) => new Vector2(a, b)), 22);
      const p = shape.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const a = Math.atan2(p.getX(i), p.getZ(i));
        const k = 1 + rough * (Math.sin(a * 3 + seed) * 0.5 + Math.sin(a * 7 + seed * 2 + p.getY(i)) * 0.35);
        p.setX(i, p.getX(i) * k);
        p.setZ(i, p.getZ(i) * k);
      }
      shape.computeVertexNormals();
      return shape;
    };
    still.add(lumpy([[r + 0.05, -1], [r + 0.55, -0.55], [r + 0.35, -0.12], [r - 0.3, 0], [0, 0]], 0.045, n), { color: "#6fae4c", of: "turf" });
    still.add(lumpy([[0.05, -6.6], [0.7, -5.6], [1.5, -4.4], [r * 0.45, -3.1], [r * 0.72, -1.9], [r * 0.98, -0.9], [r, -0.5]], 0.09, n), { color: "#a48f9c", of: "stone" });
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + n; still.cone(0.5 + (i % 3) * 0.2, 2 + (i % 2), { color: ROCK, at: [Math.sin(a) * r * 0.5, -3.6 - (i % 3) * 0.5, Math.cos(a) * r * 0.5], turn: [Math.PI, 0, 0] }, 7); }
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; yard.ivy([Math.sin(a) * (r + 0.1), -1.9 - random(), Math.cos(a) * (r + 0.1)], a, 1.3, 1.7, i % 3 ? null : "#ffb3d4"); }
    for (let i = 0; i < 12; i++) { const a = random() * TAU; const d = r - 0.8 - random() * 1.1; posy(still, random, [Math.sin(a) * d, 0, Math.cos(a) * d], 1.3, 1.3, 7, [["#ff8fc0", "#ffffff"], ["#ffe07a", "#ff9a6a"], ["#b79bff", "#8fd0ff"]][i % 3]); }
    for (let i = 0; i < 46; i++) { const a = random() * TAU; const d = 1.4 + random() * (r - 1.5); if (Math.abs(Math.sin(a) * d) < 1.7 && Math.cos(a) * d > r - 3.4) continue; still.leaf("tuft", new Vector3(Math.sin(a) * d, -0.05, Math.cos(a) * d), new Quaternion().setFromAxisAngle(UP, random() * TAU), 0.9, 0.35 + random() * 0.25, UP, GRASSY[0], GRASSY[1], 0.03, false, false); }
    // A little stream runs over the edge.
    const base = still.base.clone();
    falls.base = base;
    falls.add(new PlaneGeometry(1.7, 9, 1, 6), { color: "#ffffff", at: [0, -4.4, r + 0.62] });
    still.add(new CylinderGeometry(1.3, 1.3, 0.05, 20), { color: "#6fd6ec", of: "ice", at: [0, 0.03, r - 1.5] }).ring(1.32, 0.16, { color: ROCK, at: [0, 0.05, r - 1.5], turn: [Math.PI / 2, 0, 0] }, TAU, 18, 5);
    still.box(1.5, 0.06, 1, { color: "#6fd6ec", of: "ice", at: [0, 0.02, r - 0.05] }, 0.02);
    // The deck a child walks on, and the body a broom flies around.
    stage.decks.push({ x, z, r, hole: n === 1 ? 0.75 : 0, y });
    stage.solids.push({ x, z, r: r + 0.4, top: y - 0.2, low: y - 6.2 });
    yard.lantern([r - 1.2, 0, -1.2], 1.1);

    if (n === 0) {
      // Clouds to bounce on.
      for (const [cx, cz, s] of [[-2.6, 1.4, 1], [2.3, 2.1, 0.9], [0.2, -2.6, 1.1]] as const) {
        const kit = new Kit();
        for (const [bx, by, bz, b] of [[0, 0.25, 0, 0.85], [0.75, 0.2, 0.15, 0.55], [-0.75, 0.2, -0.1, 0.6], [0.15, 0.18, 0.7, 0.55], [-0.2, 0.18, -0.7, 0.5]]) kit.ball({ color: "#ffffff", of: "snow", at: [bx * s, by * s, bz * s], size: [b * s, b * s * 0.6, b * s] }, 12);
        const at = yard.world([cx, 0, cz]);
        const cloud = yard.piece(kit, at);
        let squash = 0;
        pads.push({ x: at.x, z: at.z, r: 1.25 * s, y, power: 11.5, on: () => { squash = 1; playSound("boing", 1.1 + Math.random() * 0.3); } });
        ticks.push((time, dt) => { squash = Math.max(0, squash - dt * 1.9); const w = 1 - Math.sin(squash * 11) * squash * 0.3; cloud.scale.set(2 - w, w * (1 + Math.sin(time * 1.6 + cx) * 0.03), 2 - w); });
      }
    } else if (n === 1) {
      // The wishing tree: silver bark and a crown of pink and gold, hung with little lamps.
      still.bar([0, -0.3, 0], [0.25, 2.4, 0], 0.5, { color: "#b9a7c4", of: "bark" }).bar([0.2, 2.2, 0], [-0.7, 4, 0.3], 0.26, { color: "#b9a7c4", of: "bark" }).bar([0.2, 2.2, 0], [1.2, 3.8, -0.3], 0.24, { color: "#b9a7c4", of: "bark" });
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; still.bar([Math.sin(a) * 0.3, 0.5, Math.cos(a) * 0.3], [Math.sin(a) * 1.05, -0.05, Math.cos(a) * 1.05], 0.14, { color: "#b9a7c4", of: "bark" }); }
      for (const [px, py, pz, s, c] of [[0, 5.2, 0, 2.2, "#ffb0dc"], [-1.6, 4.4, 0.5, 1.4, "#ff9ad0"], [1.7, 4.3, -0.5, 1.4, "#ffd98a"], [0.3, 4.2, 1.5, 1.2, "#ffc0e4"], [0, 4.3, -1.6, 1.2, "#ffe3a0"]] as const) puffs(still, random, [px, py, pz], s, s * 0.8, "#b0578f", c, 0.04, 5);
      for (let i = 0; i < 9; i++) { const a = i * 2.4; const [lx, lz, ly] = [Math.sin(a) * (1.2 + (i % 3) * 0.4), Math.cos(a) * (1.2 + (i % 3) * 0.4), 3 - (i % 3) * 0.35]; still.rod(0.012, 0.012, 1.1, { color: GOLD, at: [lx, ly + 0.6, lz] }, 3); yard.lit.add(starGeometry(0.17, 0.05), { color: "#ffe9a0", of: "plain", at: [lx, ly, lz], turn: [0, a, 0] }); yard.glow([lx, ly, lz], 1.8, "#a08a4a"); }
      spot("tree", "Make a wish", yard.world([0, 0, 0]), 2.6, yard.world([0, 1.6, 0]), 1.8);
      wakes.tree = () => playSound("star", 0.9);
    } else {
      // A rocket on its stand, ready for a very small festival.
      yard.at(x, z, 0.4, y);
      still.box(1.8, 0.24, 1.8, { color: OAK, at: [0, 0.12, 0] }, 0.05);
      for (const s of [-1, 1]) still.bar([s * 0.75, 0.2, 0], [s * 0.42, 1.5, 0], 0.08, { color: OAK, of: "wood" });
      still.rod(0.4, 0.4, 1.7, { color: "#e0483f", of: "gloss", at: [0, 1.4, 0] }, 14).cone(0.46, 0.8, { color: GOLD, at: [0, 2.65, 0] }, 14).ring(0.41, 0.06, { color: GOLD, at: [0, 0.95, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 16, 5).ring(0.41, 0.06, { color: GOLD, at: [0, 1.9, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 16, 5);
      still.add(starGeometry(0.24, 0.08), { color: "#fff3d6", at: [0, 1.45, 0.42] });
      for (const s of [-1, 0, 1]) still.box(0.08, 0.8, 0.5, { color: VIOLET, of: "gloss", at: [Math.sin(s * 2.1) * 0.5, 0.85, Math.cos(s * 2.1) * 0.5], turn: [0, s * 2.1, 0] }, 0.03);
      spot("rocket", "Light it", yard.world([0, 0, 0]), 2.8, yard.world([0, 1.5, 0]), 1.6);
      wakes.rocket = () => playSound("rocket");
      for (const [bx, bz] of [[-2.8, 1.4], [2.5, 2.4]]) still.rod(0.32, 0.36, 0.8, { color: "#3f6fa8", of: "wood", at: [bx, 0.4, bz] }, 12).cone(0.12, 0.5, { color: "#ffb03f", at: [bx, 1.1, bz] }, 8).cone(0.12, 0.45, { color: "#8ac34a", at: [bx + 0.15, 1.05, bz + 0.1] }, 8);
    }
    // Rings of light: one to arrive on and travel on from.
    const next = n === ISLES.length - 1 ? "gate-0" : `gate-${n + 2}`;
    ring(`gate-${n + 1}`, n === ISLES.length - 1 ? "Go down" : "Next island", x - 3.4, y, z - 2.6, next);
    yield;
  }
  yard.settle(false);
  const water = new Mesh(falls.geometry(), new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, uniforms: { time: clock },
    vertexShader: "varying vec2 at; void main() { at = vec2(uv.x, position.y); vec3 p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }",
    fragmentShader: `varying vec2 at; uniform float time;
      void main() {
        float streak = 0.5 + 0.5 * sin(at.x * 41.0 + sin(at.y * 0.7 + time * 3.0) * 0.8);
        float run = 0.5 + 0.5 * sin(at.y * 5.0 + time * 13.0 + sin(at.x * 23.0) * 3.0);
        gl_FragColor = vec4(mix(vec3(0.42, 0.82, 0.95), vec3(1.0), streak * run * 0.8), 0.68);
        #include <colorspace_fragment>
      }`,
  }));
  group.add(water);
  // Mist where the water comes apart in the air.
  const mist = new Kit();
  mist.add(new IcosahedronGeometry(1, 1), { color: "#ffffff", of: "plain" });
  const EACH = 8;
  const cloud: InstancedMesh = mist.many(new MeshBasicMaterial({ color: "#f4f0ff", transparent: true, opacity: 0.4, depthWrite: false }), ISLES.length * EACH);
  group.add(cloud);
  const put = new Matrix4();
  ticks.push((time) => {
    ISLES.forEach(({ x, z, y, r }, n) => {
      const yaw = n * 2.1;
      const [ex, ez] = [x + Math.sin(yaw) * (r + 0.6), z + Math.cos(yaw) * (r + 0.6)];
      for (let k = 0; k < EACH; k++) { const t = (time * 0.22 + k / EACH) % 1; const s = (0.35 + t) * Math.min(1, t * 5) * Math.min(1, (1 - t) * 2.5); cloud.setMatrixAt(n * EACH + k, put.makeScale(s, s * 0.7, s).setPosition(ex + Math.sin(k * 2.4) * (0.4 + t), y - 7.6 - t * 1.8, ez + Math.cos(k * 2.4) * (0.4 + t))); }
    });
    cloud.instanceMatrix.needsUpdate = true;
  });
  yard.at(0, 0, 0, 0);
}

/** Wavy the lake dragon: a long neck, a kind face, and four humps that follow it through the water. */
export function makeWavy(yard: Yard) {
  const skin = { color: "#2fa8a0", top: "#6fe0c0", of: "gloss" as const };
  const head = new Kit();
  // The neck rises from the pivot, which lies at the water.
  for (let i = 0; i < 9; i++) { const t = i / 8; head.ball({ ...skin, at: [0, -0.5 + t * 3.1, Math.sin(t * 2.6) * 0.5 - 0.15], size: 0.62 - t * 0.2 }, 12); if (i > 1) head.cone(0.13, 0.34, { color: "#ffd23f", of: "gloss", at: [0, -0.4 + t * 3.1, Math.sin(t * 2.6) * 0.5 - 0.68 + t * 0.2], turn: [-1.2, 0, 0], size: [0.5, 1, 1] }, 6); }
  head.ball({ ...skin, at: [0, 2.85, 0.5], size: [0.62, 0.56, 0.72] }, 18).ball({ ...skin, at: [0, 2.7, 1.1], size: [0.46, 0.34, 0.5] }, 16).ball({ color: "#d8fff0", of: "plain", at: [0, 2.58, 1.06], size: [0.42, 0.26, 0.48] }, 14);
  for (const s of [-1, 1]) {
    head.ball({ color: "#ffffff", of: "gloss", at: [s * 0.34, 3.12, 0.82], size: [0.2, 0.24, 0.16] }, 12).ball({ color: "#1f3a5a", of: "gloss", at: [s * 0.35, 3.13, 0.94], size: [0.11, 0.15, 0.08] }, 10).ball({ color: "#ffffff", at: [s * 0.31, 3.2, 1.01], size: 0.035 }, 6);
    head.ball({ color: "#ffa0c0", of: "plain", at: [s * 0.42, 2.78, 1.12], size: [0.1, 0.1, 0.07] }, 8).ball({ color: "#1f6f6a", at: [s * 0.16, 2.84, 1.55], size: 0.045 }, 6);
    head.cone(0.13, 0.5, { color: "#ffd23f", of: "gloss", at: [s * 0.3, 3.5, 0.3], turn: [-0.3, 0, s * -0.3] }, 8).cone(0.26, 0.7, { color: "#6fe0c0", of: "gloss", at: [s * 0.68, 2.98, 0.35], turn: [0, 0, s * -1.3], size: [1, 1, 0.3] }, 5);
  }
  head.ring(0.2, 0.028, { color: "#14605c", at: [0, 2.68, 1.52], turn: [0.3, 0, Math.PI], size: [1.2, 0.7, 1] }, Math.PI, 12, 4);
  const root = new Group();
  yard.group.add(root);
  const neck = yard.piece(head, [0, 0, 0], 0, yard.paint, root);
  const hump = new Kit();
  hump.ball({ ...skin, at: [0, -0.35, 0], size: [0.78, 0.95, 1.25] }, 16).cone(0.17, 0.42, { color: "#ffd23f", of: "gloss", at: [0, 0.68, 0.1], size: [0.5, 1, 1] }, 6).cone(0.15, 0.36, { color: "#ffd23f", of: "gloss", at: [0, 0.58, -0.55], turn: [-0.4, 0, 0], size: [0.5, 1, 1] }, 6);
  const humps = hump.many(yard.paint, 4);
  yard.group.add(humps);
  return { root, neck, humps };
}
