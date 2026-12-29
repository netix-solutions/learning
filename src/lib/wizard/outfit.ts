import { BufferAttribute, BufferGeometry, ConeGeometry, Group, Mesh, MeshBasicMaterial, Quaternion, SphereGeometry, Vector3, type Material } from "three";
import { TAU, type Triple } from "../park/kit";
import { Kit } from "./kit";
import { figure, type Toy } from "../park/toy";
import { BEAM, GOLD, OAK, starGeometry, turned } from "./parts";
import { WEAR, type WizardLook } from "./spells";

/** What a figure measures: how wide it is near the ground, at its shoulders, and how high the top of its head is. */
type Measure = { foot: number; chest: number; crown: number; hatted: boolean };
const HATTED = new Set(["wizard", "wizard-owl", "chef", "gator-gus", "firefighter", "pirate-parrot", "knight", "police", "artist"]);
export async function measure(name: string): Promise<Measure> {
  const { geometry } = await figure(name).catch(() => figure("fox"));
  const p = geometry.attributes.position;
  let [foot, chest, crown] = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const r = Math.hypot(x, z);
    if (y < 0.4) foot = Math.max(foot, r);
    if (y > 0.4 && y < 0.62) chest = Math.max(chest, r);
    if (Math.abs(x) < 0.12 && y > crown) crown = y;
  }
  return { foot: Math.min(0.66, Math.max(0.42, foot)), chest: Math.min(0.62, Math.max(0.38, chest)), crown, hatted: HATTED.has(name) };
}

