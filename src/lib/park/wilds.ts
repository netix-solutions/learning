import { BufferGeometry, Color, Group, InstancedMesh, Matrix4, type Material, Quaternion, type Ray, Vector3 } from "three";
import { playSound } from "@/lib/sound";
import { HIDDEN, type Wild } from "./beyond/parts";
import { dice, Kit, TAU } from "./kit";
import { height } from "./land";
import { PARTY, smooth, sparks, type Play, type Site } from "./site";
import { herd } from "./toy";
import { shades } from "./vapor";

/** Where a child can walk: from the edge of the pond to the foot of the hills. */
export const POND = 12;
export const EDGE = 58;

/** Keeps anything that moves out of the pond, off the far hills and out of solid things. */
export function keepOut(p: Vector3, body: number, solids: Site["solids"]) {
  for (const { x, z, r } of solids) {
    const dx = p.x - x;
    const dz = p.z - z;
    const keep = r + body;
    if (Math.abs(dx) > keep || Math.abs(dz) > keep) continue;
    const d = Math.hypot(dx, dz) || 0.001;
    if (d < keep) { p.x = x + (dx / d) * keep; p.z = z + (dz / d) * keep; }
  }
  const r = Math.hypot(p.x, p.z) || 0.001;
  if (r < POND) { p.x *= POND / r; p.z *= POND / r; } else if (r > EDGE) { p.x *= EDGE / r; p.z *= EDGE / r; }
  p.y = height(p.x, p.z);
  return p;
}

const SHY = 9;
const FRIENDS = 4;
const GRAVITY = 14;
type Critter = { at: Vector3; yaw: number; goal: Vector3; wait: number; hop: number; joy: number; scared: number; size: number };
type Ball = { at: Vector3; go: Vector3; turn: Quaternion; home: Vector3; size: number; wet: number };
type Hidden = { at: Vector3; gone: number; found: boolean };

const put = new Matrix4();
const spin = new Quaternion();
const size = new Vector3();
const axis = new Vector3();
const UP = new Vector3(0, 1, 0);
const upright = (yaw: number) => spin.setFromAxisAngle(UP, yaw);

/** Everything in a land that answers to the child being near. It is only there while a child walks around, never behind a question. */
export class Wilds {
  readonly group = new Group();
  readonly rover: { at: Vector3; yaw: number; play: Play; root: Group; speed: number };
  /** The child found one of the hidden things. */
  onFound: (index: number, count: number) => void = () => {};
  readonly name: string;
  private critters: Critter[] = [];
  private balls: Ball[] = [];
  private hidden: Hidden[] = [];
  private animals: InstancedMesh;
  private rolling: InstancedMesh;
  private gifts: InstancedMesh;
  private shadows: InstancedMesh;
  private wheels: InstancedMesh | null = null;
  private rolled = 0;
  private quiet = 0;
  private driven = false;
  busy = false;

