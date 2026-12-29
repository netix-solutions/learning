import { InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, OctahedronGeometry, Quaternion, RingGeometry, Vector3, type PerspectiveCamera } from "three";
import { chestsOpen } from "@/lib/journey";
import { prefersStill } from "@/lib/particles";
import { playSound } from "@/lib/sound";
import { TAU } from "./kit";
import { height, PATH } from "./land";
import { damp, type Park } from "./park";
import { HIDDEN } from "./beyond/parts";
import { foundIn, keepFound } from "./finds";
import { PARTY, smooth, sparks, STEP, type Act, type Play } from "./site";
import type { Toy } from "./toy";
import { EDGE, keepOut } from "./wilds";

const SPEED = 7.2;
const DRIVING = 14;
const BODY = 0.45;
/** Farther than this from what was tapped, and the character flies there in one great leap. */
const LEAP = 11;
const CHARGE = 3.2;
const MARKERS = 24;
const UP = new Vector3(0, 1, 0);
/** How fast the view swings around behind the walker, in radians per second: along a curve, toward a tapped place, and all the way around. */
const CURVE = 1;
const TOWARD = 1.6;
const ABOUT = 2.2;
/** A push this far off from straight ahead turns the walker around, until the push is less than the second number. */
const BACK = 2.5;
const FRONT = 2;
/** Seconds the view stays where the child turned it, before it swings behind a walker again. */
const LOOKING = 1.3;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export type RoamEvent =
  | { type: "play"; name: string }
  | { type: "locked"; chest: number }
  | { type: "drive"; name: string }
  | { type: "found"; name: string; count: number; of: number }
  /** The child walked, or looked around, for the first time. */
  | { type: "walk" }
  | { type: "look" }
  | { type: "done" };

/**
 * Walking around a land freely: push the pad or tap the ground to go there, tap a thing to use it,
 * drag to look around. The view swings around behind the walker, except while the child looks elsewhere.
 */
