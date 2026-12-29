import { ConeGeometry, SphereGeometry } from "three";
import { hotAirBalloon, puffs } from "../build";
import { TAU } from "../kit";
import { made } from "../surface";
import { bigWheel, cart, curve, music, railway, type Beyond } from "./parts";

const RED = "#c23a30";
const NAVY = "#25508f";
const GOLD = "#d9a02e";
const WHITE = "#efe9dc";
const TEAL = "#2f8f8a";
const TIMBER = "#9a7046";
const IRON = "#5b6472";
const FUR = "#b8956c";
const FUR_PALE = "#efe3d0";
made("enamel", RED, NAVY, GOLD, WHITE, TEAL);
made("wood", TIMBER);
made("steel", IRON);

export const land: Beyond = {
  wild: {
    critter: {
      count: 9, joy: ["#ffffff", "#f3b7c8", GOLD],
      build: (kit) => {
        kit.ball({ color: FUR, at: [0, 0.3, -0.06], size: [0.23, 0.26, 0.32] }, 12).ball({ color: FUR_PALE, at: [0, 0.32, -0.38], size: 0.1 }, 8).ball({ color: FUR_PALE, at: [0, 0.27, 0.1], size: [0.16, 0.19, 0.18] }, 10);
        kit.ball({ color: FUR, at: [0, 0.58, 0.2], size: [0.18, 0.17, 0.19] }, 12).ball({ color: FUR_PALE, at: [0, 0.53, 0.33], size: [0.1, 0.075, 0.08] }, 8).ball({ color: "#b0606e", at: [0, 0.57, 0.4], size: 0.026 }, 6);
        for (const x of [-1, 1]) {
          kit.ball({ color: FUR, at: [x * 0.08, 0.87, 0.13], size: [0.055, 0.2, 0.04], turn: [-0.15, 0, -x * 0.16] }, 8).ball({ color: "#d9a2a2", at: [x * 0.082, 0.87, 0.155], size: [0.032, 0.15, 0.03], turn: [-0.15, 0, -x * 0.16] }, 6);
          kit.ball({ color: "#1c1712", at: [x * 0.12, 0.62, 0.33], size: 0.033 }, 8).ball({ color: FUR, at: [x * 0.13, 0.07, 0.08], size: [0.08, 0.07, 0.16] }, 8);
        }
      },
    },
    ball: { count: 7, size: 1.1, build: (kit) => { const colors = [RED, WHITE, NAVY, WHITE, GOLD, WHITE]; colors.forEach((color, i) => kit.add(new SphereGeometry(0.5, 5, 14, (i / 6) * TAU, TAU / 6), { color })); } },
    find: {
      name: "Golden acorn", colors: [GOLD, "#fff0b8", "#ffffff"],
      build: (kit) => kit.ball({ color: "#f6bd35", of: "enamel", size: [0.2, 0.27, 0.2] }, 12).ball({ color: "#8a5a2c", of: "bark", at: [0, 0.14, 0], size: [0.23, 0.14, 0.23] }, 12).rod(0.03, 0.03, 0.16, { color: "#8a5a2c", at: [0, 0.32, 0] }, 6),
    },
    rover: {
      name: "Little red car", seat: [0, 0.62, -0.2], dust: ["#d8c39a", "#efe0c0"],
      build: (kit) => {
        kit.box(1.25, 0.5, 2.3, { color: RED, at: [0, 0.62, 0] }, 0.2).box(1.1, 0.24, 0.85, { color: RED, at: [0, 0.93, 0.62] }, 0.12).box(0.92, 0.1, 0.9, { color: "#5a3a24", at: [0, 0.86, -0.3] }, 0.05).box(1, 0.5, 0.16, { color: "#5a3a24", at: [0, 1.08, -0.82], turn: [-0.15, 0, 0] }, 0.07);
        kit.box(0.98, 0.34, 0.05, { color: "#9fc6d4", of: "glass", at: [0, 1.2, 0.22], turn: [-0.35, 0, 0] }, 0.02).ring(0.2, 0.03, { color: "#24262c", at: [0, 1.08, 0.05], turn: [-0.6, 0, 0] }, TAU, 18, 6);
        kit.box(1.3, 0.12, 0.14, { color: "#c9ced4", of: "steel", at: [0, 0.42, 1.18] }, 0.05).box(1.3, 0.12, 0.14, { color: "#c9ced4", of: "steel", at: [0, 0.42, -1.18] }, 0.05);
        for (const x of [-0.42, 0.42]) kit.ball({ color: "#fff3cf", at: [x, 0.72, 1.14], size: [0.13, 0.13, 0.06] }, 10);
      },
      wheel: { radius: 0.34, at: [[-0.62, 0.72], [0.62, 0.72], [-0.62, -0.72], [0.62, -0.72]], build: (kit) => kit.rod(0.34, 0.34, 0.24, { color: "#24262c", turn: [0, 0, Math.PI / 2] }, 20).rod(0.18, 0.18, 0.26, { color: "#d8dce0", of: "steel", turn: [0, 0, Math.PI / 2] }, 12) },
    },
  },
  places: [
    (site) => { bigWheel(site, "Big wheel", { radius: 6.2, seats: 10, rim: WHITE, spoke: IRON, stand: NAVY, cabins: (pod, i) => {
      const color = [RED, GOLD, TEAL, NAVY, "#b5628a"][i % 5];
      pod.box(1.3, 0.12, 1, { color, at: [0, -1.2, 0] }, 0.05).box(1.3, 0.5, 0.1, { color, at: [0, -0.95, -0.46] }, 0.05).box(1.3, 0.3, 0.1, { color, at: [0, -1.05, 0.46] }, 0.05);
      for (const x of [-0.6, 0.6]) pod.box(0.1, 0.4, 1, { color, at: [x, -1, 0] }, 0.05).bar([x, -1, 0], [0, 0, 0], 0.035, { color: IRON });
      pod.cone(0.95, 0.4, { color, at: [0, 0.18, 0] }, 12);
    } }); },
    (site) => {
      railway(site, "Roller coaster", [[0, 0.45, 5], [-4.5, 0.6, 4.6], [-8.5, 1.6, 2], [-8.6, 4.6, -3], [-4, 6.6, -5.5], [0.5, 2.2, -4], [4, 1.1, -1.8], [7.6, 3.6, -4.6], [9, 4.2, -0.5], [7, 1.4, 2.8], [3.6, 0.5, 4.8]], cart(RED, GOLD, "#5a3a24"), [0, 0.72, -0.15], { rail: RED, tie: TIMBER, post: WHITE });
      const kit = site.still;
      kit.box(4, 0.3, 1.5, { color: TIMBER, at: [0, 0.15, 6.5] }, 0.05);
      for (const x of [-1.9, 1.9]) kit.rod(0.09, 0.09, 3, { color: WHITE, at: [x, 1.5, 7] }, 10);
      kit.box(4.4, 0.7, 0.14, { color: RED, at: [0, 3.1, 7] }, 0.06);
      for (let i = 0; i < 9; i++) kit.ball({ color: "#ffe9a8", at: [-1.9 + i * 0.475, 3.1, 7.1], size: 0.1 }, 8);
    },
    (site) => { music(site, "Flower piano", curve(8, 1.7, 3, -1), ["#d2412f", "#e8823a", "#e2ad35", "#6f9a48", "#3f9a9a", "#4a76c4", "#7a5cb8", "#d06090"], (kit) => {
      kit.rod(0.34, 0.34, 0.14, { color: "#e8b23a", at: [0, 0.1, 0] }, 16);
      for (let i = 0; i < 7; i++) kit.ball({ color: "#d8d8dc", top: "#ffffff", tint: true, at: [Math.sin((i / 7) * TAU) * 0.5, 0.05, Math.cos((i / 7) * TAU) * 0.5], size: [0.3, 0.08, 0.3] }, 10);
    });
      const kit = site.still;
      for (const x of [-6, 6]) puffs(kit, site.random, [x, 1.1, -3], 1.6, 1.3, "#3f7a34", "#86b04a", 0.03, 5);
      for (let i = 0; i < 3; i++) { kit.rod(0.12, 0.1, 3.2 + i, { color: TIMBER, at: [-2.5 + i * 2.5, 1.6 + i / 2, -4] }, 8); kit.cone(0.8, 1.1, { color: [RED, GOLD, NAVY][i], at: [-2.5 + i * 2.5, 3.6 + i, -4], turn: [Math.PI, 0, 0] }, 16); }
    },
    (site) => {
      const kit = site.still;
      for (const [x, z] of [[-8, -3], [8, 1]]) {
        const tall = x < 0 ? 5.4 : 2.6;
        for (const a of [-0.9, 0.9]) for (const b of [-0.9, 0.9]) kit.rod(0.11, 0.09, tall + 2.2, { color: TIMBER, at: [x + a, (tall + 2.2) / 2, z + b] }, 8);
        kit.box(2.3, 0.18, 2.3, { color: TIMBER, at: [x, tall, z] }, 0.04).add(new ConeGeometry(1.9, 1.1, 4), { color: x < 0 ? TEAL : RED, at: [x, tall + 2.7, z], turn: [0, Math.PI / 4, 0] });
        site.solid(1.3, [x, 0, z]);
      }
      for (let i = 0; i < 12; i++) kit.bar([-8.4, 0.4 + i * 0.42, -1.7], [-7.6, 0.4 + i * 0.42, -1.7], 0.05, { color: TIMBER });
      kit.bar([-7, 7.2, -3], [7, 4.4, 1], 0.04, { color: IRON });
      site.play("Zip line", { hit: [-8, 3, -2], reach: 3, stand: [-8, 0, 0] }, () => site.along([[-8, 0, 0], [-8, 0.6, -1.3], [-8, 5, -1.6], [-7.6, 5.55, -3], [-6.8, 5.6, -2.9], [0, 4.1, -1], [6.6, 2.8, 0.9], [7.6, 2.8, 1], [8, 2.8, 2.2], [8, 0, 3.6]], 7, 0, 1.4, "jump"));
      const balloon = site.piece(hotAirBalloon([NAVY, WHITE]), [2, 0, -6]);
      site.tick((t) => { balloon.position.y = 0.3 + Math.sin(t * 0.5) * 0.3; balloon.rotation.z = Math.sin(t * 0.7) * 0.03; });
      site.solid(0.9, [2, 0, -6]);
    },
  ],
};
