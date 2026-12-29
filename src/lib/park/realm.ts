import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, Group, Mesh, NormalBlending, Object3D, Points, ShaderMaterial, Texture, Vector3,
  type InstancedMesh, type Material, type PMREMGenerator, Scene, SphereGeometry, MeshBasicMaterial,
} from "three";
import { CHEST_EVERY, LANDS, type LandId, type SkyTime } from "@/lib/journey";
import { FAR, placeStop, type Beyond } from "./beyond/parts";
import { flowerBeds, garden, gate, grass, outskirts, PETALS, pond, sky, woods } from "./build";
import { butterflies } from "./cast";
import { clock, dice, Kit, paint, TAU, type Triple } from "./kit";
import { buildLand, spot, type Look } from "./land";
import { Site, STEP } from "./site";
import { pictures, surfaces } from "./surface";
import { Wilds } from "./wilds";

const WILDS: Record<LandId, () => Promise<{ land: Beyond }>> = {
  park: () => import("./beyond/park"),
  trains: () => import("./beyond/trains"),
  beach: () => import("./beyond/beach"),
  dinos: () => import("./beyond/dinos"),
  candy: () => import("./beyond/candy"),
  snow: () => import("./beyond/snow"),
  space: () => import("./beyond/space"),
};
const LOOKS: Record<LandId, () => Promise<{ look: Look; build(site: Site): Generator<void> }>> = {
  park: () => import("./lands/park"),
  trains: () => import("./lands/trains"),
  beach: () => import("./lands/beach"),
  dinos: () => import("./lands/dinos"),
  candy: () => import("./lands/candy"),
  snow: () => import("./lands/snow"),
  space: () => import("./lands/space"),
};

/**
 * Where the sun hangs in each land, as a direction seen from the middle. The light comes from
 * there too. At the start of a trail the view looks toward 180 degrees.
 */
const SUNS: Record<LandId, number> = { park: 203, trains: 180, beach: 214, dinos: 184, candy: 196, snow: 176, space: 220 };

/** What grows and what lies around outside the path. */
const GREENS: Record<LandId, [string, string] | null> = {
  park: ["#3f7a34", "#86b04a"], trains: ["#3f7a34", "#86b04a"], beach: ["#5c7a3c", "#a9b562"], dinos: ["#2f6b3a", "#7fae4a"], candy: ["#a85a86", "#f0a9c9"], snow: null, space: null,
};
const ROCKS: Record<LandId, [string, string]> = {
  park: ["#8f8c84", "#bcb8ac"], trains: ["#8f8c84", "#b9b6ab"], beach: ["#b09a78", "#dcc9a4"], dinos: ["#83705f", "#b8a48c"], candy: ["#7a4a30", "#b07a50"], snow: ["#a9bfd6", "#eef5fc"], space: ["#6f6590", "#a79cc6"],
};
const mix = (a: string, b: string, t: number) => `#${new Color(a).lerp(new Color(b), t).getHexString()}`;
export type Light = { look: Look; sun: string; sunPower: number; skyPower: number; night: boolean };
/** The same land in the evening, or under the stars. */
function lit(look: Look, time: SkyTime, id: LandId): Light {
  if (id === "space") return { look, sun: look.sun, sunPower: 2.3, skyPower: 1.15, night: true };
  if (time === "sunset") return { look: { ...look, sky: ["#ffd9a0", "#ff9e8a", "#8a7be0"], fog: mix(look.fog, "#ffc79a", 0.7), shade: [mix(look.shade[0], "#ffd2b8", 0.6), mix(look.shade[1], "#8a78b8", 0.35)], cloud: look.cloud && ["#ff9f9f", "#ffe3b8"] }, sun: "#ffb066", sunPower: 3, skyPower: 0.95, night: false };
  if (time === "night") return { look: { ...look, sky: ["#5a78d8", "#2b3a9a", "#141a56"], fog: mix(look.fog, "#3b52b4", 0.8), shade: ["#9fb4ff", "#3f4f96"], cloud: look.cloud && ["#5b6cc0", "#8f9fe8"] }, sun: "#a9c0ff", sunPower: 1.7, skyPower: 0.85, night: true };
  return { look, sun: look.sun, sunPower: 2.6, skyPower: 1, night: false };
}

