import { BoxGeometry, CylinderGeometry, Group, PlaneGeometry, SphereGeometry, Vector3 } from "three";
import { puffs } from "../park/build";
import { TAU, type Triple } from "../park/kit";
import { Kit } from "./kit";
import { KEEP } from "./ground";
import { archway, BEAM, bigBook, facing, FOOT, GLOW, GOLD, HONEY, OAK, pane, posy, shelfOfBooks, starGeometry, TEAL, TRIM, turned, VIOLET, type Yard } from "./parts";

const Y = KEEP.y;
/** The tower with the great lantern: its middle, how wide it is, and where its balcony runs. */
export const LANTERN = { x: -17, z: -58, r: 3.6, out: 6.3, y: 31 };
export const HALL = { x: 9.5, front: -54, back: -72, high: 9.5 };
export const FOUNTAIN = { x: 0, z: -36 };
export const DOME = { x: 18, z: -56, r: 4.6 };
export const STONES = { x: -17, z: -36 };
export const BELL = { x: -20, z: -45 };
export const SCOPE = { x: 16.5, z: -40 };

/** Lantern Hill Castle: walls, a gate, a yard with a fountain, the library and the great lantern on its tower. */
export function* castle(yard: Yard) {
  const { stage, random } = yard;
  yard.at(0, 0, 0, 0);

  /* Walls and corner towers */
  const [w, front, back] = [26, -20, -70];
  yard.rampart([-w, front], [-6.6, front], Y, 5.6);
  yard.rampart([6.6, front], [w, front], Y, 5.6);
  yard.rampart([-w, front], [-w, back], Y, 5.6);
  yard.rampart([w, front], [w, back], Y, 5.6);
  yard.rampart([-w, back], [-12, back], Y, 5.6);
  yard.rampart([12, back], [w, back], Y, 5.6);
  yard.tower([-w, Y, front], 3.1, 11, { roof: VIOLET, turn: 0.3 });
  yard.tower([w, Y, front], 3.4, 14, { roof: TEAL, turn: -0.2, flag: "#ffd23f" });
  yard.tower([w, Y, back], 3.2, 21, { roof: VIOLET, windows: 4, turn: -0.4 });
  yard.tower([-w, Y, back], 2.9, 15, { roof: TEAL, turn: 0.4, flag: "#ffd23f" });
  yield;

  /* The gatehouse, always open */
  for (const s of [-1, 1]) {
    yard.tower([s * 5.6, Y, front], 2.5, 12, { roof: s < 0 ? TEAL : VIOLET, turn: s * 1.1, windows: 3 });
    // Doors of oak, wide open.
    yard.still.add(pane(3, 5.4, 0.22), { color: OAK, at: [s * 3.1, Y, front + 2.35], turn: [0, s * 1.25 + (s > 0 ? 0 : 0), 0] });
    for (const up of [1.2, 3.4]) yard.still.box(0.3, 0.2, 2.8, { color: GOLD, at: [s * 3.2, Y + up, front + 2.4], turn: [0, s * -0.32, 0] }, 0.04, 1);
    // Long banners with a lantern on them.
    yard.still.box(1.5, 4.4, 0.08, { color: s < 0 ? VIOLET : TEAL, of: "plain", at: [s * 5.6, Y + 5.2, front + 2.62], sway: 0.03 }, 0.02, 1);
    yard.still.add(starGeometry(0.48, 0.08), { color: GOLD, at: [s * 5.6, Y + 5.9, front + 2.72] });
    yard.lantern([s * 3.5, Y + 4.4, front + 2.9], 1.3);
  }
  // Ivy on the walls, stones around the gate, and flower beds along its foot.
  for (const [x, wide, tall, color] of [[-20.6, 3.4, 5.4, null], [-11.4, 2.6, 4.6, "#ffb3d4"], [12.2, 3.2, 5.2, null], [21, 2.6, 4.4, "#d9c2ff"]] as const) yard.ivy([x, Y - 0.6, front + 1.1], 0, wide, tall, color);
  for (const [x, z, yaw, wide, tall] of [[-w - 0.95, -36, -Math.PI / 2, 4, 5.4], [-w - 0.95, -56, -Math.PI / 2, 3, 4.8], [w + 0.95, -32, Math.PI / 2, 4, 5.6], [w + 0.95, -58, Math.PI / 2, 3.4, 5], [-w + 0.95, -52, Math.PI / 2, 3, 5], [w - 0.95, -48, -Math.PI / 2, 3.4, 5.2]]) yard.ivy([x, Y - 0.6, z], yaw, wide, tall);
  for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI; yard.still.box(0.62, 1.05, 3.5, { color: i % 2 ? TRIM : FOOT, at: [Math.sin(a) * 3.1, Y + 3.3 + Math.cos(a) * 3.1, front], turn: [0, 0, -a] }, 0.05); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) yard.still.box(0.62, 0.72, 3.5, { color: i % 2 ? TRIM : FOOT, at: [s * 3.05, Y + 0.4 + i * 0.76, front] }, 0.05);
  for (const x of [-22, -16, -10.4, 10.4, 16, 22]) {
    yard.still.box(3.2, 0.5, 0.95, { color: FOOT, at: [x, Y + 0.1, front + 2] }, 0.08);
    posy(yard.still, random, [x, Y + 0.34, front + 2], 2.9, 0.7, 26, [["#ff8fc0", "#ffffff"], ["#ffd86a", "#ff9a6a"], ["#b79bff", "#ffb3d4"]][Math.abs(Math.round(x)) % 3]);
  }
  yard.still.add(archway(9, 9.6, 3.2, 5.4, 6), { color: HONEY, at: [0, Y, front] });
  yard.still.box(9.2, 0.4, 3.8, { color: TRIM, at: [0, Y + 9.6, front] }, 0.06, 1);
  for (let i = 0; i < 6; i++) for (const z of [-1.7, 1.7]) yard.still.add(new BoxGeometry(0.8, 0.9, 0.4), { color: HONEY, at: [-3.4 + i * 1.36, Y + 10.2, front + z] });
  yard.still.add(starGeometry(0.95, 0.25), { color: GOLD, at: [0, Y + 7.7, front + 1.72] });
  for (let i = -3; i <= 3; i++) yard.still.box(0.14, 1.1 - Math.abs(i) * 0.05, 0.14, { color: BEAM, of: "iron", at: [i * 0.72, Y + 5.4 - Math.abs(i) * 0.16, front] }, 0.03, 1);
  yard.settle();
  yield;

  /* The library */
  const { x: hw, front: hf, back: hb, high } = HALL;
  const long = hf - hb;
  const mid = (hf + hb) / 2;
  yard.at(0, 0, 0, 0);
  const { still, lit } = yard;
  still.add(archway(hw * 2, high + 1, 1.1, 5, 6.4), { color: HONEY, at: [0, Y, hf] });
  still.add(new BoxGeometry(hw * 2, high + 2, 1.1), { color: HONEY, at: [0, Y + high / 2 - 0.5, hb] });
  for (const s of [-1, 1]) {
    still.add(new BoxGeometry(1.1, high + 2, long), { color: HONEY, at: [s * hw, Y + high / 2 - 0.5, mid] });
    for (let i = 0; i < 4; i++) {
      const z = hf - 2.6 - i * 4.3;
      still.box(1.1, high - 1.5, 0.9, { color: TRIM, at: [s * (hw + 0.9), Y + high / 2 - 1, z] }, 0.08, 1);
      yard.stained([s * (hw + 0.5), Y + 3.4, z - 2.1], (s * Math.PI) / 2, 1.5, 4.2, false);
      // The same windows from inside.
      yard.stained([s * (hw - 0.62), Y + 3.4, z - 2.1], (-s * Math.PI) / 2, 1.5, 4.2, false);
    }
    yard.wall([s * hw, hf], [s * hw, hb], 0.75, Y + high);
    yard.wall([s * hw, hf], [s * 3.2, hf], 0.65, Y + high);
    yard.tower([s * 11.6, Y, hb + 0.4], 2.1, 17 + (s > 0 ? 4 : 0), { roof: s > 0 ? VIOLET : TEAL, windows: 3, turn: s * 0.5 });
    yard.tower([s * (hw + 0.6), Y, hf], 1.25, 11.5, { roof: TEAL, windows: 1, turn: 0, roofHigh: 4.2 });
  }
  yard.wall([-hw, hb], [hw, hb], 0.75, Y + high);
  // A steep roof: two slopes of slate, and a wall under each gable.
  const peak = 7.4;
  for (const s of [-1, 1]) {
    const wide = Math.hypot(hw + 0.9, peak);
    still.add(new BoxGeometry(wide, 0.35, long + 2), { color: VIOLET, at: [s * (hw + 0.9) * 0.5, Y + high + 0.6 + peak / 2, mid], turn: [0, 0, -s * Math.atan2(peak, hw + 0.9)] });
  }
  for (const z of [hf, hb]) {
    const gable = new CylinderGeometry(hw, hw, 1, 3, 1).rotateX(Math.PI / 2).rotateZ(Math.PI);
    gable.computeBoundingBox();
    const box = gable.boundingBox!;
    gable.translate(0, -box.min.y, 0).scale((hw * 2) / (box.max.x - box.min.x), peak / (box.max.y - box.min.y), 1);
    still.add(gable, { color: HONEY, at: [0, Y + high + 0.6, z] });
  }
  for (let i = 0; i < 12; i++) still.cone(0.2, 0.75, { color: GOLD, at: [0, Y + high + peak + 1.2, hb - 0.6 + (i * (long + 1.2)) / 11] }, 6);
  // The round window over the door.
  lit.add(new CylinderGeometry(1.75, 1.75, 1.3, 28).rotateX(Math.PI / 2), { color: GLOW, top: "#ff9e7a", at: [0, Y + 9.3, hf], of: "plain" });
  for (const z of [-0.68, 0.68]) {
    still.ring(1.8, 0.2, { color: TRIM, at: [0, Y + 9.3, hf + z] }, TAU, 30, 6).add(starGeometry(1.25, 0.1), { color: GOLD, at: [0, Y + 9.3, hf + z] });
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; still.bar([Math.sin(a) * 0.5, Y + 9.3 + Math.cos(a) * 0.5, hf + z], [Math.sin(a) * 1.7, Y + 9.3 + Math.cos(a) * 1.7, hf + z], 0.05, { color: TRIM }); }
  }
  yard.sign("LIBRARY", 4.2, 0.85, "#3f2a86", "#ffe08a", [0, Y + 6.95, hf + 0.62]);
  // Colored glass on both sides of the door, ivy and long banners.
  for (const s of [-1, 1]) {
    yard.stained([s * 5.6, Y + 2.2, hf + 0.5], 0, 1.7, 4.6);
    yard.ivy([s * 7.9, Y, hf + 0.55], 0, 2.4, 7.4, s > 0 ? "#ffb3d4" : null);
    for (const x of [3.5, 7.6]) still.box(0.8, high - 0.6, 0.7, { color: TRIM, at: [s * x, Y + (high - 0.6) / 2, hf + 0.7] }, 0.07);
  }
  yard.glow([0, Y + 9.3, hf + 1.2], 7, "#d98a45");
  yard.settle();
  yield;

  /* Inside the library */
  {
    const { still, lit } = yard;
    for (let i = 0; i < 9; i++) for (let k = 0; k < 9; k++) still.add(new BoxGeometry(2.02, 0.1, 1.94), { color: (i + k) % 2 ? "#e9d3a4" : "#9a7fc9", of: "stone", at: [-8.08 + i * 2.02, Y + 0.02, hf - 1.1 - k * 1.95] });
    still.box(3.6, 0.05, 14, { color: "#a8324a", of: "plain", at: [0, Y + 0.1, mid + 0.6] }, 0.02, 1);
    for (const s of [-1, 1]) still.box(0.16, 0.06, 14, { color: GOLD, at: [s * 1.66, Y + 0.11, mid + 0.6] }, 0.02, 1);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const z = hf - 2.5 - i * 4.3;
      const x = s * (hw - 1.05);
      still.box(0.75, 5.4, 2.5, { color: BEAM, at: [x + s * 0.12, Y + 2.7, z] }, 0.05, 1).box(0.9, 0.24, 2.7, { color: GOLD, at: [x, Y + 5.45, z] }, 0.04, 1);
      for (let k = 0; k < 6; k++) { still.box(0.85, 0.09, 2.5, { color: OAK, at: [x - s * 0.06, Y + 0.3 + k * 0.84, z] }, 0.02, 1); shelfOfBooks(still, random, [x - s * 0.22, Y + 0.35 + k * 0.84, z], 2.3, Math.PI / 2); }
      const at: Triple = [s * (hw - 1), 0, z];
      yard.wall([at[0], z - 1.25], [at[0], z + 1.25], 0.55, Y + 5.6);
    }
    // Reading tables with a lamp.
    for (const s of [-1, 1]) for (const z of [hf - 6.5, hf - 11.5]) {
      still.rod(0.22, 0.14, 0.8, { color: BEAM, at: [s * 4.4, Y + 0.45, z] }, 10).rod(1, 1, 0.12, { color: OAK, at: [s * 4.4, Y + 0.9, z] }, 24);
      yard.lantern([s * 4.4, Y + 0.97, z], 0.8);
      stage.solids.push({ x: s * 4.4, z, r: 0.95, top: Y + 1.4 });
      for (const d of [-1, 1]) still.rod(0.32, 0.3, 0.5, { color: VIOLET, of: "plain", at: [s * 4.4 + d * 1.5, Y + 0.28, z + 0.2] }, 14);
    }
    // The big window at the back looks at a painted night sky.
    lit.add(pane(6.4, 7.6, 0.1), { color: "#8a6be0", top: "#2f3f9e", at: [0, Y + 1.6, hb + 0.6], of: "plain" });
    for (let i = 0; i < 16; i++) lit.add(starGeometry(0.1 + random() * 0.16, 0.05), { color: "#fff3b0", at: [(random() - 0.5) * 4.8, Y + 3 + random() * 4.6, hb + 0.78], of: "plain" });
    lit.add(new SphereGeometry(0.75, 20, 14), { color: "#fff6d6", at: [1.4, Y + 6.6, hb + 0.6], size: [1, 1, 0.25], of: "plain" });
    yard.glow([1.4, Y + 6.6, hb + 1.4], 5, "#8a86b0");
    for (const x of [-1.6, 0, 1.6]) still.box(0.12, 7, 0.12, { color: TRIM, at: [x, Y + 4.9, hb + 0.8] }, 0.02, 1);
    // Stacks of books on the tables and the floor, ladders against the shelves, and long banners.
    const COVERS = ["#a8324a", "#2f6fb0", "#2f8a5f", "#d9912e", "#6a45b0", "#1d7f86"];
    const stack = (x: number, y: number, z: number, count: number) => { for (let i = 0; i < count; i++) { const turn = random() * 1.2 - 0.6; still.box(0.62, 0.12, 0.44, { color: COVERS[Math.floor(random() * 6)], of: "gloss", at: [x, y + 0.07 + i * 0.13, z], turn: [0, turn, 0] }, 0.02).box(0.58, 0.09, 0.41, { color: "#fff3d6", of: "plain", at: [x + 0.03, y + 0.07 + i * 0.13, z], turn: [0, turn, 0] }, 0.01); } };
    for (const s of [-1, 1]) {
      for (const z of [hf - 6.5, hf - 11.5]) { stack(s * 4.4 + 0.45, Y + 0.95, z + 0.35, 3); stack(s * 4.4 - 0.5, Y + 0.95, z - 0.3, 2); }
      stack(s * 7.3, Y + 0.06, hb + 1.4, 6); stack(s * 6.4, Y + 0.06, hb + 1.2, 4);
      const [x, z] = [s * (hw - 1.75), hf - 6.8 - (s > 0 ? 4.3 : 0)];
      for (const d of [-0.32, 0.32]) still.bar([x - s * 0.9, Y + 0.05, z + d], [x + s * 0.12, Y + 5.6, z + d], 0.05, { color: OAK, of: "wood" });
      for (let i = 1; i < 11; i++) still.bar([x - s * 0.9 + s * 1.02 * (i / 11), Y + 0.05 + i * 0.5, z - 0.32], [x - s * 0.9 + s * 1.02 * (i / 11), Y + 0.05 + i * 0.5, z + 0.32], 0.035, { color: OAK, of: "wood" });
      for (const x of [4.7, 7.3]) {
        still.box(1.3, 3.8, 0.06, { color: (x > 5) === s > 0 ? VIOLET : TEAL, of: "plain", at: [s * x, Y + 5.4, hb + 0.7], sway: 0.02 }, 0.02).add(starGeometry(0.4, 0.05), { color: GOLD, at: [s * x, Y + 5.8, hb + 0.78] });
        still.rod(0.05, 0.05, 1.6, { color: GOLD, at: [s * x, Y + 7.35, hb + 0.72], turn: [0, 0, Math.PI / 2] }, 6);
      }
    }
    // Paper stars and moons that hang from the beams on threads.
    for (let i = 0; i < 26; i++) {
      const [x, z, y] = [(random() - 0.5) * 12, hf - 2 - random() * 14, Y + 5.6 + random() * 2.6];
      still.rod(0.008, 0.008, Y + high + 0.4 - y, { color: "#e9e2f5", at: [x, (y + Y + high + 0.4) / 2, z] }, 3);
      if (i % 5) lit.add(starGeometry(0.17 + random() * 0.14, 0.05), { color: ["#ffe07a", "#ffd0ea", "#bfe8ff"][i % 3], of: "plain", at: [x, y, z], turn: [0, random() * TAU, 0] }); else lit.add(new SphereGeometry(0.24, 12, 8), { color: "#fff6d6", of: "plain", at: [x, y, z] });
      if (i % 2) yard.glow([x, y, z], 1.7, "#8a7a4a");
    }
    // Beams under the roof, with lamps hanging from them.
    for (let i = 0; i < 4; i++) {
      const z = hf - 3 - i * 4;
      still.box(hw * 2, 0.4, 0.4, { color: BEAM, at: [0, Y + high + 0.5, z] }, 0.04, 1);
      for (const x of [-3.4, 3.4]) { still.rod(0.025, 0.025, 1.9, { color: BEAM, at: [x, Y + high - 0.5, z] }, 5); yard.lantern([x, Y + high - 2.2, z], 1.3); }
    }
    stage.roofs.push({ x1: -hw - 0.8, x2: hw + 0.8, z1: hb - 0.8, z2: hf + 0.8, low: Y + high - 3.4, high: Y + high + peak + 1.5 });
    // Nobody sees the inside from the village.
    yard.settle(true, 54);
  }
  yield;

  /* The tower of the great lantern */
  {
    const { still, lit } = yard;
    const { x, z, r, out, y } = LANTERN;
    const tall = y - Y;
    yard.tower([x, Y, z], r, tall - 1.4, { windows: 7, turn: 0.4, solid: false });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; still.box(0.3, 1.5, 2.2, { color: TRIM, at: [x + Math.sin(a) * (r + 0.9), y - 1, z + Math.cos(a) * (r + 0.9)], turn: [0.5, a, 0] }, 0.05, 1); }
    still.add(new CylinderGeometry(out, out - 0.2, 0.4, 36), { color: TRIM, at: [x, y - 0.2, z] });
    for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; still.rod(0.06, 0.06, 0.9, { color: GOLD, at: [x + Math.sin(a) * (out - 0.2), y + 0.45, z + Math.cos(a) * (out - 0.2)] }, 6); }
    still.ring(out - 0.2, 0.08, { color: GOLD, at: [x, y + 0.92, z], turn: [Math.PI / 2, 0, 0] }, TAU, 40, 6);
    // The light itself, in a cage of gold.
    still.add(new CylinderGeometry(3.2, 3.4, 1.4, 12), { color: HONEY, at: [x, y + 0.7, z] });
    lit.add(new CylinderGeometry(2.7, 2.7, 4.4, 12), { color: "#ffb84a", top: "#fff2c4", at: [x, y + 3.5, z], of: "plain" });
    for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * TAU; still.bar([x + Math.sin(a) * 2.95, y + 1.3, z + Math.cos(a) * 2.95], [x + Math.sin(a) * 2.95, y + 5.8, z + Math.cos(a) * 2.95], 0.09, { color: GOLD }); }
    for (const up of [1.45, 3.6, 5.7]) still.ring(2.95, 0.1, { color: GOLD, at: [x, y + up, z], turn: [Math.PI / 2, 0, 0] }, TAU, 30, 6);
    yard.glow([x, y + 3.4, z], 21, "#ff9f3a");
    yard.spire([x, y + 5.8, z], 3.4, 7.6, VIOLET, "#ffd23f");
    yard.ivy([x + 2.55, Y, z + 2.6], Math.PI / 4, 4, 11);
    stage.decks.push({ x, z, r: out, hole: r, y });
    stage.solids.push({ x, z, r: r * 1.12, top: y + 12 });
    // A covered bridge high up between the tower and the library.
    still.add(archway(7.4, 4, 2.2, 4.4, 2.6), { color: HONEY, at: [-11.4, Y + 6, -61], turn: [0, 0.35, 0] });
    still.box(7.8, 0.3, 2.8, { color: TEAL, at: [-11.4, Y + 10.2, -61], turn: [0, 0.35, 0] }, 0.05, 1);
    yard.settle();
  }
  yield;

  /* The round house of the stars */
  {
    const { still, lit } = yard;
    const { x, z, r } = DOME;
    still.add(new CylinderGeometry(r, r * 1.04, 8.5, 30, 1), { color: HONEY, at: [x, Y + 2.75, z] });
    still.add(new CylinderGeometry(r * 1.12, r * 1.02, 0.7, 30), { color: TRIM, at: [x, Y + 7, z] });
    still.add(new SphereGeometry(r * 1.02, 30, 12, 0, TAU, 0, Math.PI / 2), { color: TEAL, at: [x, Y + 7.3, z] });
    for (let i = 0; i < 10; i++) still.ring(r * 1.03, 0.07, { color: GOLD, at: [x, Y + 7.3, z], turn: [0, (i / 10) * Math.PI, 0] }, Math.PI, 20, 5);
    still.ball({ color: GOLD, at: [x, Y + 7.6 + r, z], size: 0.4 }, 12);
    // A gap in the dome where the big glass looks out.
    lit.add(pane(1.7, 3.2, 0.5), { color: "#5b6bd8", top: "#1f2b78", at: [x - 2.6, Y + 7.8, z + 2.95], turn: [-0.5, -0.72, 0], of: "plain" });
    still.bar([x - 1.6, Y + 9.3, z + 1.8], [x - 5, Y + 12.6, z + 5.7], 0.62, { color: GOLD }).bar([x - 4.8, Y + 12.4, z + 5.5], [x - 5.5, Y + 13.1, z + 6.3], 0.8, { color: VIOLET, of: "gloss" });
    for (let i = 0; i < 5; i++) { const a = -1.3 + i * 0.8; yard.window([x + Math.sin(a) * (r - 0.12), Y + 2.6, z + Math.cos(a) * (r - 0.12)], a, 0.95, 2.4, i % 2 ? "#9fc4ff" : GLOW); }
    yard.solid(r * 1.06, 13, [x, Y, z]);
    yard.settle();
  }
  yield;

  /* The yard: hedges, flower tubs and lamps */
  {
    const { still } = yard;
    yard.at(0, 0, 0, 0);
    for (const [x, z] of [[-8.6, -27], [8.6, -27], [-8.6, -46], [8.6, -46], [22, -30], [-23, -28]]) {
      // Hedges cut into round towers.
      still.rod(0.75, 0.65, 0.7, { color: TRIM, at: [x, Y + 0.35, z] }, 16);
      for (let i = 0; i < 3; i++) puffs(still, random, [x, Y + 1.25 + i * 0.95, z], 0.95 - i * 0.25, 0.75 - i * 0.12, "#2f6b45", "#7fb35c", 0.01, 4, "hedge");
      stage.solids.push({ x, z, r: 0.85, top: Y + 3.2 });
    }
    // Round beds full of flowers, and stone benches between them.
    for (const [x, z] of [[-10, -40.5], [10, -44], [13.5, -29], [-13.6, -27.6]]) {
      still.ring(1.35, 0.2, { color: TRIM, at: [x, Y + 0.12, z], turn: [Math.PI / 2, 0, 0] }, TAU, 22, 5);
      still.rod(1.35, 1.25, 0.24, { color: "#6b4a34", of: "sand", at: [x, Y + 0.1, z] }, 18);
      posy(still, random, [x, Y + 0.24, z], 1.75, 1.75, 34, ["#ff8fc0", "#ffe07a", "#b79bff", "#ffffff"]);
      stage.solids.push({ x, z, r: 1.4, top: Y + 0.5 });
    }
    for (const [x, z, yaw] of [[-6.9, -30.2, 0.75], [6.9, -30.2, -0.75], [8.6, -41.4, -2.2]]) {
      const keep = still.base;
      still.base = facing(x, Y, z, yaw);
      still.box(2, 0.18, 0.7, { color: TRIM, at: [0, 0.55, 0] }, 0.05);
      for (const s of [-0.7, 0.7]) still.box(0.3, 0.5, 0.6, { color: FOOT, at: [s, 0.25, 0] }, 0.05);
      still.base = keep;
      stage.solids.push({ x, z, r: 0.75, top: Y + 0.7 });
    }
    for (const [x, z] of [[-3.9, -26], [3.9, -26], [-3.9, -50], [3.9, -50], [12, -33], [-12, -32]]) yard.lamp(x, z, Y);
    yard.settle();
  }
}