  constructor(private wild: Wild, private site: Site, paint: Material, seed: number) {
    const random = dice(seed);
    const mesh = (build: (kit: Kit) => void, count: number) => { const kit = new Kit(); build(kit); const made = kit.many(paint, count); this.group.add(made); return made; };
    this.name = wild.find.name;
    const somewhere = (near: number, far: number, body: number) => {
      const a = random() * TAU;
      const r = near + random() * (far - near);
      return keepOut(new Vector3(Math.sin(a) * r, 0, Math.cos(a) * r), body, site.solids);
    };
    for (let i = 0; i < wild.critter.count; i++) {
      const at = i < 3 ? keepOut(new Vector3(Math.sin(0.3 + i * 0.12) * 31, 0, Math.cos(0.3 + i * 0.12) * 31), 0.5, site.solids) : somewhere(28, 55, 0.5);
      this.critters.push({ at, yaw: random() * TAU, goal: at.clone(), wait: random() * 4, hop: random(), joy: 0, scared: 0, size: (wild.critter.size ?? 1) * (0.85 + random() * 0.3) });
    }
    for (let i = 0; i < wild.ball.count; i++) {
      const at = i < 2 ? keepOut(new Vector3(Math.sin(-0.3 - i * 0.08) * (30 + i * 2), 0, Math.cos(-0.3 - i * 0.08) * (30 + i * 2)), 0.8, site.solids) : somewhere(28, 46, 0.8);
      this.balls.push({ at, go: new Vector3(), turn: new Quaternion(), home: at.clone(), size: wild.ball.size, wet: 0 });
    }
    // One in every direction, near and far in turn, so a child who finds them all has seen the whole land.
    [31, 55, 45, 16.5, 56, 35, 46, 30].forEach((r, i) => {
      const a = ((i + 0.5) / HIDDEN) * TAU + (random() - 0.5) * 0.4;
      this.hidden.push({ at: keepOut(new Vector3(Math.sin(a) * r, 0, Math.cos(a) * r), 0.9, site.solids), gone: 0, found: false });
    });
    this.animals = new InstancedMesh(new BufferGeometry(), paint, wild.critter.count);
    this.animals.frustumCulled = false;
    this.group.add(this.animals);
    const { colors } = wild.critter;
    if (colors) this.critters.forEach((_, i) => this.animals.setColorAt(i, new Color(colors[i % colors.length])));
    site.arriving.push(herd(wild.critter.figure, this.animals).catch(() => {}));
    this.rolling = mesh(wild.ball.build, wild.ball.count);
    this.gifts = mesh(wild.find.build, HIDDEN);
    this.shadows = shades(wild.critter.count + wild.ball.count + 1, true);
    this.group.add(this.shadows);

    const root = new Group();
    const body = new Kit();
    wild.rover.build(body);
    root.add(body.mesh(paint));
    if (wild.rover.wheel) { const wheel = new Kit(); wild.rover.wheel.build(wheel); this.wheels = wheel.many(paint, wild.rover.wheel.at.length); root.add(this.wheels); }
    this.group.add(root);
    const at = new Vector3();
    this.rover = { at, yaw: 0, root, speed: 0, play: { name: wild.rover.name, at: new Vector3(), reach: 1.7, stand: new Vector3(), drive: true, start: () => ({ seconds: 0, frame: () => {} }) } };
    this.group.visible = false;
  }

  /** Which hidden things were found on an earlier visit. */
  remember(found: number[]) { this.hidden.forEach((h, i) => { h.found = found.includes(i); h.gone = h.found ? 1 : 0; }); }
  get found() { return this.hidden.flatMap((h, i) => (h.found ? [i] : [])); }

  /** Leaves the vehicle here. */
  park(x: number, z: number, yaw: number) {
    const { rover, site } = this;
    keepOut(rover.at.set(x, 0, z), 1.3, site.solids);
    rover.yaw = yaw;
    rover.speed = 0;
    this.stand();
  }
  private stand() {
    const { at, yaw, play } = this.rover;
    play.at.set(at.x, at.y + 0.9, at.z);
    play.stand.set(at.x + Math.cos(yaw) * 1.5, at.y, at.z - Math.sin(yaw) * 1.5);
  }
  /** Drives a little way. Returns how far it really got. */
  drive(dx: number, dz: number, dt: number) {
    const { rover, site } = this;
    const from = rover.at.clone();
    keepOut(rover.at.set(from.x + dx, 0, from.z + dz), 1.1, site.solids);
    const moved = Math.hypot(rover.at.x - from.x, rover.at.z - from.z);
    if (dx || dz) rover.yaw += Math.atan2(Math.sin(Math.atan2(dx, dz) - rover.yaw), Math.cos(Math.atan2(dx, dz) - rover.yaw)) * (1 - Math.exp(-7 * dt));
    rover.speed = moved / dt;
    this.driven = true;
    this.rolled += moved;
    this.stand();
    if (moved > dt * 5 && (this.quiet -= dt) < 0) {
      this.quiet = 0.11;
      sparks.burst(rover.at.clone().add(new Vector3(-Math.sin(rover.yaw), 0.15, -Math.cos(rover.yaw))), this.wild.rover.dust, 2, 1.6, 0.12, true);
    }
    return moved;
  }
  seat(at: Vector3, turn: Quaternion) {
    this.rover.root.updateMatrixWorld(true);
    at.set(...this.wild.rover.seat).applyMatrix4(this.rover.root.matrixWorld);
    turn.copy(this.rover.root.quaternion);
  }

