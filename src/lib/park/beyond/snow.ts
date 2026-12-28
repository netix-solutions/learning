import { IcosahedronGeometry } from "three";
import { Kit, TAU } from "../kit";
import { height } from "../land";
import { made } from "../surface";
import { curve, music, railway, type Beyond } from "./parts";

const SNOW = "#e4eef8";
const ICE = "#9fd0e8";
const RED = "#bf3a3c";
const NAVY = "#2f5488";
const GOLD = "#e0b04a";
const PINE = "#2f6b50";
const LOG = "#7d5a3c";
const PLANK = "#b48a5c";
const STEEL = "#8f97a4";
const INK = "#2b303c";
const YETI = "#dfe8f2";
const SKIN = "#8fa9c9";
made("snow", SNOW);
made("ice", ICE);
made("enamel", RED, NAVY, GOLD, PINE);
made("bark", LOG);
made("wood", PLANK);
made("steel", STEEL);

export const land: Beyond = {
  wild: {
    critter: {
      count: 10, joy: ["#ffffff", ICE, GOLD],
      build: (kit) => {
        kit.ball({ color: "#6d7686", at: [0, 0.34, 0], size: [0.22, 0.31, 0.2] }, 12).ball({ color: "#f4f6f8", at: [0, 0.31, 0.06], size: [0.17, 0.26, 0.17] }, 10).ball({ color: INK, at: [0, 0.71, 0.02], size: [0.18, 0.17, 0.17] }, 12);
        for (const x of [-1, 1]) kit.ball({ color: "#f4f6f8", at: [x * 0.08, 0.72, 0.13], size: [0.075, 0.09, 0.06] }, 8).ball({ color: "#0f1116", at: [x * 0.085, 0.74, 0.185], size: 0.028 }, 7).ball({ color: "#6d7686", at: [x * 0.23, 0.38, 0.02], size: [0.045, 0.19, 0.1], turn: [0, 0, x * 0.35] }, 8).ball({ color: "#e08a3a", at: [x * 0.1, 0.04, 0.12], size: [0.08, 0.035, 0.12] }, 8);
        kit.cone(0.05, 0.13, { color: "#e08a3a", at: [0, 0.68, 0.23], turn: [Math.PI / 2, 0, 0] }, 8).ring(0.16, 0.05, { color: RED, at: [0, 0.57, 0.02], turn: [Math.PI / 2, 0, 0] }, TAU, 16, 6).ball({ color: RED, at: [0.1, 0.45, 0.2], size: [0.045, 0.11, 0.03] }, 7);
      },
    },
    ball: { count: 8, size: 0.85, grows: true, build: (kit) => { kit.add(new IcosahedronGeometry(0.5, 3), { color: SNOW, top: "#ffffff", of: "snow" }); for (let i = 0; i < 9; i++) kit.ball({ color: SNOW, at: [Math.sin(i * 2.4) * 0.44, Math.cos(i * 1.7) * 0.4, Math.cos(i * 2.4) * 0.44 * Math.abs(Math.sin(i * 1.7))], size: 0.12 }, 6); } },
    find: { name: "Snow star", colors: [ICE, "#ffffff", GOLD], build: (kit) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const [x, y] = [Math.sin(a), Math.cos(a)]; kit.bar([0, 0, 0], [x * 0.3, y * 0.3, 0], 0.032, { color: "#7cc4ea", of: "glass" }); for (const s of [-0.5, 0.5]) kit.bar([x * 0.18, y * 0.18, 0], [x * 0.18 + Math.sin(a + s) * 0.11, y * 0.18 + Math.cos(a + s) * 0.11, 0], 0.022, { color: "#7cc4ea", of: "glass" }); } kit.ball({ color: GOLD, of: "brass", size: 0.07 }, 9); } },
    rover: {
      name: "Snow scooter", seat: [0, 0.82, -0.25], dust: ["#ffffff", "#e6f2fb"],
      build: (kit) => {
        kit.box(0.72, 0.42, 2.3, { color: RED, at: [0, 0.6, 0.05] }, 0.18).ball({ color: RED, at: [0, 0.68, 1.15], size: [0.4, 0.3, 0.45] }, 16).box(0.5, 0.2, 1.25, { color: INK, at: [0, 0.8, -0.5] }, 0.08).box(0.78, 0.3, 1.9, { color: INK, at: [0, 0.3, -0.35] }, 0.14).box(0.6, 0.3, 0.04, { color: "#9fc6d4", of: "glass", at: [0, 1.05, 0.85], turn: [-0.5, 0, 0] }, 0.02).bar([-0.36, 1.12, 0.42], [0.36, 1.12, 0.42], 0.035, { color: STEEL }).bar([0, 0.8, 0.6], [0, 1.12, 0.42], 0.035, { color: STEEL }).ball({ color: "#fff3cf", at: [0, 0.78, 1.52], size: 0.12 }, 10);
        for (const x of [-0.55, 0.55]) kit.box(0.2, 0.07, 1.5, { color: GOLD, at: [x, 0.05, 0.85] }, 0.03).box(0.2, 0.07, 0.45, { color: GOLD, at: [x, 0.17, 1.72], turn: [-0.65, 0, 0] }, 0.03).bar([x, 0.08, 0.8], [x * 0.5, 0.55, 0.7], 0.045, { color: STEEL });
      },
    },
  },
  places: [
    (site) => {
      railway(site, "Bobsled run", [[0, 0.4, 5], [-4.8, 0.7, 4.6], [-8.6, 2.6, 1.2], [-7.2, 5.6, -4], [-2.2, 6.6, -5.6], [1.6, 4.6, -3.6], [-0.6, 3, -0.8], [2.6, 1.9, 1], [6.4, 1.8, -2.4], [9, 1.1, 0.4], [6.4, 0.6, 4], [3, 0.4, 5]], (() => { const kit = new Kit(); kit.box(0.95, 0.4, 2, { color: NAVY, at: [0, 0.4, 0] }, 0.18).ball({ color: NAVY, at: [0, 0.42, 1], size: [0.46, 0.26, 0.6] }, 16).box(0.6, 0.1, 1.2, { color: INK, at: [0, 0.6, -0.2] }, 0.04).box(0.8, 0.4, 0.12, { color: NAVY, at: [0, 0.75, -0.9] }, 0.05).box(0.97, 0.08, 1.9, { color: GOLD, at: [0, 0.42, 0] }, 0.03); for (const x of [-0.42, 0.42]) kit.box(0.06, 0.12, 2, { color: STEEL, at: [x, 0.1, 0] }, 0.02); return kit; })(), [0, 0.65, -0.2], { rail: ICE, tie: SNOW, post: LOG, wide: 1.1, fast: 1.1 });
      const kit = site.still;
      for (let i = 0; i < 6; i++) kit.ball({ color: SNOW, top: "#ffffff", at: [-4.5 + i * 0.7, 0.1, -1.4 + (i % 3)], size: [1.5, 0.9 + (i % 2) * 0.4, 1.3] }, 12);
      site.solid(2, [-3, 0, -0.6]);
    },
    (site) => {
      // A chairlift that never stops.
      const kit = site.still;
      const ground = (x: number, z: number) => { const p = site.world([x, 0, z]); return height(p.x, p.z) - site.here.elements[13]; };
      for (const x of [-8, 0, 8]) { const g = ground(x, 0); kit.rod(0.3, 0.2, 7 - g, { color: STEEL, at: [x, (7 + g) / 2, 0] }, 12).box(0.4, 0.3, 3, { color: STEEL, at: [x, 6.9, 0] }, 0.06).box(1.3, 0.5, 1.3, { color: SNOW, at: [x, g + 0.2, 0] }, 0.15); site.solid(0.6, [x, 0, 0]); }
      for (const x of [-8, 8]) kit.ring(1.3, 0.12, { color: RED, at: [x, 6.6, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 28, 6);
      for (const z of [-1.3, 1.3]) kit.bar([-8, 6.6, z], [8, 6.6, z], 0.035, { color: INK });
      kit.box(3, 0.24, 2.2, { color: PLANK, at: [-7, 1.5, 1.9] }, 0.05).box(1.8, 0.2, 0.7, { color: PLANK, at: [-7, 0.9, 3.4] }, 0.04).box(1.8, 0.2, 0.7, { color: PLANK, at: [-7, 0.35, 4.1] }, 0.04);
      const chairs = Array.from({ length: 8 }, (_, i) => { const chair = new Kit(); const color = [RED, NAVY, GOLD, PINE][i % 4]; chair.bar([0, 0, 0], [0, -2.4, -0.4], 0.05, { color: STEEL }).box(1.3, 0.12, 0.7, { color, at: [0, -3.35, 0] }, 0.05).box(1.3, 0.75, 0.1, { color, at: [0, -2.95, -0.36] }, 0.04).bar([-0.6, -2.4, -0.4], [0.6, -2.4, -0.4], 0.05, { color: STEEL }); for (const x of [-0.6, 0.6]) chair.bar([x, -2.4, -0.4], [x, -3.35, -0.3], 0.04, { color: STEEL }); return site.piece(chair); });
      const round = 32 + 2.6 * Math.PI;
      let along = 0;
      const set = () => chairs.forEach((chair, i) => {
        let s = (along + (i / 8) * round) % round;
        if (s < 16) { chair.position.set(-8 + s, 6.6, 1.3); chair.rotation.y = Math.PI / 2; return; }
        s -= 16;
        const bend = 1.3 * Math.PI;
        if (s < bend) { const a = s / 1.3; chair.position.set(8 + Math.sin(a) * 1.3, 6.6, Math.cos(a) * 1.3); chair.rotation.y = Math.PI / 2 + a; return; }
        s -= bend;
        if (s < 16) { chair.position.set(8 - s, 6.6, -1.3); chair.rotation.y = -Math.PI / 2; return; }
        const a = (s - 16) / 1.3;
        chair.position.set(-8 - Math.sin(a) * 1.3, 6.6, -Math.cos(a) * 1.3); chair.rotation.y = -Math.PI / 2 + a;
      });
      set();
      let quick = 0;
      site.tick((_t, dt, glee) => { quick = Math.max(0, quick - dt); along += dt * (1 + glee * 1.5 + Math.min(1, quick) * 2.3); set(); });
      site.play("Chairlift", { hit: [-7, 3, 1.6], reach: 3, stand: [-7, 0, 5] }, () => {
        quick = 11.5;
        // The next chair to come past the platform.
        const next = chairs.reduce((best, _c, i) => { const s = (along + (i / 8) * round) % round; const b = (along + (best / 8) * round) % round; const gap = (v: number) => (1 + round - v) % round; return gap(s) < gap(b) ? i : best; }, 0);
        return site.ride(chairs[next], [0, -3.28, 0.05], 0, 11.5);
      });
    },
    (site) => { music(site, "Ice bells", curve(8, 1.7, 3, -1), [RED, "#d98a4a", GOLD, "#6fa06a", "#4f9fa8", NAVY, "#75609c", "#b8688a"], (kit) => { kit.rod(0.66, 0.6, 0.16, { color: "#d4dae0", top: "#ffffff", tint: true, at: [0, 0.06, 0] }, 6).add(new IcosahedronGeometry(0.24, 0), { color: "#d4dae0", top: "#ffffff", tint: true, at: [0, 0.14, 0], size: [1, 0.4, 1] }); });
      const kit = site.still;
      for (let i = 0; i < 9; i++) kit.add(new IcosahedronGeometry(0.8, 0), { color: ICE, top: "#e6f6fc", at: [-6.4 + i * 1.6, 0.7 + (i % 3) * 0.5, -4 + (i % 2) * 0.5], size: [0.7, 1.9 + (i % 3) * 0.8, 0.7], turn: [0.1, i, (i % 2 ? 1 : -1) * 0.14] });
    },
    (site) => {
      // A shy, friendly yeti in front of its cave.
      const kit = site.still;
      kit.ball({ color: SNOW, top: "#ffffff", at: [0, 0.4, -5], size: [6, 5, 3.4] }, 26).ball({ color: "#3a4a66", at: [0, 1, -2.1], size: [2.2, 2.6, 0.9] }, 18);
      for (let i = 0; i < 7; i++) kit.cone(0.2, 0.9 + (i % 3) * 0.3, { color: ICE, at: [-1.6 + i * 0.53, 3.3 - Math.abs(i - 3) * 0.22, -1.35], turn: [Math.PI, 0, 0] }, 7);
      const yeti = new Kit();
      yeti.ball({ color: YETI, at: [0, 1.7, 0], size: [1.25, 1.5, 1.05], of: "snow" }, 20).ball({ color: YETI, at: [0, 3.2, 0.1], size: [0.95, 0.85, 0.85], of: "snow" }, 18).ball({ color: SKIN, at: [0, 3.15, 0.62], size: [0.62, 0.5, 0.36] }, 14);
      for (let i = 0; i < 40; i++) { const y = 1 - (2 * (i + 0.5)) / 40; const a = i * 2.4; const f = Math.sqrt(1 - y * y); yeti.cone(0.24, 0.6, { color: YETI, of: "snow", at: [Math.sin(a) * f * 1.18, 1.65 + y * 1.35, Math.cos(a) * f * 1], turn: [Math.PI - 0.5, a, 0] }, 6); }
      for (const x of [-1, 1]) { yeti.ball({ color: "#ffffff", at: [x * 0.25, 3.3, 0.9], size: 0.15 }, 10).ball({ color: "#14161c", at: [x * 0.24, 3.3, 1.01], size: 0.085 }, 8).ball({ color: SKIN, at: [x * 0.55, 0.16, 0.45], size: [0.42, 0.2, 0.6] }, 10).cone(0.14, 0.5, { color: "#d9c8a4", at: [x * 0.68, 3.95, 0], turn: [0, 0, -x * 0.45] }, 9); }
      yeti.ring(0.24, 0.04, { color: "#3f506c", at: [0, 3.05, 0.95], turn: [0.15, 0, Math.PI] }, Math.PI, 12, 5).ring(0.85, 0.2, { color: RED, at: [0, 2.55, 0.08], turn: [Math.PI / 2, 0, 0] }, TAU, 24, 8).box(0.34, 1, 0.12, { color: RED, at: [0.4, 2.05, 1] }, 0.05);
      const body = site.piece(yeti, [0, 0, 1]);
      const arms = [-1, 1].map((x) => { const arm = new Kit(); arm.bar([0, 0, 0], [x * 0.55, -1.2, 0.1], 0.32, { color: YETI, of: "snow" }).ball({ color: YETI, of: "snow", size: 0.38 }, 10).ball({ color: SKIN, at: [x * 0.6, -1.35, 0.12], size: 0.34 }, 10); return site.piece(arm, [x * 1.05, 2.3, 1]); });
      let dance = 0;
      site.tick((t, dt) => {
        dance = Math.max(0, dance - dt);
        const near = site.walker ? Math.hypot(site.walker.x - site.world([0, 0, 1]).x, site.walker.z - site.world([0, 0, 1]).z) < 9 : false;
        const wild = Math.min(1, dance);
        // Waves at whoever comes by.
        arms[0].rotation.z = -0.1 - wild * (1.6 + 0.5 * Math.sin(t * 9));
        arms[1].rotation.z = 0.1 + (near || wild ? 2.2 + 0.4 * Math.sin(t * 7) : 0);
        body.scale.y = 1 + 0.015 * Math.sin(t * 2) + wild * 0.06 * Math.sin(t * 18);
        body.rotation.y = wild * Math.sin(t * 6) * 0.35;
      });
      site.solid(1.6, [0, 0, 1]); site.solid(4.4, [0, 0, -4.4]);
      site.play("Friendly yeti", { hit: [0, 2.2, 1.4], reach: 2.6, stand: [0, 0, 4.2] }, () => { dance = 5; const act = site.bounce([0, 0, 4.2], 4, 1.6); return act; });
    },
  ],
};