/** Books that float in the library, and the globe that turns there. They are asked to move only while somebody is near. */
export function library(yard: Yard) {
  const group = new Group();
  yard.group.add(group);
  const books = ["#a8324a", "#2f6fb0", "#2f8a5f", "#d9912e", "#6a45b0", "#1d7f86"].map((color, i) => {
    const book = yard.piece(bigBook(true, color), [0, 0, 0], 0, yard.paint, group);
    book.scale.setScalar(0.8);
    return { book, a: (i / 6) * TAU };
  });
  const globe = new Kit();
  globe.add(new SphereGeometry(0.95, 26, 18), { color: "#2f7fc4", of: "gloss" });
  for (let i = 0; i < 9; i++) { const [a, b] = [i * 2.4, -0.9 + i * 0.23]; globe.ball({ color: i % 2 ? "#5fb552" : "#e0b84e", of: "plain", at: [Math.sin(a) * Math.cos(b) * 0.82, Math.sin(b) * 0.82, Math.cos(a) * Math.cos(b) * 0.82], size: [0.36, 0.3, 0.36] }, 12); }
  const world = yard.piece(globe, [5.6, Y + 1.75, HALL.back + 3.4], 0, yard.paint, group);
  world.rotation.z = 0.35;
  yard.at(5.6, HALL.back + 3.4, 0, Y);
  yard.still.add(turned([[0.8, 0], [0.75, 0.12], [0.16, 0.3], [0.13, 0.75]], 20), { color: OAK }).ring(1.08, 0.05, { color: GOLD, at: [0, 1.75, 0], turn: [0, 0.4, 0] }, TAU, 34, 6);
  yard.solid(1.1, 2.8);
  let spin = 0.4;
  return {
    group, world,
    whirl: () => { spin = 9; },
    advance: (time: number, dt: number) => {
      spin += (0.4 - spin) * (1 - Math.exp(-0.9 * dt));
      world.rotation.y += spin * dt;
      for (const { book, a } of books) {
        const turn = a + time * 0.22;
        book.position.set(Math.sin(turn) * 4.6, Y + 5 + Math.sin(time * 0.9 + a * 3) * 0.7, (HALL.front + HALL.back) / 2 + Math.cos(turn) * 6);
        book.rotation.set(0.5 + Math.sin(time * 1.3 + a) * 0.12, turn + Math.PI / 2, Math.sin(time * 2.1 + a) * 0.16);
      }
    },
  };
}
export { facing, FOOT, PlaneGeometry, Vector3 };
