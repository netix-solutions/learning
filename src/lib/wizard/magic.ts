import { Color, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, OctahedronGeometry, Quaternion, SphereGeometry, Vector3, type Material, type Object3D } from "three";
import { paint, TAU } from "../park/kit";
import { Kit } from "./kit";
import { PARTY } from "../park/site";
import { Toy } from "../park/toy";
import { playSound } from "../sound";
import { shore, WATER, type Stage } from "./ground";
import { starGeometry, turned } from "./parts";
import type { Thing } from "./places";
import { spellOf, type SpellId } from "./spells";

const put = new Matrix4();
const tint = new Color();
const turn = new Quaternion();
const place = new Vector3();
const grow = new Vector3();
const UP = new Vector3(0, 1, 0);
const rise = (t: number, seconds: number, edge = 0.5) => Math.min(1, t / edge) * Math.min(1, Math.max(0, seconds - t) / edge);
const soft = (t: number) => t * t * (3 - 2 * t);

/** Glowing dust: hundreds of tiny lights in one drawing. */
export class Dust {
  readonly mesh: InstancedMesh;
  private all: { at: Vector3; go: Vector3; age: number; life: number; size: number; fall: number }[];
  private next = 0;
  constructor(private count: number) {
    this.mesh = new InstancedMesh(new OctahedronGeometry(1), new MeshBasicMaterial({ toneMapped: false }), count);
    this.mesh.frustumCulled = false;
    this.all = Array.from({ length: count }, () => ({ at: new Vector3(), go: new Vector3(), age: 1, life: 0, size: 0, fall: 0 }));
    for (let i = 0; i < count; i++) { this.mesh.setColorAt(i, tint.set("#ffffff")); this.mesh.setMatrixAt(i, put.makeScale(0, 0, 0)); }
  }
  add(at: Vector3, color: string, size: number, life: number, spread: number, fall = 0, push?: Vector3) {
    const n = this.next++ % this.count;
    const d = this.all[n];
    const [a, up] = [Math.random() * TAU, Math.random() * 2 - 1];
    const flat = Math.sqrt(1 - up * up);
    d.at.copy(at);
    d.go.set(Math.sin(a) * flat, up, Math.cos(a) * flat).multiplyScalar(spread * (0.4 + Math.random() * 0.8));
    if (push) d.go.add(push);
    Object.assign(d, { age: 0, life: life * (0.7 + Math.random() * 0.6), size: size * (0.6 + Math.random() * 0.8), fall });
    this.mesh.setColorAt(n, tint.set(color));
    this.mesh.instanceColor!.needsUpdate = true;
  }
  burst(at: Vector3, colors: string[], count: number, spread: number, size = 0.09, life = 0.9, fall = 3) { for (let i = 0; i < count; i++) this.add(at, colors[i % colors.length], size, life, spread, fall); }
  update(dt: number) {
    let alive = false;
    this.all.forEach((d, i) => {
      if (d.age > d.life) return;
      alive = true;
      d.age += dt;
      d.go.multiplyScalar(Math.exp(-1.6 * dt));
      d.go.y -= d.fall * dt;
      d.at.addScaledVector(d.go, dt);
      const s = d.age > d.life ? 0 : d.size * Math.min(1, d.age * 14) * (1 - (d.age / d.life) ** 2);
      this.mesh.setMatrixAt(i, put.makeScale(s, s * 1.5, s).setPosition(d.at));
    });
    this.mesh.visible = alive;
    if (alive) this.mesh.instanceMatrix.needsUpdate = true;
  }
}

type Effect = { kind: SpellId | "spin" | "wobble"; t: number; seconds: number; at: Vector3; thing: Thing | null; run: (t: number, dt: number) => void; end: () => void };
type Bolt = { mesh: Mesh; t: number; seconds: number; from: Vector3; to: Vector3; thing: Thing | null; spell: SpellId; bend: number };
const FLOWERS = 60;
const BUTTERFLIES = 46;

