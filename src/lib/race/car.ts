import { AdditiveBlending, Color, ConeGeometry, ExtrudeGeometry, Group, type InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Quaternion, Shape, Vector3, type Material } from "three";
import { Kit, TAU, type Triple } from "../park/kit";
import type { Surface } from "../park/surface";
import { PARTS, type RaceLook } from "./parts";

const TIRE = "#2b2e35";
/** The ribs across a tire, light enough to be seen rolling on a dark road. */
const TREAD = "#565b66";
const DARK = "#2a2d36";
const CHROME = "#c9ced4";
const CREAM = "#fff6e3";

type Shell = {
  build(kit: Kit, coat: { color: string; of: Surface }, trim: string): void;
  seat: Triple;
  wheels: { radius: number; wide: number; at: [number, number][] };
  /** Where the wing stands, and where pictures lie flat on the body: x, y, z, lean and size. */
  wing: Triple;
  deck: { top: number; front: number; back: number; lean: number; half: number };
  side: { x: number; y: number; z: number; tall: number };
  pipes: Triple[];
};

const star = (() => { const shape = new Shape(); for (let i = 0; i < 10; i++) { const [r, a] = [i % 2 ? 0.44 : 1, (i / 10) * TAU]; shape[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r); } shape.closePath(); return shape; })();
const bolt = (() => { const shape = new Shape(); [[0.15, 1], [-0.55, -0.1], [-0.08, -0.1], [-0.2, -1], [0.55, 0.22], [0.08, 0.22], [0.42, 1]].forEach(([x, y], i) => shape[i ? "lineTo" : "moveTo"](x, y)); shape.closePath(); return shape; })();
const flame = (() => {
  const shape = new Shape();
  shape.moveTo(-1, -0.8);
  shape.quadraticCurveTo(-1.05, 0.1, -0.72, 0.75); shape.quadraticCurveTo(-0.72, 0.15, -0.42, -0.1);
  shape.quadraticCurveTo(-0.3, 0.7, 0.05, 1.35); shape.quadraticCurveTo(0, 0.5, 0.32, 0.05);
  shape.quadraticCurveTo(0.5, 0.45, 0.78, 0.85); shape.quadraticCurveTo(1.05, 0, 1, -0.8);
  shape.closePath();
  return shape;
})();
const cut = (shape: Shape) => new ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false, curveSegments: 6 });

/** A thin fender that follows the top of a wheel and leaves the rest of the wheel in sight, also from behind. */
const fender = (kit: Kit, coat: { color: string; of: Surface }, [x, z]: [number, number], radius: number, wide: number) =>
  kit.ring(radius + 0.11, 0.07, { ...coat, at: [x, radius, z], turn: [0, Math.PI / 2, Math.PI * 0.16], size: [1, 1, (wide * 0.56) / 0.07] }, Math.PI * 0.68, 20, 8);