/* ---- Snow, leaves and sparkle in the air ------------------------------------------------ */
const AIR = {
  snow: { colors: ["#ffffff"], fall: 1.1, size: 26, soft: 0.5 },
  leaves: { colors: ["#ffd23f", "#ff9a4d", "#9be36a", "#ff8fb8"], fall: 0.5, size: 17, soft: 0.12 },
  sprinkles: { colors: ["#ff6fa8", "#ffd84d", "#59c2ff", "#5fe0c0", "#8f6bff"], fall: 0.7, size: 16, soft: 0.12 },
  stars: { colors: ["#fff6c8", "#a8f0ff", "#ffc9f0"], fall: -0.25, size: 20, soft: 0.6 },
};
/** Specks in a box that travels with the camera, so there is always some nearby. */
function air(kind: keyof typeof AIR, count: number) {
  const { colors, fall, size, soft } = AIR[kind];
  const random = dice(8);
  const place = new Float32Array(count * 3);
  const tones = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    place.set([random() * 30, random() * 14, random() * 30], i * 3);
    const c = new Color(colors[i % colors.length]);
    tones.set([c.r, c.g, c.b], i * 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(place, 3));
  geometry.setAttribute("tone", new BufferAttribute(tones, 3));
  const points = new Points(geometry, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: kind === "stars" ? AdditiveBlending : NormalBlending,
    uniforms: { time: clock, tall: { value: 800 } },
    vertexShader: `attribute vec3 tone; varying vec3 hue; varying float glow; uniform float time; uniform float tall;
      void main() {
        vec3 p = position; p.y -= time * ${fall.toFixed(2)}; p.x += sin(time * 0.6 + position.z) * 0.6;
        vec3 box = vec3(30.0, 14.0, 30.0);
        vec3 from = cameraPosition - box * vec3(0.5, 0.35, 0.5);
        p = from + mod(p - from, box);
        vec4 view = viewMatrix * vec4(p, 1.0);
        hue = tone; glow = (0.6 + 0.4 * sin(time * 2.4 + position.x * 9.0)) * smoothstep(1.0, 3.5, -view.z) * smoothstep(16.0, 10.0, -view.z);
        gl_PointSize = min(${(size / 5).toFixed(1)} * tall / 800.0 * 8.0 / -view.z, 30.0);
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `varying vec3 hue; varying float glow; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; gl_FragColor = vec4(hue, smoothstep(1.0, ${(1 - soft).toFixed(2)}, d) * glow * 0.92);
        #include <colorspace_fragment>
      }`,
  }));
  points.frustumCulled = false;
  points.renderOrder = 3;
  return points;
}

/* ---- Treasure chests -------------------------------------------------------------------- */
export class Chest {
  readonly root = new Group();
  private lid = new Object3D();
  private glow: Mesh;
  opened = 0;
  want = 0;
  private rattle = 0;
  constructor(material: Material, color: string, readonly index: number) {
    const wood = "#a8622f"; const woodTop = "#d99550"; const gold = "#ffc93c"; const goldTop = "#fff0a6";
    const body = new Kit();
    body.box(1.5, 0.75, 1, { color: wood, top: woodTop, at: [0, 0.4, 0] }, 0.1).box(1.34, 0.1, 0.84, { color: "#5c3014", at: [0, 0.75, 0] }, 0.03);
    for (const x of [-0.52, 0.52]) body.box(0.17, 0.8, 1.06, { color: gold, top: goldTop, at: [x, 0.41, 0] }, 0.04);
    for (const x of [-0.7, 0.7]) for (const z of [-0.45, 0.45]) body.ball({ color: gold, top: goldTop, at: [x, 0.08, z], size: 0.12 }, 10);
    const top = new Kit();
    for (let i = 0; i < 7; i++) { const a = (i / 6) * Math.PI; top.box(1.5, 0.12, 0.3, { color, top: "#ffffff", at: [0, Math.sin(a) * 0.42 + 0.03, 0.5 - Math.cos(a) * 0.46], turn: [a - Math.PI / 2, 0, 0] }, 0.04); }
    for (const x of [-0.52, 0.52]) for (let i = 0; i < 7; i++) { const a = (i / 6) * Math.PI; top.box(0.17, 0.08, 0.32, { color: gold, top: goldTop, at: [x, Math.sin(a) * 0.48 + 0.03, 0.5 - Math.cos(a) * 0.52], turn: [a - Math.PI / 2, 0, 0] }, 0.03); }
    top.box(0.34, 0.36, 0.12, { color: gold, top: goldTop, at: [0, -0.02, 1.02] }, 0.06).ball({ color: "#5c3014", at: [0, 0, 1.09], size: [0.06, 0.08, 0.03] }, 8);
    for (const x of [-0.66, 0.66]) top.rod(0.47, 0.47, 0.12, { color: wood, top: woodTop, at: [x, 0.03, 0.5], turn: [0, 0, Math.PI / 2] }, 20);
    this.lid.add(top.mesh(material));
    this.lid.position.set(0, 0.78, -0.5);
    this.glow = new Mesh(new SphereGeometry(0.62, 20, 12), new MeshBasicMaterial({ color: "#fff3b0", transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending }));
    this.glow.position.y = 0.8;
    this.root.add(body.mesh(material), this.lid, this.glow);
    for (const part of this.root.children) part.castShadow = true;
  }
  shake() { this.rattle = 1; }
  update(dt: number, t: number) {
    this.rattle = Math.max(0, this.rattle - dt * 1.3);
    this.opened += (this.want - this.opened) * (1 - Math.exp(-7 * dt));
    this.lid.rotation.x = -this.opened * 1.35 - (this.want ? 0 : Math.max(0, Math.sin(this.rattle * 26)) * 0.16 * this.rattle);
    this.root.rotation.z = Math.sin(this.rattle * 32) * 0.07 * this.rattle;
    // A chest that is still shut gives a little hop now and then.
    const nudge = this.want ? 0 : Math.max(0, Math.sin(t * 1.4 + this.index * 2) - 0.93) * 2.4;
    this.root.scale.set(1 + nudge * 0.1, 1 + nudge * 0.35, 1 + nudge * 0.1);
    (this.glow.material as MeshBasicMaterial).opacity = this.opened * (0.36 + 0.1 * Math.sin(t * 3));
    this.glow.visible = this.opened > 0.02;
    this.glow.scale.set(1.1, 0.7 + this.opened * 0.6, 0.7);
  }
}

const GARDEN = 90;
/** One finished land, ready to be stood in. */
export class Realm {
  readonly group = new Group();
  readonly gardens: InstancedMesh[] = [];
  readonly chests: Chest[] = [];
  readonly flowers: number = GARDEN;
  site!: Site;
  wilds!: Wilds;
  light!: Light;
  meadow: InstancedMesh | null = null;
  flutter: InstancedMesh | null = null;
  env: Texture | null = null;
  private constructor(readonly land: number, readonly time: SkyTime) {}

  /** Built in short slices, so nothing on the page ever stutters. */
  static async open(land: number, time: SkyTime, small: boolean, light: PMREMGenerator) {
    const realm = new Realm(land, time);
    const [{ look, build }, { land: beyond }] = await Promise.all([LOOKS[LANDS[land].id](), WILDS[LANDS[land].id](), surfaces(small)]);
    let since = performance.now();
    for (const piece of realm.build(look, build, beyond, small, light)) {
      void piece;
      if (performance.now() - since < 9) continue;
      await new Promise((next) => setTimeout(next, 0));
      since = performance.now();
    }
    await Promise.all(realm.site.arriving);
    return realm;
  }

  /** The direction of the sun, in radians. */
  get sunward() { return (SUNS[LANDS[this.land].id] * Math.PI) / 180; }

  private *build(own: Look, build: (site: Site) => Generator<void>, beyond: Beyond, small: boolean, light: PMREMGenerator) {
    const id = LANDS[this.land].id;
    this.light = lit(own, this.time, id);
    const look = this.light.look;
    const paints = paint();
    const leafy = paint({ map: pictures.leaves.value, alphaTest: 0.42, side: DoubleSide });
    const site = (this.site = new Site(paints, leafy, look, 7 + this.land * 31));
    const dome = sky(look, this.light.night);
    // The same sky lights everything from all sides, with the sun as one bright patch in it.
    const room = new Scene();
    const inside = dome.clone();
    const bulb = new Mesh(new SphereGeometry(16, 12, 8), new MeshBasicMaterial({ color: new Color(this.light.sun).multiplyScalar(9) }));
    bulb.position.set(Math.sin(this.sunward) * 33, 52, Math.cos(this.sunward) * 33).setLength(120);
    const floor = new Mesh(new SphereGeometry(150, 16, 8, 0, TAU, Math.PI / 2, Math.PI / 2), new MeshBasicMaterial({ color: look.shade[1], side: DoubleSide }));
    room.add(inside, bulb, floor);
    this.env = light.fromScene(room, 0.02, 1, 400).texture;
    bulb.geometry.dispose(); floor.geometry.dispose();
    yield;
    for (let i = 0; i < beyond.places.length; i++) { const [x, , z] = spot(placeStop(i) * STEP, FAR); site.clearings.push({ x, z, r: 13 }); }
    for (let i = 1; i <= 3; i++) { const [x, , z] = spot(i * CHEST_EVERY * STEP, 42); site.clearings.push({ x, z, r: 6 }); }
    yield* build(site);
    for (const [i, place] of beyond.places.entries()) { yield; site.place(placeStop(i), FAR, () => place(site, site.still)); }
    yield;
    gate(site, LANDS[this.land].color);
    outskirts(site, GREENS[id], ROCKS[id]);
    site.settle();
    this.group.add(dome, site.group, pond(look, this.sunward));
    yield;
    this.group.add(buildLand(look, site.solids));
    yield;
    const wings = paint({ side: DoubleSide });
    if (look.blades) {
      this.meadow = grass(leafy, small ? 2800 : 4600, look.blades, site);
      this.group.add(this.meadow, woods(leafy, look, 190), flowerBeds(wings, 0, 170), flowerBeds(wings, 1, 170));
      yield;
    }
    this.gardens.push(garden(wings, 0, GARDEN), garden(wings, 1, GARDEN));
    this.group.add(...this.gardens);
    if (look.air) this.group.add(air(look.air, small ? 90 : 150));
    if (id !== "snow" && id !== "space") {
      this.flutter = butterflies(wings, 12);
      for (let i = 0; i < 12; i++) this.flutter.setColorAt(i, PETALS[[0, 6, 4, 3, 5, 2][i % 6]]);
      this.group.add(this.flutter);
    }
    yield;
    for (let i = 0; i < 3; i++) {
      const chest = new Chest(paints, LANDS[this.land].color, i);
      const a = (i + 1) * CHEST_EVERY * STEP + 0.09;
      chest.root.position.set(...(spot(a, 23.1) as Triple));
      chest.root.rotation.y = a;
      this.group.add(chest.root);
      this.chests.push(chest);
      site.solids.push({ x: chest.root.position.x, z: chest.root.position.z, r: 1 });
    }
    yield;
    this.wilds = new Wilds(beyond.wild, site, paints, 50 + this.land);
    site.plays.push(this.wilds.rover.play);
    this.group.add(this.wilds.group);
  }

  /** Shows the chests a child has reached as open, and what was in them. */
  unlock(open: number) {
    this.chests.forEach((chest, i) => { chest.want = i < open ? 1 : 0; chest.opened = chest.want; });
    this.site.treasures.forEach((treasure, i) => { treasure.visible = i < open; treasure.scale.setScalar(1); });
  }
  advance(t: number, dt: number, glee: number, party: number) {
    this.site.advance(t, dt, glee, party);
    for (const chest of this.chests) chest.update(dt, t);
  }
  dispose() {
    this.group.traverse((object) => {
      const mesh = object as Mesh;
      mesh.geometry?.dispose();
      for (const material of [mesh.material ?? []].flat()) material.dispose();
    });
    this.env?.dispose();
  }
}
export const treasureAt = (index: number) => new Vector3(...spot((index + 1) * CHEST_EVERY * STEP, 40.5));