/** Everything a wand can do to the world. */
export class Magic {
  readonly group = new Group();
  readonly dust: Dust;
  private effects: Effect[] = [];
  private bolts: Bolt[] = [];
  private flowers: InstancedMesh;
  private beds: { at: Vector3; t: number; size: number; yaw: number }[] = [];
  private nextFlower = 0;
  private frogs: { toy: Toy; busy: boolean }[] = [];
  private swarm: InstancedMesh;
  private flutter = 0;
  private starry = new Group();
  private stars: InstancedMesh;
  private wings: Mesh[] = [];
  private soar = 0;
  private rockets: { at: Vector3; wait: number; color: number }[] = [];
  private tones: Material[];
  private film = new MeshStandardMaterial({ color: "#bfeaff", transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0.2, depthWrite: false });
  private ice = new MeshStandardMaterial({ color: "#a8e8ff", transparent: true, opacity: 0.62, roughness: 0.12, metalness: 0.05, depthWrite: false, flatShading: true });
  private ball = new SphereGeometry(1, 24, 18);
  private block = new IcosahedronGeometry(1, 1);
  /** Called when a spell reaches something. */
  onHit: (thing: Thing, spell: SpellId) => void = () => {};

  constructor(private stage: Stage, private paints: Material, small: boolean) {
    this.dust = new Dust(small ? 260 : 420);
    this.tones = ["#ff7fae", "#7fc4ff", "#9df07f", "#ffd75a", "#c79bff", "#ff9a5a"].map((color) => paint({ color }));
    const flower = new Kit();
    flower.rod(0.07, 0.05, 1.15, { color: "#4f8f3a", at: [0, 0.57, 0], sway: 0.02 }, 7);
    for (const s of [-1, 1]) flower.ball({ color: "#5fa845", at: [s * 0.22, 0.4, 0], size: [0.24, 0.05, 0.11], turn: [0, 0, s * 0.5] }, 8);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; flower.ball({ color: "#dcdce2", top: "#ffffff", tint: true, at: [Math.sin(a) * 0.3, 1.2, Math.cos(a) * 0.3], size: [0.2, 0.09, 0.26], turn: [-0.35, a, 0], sway: 0.03 }, 9); }
    flower.ball({ color: "#ffc93a", at: [0, 1.24, 0], size: [0.17, 0.12, 0.17], sway: 0.03 }, 10);
    this.flowers = flower.many(paints, FLOWERS);
    for (let i = 0; i < FLOWERS; i++) { this.beds.push({ at: new Vector3(), t: 99, size: 0, yaw: 0 }); this.flowers.setMatrixAt(i, put.makeScale(0, 0, 0)); this.flowers.setColorAt(i, tint.set(PARTY[i % 6])); }
    const fly = new Kit();
    for (const s of [-1, 1]) fly.ball({ color: "#ffffff", tint: true, flap: true, at: [s * 0.16, 0, -0.05], size: [0.15, 0.012, 0.13] }, 8).ball({ color: "#ffffff", tint: true, flap: true, at: [s * 0.12, 0, 0.12], size: [0.1, 0.012, 0.09] }, 8);
    fly.ball({ color: "#3a2a4a", at: [0, 0, 0], size: [0.022, 0.022, 0.13] }, 7);
    this.swarm = fly.many(paints, BUTTERFLIES);
    this.swarm.visible = this.flowers.visible = false;
    for (let i = 0; i < BUTTERFLIES; i++) this.swarm.setColorAt(i, tint.set(["#ff8fd0", "#ffd23f", "#7fd0ff", "#c79bff", "#ff9a5a"][i % 5]));
    // A dragon made of nothing but light.
    this.stars = new InstancedMesh(new OctahedronGeometry(1), new MeshBasicMaterial({ toneMapped: false }), 46);
    this.stars.frustumCulled = false;
    for (let i = 0; i < 46; i++) this.stars.setColorAt(i, tint.set("#37e0e6").lerp(new Color("#ffffff"), i % 3 ? 0.15 : 0.75));
    for (const s of [-1, 1]) {
      const kit = new Kit();
      for (let i = 0; i < 5; i++) kit.bar([0, 0, 0], [s * (3.4 - i * 0.35), 0.5 - i * 0.12, 0.9 - i * 0.85], 0.07, { color: "#8ff6ff", of: "plain" });
      for (let i = 0; i < 13; i++) kit.add(starGeometry(0.16 + (i % 3) * 0.06, 0.05).rotateX(-Math.PI / 2), { color: "#e6ffff", of: "plain", at: [s * (0.6 + (i % 5) * 0.65), 0.1, 0.6 - (i % 4) * 0.65] });
      const wing = kit.mesh(new MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
      this.wings.push(wing);
      this.starry.add(wing);
    }
    const head = new Kit();
    head.ball({ color: "#b8fbff", of: "plain", at: [0, 0, 0], size: [0.6, 0.5, 0.7] }, 14).ball({ color: "#e6ffff", of: "plain", at: [0, -0.1, 0.65], size: [0.42, 0.3, 0.5] }, 12);
    for (const s of [-1, 1]) head.cone(0.12, 0.8, { color: "#fff6c0", of: "plain", at: [s * 0.3, 0.6, -0.3], turn: [-0.6, 0, s * -0.3] }, 8).ball({ color: "#1f4f8a", of: "plain", at: [s * 0.36, 0.16, 0.42], size: 0.11 }, 8);
    const face = head.mesh(new MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
    face.name = "head";
    this.starry.add(face);
    this.starry.visible = this.stars.visible = false;
    this.group.add(this.dust.mesh, this.flowers, this.swarm, this.starry, this.stars);
    this.flowers.frustumCulled = this.swarm.frustumCulled = false;
  }
  /** Frogs wait here until somebody is turned into one. */
  async ready(floor: (x: number, z: number) => number) {
    await Promise.all(Array.from({ length: 5 }, async (_, i) => {
      const toy = new Toy(i);
      toy.ground = floor;
      toy.homeward = false;
      await toy.become("frog");
      toy.size = 0.72;
      toy.root.visible = false;
      this.group.add(toy.root);
      this.frogs.push({ toy, busy: false });
    }));
  }
  touched(thing: Thing) { return this.effects.some((e) => e.thing === thing && e.kind !== "wobble"); }

  /** Sends a light from the wand to a thing or a place. */
  shoot(from: Vector3, to: Vector3, thing: Thing | null, spell: SpellId) {
    const { color } = spellOf(spell);
    const mesh = new Mesh(this.ball, new MeshBasicMaterial({ color, toneMapped: false }));
    mesh.scale.setScalar(0.17);
    this.group.add(mesh);
    this.bolts.push({ mesh, t: 0, seconds: Math.max(0.16, from.distanceTo(to) / 27), from: from.clone(), to: to.clone(), thing, spell, bend: (Math.random() - 0.5) * 1.6 });
  }

  private start(kind: Effect["kind"], thing: Thing | null, at: Vector3, seconds: number, run: Effect["run"], end: Effect["end"] = () => {}) {
    if (thing) { const old = this.effects.find((e) => e.thing === thing); if (old) this.finish(old); }
    this.effects.push({ kind, thing, at: at.clone(), t: 0, seconds, run, end });
  }
  private finish(effect: Effect) {
    effect.end();
    if (effect.thing) pose(effect.thing);
    this.effects = this.effects.filter((e) => e !== effect);
  }

  /** What happens where a spell lands. */
  land(spell: SpellId, thing: Thing | null, at: Vector3) {
    const { color, light } = spellOf(spell);
    const { dust } = this;
    const mid = thing ? base(thing).clone().setY(base(thing).y + thing.tall / 2) : at.clone().setY(at.y + 0.6);
    if (thing?.kind === "bubble") { thing.hit?.(); return; }
    dust.burst(mid, [color, light, "#ffffff"], 26, 4.2, 0.1);
    if (thing) this.onHit(thing, spell);
    const size = thing ? Math.max(thing.r, thing.tall / 2) * 1.12 : 0.8;
    if (spell === "spark") {
      thing?.hit?.();
      playSound("pop", 1.2);
      if (thing?.kind === "target") this.start("spin", thing, at, 1.6, (t) => pose(thing, 0, soft(t / 1.6) * TAU * 3));
      else if (thing) this.start("wobble", thing, at, 0.9, (t) => pose(thing, Math.abs(Math.sin(t * 7)) * 0.35 * (1 - t / 0.9), 0, Math.sin(t * 22) * 0.22 * (1 - t / 0.9)));
      return;
    }
    if (spell === "bubbles") {
      playSound("bubbles");
      const bubble = new Mesh(this.ball, this.film);
      this.group.add(bubble);
      const from = mid.clone();
      this.start(spell, thing, at, 5.5, (t) => {
        const up = soft(Math.min(1, t / 5)) * 3.2 + Math.sin(t * 2.2) * 0.15;
        const s = size * Math.min(1, t * 3.5) * (1 + 0.04 * Math.sin(t * 7));
        bubble.position.set(from.x, from.y + up, from.z);
        bubble.scale.set(s, s * (1 + 0.03 * Math.sin(t * 9)), s);
        if (thing) pose(thing, up, t * 0.6, Math.sin(t * 1.5) * 0.25);
        if (Math.random() < 0.25) dust.add(bubble.position, light, 0.08, 1, 1.2, -1);
      }, () => { this.group.remove(bubble); dust.burst(bubble.position, [light, "#ffffff", color], 22, 5, 0.08); playSound("pop"); });
      return;
    }
    if (spell === "paint") {
      playSound("splash", 1.3);
      if (thing) recolor(thing.root, this.tones, Math.floor(Math.random() * this.tones.length));
      dust.burst(mid, PARTY, 34, 5, 0.14, 1, 9);
      if (thing) this.start("wobble", thing, at, 0.6, (t) => pose(thing, 0, 0, 0, 1 + Math.sin((t / 0.6) * Math.PI) * 0.18));
      return;
    }
    if (spell === "float") {
      playSound("whoosh", 1.3);
      if (thing) this.start(spell, thing, at, 6.5, (t) => {
        const h = soft(rise(t, 6.5, 1.1));
        pose(thing, h * (2.4 + Math.sin(t * 1.9) * 0.3), h * t * 0.9, h * Math.sin(t * 1.3) * 0.3);
        if (Math.random() < 0.3) dust.add(base(thing), color, 0.08, 1.1, 0.9, -2);
      });
      else for (let i = 0; i < 30; i++) dust.add(at, i % 2 ? color : light, 0.13, 2.2, 1.6, -2.2);
      return;
    }
    if (spell === "bloom") {
      playSound("star");
      const count = thing ? 9 : 7;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * TAU + Math.random() * 0.4;
        const r = thing ? thing.r + 0.6 + Math.random() * 0.5 : 0.35 + Math.random() * 1.5;
        const n = this.nextFlower++ % FLOWERS;
        const [x, z] = [(thing ? base(thing) : at).x + Math.sin(a) * r, (thing ? base(thing) : at).z + Math.cos(a) * r];
        if (shore(x, z) < 0) continue;
        Object.assign(this.beds[n], { t: -i * 0.07, size: 0.75 + Math.random() * 0.75, yaw: a });
        this.beds[n].at.set(x, this.stage.floor(x, z, at.y + 0.5), z);
      }
      return;
    }
    if (spell === "frost") {
      playSound("frost");
      const block = new Mesh(this.block, this.ice);
      this.group.add(block);
      const s = thing ? size * 1.05 : 0.6;
      block.position.copy(mid);
      if (!thing) block.position.y = at.y + 0.3;
      block.rotation.y = Math.random() * 3;
      this.start(spell, thing, at, 5, (t) => {
        const big = Math.min(1, t * 5) * (t > 4.7 ? (5 - t) / 0.3 : 1);
        block.scale.set(s * big * 0.95, s * big * 1.12, s * big * 0.95);
        if (thing) pose(thing, 0, 0, t > 4 ? Math.sin(t * 50) * 0.05 : 0);
        if (Math.random() < 0.15) dust.add(block.position, "#ffffff", 0.06, 1, 1.4, 1);
      }, () => { this.group.remove(block); dust.burst(block.position, ["#e8fbff", "#a8e8ff"], 26, 5, 0.12, 0.8, 9); playSound("pop", 1.4); });
      return;
    }
    if (spell === "frog") {
      playSound("frog", 0.9 + Math.random() * 0.3);
      const frog = this.frogs.find((f) => !f.busy);
      if (!frog) return;
      const home = (thing ? base(thing) : at).clone();
      if (shore(home.x, home.z) < 0) return;
      frog.busy = true;
      frog.toy.root.visible = true;
      frog.toy.letGo(home.x, home.z, Math.random() * TAU);
      frog.toy.jump(1, true);
      if (thing) thing.root.visible = false;
      let wait = 0.9;
      this.start(spell, thing, at, 8, (t, dt) => {
        wait -= dt;
        if (wait < 0) {
          wait = 0.7 + Math.random() * 0.9;
          const a = Math.random() * TAU;
          const to = { x: home.x + Math.sin(a) * 1.7, z: home.z + Math.cos(a) * 1.7 };
          this.stage.keep(to, 0.4, home.y + 0.2);
          frog.toy.goTo(to.x, to.z);
          frog.toy.jump(1);
          if (Math.random() < 0.3) playSound("frog", 0.95 + Math.random() * 0.4);
        }
        frog.toy.update(dt, t, home, false, 4);
      }, () => { frog.busy = false; frog.toy.root.visible = false; if (thing) thing.root.visible = true; dust.burst(frog.toy.at.clone().setY(frog.toy.at.y + 0.6), [color, light], 24, 4); playSound("poof"); });
    }
  }

