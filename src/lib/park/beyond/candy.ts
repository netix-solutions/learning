import { SphereGeometry } from "three";
import { Kit, TAU } from "../kit";
import { made } from "../surface";
import { cart, curve, music, railway, type Beyond } from "./parts";

const CHERRY = "#cf3446";
const ROSE = "#e58aa8";
const CREAM = "#f6ead8";
const MINT = "#7cc9b0";
const HONEY = "#e2ab3c";
const PLUM = "#8a62b0";
const BERRY = "#5b8fc9";
const COCOA = "#5e3520";
const WAFER = "#cf9a5c";
made("enamel", CHERRY, MINT, HONEY, PLUM, BERRY);
made("biscuit", COCOA, WAFER);

const gummy = (kit: Kit, color: string) => {
  kit.ball({ color, at: [0, 0.32, 0], size: [0.22, 0.25, 0.19], tint: true }, 12).ball({ color, at: [0, 0.7, 0.03], size: [0.19, 0.18, 0.17], tint: true }, 12).ball({ color, at: [0, 0.66, 0.18], size: [0.09, 0.07, 0.07], tint: true }, 8);
  for (const x of [-1, 1]) kit.ball({ color, at: [x * 0.14, 0.86, 0], size: [0.07, 0.07, 0.05], tint: true }, 8).ball({ color, at: [x * 0.2, 0.42, 0.13], size: [0.08, 0.08, 0.13], tint: true }, 8).ball({ color, at: [x * 0.13, 0.1, 0.1], size: [0.1, 0.1, 0.16], tint: true }, 8).ball({ color: "#3a1c18", at: [x * 0.08, 0.74, 0.18], size: 0.026 }, 6);
};

