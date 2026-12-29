import { BoxGeometry, CatmullRomCurve3, Color, CylinderGeometry, Matrix4, type Object3D, Quaternion, TubeGeometry, Vector3 } from "three";
import { playSound } from "@/lib/sound";
import { Kit, TAU, type Triple } from "../kit";
import { height } from "../land";
import { smooth, sparks, type Act, type Site } from "../site";
import type { Surface } from "../surface";

/** What only this land has: who lives in it, what rolls, what is hidden, and what a child can drive. */
export type Wild = {
  /** Little animals that come to say hello. Nose toward +z, feet on the ground. */
  critter: { figure: string; count: number; size?: number; joy: string[]; /** They take turns with these tints. */ colors?: string[] };
  /** Balls of one meter across that roll when somebody walks into them. */
  ball: { build(kit: Kit): void; count: number; size: number; grows?: boolean; floaty?: boolean };
  /** Eight small things hidden all over the land. */
  find: { build(kit: Kit): void; name: string; colors: string[] };
  /** Nose toward +z. The wheels turn; a craft without wheels floats. */
  rover: { name: string; seat: Triple; build(kit: Kit): void; wheel?: { radius: number; at: [number, number][]; build(kit: Kit): void }; dust: string[] };
};
export type Beyond = { wild: Wild; places: ((site: Site, kit: Kit) => void)[] };

export const HIDDEN = 8;
/** The four big places stand between the treasures, in a ring far outside the path. */
export const FAR = 50;
export const placeStop = (index: number) => 1.5 + index * 3;

type Rail = { rail: string; tie: string; post: string; of?: Surface; /** Meters between the rails. */ wide?: number; posts?: boolean; back?: number; fast?: number };
const FRONT = new Vector3(0, 0, 1);
const UP = new Vector3(0, 1, 0);
/**
 * A ride on rails: a closed line through the given places, with a cart that slows
 * down on the way up and races down the other side. It starts and ends at the first place.
 */
export function railway(site: Site, name: string, points: Triple[], cart: Kit, seat: Triple, { rail, tie, post, wide = 0.7, posts = true, back = 1.7, fast = 1 }: Rail) {
  const kit = site.still;
  const line = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), true, "centripetal");
  const long = line.getLength();
  const count = Math.round(long / 0.9);
  const spots = line.getSpacedPoints(count).slice(0, count);
  const side = (i: number) => { const go = spots[(i + 1) % count].clone().sub(spots[(i + count - 1) % count]); return new Vector3(go.z, 0, -go.x).normalize(); };
  for (const s of [-1, 1]) {
    const beside = new CatmullRomCurve3(spots.map((p, i) => p.clone().addScaledVector(side(i), (s * wide) / 2)), true);
    kit.add(new TubeGeometry(beside, count * 2, 0.055, 5, true), { color: rail });
  }
  spots.forEach((p, i) => {
    const a = side(i);
    kit.add(new BoxGeometry(wide + 0.34, 0.07, 0.16), { color: tie, at: [p.x, p.y - 0.08, p.z], turn: [0, Math.atan2(-a.z, a.x), 0] });
    if (!posts || i % 4) return;
    const ground = p.clone().applyMatrix4(site.here);
    const drop = ground.y - height(ground.x, ground.z);
    if (drop < 0.5) return;
    for (const s of [-1, 1]) kit.add(new CylinderGeometry(0.06, 0.08, drop, 6, 1, true), { color: post, at: [p.x + a.x * s * 0.42, p.y - 0.1 - drop / 2, p.z + a.z * s * 0.42] });
  });
  const car = site.piece(cart);
  const here = site.here.clone();
  // How long each stretch takes: slow at the top, quick at the bottom.
  const top = Math.max(...spots.map((p) => p.y));
  const when = [0];
  for (let i = 0; i < count; i++) when.push(when[i] + 1 / ((2.6 + Math.sqrt(Math.max(0, top - spots[i].y)) * 2.7) * (0.35 + 0.65 * smooth(0, 5, Math.min(i, count - i))) * fast));
  const seconds = (when[count] * long) / count;
  const at = new Vector3();
  const go = new Vector3();
  const turn = new Quaternion();
  const basis = new Matrix4();
  const set = (s: number) => {
    line.getPointAt(((s % 1) + 1) % 1, at);
    line.getTangentAt(((s % 1) + 1) % 1, go);
    turn.setFromRotationMatrix(basis.lookAt(go, at.set(0, 0, 0), UP));
    line.getPointAt(((s % 1) + 1) % 1, at);
    car.position.copy(at);
    car.quaternion.copy(turn);
  };
  set(0);
  site.play(name, { hit: [points[0][0], points[0][1] + 0.8, points[0][2]], reach: 2.4, stand: [points[0][0], 0, points[0][2] + 2] }, () => {
    playSound("whoosh");
    let rush = false;
    const act: Act = { seconds, back, yaw: null, frame: (t, _dt, hero) => {
      const now = t * when[count];
      let i = 0;
      while (i < count - 1 && when[i + 1] < now) i++;
      const s = (i + Math.min(1, (now - when[i]) / (when[i + 1] - when[i]))) / count;
      set(s);
      if (go.y < -0.35 && !rush) { rush = true; playSound("whoosh", 1.25); } else if (go.y > 0) rush = false;
      seated(car, seat, hero);
      go.transformDirection(here);
      act.yaw = Math.atan2(-go.x, -go.z);
      if (t >= 1) set(0);
    } };
    return act;
  });
}
const spotNow = new Vector3();
const turnNow = new Quaternion();
const scaleNow = new Vector3();
/** Puts the rider on a moving seat. */
function seated(seat: Object3D, at: Triple, hero: { carry(at: Vector3, turn: Quaternion): void }) {
  seat.updateWorldMatrix(true, false);
  seat.matrixWorld.decompose(spotNow, turnNow, scaleNow);
  hero.carry(spotNow.set(...at).applyMatrix4(seat.matrixWorld), turnNow);
}

