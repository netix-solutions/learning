import { BufferAttribute, BufferGeometry, Color, ExtrudeGeometry, Matrix4, Quaternion, Shape, Vector3 } from "three";
import { fir, puffs } from "./build";
import { TAU, type Triple } from "./kit";
import type { Site } from "./site";

/** The opening: straight walls with a round arch on top, wide and tall enough for a chimney. */
const HALF = 1.35;
const SPRING = 2.5;
/** Half the length of the tunnel, as an angle around the pond. */
const REACH = 0.3;
const SINK = 0.6;
/** How full the slope away from the water is: 1 is straight, 2 is round. */
const OUT = 1.6;

/** A sheet through a grid of points, with its picture laid out in meters. */
function sheet(across: number, along: number, at: (u: number, v: number) => Triple, wide: number, long: number, up: 1 | -1) {
  const geometry = new BufferGeometry();
  const place: number[] = [];
  const picture: number[] = [];
  const faces: number[] = [];
  for (let i = 0; i <= along; i++) for (let k = 0; k <= across; k++) {
    place.push(...at(i / along, k / across));
    picture.push((i / along) * long, (k / across) * wide);
    if (i === along || k === across) continue;
    const a = i * (across + 1) + k;
    const b = a + across + 1;
    if (up > 0) faces.push(a, a + 1, b, b, a + 1, b + 1); else faces.push(a, b, a + 1, b, b + 1, a + 1);
  }
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(place), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(picture), 2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return Object.assign(geometry, { type: "Sheet" });
}

/**
 * A grassy hill with a railway running through it: stone fronts at both ends and a brick
 * vault between them that is really hollow. It bends with the line, which lies `radius`
 * from the middle of the land. Returns how high the hill is at a distance from the line.
 */
