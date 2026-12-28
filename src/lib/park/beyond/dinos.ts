import { IcosahedronGeometry } from "three";
import { playSound } from "@/lib/sound";
import { puffs } from "../build";
import { Kit, TAU, type Triple } from "../kit";
import { made } from "../surface";
import { curve, music, railway, type Beyond } from "./parts";

const BONE = "#e9dcbf";
const LOG = "#7a5636";
const PLANK = "#a87f52";
const ROCK = "#8d7a6b";
const CLAY = "#b0603c";
const MOSS = "#5f7f3a";
const AMBER = "#e0912a";
const HIDE = "#6f9f7a";
const BELLY = "#e3dcb0";
const JEEP = "#c98a2c";
const VINE = "#4f7a3a";
made("bark", LOG);
made("wood", PLANK);
made("stone", BONE);
made("enamel", JEEP);

const sampleJeep = (kit: Kit) => {
  kit.box(1.3, 0.42, 2.4, { color: JEEP, at: [0, 0.72, 0] }, 0.1).box(1.2, 0.3, 0.8, { color: JEEP, at: [0, 1, 0.76] }, 0.08).box(0.95, 0.12, 0.8, { color: "#4c3a28", at: [0, 0.95, -0.3] }, 0.05).box(1, 0.5, 0.14, { color: "#4c3a28", at: [0, 1.16, -0.76], turn: [-0.12, 0, 0] }, 0.06);
  // Painted like a tiger, for a safari.
  for (const x of [-0.655, 0.655]) for (let i = 0; i < 5; i++) kit.box(0.02, 0.32, 0.1, { color: "#3f3324", at: [x, 0.72, -0.95 + i * 0.45], turn: [0.35, 0, 0] }, 0.008);
  for (const x of [-0.58, 0.58]) { kit.bar([x, 0.9, 0.34], [x, 1.65, 0.24], 0.04, { color: "#3f3324" }).ball({ color: "#fff3cf", at: [x * 0.66, 1.02, 1.17], size: 0.14 }, 10); }
  kit.bar([-0.58, 1.65, 0.24], [0.58, 1.65, 0.24], 0.04, { color: "#3f3324" }).ring(0.2, 0.03, { color: "#24262c", at: [0, 1.22, 0.16], turn: [-0.6, 0, 0] }, TAU, 18, 6).rod(0.38, 0.38, 0.2, { color: "#24262c", at: [0, 0.95, -1.28], turn: [Math.PI / 2, 0, 0] }, 18);
};

