import { CatmullRomCurve3, Color, Euler, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Object3D, Quaternion, SphereGeometry, Vector3, type Material } from "three";
import { playSound } from "@/lib/sound";
import { dice, Kit, TAU, type Triple } from "./kit";
import { facing, height, STOPS, type Look } from "./land";
import { Beast, type BeastLook, type Pose, type Toy } from "./toy";

export const STEP = TAU / STOPS;
const UP = new Vector3(0, 1, 0);

/* ---- Sparkles --------------------------------------------------------------------- */
const MANY = 150;
type Spark = { at: Vector3; go: Vector3; age: number; life: number; size: number; float: boolean };
/** Little painted balls that fly out when something happens. One set is shared by every land. */
class Sparks {
  readonly mesh = new InstancedMesh(new SphereGeometry(1, 8, 6), new MeshStandardMaterial({ roughness: 0.5 }), MANY);
  private all: (Spark | null)[] = Array.from({ length: MANY }, () => null);
  private next = 0;
  constructor() {
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    const white = new Color("#ffffff");
    for (let i = 0; i < MANY; i++) this.mesh.setColorAt(i, white);
  }
  get busy() { return this.mesh.count > 0; }
  burst(at: Vector3, colors: string[], count: number, power: number, size = 0.1, float = false) {
    for (let i = 0; i < count; i++) {
      const slot = this.next++ % MANY;
      const a = Math.random() * TAU;
      const out = Math.sqrt(Math.random()) * power * 0.55;
      this.all[slot] = { at: at.clone(), go: new Vector3(Math.sin(a) * out, power * (0.55 + Math.random() * 0.6), Math.cos(a) * out), age: 0, life: float ? 2.6 + Math.random() * 1.6 : 0.9 + Math.random() * 0.6, size: size * (0.6 + Math.random() * 0.8), float };
      this.mesh.setColorAt(slot, tint.set(colors[i % colors.length]));
    }
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.mesh.count = MANY;
  }
  update(dt: number) {
    if (!this.mesh.count) return;
    let left = 0;
    this.all.forEach((s, i) => {
      if (s && (s.age += dt) < s.life) {
        left++;
        if (s.float) { s.go.multiplyScalar(Math.exp(-1.4 * dt)); s.go.y += 0.9 * dt; } else s.go.y -= 9 * dt;
        s.at.addScaledVector(s.go, dt);
        const grown = Math.min(1, s.age * 9) * Math.min(1, (s.life - s.age) * (s.float ? 9 : 3));
        put.makeScale(s.size * grown, s.size * grown, s.size * grown).setPosition(s.at);
      } else { this.all[i] = null; put.makeScale(0, 0, 0); }
      this.mesh.setMatrixAt(i, put);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    if (!left) this.mesh.count = 0;
  }
}
const put = new Matrix4();
const tint = new Color();
export const sparks = new Sparks();
export const PARTY = ["#ff6fa8", "#ffd23f", "#59b8ff", "#63e2a0", "#a78bff", "#ff9a4d", "#ffffff"];

/* ---- Things to play with ------------------------------------------------------------ */
export type Act = {
  seconds: number;
  /** Moves the rider. `t` runs from 0 to 1. */
  frame(t: number, dt: number, hero: Toy): void;
  /** How far the view pulls back, as a factor. */
  back?: number;
  /** Where the view should look from, for rides that go places. */
  yaw?: number | null;
};
export type Play = {
  name: string;
  /** What a finger can touch, and where the child's character stands to use it. */
  at: Vector3; reach: number; stand: Vector3;
  start(): Act;
  /** Locked in a chest until the child has reached it. */
  chest?: number;
  /** Something to climb into and steer. It is where `at` says, and stays where it is left. */
  drive?: boolean;
};
type Placing = { hit?: Triple; reach?: number; stand?: Triple };

const spotNow = new Vector3();
const turnNow = new Quaternion();
const scaleNow = new Vector3();

/** A land while it is being built: collects painted parts, moving pieces, places to bump into and things to play with. */
export class Site {
  readonly group = new Group();
  readonly random: () => number;
  readonly plays: Play[] = [];
  readonly solids: { x: number; z: number; r: number }[] = [];
  /** Room that trees leave free. */
  readonly clearings: { x: number; z: number; r: number }[] = [];
  /** Where trains go around: how far from the middle, for every direction. Nothing grows there. */
  readonly rails: ((angle: number) => number)[] = [];
  onRails(angle: number, radius: number, body: number) { return this.rails.some((rail) => Math.abs(rail(angle) - radius) < body + 1); }
  /** Whether something of this size would stand inside a thing, or where a child stands to use one. */
  taken(x: number, z: number, body: number) { return this.solids.some((s) => Math.hypot(s.x - x, s.z - z) < s.r + body * 0.5) || this.plays.some(({ stand }) => Math.hypot(stand.x - x, stand.z - z) < body + 1.5); }
  /** The three treasures. Hidden until their chest is open. */
  readonly treasures: Group[] = [];
  /** Where the child's character is, while the child walks around. */
  walker: Vector3 | null = null;
  still = new Kit();
  here = new Matrix4();
  private ticks: ((t: number, dt: number, glee: number, party: number) => void)[] = [];
  private nest: Group = this.group;
  /** Animals whose bodies are still on their way. */
  readonly arriving: Promise<unknown>[] = [];
  private chest: number | undefined;

  constructor(readonly paint: Material, readonly leafy: Material, readonly look: Look, seed: number) { this.random = dice(seed); }

  /** Everything added next stands here: at a stop of the trail, this far from the middle, facing the path. */
  stop(stop: number, radius: number, turn = 0, size = 1) { this.here = facing(stop * STEP, radius, turn, size); this.still.base = this.here; return this.here; }
  world(p: Triple) { return new Vector3(...p).applyMatrix4(this.here); }

  /** A piece that moves on its own. */
  piece(kit: Kit, at: Triple = [0, 0, 0]) {
    const holder = new Object3D();
    holder.applyMatrix4(this.here.clone().multiply(new Matrix4().makeTranslation(...at)));
    const part = kit.mesh(this.paint);
    holder.add(part);
    this.nest.add(holder);
    return part as Object3D;
  }
  /** An animal that belongs here, facing +z like everything else. The land may move it like any other piece. */
  beast(name: string, at: Triple = [0, 0, 0], look: BeastLook = {}) {
    const holder = new Object3D();
    holder.applyMatrix4(this.here.clone().multiply(new Matrix4().makeTranslation(...at)));
    const beast = new Beast(name, look, this.arriving.length * 1.7);
    this.arriving.push(beast.ready);
    holder.add(beast.root);
    this.nest.add(holder);
    this.tick((t) => beast.update(t));
    return beast;
  }
  settle() {
    const part = this.still.mesh(this.paint);
    part.castShadow = part.receiveShadow = this.chest === undefined;
    this.nest.add(part);
    const green = this.still.takeLeaves()?.mesh(this.leafy);
    if (green) { green.castShadow = green.receiveShadow = part.castShadow; this.nest.add(green); }
    this.still = new Kit();
  }
  solid(r: number, at: Triple = [0, 0, 0]) { const { x, z } = this.world(at); this.solids.push({ x, z, r }); }
  tick(run: (t: number, dt: number, glee: number, party: number) => void) { this.ticks.push(run); }
  advance(t: number, dt: number, glee: number, party: number) { for (const run of this.ticks) run(t, dt, glee, party); }

  play(name: string, { hit = [0, 1, 0], reach = 1.6, stand = [0, 0, 2.6] }: Placing, start: () => Act) {
    const feet = this.world(stand);
    const here = this.here;
    feet.y = height(feet.x, feet.z);
    this.plays.push({ name, at: this.world(hit), reach, stand: feet, start: () => { this.here = here; return start(); }, chest: this.chest });
  }

  /** Builds one of the three treasures, behind the walk at its stop, where the view turns to when the chest opens. */
  treasure(index: number, build: () => void) {
    const outer = this.still;
    this.still = new Kit();
    const group = new Group();
    this.nest = group;
    this.chest = index;
    this.stop((index + 1) * 3, 40.5, Math.PI);
    build();
    // A treasure made only of moving pieces has nothing to settle.
    if (!this.still.empty) this.settle();
    group.visible = false;
    this.treasures[index] = group;
    this.group.add(group);
    this.nest = this.group;
    this.chest = undefined;
    this.still = outer;
  }

  /** Builds one of the big places far outside the path, facing the middle. Each is its own mesh, so the ones behind the child cost nothing. */
  place(stop: number, radius: number, build: () => void) {
    const outer = this.still;
    this.still = new Kit();
    this.stop(stop, radius, Math.PI);
    build();
    if (!this.still.empty) this.settle();
    this.still = outer;
  }

  /** Where moving pieces of the treasure being built belong, so they stay hidden with it. */
  treasuring() { return this.nest; }

  /* ---- Ways to play ---- */
  /** Sits on something that moves by itself. `at` is measured from the seat. */
  ride(seat: Object3D, at: Triple, turn = 0, seconds = 6, also?: (t: number, dt: number) => void, pose: Pose = "sit"): Act {
    const twist = new Quaternion().setFromAxisAngle(UP, turn);
    playSound("whoosh", 1.1);
    return { seconds, back: 1.15, frame: (t, dt, hero) => {
      also?.(t, dt);
      seat.updateWorldMatrix(true, false);
      seat.matrixWorld.decompose(spotNow, turnNow, scaleNow);
      hero.carry(spotNow.set(...at).applyMatrix4(seat.matrixWorld), turnNow.multiply(twist), 1, pose);
    } };
  }
  /** Follows a line through these places, given from here. It walks where the way is level or up, and slides down on its bottom. */
  along(points: Triple[], seconds: number, spin = 0, back = 1.1, pose?: Pose): Act {
    const line = new CatmullRomCurve3(points.map((p) => this.world(p)), false, "centripetal");
    const next = new Vector3();
    let slides = false;
    playSound("whoosh", 1.2);
    return { seconds, back, frame: (t, _dt, hero) => {
      const s = t * t * (1.6 - 0.6 * t);
      line.getPointAt(Math.min(1, s), spotNow);
      line.getPointAt(Math.min(1, s + 0.02), next);
      next.sub(spotNow);
      const steep = next.y / Math.max(1e-4, Math.hypot(next.x, next.z));
      if (steep < -0.3) slides = true; else if (steep > -0.06) slides = false;
      const yaw = next.lengthSq() > 1e-8 ? Math.atan2(next.x, next.z) : hero.heading;
      hero.carry(spotNow, turnNow.setFromEuler(new Euler(0, yaw + spin * t * TAU, 0)), 1, pose ?? (spin ? "jump" : slides ? "sit" : "walk"));
    } };
  }
  /** Boings up and down on the spot, higher every time. */
  bounce(at: Triple, times: number, high: number, land?: (n: number) => void): Act {
    const feet = this.world(at);
    let seen = -1;
    const yaw = Math.random() * TAU;
    return { seconds: times * 0.95, back: 1 + high * 0.06, frame: (t, _dt, hero) => {
      const all = t * times;
      const n = Math.min(times - 1, Math.floor(all));
      const part = Math.min(1, all - n);
      if (n !== seen) { seen = n; playSound("boing", 0.85 + n * 0.09); land?.(n); }
      const reach = high * (0.45 + (0.55 * (n + 1)) / times) * (n === times - 1 ? 0.6 : 1);
      spotNow.copy(feet);
      spotNow.y += Math.sin(part * Math.PI) * reach;
      const flip = n > 0 && n < times - 1 ? part * TAU : 0;
      if (flip) spotNow.y += hero.tall / 2 - (hero.tall / 2) * Math.cos(flip);
      turnNow.setFromEuler(new Euler(-flip, yaw + all * 0.8, 0, "YXZ"));
      hero.carry(spotNow, turnNow, part < 0.1 ? 0.8 + part * 2 : 1.06, "jump");
    } };
  }
  /** Touches it: it wobbles, something flies out, and the child's character cheers. */
  poke(object: Object3D | null, from: Triple, colors: string[], also?: (t: number, dt: number) => void, power = 4.5, float = false): Act {
    const at = this.world(from);
    sparks.burst(at, colors, float ? 26 : 34, power, float ? 0.2 : 0.11, float);
    playSound("star", 0.9 + Math.random() * 0.3);
    let cheered = false;
    return { seconds: 1.5, frame: (t, dt, hero) => {
      if (!cheered) { cheered = true; hero.jump(2, Math.random() < 0.4); }
      if (object) { const w = Math.exp(-4 * t) * Math.sin(t * 34) * 0.16; object.scale.set(1 + w, 1 - w, 1 + w); }
      also?.(t, dt);
      if (t >= 1 && object) object.scale.set(1, 1, 1);
    } };
  }
  /** Climbs aboard and flies a full circle over the land. */
  fly(craft: Object3D, seat: Triple, high: number, radius: number, seconds = 15, bank = 0): Act {
    const holder = craft.parent!;
    holder.updateWorldMatrix(true, false);
    const home = new Vector3().setFromMatrixPosition(holder.matrixWorld);
    const away = Math.hypot(home.x, home.z);
    const from = Math.atan2(home.x, home.z);
    const back = holder.matrixWorld.clone().invert();
    playSound("whoosh");
    return { seconds, back: 1.9, frame: (t, _dt, hero) => {
      const up = smooth(0, 0.18, t) * (1 - smooth(0.84, 1, t));
      const round = smooth(0.06, 0.94, t);
      const a = from + round * TAU;
      const r = away + (radius - away) * up;
      spotNow.set(Math.sin(a) * r, home.y + up * high + Math.sin(t * 22) * 0.25 * up, Math.cos(a) * r);
      craft.position.copy(spotNow).applyMatrix4(back);
      craft.rotation.set(0, round * TAU, bank * up, "YXZ");
      craft.updateWorldMatrix(true, false);
      craft.matrixWorld.decompose(scaleNow, turnNow, new Vector3());
      hero.carry(new Vector3(...seat).applyMatrix4(craft.matrixWorld), turnNow);
      if (t >= 1) { craft.position.set(0, 0, 0); craft.rotation.set(0, 0, 0); }
    } };
  }
}
export const smooth = (from: number, to: number, value: number) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t); };