  /* ---- Spells that happen all around ---- */
  butterflies() { this.flutter = 13; this.swarm.visible = true; playSound("star", 0.9); }
  dragon() { this.soar = 9.5; this.starry.visible = this.stars.visible = true; playSound("roar", 1.4); }
  get flying() { return this.soar > 0; }
  fireworks(at: Vector3) { for (let i = 0; i < 7; i++) this.rockets.push({ at: new Vector3(at.x + (Math.random() - 0.5) * 22, at.y + 11 + Math.random() * 9, at.z - 6 + (Math.random() - 0.5) * 20), wait: 0.35 + i * 0.42, color: i }); }

  update(dt: number, time: number, hero: Vector3) {
    const { dust } = this;
    for (const bolt of [...this.bolts]) {
      bolt.t += dt / bolt.seconds;
      const to = bolt.thing ? place.copy(base(bolt.thing)).setY(base(bolt.thing).y + bolt.thing.tall * 0.55) : bolt.to;
      const t = Math.min(1, bolt.t);
      const { mesh } = bolt;
      mesh.position.copy(bolt.from).lerp(to, t);
      mesh.position.y += Math.sin(t * Math.PI) * 0.6;
      const long = Math.hypot(to.x - bolt.from.x, to.z - bolt.from.z) || 1;
      mesh.position.x += (Math.sin(t * Math.PI) * bolt.bend * (to.z - bolt.from.z)) / long;
      mesh.position.z -= (Math.sin(t * Math.PI) * bolt.bend * (to.x - bolt.from.x)) / long;
      const { color, light } = spellOf(bolt.spell);
      for (let i = 0; i < 3; i++) dust.add(mesh.position, i % 2 ? color : light, 0.08, 0.55, 0.9, 0.8);
      if (bolt.t < 1) continue;
      this.group.remove(mesh);
      (mesh.material as Material).dispose();
      this.bolts = this.bolts.filter((b) => b !== bolt);
      this.land(bolt.spell, bolt.thing, bolt.to);
    }
    for (const effect of [...this.effects]) {
      effect.t += dt;
      if (effect.t >= effect.seconds) this.finish(effect); else effect.run(effect.t, dt);
    }
    let changed = false;
    this.beds.forEach((bed, i) => {
      if (bed.t > 9) return;
      bed.t += dt;
      changed = true;
      const t = Math.max(0, bed.t);
      const s = t > 9 ? 0 : bed.size * Math.min(1, t * 2.4) * (1 + 0.35 * Math.sin(Math.min(1, t * 1.6) * Math.PI)) * Math.min(1, (9 - t) * 2);
      this.flowers.setMatrixAt(i, put.compose(bed.at, turn.setFromAxisAngle(UP, bed.yaw), grow.setScalar(Math.max(0, s))));
    });
    this.flowers.visible = changed;
    if (changed) this.flowers.instanceMatrix.needsUpdate = true;
    for (const rocket of [...this.rockets]) {
      const before = rocket.wait;
      rocket.wait -= dt;
      if (before > 0.5 || rocket.wait > 0) { const t = 1 - rocket.wait / 0.7; if (t > 0) dust.add(place.copy(rocket.at).setY(rocket.at.y - (1 - t) * 12), "#fff2c0", 0.12, 0.5, 0.4, 2); }
      if (rocket.wait > 0) continue;
      const c = PARTY[rocket.color % 6];
      dust.burst(rocket.at, [c, c, "#ffffff"], 46, 15, 0.24, 1.7, 2.4);
      playSound("firework", 0.85 + Math.random() * 0.4);
      this.rockets = this.rockets.filter((r) => r !== rocket);
    }
    if (this.flutter > 0) {
      this.flutter -= dt;
      const s = rise(13 - this.flutter, 13, 1.2);
      for (let i = 0; i < BUTTERFLIES; i++) {
        const a = i * 2.4 + time * (0.5 + (i % 5) * 0.12) * (i % 2 ? 1 : -1);
        const r = 1.3 + (i % 7) * 0.42 + Math.sin(time * 1.3 + i) * 0.4;
        place.set(hero.x + Math.sin(a) * r, hero.y + 0.7 + (i % 6) * 0.42 + Math.sin(time * 2.1 + i * 1.7) * 0.35, hero.z + Math.cos(a) * r);
        this.swarm.setMatrixAt(i, put.compose(place, turn.setFromAxisAngle(UP, a + (i % 2 ? Math.PI / 2 : -Math.PI / 2)), grow.setScalar(s * (0.9 + (i % 3) * 0.3))));
      }
      this.swarm.instanceMatrix.needsUpdate = true;
      if (this.flutter <= 0) this.swarm.visible = false;
    }
    if (this.soar > 0) {
      this.soar -= dt;
      const t = 9.5 - this.soar;
      const s = rise(t, 9.5, 1);
      const spot = (k: number, to: Vector3) => {
        const a = -t * 1.35 + k * 0.105;
        const r = 7.5 + Math.sin(k * 0.3 + t) * 0.8;
        return to.set(hero.x + Math.sin(a) * r, Math.max(hero.y, WATER) + 5.4 + Math.sin(t * 1.7 - k * 0.32) * 1.2, hero.z + Math.cos(a) * r);
      };
      const head = this.starry;
      spot(0, head.position);
      spot(1, place);
      head.lookAt(grow.copy(head.position).multiplyScalar(2).sub(place));
      head.scale.setScalar(s * 1.15);
      this.wings.forEach((wing, i) => { wing.position.set(0, 0, -2.2); wing.rotation.z = (i ? 1 : -1) * Math.sin(time * 6) * 0.6; });
      for (let i = 0; i < 46; i++) { spot((i + 1) * 0.55, place); const w = s * (i < 26 ? 0.55 - Math.abs(i - 8) * 0.016 : 0.26 - (i - 26) * 0.01); this.stars.setMatrixAt(i, put.compose(place, turn.setFromAxisAngle(UP, i + time), grow.setScalar(Math.max(0.05, w)))); }
      this.stars.instanceMatrix.needsUpdate = true;
      if (Math.random() < 0.8) dust.add(head.position, Math.random() < 0.5 ? "#8ff6ff" : "#ffffff", 0.13, 1.6, 2, 2.4);
      if (this.soar <= 0) { this.starry.visible = this.stars.visible = false; dust.burst(head.position, ["#8ff6ff", "#ffffff", "#ffe07a"], 80, 9, 0.18, 1.5); }
    }
    dust.update(dt);
  }
  /** Lets go of everybody at once. */
  calm() { for (const effect of [...this.effects]) this.finish(effect); }
  dispose() { [...this.tones, this.film, this.ice].forEach((m) => m.dispose()); this.ball.dispose(); this.block.dispose(); this.frogs.forEach(({ toy }) => toy.dispose()); }
}