export const land: Beyond = {
  wild: {
    critter: {
      count: 9, size: 1.05, joy: [AMBER, HIDE, "#ffffff"],
      build: (kit) => {
        kit.ball({ color: HIDE, at: [0, 0.38, -0.05], size: [0.2, 0.23, 0.26] }, 12).ball({ color: BELLY, at: [0, 0.35, 0.05], size: [0.15, 0.19, 0.18] }, 10).ball({ color: HIDE, at: [0, 0.73, 0.14], size: [0.2, 0.18, 0.22] }, 12).ball({ color: HIDE, at: [0, 0.67, 0.31], size: [0.13, 0.095, 0.13] }, 10);
        kit.bar([0, 0.32, -0.2], [0, 0.18, -0.52], 0.08, { color: HIDE }).ball({ color: HIDE, at: [0, 0.17, -0.56], size: [0.07, 0.06, 0.13] }, 8);
        for (const x of [-1, 1]) kit.ball({ color: "#ffffff", at: [x * 0.12, 0.79, 0.29], size: 0.06 }, 8).ball({ color: "#1c1712", at: [x * 0.125, 0.79, 0.335], size: 0.035 }, 7).ball({ color: HIDE, at: [x * 0.13, 0.08, 0.02], size: [0.08, 0.08, 0.14] }, 8).bar([x * 0.15, 0.47, 0.12], [x * 0.17, 0.38, 0.27], 0.035, { color: HIDE });
        for (let i = 0; i < 5; i++) kit.cone(0.05, 0.13, { color: AMBER, at: [0, 0.92 - i * 0.14, 0.04 - i * 0.09 - (i > 1 ? 0.06 : 0)], turn: [-0.5 - i * 0.15, 0, 0] }, 6);
      },
    },
    ball: { count: 7, size: 1.15, build: (kit) => { kit.add(new IcosahedronGeometry(0.5, 2), { color: ROCK, of: "stone" }); } },
    find: { name: "Amber stone", colors: [AMBER, "#ffd98a", "#ffffff"], build: (kit) => { kit.add(new IcosahedronGeometry(0.24, 1), { color: AMBER, top: "#f5bd5a", of: "glass", size: [0.85, 1.15, 0.7] }).ball({ color: "#3f2a14", at: [0, 0, 0.13], size: [0.05, 0.08, 0.04] }, 8); } },
    rover: {
      name: "Safari jeep", seat: [0, 0.78, -0.2], dust: ["#c9a874", "#e0c89a"], build: sampleJeep,
      wheel: { radius: 0.42, at: [[-0.72, 0.8], [0.72, 0.8], [-0.72, -0.8], [0.72, -0.8]], build: (kit) => { kit.rod(0.42, 0.42, 0.28, { color: "#24262c", turn: [0, 0, Math.PI / 2] }, 18).rod(0.2, 0.2, 0.3, { color: "#d9cfae", turn: [0, 0, Math.PI / 2] }, 10); for (let i = 0; i < 10; i++) kit.box(0.3, 0.07, 0.08, { color: "#24262c", at: [0, Math.cos((i / 10) * TAU) * 0.42, Math.sin((i / 10) * TAU) * 0.42], turn: [(i / 10) * TAU, 0, 0] }, 0.01); } },
    },
  },
  places: [
    (site) => {
      // The bones of a giant, with a way up its back and down its tail.
      const kit = site.still;
      const spine: Triple[] = [[7, 5.6, 0], [5.6, 5, 0], [4, 3.9, 0], [2, 3.6, 0], [0, 3.7, 0], [-2, 3.2, 0], [-4, 2.2, 0], [-6, 1.1, 0], [-8, 0.45, 0]];
      spine.forEach((p, i) => { if (i) kit.bar(spine[i - 1], p, 0.2 - i * 0.008, { color: BONE }); kit.ball({ color: BONE, at: p, size: [0.34, 0.3, 0.42] }, 10).cone(0.14, 0.5, { color: BONE, at: [p[0], p[1] + 0.4, 0] }, 7); });
      for (let i = 0; i < 6; i++) for (const z of [-1, 1]) { const x = 3 - i * 0.95; const r = 1.55 - Math.abs(i - 2) * 0.14; kit.ring(r, 0.1, { color: BONE, at: [x, 3.6 - r, 0], turn: [0, z > 0 ? -Math.PI / 2 : Math.PI / 2, 0.35] }, Math.PI * 0.72, 14, 7); }
      for (const x of [3.2, -1.6]) for (const z of [-1.25, 1.25]) { kit.bar([x, 3.3, z * 0.5], [x + 0.4, 1.7, z], 0.17, { color: BONE }).bar([x + 0.4, 1.7, z], [x, 0.1, z], 0.14, { color: BONE }).ball({ color: BONE, at: [x + 0.4, 1.7, z], size: 0.25 }, 9).ball({ color: BONE, at: [x + 0.2, 0.12, z], size: [0.45, 0.16, 0.28] }, 9); site.solid(0.5, [x, 0, z]); }
      kit.ball({ color: BONE, at: [7.9, 5.7, 0], size: [1.05, 0.62, 0.6] }, 14).ball({ color: BONE, at: [8.7, 5.5, 0], size: [0.6, 0.4, 0.44] }, 12).box(1.7, 0.16, 0.6, { color: BONE, at: [8.2, 4.95, 0], turn: [0, 0, 0.12] }, 0.07);
      for (const z of [-1, 1]) { kit.ball({ color: "#2a211a", at: [7.95, 5.85, z * 0.5], size: [0.24, 0.22, 0.14] }, 10); for (let i = 0; i < 5; i++) kit.cone(0.07, 0.24, { color: BONE, at: [8 + i * 0.24, 5.14, z * 0.32], turn: [Math.PI, 0, 0] }, 6); }
      site.play("Bone slide", { hit: [0, 3, 0], reach: 4, stand: [6, 0, 3.4] }, () => site.along([[6, 0, 3.4], [5.4, 0.4, 1.8], [4.4, 2.4, 0.8], [4, 4.3, 0], [2, 4, 0], [0, 4.1, 0], [-2, 3.6, 0], [-4, 2.6, 0], [-6, 1.5, 0], [-8, 0.8, 0], [-9.4, 0, 0.6]], 6.5, 0, 1.5));
    },
    (site) => {
      railway(site, "Log flume", [[0, 0.5, 5], [-5, 0.7, 4.4], [-8.4, 1.6, 0.6], [-6.4, 4.6, -4.4], [-1, 6, -5.2], [2.6, 5.8, -3.6], [3.6, 1.4, 0.4], [6, 0.9, 2], [8.8, 1.4, -0.6], [8.2, 0.7, 3.4], [4, 0.5, 5]], (() => { const kit = new Kit(); kit.rod(0.62, 0.62, 2.3, { color: LOG, at: [0, 0.42, 0], turn: [Math.PI / 2, 0, 0] }, 16).box(0.82, 0.2, 1.7, { color: PLANK, at: [0, 0.95, 0] }, 0.06).rod(0.5, 0.5, 0.04, { color: "#d9b98a", of: "wood", at: [0, 0.42, 1.16], turn: [Math.PI / 2, 0, 0] }, 16); return kit; })(), [0, 0.98, -0.1], { rail: PLANK, tie: "#6fb3b8", post: LOG, wide: 1.25 });
      const kit = site.still;
      for (let i = 0; i < 8; i++) kit.add(new IcosahedronGeometry(0.7 + site.random() * 0.9, 1), { color: ROCK, of: "stone", at: [-3.4 + site.random() * 4, 0.2, -2.6 + site.random() * 3] });
      kit.rod(1.9, 1.9, 0.12, { color: "#5aa8a4", of: "glass", at: [5.6, 0.1, 1.2] }, 24);
      site.solid(2.6, [-1.4, 0, -1]);
    },
    (site) => { music(site, "Footprint song", curve(8, 1.75, 2.8, -1), ["#b5523a", "#c9803a", "#cfa83f", "#7f9a48", "#4f8f7a", "#4f78a0", "#7a5f9c", "#a85a78"], (kit) => { kit.ball({ color: "#d8d4cc", top: "#ffffff", tint: true, at: [0, 0.02, -0.18], size: [0.4, 0.12, 0.42] }, 12); for (const a of [-0.55, 0, 0.55]) kit.ball({ color: "#d8d4cc", top: "#ffffff", tint: true, at: [Math.sin(a) * 0.55, 0.02, Math.cos(a) * 0.55 - 0.12], size: [0.14, 0.1, 0.27], turn: [0, a, 0] }, 9); });
      const kit = site.still;
      for (const x of [-6.6, 6.6]) { kit.box(1.1, 4.2, 0.9, { color: ROCK, of: "stone", at: [x, 2.1, -3] }, 0.2, 3).ball({ color: MOSS, of: "turf", at: [x, 4.2, -3], size: [0.7, 0.2, 0.6] }, 10); }
      kit.box(15, 0.9, 1.1, { color: ROCK, of: "stone", at: [0, 4.6, -3] }, 0.2, 3);
      site.solid(0.9, [-6.6, 0, -3]); site.solid(0.9, [6.6, 0, -3]);
    },
    (site) => {
      // Two giant trees with a vine between them.
      const kit = site.still;
      for (const x of [-5, 5]) {
        kit.rod(1.1, 0.6, 7.6, { color: LOG, at: [x, 3.8, -1] }, 14).rod(1.7, 1, 0.8, { color: LOG, at: [x, 0.3, -1] }, 12);
        puffs(kit, site.random, [x, 8.6, -1], 3.6, 2.2, "#35703a", "#86b04a", 0.04, 9);
        for (const a of [0.4, 2.2, 4.3]) kit.bar([x, 5.4, -1], [x + Math.sin(a) * 2, 7.4, -1 + Math.cos(a) * 1.6], 0.18, { color: LOG });
        kit.rod(1.9, 1.9, 0.16, { color: PLANK, at: [x, 3, -0.4] }, 18);
        site.solid(1.5, [x, 0, -1]);
      }
      kit.bar([-5, 7.8, -0.6], [5, 7.8, -0.6], 0.2, { color: LOG });
      const rope = new Kit();
      rope.bar([0, 0, 0], [0, -5.2, 0], 0.07, { color: VINE }).box(0.9, 0.12, 0.5, { color: PLANK, at: [0, -5.25, 0] }, 0.04);
      for (let i = 0; i < 9; i++) rope.ball({ color: VINE, top: "#86b04a", at: [i % 2 ? 0.13 : -0.13, -0.5 - i * 0.5, 0], size: [0.16, 0.05, 0.1], turn: [0, 0, i % 2 ? -0.4 : 0.4] }, 7);
      const vine = site.piece(rope, [0, 7.7, -0.6]);
      let push = 0;
      site.tick((t, dt) => { push = Math.max(0, push - dt); vine.rotation.z = Math.sin(t * 1.35) * (0.12 + Math.min(1, push) * 0.62); });
      site.play("Vine swing", { hit: [0, 2.6, -0.4], reach: 2.4, stand: [0, 0, 2.4] }, () => { push = 9.4; playSound("boing"); return site.ride(vine, [0, -5.18, 0], 0, 9.4); });
      site.play("Tree lookout", { hit: [5, 3.6, 0.6], reach: 2.2, stand: [5, 0, 2.6] }, () => { playSound("roar", 1.3); return site.along([[5, 0, 2.6], [5, 0.6, 1.8], [5, 2.8, 1.6], [5, 3.1, 0.7], [4, 3.1, 0.9], [5.9, 3.1, 0.8], [5, 3.1, 1.2], [5, 1.6, 2.4], [5, 0, 3.4]], 6.5, 0, 1.4); });
      kit.box(0.5, 0.06, 0.5, { color: CLAY, at: [5, 3.12, 0.6] }, 0.02);
    },
  ],
};