export class Roam {
  private yaw = 0;
  private wantYaw: number | null = null;
  private far = 1;
  private wantFar = 1;
  private goal: Vector3 | null = null;
  private then: (() => void) | null = null;
  private stuck = 0;
  private act: { act: Act; t: number; home: Vector3; end: boolean } | null = null;
  private leap: { from: Vector3; to: Vector3; t: number; seconds: number; then: () => void } | null = null;
  private steer = { x: 0, y: 0 };
  /** The direction of a walker who was told to turn around, kept while the view comes around too. */
  private about: number | null = null;
  /** Where the view belongs to be behind the walker, and how fast it turns there. */
  private behind: number | null = null;
  private spin = 0;
  private spinTop = TOWARD;
  private looking = 0;
  private holding = false;
  private calm = prefersStill() ? 0.6 : 1;
  private walked = false;
  private looked = false;
  private eye = new Vector3();
  private look = new Vector3();
  private fresh = true;
  private hop = 0;
  private markers = new InstancedMesh(new OctahedronGeometry(0.2), new MeshBasicMaterial({ color: "#ffd23f", toneMapped: false }), MARKERS);
  private ring = new Mesh(new RingGeometry(0.42, 0.6, 32).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false, toneMapped: false }));
  private ringLeft = 0;
  private riding = false;
  /** Meters per second, smoothed. */
  private pace = 0;
  private before = new Vector3();

  constructor(private park: Park, private tell: (event: RoamEvent) => void) {
    this.markers.frustumCulled = false;
    this.ring.visible = false;
    park.scene.add(this.markers, this.ring);
  }
  close() {
    this.park.scene.remove(this.markers, this.ring);
    this.markers.geometry.dispose();
    this.ring.geometry.dispose();
    this.park.hero.homeward = true;
    this.drop();
    this.park.realm.wilds.group.visible = false;
    this.park.realm.site.walker = null;
  }
  get busy() { return !!(this.goal || this.act || this.leap || this.steer.x || this.steer.y || this.looking > 0 || Math.abs(this.spin) > 0.02 || this.ringLeft > 0 || this.riding || this.park.realm.wilds.busy); }
  get playing() { return !!this.act; }

  /** Starts at the child's own stop on the trail, or at the first stop of a land visited on the map. */
  land() {
    const { hero, friends, steps, realm } = this.park;
    this.drop();
    const own = Math.floor(steps / 12) % 7 === realm.land;
    const a = (own ? steps % 12 : 0) * STEP;
    hero.homeward = false;
    hero.letGo(Math.sin(a) * (PATH + 1), Math.cos(a) * (PATH + 1), a);
    hero.jump(2, true);
    this.yaw = a;
    friends.forEach((f, i) => { this.stand(f, i); f.jump(3); });
    this.wantYaw = null;
    this.fresh = true;
    const { wilds, site, land } = realm;
    wilds.group.visible = true;
    wilds.park(Math.sin(a + 0.3) * 29.5, Math.cos(a + 0.3) * 29.5, a + 1.9);
    wilds.remember(foundIn(land));
    wilds.onFound = (_i, count) => { keepFound(land, wilds.found); this.tell({ type: "found", name: wilds.name, count, of: HIDDEN }); hero.jump(count === HIDDEN ? 4 : 2, true); };
    site.walker = hero.at;
    this.before.copy(hero.at);
  }
  private drop() { this.goal = this.then = this.act = this.leap = this.behind = this.about = null; this.stuck = this.spin = this.looking = 0; this.wantFar = 1; this.riding = false; }

  /* ---- Hands ---- */
  /** Looks around, also while walking. */
  turn(dx: number) {
    this.yaw -= dx * 0.0055;
    this.wantYaw = null;
    this.spin = 0;
    this.looking = LOOKING;
    if (!this.goal && this.about === null) this.behind = null;
    if (!this.looked) { this.looked = true; this.tell({ type: "look" }); }
  }
  /** While a finger looks around, the view stays with it. */
  hold(on: boolean) { this.holding = on; }
  /** The pad and the arrow keys: x to the right and y ahead, as the child sees it. Together at most 1 long. */
  drive(x: number, y: number) {
    const { steer } = this;
    const before = !!(steer.x || steer.y);
    steer.x = x;
    steer.y = y;
    if (!x && !y) { this.about = null; return; }
    const off = Math.atan2(x, y);
    if (Math.abs(off) < FRONT) this.about = null;
    else if (Math.abs(off) > BACK && this.about === null) this.about = this.yaw - off;
    if (before) return;
    // A new push always gets the child going, even out of a ride.
    if (this.act && this.act.t * this.act.act.seconds > 0.6) this.act.end = true;
    if (!this.leap) this.goal = this.then = null;
    if (!this.walked) { this.walked = true; this.tell({ type: "walk" }); }
  }
  private get steering() { return !!(this.steer.x || this.steer.y); }

  tap(x: number, y: number) {
    const { park } = this;
    const sx = x / park.frame.width;
    const sy = y / park.frame.height;
    if (this.act || this.leap) { if (this.act) this.act.end = true; return; }
    const ray = park.ray(sx, sy);
    // Things come before the ground behind them. A finger is allowed to miss a little.
    let best: { play: Play; d: number } | null = null;
    const open = chestsOpen(park.steps, park.realm.land);
    const { wilds } = park.realm;
    if (this.riding && ray.distanceToPoint(wilds.rover.play.at) < 1.3) { this.stepOut(); return; }
    for (const play of park.realm.site.plays) {
      if (this.riding && play.drive) continue;
      if (play.chest !== undefined && play.chest >= open) continue;
      const along = play.at.clone().sub(ray.origin).dot(ray.direction);
      if (along < 1 || along > 48) continue;
      const miss = ray.distanceToPoint(play.at) / play.reach;
      if (miss < 1.05 && (!best || along * (0.7 + miss) < best.d)) best = { play, d: along * (0.7 + miss) };
    }
    // A tapped friend is happy to be noticed.
    const friend = park.friends.find((f) => ray.distanceToPoint(f.at.clone().setY(f.at.y + (f.tall * f.size) / 2)) < 0.62);
    if (friend && !(best && best.play.at.distanceTo(ray.origin) < friend.at.distanceTo(ray.origin))) {
      friend.greet();
      friend.jump(2, true);
      sparks.burst(friend.at.clone().setY(friend.at.y + friend.tall), PARTY, 14, 3, 0.08);
      playSound("boing");
      return;
    }
    const ground = park.ground(sx, sy, 60);
    const shut = park.realm.chests.find((c) => !c.want && ray.distanceToPoint(c.root.position.clone().add(new Vector3(0, 0.6, 0))) < 0.9);
    if (shut && shut.root.position.distanceTo(ray.origin) < 34) {
      shut.shake();
      playSound("wrong", 1.2);
      this.tell({ type: "locked", chest: shut.index });
      return;
    }
    if (!this.riding && wilds.touch(ray, Math.min(best?.d ?? 48, 48))) { park.hero.greet(); return; }
    if (best && !(ground && ground.distanceTo(ray.origin) < best.d * 0.55)) { this.use(best.play); return; }
    if (!ground) { park.hero.jump(1); return; }
    const r = Math.hypot(ground.x, ground.z);
    if (r > EDGE) ground.multiplyScalar(EDGE / r);
    if (this.steering) return;
    this.go(ground, null);
    if (!this.walked) { this.walked = true; this.tell({ type: "walk" }); }
    this.ring.position.copy(ground).setY(height(ground.x, ground.z) + 0.09);
    this.ringLeft = 0.8;
    playSound("click");
  }
  use(play: Play) {
    if (this.riding) this.stepOut();
    const far = play.stand.distanceTo(this.park.hero.at);
    const begin = () => this.begin(play);
    if (far > LEAP || this.steering) this.jumpTo(play.stand, begin); else this.go(play.stand.clone(), begin);
  }
  private go(to: Vector3, then: (() => void) | null) { this.goal = to; this.then = then; this.stuck = 0; }
  private jumpTo(to: Vector3, then: () => void) {
    const from = this.park.hero.at.clone();
    const far = from.distanceTo(to);
    this.goal = null;
    playSound("whoosh");
    this.leap = { from, to: to.clone(), t: 0, seconds: Math.min(1.7, 0.6 + far * 0.035), then };
  }
  private begin(play: Play) {
    const { park } = this;
    this.goal = this.then = this.behind = this.about = null;
    this.spin = 0;
    if (play.drive) {
      this.riding = true;
      this.wantFar = 1.35;
      this.wantYaw = null;
      this.tell({ type: "drive", name: play.name });
      playSound("whoosh", 1.2);
      return;
    }
    this.tell({ type: "play", name: play.name });
    const act = play.start();
    this.act = { act, t: 0, home: play.stand, end: false };
    this.wantFar = act.back ?? 1;
    // Look from the path toward the thing, so nothing stands in between.
    this.wantYaw = Math.atan2(play.stand.x - play.at.x, play.stand.z - play.at.z) + 0.35;
    park.celebrate(Math.min(6, act.seconds));
    park.friends.forEach((f, i) => f.jump(3 + i * 0.4));
  }

  /** Hops out beside the vehicle, which waits right there. */
  private stepOut() {
    const { hero, realm } = this.park;
    const { rover } = realm.wilds;
    this.riding = false;
    this.goal = this.then = null;
    this.wantFar = 1;
    const to = this.push(rover.play.stand.clone());
    hero.letGo(to.x, to.z, rover.yaw);
    hero.jump(1);
    playSound("hop");
  }

  advance(dt: number, time: number) {
    const { hero, friends } = this.park;
    hero.size = damp(hero.size, 1.15, 5, dt);
    friends.forEach((f) => { f.size = damp(f.size, 1.05, 5, dt); });
    if (this.act) this.perform(dt);
    else if (this.leap) this.fly(dt);
    else this.walk(dt);
    if (dt > 0) this.pace = damp(this.pace, Math.min(16, Math.hypot(hero.at.x - this.before.x, hero.at.z - this.before.z) / dt), 10, dt);
    this.before.copy(hero.at);
    this.swing(dt);
    const { wilds, site } = this.park.realm;
    wilds.advance(dt, time, hero.at, this.act || this.leap ? 0 : this.pace, site.solids);
    if (this.riding) { wilds.seat(seatAt, seatTurn); hero.carry(seatAt, seatTurn); }
    if (!this.act && !this.leap) friends.forEach((f, i) => this.follow(f, i));
    hero.update(dt, time, this.eye, false, 14);
    friends.forEach((f) => f.update(dt, time, this.eye, false, this.riding ? 6 : 3.2));
    this.mark(dt, time);
  }

  /** Turns the view behind the walker, starting and stopping softly. */
  private swing(dt: number) {
    this.looking = this.holding && this.looking > 0 ? LOOKING : Math.max(0, this.looking - dt);
    let want = 0;
    if (this.behind !== null && !this.act && this.looking <= 0) {
      const off = wrap(this.behind - this.yaw);
      const top = this.spinTop * this.calm;
      want = Math.max(-top, Math.min(top, off * this.spinTop));
      if (Math.abs(off) < 0.02) this.behind = null;
    }
    this.spin = damp(this.spin, want, 5, dt);
    this.yaw += this.spin * dt;
  }

  /** A place next to the child as the view sees it, so nobody walks between the child and the screen. */
  private beside(i: number, far: number) {
    const { at } = this.park.hero;
    const turn = this.yaw + [1.45, -1.45, 2.3][i];
    return this.push(new Vector3(at.x + Math.sin(turn) * far, 0, at.z + Math.cos(turn) * far));
  }
  /** Friends keep close to the child, the next one always a little farther off, and step aside for each other. */
  private follow(friend: Toy, i: number) {
    const line = this.park.everyone;
    const lead = line[0].at;
    // A child in the car needs more room.
    const near = (this.riding ? 3 : 1.5) + i * 0.8;
    const gap = friend.at.distanceTo(lead);
    if (gap > near + 0.6) {
      const to = this.beside(i, near);
      if (gap > 16) friend.snap(to.x, to.z); else friend.goTo(to.x, to.z);
      return;
    }
    for (const other of line.slice(0, i + 1)) {
      const dx = friend.at.x - other.at.x;
      const dz = friend.at.z - other.at.z;
      const d = Math.hypot(dx, dz);
      const room = this.riding && other === line[0] ? 2.2 : 1.05;
      if (d >= room) continue;
      // Two on the very same spot part sideways.
      const to = d > 0.01 ? new Vector3(other.at.x + (dx / d) * (room + 0.25), 0, other.at.z + (dz / d) * (room + 0.25)) : new Vector3(friend.at.x + room + 0.25, 0, friend.at.z);
      this.push(to);
      friend.goTo(to.x, to.z);
      return;
    }
  }
  /** One friend on each side of the child, and the third looks over their shoulder. */
  private stand(friend: Toy, i: number) {
    const { at } = this.park.hero;
    const turn = this.yaw + [1.45, -1.45, Math.PI - 0.4][i];
    const spot = new Vector3(at.x + Math.sin(turn) * (1.7 + i * 0.4), 0, at.z + Math.cos(turn) * (1.7 + i * 0.4));
    this.push(spot);
    friend.letGo(spot.x, spot.z, this.yaw);
  }
  /** New friends pop up beside the child, where the view can see them. */
  meet(fresh: Toy[]) {
    const { hero, friends } = this.park;
    for (const friend of fresh) {
      this.stand(friend, friends.indexOf(friend));
      friend.jump(3, true);
      sparks.burst(friend.at.clone().setY(friend.at.y + 0.9), PARTY, 36, 4.5, 0.1);
    }
    if (fresh.length) hero.jump(2);
  }

  private walk(dt: number) {
    const { hero } = this.park;
    const { wilds } = this.park.realm;
    const at = this.riding ? wilds.rover.at : hero.at;
    let dx = 0;
    let dz = 0;
    let push = 1;
    if (this.steering) {
      const { x, y } = this.steer;
      const toward = this.about ?? this.yaw - Math.atan2(x, y);
      push = 0.45 + 0.55 * Math.min(1, Math.hypot(x, y));
      dx = -Math.sin(toward);
      dz = -Math.cos(toward);
      this.behind = toward;
      this.spinTop = this.about === null ? CURVE : ABOUT;
      this.wantYaw = null;
    } else if (this.goal) {
      dx = this.goal.x - at.x;
      dz = this.goal.z - at.z;
      const left = Math.hypot(dx, dz);
      if (left < 0.3) { const then = this.then; this.goal = this.then = null; then?.(); return; }
      // The view swings around behind the walker.
      if (left > 1.2) { this.behind = Math.atan2(-dx, -dz); this.spinTop = TOWARD; this.wantYaw = null; }
    }
    const long = Math.hypot(dx, dz);
    if (!long) { this.hop = 0; return; }
    if (this.riding) {
      const step = Math.min(damp(wilds.rover.speed, DRIVING * push, 3, dt) * dt, this.goal ? long : Infinity);
      let moved = wilds.drive((dx / long) * step, (dz / long) * step, dt);
      // Around whatever is in the way.
      if (moved < step * 0.5) moved += wilds.drive((-dz / long) * step, (dx / long) * step, dt);
      if (this.goal && (this.stuck += moved < step * 0.5 ? dt * 4 : dt) > 9) this.goal = null;
      return;
    }
    const step = Math.min(SPEED * push * dt, this.goal ? long : Infinity);
    const next = new Vector3(at.x + (dx / long) * step, 0, at.z + (dz / long) * step);
    const free = next.clone();
    this.push(next);
    // Blocked head on: slide around whichever side is shorter.
    if (free.distanceTo(next) > step * 0.6) { next.x += (-dz / long) * step * 0.8; next.z += (dx / long) * step * 0.8; this.push(next); }
    const moved = Math.hypot(next.x - at.x, next.z - at.z);
    // Along the water or a wall, the view follows the way that is really walked, so pushing ahead leads around it.
    if (this.steering && this.about === null && moved > step * 0.25) this.behind = Math.atan2(at.x - next.x, at.z - next.z);
    hero.snap(at.x, at.z);
    hero.goTo(next.x + (next.x - at.x) / Math.max(0.001, 14 * dt) * 0.9, next.z + (next.z - at.z) / Math.max(0.001, 14 * dt) * 0.9);
    this.hop += dt * 2.9;
    if (this.hop > 1) { this.hop = 0; playSound("hop", 0.95 + Math.random() * 0.14); }
    if (!this.goal) return;
    this.stuck += moved < step * 0.35 ? dt * 3 : dt;
    if (this.stuck > CHARGE) {
      const { goal, then } = this;
      this.goal = this.then = null;
      if (then) this.jumpTo(goal, then); else { this.push(goal); this.jumpTo(goal, () => {}); }
    }
  }
  /** Keeps a walker out of the pond, off the far hills and out of solid things. */
  private push(p: Vector3) { return keepOut(p, BODY, this.park.realm.site.solids); }
  private fly(dt: number) {
    const leap = this.leap!;
    const { hero } = this.park;
    leap.t = Math.min(1, leap.t + dt / leap.seconds);
    const at = leap.from.clone().lerp(leap.to, leap.t);
    const far = leap.from.distanceTo(leap.to);
    at.y += Math.sin(leap.t * Math.PI) * (2.6 + far * 0.16);
    const yaw = Math.atan2(leap.to.x - leap.from.x, leap.to.z - leap.from.z);
    const over = smooth(0.15, 0.85, leap.t) * TAU;
    at.y += (hero.tall * hero.size * (1 - Math.cos(over))) / 2;
    hero.carry(at, new Quaternion().setFromAxisAngle(UP, yaw).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), over)), 1.08, "jump");
    if (leap.t < 1) return;
    this.leap = null;
    hero.letGo(leap.to.x, leap.to.z, yaw);
    sparks.burst(leap.to.clone().setY(leap.to.y + 0.2), ["#ffffff", "#ffe9b8"], 14, 3, 0.1);
    playSound("hop");
    leap.then();
  }
  private perform(dt: number) {
    const now = this.act!;
    const { hero } = this.park;
    now.t = now.end ? 1 : Math.min(1, now.t + dt / now.act.seconds);
    now.act.frame(now.t, dt, hero);
    if (typeof now.act.yaw === "number" && this.looking <= 0) this.wantYaw = now.act.yaw;
    if (now.t < 1) return;
    this.act = null;
    this.wantFar = 1;
    if (hero.held) {
      const home = now.home.clone();
      this.push(home);
      // Down from wherever the ride ended, with one last hop.
      const from = hero.at.clone();
      hero.letGo(home.x, home.z, hero.heading);
      if (from.distanceTo(home) > 0.8) { this.leap = { from, to: home, t: 0, seconds: 0.6, then: () => {} }; }
    }
    sparks.burst(hero.at.clone().setY(hero.at.y + 1), PARTY, 18, 4, 0.09);
    this.tell({ type: "done" });
  }

  /** Little gold gems float over everything nearby that can be used. */
  private mark(dt: number, time: number) {
    const { hero, realm, steps } = this.park;
    const open = chestsOpen(steps, realm.land);
    let n = 0;
    if (!this.act) for (const play of realm.site.plays) {
      if (n >= MARKERS || (this.riding && play.drive) || (play.chest !== undefined && play.chest >= open)) continue;
      const near = 1 - smooth(13, 19, play.at.distanceTo(hero.at));
      if (near <= 0) continue;
      const s = near * (1.15 + 0.2 * Math.sin(time * 4 + n));
      put.makeRotationY(time * 2 + n).scale(size.set(s, s * 1.5, s)).setPosition(play.at.x, play.at.y + play.reach * 0.75 + 1.2 + Math.sin(time * 2.6 + n * 1.3) * 0.18, play.at.z);
      this.markers.setMatrixAt(n++, put);
    }
    this.markers.count = n;
    this.markers.instanceMatrix.needsUpdate = true;
    this.ringLeft = Math.max(0, this.ringLeft - dt);
    this.ring.visible = this.ringLeft > 0;
    this.ring.scale.setScalar(0.6 + (0.8 - this.ringLeft) * 1.3);
    (this.ring.material as MeshBasicMaterial).opacity = this.ringLeft / 0.8;
  }

  view(camera: PerspectiveCamera, dt: number) {
    const { hero, frame, realm } = this.park;
    const portrait = frame.width < frame.height;
    if (this.wantYaw !== null) this.yaw += Math.atan2(Math.sin(this.wantYaw - this.yaw), Math.cos(this.wantYaw - this.yaw)) * (1 - Math.exp(-2.2 * dt));
    this.far = damp(this.far, this.wantFar, 1.8, dt);
    const quick = this.fresh ? 1e6 : this.act || this.leap ? 5 : 9;
    this.look.x = damp(this.look.x, hero.at.x, quick, dt);
    this.look.y = damp(this.look.y, hero.at.y, this.fresh ? 1e6 : 4, dt);
    this.look.z = damp(this.look.z, hero.at.z, quick, dt);
    this.fresh = false;
    let far = (portrait ? 10.5 : 9) * this.far;
    const tall = (portrait ? 4.4 : 3.9) * (0.75 + this.far * 0.25);
    const sin = Math.sin(this.yaw);
    const cos = Math.cos(this.yaw);
    // Comes closer rather than hiding behind something big.
    if (!this.act && !this.leap) for (const { x, z, r } of realm.site.solids) {
      if (r < 1.2) continue;
      const along = (x - this.look.x) * sin + (z - this.look.z) * cos;
      const aside = Math.abs((x - this.look.x) * cos - (z - this.look.z) * sin);
      if (along > 0 && along - r < far && aside < r * 0.9) far = Math.max(4.2, Math.min(far, along - r - 0.3));
    }
    this.pulled = damp(this.pulled || far, far, 3, dt);
    this.eye.set(this.look.x + sin * this.pulled, 0, this.look.z + cos * this.pulled);
    this.eye.y = Math.max(this.look.y + tall, height(this.eye.x, this.eye.z) + 2);
    camera.position.copy(this.eye);
    camera.rotation.set(0, this.yaw, 0, "YXZ");
  }
  private pulled = 0;
}
const put = new Matrix4();
const size = new Vector3();
const seatAt = new Vector3();
const seatTurn = new Quaternion();
