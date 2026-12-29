import { IcosahedronGeometry, SphereGeometry } from "three";
import { playSound } from "@/lib/sound";
import { Kit, TAU } from "../kit";
import { made } from "../surface";
import { cart, curve, music, railway, type Beyond } from "./parts";

const HULL = "#dfe3ea";
const STEEL = "#8c94a8";
const DARK = "#30364c";
const ORANGE = "#d9713a";
const TEAL = "#3fa7a8";
const GOLD = "#dba63a";
const VIOLET = "#7a62b8";
const GREEN = "#86b85a";
const ROCK = "#83789f";
const LIGHT = "#bff3ff";
made("enamel", HULL, ORANGE, TEAL, GOLD, VIOLET);
made("steel", STEEL, DARK);
made("stone", ROCK);

export const land: Beyond = {
  wild: {
    critter: {
      count: 9, joy: [GREEN, GOLD, LIGHT],
      build: (kit) => {
        kit.ball({ color: GREEN, at: [0, 0.28, 0], size: [0.2, 0.25, 0.18] }, 12).ball({ color: GREEN, at: [0, 0.65, 0.02], size: [0.29, 0.23, 0.24] }, 14);
        kit.ball({ color: "#ffffff", at: [0, 0.69, 0.2], size: 0.13 }, 12).ball({ color: "#171425", at: [0, 0.69, 0.3], size: 0.068 }, 9).ring(0.08, 0.016, { color: "#3f5f2c", at: [0, 0.54, 0.225], turn: [0.2, 0, Math.PI] }, Math.PI, 10, 5);
        for (const x of [-1, 1]) kit.bar([x * 0.1, 0.84, 0], [x * 0.17, 1.03, 0], 0.018, { color: GREEN }).ball({ color: GOLD, at: [x * 0.18, 1.06, 0], size: 0.05 }, 8).ball({ color: GREEN, at: [x * 0.11, 0.05, 0.05], size: [0.08, 0.06, 0.12] }, 8).bar([x * 0.18, 0.34, 0], [x * 0.28, 0.24, 0.1], 0.035, { color: GREEN });
      },
    },
    ball: { count: 8, size: 1.1, floaty: true, build: (kit) => { kit.add(new IcosahedronGeometry(0.5, 2), { color: ROCK, top: "#a89cc4" }); for (let i = 0; i < 6; i++) { const y = 1 - (2 * (i + 0.5)) / 6; const a = i * 2.4; const f = Math.sqrt(1 - y * y); kit.ball({ color: "#5c5378", at: [Math.sin(a) * f * 0.45, y * 0.45, Math.cos(a) * f * 0.45], size: 0.1 }, 7); } } },
    find: { name: "Fallen star", colors: [GOLD, "#fff3b8", LIGHT], build: (kit) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; kit.cone(0.1, 0.24, { color: "#ffc93f", of: "enamel", at: [Math.sin(a) * 0.19, Math.cos(a) * 0.19, 0], turn: [0, 0, -a], size: [1, 1, 0.6] }, 8); } kit.ball({ color: "#ffc93f", of: "enamel", size: [0.15, 0.15, 0.09] }, 10); } },
    rover: {
      name: "Hover car", seat: [0, 0.55, -0.1], dust: [LIGHT, "#ffffff", "#c9b8ff"],
      build: (kit) => {
        kit.ball({ color: HULL, at: [0, 0.4, 0], size: [0.9, 0.28, 1.35] }, 22).ring(0.92, 0.09, { color: ORANGE, at: [0, 0.4, 0], turn: [Math.PI / 2, 0, 0], size: [1, 1.48, 1] }, TAU, 36, 7).box(0.8, 0.1, 0.8, { color: DARK, at: [0, 0.63, -0.2] }, 0.04).box(0.85, 0.5, 0.13, { color: DARK, at: [0, 0.9, -0.66], turn: [-0.15, 0, 0] }, 0.06);
        kit.box(0.8, 0.34, 0.04, { color: "#9fc6d4", of: "glass", at: [0, 0.86, 0.5], turn: [-0.55, 0, 0] }, 0.02);
        for (const x of [-0.55, 0.55]) kit.rod(0.2, 0.15, 0.7, { color: STEEL, at: [x, 0.5, -1.15], turn: [Math.PI / 2, 0, 0] }, 14).ball({ color: LIGHT, at: [x, 0.5, -1.5], size: [0.15, 0.15, 0.1] }, 10).box(0.07, 0.5, 0.5, { color: ORANGE, at: [x, 0.85, -1.1], turn: [-0.3, 0, 0] }, 0.03).ball({ color: "#fff3cf", at: [x * 0.6, 0.45, 1.22], size: 0.11 }, 9);
      },
    },
  },
  places: [
    (site) => {
      railway(site, "Comet coaster", [[0, 0.5, 5], [-5, 0.9, 4.4], [-8.8, 3, 0.8], [-6.8, 6.6, -4.4], [-1.4, 7.8, -5.4], [2.4, 4, -3], [0, 2, 0], [3, 3, 2], [6.6, 5, -2.2], [9, 3, 0.8], [7, 1.2, 4], [3.4, 0.5, 5]], cart(HULL, ORANGE, DARK), [0, 0.72, -0.15], { rail: TEAL, tie: STEEL, post: HULL, back: 1.9 });
      const kit = site.still;
      kit.ball({ color: ORANGE, of: "stone", at: [-3, 2.2, -1.6], size: 1.7 }, 24).ring(2.6, 0.2, { color: GOLD, at: [-3, 2.2, -1.6], turn: [1.2, 0.3, 0], size: [1, 1, 0.3] }, TAU, 44, 6).rod(0.2, 0.2, 1, { color: STEEL, at: [-3, 0.4, -1.6] }, 10);
      site.solid(1.8, [-3, 0, -1.6]);
    },
    (site) => {
      // A ring to run in, turning like a wheel.
      const kit = site.still;
      for (const x of [-1, 1]) for (const z of [-1.4, 1.4]) kit.bar([x * 3.4, 0, z], [x * 1.6, 0.9, z], 0.22, { color: STEEL });
      kit.box(8, 0.3, 3.8, { color: DARK, at: [0, 0.15, 0] }, 0.1);
      const ring = new Kit();
      for (const z of [-1.1, 1.1]) ring.ring(4, 0.24, { color: HULL, at: [0, 0, z] }, TAU, 48, 8);
      for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; ring.box(1.06, 0.12, 2.1, { color: i % 3 ? STEEL : TEAL, at: [Math.sin(a) * 4, Math.cos(a) * 4, 0], turn: [0, 0, -a] }, 0.03); if (i % 3 === 0) ring.ball({ color: LIGHT, at: [Math.sin(a) * 4.05, Math.cos(a) * 4.05, 1.32], size: 0.17 }, 9); }
      const wheel = site.piece(ring, [0, 4.6, 0]);
      let quick = 0;
      site.tick((_t, dt, glee) => { quick = Math.max(0, quick - dt); wheel.rotation.z += dt * (0.12 + glee * 0.5 + Math.min(1, quick) * 1.5); });
      site.solid(1.7, [-2.6, 0, 0]); site.solid(1.7, [2.6, 0, 0]); site.solid(1.6);
      site.play("Gravity wheel", { hit: [0, 3, 1], reach: 3.6, stand: [0, 0, 3.6] }, () => { quick = 8.2; return site.ride(wheel, [0, -3.9, 0], 0, 8.4, undefined, "walk"); });
    },
    (site) => { music(site, "Star steps", curve(8, 1.75, 3, -1), ["#d9565a", ORANGE, GOLD, GREEN, TEAL, "#4f78c4", VIOLET, "#c0629c"], (kit) => { kit.rod(0.62, 0.7, 0.14, { color: DARK, at: [0, 0.04, 0] }, 24).rod(0.55, 0.55, 0.08, { color: "#d8d8e0", top: "#ffffff", tint: true, at: [0, 0.14, 0] }, 24); });
      const kit = site.still;
      for (let i = 0; i < 7; i++) { const x = -6 + i * 2; const tall = 1.6 + ((i * 5) % 4) * 0.9; kit.add(new IcosahedronGeometry(0.6, 0), { color: [TEAL, VIOLET, "#c0629c"][i % 3], of: "glass", at: [x, tall * 0.5, -4], size: [0.8, tall, 0.8], turn: [0, i, 0.1 * (i % 2 ? 1 : -1)] }); }
    },
    (site) => {
      // A saucer that lifts visitors up in its beam.
      const kit = site.still;
      kit.rod(2.3, 2.5, 0.24, { color: STEEL, at: [0, 0.12, 0] }, 36).ring(1.7, 0.1, { color: LIGHT, at: [0, 0.26, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 36, 6);
      for (const a of [0.6, 2.7, 4.8]) kit.bar([Math.sin(a) * 3.4, 0, Math.cos(a) * 3.4], [Math.sin(a) * 3.1, 2.6, Math.cos(a) * 3.1], 0.12, { color: STEEL }).ball({ color: ORANGE, at: [Math.sin(a) * 3.1, 2.7, Math.cos(a) * 3.1], size: 0.24 }, 10);
      const saucer = new Kit();
      saucer.ball({ color: HULL, size: [3.4, 0.7, 3.4] }, 34).add(new SphereGeometry(1.5, 24, 12, 0, TAU, 0, Math.PI / 2), { color: "#8fc4d8", of: "glass", at: [0, 0.4, 0] }).ring(3.3, 0.14, { color: VIOLET, turn: [Math.PI / 2, 0, 0] }, TAU, 44, 6);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; saucer.ball({ color: i % 2 ? GOLD : LIGHT, at: [Math.sin(a) * 2.7, -0.36, Math.cos(a) * 2.7], size: 0.2 }, 9); }
      saucer.ball({ color: GREEN, at: [0, 0.95, 0], size: [0.42, 0.36, 0.36] }, 12).ball({ color: "#ffffff", at: [0, 1, 0.3], size: 0.16 }, 10).ball({ color: "#171425", at: [0, 1, 0.43], size: 0.08 }, 8);
      const ship = site.piece(saucer, [0, 7.4, 0]);
      site.tick((t, dt) => { ship.position.y = Math.sin(t * 0.9) * 0.25; ship.rotation.y += dt * 0.5; });
      site.play("Saucer lift", { hit: [0, 1.4, 0], reach: 3, stand: [0, 0, 3.2] }, () => { playSound("rocket", 1.3); return site.along([[0, 0, 3.2], [0, 0.5, 1.2], [0, 0.4, 0], [0.5, 2.2, 0.3], [-0.5, 4, -0.3], [0, 5.9, 0], [0, 6, 0.1], [0.6, 5.6, 0.4], [-0.6, 3.6, 0.4], [0.3, 1.6, 0.3], [0, 0.3, 0.6], [0, 0, 3.2]], 9, 5, 1.7); });
    },
  ],
};