const SHELLS: Record<string, Shell> = {
  roadster: {
    seat: [0, 0.74, -0.42], wing: [0, 0.98, -1.68], pipes: [[-0.45, 0.4, -1.98], [0.45, 0.4, -1.98]],
    wheels: { radius: 0.46, wide: 0.42, at: [[-1, 1.16], [1, 1.16], [-1.02, -1.18], [1.02, -1.18]] },
    deck: { top: 0.983, front: 1.74, back: 0.5, lean: 0.1, half: 0.62 }, side: { x: 0.885, y: 0.62, z: -0.05, tall: 0.2 },
    build(kit, coat, trim) {
      kit.box(1.74, 0.42, 3.7, { ...coat, at: [0, 0.55, 0] }, 0.2, 4).box(1.42, 0.24, 1.5, { ...coat, at: [0, 0.8, 1.06], turn: [0.1, 0, 0] }, 0.11, 4).box(1.5, 0.3, 0.92, { ...coat, at: [0, 0.83, -1.34], turn: [-0.05, 0, 0] }, 0.13, 4);
      for (const at of this.wheels.at) fender(kit, coat, at, 0.46, 0.42);
      kit.box(1.2, 0.1, 1.05, { color: DARK, at: [0, 0.75, -0.36] }, 0.04).box(1.06, 0.62, 0.18, { color: trim, at: [0, 0.98, -0.88], turn: [-0.2, 0, 0], of: "plain" }, 0.08);
      kit.box(1.3, 0.36, 0.05, { color: "#bfe3f2", at: [0, 1.06, 0.34], turn: [-0.62, 0, 0], of: "glass" }, 0.03);
      for (const x of [-0.66, 0.66]) kit.bar([x, 0.9, 0.5], [x * 0.98, 1.24, 0.22], 0.03, { color: CHROME, of: "steel" });
      kit.bar([-0.65, 1.24, 0.22], [0.65, 1.24, 0.22], 0.03, { color: CHROME, of: "steel" }).ring(0.2, 0.03, { color: DARK, at: [0, 1, 0.08], turn: [-0.7, 0, 0] }, TAU, 18, 6);
      // A wide grille with round lamps on both sides.
      kit.box(0.9, 0.2, 0.08, { color: DARK, at: [0, 0.56, 1.84] }, 0.03).box(1.62, 0.1, 0.16, { color: CHROME, of: "steel", at: [0, 0.38, 1.84] }, 0.05).box(1.62, 0.1, 0.16, { color: CHROME, of: "steel", at: [0, 0.4, -1.84] }, 0.05);
      for (const x of [-0.6, 0.6]) kit.rod(0.17, 0.17, 0.12, { color: CHROME, of: "steel", at: [x, 0.66, 1.78], turn: [Math.PI / 2, 0, 0] }, 18).ball({ color: "#fff6d2", of: "glass", at: [x, 0.66, 1.83], size: [0.14, 0.14, 0.07] }, 14).box(0.3, 0.13, 0.06, { color: "#c61f24", of: "gloss", at: [x, 0.66, -1.84] }, 0.03);
      for (const x of [-0.45, 0.45]) kit.rod(0.09, 0.09, 0.36, { color: CHROME, of: "steel", at: [x, 0.36, -1.84], turn: [Math.PI / 2, 0, 0] }, 12);
    },
  },
  formula: {
    seat: [0, 0.62, -0.22], wing: [0, 0.86, -1.86], pipes: [[0, 0.55, -2.05]],
    wheels: { radius: 0.45, wide: 0.44, at: [[-0.98, 1.36], [0.98, 1.36], [-0.98, -1.32], [0.98, -1.32]] },
    deck: { top: 0.655, front: 1.6, back: 0.62, lean: 0.09, half: 0.27 }, side: { x: 0.79, y: 0.5, z: -0.42, tall: 0.17 },
    build(kit, coat, trim) {
      // A long thin nose, boxes at the sides, and an air scoop over the driver's head.
      kit.box(0.82, 0.44, 2.5, { ...coat, at: [0, 0.46, -0.55] }, 0.18, 4).box(0.62, 0.3, 1.7, { ...coat, at: [0, 0.45, 1.05], turn: [0.09, 0, 0] }, 0.13, 4).ball({ ...coat, at: [0, 0.36, 1.92], size: [0.27, 0.14, 0.34] }, 16);
      for (const s of [-1, 1]) {
        kit.box(0.46, 0.4, 1.7, { ...coat, at: [s * 0.56, 0.46, -0.44] }, 0.15, 4).box(0.36, 0.26, 0.06, { color: DARK, at: [s * 0.57, 0.48, 0.41] }, 0.03);
        for (const z of [1.36, -1.32]) for (const dz of [-0.2, 0.2]) kit.bar([s * 0.2, 0.52, z + dz], [s * 0.86, 0.45, z], 0.032, { color: DARK });
      }
      kit.box(2.05, 0.07, 0.44, { ...coat, at: [0, 0.2, 2.06] }, 0.03);
      for (const x of [-1.02, 1.02]) kit.box(0.06, 0.3, 0.56, { color: trim, of: "gloss", at: [x, 0.3, 2.04] }, 0.03);
      kit.box(0.66, 0.1, 0.92, { color: DARK, at: [0, 0.65, -0.2] }, 0.04).box(0.62, 0.52, 0.18, { color: trim, at: [0, 0.82, -0.66], turn: [-0.15, 0, 0] }, 0.08).box(0.42, 0.42, 0.95, { ...coat, at: [0, 0.78, -1.2], turn: [-0.16, 0, 0] }, 0.16, 4);
      kit.box(0.62, 0.2, 0.05, { color: "#bfe3f2", of: "glass", at: [0, 0.78, 0.34], turn: [-0.75, 0, 0] }, 0.02).ring(0.15, 0.028, { color: DARK, at: [0, 0.79, 0.14], turn: [-0.7, 0, 0] }, TAU, 16, 6);
      kit.rod(0.13, 0.1, 0.4, { color: CHROME, of: "steel", at: [0, 0.55, -1.88], turn: [Math.PI / 2, 0, 0] }, 14).box(0.2, 0.1, 0.05, { color: "#c61f24", of: "gloss", at: [0, 0.32, -1.82] }, 0.02);
    },
  },
  rocket: {
    seat: [0, 0.88, -0.1], wing: [0, 1.12, -1.6], pipes: [[-0.42, 0.68, -2.2], [0.42, 0.68, -2.2]],
    wheels: { radius: 0.48, wide: 0.44, at: [[-0.98, 1.2], [0.98, 1.2], [-1.04, -1.25], [1.04, -1.25]] },
    deck: { top: 1.082, front: 1.7, back: 0.68, lean: 0.085, half: 0.32 }, side: { x: 0.735, y: 0.72, z: 0.1, tall: 0.2 },
    build(kit, coat, trim) {
      kit.ball({ ...coat, at: [0, 0.66, 0.1], size: [0.72, 0.42, 2.3] }, 28).box(1.42, 0.46, 1.9, { ...coat, at: [0, 0.62, -0.7] }, 0.2, 4).cone(0.2, 0.62, { color: trim, of: "gloss", at: [0, 0.66, 2.5], turn: [Math.PI / 2, 0, 0] }, 18);
      for (const s of [-1, 1]) {
        // Jet engines at both sides, open at the back.
        kit.rod(0.3, 0.27, 1.5, { ...coat, at: [s * 0.42, 0.68, -1.34], turn: [Math.PI / 2, 0, 0] }, 20).rod(0.33, 0.29, 0.26, { color: CHROME, of: "steel", at: [s * 0.42, 0.68, -2.06], turn: [Math.PI / 2, 0, 0] }, 20).rod(0.24, 0.24, 0.04, { color: "#ffb347", at: [s * 0.42, 0.68, -2.19], turn: [Math.PI / 2, 0, 0] }, 18);
        kit.box(0.07, 0.72, 0.72, { color: trim, of: "gloss", at: [s * 0.78, 1.05, -1.62], turn: [-0.42, 0, -s * 0.3] }, 0.03);
        for (const z of [1.2, -1.25]) kit.bar([s * 0.3, 0.5, z], [s * 0.9, 0.48, z], 0.07, { color: DARK });
        kit.ball({ color: "#fff6d2", of: "glass", at: [s * 0.42, 0.74, 1.72], size: [0.13, 0.1, 0.16] }, 12);
      }
      for (const at of this.wheels.at) fender(kit, coat, at, 0.48, 0.44);
      kit.box(0.94, 0.1, 1, { color: DARK, at: [0, 0.95, -0.2] }, 0.04).box(0.86, 0.56, 0.18, { color: trim, at: [0, 1.12, -0.68], turn: [-0.2, 0, 0] }, 0.08).box(0.92, 0.32, 0.05, { color: "#bfe3f2", of: "glass", at: [0, 1.14, 0.42], turn: [-0.75, 0, 0] }, 0.02).ring(0.17, 0.03, { color: DARK, at: [0, 1.1, 0.16], turn: [-0.7, 0, 0] }, TAU, 18, 6);
    },
  },
};