export const land: Beyond = {
  wild: {
    critter: { count: 10, joy: [CHERRY, HONEY, MINT, "#ffffff"], build: (kit) => gummy(kit, "#d8584f") },
    ball: { count: 8, size: 1, build: (kit) => { kit.ball({ color: HONEY, size: 0.5, of: "enamel" }, 20); kit.ring(0.5, 0.05, { color: CHERRY }, TAU, 28, 6).ring(0.5, 0.05, { color: CREAM, turn: [0, Math.PI / 2, 0] }, TAU, 28, 6).ring(0.5, 0.05, { color: CHERRY, turn: [Math.PI / 2, 0, 0] }, TAU, 28, 6); } },
    find: { name: "Golden sweet", colors: [HONEY, "#fff0b8", CHERRY], build: (kit) => { kit.ball({ color: "#f6bd35", of: "enamel", size: [0.19, 0.15, 0.15] }, 12); for (const x of [-1, 1]) kit.cone(0.15, 0.2, { color: "#ffd977", of: "enamel", at: [x * 0.26, 0, 0], turn: [0, 0, x * Math.PI / 2] }, 9); } },
    rover: {
      name: "Cupcake car", seat: [0, 0.95, -0.15], dust: ["#ffffff", "#f4b8cc", "#ffe9a8"],
      build: (kit) => {
        kit.rod(0.72, 0.95, 0.75, { color: WAFER, at: [0, 0.72, 0] }, 24); for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; kit.bar([Math.sin(a) * 0.74, 0.36, Math.cos(a) * 0.74], [Math.sin(a) * 0.97, 1.08, Math.cos(a) * 0.97], 0.035, { color: COCOA }); }
        kit.ring(0.82, 0.24, { color: ROSE, top: CREAM, at: [0, 1.15, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 28, 10).ring(0.72, 0.17, { color: ROSE, top: CREAM, at: [0, 1.42, 0], turn: [Math.PI / 2, 0, 0] }, TAU * 0.6, 20, 9).rod(0.62, 0.62, 0.08, { color: COCOA, at: [0, 0.98, 0] }, 18);
        for (let i = 0; i < 16; i++) { const a = i * 2.4; kit.ball({ color: [CHERRY, MINT, HONEY, BERRY][i % 4], at: [Math.sin(a) * 0.86, 1.36, Math.cos(a) * 0.86], size: [0.05, 0.05, 0.1], turn: [0, a * 2, 0] }, 6); }
        for (const x of [-0.34, 0.34]) kit.ball({ color: "#fff3cf", at: [x, 0.8, 0.86], size: 0.13 }, 10);
        kit.ball({ color: CHERRY, at: [0, 1.62, -0.7], size: 0.2 }, 12);
      },
      wheel: { radius: 0.36, at: [[-0.78, 0.55], [0.78, 0.55], [-0.78, -0.55], [0.78, -0.55]], build: (kit) => { kit.rod(0.36, 0.36, 0.2, { color: CREAM, turn: [0, 0, Math.PI / 2] }, 20); for (let i = 0; i < 6; i++) kit.box(0.22, 0.32, 0.09, { color: CHERRY, at: [0, Math.cos((i / 6) * TAU) * 0.18, Math.sin((i / 6) * TAU) * 0.18], turn: [(i / 6) * TAU, 0, 0] }, 0.03); } },
    },
  },
  places: [
    (site) => {
      // Teacups that turn on a saucer.
      const kit = site.still;
      kit.rod(5, 4.7, 0.34, { color: CREAM, of: "enamel", at: [0, 0.17, 0] }, 44).ring(4.85, 0.14, { color: ROSE, at: [0, 0.36, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 48, 6).ball({ color: CREAM, of: "enamel", at: [0, 1.5, 0], size: [1.3, 1.15, 1.3] }, 24).rod(0.75, 0.6, 0.2, { color: ROSE, at: [0, 2.62, 0] }, 18).ball({ color: HONEY, at: [0, 2.86, 0], size: 0.2 }, 10).bar([1, 1.4, 0], [2, 2.2, 0], 0.2, { color: CREAM, of: "enamel" }).ring(0.6, 0.13, { color: ROSE, at: [-1.4, 1.6, 0] }, TAU, 20, 7);
      const cups = [CHERRY, MINT, HONEY, PLUM, BERRY].map((color) => {
        const cup = new Kit();
        cup.rod(1.05, 1.08, 0.12, { color: CREAM, of: "enamel", at: [0, 0.06, 0] }, 24).rod(0.5, 0.86, 0.75, { color, at: [0, 0.5, 0] }, 24).ring(0.86, 0.07, { color: CREAM, of: "enamel", at: [0, 0.88, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 28, 6).rod(0.76, 0.76, 0.05, { color: COCOA, at: [0, 0.8, 0] }, 20).ring(0.27, 0.07, { color, at: [0.95, 0.5, 0] }, TAU, 16, 6);
        return site.piece(cup);
      });
      let turn = 0; let quick = 0;
      site.tick((_t, dt, glee) => { quick = Math.max(0, quick - dt); turn += dt * (0.25 + glee * 0.8 + Math.min(1, quick) * 0.8); cups.forEach((cup, i) => { const a = turn + (i / 5) * TAU; cup.position.set(Math.sin(a) * 3.3, 0.36, Math.cos(a) * 3.3); cup.rotation.y = -turn * 2.6 + i; }); });
      site.solid(5);
      site.play("Teacups", { hit: [0, 1.4, 1], reach: 3.8, stand: [0, 0, 6] }, () => { quick = 9; return site.ride(cups[0], [0, 0.55, 0], 0, 9.5); });
    },
    (site) => {
      railway(site, "Chocolate express", [[0, 0.5, 5], [-4.6, 0.8, 4.6], [-8.4, 2.4, 1.6], [-7.6, 5.4, -3.6], [-3, 6.4, -5.6], [0.6, 3, -3.4], [3, 1.4, -0.4], [6.4, 3, -3.4], [9, 3.6, 0], [7, 1.4, 3.4], [3.6, 0.5, 5]], cart(CHERRY, CREAM, ROSE), [0, 0.72, -0.15], { rail: COCOA, tie: WAFER, post: CREAM });
      const kit = site.still;
      kit.add(new SphereGeometry(2.4, 26, 14, 0, TAU, 0, Math.PI / 2), { color: ROSE, at: [-3.2, 0, 0.2], size: [1, 1.2, 1], of: "enamel" }).ball({ color: CHERRY, at: [-3.2, 3.1, 0.2], size: 0.42 }, 14);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.ball({ color: CREAM, at: [-3.2 + Math.sin(a) * 2.4, 0.2, 0.2 + Math.cos(a) * 2.4], size: 0.42 }, 10); }
      site.solid(2.7, [-3.2, 0, 0.2]);
    },
    (site) => { music(site, "Button song", curve(8, 1.7, 3, -1), [CHERRY, "#e0813c", HONEY, "#8ab04f", MINT, BERRY, PLUM, ROSE], (kit) => { kit.rod(0.62, 0.58, 0.18, { color: "#d8d4d6", top: "#ffffff", tint: true, at: [0, 0.07, 0] }, 26).ring(0.5, 0.06, { color: "#d8d4d6", top: "#ffffff", tint: true, at: [0, 0.17, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 26, 6); for (const [x, z] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) kit.rod(0.055, 0.055, 0.02, { color: "#4a2a24", at: [x, 0.165, z] }, 8); });
      const kit = site.still;
      for (let i = 0; i < 5; i++) { const x = -6 + i * 3; const tall = 3 + (i % 2) * 1.3; kit.bar([x, 0, -4], [x, tall, -4], 0.1, { color: CREAM }).rod(0.95, 0.95, 0.28, { color: [CHERRY, HONEY, MINT, PLUM, BERRY][i], at: [x, tall + 0.8, -4], turn: [Math.PI / 2, 0, 0] }, 28).ring(0.55, 0.07, { color: CREAM, at: [x, tall + 0.8, -3.84] }, TAU * 0.85, 22, 6).ball({ color: CREAM, at: [x, tall + 0.8, -3.84], size: [0.15, 0.15, 0.06] }, 8); }
    },
    (site) => {
      // Jelly steps up to the top of a cake, and a syrup slide down.
      const kit = site.still;
      kit.rod(3, 3, 1.6, { color: COCOA, at: [0, 0.8, -2] }, 36).rod(2.2, 2.2, 1.5, { color: WAFER, at: [0, 2.35, -2] }, 32).rod(1.4, 1.4, 1.3, { color: COCOA, at: [0, 3.75, -2] }, 28);
      for (const [r, y] of [[3, 1.6], [2.2, 3.1], [1.4, 4.4]]) { kit.ring(r - 0.05, 0.2, { color: CREAM, at: [0, y, -2], turn: [Math.PI / 2, 0, 0] }, TAU, 36, 7); for (let i = 0; i < Math.round(r * 5); i++) { const a = (i / Math.round(r * 5)) * TAU; kit.ball({ color: CREAM, at: [Math.sin(a) * r, y - 0.3 - (i % 3) * 0.12, -2 + Math.cos(a) * r], size: [0.15, 0.32, 0.12] }, 8); } }
      const jelly = [[-5.6, 1.6, 0.7, CHERRY], [-4.6, -0.6, 1.5, HONEY], [-4.2, -3, 2.4, MINT], [-2.9, -4.6, 3.4, PLUM]].map(([x, z, tall, color]) => { const cube = new Kit(); cube.box(1.5, tall as number, 1.5, { color: color as string, of: "glass", at: [0, (tall as number) / 2, 0] }, 0.25, 3); site.solid(0.95, [x as number, 0, z as number]); return site.piece(cube, [x as number, 0, z as number]); });
      for (let i = 0; i <= 9; i++) { const t = i / 9; kit.box(1.1, 0.12, 0.78, { color: ROSE, of: "enamel", at: [0.6 + t * 1.6, 4.4 * (1 - t) ** 1.3 + 0.25, -0.9 + t * 5], turn: [0.62 * (1 - t * 0.8), 0.3, 0] }, 0.05); }
      let wob = 0;
      site.tick((t, dt) => { wob = Math.max(0, wob - dt); jelly.forEach((cube, i) => { const w = Math.sin(t * (5 + i) + i) * (0.015 + Math.min(1, wob) * 0.05); cube.scale.set(1 + w, 1 - w, 1 + w); }); });
      site.solid(3.1, [0, 0, -2]);
      site.play("Cake climb", { hit: [0, 2.6, -1], reach: 3.6, stand: [-5.6, 0, 3.6] }, () => { wob = 5; return site.along([[-5.6, 0, 3.6], [-5.7, 2.2, 2.6], [-5.6, 0.72, 1.6], [-5.2, 2.9, 0.4], [-4.6, 1.52, -0.6], [-4.4, 3.8, -1.8], [-4.2, 2.42, -3], [-3.6, 4.8, -3.9], [-2.9, 3.42, -4.6], [-1.4, 5.6, -3.4], [0, 4.6, -2], [0.6, 4.65, -0.9], [1.2, 2.6, 0.9], [1.8, 0.9, 2.8], [2.3, 0.4, 4.2], [2.6, 0, 5.2]], 9, 0, 1.45); });
    },
  ],
};