export function tunnel(site: Site, radius: number, { turf, stone, brick, glow }: { turf: [string, string]; stone: [string, string]; brick: string; glow: string }) {
  const kit = site.still;
  const { random } = site;
  const here = kit.base.clone();
  /** From along the line, beside it and up, to where this stop has it. */
  const put = (a: number, beside: number, y: number): Triple => [Math.sin(a) * (radius + beside), y, Math.cos(a) * (radius + beside) - radius];

  // The hill is steep on the side of the water and runs out gently on the other.
  const crown = (s: number) => 4.8 + 0.8 * (1 - s * s);
  const foot = (s: number) => 3.2 + 2 * (1 - s * s);
  const surface = (s: number, turn: number): Triple => {
    const [c, up] = [-Math.cos(turn), Math.sin(turn)];
    const round = c < 0 ? 3 : OUT;
    const lumps = 1 + 0.035 * (1 - s ** 4) * up * (Math.sin(s * 7 + turn * 3) + Math.sin(s * 4 - turn * 5 + 1));
    return put(s * REACH, Math.sign(c) * Math.abs(c) ** (2 / round) * (c < 0 ? 1.75 : foot(s)) * lumps, (crown(s) + SINK) * up ** (2 / round) * lumps - SINK);
  };
  kit.add(sheet(26, 22, (u, v) => surface(u * 2 - 1, v * Math.PI), 11, REACH * 2 * radius, 1), { color: turf[0], top: turf[1], of: "turf" });

  // The vault, seen from inside.
  const wall = SPRING + SINK;
  const arc = Math.PI * HALF;
  const vault = (v: number): [number, number] => {
    const d = v * (wall * 2 + arc);
    if (d < wall) return [-HALF, d - SINK];
    if (d > wall + arc) return [HALF, wall * 2 + arc - d - SINK];
    const a = (d - wall) / HALF;
    return [-Math.cos(a) * HALF, SPRING + Math.sin(a) * HALF];
  };
  kit.add(sheet(24, 12, (u, v) => put((u * 2 - 1) * REACH, ...vault(v)), wall * 2 + arc, REACH * 2 * radius, -1), { color: brick, of: "brick" });

  for (const end of [-1, 1]) {
    // From here x runs along the line, out of the hill, and z away from the water.
    kit.base = here.clone().multiply(new Matrix4().makeTranslation(0, 0, -radius)).multiply(new Matrix4().makeRotationY(end * REACH)).multiply(new Matrix4().makeTranslation(0, 0, radius));
    const front = new Shape();
    front.moveTo(-2.25, -SINK); front.lineTo(-HALF, -SINK); front.lineTo(-HALF, SPRING);
    front.absarc(0, SPRING, HALF, Math.PI, 0, true);
    front.lineTo(HALF, -SINK); front.lineTo(3.2, -SINK); front.lineTo(3.2, 2.6); front.lineTo(2.55, 2.6); front.lineTo(2.55, 3.95); front.lineTo(1.95, 3.95); front.lineTo(1.95, 5.1); front.lineTo(-1.95, 5.1); front.lineTo(-1.95, 3.95); front.lineTo(-2.25, 3.95); front.closePath();
    kit.add(new ExtrudeGeometry(front, { depth: 0.6, bevelEnabled: false, curveSegments: 16 }).translate(0, 0, -0.3).rotateY(-Math.PI / 2), { color: stone[0], top: stone[1], of: "stone" });
    // Cut stones around the opening, the middle one the largest, and flat ones to keep the rain off.
    for (let i = 0; i < 11; i++) {
      const a = (i / 10) * Math.PI;
      const key = i === 5;
      kit.box(0.8, key ? 0.72 : 0.46, 0.4, { color: i % 2 ? stone[0] : stone[1], at: [end * (key ? 0.06 : 0), SPRING + Math.sin(a) * (key ? 1.7 : 1.58), -Math.cos(a) * 1.58], turn: [a - Math.PI / 2, 0, 0], of: "stone" }, 0.04, 1);
    }
    for (const z of [-1.58, 1.58]) kit.box(0.8, 0.24, 0.5, { color: stone[1], at: [0, SPRING - 0.34, z], of: "stone" }, 0.04, 1);
    for (const [z, y, wide] of [[0, 5.16, 4.2], [2.28, 4.01, 0.74], [2.9, 2.66, 0.8], [-2.14, 4.01, 0.4]]) kit.box(0.84, 0.18, wide, { color: stone[1], at: [0, y, z], of: "stone" }, 0.04, 1);
    kit.bar([end * 0.3, 4.72, 0], [end * 0.72, 4.72, 0], 0.035, { color: "#2b2f3f" }).ball({ color: glow, top: "#fffbe0", at: [end * 0.72, 4.56, 0], size: [0.13, 0.17, 0.13] }, 10);
    for (const [x, z, s] of [[-0.5, 3.6, 0.55], [0.5, 3.35, 0.42]]) puffs(kit, random, [end * x, s * 0.4, z], s * 1.1, s * 0.85, "#2f7a3c", "#86b04a", 0.012, 3);
  }

  // Long grass, a bush and a little fir on top.
  kit.base = here;
  const [low, high] = [new Color(turf[0]), new Color(turf[1])];
  const upright = new Vector3(0, 1, 0);
  for (let i = 0; i < 70; i++) {
    const at = new Vector3(...surface(random() * 1.7 - 0.85, 0.9 + random() * 1.95));
    at.y -= 0.06;
    kit.leaf("tuft", at, new Quaternion().setFromAxisAngle(upright, random() * TAU), 0.75, 0.4 + random() * 0.2, upright, low, high, 0.03, false, false);
  }
  const bush = surface(-0.5, 1.7);
  puffs(kit, random, [bush[0], bush[1] + 0.2, bush[2]], 0.75, 0.55, "#2f7a3c", "#86b04a", 0.012, 4);
  const root = surface(0.55, 1.5);
  kit.base = here.clone().multiply(new Matrix4().makeScale(0.42, 0.42, 0.42).setPosition(root[0], root[1] - 0.1, root[2]));
  fir(kit, random);
  kit.base = here;

  site.solid(3.5, [0, 0, 1]);
  for (const s of [-1, 1]) { site.solid(2.9, put(s * 0.2, 0.75, 0)); site.solid(1, put(s * REACH, 2.2, 0)); }
  return (beside: number) => (crown(0) + SINK) * Math.max(0, 1 - Math.abs(beside / foot(0)) ** OUT) ** (1 / OUT) - SINK;
}