const RIMS: Record<string, { color: string; of: Surface }> = { steel: { color: CHROME, of: "steel" }, red: { color: "#d8302c", of: "gloss" }, gold: { color: "#e2a321", of: "brass" }, glow: { color: "#7df3ff", of: "gloss" } };

function wear(kit: Kit, shell: Shell, { paint, stripe, wing }: RaceLook) {
  const light = ["white", "yellow", "silver"].includes(paint);
  const mark = light ? "#1f3fae" : CREAM;
  const { deck, side } = shell;
  const long = deck.front - deck.back;
  const middle = (deck.front + deck.back) / 2;
  /** Height of the hood along the car. */
  const flat = (z: number) => deck.top - (z - deck.back) * deck.lean;
  const onDeck = (z: number): Triple => [0, flat(z), z];
  const lie = -Math.PI / 2 + deck.lean;
  const onSide = (shape: Shape, color: string, size: number, z: number, roll = 0) => { for (const s of [-1, 1]) kit.add(cut(shape), { color, of: "gloss", at: [s * side.x, side.y, z], size, turn: [0, (s * Math.PI) / 2, s * roll] }); };
  if (stripe === "lines") {
    for (const s of [-1, 1]) kit.box(deck.half * 0.34, 0.03, long, { color: mark, of: "gloss", at: [s * deck.half * 0.34, flat(middle) + 0.005, middle], turn: [deck.lean, 0, 0] }, 0.01).box(0.03, side.tall * 0.5, 1.4, { color: mark, of: "gloss", at: [s * side.x, side.y, side.z] }, 0.01);
  } else if (stripe === "star") {
    kit.add(cut(star), { color: light ? "#e5322d" : "#ffd23f", of: "gloss", at: onDeck(middle), size: [deck.half * 0.72, deck.half * 0.72, 1], turn: [lie, 0, 0] });
    for (const z of [-0.5, 0, 0.5]) onSide(star, light ? "#e5322d" : "#ffd23f", side.tall * 0.8, side.z + z);
  } else if (stripe === "bolt") {
    kit.add(cut(bolt), { color: paint === "yellow" ? "#1f3fae" : "#ffdf3a", of: "gloss", at: onDeck(middle), size: [deck.half * 0.9, long * 0.46, 1], turn: [lie, 0, 0] });
    onSide(bolt, paint === "yellow" ? "#1f3fae" : "#ffdf3a", side.tall * 1.7, side.z, Math.PI / 2.3);
  } else if (stripe === "flames") {
    // Flames start at the nose and blow back over the hood.
    for (const [color, size, lift] of [[paint === "orange" ? "#ffe04a" : "#ff8a1f", 1, 0], [paint === "orange" ? "#fff6c2" : "#ffd83a", 0.66, 0.012]] as const) {
      kit.add(cut(flame), { color, of: "gloss", at: [0, flat(middle + long * 0.2) + lift, middle + long * 0.2], size: [deck.half * size, long * 0.4 * size, 1], turn: [-Math.PI / 2 + deck.lean, 0, 0] });
      for (const s of [-1, 1]) kit.add(cut(flame).rotateZ((s * Math.PI) / 2), { color, of: "gloss", at: [s * (side.x + lift), side.y, side.z + 0.35], size: [side.tall * 2.6 * size, side.tall * size * 1.05, 1], turn: [0, (s * Math.PI) / 2, 0] });
    }
  }
  const coat = coatOf(paint);
  const [x, y, z] = shell.wing;
  if (wing !== "none") {
    const big = wing === "big";
    const high = big ? 0.62 : 0.3;
    for (const s of [-0.5, 0.5]) kit.box(0.07, high, 0.24, { color: DARK, at: [x + s, y + high / 2 - 0.08, z] }, 0.02);
    kit.box(big ? 2 : 1.7, 0.07, big ? 0.56 : 0.4, { ...coat, at: [x, y + high, z - 0.04], turn: [-0.16, 0, 0] }, 0.03);
    if (big) { kit.box(1.86, 0.06, 0.3, { color: mark, of: "gloss", at: [x, y + high + 0.2, z - 0.2], turn: [-0.3, 0, 0] }, 0.02); for (const s of [-1, 1]) kit.box(0.06, 0.42, 0.7, { color: mark, of: "gloss", at: [x + s, y + high + 0.06, z - 0.06] }, 0.03); }
  }
}
function coatOf(paint: string): { color: string; of: Surface } {
  // A little deeper than the color it should look like, because the sun is strong.
  const color = new Color(PARTS.paint.find((p) => p.id === paint)?.color ?? "#e5322d").multiplyScalar(0.92);
  return { color: `#${color.getHexString()}`, of: paint === "gold" ? "brass" : paint === "silver" ? "steel" : "gloss" };
}