/** A small open cart for rides on rails. */
export function cart(body: string, trim: string, seat: string) {
  const kit = new Kit();
  kit.box(1.05, 0.5, 1.7, { color: body, at: [0, 0.42, 0] }, 0.16).box(0.8, 0.1, 1.3, { color: seat, at: [0, 0.64, -0.05] }, 0.04);
  kit.box(1.12, 0.1, 1.78, { color: trim, at: [0, 0.68, 0] }, 0.05).box(0.92, 0.62, 0.16, { color: body, at: [0, 0.9, -0.74], turn: [-0.15, 0, 0] }, 0.07);
  kit.ball({ color: body, at: [0, 0.45, 0.82], size: [0.46, 0.27, 0.36] }, 14).ball({ color: "#ffe9a8", at: [0, 0.52, 1.12], size: 0.11 }, 8);
  // Steel wheels that stand on the rails, with a flange on the inside.
  for (const s of [-1, 1]) for (const z of [-0.55, 0.55]) {
    const wheel = (r: number, wide: number, x: number, color: string) => kit.rod(r, r, wide, { color, top: color, at: [s * x, 0.215, z], turn: [0, 0, Math.PI / 2] }, 18);
    wheel(0.16, 0.09, 0.345, "#8f959c"); wheel(0.19, 0.02, 0.295, "#8f959c"); wheel(0.12, 0.012, 0.394, "#3a3f55"); wheel(0.05, 0.03, 0.4, "#c9ced4");
  }
  return kit;
}

const NOTES = [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5];
/** Colored plates that sink and sing when somebody steps on them. */
export function music(site: Site, name: string, spots: [number, number][], colors: string[], shape: (kit: Kit) => void) {
  const kit = new Kit();
  shape(kit);
  const plates = kit.many(site.paint, spots.length);
  plates.receiveShadow = true;
  site.treasuring().add(plates);
  const here = site.here.clone();
  const turn = new Quaternion().setFromRotationMatrix(here);
  const all = spots.map(([x, z], i) => {
    const at = site.world([x, 0, z]);
    at.y = height(at.x, at.z) + 0.02;
    plates.setColorAt(i, new Color(colors[i % colors.length]));
    return { at, down: 0, on: false, mine: colors[i % colors.length] };
  });
  const put = new Matrix4();
  const sing = (i: number) => {
    const plate = all[i];
    plate.down = 1;
    playSound("star", NOTES[i % NOTES.length] * 0.8);
    sparks.burst(plate.at.clone().setY(plate.at.y + 0.3), [plate.mine, "#ffffff"], 7, 3, 0.09);
  };
  const lay = () => { all.forEach(({ at, down }, i) => plates.setMatrixAt(i, put.compose(spotNow.set(at.x, at.y - down * 0.13, at.z), turn, scaleNow.setScalar(1 + down * 0.08)))); plates.instanceMatrix.needsUpdate = true; };
  lay();
  site.tick((_t, dt) => {
    const feet = site.walker;
    let moved = false;
    all.forEach((plate, i) => {
      const on = !!feet && Math.hypot(feet.x - plate.at.x, feet.z - plate.at.z) < 0.85 && feet.y < plate.at.y + 0.9;
      if (on && !plate.on) sing(i);
      plate.on = on;
      if (plate.down > 0) { plate.down = Math.max(on ? 0.6 : 0, plate.down - dt * 2.4); moved = true; }
    });
    if (moved) lay();
  });
  const [x, z] = spots[0];
  site.play(name, { hit: [spots[3][0], 0.5, spots[3][1]], reach: 1.5, stand: [x, 0, z + 1.4] }, () => {
    // Hops from one to the next, and the plates sing by themselves.
    const count = spots.length;
    const from = new Vector3();
    return { seconds: count * 0.42, back: 1.15, frame: (t, _dt, hero) => {
      const s = Math.min(count - 0.001, t * count);
      const i = Math.floor(s);
      const part = s - i;
      from.copy(i ? all[i - 1].at : all[0].at).lerp(all[i].at, Math.min(1, part * 1.5));
      from.y += 0.12 + Math.sin(Math.min(1, part * 1.5) * Math.PI) * 1.1;
      const way = all[i].at.clone().sub(i ? all[i - 1].at : all[1].at);
      hero.carry(from, turnNow.setFromUnitVectors(FRONT, way.setY(0).lengthSq() > 0.01 ? way.normalize() : FRONT), 1, "jump");
    } };
  });
}
/** Places on a gentle curve, `step` meters apart. */
export const curve = (count: number, step: number, bend: number, z = 0): [number, number][] =>
  Array.from({ length: count }, (_, i) => { const x = (i - (count - 1) / 2) * step; return [x, z + Math.cos((x / (count * step)) * Math.PI) * bend]; });