/** A cape that hangs from the shoulders and stays open at the front, so the character still shows. */
function cape(color: string, { foot, chest }: Measure, stars: boolean) {
  const kit = new Kit();
  const geometry = new BufferGeometry();
  const [around, up] = [30, 7];
  const open = 0.62;
  const place: number[] = [];
  const index: number[] = [];
  const low = foot + 0.2;
  for (let j = 0; j <= up; j++) for (let i = 0; i <= around; i++) {
    const t = j / up;
    const a = open + ((TAU - open * 2) * i) / around;
    const fold = 0.028 * Math.sin(i * 1.7) * (1 - t);
    const r = (low + (chest + 0.045 - low) * t ** 0.8) + fold - 0.02 * Math.sin(t * Math.PI);
    place.push(Math.sin(a) * r, 0.05 + t * 0.66, Math.cos(a) * r);
    if (i && j) { const n = j * (around + 1) + i; const b = n - around - 1; index.push(b - 1, b, n - 1, b, n, n - 1); }
  }
  // The inside too, a hair further in.
  const count = place.length / 3;
  for (let i = 0; i < count; i++) place.push(place[i * 3] * 0.975, place[i * 3 + 1], place[i * 3 + 2] * 0.975);
  index.push(...index.flatMap((_, i) => (i % 3 ? [] : [index[i] + count, index[i + 2] + count, index[i + 1] + count])));
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(place), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  kit.add(geometry, { color, of: "plain" });
  // A collar that stands up, a golden hem and a clasp.
  kit.ring(chest + 0.03, 0.06, { color, of: "plain", at: [0, 0.71, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 26, 6);
  for (let i = 0; i < 22; i++) { const [a, b] = [i, i + 1].map((k) => open + ((TAU - open * 2) * k) / 22); kit.bar([Math.sin(a) * low, 0.07, Math.cos(a) * low], [Math.sin(b) * low, 0.07, Math.cos(b) * low], 0.026, { color: GOLD }); }
  kit.add(starGeometry(0.12, 0.05), { color: GOLD, at: [0, 0.7, chest + 0.1] });
  for (let i = 0; i < (stars ? 16 : 1); i++) {
    const a = stars ? 1.1 + (i * 2.4) % (TAU - 2.2) : Math.PI;
    const t = stars ? 0.12 + ((i * 0.37) % 0.7) : 0.42;
    const r = low + (chest + 0.045 - low) * t ** 0.8 + 0.035;
    kit.add(starGeometry(stars ? 0.055 + (i % 3) * 0.02 : 0.17, 0.02), { color: stars ? "#ffe07a" : GOLD, of: stars ? "gloss" : undefined, at: [Math.sin(a) * r, 0.05 + t * 0.66, Math.cos(a) * r], turn: [-0.28, a, 0] });
  }
  return kit;
}
function hat(id: string, color: string) {
  const kit = new Kit();
  const tall = (band: string, tip = 0.2) => {
    kit.add(turned([[0.66, 0], [0.68, 0.03], [0.42, 0.07], [0.37, 0.12], [0.29, 0.42], [0.18, 0.72], [0.001, 0.86]], 26), { color, of: "plain" });
    // The tip hangs over, the way old hats do.
    kit.bar([0, 0.72, 0], [tip, 1.02, -0.12], 0.09, { color, of: "plain" }).ball({ color, of: "plain", at: [0, 0.74, 0], size: 0.14 }, 10).cone(0.095, 0.32, { color, of: "plain", at: [tip + 0.11, 1.08, -0.17], turn: [0, 0, -1.15] }, 10).ball({ color, of: "plain", at: [tip, 1.02, -0.12], size: 0.095 }, 10);
    kit.ring(0.37, 0.05, { color: band, at: [0, 0.13, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 26, 6);
  };
  if (id === "crown") {
    kit.add(turned([[0.34, 0], [0.37, 0.02], [0.4, 0.24], [0.37, 0.25], [0.33, 0.04]], 26), { color: GOLD });
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.cone(0.1, 0.26, { color: GOLD, at: [Math.sin(a) * 0.385, 0.34, Math.cos(a) * 0.385] }, 6).ball({ color: ["#ff5f8f", "#5fc8ff", "#8df07a"][i % 3], of: "glass", at: [Math.sin(a) * 0.385, 0.5, Math.cos(a) * 0.385], size: 0.055 }, 8).ball({ color: "#ff5f8f", of: "glass", at: [Math.sin(a) * 0.4, 0.13, Math.cos(a) * 0.4], size: 0.045 }, 8); }
  } else if (id === "star") {
    tall(GOLD);
    kit.add(starGeometry(0.2, 0.07), { color: GOLD, at: [0.36, 1.18, -0.22] });
    for (let i = 0; i < 9; i++) { const [a, y] = [i * 2.4, 0.24 + (i / 9) * 0.42]; const r = 0.385 - y * 0.24; kit.add(starGeometry(0.075, 0.03), { color: "#ffe07a", of: "gloss", at: [Math.sin(a) * r, y, Math.cos(a) * r], turn: [-0.25, a, 0] }); }
  } else if (id === "flower") {
    tall("#4f9a4a", -0.2);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; const petal = ["#ff8fc0", "#ffd23f", "#ffffff", "#b79bff"][i % 4]; for (let k = 0; k < 5; k++) { const b = (k / 5) * TAU; kit.ball({ color: petal, of: "plain", at: [Math.sin(a) * 0.44 + Math.sin(b) * 0.06 * Math.cos(a), 0.15 + Math.cos(b) * 0.06, Math.cos(a) * 0.44 - Math.sin(b) * 0.06 * Math.sin(a)], size: 0.045 }, 6); } kit.ball({ color: "#e39a22", at: [Math.sin(a) * 0.48, 0.15, Math.cos(a) * 0.48], size: 0.04 }, 6); }
  } else if (id === "moon") {
    tall("#cfd6ff");
    kit.ring(0.17, 0.05, { color: "#fff2b8", of: "gloss", at: [0, 0.4, 0.36], turn: [-0.25, 0, 0.9] }, 4, 18, 7).ball({ color: "#cfd6ff", of: "gloss", at: [0.36, 1.2, -0.2], size: 0.13 }, 12);
  } else tall(GOLD);
  return kit;
}
/** A wand, held at its thick end, with its tip up along +y. */
function wandKit(id: string) {
  const kit = new Kit();
  const stick = (color: string, of?: "wood" | "gloss") => { kit.rod(0.042, 0.022, 0.62, { color, of, at: [0, 0.31, 0] }, 9).ball({ color, of, at: [0, 0.02, 0], size: 0.055 }, 9).rod(0.055, 0.045, 0.12, { color: GOLD, at: [0, 0.12, 0] }, 9); };
  if (id === "star") { stick("#6a45b5", "gloss"); kit.add(starGeometry(0.15, 0.06), { color: "#ffd23f", of: "gloss", at: [0, 0.72, 0] }); }
  else if (id === "vine") { stick(OAK, "wood"); for (let i = 0; i < 14; i++) { const a = i * 0.8; kit.ball({ color: "#4f9a4a", at: [Math.sin(a) * 0.05, 0.1 + i * 0.037, Math.cos(a) * 0.05], size: 0.027 }, 6); if (i % 3 === 0) kit.ball({ color: "#8fd06a", at: [Math.sin(a) * 0.1, 0.1 + i * 0.037, Math.cos(a) * 0.1], size: [0.06, 0.025, 0.04], turn: [0, a, 0.4] }, 7); } kit.ball({ color: "#ff8fc0", of: "gloss", at: [0, 0.67, 0], size: 0.085 }, 10); }
  else if (id === "crystal") { stick("#dfe6f5", "gloss"); kit.cone(0.085, 0.2, { color: "#8fe6ff", of: "glass", at: [0, 0.76, 0] }, 6).cone(0.085, 0.1, { color: "#8fe6ff", of: "glass", at: [0, 0.61, 0], turn: [Math.PI, 0, 0] }, 6); }
  else if (id === "moon") { stick("#2a2f6e", "gloss"); kit.ring(0.12, 0.035, { color: "#fff2b8", of: "gloss", at: [0, 0.76, 0], turn: [0, 0, 0.95] }, 4.1, 16, 7); }
  else if (id === "sun") { stick(GOLD); kit.ball({ color: "#ffd23f", of: "gloss", at: [0, 0.74, 0], size: 0.11 }, 12); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.cone(0.04, 0.11, { color: "#ff9a2e", of: "gloss", at: [Math.sin(a) * 0.17, 0.74 + Math.cos(a) * 0.17, 0], turn: [0, 0, -a] }, 6); } }
  else { stick(OAK, "wood"); kit.bar([0, 0.36, 0], [0.07, 0.45, 0], 0.014, { color: OAK, of: "wood" }).ball({ color: "#ffe9a8", of: "gloss", at: [0, 0.64, 0], size: 0.036 }, 8); }
  return kit;
}
const TIP: Record<string, number> = { star: 0.72, vine: 0.7, crystal: 0.8, moon: 0.76, sun: 0.74 };
/** A broom that points along +z, with room to sit in its middle. */
export function broomKit(id: string) {
  const kit = new Kit();
  const fancy = id !== "straw";
  const wood = { color: id === "star" ? "#4a34a8" : id === "swift" ? "#7a2f2a" : OAK, of: fancy ? "gloss" as const : "wood" as const };
  const line: Triple[] = [[0, -0.02, -0.95], [0, 0, -0.2], [0, 0.04, 0.6], [0, 0.2, 1.25]];
  line.slice(1).forEach((to, i) => kit.bar(line[i], to, 0.058, wood).ball({ ...wood, at: to, size: 0.058 }, 8));
  for (let i = 0; i < 34; i++) {
    const [a, r] = [i * 2.4, Math.sqrt(i / 34) * 0.3];
    kit.bar([Math.sin(a) * r * 0.3, -0.02 + Math.cos(a) * r * 0.3, -0.86], [Math.sin(a) * r, -0.02 + Math.cos(a) * r, -1.75 - (i % 5) * 0.06], 0.022, { color: id === "star" ? ["#ffe07a", "#fff6d0"][i % 2] : ["#d9a94e", "#c08a35"][i % 2], of: "plain" });
  }
  kit.ring(0.13, 0.035, { color: fancy ? GOLD : BEAM, at: [0, -0.02, -0.98] }, TAU, 14, 6).ring(0.17, 0.03, { color: fancy ? GOLD : BEAM, at: [0, -0.02, -1.14] }, TAU, 14, 6);
  if (fancy) for (const s of [-1, 1]) kit.add(starGeometry(0.13, 0.05), { color: GOLD, at: [s * 0.1, 0.08, 0.9], turn: [0, Math.PI / 2, 0] });
  if (id === "swift") for (const s of [-1, 1]) kit.add(new ConeGeometry(0.2, 0.8, 3), { color: "#f4efe4", at: [s * 0.32, 0.1, -0.7], turn: [0.2, 0, s * -1.9], size: [0.5, 1, 0.12] });
  if (id === "star") kit.add(starGeometry(0.24, 0.1), { color: "#ffe07a", of: "gloss", at: [0, 0.32, 1.42], turn: [0.3, 0, 0] });
  return kit;
}

/** Clothes, a wand and a broom for one character. */
export class Outfit {
  private worn = new Group();
  private hand = new Group();
  readonly broom = new Group();
  private look: WizardLook | null = null;
  private size: Measure | null = null;
  private flick = 0;
  private orb = new Mesh(new SphereGeometry(0.06, 10, 8), new MeshBasicMaterial({ color: "#fff2b0", toneMapped: false }));

  constructor(private toy: Toy, private paint: Material) {
    toy.wear(this.worn);
    this.broom.visible = false;
    toy.root.add(this.broom);
  }
  async fit(name: string, look: WizardLook) { this.size = await measure(name); this.dress(look); }
  dress(look: WizardLook) {
    const { size, look: was } = this;
    if (!size || (was && Object.entries(look).every(([slot, id]) => was[slot as keyof WizardLook] === id))) return;
    this.look = look;
    for (const group of [this.worn, this.broom]) { group.traverse((o) => { if (o !== this.orb) (o as Mesh).geometry?.dispose(); }); group.clear(); }
    this.hand.clear();
    const color = WEAR.robe.find(({ id }) => id === look.robe)?.color ?? "#2f5fd0";
    const add = (kit: Kit) => { const mesh = kit.mesh(this.paint); this.worn.add(mesh); return mesh; };
    add(cape(color, size, look.robe === "stars"));
    if (look.hat !== "none") {
      const mesh = add(hat(look.hat, color));
      // A character who came with a hat gets the new one pulled down over it.
      const over = size.hatted && look.hat !== "crown";
      mesh.position.set(0, over ? Math.min(1.16, size.crown - 0.3) : size.crown - (look.hat === "crown" ? 0.13 : 0.12), 0);
      mesh.scale.setScalar(over ? 1.12 : 0.95);
      mesh.rotation.x = -0.09;
    }
    this.hand.add(wandKit(look.wand).mesh(this.paint), this.orb);
    this.orb.position.y = (TIP[look.wand] ?? 0.66) + 0.02;
    this.hand.position.set(size.chest + 0.18, 0.5, 0.2);
    this.worn.add(this.hand);
    this.broom.add(broomKit(look.broom).mesh(this.paint));
  }
  /** A swing of the wand. */
  cast(color: string) { this.flick = 1; (this.orb.material as MeshBasicMaterial).color.set(color); }
  tip(to: Vector3) { return this.orb.getWorldPosition(to); }
  update(dt: number, time: number) {
    this.flick = Math.max(0, this.flick - dt * 2.6);
    const swing = Math.sin(this.flick * Math.PI);
    this.hand.rotation.set(0.32 + swing * 1.15, 0, -0.34 + swing * 0.3 + Math.sin(time * 1.4) * 0.03);
    this.orb.scale.setScalar(0.7 + swing * 2.4);
  }
}
export { Quaternion };
