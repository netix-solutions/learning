import { Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3, type Material } from "three";
import { TAU } from "../park/kit";
import { PARTY } from "../park/site";
import { playSound } from "../sound";
import { HALL, LANTERN } from "./castle";
import { ISLAND, KEEP, onWall, shore, terrain, TRAILS, WAYS, type Stage } from "./ground";
import { ISLES } from "./isles";
import type { Dust } from "./magic";
import { starGeometry } from "./parts";
import { MAZE, type Spot, type Thing } from "./places";
import { STARS } from "./spells";

const put = new Matrix4();
const spin = new Quaternion();
const size = new Vector3();
const UP = new Vector3(0, 1, 0);

/** How far a place is from the nearest path. */
const fromPath = (x: number, z: number) => {
  let best = Infinity;
  for (const line of [...WAYS.map((w) => w.line), ...TRAILS]) for (let i = 1; i < line.length; i++) {
    const [px, pz] = onWall({ x1: line[i - 1][0], z1: line[i - 1][1], x2: line[i][0], z2: line[i][1], half: 0, top: 0 }, x, z);
    best = Math.min(best, Math.hypot(px - x, pz - z));
  }
  return best;
};

/** Twenty stars that fell out of the sky. They lie somewhere else on every visit, and jump into the hat of whoever walks by. */
export class StarHunt {
  readonly mesh: InstancedMesh;
  readonly stars: { at: Vector3; got: number }[] = [];
  private again = 0;
  constructor(private stage: Stage, private dust: Dust, private spots: Spot[]) {
    this.mesh = new InstancedMesh(starGeometry(0.42, 0.16), new MeshBasicMaterial({ color: "#ffd23f", toneMapped: false }), STARS);
    this.mesh.frustumCulled = false;
    this.scatter();
  }
  get count() { return this.stars.filter((s) => s.got).length; }
  scatter() {
    const { stage, stars } = this;
    stars.length = 0;
    const lay = (x: number, z: number, y = terrain(x, z)) => stars.push({ at: new Vector3(x, y + 1.05, z), got: 0 });
    // The first two lie on the way, so that everybody finds out what they are for.
    lay(-1.4, 50);
    lay(1.5, 37.5);
    lay(LANTERN.x + 5, LANTERN.z - 1, LANTERN.y);
    lay((Math.random() - 0.5) * 5, HALL.back + 5 + Math.random() * 6, KEEP.y);
    lay(ISLAND.x - 2.6, ISLAND.z - 2.8);
    for (const { x, z, y, r } of ISLES) lay(x + r * 0.45, z - r * 0.5, y);
    for (let tries = 0; stars.length < STARS && tries < 6000; tries++) {
      const [a, r] = [Math.random() * TAU, 86 * Math.sqrt(Math.random())];
      const p = { x: Math.sin(a) * r, z: Math.cos(a) * r };
      const was = { ...p };
      // Later tries are less picky, so that there are always enough.
      const room = tries < 3000 ? 15 : 8;
      if (shore(p.x, p.z) < 1.4 || fromPath(p.x, p.z) > 9 || Math.hypot(p.x - MAZE.x, p.z - MAZE.z) < 17) continue;
      if (Math.abs(terrain(p.x + 1, p.z) - terrain(p.x - 1, p.z)) > 1.3 || Math.abs(terrain(p.x, p.z + 1) - terrain(p.x, p.z - 1)) > 1.3) continue;
      stage.keep(p, 1.1, terrain(p.x, p.z));
      if (Math.hypot(p.x - was.x, p.z - was.z) > 0.01 || stars.some((s) => Math.hypot(s.at.x - p.x, s.at.z - p.z) < room) || this.spots.some((s) => Math.hypot(s.at.x - p.x, s.at.z - p.z) < s.reach + 0.6)) continue;
      lay(p.x, p.z);
    }
  }
  /** Returns how many are found when one was found just now. */
  update(dt: number, time: number, me: Vector3, reach: number) {
    let found = 0;
    if (this.again > 0 && (this.again -= dt) <= 0) this.scatter();
    this.stars.forEach((star, i) => {
      const { at } = star;
      const d = Math.hypot(at.x - me.x, at.z - me.z, at.y - me.y - 1);
      if (!star.got && d < 1.5 + reach) {
        star.got = 0.001;
        found = this.count;
        this.dust.burst(at, ["#ffe07a", "#ffffff", "#ffb03f"], 26, 5, 0.12, 1);
        playSound("star", 0.8 + found * 0.035);
      }
      if (star.got) star.got = Math.min(1, star.got + dt * 2);
      // Leaps up and over into the hat.
      const t = star.got;
      const s = t >= 1 || d > 80 ? 0 : 1 + 0.12 * Math.sin(time * 3 + i) - t * 0.7;
      const y = at.y + Math.sin(time * 2 + i * 1.3) * 0.14;
      put.compose(size.set(at.x + (me.x - at.x) * t, y + (me.y + 1.6 - y) * t + Math.sin(t * Math.PI) * 1.8, at.z + (me.z - at.z) * t).clone(), spin.setFromAxisAngle(UP, time * 1.7 + i + t * 14), size.setScalar(s));
      this.mesh.setMatrixAt(i, put);
      if (!star.got && d < 26 && Math.random() < dt * 1.6) this.dust.add(at, "#ffe9a8", 0.07, 1.2, 0.9, -0.6);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    if (found === STARS) this.again = 45;
    return found;
  }
}

/** Where the bubble game stands, and where its bubbles rise. */
export const BLOWER = { x: 51.4, z: 37.4 };
const MIDDLE = { x: 47.4, z: 45.4 };
const SECONDS = 40;
type Bubble = { thing: Thing; mesh: Mesh; t: number; life: number; from: Vector3; gold: boolean; phase: number };
/** Bubbles rise from the meadow for a while. Any spell pops them, and a golden one counts three. */
export class BubbleGame {
  readonly group = new Group();
  readonly things: Thing[];
  left = 0;
  score = 0;
  private bubbles: Bubble[];
  private skins: Material[];
  constructor(private dust: Dust) {
    const ball = new SphereGeometry(1, 18, 12);
    this.skins = ["#7fd8ff", "#ff9fd8", "#a8f0a0", "#ffc21f"].map((color, i) => new MeshStandardMaterial({ color, transparent: i < 3, opacity: i < 3 ? 0.62 : 1, roughness: 0.08, metalness: i < 3 ? 0.1 : 0.45, depthWrite: i === 3 }));
    this.bubbles = Array.from({ length: 9 }, (_, i) => {
      const root = new Group();
      const mesh = new Mesh(ball, this.skins[i % 3]);
      mesh.position.y = 0.85;
      root.add(mesh);
      root.visible = false;
      this.group.add(root);
      const bubble: Bubble = { mesh, t: 0, life: 1, from: new Vector3(), gold: false, phase: i, thing: { root, r: 0.8, tall: 1.7, kind: "bubble", hit: () => this.pop(bubble) } };
      return bubble;
    });
    this.things = this.bubbles.map((b) => b.thing);
  }
  start() { this.left = SECONDS; this.score = 0; this.bubbles.forEach((b, i) => { b.thing.root.visible = false; b.t = -i * 0.35; b.life = 0; }); }
  stop() { this.left = 0; this.bubbles.forEach((b) => { b.thing.root.visible = false; }); }
  private pop(bubble: Bubble) {
    const { root } = bubble.thing;
    if (!root.visible) return;
    root.visible = false;
    bubble.t = -0.25 - Math.random() * 0.5;
    if (this.left <= 0) return;
    this.score += bubble.gold ? 3 : 1;
    const mid = root.position.clone().setY(root.position.y + 0.85);
    this.dust.burst(mid, bubble.gold ? ["#ffd23f", "#fff2b0", "#ffffff"] : PARTY, bubble.gold ? 46 : 24, bubble.gold ? 8 : 6, 0.12, 1);
    playSound(bubble.gold ? "star" : "pop", 0.9 + Math.random() * 0.4);
  }
  /** True when the time has just run out. */
  update(dt: number, time: number) {
    if (this.left <= 0) return false;
    this.left -= dt;
    if (this.left <= 0) { this.stop(); return true; }
    for (const b of this.bubbles) {
      const { root } = b.thing;
      b.t += dt;
      if (b.t < 0) continue;
      if (!root.visible) {
        b.t = 0;
        b.life = 5 + Math.random() * 2.5;
        b.gold = Math.random() < 0.14;
        const [a, r] = [Math.random() * TAU, 2 + Math.random() * 7.5];
        const [x, z] = [MIDDLE.x + Math.sin(a) * r, MIDDLE.z + Math.cos(a) * r];
        b.from.set(x, terrain(x, z), z);
        b.mesh.material = this.skins[b.gold ? 3 : Math.floor(Math.random() * 3)];
        root.visible = true;
      }
      const t = b.t / b.life;
      if (t >= 1) { root.visible = false; b.t = -0.2; continue; }
      const s = Math.min(1, b.t * 2.5) * (b.gold ? 0.62 : 0.8);
      root.position.set(b.from.x + Math.sin(time * 0.9 + b.phase) * 0.8, b.from.y + 0.1 + t * 6.2, b.from.z + Math.cos(time * 0.7 + b.phase * 2) * 0.8);
      b.mesh.scale.set(s, s * (1 + 0.05 * Math.sin(time * 6 + b.phase)), s);
    }
    return false;
  }
  dispose() { this.skins.forEach((m) => m.dispose()); }
}
