import { CylinderGeometry, IcosahedronGeometry } from "three";
import { playSound } from "@/lib/sound";
import { Kit, TAU } from "../kit";
import { cart, curve, music, railway, type Beyond } from "./parts";

const RED = "#b02a22";
const GREEN = "#1f5e3c";
const BRASS = "#d9a441";
const CREAM = "#efe3c8";
const IRON = "#2b2f3f";
const STEEL = "#8f959c";
const BRICK = "#a2553c";
const SLATE = "#4c535e";
const WOOD = "#6e4c30";
const WOOD_LIGHT = "#b08a5a";
const STONE = "#96948c";
const WOOL = "#ece6d8";

export const land: Beyond = {
  wild: {
    critter: {
      count: 8, size: 1.15, joy: [WOOL, "#ffffff", BRASS],
      build: (kit) => {
        kit.ball({ color: WOOL, at: [0, 0.46, -0.05], size: [0.27, 0.25, 0.36] }, 12);
        for (let i = 0; i < 12; i++) { const a = i * 2.4; const y = 1 - (i + 0.5) / 7; const f = Math.sqrt(Math.max(0, 1 - y * y)); kit.ball({ color: WOOL, top: "#fffaf0", at: [Math.sin(a) * f * 0.21, 0.48 + y * 0.19, -0.05 + Math.cos(a) * f * 0.29], size: 0.13 }, 7); }
        kit.ball({ color: "#3b3432", at: [0, 0.66, 0.36], size: [0.12, 0.15, 0.17], turn: [0.4, 0, 0] }, 10).ball({ color: WOOL, at: [0, 0.8, 0.28], size: [0.13, 0.08, 0.11] }, 8);
        for (const x of [-1, 1]) { kit.ball({ color: "#3b3432", at: [x * 0.16, 0.71, 0.29], size: [0.1, 0.04, 0.055], turn: [0, 0, -x * 0.4] }, 7).ball({ color: "#ffffff", at: [x * 0.09, 0.71, 0.45], size: 0.035 }, 7).ball({ color: "#120f0e", at: [x * 0.095, 0.71, 0.475], size: 0.02 }, 6); for (const z of [-0.24, 0.16]) kit.rod(0.045, 0.045, 0.3, { color: "#3b3432", at: [x * 0.13, 0.15, z] }, 7); }
      },
    },
    ball: { count: 7, size: 1, build: (kit) => { kit.add(new CylinderGeometry(0.5, 0.5, 0.92, 16).rotateZ(Math.PI / 2), { color: WOOD_LIGHT, of: "wood" }); for (const x of [-0.32, 0.32]) kit.rod(0.52, 0.52, 0.09, { color: STEEL, at: [x, 0, 0], turn: [0, 0, Math.PI / 2] }, 16); } },
    find: { name: "Golden ticket", colors: [BRASS, "#fff0b8", "#ffffff"], build: (kit) => { kit.box(0.52, 0.28, 0.035, { color: "#f6bd35", of: "enamel" }, 0.012).box(0.36, 0.05, 0.045, { color: RED, at: [0, 0.05, 0] }, 0.01).box(0.26, 0.04, 0.045, { color: RED, at: [0, -0.05, 0] }, 0.01); } },
    rover: {
      name: "Little engine", seat: [0, 0.75, -0.62], dust: ["#ffffff", "#e6e6ea"],
      build: (kit) => {
        kit.box(1.1, 0.16, 2.5, { color: IRON, at: [0, 0.5, 0] }, 0.05).rod(0.42, 0.42, 1.35, { color: GREEN, at: [0, 1, 0.48], turn: [Math.PI / 2, 0, 0] }, 22).rod(0.44, 0.44, 0.1, { color: BRASS, at: [0, 1, 0.3], turn: [Math.PI / 2, 0, 0] }, 22).rod(0.38, 0.38, 0.08, { color: IRON, at: [0, 1, 1.18], turn: [Math.PI / 2, 0, 0] }, 20);
        kit.rod(0.13, 0.19, 0.55, { color: IRON, at: [0, 1.6, 0.86] }, 14).ball({ color: BRASS, at: [0, 1.46, 0.25], size: [0.17, 0.2, 0.17] }, 12).box(1.1, 0.7, 0.12, { color: RED, at: [0, 0.95, -0.24] }, 0.04);
        for (const x of [-0.5, 0.5]) kit.box(0.1, 0.5, 1, { color: RED, at: [x, 0.8, -0.72] }, 0.04);
        kit.box(1.1, 0.7, 0.1, { color: RED, at: [0, 0.9, -1.22] }, 0.04).ball({ color: "#fff0a8", at: [0, 1.42, 1.16], size: 0.12 }, 10).cone(0.55, 0.5, { color: RED, at: [0, 0.3, 1.38], turn: [0.5, 0, 0], size: [1, 1, 0.4] }, 4);
      },
      wheel: { radius: 0.36, at: [[-0.6, 0.8], [0.6, 0.8], [-0.6, 0], [0.6, 0], [-0.6, -0.8], [0.6, -0.8]], build: (kit) => { kit.ring(0.325, 0.035, { color: STEEL, turn: [0, Math.PI / 2, 0], size: [1, 1, 2] }, TAU, 24, 6).ring(0.28, 0.035, { color: RED, turn: [0, Math.PI / 2, 0] }, TAU, 20, 6).rod(0.09, 0.09, 0.14, { color: BRASS, turn: [0, 0, Math.PI / 2] }, 10); for (let i = 0; i < 4; i++) kit.box(0.05, 0.6, 0.05, { color: RED, turn: [(i / 4) * Math.PI, 0, 0] }, 0.01); } },
    },
  },
  places: [
    (site) => {
      railway(site, "Mine train", [[0, 0.4, 5], [-4.8, 0.5, 4.4], [-8.4, 0.9, 1.4], [-8, 3, -3.4], [-3.4, 5, -5.6], [1.4, 5.6, -3.2], [4.2, 3, -0.4], [7.4, 1, -2.8], [9, 0.8, 0.6], [6.8, 0.6, 3.6], [3.4, 0.4, 5]], cart(WOOD_LIGHT, IRON, WOOD), [0, 0.72, -0.15], { rail: STEEL, tie: WOOD, post: WOOD, wide: 0.62 });
      const kit = site.still;
      for (const x of [-1.5, 1.5]) kit.box(0.3, 4.2, 0.3, { color: WOOD, at: [-8.2 + x, 2.1, 1.6] }, 0.04);
      kit.box(3.8, 0.34, 0.4, { color: WOOD, at: [-8.2, 4.3, 1.6] }, 0.05);
      for (let i = 0; i < 9; i++) kit.add(new IcosahedronGeometry(0.5 + site.random() * 0.8, 1), { color: STONE, at: [-3 + site.random() * 5, 0.2, -1.5 + site.random() * 3], of: "stone" });
      for (let i = 0; i < 7; i++) kit.add(new IcosahedronGeometry(0.24, 0), { color: ["#5fc4c0", "#b56fc4", BRASS][i % 3], of: "glass", at: [-2.6 + i * 0.7, 0.95 + (i % 3) * 0.2, -0.4 + (i % 2)], turn: [i, i, 0], size: [1, 1.7, 1] });
      site.solid(2.4, [-0.6, 0, 0]);
    },
    (site) => {
      // The station clock: its hands race around, and it strikes.
      const kit = site.still;
      kit.box(4.6, 0.6, 4.6, { color: STONE, at: [0, 0.3, 0] }, 0.06).box(3.4, 8, 3.4, { color: BRICK, at: [0, 4.3, 0] }, 0.05);
      for (const x of [-1.6, 1.6]) for (const z of [-1.6, 1.6]) kit.box(0.5, 8, 0.5, { color: STONE, at: [x, 4.3, z] }, 0.05);
      kit.box(4, 0.4, 4, { color: STONE, at: [0, 8.4, 0] }, 0.06).cone(3, 3, { color: SLATE, at: [0, 10.1, 0], turn: [0, Math.PI / 4, 0] }, 4).ball({ color: BRASS, at: [0, 11.8, 0], size: 0.24 }, 12);
      kit.rod(1.25, 1.25, 0.12, { color: CREAM, at: [0, 6.4, 1.72], turn: [Math.PI / 2, 0, 0] }, 32).ring(1.27, 0.1, { color: BRASS, at: [0, 6.4, 1.76] }, TAU, 36, 6);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.box(0.08, i % 3 ? 0.16 : 0.3, 0.04, { color: IRON, at: [Math.sin(a) * 1.02, 6.4 + Math.cos(a) * 1.02, 1.8], turn: [0, 0, -a] }, 0.01); }
      kit.box(1.1, 2, 0.14, { color: GREEN, at: [0, 1.5, 1.72] }, 0.05).ball({ color: BRASS, at: [0.38, 1.4, 1.84], size: 0.07 }, 8);
      const hands = [1.0, 0.68].map((long, i) => { const hand = new Kit(); hand.box(0.09 + i * 0.04, long, 0.05, { color: IRON, at: [0, long / 2 - 0.08, 0] }, 0.02); return site.piece(hand, [0, 6.4, 1.84 + i * 0.03]); });
      let spin = 0;
      let now = 1.2;
      site.tick((_t, dt) => { spin = Math.max(0, spin - dt); now += dt * (0.02 + Math.min(1, spin) * 5); hands[0].rotation.z = -now * 2; hands[1].rotation.z = -now / 6; });
      site.solid(2.6);
      site.play("Clock tower", { hit: [0, 4, 1.7], reach: 3, stand: [0, 0, 4] }, () => { spin = 3.4; playSound("bell", 0.7); setTimeout(() => playSound("bell", 0.7), 900); return site.poke(null, [0, 6.4, 2.2], [BRASS, CREAM, RED]); });
    },
    (site) => { music(site, "Singing sleepers", curve(8, 1.6, 2.6, -1), [RED, "#c4683a", BRASS, "#5f8f4a", "#3f8f8f", "#1f4a94", "#6f4f9c", "#a84f74"], (kit) => { kit.box(1.25, 0.18, 0.9, { color: "#d8d8dc", top: "#ffffff", tint: true, at: [0, 0.07, 0] }, 0.05); for (const x of [-0.5, 0.5]) kit.rod(0.07, 0.07, 0.05, { color: BRASS, at: [x, 0.18, 0] }, 8); });
      const kit = site.still;
      for (const x of [-7.6, 7.6]) { kit.rod(0.12, 0.1, 4.4, { color: CREAM, at: [x, 2.2, -2] }, 10).box(1.5, 0.3, 0.08, { color: RED, at: [x + 0.6, 4, -2], turn: [0, 0, 0.45] }, 0.03).ball({ color: x < 0 ? "#5fd08a" : "#ff7a5a", at: [x, 4.5, -2], size: 0.18 }, 10); }
    },
    (site) => {
      // A playground engine with a slide out of its cab.
      const kit = site.still;
      kit.box(2.4, 0.4, 7, { color: WOOD, at: [0, 1, -1] }, 0.06).rod(1.05, 1.05, 3.6, { color: RED, at: [0, 2.2, 0.8], turn: [Math.PI / 2, 0, 0] }, 28);
      for (const z of [-0.4, 0.9, 2.2]) kit.rod(1.09, 1.09, 0.14, { color: BRASS, at: [0, 2.2, z], turn: [Math.PI / 2, 0, 0] }, 28);
      kit.rod(1, 1, 0.12, { color: IRON, at: [0, 2.2, 2.66], turn: [Math.PI / 2, 0, 0] }, 28).rod(0.3, 0.46, 1.3, { color: IRON, at: [0, 3.8, 2] }, 18).ball({ color: BRASS, at: [0, 3.3, 0.4], size: [0.4, 0.45, 0.4] }, 14);
      for (const x of [-1.1, 1.1]) for (const z of [-3, -1.4]) kit.box(0.14, 3, 0.14, { color: GREEN, at: [x, 2.7, z] }, 0.03);
      kit.box(2.7, 0.2, 2.4, { color: SLATE, at: [0, 4.3, -2.2] }, 0.08).box(2.3, 0.14, 2, { color: WOOD_LIGHT, at: [0, 2, -2.2] }, 0.04);
      for (const x of [-1.2, 1.2]) for (const z of [-3.4, -1.4, 0.6, 2]) { kit.ring(0.62, 0.11, { color: GREEN, at: [x, 0.72, z], turn: [0, Math.PI / 2, 0] }, TAU, 24, 6); for (let i = 0; i < 3; i++) kit.box(0.08, 1.2, 0.09, { color: GREEN, at: [x, 0.72, z], turn: [(i / 3) * Math.PI, 0, 0] }, 0.02); }
      for (let i = 0; i <= 8; i++) { const t = i / 8; kit.box(0.6, 0.1, 1.1, { color: BRASS, at: [1.6 + t * 3.6, 1.95 * (1 - t) ** 1.2 + 0.25, -2.2], turn: [0, 0, -0.5 * (1 - t * 0.8)] }, 0.03); }
      for (let i = 0; i < 6; i++) kit.bar([-1.7 + i * 0.09, 0.3 + i * 0.34, -2.6], [-1.7 + i * 0.09, 0.3 + i * 0.34, -1.8], 0.05, { color: IRON });
      site.solid(1.7, [0, 0, 1]); site.solid(1.6, [0, 0, -2.2]);
      site.play("Engine slide", { hit: [0, 2.4, 0], reach: 3.2, stand: [5.4, 0, -0.6] }, () => { playSound("whistle"); return site.along([[5.4, 0, -0.6], [6.7, 0, -2], [5.2, 0, -4.8], [1.6, 0, -5.8], [-2.6, 0, -5], [-1.8, 0.8, -2.2], [-1.2, 2.2, -2.2], [0, 2.15, -2.2], [1.3, 2.15, -2.2], [2.6, 1.35, -2.2], [4, 0.6, -2.2], [5.6, 0.3, -2.2], [6.2, 0, -1.4]], 7); });
    },
  ],
};