  /** An animal under the finger does a somersault. */
  touch(ray: Ray, before: number) {
    let best: Critter | null = null;
    for (const c of this.critters) {
      const middle = axis.copy(c.at).setY(c.at.y + 0.45);
      const along = middle.clone().sub(ray.origin).dot(ray.direction);
      if (along > 1 && along < before && ray.distanceToPoint(middle) < 0.75) { before = along; best = c; }
    }
    if (!best) return false;
    best.joy = 2;
    best.scared = 0;
    playSound("hop", 1.5);
    playSound("star", 1.4);
    sparks.burst(best.at.clone().setY(best.at.y + 1), this.wild.critter.joy, 16, 3.4, 0.1);
    return true;
  }

  advance(dt: number, time: number, hero: Vector3, pace: number, solids: Site["solids"]) {
    this.busy = false;
    this.wander(dt, time, hero, pace, solids);
    this.roll(dt, hero, pace, solids);
    this.seek(dt, time, hero);
    // The vehicle leans with the ground it stands on.
    const { at, yaw, root, speed } = this.rover;
    const ahead = height(at.x + Math.sin(yaw) * 0.9, at.z + Math.cos(yaw) * 0.9) - height(at.x - Math.sin(yaw) * 0.9, at.z - Math.cos(yaw) * 0.9);
    const floats = !this.wheels;
    root.position.set(at.x, at.y + (floats ? 0.28 + Math.sin(time * 2.2) * 0.07 : Math.abs(Math.sin(this.rolled * 1.7)) * 0.03 * Math.min(1, speed / 6)), at.z);
    root.rotation.set(-Math.atan2(ahead, 1.8), yaw, 0, "YXZ");
    if (!this.driven) this.rover.speed *= Math.exp(-4 * dt);
    this.driven = false;
    const { wheel } = this.wild.rover;
    if (wheel && this.wheels) {
      wheel.at.forEach(([x, z], i) => this.wheels!.setMatrixAt(i, put.makeRotationX(this.rolled / wheel.radius).setPosition(x, wheel.radius, z)));
      this.wheels.instanceMatrix.needsUpdate = true;
    }
    this.shadows.setMatrixAt(this.critters.length + this.balls.length, put.compose(axis.set(at.x, at.y + 0.05, at.z), upright(yaw), size.set(2, 1, 2.8)));
    this.shadows.instanceMatrix.needsUpdate = true;
  }