/* ---- Holding and moving things ---- */
const homes = new WeakMap<Thing, { at: Vector3; yaw: number } | null>();
/** Where a thing stood before magic moved it. */
export function base(thing: Thing) { return homes.get(thing)?.at ?? thing.root.position; }
/** Moves a thing from its place. Without numbers it goes back there. */
function pose(thing: Thing, lift?: number, spin = 0, tilt = 0, size = 1) {
  const { root } = thing;
  let home = homes.get(thing);
  if (lift === undefined) {
    if (thing.pose) thing.pose();
    else if (home) { root.position.copy(home.at); root.rotation.set(0, home.yaw, 0); root.scale.setScalar(1); }
    homes.set(thing, null);
    return;
  }
  if (!home) { home = { at: root.position.clone(), yaw: root.rotation.y }; homes.set(thing, home); }
  if (thing.pose) { thing.pose(lift, spin, tilt, size); return; }
  root.position.set(home.at.x, home.at.y + lift, home.at.z);
  root.rotation.set(0, home.yaw + spin, tilt);
  root.scale.setScalar(size);
}
/** Gives a thing another color. A wooden character has its own paint, the rest shares one. */
function recolor(root: Object3D, tones: Material[], n: number) {
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    const material = mesh.material as MeshStandardMaterial;
    if (material.vertexColors && !(material as unknown as MeshBasicMaterial).isMeshBasicMaterial) mesh.material = tones[n];
    else if (material.map) material.color.copy((tones[n] as MeshStandardMaterial).color).lerp(tint.set("#ffffff"), 0.25);
  });
}
export { turned };