/** A big turning thing with seats hanging from it. The seats stay level. */
export function bigWheel(site: Site, name: string, { radius, seats, rim, spoke, stand, cabins }: { radius: number; seats: number; rim: string; spoke: string; stand: string; cabins: (kit: Kit, index: number) => void }) {
  const kit = site.still;
  const middle = radius + 1.5;
  const wheel = new Kit();
  for (const z of [-0.65, 0.65]) {
    wheel.ring(radius, 0.1, { color: rim, at: [0, 0, z] }, TAU, 48, 6).ring(radius * 0.55, 0.06, { color: rim, at: [0, 0, z] }, TAU, 32, 5);
    for (let i = 0; i < seats; i++) { const a = (i / seats) * TAU; wheel.bar([0, 0, z], [Math.sin(a) * radius, Math.cos(a) * radius, z], 0.055, { color: spoke }); }
    for (const x of [-1, 1]) kit.bar([x * radius * 0.52, 0, z * 1.9], [0, middle, z * 1.5], 0.16, { color: stand });
  }
  for (let i = 0; i < seats; i++) { const a = (i / seats) * TAU; wheel.bar([Math.sin(a) * radius, Math.cos(a) * radius, -0.65], [Math.sin(a) * radius, Math.cos(a) * radius, 0.65], 0.05, { color: spoke }); wheel.ball({ color: "#ffe9a8", at: [Math.sin(a) * radius * 0.98, Math.cos(a) * radius * 0.98, 0.78], size: 0.13 }, 8); }
  wheel.rod(0.42, 0.42, 1.9, { color: stand, turn: [Math.PI / 2, 0, 0] }, 20);
  kit.box(radius * 1.5, 0.25, 3.4, { color: spoke, at: [0, 0.12, 0] }, 0.08);
  const turning = site.piece(wheel, [0, middle, 0]);
  const pods = Array.from({ length: seats }, (_, i) => { const pod = new Kit(); cabins(pod, i); return site.piece(pod); });
  let angle = 0;
  let quick = 0;
  const set = () => {
    turning.rotation.z = -angle;
    pods.forEach((pod, i) => { const a = angle + (i / seats) * TAU; pod.position.set(Math.sin(a) * radius, middle + Math.cos(a) * radius, 0); pod.rotation.z = Math.sin(angle * 3 + i) * 0.05; });
  };
  set();
  site.tick((_t, dt, glee) => { if (quick <= 0) angle += dt * (0.13 + glee * 0.4); quick = Math.max(0, quick - dt); set(); });
  site.solid(1.4, [-radius * 0.5, 0, 0]); site.solid(1.4, [radius * 0.5, 0, 0]); site.solid(1.2);
  site.play(name, { hit: [0, 2.6, 0.6], reach: 3.2, stand: [0, 0, 3.1] }, () => {
    // The seat closest to the ground is the one to take.
    const lowest = pods.reduce((best, pod, i) => (pod.position.y < pods[best].position.y ? i : best), 0);
    const from = angle;
    const full = TAU + (Math.PI - (((angle + (lowest / seats) * TAU) % TAU) + TAU) % TAU);
    return site.ride(pods[lowest], [0, -1.15, 0], 0, 13, (t) => { quick = 0.5; angle = from + full * (t * t * (3 - 2 * t)); set(); });
  });
}