  private wander(dt: number, time: number, hero: Vector3, pace: number, solids: Site["solids"]) {
    let company = 0;
    this.critters.forEach((c, i) => {
      const away = Math.hypot(hero.x - c.at.x, hero.z - c.at.z);
      c.joy = Math.max(0, c.joy - dt);
      c.scared = Math.max(0, c.scared - dt);
      c.wait -= dt;
      let speed = 1.5;
      if (away < 2.6 && pace > 9 && !c.scared) {
        // Something fast is coming: one big leap to the side.
        c.scared = 1.1;
        c.goal.set(c.at.x + ((c.at.x - hero.x) / (away || 1)) * 5, 0, c.at.z + ((c.at.z - hero.z) / (away || 1)) * 5);
        playSound("boing", 1.5);
      } else if (!c.scared && away < SHY && pace < 9 && company < FRIENDS) {
        // Curious ones come closer, and gather around whoever stands still.
        const a = company++ * 1.45 + 0.6;
        c.goal.set(hero.x + Math.sin(a) * 2.1, 0, hero.z + Math.cos(a) * 2.1);
        speed = 4.2;
      } else if (c.wait < 0) {
        c.wait = 3 + ((i * 1.7 + time) % 5);
        const a = (i * 2.4 + time * 1.3) % TAU;
        c.goal.set(c.at.x + Math.sin(a) * 5, 0, c.at.z + Math.cos(a) * 5);
        if (Math.hypot(c.goal.x, c.goal.z) < 28) c.goal.multiplyScalar(1.4);
      }
      if (c.scared) speed = 7.5;
      const dx = c.goal.x - c.at.x;
      const dz = c.goal.z - c.at.z;
      const left = Math.hypot(dx, dz);
      const moving = left > 0.5 && !(c.joy > 0);
      if (moving) {
        const step = Math.min(left, speed * dt);
        c.at.x += (dx / left) * step;
        c.at.z += (dz / left) * step;
        keepOut(c.at, 0.35, solids);
        c.hop += dt * (1.6 + speed * 0.35);
      } else if (away < SHY && !c.joy) c.hop += dt * 1.6; else c.hop = 0;
      const face = moving ? Math.atan2(dx, dz) : away < SHY ? Math.atan2(hero.x - c.at.x, hero.z - c.at.z) : c.yaw;
      c.yaw += Math.atan2(Math.sin(face - c.yaw), Math.cos(face - c.yaw)) * (1 - Math.exp(-8 * dt));
      const part = c.hop % 1;
      let lift = Math.sin(part * Math.PI) * (c.scared ? 1 : moving ? 0.28 : 0.16);
      let over = 0;
      if (c.joy > 0) { const t = 1 - (c.joy % 1); lift = Math.sin(t * Math.PI) * 1.2; over = c.joy > 1 ? t * TAU : 0; }
      const tall = 1 + 0.12 * Math.sin(part * TAU);
      const s = c.size;
      put.compose(axis.set(c.at.x, c.at.y + lift + (over ? 0.4 * s : 0), c.at.z), upright(c.yaw).multiply(turned.setFromAxisAngle(SIDE, -over)), size.set(s / Math.sqrt(tall), s * tall, s / Math.sqrt(tall)));
      if (over) put.multiply(down);
      this.animals.setMatrixAt(i, put);
      const near = s * (1 - Math.min(0.5, lift * 0.4));
      this.shadows.setMatrixAt(i, put.makeScale(near, 1, near).setPosition(c.at.x, c.at.y + 0.05, c.at.z));
      if ((moving && away < SHY) || c.joy) this.busy = true;
    });
    this.animals.instanceMatrix.needsUpdate = true;
  }

