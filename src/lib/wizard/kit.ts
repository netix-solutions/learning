import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, Matrix4, Quaternion, Vector3 } from "three";
import { Kit as ParkKit, type Triple } from "../park/kit";

const UP = new Vector3(0, 1, 0);
type Part = Parameters<ParkKit["add"]>[1];

/**
 * A block with a soft edge. Every side lends its light to the edges beside it, so the edge looks round
 * with a small part of the corners that a truly rounded box needs.
 */
export function block(wide: number, high: number, deep: number, round: number) {
  const half = [wide / 2, high / 2, deep / 2];
  const place: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];
  /** The corner of the block with these signs, as the side that looks along `axis` sees it. */
  const at = new Map<string, number>();
  const signs = [-1, 1];
  for (let axis = 0; axis < 3; axis++) for (const x of signs) for (const y of signs) for (const z of signs) {
    const s = [x, y, z];
    at.set(`${axis}${s}`, place.length / 3);
    place.push(...s.map((sign, k) => sign * (k === axis ? half[k] : half[k] - round)));
    normal.push(...s.map((sign, k) => (k === axis ? sign : 0)));
  }
  const tri = (a: number, b: number, c: number) => {
    const p = (i: number) => new Vector3(place[i * 3], place[i * 3 + 1], place[i * 3 + 2]);
    const [u, v, w] = [p(a), p(b), p(c)];
    const out = v.clone().sub(u).cross(w.clone().sub(u)).dot(u.add(v).add(w)) > 0;
    index.push(a, out ? b : c, out ? c : b);
  };
  const quad = (a: number, b: number, c: number, d: number) => { tri(a, b, c); tri(c, b, d); };
  for (let axis = 0; axis < 3; axis++) {
    const [j, k] = [(axis + 1) % 3, (axis + 2) % 3];
    const corner = (seen: number, sign: Record<number, number>) => at.get(`${seen}${[sign[0], sign[1], sign[2]]}`)!;
    for (const a of signs) {
      quad(corner(axis, { [axis]: a, [j]: -1, [k]: -1 }), corner(axis, { [axis]: a, [j]: 1, [k]: -1 }), corner(axis, { [axis]: a, [j]: -1, [k]: 1 }), corner(axis, { [axis]: a, [j]: 1, [k]: 1 }));
      // The edge between this side and the next.
      for (const b of signs) quad(corner(axis, { [axis]: a, [j]: b, [k]: -1 }), corner(j, { [axis]: a, [j]: b, [k]: -1 }), corner(axis, { [axis]: a, [j]: b, [k]: 1 }), corner(j, { [axis]: a, [j]: b, [k]: 1 }));
    }
  }
  for (const x of signs) for (const y of signs) for (const z of signs) tri(at.get(`0${[x, y, z]}`)!, at.get(`1${[x, y, z]}`)!, at.get(`2${[x, y, z]}`)!);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(place), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  geometry.setIndex(index);
  return geometry;
}

/** The kit of the other lands with lighter blocks and bars. This world is built of thousands of them. */
export class Kit extends ParkKit {
  override box(wide: number, high: number, deep: number, part: Part, round = 0.06, _smooth?: number) {
    void _smooth;
    // An edge this fine is never seen.
    if (round <= 0.02) return this.add(new BoxGeometry(wide, high, deep), part);
    return this.add(block(wide, high, deep, Math.min(round, wide / 2.1, high / 2.1, deep / 2.1)), part);
  }
  override bar(from: Triple, to: Triple, radius: number, part: Part) {
    const a = new Vector3(...from);
    const b = new Vector3(...to);
    const along = b.clone().sub(a);
    const geometry = new CylinderGeometry(radius, radius, along.length(), radius < 0.05 ? 5 : radius < 0.12 ? 6 : 8, 1, radius < 0.05 || part.of === "bark");
    geometry.applyMatrix4(new Matrix4().compose(a.add(b).multiplyScalar(0.5), new Quaternion().setFromUnitVectors(UP, along.normalize()), new Vector3(1, 1, 1)));
    return this.add(geometry, part);
  }
}