/** A race car, nose toward +z. Its wheels roll and steer, and fire comes out of its pipes during a turbo. */
export class Car {
  readonly root = new Group();
  private body: Mesh | null = null;
  private wheels: InstancedMesh | null = null;
  private fire = new Group();
  private shell = SHELLS.roadster;
  private rolled = 0;
  private look = "";
  constructor(private paint: Material) { this.root.add(this.fire); }

  dress(look: RaceLook) {
    const key = JSON.stringify(look);
    if (key === this.look) return;
    this.look = key;
    this.strip();
    const shell = (this.shell = SHELLS[look.body] ?? SHELLS.roadster);
    const kit = new Kit();
    shell.build(kit, coatOf(look.paint), ["white", "silver", "yellow"].includes(look.paint) ? "#c62b2b" : CREAM);
    wear(kit, shell, look);
    this.body = kit.mesh(this.paint);
    const { radius, wide, at } = shell.wheels;
    const wheel = new Kit();
    const rim = RIMS[look.wheels] ?? RIMS.steel;
    wheel.ring(radius * 0.72, radius * 0.28, { color: TIRE, turn: [0, Math.PI / 2, 0], size: [1, 1, (wide / radius) * 1.75] }, TAU, 26, 8);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; wheel.box(wide * 0.62, radius * 0.05, radius * 0.14, { color: TREAD, of: "plain", at: [0, Math.sin(a) * radius * 0.985, Math.cos(a) * radius * 0.985], turn: [Math.PI / 2 - a, 0, 0] }, 0.01, 1); }
    wheel.rod(radius * 0.62, radius * 0.62, wide * 0.62, { ...rim, color: DARK, of: "plain", turn: [0, 0, Math.PI / 2] }, 22);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; wheel.bar([s * wide * 0.36, 0, 0], [s * wide * 0.36, Math.sin(a) * radius * 0.6, Math.cos(a) * radius * 0.6], radius * 0.1, rim); }
      wheel.ring(radius * 0.62, radius * 0.07, { ...rim, at: [s * wide * 0.36, 0, 0], turn: [0, Math.PI / 2, 0] }, TAU, 24, 6).ball({ ...rim, at: [s * wide * 0.4, 0, 0], size: [0.07, radius * 0.18, radius * 0.18] }, 10);
    }
    this.wheels = wheel.many(this.paint, at.length);
    this.root.add(this.body, this.wheels);
    for (const pipe of shell.pipes) for (const [size, color] of [[1, "#ff7a1f"], [0.62, "#fff0a0"]] as const) {
      const cone = new Mesh(new ConeGeometry(0.2 * size, 1.5 * size, 12, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -0.75 * size), new MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false, blending: AdditiveBlending }));
      cone.position.set(...pipe);
      this.fire.add(cone);
    }
    this.fire.visible = false;
    this.roll(0, 0);
  }
  /** Rolls on by some meters with the front wheels turned. */
  roll(meters: number, steer: number) {
    if (!this.wheels) return;
    const { radius, at } = this.shell.wheels;
    this.rolled += meters / radius;
    at.forEach(([x, z], i) => {
      turn.setFromAxisAngle(UP, z > 0 ? -steer * 0.45 : 0).multiply(spin.setFromAxisAngle(SIDE, this.rolled));
      this.wheels!.setMatrixAt(i, put.compose(place.set(x, radius, z), turn, ONE));
    });
    this.wheels.instanceMatrix.needsUpdate = true;
  }
  burn(power: number, time: number) {
    this.fire.visible = power > 0.02;
    this.fire.children.forEach((cone, i) => cone.scale.set(power, power, power * (0.85 + 0.25 * Math.sin(time * 47 + i * 2))));
  }
  /** Where the driver's feet are. */
  seat(at: Vector3) { this.root.updateMatrixWorld(true); return at.set(...this.shell.seat).applyMatrix4(this.root.matrixWorld); }
  private strip() {
    for (const part of [this.body, this.wheels]) { part?.removeFromParent(); part?.geometry.dispose(); }
    this.wheels?.dispose();
    for (const cone of [...this.fire.children] as Mesh[]) { cone.geometry.dispose(); (cone.material as Material).dispose(); cone.removeFromParent(); }
  }
  dispose() { this.strip(); this.root.removeFromParent(); }
}
const UP = new Vector3(0, 1, 0);
const SIDE = new Vector3(1, 0, 0);
const ONE = new Vector3(1, 1, 1);
const turn = new Quaternion();
const spin = new Quaternion();
const put = new Matrix4();
const place = new Vector3();