  private roll(dt: number, hero: Vector3, pace: number, solids: Site["solids"]) {
    const { ball } = this.wild;
    const pull = ball.floaty ? 4 : GRAVITY;
    this.balls.forEach((b, i) => {
      const r = b.size / 2;
      const dx = b.at.x - hero.x;
      const dz = b.at.z - hero.z;
      const away = Math.hypot(dx, dz) || 0.001;
      if (away < r + 0.55 && hero.y < b.at.y + r + 0.6 && !b.wet) {
        const push = Math.max(4.5, pace * 1.35);
        if (b.go.length() < push * 0.6) { playSound("boing", 0.8 + Math.random() * 0.25); b.go.y = ball.floaty ? 4.2 : 2.4; }
        b.go.x = (dx / away) * push;
        b.go.z = (dz / away) * push;
      }
      if (b.wet) {
        // Bobs in the pond for a moment, then a new one is waiting on land.
        b.wet += dt;
        b.at.y = -0.42 + Math.sin(b.wet * 5) * 0.08;
        if (b.wet > 4) { b.wet = 0; b.at.copy(b.home); b.go.set(0, 0, 0); b.size = ball.size; }
      } else if (b.go.lengthSq() > 0.02 || b.go.y) {
        this.busy = true;
        const from = axis.copy(b.at).clone();
        b.at.addScaledVector(b.go, dt);
        const free = b.at.clone();
        const away = Math.hypot(b.at.x, b.at.z);
        if (away < 10.4) { b.wet = 0.01; b.go.set(0, 0, 0); playSound("splash"); sparks.burst(b.at.clone().setY(0), ["#dff6ff", "#9fe0ff", "#ffffff"], 26, 5, 0.12); }
        else {
          const high = b.at.y;
          if (away > POND + r) keepOut(b.at, r, solids);
          const bump = Math.hypot(b.at.x - free.x, b.at.z - free.z);
          if (bump > 0.001) { const [nx, nz] = [(b.at.x - free.x) / bump, (b.at.z - free.z) / bump]; const into = b.go.x * nx + b.go.z * nz; if (into < 0) { b.go.x -= 1.7 * into * nx; b.go.z -= 1.7 * into * nz; } }
          const floor = height(b.at.x, b.at.z);
          b.at.y = high;
          b.go.y -= pull * dt;
          if (b.at.y <= floor) {
            b.at.y = floor;
            b.go.y = b.go.y < -1.6 ? -b.go.y * 0.5 : 0;
            // Downhill, and slower all the time.
            b.go.x -= (height(b.at.x + 0.3, b.at.z) - floor) * 14 * dt;
            b.go.z -= (height(b.at.x, b.at.z + 0.3) - floor) * 14 * dt;
            const slow = Math.exp(-0.9 * dt);
            b.go.x *= slow; b.go.z *= slow;
          }
          if (Math.hypot(b.go.x, b.go.z) < 0.25 && b.go.y === 0) b.go.set(0, 0, 0);
        }
        const mx = b.at.x - from.x;
        const mz = b.at.z - from.z;
        const far = Math.hypot(mx, mz);
        if (far > 1e-4) b.turn.premultiply(spin.setFromAxisAngle(axis.set(mz / far, 0, -mx / far), far / r));
        if (ball.grows) b.size = Math.min(ball.size * 1.9, b.size + far * 0.018);
      }
      this.rolling.setMatrixAt(i, put.compose(axis.set(b.at.x, b.at.y + r, b.at.z), b.turn, size.setScalar(b.size)));
      const s = b.wet ? 0 : b.size * 1.05;
      this.shadows.setMatrixAt(this.critters.length + i, put.makeScale(s, 1, s).setPosition(b.at.x, height(b.at.x, b.at.z) + 0.05, b.at.z));
    });
    this.rolling.instanceMatrix.needsUpdate = true;
  }

  private seek(dt: number, time: number, hero: Vector3) {
    this.hidden.forEach((h, i) => {
      const away = Math.hypot(hero.x - h.at.x, hero.z - h.at.z);
      if (!h.found && away < 1.6 && hero.y < h.at.y + 3) {
        h.found = true;
        const count = this.found.length;
        const all = count === HIDDEN;
        playSound(all ? "win" : "chest", all ? 1 : 1.2);
        sparks.burst(h.at.clone().setY(h.at.y + 1), all ? PARTY : this.wild.find.colors, all ? 90 : 34, all ? 8 : 5, 0.12);
        this.onFound(i, count);
      }
      if (h.found) h.gone = Math.min(1, h.gone + dt * 1.6);
      // Jumps up and spins when found, and is gone.
      const s = 1 + 0.12 * (1 - smooth(4, 12, away));
      const grown = h.gone ? Math.sin(Math.min(1, h.gone * 1.02 + 0.25) * Math.PI) * 1.5 : s;
      put.compose(axis.set(h.at.x, h.at.y + 0.32 + Math.sin(time * 2 + i) * 0.07 + h.gone * 2.2, h.at.z), upright(time * 1.3 + i + h.gone * 12), size.setScalar(h.gone >= 1 ? 0 : Math.max(0.001, grown)));
      this.gifts.setMatrixAt(i, put);
      if (h.gone > 0 && h.gone < 1) this.busy = true;
    });
    this.gifts.instanceMatrix.needsUpdate = true;
  }
}
const SIDE = new Vector3(1, 0, 0);
const turned = new Quaternion();
const down = new Matrix4().makeTranslation(0, -0.4, 0);
