import { PlaneGeometry, SphereGeometry } from "three";
import { playSound } from "@/lib/sound";
import { Kit, TAU } from "../kit";
import { made } from "../surface";
import { curve, music, railway, type Beyond } from "./parts";

const CORAL = "#d9604f";
const TEAL = "#2a9490";
const NAVY = "#2a5a94";
const GOLD = "#dba63a";
const SAIL = "#efe6d2";
const DRIFT = "#94714c";
const DECK = "#b48a5c";
const OCTO = "#9c5f9e";
made("enamel", CORAL, NAVY, GOLD);
made("wood", DRIFT, DECK);

export const land: Beyond = {
  wild: {
    critter: {
      count: 10, joy: [CORAL, GOLD, "#ffffff"],
      build: (kit) => {
        kit.ball({ color: CORAL, at: [0, 0.22, 0], size: [0.32, 0.17, 0.23] }, 14);
        for (const x of [-1, 1]) {
          kit.rod(0.025, 0.025, 0.2, { color: CORAL, at: [x * 0.1, 0.42, 0.12] }, 6).ball({ color: "#ffffff", at: [x * 0.1, 0.54, 0.13], size: 0.068 }, 8).ball({ color: "#17141f", at: [x * 0.1, 0.55, 0.185], size: 0.036 }, 7);
          kit.bar([x * 0.26, 0.24, 0.12], [x * 0.44, 0.32, 0.26], 0.045, { color: CORAL }).ball({ color: CORAL, at: [x * 0.47, 0.4, 0.3], size: [0.1, 0.14, 0.08], turn: [0, 0, x * 0.4] }, 9);
          for (let i = 0; i < 3; i++) kit.bar([x * 0.24, 0.2, -0.12 + i * 0.09], [x * 0.46, 0.02, -0.2 + i * 0.13], 0.026, { color: "#b84c3e" });
        }
      },
    },
    ball: { count: 8, size: 0.95, build: (kit) => { kit.ball({ color: "#7a5636", of: "bark", size: [0.5, 0.48, 0.48] }, 14); for (let i = 0; i < 3; i++) kit.ball({ color: "#2c1c10", at: [0.44, Math.cos(i * 2.1) * 0.12, Math.sin(i * 2.1) * 0.12], size: 0.055 }, 6); } },
    find: { name: "Lucky starfish", colors: [GOLD, CORAL, "#ffffff"], build: (kit) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; kit.ball({ color: "#f08a3a", top: "#ffc46b", at: [Math.sin(a) * 0.15, Math.cos(a) * 0.15, 0], size: [0.085, 0.2, 0.065], turn: [0, 0, -a] }, 9); } kit.ball({ color: "#f2c37a", size: [0.12, 0.12, 0.085] }, 10); } },
    rover: {
      name: "Beach buggy", seat: [0, 0.68, -0.15], dust: ["#ecd6a0", "#fff0cc"],
      build: (kit) => {
        kit.box(1.2, 0.36, 2.2, { color: TEAL, at: [0, 0.68, 0], of: "enamel" }, 0.15).box(1, 0.2, 0.7, { color: TEAL, at: [0, 0.92, 0.72], of: "enamel" }, 0.09).box(0.9, 0.12, 0.85, { color: SAIL, at: [0, 0.88, -0.25] }, 0.05).box(0.95, 0.5, 0.14, { color: SAIL, at: [0, 1.1, -0.72], turn: [-0.15, 0, 0] }, 0.06);
        for (const x of [-0.55, 0.55]) kit.bar([x, 0.8, -0.85], [x, 2.35, -0.6], 0.05, { color: "#c9ced4", of: "steel" }).bar([x, 0.95, 0.5], [x, 2.35, 0.15], 0.05, { color: "#c9ced4", of: "steel" }).bar([x, 2.35, -0.6], [x, 2.35, 0.15], 0.05, { color: "#c9ced4", of: "steel" });
        kit.box(1.3, 0.05, 0.95, { color: CORAL, at: [0, 2.4, -0.22] }, 0.02).ring(0.19, 0.03, { color: "#24262c", at: [0, 1.12, 0.2], turn: [-0.6, 0, 0] }, TAU, 18, 6).box(0.5, 0.06, 2.4, { color: GOLD, at: [0, 2.48, -0.2] }, 0.03);
        for (const x of [-0.36, 0.36]) kit.ball({ color: "#fff3cf", at: [x, 0.95, 1.06], size: 0.13 }, 10);
      },
      wheel: { radius: 0.42, at: [[-0.7, 0.75], [0.7, 0.75], [-0.7, -0.75], [0.7, -0.75]], build: (kit) => { kit.ring(0.29, 0.13, { color: "#24262c", turn: [0, Math.PI / 2, 0] }, TAU, 20, 8).rod(0.2, 0.2, 0.18, { color: GOLD, turn: [0, 0, Math.PI / 2] }, 12); } },
    },
  },
  places: [
    (site) => {
      // A ship that came ashore long ago.
      const kit = site.still;
      kit.ball({ color: "#ecd8a6", of: "sand", at: [0, -0.1, 0], size: [7.4, 0.62, 4.6] }, 26);
      kit.add(new SphereGeometry(1, 24, 12, 0, TAU, Math.PI / 2, Math.PI / 2), { color: DRIFT, at: [0, 2.3, 0], size: [5.6, 2.3, 2], of: "wood" }).box(9.4, 0.18, 3, { color: DECK, at: [0, 2.32, 0] }, 0.05);
      for (const z of [-1.7, 1.7]) { kit.box(8.4, 0.14, 0.12, { color: DRIFT, at: [0, 3, z * 0.9] }, 0.04); for (let i = 0; i < 9; i++) kit.box(0.1, 0.7, 0.1, { color: DRIFT, at: [-4 + i, 2.66, z * 0.9] }, 0.02); }
      kit.box(2.4, 1.5, 2.9, { color: DECK, at: [-3.8, 3.1, 0] }, 0.06).box(2.7, 0.18, 3.2, { color: DRIFT, at: [-3.8, 3.9, 0] }, 0.04).rod(0.22, 0.16, 8, { color: DRIFT, at: [0.4, 6, 0] }, 12).bar([-2, 8, 0], [2.8, 8, 0], 0.09, { color: DRIFT }).bar([-1.8, 4.6, 0], [2.6, 4.6, 0], 0.09, { color: DRIFT });
      const canvas = new PlaneGeometry(4.2, 3.3, 8, 6);
      const p = canvas.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, 0.7 * Math.cos((p.getX(i) / 4.2) * Math.PI) * Math.cos((p.getY(i) / 3.3) * Math.PI * 0.8));
      canvas.computeVertexNormals();
      const back = canvas.clone().rotateY(Math.PI);
      const q = back.attributes.position;
      for (let i = 0; i < q.count; i++) q.setZ(i, -q.getZ(i));
      back.computeVertexNormals();
      kit.add(canvas, { color: SAIL, at: [0.4, 6.3, 0.1], sway: 0.03 }).add(back, { color: SAIL, at: [0.4, 6.3, 0.08], sway: 0.03 }).rod(0.7, 0.8, 0.6, { color: DECK, at: [0.4, 9, 0] }, 14);
      kit.bar([4.8, 2.5, 0], [7.4, 4.2, 0], 0.13, { color: DRIFT }).box(1.1, 0.7, 0.05, { color: NAVY, at: [0.95, 10.5, 0], sway: 0.06 }, 0.02).bar([0.4, 9.3, 0], [0.4, 10.9, 0], 0.04, { color: DRIFT });
      for (const x of [-1.4, 0.6, 2.6]) kit.rod(0.2, 0.16, 0.9, { color: "#33363f", of: "iron", at: [x, 2.7, 1.6], turn: [Math.PI / 2, 0, 0] }, 12);
      for (let i = 0; i < 7; i++) kit.bar([3.4, 0.3 + i * 0.34, 2.4 - i * 0.1], [4.2, 0.3 + i * 0.34, 2.4 - i * 0.1], 0.05, { color: DECK });
      for (const x of [-3.4, -0.8, 1.8]) site.solid(1.9, [x, 0, 0]);
      site.play("Pirate ship", { hit: [0, 3, 1], reach: 4, stand: [3.8, 0, 3.6] }, () => { playSound("bell", 1.1); return site.along([[3.8, 0, 3.6], [3.8, 1.2, 2.4], [3.8, 2.5, 1.4], [2, 2.45, 0.6], [0.4, 3.4, 0.7], [0.4, 9.2, 0.4], [0.4, 9.4, 0], [1.4, 9.4, 1.6], [2.6, 5, 4.2], [3, 0, 5]], 8.5, 0, 1.7); });
    },
    (site) => {
      railway(site, "Water slide", [[0, 0.5, 5], [-5, 0.7, 4.4], [-8.6, 2, 0.8], [-6, 4.4, -4.4], [0, 5.8, -5.4], [4.6, 4, -2.6], [1.6, 2.6, 0.2], [4.6, 1.5, 1.6], [8.4, 1.3, -1], [8.2, 0.7, 3], [4, 0.5, 5]], (() => { const kit = new Kit(); kit.ring(0.72, 0.3, { color: CORAL, at: [0, 0.36, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 26, 10); for (let i = 0; i < 5; i++) kit.ring(0.72, 0.31, { color: SAIL, at: [0, 0.36, 0], turn: [Math.PI / 2, 0, 0.2 + (i / 5) * TAU] }, 0.42, 6, 10); return kit; })(), [0, 0.42, 0], { rail: TEAL, tie: "#7cc7d8", post: SAIL, wide: 1.3, fast: 1.05 });
      const kit = site.still;
      kit.rod(2.3, 2.4, 0.4, { color: SAIL, at: [0, 0.2, 0.2], of: "stone" }, 28).rod(2.05, 2.05, 0.06, { color: "#6fc6d6", of: "glass", at: [0, 0.4, 0.2] }, 28);
      site.solid(2.5, [0, 0, 0.2]);
    },
    (site) => { music(site, "Singing shells", curve(8, 1.7, 3, -1), [CORAL, "#e08a4a", GOLD, "#7aa85a", TEAL, NAVY, "#7a5ca8", "#c9698f"], (kit) => { for (let i = 0; i < 7; i++) { const a = -1.05 + i * 0.35; kit.ball({ color: "#d8d4d0", top: "#ffffff", tint: true, at: [Math.sin(a) * 0.32, 0.07, Math.cos(a) * 0.32 - 0.2], size: [0.13, 0.09, 0.46], turn: [0, a, 0] }, 9); } kit.box(0.4, 0.12, 0.2, { color: "#d8d4d0", top: "#ffffff", tint: true, at: [0, 0.06, -0.3] }, 0.05); });
      const kit = site.still;
      for (const x of [-5.5, 0, 5.5]) { kit.rod(0.09, 0.09, 3.6, { color: SAIL, at: [x, 1.8, -3.6] }, 8); for (let i = 0; i < 10; i++) kit.add(new SphereGeometry(1.9, 3, 6, (i / 10) * TAU, TAU / 10, 0, Math.PI * 0.42), { color: i % 2 ? SAIL : [CORAL, TEAL, GOLD][(x + 5.5) / 5.5], at: [x, 2.3, -3.6], size: [1, 0.75, 1] }); kit.box(0.8, 0.12, 2, { color: DECK, at: [x + 1, 0.45, -3.4] }, 0.04); }
    },
    (site) => {
      // An octopus that takes riders around on its arms.
      const kit = site.still;
      kit.rod(4.6, 4.5, 0.3, { color: SAIL, at: [0, 0.15, 0] }, 36);
      const body = new Kit();
      body.ball({ color: OCTO, at: [0, 3.3, 0], size: [1.7, 2, 1.7] }, 22).rod(1.5, 1.2, 1.2, { color: OCTO, at: [0, 1.2, 0] }, 20);
      for (const x of [-0.6, 0.6]) body.ball({ color: "#ffffff", at: [x, 3.3, 1.45], size: [0.42, 0.5, 0.3] }, 14).ball({ color: "#17141f", at: [x, 3.3, 1.7], size: [0.22, 0.28, 0.14] }, 10);
      body.ring(0.42, 0.06, { color: "#54305a", at: [0, 2.7, 1.5], turn: [0.3, 0, Math.PI] }, Math.PI, 14, 6);
      const octopus = site.piece(body);
      const arms = Array.from({ length: 6 }, (_, i) => {
        const arm = new Kit();
        const line = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return [0, 1.6 + Math.sin(t * Math.PI) * 0.9 - t * 0.9, 1 + t * 3] as [number, number, number]; });
        line.forEach((p, k) => { if (k) arm.bar(line[k - 1], p, 0.36 - k * 0.022, { color: OCTO }); arm.ball({ color: OCTO, at: p, size: 0.37 - k * 0.022 }, 9); if (k > 1) arm.ball({ color: "#d9b3d6", at: [0, p[1] - 0.3 + k * 0.02, p[2]], size: 0.12 }, 6); });
        arm.rod(0.8, 0.95, 0.5, { color: [CORAL, GOLD, TEAL][i % 3], at: [0, 0.85, 4.2] }, 18).rod(0.7, 0.7, 0.06, { color: SAIL, at: [0, 0.98, 4.2] }, 16);
        return site.piece(arm);
      });
      let turn = 0;
      let quick = 0;
      site.tick((t, dt, glee) => { quick = Math.max(0, quick - dt); turn += dt * (0.25 + glee * 0.8 + Math.min(1, quick) * 1.5); octopus.scale.y = 1 + 0.02 * Math.sin(t * 2); octopus.rotation.y = Math.sin(t * 0.4) * 0.3; arms.forEach((arm, i) => { arm.rotation.set(-0.13 - 0.13 * Math.sin(t * 1.6 + i * 1.05) * (1 + Math.min(1, quick) * 0.9), turn + (i / 6) * TAU, 0, "YXZ"); }); });
      site.solid(4.4);
      site.play("Octopus ride", { hit: [0, 2.4, 1], reach: 3.6, stand: [0, 0, 5.6] }, () => { quick = 9; return site.ride(arms[0], [0, 1, 4.2], Math.PI / 2, 9.5); });
    },
  ],
};
