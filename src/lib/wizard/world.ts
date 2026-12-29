import {
  Box3, type BufferAttribute, CatmullRomCurve3, Color, DirectionalLight, DoubleSide, Fog, Group, HemisphereLight, type InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PMREMGenerator,
  type Object3D, Quaternion, Raycaster, RingGeometry, Scene, Sphere, SphereGeometry, SRGBColorSpace, Vector2, Vector3, WebGLRenderer, type Material,
} from "three";
import { breeze, clock, paint, TAU } from "../park/kit";
import { Kit } from "./kit";
import { PARTY, smooth, sparks } from "../park/site";
import { pictures, surfaces } from "../park/surface";
import { Toy } from "../park/toy";
import { playSound } from "../sound";
import { castle, LANTERN } from "./castle";
import { BLOWER, BubbleGame, StarHunt } from "./fun";
import { GATES } from "./isles";
import { shore, Stage, terrain, TRAILS, turnTo, WATER, WAYS } from "./ground";
import { base, Magic } from "./magic";
import { Outfit } from "./outfit";
import { GLOW, GOLD, starGeometry, Yard } from "./parts";
import { DOCK, places, WANDER, WANDERER, type Places, type Spot, type Thing } from "./places";
import { EVENING, glows, lawn, lilies, type Meadow, mountains, NIGHT, night, plants, sky, SUNWARD, water } from "./scene";
import { BROOM_SPEED, crystals, petOf, RINGS, spellOf, STARS, TREASURES, type SpellId, type WizardLook } from "./spells";

const damp = (from: number, to: number, speed: number, dt: number) => to + (from - to) * Math.exp(-speed * dt);
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
const WALK = 7.4;
const BODY = 0.45;
const GRAVITY = 21;
const SKY_TOP = 46;
const START = { x: 0, z: 63 };
/** The view swings around behind the child this fast, in radians per second. The same numbers as in My World. */
const CURVE = 1.15;
const TOWARD = 1.7;
const ABOUT = 2.2;
const BACK = 2.5;
const FRONT = 2;
const LOOKING = 1.3;
/** How far a spell reaches. */
const REACH = 17;

export type WizardEvent =
  | { type: "walk" } | { type: "look" } | { type: "fly" } | { type: "cast"; spell: SpellId }
  | { type: "shop"; tab: "spell" | "robe" | "wand" }
  | { type: "treasure"; id: string }
  | { type: "say"; who: string; text: string }
  | { type: "note"; text: string }
  | { type: "ring"; count: number; seconds: number }
  /** A fallen star was found: how many there are now. */
  | { type: "star"; count: number }
  /** The bubble game is over. */
  | { type: "game"; score: number };
export type WizardStatus = {
  /** What the child could use right here. */
  spot: { id: string; label: string } | null;
  flying: boolean;
  /** How far the wand is ready again, from 0 to 1. */
  ready: number;
  night: boolean;
  /** Something is carrying the child. */
  riding: boolean;
  /** The bubble game, while it runs: whole seconds left, and bubbles popped. */
  game: { left: number; score: number } | null;
};
export type WizardFrame = { width: number; height: number; free: { left: number; top: number; right: number; bottom: number } };

/** Wizards who live here: who they are, what they wear, where they stroll, and what they like to tell. */
const FOLK: { name: string; who: string; look: WizardLook; x: number; z: number; r: number; says: string[] }[] = [
  { name: "wizard-owl", who: "Professor Plume", look: { robe: "purple", hat: "point", wand: "star", broom: "straw" }, x: 3.4, z: 53, r: 1.6, says: ["Welcome to Wizard World! Pick a spell and try it on me!", "Books and chests hide all over. Open your magic map to look for them.", "Each chest holds a crystal for the castle fountain.", "Twenty stars fell out of the sky last night. Can you find them all?"] },
  { name: "bunny", who: "Pip", look: { robe: "pink", hat: "flower", wand: "vine", broom: "straw" }, x: -4, z: 33, r: 3, says: ["Jump on the round mushrooms. They go boing!", "Cast a spell on the pumpkins!", "The ring of light by the path takes you up to the sky islands!"] },
  { name: "bear", who: "Bram", look: { robe: "green", hat: "point", wand: "twig", broom: "straw" }, x: -17, z: 41, r: 2.4, says: ["My potions are ready. Taste one and see what happens!", "Somebody hid a chest behind my shelves."] },
  { name: "tiger", who: "Tansy", look: { robe: "orange", hat: "star", wand: "sun", broom: "swift" }, x: 47, z: 44, r: 3.4, says: ["Play the bubble game! How many can you pop?", "Fly up with your broom and chase the gold stars!"] },
  { name: "frog", who: "Fennel", look: { robe: "teal", hat: "moon", wand: "moon", broom: "straw" }, x: 58, z: -8, r: 3, says: ["The forest glows at night.", "A ring of old stones guards a book.", "Wavy the lake dragon waits by the water. Hop on!"] },
  { name: "penguin", who: "Percy", look: { robe: "stars", hat: "star", wand: "crystal", broom: "straw" }, x: -6.4, z: -31, r: 3, says: ["Step on the color stones. They sing!", "The library is through the big door."] },
  { name: "cat", who: "Clover", look: { robe: "red", hat: "point", wand: "star", broom: "straw" }, x: 7, z: -44, r: 3.2, says: ["Stand on the ring of light by the tall tower. It lifts you up!", "Did you see the moon through the long glass?"] },
  { name: "owl", who: "Olive", look: { robe: "gold", hat: "crown", wand: "sun", broom: "straw" }, x: -3.4, z: -61, r: 1.4, says: ["Shhh! The books are floating.", "The book on the stand is locked. Can you solve its riddles?"] },
  { name: "panda", who: "Poppy", look: { robe: "green", hat: "flower", wand: "vine", broom: "straw" }, x: -56, z: 44, r: 2.6, says: ["Marigold is a gentle dragon. She loves to give rides!", "Marigold keeps a chest behind her gold."] },
];

type Folk = { toy: Toy; outfit: Outfit; thing: Thing; who: string; says: string[]; said: number; home: Vector3; r: number; wait: number; held: boolean };
type Critter = { root: Group; thing: Thing; home: Vector3; from: Vector3; to: Vector3; t: number; wait: number };
type Act = { t: number; seconds: number; run: (t: number, dt: number) => void; end: () => void; far: number };

/** Wizard World itself. It listens to nobody: a screen tells it what the thumbs do and when time passes. */
export class World {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(56, 1, 0.25, 460);
  readonly hero = new Toy(0);
  readonly stage = new Stage();
  onEvent: (event: WizardEvent) => void = () => {};
  readonly me = { at: new Vector3(START.x, 0, START.z), up: 0, air: false, flying: false, speed: 0, yaw: Math.PI, lean: 0, hop: 0, squash: 0 };
  spell: SpellId = "spark";
  places!: Places;
  magic!: Magic;
  outfit: Outfit;
  game!: BubbleGame;
  hunt!: StarHunt;
  readonly folk: Folk[] = [];

  private yard: Yard;
  private paints: Material;
  private dome!: Mesh;
  private lights: PMREMGenerator;
  private sun = new DirectionalLight("#fff0d2", 4.3);
  private sky = new HemisphereLight("#efe2ff", "#9aa06a", 0.95);
  private fog = new Fog(EVENING.fog, 95, 360);
  private meadow!: Meadow;
  private critters: Critter[] = [];
  private input = { x: 0, y: 0, up: 0 };
  private frame: WizardFrame = { width: 1, height: 1, free: { left: 0, top: 0, right: 1, bottom: 1 } };
  private time = 0;
  /** The view: which way it looks from, and how it turns. */
  private yaw = 0;
  private behind: number | null = null;
  private about: number | null = null;
  private spin = 0;
  private spinTop = TOWARD;
  private looking = 0;
  private holding = false;
  private calm = 1;
  private pulled = 9;
  private look = new Vector3(START.x, 0, START.z);
  private tilt = 0;
  private eye = new Vector3();
  private fresh = true;
  private walked = false;
  private looked = false;
  private flown = false;
  private goal: Vector3 | null = null;
  private after: (() => void) | null = null;
  private stuck = 0;
  private act: Act | null = null;
  private rest = 0;
  private restFor = 1;
  private size = 1;
  private wantSize = 1;
  private sizeLeft = 0;
  private glee = 0;
  private glow = 0;
  private orb: Mesh;
  private darkness = 0;
  private aimed: Thing | null = null;
  private aimRing: Mesh;
  private spotNow: Spot | null = null;
  private spotGem: Mesh;
  private tapRing: Mesh;
  private tapLeft = 0;
  /** Things that are too small to see from afar, and how far that is. */
  private naps: { at: () => Vector3; far: number; meshes: Object3D[]; on: boolean }[] = [];
  private nap = 0;
  private layers: { mesh: Mesh; center: Vector3; r: number }[] = [];
  /** A hat full of stars leaves a trail behind. */
  private starry = 0;
  private spring = 0;
  private fizz = 0;
  private busy = 0;
  private rings: { root: Group; at: Vector3; got: boolean; pop: number }[] = [];
  private ringTime = 0;
  private guide: { goal: Vector3; path: Vector3[]; at: Vector3; id: string } | null = null;
  private fly: Mesh;
  private opened: string[] = [];
  private pet: { root: Group; toy: Toy | null; id: string } | null = null;
  private petAt = new Vector3(START.x + 1, 2, START.z);
  private wander = 0;
  private dressing = false;
  private still = false;
  private pads = new Set<number>();
  private closed = false;

  static async open(small: boolean, own: string, look: WizardLook, opened: string[]) {
    const world = new World(document.createElement("canvas"), small);
    try {
      const folk = small ? FOLK.slice(0, 9) : FOLK;
      await Promise.all([surfaces(small), world.hero.become(own), ...folk.map((f, i) => world.settle(f, i))]);
      await world.outfit.fit(own, look);
      const leafy = paint({ map: pictures.leaves.value, alphaTest: 0.42, side: DoubleSide });
      world.yard = new Yard(world.paints, leafy, world.stage);
      let since = performance.now();
      const slowly = async <T,>(work: Generator<void, T>): Promise<T> => {
        for (;;) {
          const { done, value } = work.next();
          if (done) return value as T;
          if (world.closed) throw new Error("Closed");
          if (performance.now() - since < 9) continue;
          await new Promise((next) => setTimeout(next, 0));
          since = performance.now();
        }
      };
      world.yard.group.add(water());
      mountains(world.yard);
      await slowly(castle(world.yard));
      world.places = await slowly(places(world.yard));
      world.meadow = await slowly(plants(world.yard, small, CLEAR));
      lilies(world.yard);
      // The ground comes last: it knows where walls cast their shade and lamps their light.
      world.yard.group.add(lawn(world.yard), glows(world.yard));
      world.yard.letter();
      world.magic = new Magic(world.stage, world.paints, small);
      await world.magic.ready((x, z) => world.stage.floor(x, z, terrain(x, z) + 0.5));
      world.furnish(opened);
      world.advance(0.016);
      await world.renderer.compileAsync(world.scene, world.camera);
      return world;
    } catch (error) { world.dispose(); throw error; }
  }

  private constructor(readonly canvas: HTMLCanvasElement, private small: boolean) {
    // Throws where there is no real graphics chip, and the screen says so.
    this.renderer = new WebGLRenderer({ canvas, antialias: true, failIfMajorPerformanceCaveat: true, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.16;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    // Only what never moves casts a real shadow, so one drawing of them is enough.
    this.renderer.shadowMap.autoUpdate = false;
    this.lights = new PMREMGenerator(this.renderer);
    this.paints = paint();
    this.yard = new Yard(this.paints, this.paints, this.stage);
    this.hero.size = 1;
    this.hero.homeward = false;
    this.hero.ground = () => this.me.at.y;
    this.outfit = new Outfit(this.hero, this.paints);
    const light = (color: string) => new MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false });
    this.orb = new Mesh(new SphereGeometry(0.17, 14, 10), light("#fff2b0"));
    this.fly = new Mesh(new SphereGeometry(0.16, 12, 8), light("#d8ff7a"));
    this.aimRing = new Mesh(new RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), light("#ffffff"));
    this.tapRing = new Mesh(new RingGeometry(0.42, 0.6, 32).rotateX(-Math.PI / 2), light("#ffffff"));
    const gem = new Kit();
    gem.add(starGeometry(0.34, 0.14), { color: "#ffd23f", of: "plain" });
    this.spotGem = gem.mesh(new MeshBasicMaterial({ color: "#ffd84a", toneMapped: false }));
    for (const mesh of [this.orb, this.fly, this.aimRing, this.tapRing, this.spotGem]) mesh.visible = false;
    this.scene.add(this.hero.root, sparks.mesh, this.orb, this.fly, this.aimRing, this.tapRing, this.spotGem);
  }
  private async settle(info: (typeof FOLK)[number], i: number) {
    const toy = new Toy(i * 1.7);
    toy.size = 0.92;
    toy.homeward = false;
    toy.ground = (x, z) => this.stage.floor(x, z, terrain(x, z) + 0.5);
    await toy.become(info.name);
    const outfit = new Outfit(toy, this.paints);
    await outfit.fit(info.name, info.look);
    toy.snap(info.x, info.z, Math.PI * (i % 2));
    const folk: Folk = { toy, outfit, who: info.who, says: info.says, said: 0, home: new Vector3(info.x, 0, info.z), r: info.r, wait: i * 0.7, held: false, thing: null! };
    folk.thing = {
      root: toy.root, r: 0.6, tall: toy.tall * toy.size, kind: "wizard", hit: () => { toy.jump(1); playSound("boing", 1.2); },
      pose: (lift, turn = 0, tilt = 0, size = 1) => {
        if (lift === undefined) { if (folk.held) { folk.held = false; toy.size = 0.92; toy.letGo(toy.at.x, toy.at.z, toy.heading); folk.wait = 1; } return; }
        folk.held = true;
        toy.size = 0.92 * size;
        toy.carry(put3.copy(base(folk.thing)).setY(base(folk.thing).y + lift), spinner.setFromAxisAngle(UP, toy.heading + turn).multiply(leaner.setFromAxisAngle(AHEAD, tilt)), 1, lift > 0.05 ? "jump" : "stand");
      },
    };
    this.folk.push(folk);
    this.scene.add(toy.root);
  }

  private furnish(opened: string[]) {
    const dome = (this.dome = sky());
    const room = new Scene();
    const inside = dome.clone();
    const bulb = new Mesh(new SphereGeometry(16, 12, 8), new MeshBasicMaterial({ color: new Color("#ffe2b0").multiplyScalar(9) }));
    bulb.position.copy(SUNWARD).setLength(120);
    const under = new Mesh(new SphereGeometry(390, 16, 8, 0, TAU, Math.PI / 2, Math.PI / 2), new MeshBasicMaterial({ color: "#8f9a72", side: DoubleSide }));
    room.add(inside, bulb, under);
    night.value = 0;
    this.scene.environment = this.lights.fromScene(room, 0.02, 1, 420).texture;
    this.scene.environmentIntensity = 0.62;
    for (const { geometry, material } of [bulb, under]) { geometry.dispose(); (material as Material).dispose(); }
    this.scene.fog = this.fog;
    const { sun } = this;
    sun.position.copy(SUNWARD).multiplyScalar(180);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(this.small ? 2048 : 3072);
    Object.assign(sun.shadow.camera, { left: -105, right: 105, top: 100, bottom: -92, near: 20, far: 340 });
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.09;
    sun.shadow.radius = 2;
    this.scene.add(dome, sun, this.sky, this.yard.group, this.magic.group);
    this.renderer.shadowMap.needsUpdate = true;

    /* Little round creatures who hop about */
    for (const [i, [x, z, color]] of ([[44, 40, "#ff9ec8"], [54, 40, "#9adf5f"], [48, 50, "#ffd75a"], [12.4, -32, "#8fd0ff"], [68, -22, "#c79bff"], [-30, 40, "#ffb27a"]] as const).entries()) {
      const kit = new Kit();
      kit.ball({ color, of: "snow", at: [0, 0.48, 0], size: [0.52, 0.48, 0.5] }, 18).ball({ color: "#fff6ea", of: "plain", at: [0, 0.4, 0.14], size: [0.38, 0.33, 0.4] }, 14);
      for (const s of [-1, 1]) kit.ball({ color: "#ffffff", of: "gloss", at: [s * 0.17, 0.64, 0.42], size: [0.12, 0.14, 0.08] }, 12).ball({ color: "#2a2038", of: "gloss", at: [s * 0.16, 0.64, 0.49], size: [0.06, 0.08, 0.04] }, 10).ball({ color, of: "snow", at: [s * 0.26, 0.06, 0.12], size: [0.17, 0.1, 0.23] }, 10).add(starGeometry(0.1, 0.04), { color: GOLD, at: [s * 0.24, 1.18, -0.05] }).bar([s * 0.14, 0.86, 0], [s * 0.24, 1.12, -0.05], 0.022, { color });
      kit.ring(0.1, 0.02, { color: "#2a2038", at: [0, 0.5, 0.51], turn: [0, 0, Math.PI] }, Math.PI, 10, 5);
      const root = this.yard.piece(kit, [x, terrain(x, z), z], i);
      const thing: Thing = { root, r: 0.55, tall: 1.1, kind: "creature", hit: () => playSound("hop", 1.4) };
      this.places.things.push(thing);
      this.critters.push({ root, thing, home: new Vector3(x, 0, z), from: root.position.clone(), to: root.position.clone(), t: 1, wait: i });
    }
    this.folk.forEach(({ thing }) => this.places.things.push(thing));
    const { wavy } = this.places;
    this.places.things.push({ root: wavy.root, r: 1.1, tall: 3.2, kind: "creature", hit: () => { this.squirt = 1.6; playSound("splash", 1.1); playSound("roar", 1.8); }, pose: () => {} });
    this.game = new BubbleGame(this.magic.dust);
    this.places.things.push(...this.game.things);
    this.hunt = new StarHunt(this.stage, this.magic.dust, this.places.spots);
    this.scene.add(this.game.group, this.hunt.mesh);

    /* Gold rings in the sky, a flight around the castle */
    const path = new CatmullRomCurve3([[0, 14, 20], [26, 19, -2], [38, 24, -34], [24, 30, -72], [-2, 33, -86], [-32, 34, -68], [-40, 26, -34], [-52, 14, -4], [-34, 11, 26], [-12, 12, 42]].map(([x, y, z]) => new Vector3(x, y, z)), true);
    for (let i = 0; i < RINGS; i++) {
      const at = path.getPoint(i / RINGS);
      const kit = new Kit();
      kit.ring(2.3, 0.17, { color: "#ffd23f", of: "plain" }, TAU, 32, 6);
      for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; kit.add(starGeometry(0.5, 0.18), { color: "#fff0a0", of: "plain", at: [Math.sin(a) * 2.3, Math.cos(a) * 2.3, 0] }); }
      const root = new Group();
      root.add(kit.mesh(new MeshBasicMaterial({ vertexColors: true, toneMapped: false })));
      root.position.copy(at);
      root.lookAt(at.clone().add(path.getTangent(i / RINGS)));
      root.visible = false;
      this.scene.add(root);
      this.rings.push({ root, at, got: false, pop: 0 });
    }
    this.know(opened, true);
    this.me.at.y = this.stage.floor(START.x, START.z, 5);
    this.hero.snap(START.x, START.z, Math.PI);
    this.hero.jump(2, true);
    this.moveChest(0);
    /* What is small sleeps while nobody is near enough to see it */
    const nap = (root: Object3D, far: number, at = () => root.position) => { const meshes: Object3D[] = []; root.traverse((o) => { if ((o as Mesh).isMesh) meshes.push(o); }); this.naps.push({ at, far, meshes, on: true }); };
    for (const { root, tall, kind } of this.places.things) if (kind !== "bubble") nap(root, clamp(tall * 36, 44, 72));
    for (const { root } of this.places.treasures.values()) nap(root, 62);
    nap(this.places.dragon.root, 130);
    for (const root of this.places.small) nap(root, 58);
    for (const { meshes, far } of this.yard.details) { const { center } = new Box3().setFromObject(meshes[0]).getBoundingSphere(new Sphere()); this.naps.push({ at: () => center, far, meshes, on: true }); }
    // The pictures of the buildings live on the graphics chip. The second copy is not needed any more.
    this.yard.group.updateMatrixWorld(true);
    this.yard.group.traverse((o) => {
      const mesh = o as InstancedMesh;
      if (!mesh.isMesh || mesh.isInstancedMesh) return;
      const { geometry } = mesh;
      geometry.computeBoundingSphere();
      if (!mesh.renderOrder && !(mesh.material as Material).transparent) this.layers.push({ mesh, center: geometry.boundingSphere!.center.clone().applyMatrix4(mesh.matrixWorld), r: geometry.boundingSphere!.radius * 0.6 });
      for (const part of [...Object.values(geometry.attributes), geometry.index]) (part as BufferAttribute | null)?.onUpload(forget);
    });
  }

  /* ---- What the screen asks for ------------------------------------------------------- */
  arrange(frame: WizardFrame, pixelRatio: number) {
    this.frame = frame;
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(frame.width, frame.height, false);
    this.camera.aspect = frame.width / frame.height;
  }
  /** The pad and the arrow keys: x to the right and y ahead, as the child sees it. */
  steer(x: number, y: number) {
    const { input } = this;
    input.x = x;
    input.y = y;
    if (!x && !y) { this.about = null; return; }
    const off = Math.atan2(x, y);
    if (Math.abs(off) < FRONT) this.about = null;
    else if (Math.abs(off) > BACK && this.about === null) this.about = this.yaw - off;
    this.goal = this.after = null;
    if (!this.walked) { this.walked = true; this.onEvent({ type: "walk" }); }
  }
  /** Up or down on the broom: 1, -1, or 0 to keep this height. */
  climb(way: number) { this.input.up = way; }
  turn(dx: number, dy = 0) {
    this.yaw -= dx * 0.0055;
    this.tilt = clamp(this.tilt + dy * 0.0032, -0.35, 0.55);
    this.spin = 0;
    this.looking = LOOKING;
    if (!this.goal && this.about === null) this.behind = null;
    if (!this.looked) { this.looked = true; this.onEvent({ type: "look" }); }
  }
  hold(on: boolean) { this.holding = on; }
  choose(spell: SpellId) { this.spell = spell; }
  dress(look: WizardLook) { this.outfit.dress(look); this.broomTop = BROOM_SPEED[look.broom] ?? 11; }
  private broomTop = 11;
  /** Shows the child from the front, to try things on. */
  mirror(on: boolean) { this.dressing = on; this.faceFrom = null; this.fresh = true; if (on) { this.goal = null; if (this.me.flying) this.land(true); } this.lean(false); }
  /** Stands the broom beside the child, to look at. */
  lean(on: boolean) { const { broom } = this.outfit; broom.visible = on; broom.position.set(-0.92, 1.42, 0.05); broom.rotation.set(-1.45, 0, 0); }
  flourish(id: SpellId) { const { color, light } = spellOf(id); this.outfit.cast(light); this.magic.dust.burst(this.outfit.tip(new Vector3()), [color, light, "#ffffff"], 40, 2.6, 0.09, 1.1); playSound("cast"); }
  /** Holds the view steady for a child who asked for less motion. */
  steady(on: boolean) { this.still = on; this.calm = on ? 0.6 : 1; }
  /** Thins the grass for a device that is falling behind. */
  thin() { this.meadow.thin(); }
  get status(): WizardStatus {
    return { spot: this.act || this.me.flying || !this.spotNow ? null : { id: this.spotNow.id, label: this.spotNow.label }, flying: this.me.flying, ready: this.rest > 0 ? 1 - this.rest / this.restFor : 1, night: this.darkness > 0, riding: !!this.act, game: this.game.left > 0 ? { left: Math.ceil(this.game.left), score: this.game.score } : null };
  }

  /** Gets on the broom, or down from it. */
  broom() {
    const { me } = this;
    if (this.act) return;
    if (me.flying) { this.land(); return; }
    me.flying = true;
    me.air = false;
    me.up = 5;
    this.goal = this.after = null;
    this.outfit.broom.visible = true;
    this.outfit.broom.rotation.set(0, 0, 0);
    playSound("whoosh", 1.2);
    this.magic.dust.burst(me.at.clone().setY(me.at.y + 0.5), ["#ffe9a8", "#ffffff"], 24, 4);
    if (!this.flown) { this.flown = true; this.onEvent({ type: "fly" }); }
  }
  private land(now = false) {
    const { me, stage } = this;
    const floor = stage.floor(me.at.x, me.at.z, me.at.y);
    const deck = floor > terrain(me.at.x, me.at.z) + 0.3;
    if (!now && ((shore(me.at.x, me.at.z) < 0.6 && !deck) || stage.top(me.at.x, me.at.z, BODY) > floor + 0.5)) { this.onEvent({ type: "note", text: "Fly over the grass to land." }); playSound("wrong", 1.3); return; }
    me.flying = false;
    me.air = true;
    me.up = Math.min(0, me.up);
    this.outfit.broom.visible = false;
    this.hero.letGo(me.at.x, me.at.z, me.yaw);
    playSound("whoosh", 0.9);
  }

  /** Casts the spell the child has chosen. */
  cast(at?: Thing | Vector3) {
    if (this.rest > 0 || (this.act && !this.act.far) || this.dressing) return false;
    const spell = spellOf(this.spell);
    const { me, hero, magic } = this;
    this.rest = this.restFor = this.game.left > 0 ? 0.26 : spell.rest;
    this.outfit.cast(spell.light);
    playSound("cast", 0.92 + Math.random() * 0.2);
    this.onEvent({ type: "cast", spell: spell.id });
    const from = this.outfit.tip(new Vector3());
    magic.dust.burst(from, [spell.color, spell.light], 14, 2.6, 0.08, 0.6);
    if (spell.aims) {
      const thing = at instanceof Vector3 ? null : at ?? this.aimed;
      let to: Vector3;
      if (thing) to = base(thing).clone();
      else if (at instanceof Vector3) to = at.clone();
      else {
        const reach = me.flying ? 15 : 9;
        const p = { x: me.at.x - Math.sin(this.yaw) * reach, z: me.at.z - Math.cos(this.yaw) * reach };
        to = new Vector3(p.x, Math.max(WATER, this.stage.floor(p.x, p.z, me.at.y)), p.z);
      }
      // Turns to face what the spell is for.
      if (!me.flying && !me.air && me.speed < 1) { me.yaw = Math.atan2(to.x - me.at.x, to.z - me.at.z); hero.snap(me.at.x, me.at.z, me.yaw); }
      magic.shoot(from, to, thing, spell.id);
      return true;
    }
    this.wonder(spell.id);
    return true;
  }
  /** Spells for the child, or for everybody around. */
  private wonder(id: SpellId) {
    const { me, hero, magic } = this;
    const mid = me.at.clone().setY(me.at.y + 1);
    const { color, light } = spellOf(id);
    magic.dust.burst(mid, [color, light, "#ffffff"], 34, 5, 0.12, 1.1, 0);
    if (id === "glow") {
      this.glow = 16;
      playSound("star");
      for (const thing of this.places.things) if (thing.kind === "lamp" && base(thing).distanceTo(me.at) < 24) thing.hit?.();
    } else if (id === "dance") { this.glee = 7; playSound("win"); hero.jump(9); }
    else if (id === "giant" || id === "tiny") {
      const same = this.wantSize === (id === "giant" ? 2.7 : 0.38);
      this.wantSize = same ? 1 : id === "giant" ? 2.7 : 0.38;
      this.sizeLeft = 16;
      playSound(id === "giant" ? "gate" : "poof", id === "giant" ? 0.85 : 1.4);
    } else if (id === "fireworks") magic.fireworks(me.at);
    else if (id === "dragon") magic.dragon();
    else if (id === "butterflies") magic.butterflies();
    else if (id === "leap") { if (!me.flying) { me.air = true; me.up = 19; hero.jump(1); playSound("boing", 0.8); } }
    else if (id === "moon") { this.darkness = this.darkness ? 0 : 1; playSound("gate", 0.85); }
  }

  /** Uses what is close by. */
  use(id = this.spotNow?.id) {
    const spot = this.places.spots.find((s) => s.id === id);
    if (!spot || this.act || this.me.flying) return;
    this.goal = this.after = null;
    if (id!.startsWith("shop-")) { playSound("gate"); this.onEvent({ type: "shop", tab: id!.slice(5) as "spell" }); return; }
    if (this.places.treasures.has(id!)) { this.onEvent({ type: "treasure", id: id! }); return; }
    if (id === "dragon") { this.ride(); return; }
    if (id === "lift" || id === "drop") { this.lift(id === "lift"); return; }
    if (id === "scope") { this.gaze(); return; }
    if (id === "wavy") { this.swim(); return; }
    const gate = GATES.find((g) => g.id === id);
    if (gate) { this.whisk(GATES.find((g) => g.id === gate.to)!.at); return; }
    this.places.wake(id!);
    this.outfit.cast("#fff2b0");
    this.hero.jump(1);
    if (id === "bubbles") { this.game.start(); playSound("quizStart"); playSound("bubbles"); this.onEvent({ type: "note", text: "Pop the bubbles with your wand!" }); }
    if (id === "tree") { this.magic.butterflies(); this.magic.dust.burst(spot.mid.clone().setY(spot.mid.y + 3), ["#ffb0dc", "#ffe07a", "#ffffff"], 90, 7, 0.16, 2.4, 1.2); }
    if (id === "rocket") for (let i = 0; i < 3; i++) setTimeout(() => { if (!this.closed) this.magic.fireworks(spot.at.clone().setY(spot.at.y - 2)); }, 500 + i * 1500);
    if (id!.startsWith("pot-")) this.sip(id!);
    if (id === "well") { playSound("star"); this.magic.dust.burst(spot.mid, ["#6fe0ff", "#ffffff", "#ffe07a"], 50, 5, 0.12, 1.4, -1); [() => this.magic.butterflies(), () => this.magic.fireworks(this.me.at), () => { this.glee = 6; }][Math.floor(Math.random() * 3)](); }
  }
  /** What a spoonful of potion does. Nobody knows before. */
  private sip(id: string) {
    const { me } = this;
    this.magic.dust.burst(me.at.clone().setY(me.at.y + 1.2), ["#ffffff", ...PARTY], 40, 5, 0.12, 1.2, -1);
    if (id === "pot-0") {
      this.wantSize = this.wantSize > 1 || (this.wantSize === 1 && Math.random() < 0.5) ? 0.38 : 2.4;
      this.sizeLeft = 14;
      playSound(this.wantSize > 1 ? "gate" : "poof", this.wantSize > 1 ? 0.85 : 1.4);
      this.onEvent({ type: "note", text: this.wantSize > 1 ? "Whoa! You are a giant!" : "Oh! You are tiny!" });
    } else if (id === "pot-1") { this.fizz = 12; this.glee = 7; playSound("bubbles", 1.3); this.onEvent({ type: "note", text: "Hic! Bubbles come out of your hat!" }); }
    else { this.spring = 14; playSound("boing", 1.2); this.onEvent({ type: "note", text: "Boing! Walk around to bounce!" }); }
  }
  /** What the child has opened: lids, crystals and the pet that comes with them. */
  know(opened: string[], now = false) {
    this.opened = opened;
    for (const [id, treasure] of this.places.treasures) if (id !== WANDERER.id) treasure.open(opened.includes(id), now);
    this.places.crystals(crystals(opened));
    const pet = petOf(opened);
    if (pet && this.pet?.id !== pet.id) void this.adopt(pet.id);
  }
  /** A treasure springs open. */
  reveal(id: string) {
    const treasure = this.places.treasures.get(id);
    if (!treasure) return;
    const { root } = treasure;
    treasure.open(true);
    const mid = root.position.clone().setY(root.position.y + 1.1);
    this.magic.dust.burst(mid, PARTY, 90, 8, 0.15, 1.6);
    sparks.burst(mid, PARTY, 40, 6, 0.1);
    this.hero.jump(3, true);
    playSound("chest");
    if (id === WANDERER.id) setTimeout(() => { if (!this.closed) { this.magic.dust.burst(mid, ["#c79bff", "#ffffff"], 40, 5); playSound("poof"); this.moveChest(this.wander + 1); } }, 5200);
  }
  private moveChest(n: number) {
    this.wander = n;
    const [x, z, yaw] = WANDER[n % WANDER.length];
    const chest = this.places.treasures.get(WANDERER.id)!;
    const spot = this.places.spots.find((s) => s.id === WANDERER.id)!;
    chest.root.position.set(x, terrain(x, z), z);
    chest.root.rotation.y = yaw;
    chest.open(false, true);
    spot.at.copy(chest.root.position);
    spot.mid.copy(spot.at).setY(spot.at.y + 1);
  }
  refuse(id: string) { this.places.treasures.get(id)?.shake(); }

  /** Sends the firefly ahead to a place, along the paths. */
  show(id: string | null) {
    if (!id) { this.guide = null; return; }
    const info = TREASURES.find((t) => t.id === id);
    const spot = this.places.spots.find((s) => s.id === id);
    if (!spot) return;
    const goal = spot.at.clone();
    // The book at the top of the tower is reached by the ring of light.
    if (info?.y && this.me.at.y < info.y - 4) goal.copy(this.places.spots.find((s) => s.id === "lift")!.at);
    const { me } = this;
    this.guide = { goal, path: route(me.at, goal), at: this.guide?.at ?? me.at.clone().setY(me.at.y + 1.6), id };
    playSound("star", 1.3);
  }

  private async adopt(id: string) {
    this.pet?.root.removeFromParent();
    const root = new Group();
    this.pet = { root, toy: null, id };
    if (id === "hatchling") {
      const toy = new Toy(3);
      toy.homeward = false;
      await toy.become("dragon-ember");
      if (this.closed || this.pet.root !== root) return;
      toy.size = 0.5;
      this.pet.toy = toy;
      root.add(toy.root);
    } else {
      const kit = new Kit();
      kit.cone(0.3, 0.3, { color: "#6245b5", of: "gloss", at: [0, 0.42, 0] }, 8).ring(0.2, 0.025, { color: GOLD, at: [0, 0.27, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 16, 5).ring(0.2, 0.025, { color: GOLD, at: [0, -0.2, 0], turn: [Math.PI / 2, 0, 0] }, TAU, 16, 5).add(starGeometry(0.09, 0.04), { color: GOLD, at: [0, 0.64, 0] });
      const body = new Kit();
      body.ball({ color: GLOW, top: "#fffbe0", of: "plain", at: [0, 0.03, 0], size: [0.23, 0.26, 0.23] }, 14);
      for (const s of [-1, 1]) body.ball({ color: "#3a2a4a", of: "plain", at: [s * 0.08, 0.07, 0.2], size: [0.032, 0.045, 0.03] }, 8);
      root.add(kit.mesh(this.paints), body.mesh(new MeshBasicMaterial({ vertexColors: true, toneMapped: false })));
    }
    root.position.copy(this.petAt);
    this.scene.add(root);
  }

  /* ---- Rides ---- */
  private begin(seconds: number, far: number, run: Act["run"], end: Act["end"]) { this.goal = this.after = null; this.act = { t: 0, seconds, run, end, far }; }
  private ride() {
    const { dragon } = this.places;
    const home = dragon.root.position.clone();
    const yaw = dragon.root.rotation.y;
    const path = new CatmullRomCurve3([[home.x, home.y, home.z], [-54, 9, 58], [-22, 17, 64], [16, 20, 44], [44, 21, 22], [62, 25, -22], [34, 32, -66], [0, 38, -84], [-34, 37, -62], [-30, 24, -20], [-52, 9, -4], [-74, 13, 20], [-80, 9, 44], [home.x, home.y, home.z]].map(([x, y, z]) => new Vector3(x, y, z)));
    playSound("roar", 1.15);
    this.begin(27, 1.75, (t, dt) => {
      const u = smooth(0, 1, t) * 0.35 + t * 0.65;
      const at = path.getPointAt(u);
      const way = path.getTangentAt(Math.min(0.999, u));
      const flat = Math.atan2(way.x, way.z);
      const ends = Math.min(1, t * 14, (1 - t) * 14);
      const want = yaw + turnTo(yaw, flat) * ends;
      const now = dragon.root.rotation.y;
      const off = turnTo(now, want);
      dragon.root.position.copy(at);
      dragon.root.rotation.set(-way.y * 0.55 * ends, now + off * (1 - Math.exp(-5 * dt)), clamp(-off * 1.6, -0.5, 0.5), "YXZ");
      this.beat = ends;
      dragon.root.updateMatrixWorld();
      const seat = put3.set(0, 2.98, 0.45).applyMatrix4(dragon.root.matrixWorld);
      this.me.at.copy(seat);
      this.me.yaw = dragon.root.rotation.y;
      this.hero.carry(seat, dragon.root.quaternion, 1 + Math.sin(this.time * 5) * 0.03);
      if (this.looking <= 0) { this.behind = this.me.yaw + Math.PI; this.spinTop = TOWARD; }
      if (t > 0.05 && Math.random() < dt * 14) this.magic.dust.add(at, "#ffd27a", 0.14, 1.4, 1.4, 1);
      if (Math.abs(t - 0.5) < dt / 40) playSound("roar", 1.3);
    }, () => {
      dragon.root.position.copy(home);
      dragon.root.rotation.set(0, yaw, 0);
      this.beat = 0;
      this.drop(-61, 47);
    });
  }
  /** Once around the lake on the back of its dragon, with a leap over the bridge. */
  private swim() {
    const { me } = this;
    playSound("splash");
    playSound("roar", 1.6);
    this.swimming = 0;
    this.begin(21, 1.5, (t, dt) => {
      this.swimming = smooth(0, 1, t) * 0.3 + t * 0.7;
      this.lakeLife(0, this.time);
      const seat = put3.copy(this.back).setY(this.back.y + 0.62);
      me.at.copy(seat);
      me.yaw = this.places.wavy.root.rotation.y;
      this.hero.carry(seat, this.places.wavy.root.quaternion, 1 + Math.sin(this.time * 5) * 0.03);
      if (this.looking <= 0) { this.behind = me.yaw + Math.PI; this.spinTop = TOWARD; }
      if (Math.random() < dt * 30 && this.back.y < 0.6) this.magic.dust.add(put3.copy(this.back).setY(WATER + 0.2), "#e2f8ff", 0.13, 0.8, 2.6, 6);
    }, () => { this.swimming = -1; me.yaw = Math.PI / 2; this.drop(DOCK.x, DOCK.z); });
  }
  private swimming = -1;
  private back = new Vector3();
  private squirt = 0;
  private wet = false;
  /** The lake dragon waits at its stone, or swims with somebody on its back. */
  private lakeLife(dt: number, time: number) {
    const { wavy } = this.places;
    const u = this.swimming;
    const at = (v: number, to: Vector3) => {
      const k = u < 0 ? 0 : v;
      LAKE.getPointAt(((k % 1) + 1) % 1, to);
      // Over the bridge in one leap.
      const leap = u < 0 ? 0 : Math.max(0, 1 - Math.abs(k - LEAP) / 0.07);
      to.y = WATER + 0.1 + Math.sin(Math.min(1, leap) * Math.PI * 0.5) * 4.6 * (leap > 0 ? 1 : 0);
      return to;
    };
    if (u < 0) {
      // Turned toward the shore, a little restless.
      wavy.root.position.set(DOCK.x - 5.4, WATER + 0.05 + Math.sin(time * 1.4) * 0.08, DOCK.z);
      wavy.root.rotation.set(0, Math.PI / 2 + Math.sin(time * 0.5) * 0.2, 0, "YXZ");
      for (let i = 0; i < 4; i++) wavy.humps.setMatrixAt(i, placer.makeRotationY(Math.PI / 2 + Math.sin(time * 0.5 - i) * 0.25).scale(put3.setScalar(1 - i * 0.17)).setPosition(DOCK.x - 6.9 - i * 1.55, WATER + 0.02 - i * 0.1 + Math.sin(time * 1.6 - i * 1.1) * 0.16, DOCK.z + Math.sin(time * 0.5 - i * 0.8) * 0.5));
    } else {
      at(u, wavy.root.position);
      const next = at(Math.min(1, u + 0.006), mid);
      const flat = Math.atan2(next.x - wavy.root.position.x, next.z - wavy.root.position.z);
      const rise = Math.atan2(next.y - wavy.root.position.y, Math.hypot(next.x - wavy.root.position.x, next.z - wavy.root.position.z) || 1);
      if (u < 0.994) wavy.root.rotation.set(-rise * 0.7, flat, 0, "YXZ");
      for (let i = 0; i < 4; i++) {
        const here = at(u - 0.013 * (i + 1), mid);
        here.y += Math.sin(time * 5 - i * 1.3) * 0.1 - i * 0.05;
        if (!i) this.back.copy(here);
        const front = at(u - 0.013 * (i + 1) + 0.006, put3);
        placer.makeRotationY(Math.atan2(front.x - here.x, front.z - here.z)).scale(leanAt.setScalar(1 - i * 0.17)).setPosition(here);
        wavy.humps.setMatrixAt(i, placer);
      }
      const high = wavy.root.position.y > WATER + 0.6;
      if (high !== this.wet) { this.wet = high; playSound(high ? "whoosh" : "splash"); for (let i = 0; i < 40; i++) this.magic.dust.add(mid.copy(wavy.root.position).setY(WATER + 0.2), "#e2f8ff", 0.2, 1.1, 5, 9, SPOUT); }
    }
    wavy.humps.instanceMatrix.needsUpdate = true;
    wavy.neck.rotation.set(Math.sin(time * 1.1) * 0.05, Math.sin(time * 0.7) * 0.14, 0);
    // Now and then, and for everybody who says hello with a spell, a fountain.
    if (this.squirt > 0) {
      this.squirt -= dt;
      const nose = mid.set(0, 2.9, 1.5).applyMatrix4(wavy.root.matrixWorld);
      for (let i = 0; i < 3; i++) this.magic.dust.add(nose, i ? "#bfeeff" : "#ffffff", 0.13, 1.1, 1.2, 9, SPOUT);
    } else if (u < 0 && Math.random() < dt * 0.06 && this.me.at.distanceTo(wavy.root.position) < 34) { this.squirt = 1.2; playSound("splash", 1.2); }
  }
  /** Through the sky in an arc of stars, from one ring of light to another. */
  private whisk(to: Vector3) {
    const { me } = this;
    const from = me.at.clone();
    const far = from.distanceTo(to);
    playSound("rocket", 1.5);
    this.begin(1.9 + far * 0.035, 1.3, (t) => {
      const u = smooth(0, 1, t);
      const rise = to.y > from.y ? 1 - (1 - u) ** 2.2 : 1 - u ** 2.6;
      const at = put3.set(from.x + (to.x - from.x) * u ** 1.25, Math.min(from.y, to.y) + Math.abs(to.y - from.y) * rise + Math.sin(t * Math.PI) * (3 + far * 0.07), from.z + (to.z - from.z) * u ** 1.25);
      me.at.copy(at);
      this.behind = Math.atan2(from.x - to.x, from.z - to.z);
      this.spinTop = TOWARD;
      this.hero.carry(at, spinner.setFromAxisAngle(UP, t * TAU * 3), 1.05, "jump");
      for (let i = 0; i < 2; i++) this.magic.dust.add(new Vector3(at.x + Math.sin(this.time * 9 + i * 3) * 0.8, at.y + 0.3, at.z + Math.cos(this.time * 9 + i * 3) * 0.8), i ? "#ffb3ea" : "#fff2b0", 0.13, 1.4, 0.6, 1);
    }, () => { this.drop(to.x, to.z, to.y); this.magic.dust.burst(to, ["#ffb3ea", "#ffffff"], 30, 5); });
  }
  private beat = 0;
  private drop(x: number, z: number, y = terrain(x, z)) {
    const { me, hero } = this;
    me.at.set(x, y, z);
    me.up = 0;
    me.air = false;
    hero.letGo(x, z, me.yaw);
    hero.jump(2);
  }
  private lift(up: boolean) {
    const { places } = this;
    const [from, to] = [this.me.at.clone(), places.spots.find((s) => s.id === (up ? "drop" : "lift"))!.at];
    playSound("rocket", 1.4);
    // Around the outside of the balcony, not through it.
    const out = new Vector3(LANTERN.x + 5.2, 0, LANTERN.z + 7.4);
    const ground = up ? from : to;
    const high = up ? to : from;
    this.begin(4.2, 1.25, (t) => {
      const u = smooth(0, 1, up ? t : 1 - t);
      const rise = smooth(0.1, 0.72, u);
      const at = put3.set(0, 0, 0);
      const over = smooth(0.72, 1, u);
      const side = smooth(0, 0.18, u);
      at.x = ground.x + (out.x - ground.x) * side + (high.x - out.x) * over;
      at.z = ground.z + (out.z - ground.z) * side + (high.z - out.z) * over;
      at.y = ground.y + (high.y + 1.6 - ground.y) * rise - 1.6 * over;
      const spin = this.time * 3.2 * Math.min(1, Math.min(t, 1 - t) * 8);
      this.me.at.copy(at);
      this.hero.carry(at, spinner.setFromAxisAngle(UP, spin), 1.05, "jump");
      for (let i = 0; i < 2; i++) this.magic.dust.add(new Vector3(at.x + Math.sin(this.time * 9 + i * 3) * 0.9, at.y + 0.3, at.z + Math.cos(this.time * 9 + i * 3) * 0.9), i ? "#8ff0ff" : "#ffffff", 0.1, 1.2, 0.5, 1);
    }, () => { this.me.yaw = up ? 0.8 : 0; this.drop(to.x, to.z, to.y); });
  }
  private gaze() {
    const spot = this.places.spots.find((s) => s.id === "scope")!;
    const { at } = this.me;
    const stand = at.clone();
    const was = this.darkness;
    playSound("star", 0.8);
    this.begin(7, 0, (t) => {
      this.darkness = t < 0.92 ? 1 : was;
      this.zoom = smooth(0, 0.18, t) * (1 - smooth(0.88, 1, t));
      this.hero.carry(stand, spinner.setFromAxisAngle(UP, Math.atan2(spot.mid.x - stand.x, spot.mid.z - stand.z)), 1, "stand");
      if (Math.random() < 0.06) { const a = 2.45 + Math.random() * 0.5; const from = new Vector3(Math.sin(a) * 90, 70 + Math.random() * 20, Math.cos(a) * 90); for (let i = 0; i < 9; i++) this.magic.dust.add(from.clone().add(new Vector3(-i * 0.5, i * 0.35, 0)), "#ffffff", 0.7 - i * 0.05, 1.1, 0.2, 0, new Vector3(22, -14, 0)); }
    }, () => { this.zoom = 0; this.darkness = was; this.drop(stand.x, stand.z, stand.y); });
  }
  private zoom = 0;

  /* ---- Tapping ---- */
  tap(x: number, y: number) {
    const { frame, camera, me } = this;
    if (this.act) { if (this.act.t > 0.12 && this.act.far) this.act.t = Math.max(this.act.t, 0.93); return; }
    if (this.dressing) return;
    const ray = caster;
    ray.setFromCamera(new Vector2((x / frame.width) * 2 - 1, 1 - (y / frame.height) * 2), camera);
    const { ray: line } = ray;
    let ground: Vector3 | null = null;
    // Walks along the line until it is under the floor.
    for (let d = 1.5; d < 90; d += 0.35 + d * 0.012) {
      line.at(d, put3);
      if (put3.y < this.stage.floor(put3.x, put3.z, put3.y + 0.6)) { ground = put3.clone(); break; }
    }
    const far = ground ? ground.distanceTo(line.origin) + 2 : 60;
    let best: { d: number; go: () => void } | null = null;
    const offer = (mid: Vector3, size: number, go: () => void) => {
      const along = put3.copy(mid).sub(line.origin).dot(line.direction);
      if (along < 1 || along > far) return;
      const miss = line.distanceToPoint(mid) / size;
      if (miss < 1.05 && (!best || along * (0.7 + miss) < best.d)) best = { d: along * (0.7 + miss), go };
    };
    if (!me.flying) for (const spot of this.places.spots) offer(spot.mid, spot.size, () => this.visit(spot));
    for (const thing of this.places.things) {
      if (!thing.root.visible) continue;
      offer(mid.copy(base(thing)).setY(base(thing).y + thing.tall / 2), Math.max(0.75, thing.r, thing.tall * 0.55), () => {
        const folk = this.folk.find((f) => f.thing === thing);
        if (folk && base(thing).distanceTo(me.at) < 9 && folk.said < 1) { this.chat(folk); return; }
        this.cast(thing);
      });
    }
    if (best) { (best as { go: () => void }).go(); return; }
    if (!ground || me.flying) { this.cast(ground ?? undefined); return; }
    if (this.input.x || this.input.y) return;
    if (shore(ground.x, ground.z) < 0.4 && this.stage.floor(ground.x, ground.z, ground.y + 0.6) < 0) { this.cast(ground.setY(WATER)); return; }
    this.go(ground, null);
    if (!this.walked) { this.walked = true; this.onEvent({ type: "walk" }); }
    this.tapRing.position.copy(ground).setY(ground.y + 0.12);
    this.tapLeft = 0.8;
    playSound("click");
  }
  private visit(spot: Spot) {
    if (spot.at.distanceTo(this.me.at) < spot.reach) { this.use(spot.id); return; }
    this.go(spot.at.clone(), () => this.use(spot.id), spot.reach * 0.8);
  }
  private near = 0.3;
  private go(to: Vector3, then: (() => void) | null, near = 0.3) { this.goal = to; this.after = then; this.stuck = 0; this.near = near; }
  private chat(folk: Folk) {
    folk.toy.jump(1);
    folk.toy.greet();
    folk.toy.snap(folk.toy.at.x, folk.toy.at.z, Math.atan2(this.me.at.x - folk.toy.at.x, this.me.at.z - folk.toy.at.z));
    folk.wait = 4;
    this.onEvent({ type: "say", who: folk.who, text: folk.says[folk.said % folk.says.length] });
    folk.said++;
    playSound("hop", 1.3);
  }

  /* ---- Time ----------------------------------------------------------------------------- */
  advance(dt: number) {
    const t = (this.time += dt);
    clock.value = t;
    breeze.value = 1;
    this.rest = Math.max(0, this.rest - dt);
    this.glee = Math.max(0, this.glee - dt);
    if (this.sizeLeft > 0 && (this.sizeLeft -= dt) <= 0 && this.wantSize !== 1) { this.wantSize = 1; playSound("poof"); }
    this.size = damp(this.size, this.wantSize, 5, dt);
    this.hero.size = this.size;
    const { me, act, places, magic } = this;
    if (act) {
      act.t = Math.min(1, act.t + dt / act.seconds);
      act.run(act.t, dt);
      if (act.t >= 1) { this.act = null; act.end(); }
    } else if (me.flying) this.soar(dt); else this.walk(dt);
    this.people(dt, t);
    this.hop(dt, t);
    this.dragonLives(dt, t);
    places.advance(t, dt, me.at);
    if (this.swimming < 0) this.lakeLife(dt, t); else this.squirt = Math.max(0, this.squirt - dt);
    this.stars(dt, t);
    this.play(dt, t);
    this.follow(dt, t);
    this.lead(dt, t);
    if ((!act && !me.flying) || this.hero.held) this.hero.update(dt, t, this.eye, true, 30);
    this.outfit.update(dt, t);
    this.aim(dt, t);
    this.evening(dt);
    magic.update(dt, t, me.at);
    sparks.update(dt);
    this.view(dt);
  }
  draw() { this.renderer.render(this.scene, this.camera); }
  /** Nothing much is going on, so half as many pictures are enough. */
  get quiet() { return this.busy <= 0; }

  /** Fallen stars, the bubble game, potions at work, and what sleeps because it is far away. */
  private play(dt: number, time: number) {
    const { me, game, hunt, magic } = this;
    const { input } = this;
    if (this.act || me.flying || me.air || me.speed > 0.1 || input.x || input.y || this.looking > 0 || Math.abs(this.spin) > 0.02 || game.left > 0 || this.rest > 0 || this.guide || this.dressing) this.busy = 1.6; else this.busy -= dt;
    const found = hunt.update(dt, time, me.at, Math.max(0, this.size - 1) * 0.8 + (me.flying ? 0.8 : 0));
    if (found) {
      this.onEvent({ type: "star", count: found });
      this.outfit.cast("#ffe07a");
      if (found === STARS) { this.starry = 240; playSound("win"); magic.dragon(); magic.fireworks(me.at); this.hero.jump(6, true); }
    }
    if (this.starry > 0 && (this.starry -= dt) > 0 && (me.speed > 1 || this.act)) for (let i = 0; i < 2; i++) if (Math.random() < dt * 26) magic.dust.add(put3.copy(me.at).setY(me.at.y + 0.4 + Math.random() * 1.4), PARTY[Math.floor(Math.random() * PARTY.length)], 0.14, 1.5, 0.7, 0.8);
    if (game.update(dt, time) || (game.left > 0 && Math.hypot(me.at.x - BLOWER.x, me.at.z - BLOWER.z) > 36)) {
      game.stop();
      playSound("win");
      if (game.score) magic.fireworks(me.at);
      this.onEvent({ type: "game", score: game.score });
    }
    this.spring = Math.max(0, this.spring - dt);
    if (this.spring > 0 && !me.air && !me.flying && !this.act && me.speed > 0.6) { me.air = true; me.up = 10.5; this.hero.jump(1, Math.random() < 0.3); playSound("boing", 0.95 + Math.random() * 0.35); magic.dust.burst(me.at, PARTY, 10, 3); }
    this.fizz = Math.max(0, this.fizz - dt);
    if (this.fizz > 0 && Math.random() < dt * 22) magic.dust.add(put3.copy(me.at).setY(me.at.y + 1.9 * this.size), ["#bdeeff", "#ffd0ee", "#ffffff"][Math.floor(Math.random() * 3)], 0.15, 1.8, 0.9, -2.4);
    if (--this.nap > 0) return;
    this.nap = 8;
    // What is close is drawn first, so that nothing is painted twice behind it.
    for (const { mesh, center, r } of this.layers) mesh.renderOrder = Math.min(1, Math.max(0, center.distanceTo(this.eye) - r) / 200);
    for (const small of this.naps) {
      const on = small.at().distanceToSquared(this.eye) < small.far ** 2;
      if (on === small.on) continue;
      small.on = on;
      for (const mesh of small.meshes) mesh.layers.mask = on ? 1 : 0;
    }
  }

  /** Which way the child wants to go, as the view sees it: a direction and how hard. */
  private wish() {
    const { input } = this;
    if (!input.x && !input.y) return null;
    const toward = this.about ?? this.yaw - Math.atan2(input.x, input.y);
    this.behind = toward;
    this.spinTop = this.about === null ? CURVE : ABOUT;
    return { x: -Math.sin(toward), z: -Math.cos(toward), push: 0.45 + 0.55 * Math.min(1, Math.hypot(input.x, input.y)) };
  }
  private walk(dt: number) {
    const { me, stage, hero } = this;
    let wish = this.dressing ? null : this.wish();
    if (!wish && this.goal) {
      const [dx, dz] = [this.goal.x - me.at.x, this.goal.z - me.at.z];
      const left = Math.hypot(dx, dz);
      if (left < this.near) { const { after } = this; this.goal = this.after = null; after?.(); if (this.act || !this.goal) { me.speed = 0; } }
      else {
        wish = { x: dx / left, z: dz / left, push: Math.min(1, 0.35 + left * 0.4) };
        if (left > 1.2) { this.behind = Math.atan2(-dx, -dz); this.spinTop = TOWARD; }
      }
    }
    if (this.act) return;
    const quick = WALK * (0.65 + 0.35 * clamp(this.size, 0.5, 2)) * (this.size > 1 ? 1.12 : 1);
    me.speed = damp(me.speed, wish ? quick * wish.push : 0, wish ? 11 : 16, dt);
    if (me.speed < 0.05) me.speed = 0;
    const before = { x: me.at.x, z: me.at.z };
    if (wish) {
      const step = me.speed * dt;
      const body = BODY * clamp(this.size, 0.5, 1.5);
      const next = { x: me.at.x + wish.x * step, z: me.at.z + wish.z * step };
      const free = { ...next };
      stage.keep(next, body, me.at.y);
      // Blocked head on: slides around whichever side is shorter.
      if (Math.hypot(free.x - next.x, free.z - next.z) > step * 0.6) { next.x += -wish.z * step * 0.7; next.z += wish.x * step * 0.7; stage.keep(next, body, me.at.y); }
      me.at.x = next.x;
      me.at.z = next.z;
      const moved = Math.hypot(next.x - before.x, next.z - before.z);
      if (moved > step * 0.2) {
        const way = Math.atan2(next.x - before.x, next.z - before.z);
        me.yaw += turnTo(me.yaw, way) * (1 - Math.exp(-12 * dt));
        if (this.about === null && !this.goal && moved > step * 0.25) this.behind = way + Math.PI;
      }
      if (this.goal) {
        this.stuck += moved < step * 0.35 ? dt * 3 : dt * 0.35;
        if (this.stuck > 2.4) { const { goal, after } = this; this.goal = this.after = null; this.vault(goal, after); }
      }
      me.hop += dt * 2.9 * (me.speed / WALK);
      if (me.hop > 1 && !me.air) { me.hop = 0; playSound("hop", clamp(1.02 / Math.sqrt(this.size), 0.8, 1.45) + Math.random() * 0.1); }
    } else me.hop = 0.7;

    /* Up and down */
    const floor = stage.floor(me.at.x, me.at.z, me.at.y);
    if (!me.air && me.at.y - floor > 0.9) { me.air = true; me.up = 0; }
    if (me.air) {
      me.up = Math.max(-26, me.up - GRAVITY * dt);
      me.at.y += me.up * dt;
      if (me.at.y <= floor && me.up <= 0) {
        me.at.y = floor;
        me.air = false;
        if (me.up < -7) { sparks.burst(me.at.clone().setY(floor + 0.1), ["#ffffff", "#e9dcc0"], 14, 3, 0.11); playSound("hop", 0.8); }
        me.up = 0;
      }
    } else me.at.y = damp(me.at.y, floor, 22, dt);
    // Round places on the ground that answer to feet.
    this.places.pads.forEach((pad, i) => {
      const on = Math.hypot(pad.x - me.at.x, pad.z - me.at.z) < pad.r && me.at.y < pad.y + 1.1 && me.at.y > pad.y - 1;
      if (!on) { this.pads.delete(i); return; }
      if (this.pads.has(i) || (pad.power && me.up > 2)) return;
      this.pads.add(i);
      pad.on();
      if (pad.power) { me.air = true; me.up = pad.power; hero.jump(1, Math.random() < 0.5); this.magic.dust.burst(me.at, PARTY, 16, 3); this.pads.delete(i); } else this.magic.dust.burst(me.at.clone().setY(me.at.y + 0.3), PARTY, 8, 2.4);
    });
    hero.snap(before.x, before.z, me.yaw);
    hero.goTo(me.at.x + (me.at.x - before.x) * 0.4, me.at.z + (me.at.z - before.z) * 0.4);
  }
  /** One great jump over whatever is in the way. */
  private vault(to: Vector3, then: (() => void) | null) {
    const { me } = this;
    const spot = { x: to.x, z: to.z };
    this.stage.keep(spot, BODY, to.y + 0.1);
    const end = new Vector3(spot.x, this.stage.floor(spot.x, spot.z, to.y + 0.6), spot.z);
    const from = me.at.clone();
    const far = from.distanceTo(end);
    playSound("whoosh");
    me.yaw = Math.atan2(end.x - from.x, end.z - from.z);
    this.begin(Math.min(2, 0.7 + far * 0.03), 1, (t) => {
      const at = me.at.lerpVectors(from, end, t);
      at.y += Math.sin(t * Math.PI) * (4 + far * 0.24);
      this.hero.carry(at, spinner.setFromAxisAngle(UP, me.yaw), 1.06, "jump");
    }, () => { this.drop(end.x, end.z, end.y); then?.(); });
  }

  private soar(dt: number) {
    const { me, stage, input } = this;
    const wish = this.wish();
    const top = this.broomTop * (0.75 + 0.25 * clamp(this.size, 0.6, 2));
    me.speed = damp(me.speed, wish ? top * wish.push : 0, wish ? 2.6 : 1.9, dt);
    let off = 0;
    if (wish) { off = turnTo(me.yaw, Math.atan2(wish.x, wish.z)); const turned = off * (1 - Math.exp(-4.6 * dt)); me.yaw += clamp(turned, -3.4 * dt, 3.4 * dt); }
    const next = { x: me.at.x + Math.sin(me.yaw) * me.speed * dt, z: me.at.z + Math.cos(me.yaw) * me.speed * dt };
    const step = Math.hypot(next.x - me.at.x, next.z - me.at.z);
    const from = { x: me.at.x, z: me.at.z };
    const body = 0.75 * clamp(this.size, 0.5, 1.6);
    stage.keep(next, body, me.at.y, true);
    const moved = Math.hypot(next.x - from.x, next.z - from.z);
    // Along a wall the broom turns with it. Head on, it climbs over.
    if (wish && step > 0.01 && moved < step * 0.45) me.up = Math.max(me.up, 6);
    if (moved > 1.4 + step) { next.x = from.x + (next.x - from.x) * 0.2; next.z = from.z + (next.z - from.z) * 0.2; }
    me.at.x = next.x;
    me.at.z = next.z;
    me.up = damp(me.up, input.up * (this.broomTop * 0.62), 4.2, dt);
    const ground = Math.max(WATER + 0.3, stage.floor(me.at.x, me.at.z, me.at.y));
    const over = stage.top(me.at.x, me.at.z, 0.4);
    const low = Math.max(ground + 0.75, over < me.at.y + 1.2 ? over + 0.7 : -Infinity);
    let y = me.at.y + me.up * dt;
    if (y > SKY_TOP) { y = SKY_TOP; me.up = Math.min(0, me.up); }
    y = stage.ceiling(me.at.x, me.at.z, y);
    if (y < low) { y = damp(me.at.y, low, 9, dt); if (input.up < 0 && me.at.y < ground + 1.15 && over < ground + 0.5) { me.at.y = y; this.land(); return; } me.up = Math.max(0, me.up); }
    me.at.y = Math.abs(y - me.at.y) > 2 ? damp(me.at.y, y, 9, dt) : y;
    me.lean = damp(me.lean, clamp(-off * 0.55, -0.55, 0.55), 5, dt);
    const bob = Math.sin(this.time * 2.3) * 0.09;
    spinner.setFromAxisAngle(UP, me.yaw).multiply(leaner.setFromAxisAngle(AHEAD, me.lean)).multiply(tipper.setFromAxisAngle(ASIDE, clamp(-me.up * 0.05, -0.4, 0.4) + (me.speed / 40)));
    this.hero.carry(put3.copy(me.at).setY(me.at.y + bob), spinner, 1 + clamp(me.up * 0.008, -0.06, 0.08));
    const { broom } = this.outfit;
    broom.position.set(0, -0.02, 0);
    if (me.speed > 6 && Math.random() < dt * 40) this.magic.dust.add(put3.set(me.at.x - Math.sin(me.yaw) * 1.7 * this.size, me.at.y + 0.2, me.at.z - Math.cos(me.yaw) * 1.7 * this.size), this.broomTop > 16 ? PARTY[Math.floor(Math.random() * 6)] : "#ffe9a8", 0.09, 1.1, 0.5, 0.4);
  }

  private people(dt: number, time: number) {
    const { me } = this;
    for (const folk of this.folk) {
      const { toy, home } = folk;
      folk.outfit.update(dt, time + home.x);
      const near = toy.at.distanceToSquared(me.at);
      if (folk.held || near > 5200) continue;
      folk.wait -= dt;
      const close = near < 12 && Math.abs(toy.at.y - me.at.y) < 3 && !me.flying;
      if (this.glee > 0 && near < 700) { if (folk.wait < 0) { folk.wait = 0.8; toy.jump(2, Math.random() < 0.3); } }
      else if (close) {
        toy.goTo(toy.at.x, toy.at.z);
        toy.snap(toy.at.x, toy.at.z, toy.heading + turnTo(toy.heading, Math.atan2(me.at.x - toy.at.x, me.at.z - toy.at.z)) * (1 - Math.exp(-6 * dt)));
        if (folk.said === 0 && !this.act) this.chat(folk);
      } else if (folk.wait < 0) {
        folk.wait = 2.5 + Math.random() * 4;
        if (Math.random() < 0.3) { folk.outfit.cast("#ffffff"); this.magic.dust.burst(folk.outfit.tip(new Vector3()), PARTY, 16, 2.6, 0.08); }
        else { const a = Math.random() * TAU; const to = { x: home.x + Math.sin(a) * folk.r, z: home.z + Math.cos(a) * folk.r }; this.stage.keep(to, 0.55, terrain(to.x, to.z) + 0.2); toy.goTo(to.x, to.z); }
      }
      toy.update(dt, time, this.eye, false, 1.3);
      // Two characters never stand in each other.
      const [dx, dz] = [me.at.x - toy.at.x, me.at.z - toy.at.z];
      const d = Math.hypot(dx, dz);
      const room = 0.6 + 0.45 * this.size;
      if (!this.act && !me.flying && d < room && d > 0.01 && Math.abs(me.at.y - toy.at.y) < 1.4) { me.at.x += (dx / d) * (room - d); me.at.z += (dz / d) * (room - d); this.stage.keep(me.at, BODY, me.at.y); }
    }
  }
  private hop(dt: number, time: number) {
    for (const c of this.critters) {
      if (this.magic.touched(c.thing)) { c.t = 1; c.from.copy(base(c.thing)); c.to.copy(c.from); c.wait = 0.8; continue; }
      if (c.t >= 1) {
        c.root.scale.y = 1 + Math.sin(time * 3 + c.home.x) * 0.03;
        if ((c.wait -= dt) > 0) continue;
        c.wait = this.glee > 0 ? 0.05 : 0.5 + Math.random() * 2;
        c.t = 0;
        c.from.copy(c.root.position);
        const a = Math.random() * TAU;
        const p = { x: c.home.x + Math.sin(a) * 4.5 * Math.random(), z: c.home.z + Math.cos(a) * 4.5 * Math.random() };
        const long = Math.hypot(p.x - c.from.x, p.z - c.from.z) || 1;
        const step = Math.min(1.7, long);
        const to = { x: c.from.x + ((p.x - c.from.x) / long) * step, z: c.from.z + ((p.z - c.from.z) / long) * step };
        this.stage.keep(to, 0.5, terrain(to.x, to.z) + 0.2);
        c.to.set(to.x, terrain(to.x, to.z), to.z);
      }
      c.t = Math.min(1, c.t + dt * 2.1);
      c.root.position.lerpVectors(c.from, c.to, c.t);
      c.root.position.y += Math.sin(c.t * Math.PI) * 0.75;
      const yaw = Math.atan2(c.to.x - c.from.x, c.to.z - c.from.z);
      c.root.rotation.y += turnTo(c.root.rotation.y, yaw) * (1 - Math.exp(-9 * dt));
      c.root.scale.y = 1 + Math.sin(c.t * Math.PI) * 0.18 - (c.t > 0.93 ? 0.15 : 0);
    }
  }
  private dragonLives(dt: number, time: number) {
    const { dragon } = this.places;
    const flap = this.beat;
    const rate = Math.sin(time * (flap > 0.3 ? 5 : 1.1));
    dragon.wings.forEach((wing, i) => { const s = i ? 1 : -1; wing.rotation.z = s * (flap > 0.02 ? rate * 0.75 * flap + 0.12 : 0.55 + rate * 0.05); wing.rotation.y = s * (1 - flap) * 0.75; });
    dragon.head.rotation.set(Math.sin(time * 0.9) * 0.06 + flap * 0.35, Math.sin(time * 0.45) * 0.3 * (1 - flap), 0);
    dragon.tail.rotation.set(-0.02, Math.sin(time * 0.8) * 0.28, 0);
    dragon.body.scale.y = 1 + Math.sin(time * 1.3) * 0.015;
  }
  /** The rings in the sky show themselves to whoever flies. */
  private stars(dt: number, time: number) {
    const { me } = this;
    const got = this.rings.filter((r) => r.got).length;
    if (got && got < RINGS) this.ringTime += dt;
    for (const ring of this.rings) {
      ring.pop = Math.max(0, ring.pop - dt * 1.8);
      const show = (me.flying && !ring.got) || ring.pop > 0;
      ring.root.visible = show;
      if (!show) continue;
      const s = ring.got ? ring.pop * 1.7 : 1 + Math.sin(time * 2 + ring.at.x) * 0.05;
      ring.root.scale.setScalar(s);
      ring.root.children[0].rotation.z = time * 0.6;
      if (ring.got || put3.copy(me.at).setY(me.at.y + 0.8).distanceTo(ring.at) > 2.9) continue;
      ring.got = true;
      ring.pop = 1;
      const count = got + 1;
      this.magic.dust.burst(ring.at, ["#ffe07a", "#ffffff"], 40, 7, 0.16, 1.2);
      playSound(count === RINGS ? "win" : "star", 0.85 + count * 0.05);
      this.onEvent({ type: "ring", count, seconds: this.ringTime });
      if (count === RINGS) { this.magic.fireworks(me.at); setTimeout(() => { this.rings.forEach((r) => { r.got = false; }); this.ringTime = 0; }, 9000); }
      break;
    }
  }
  private follow(dt: number, time: number) {
    const { me } = this;
    if (this.pet) {
      const { root, toy } = this.pet;
      const a = this.yaw + 1.15;
      const far = 1.15 * Math.max(0.7, this.size);
      this.petAt.x = damp(this.petAt.x, me.at.x + Math.sin(a) * far, 3.6, dt);
      this.petAt.z = damp(this.petAt.z, me.at.z + Math.cos(a) * far, 3.6, dt);
      this.petAt.y = damp(this.petAt.y, me.at.y + 1.35 * Math.max(0.8, this.size) + Math.sin(time * 2.2) * 0.13, 4, dt);
      const yaw = me.speed > 1 ? me.yaw : Math.atan2(this.eye.x - this.petAt.x, this.eye.z - this.petAt.z);
      if (toy) { toy.carry(put3.copy(this.petAt).setY(this.petAt.y - 0.3), spinner.setFromAxisAngle(UP, yaw), 1 + Math.sin(time * 9) * 0.06, "stand"); root.position.set(0, 0, 0); }
      else { root.position.copy(this.petAt); root.rotation.y += turnTo(root.rotation.y, yaw) * (1 - Math.exp(-5 * dt)); }
    }
    this.glow = Math.max(0, this.glow - dt);
    this.orb.visible = this.glow > 0;
    if (this.orb.visible) {
      const a = time * 1.7;
      this.orb.position.set(me.at.x + Math.sin(a) * 1.1, me.at.y + 2.2 * Math.max(0.6, this.size) + Math.sin(time * 3) * 0.12, me.at.z + Math.cos(a) * 1.1);
      this.orb.scale.setScalar(Math.min(1, this.glow) * (1.2 + Math.sin(time * 8) * 0.12));
      if (Math.random() < 0.5) this.magic.dust.add(this.orb.position, "#ffe9a8", 0.07, 0.9, 0.5, 0.8);
    }
  }
  /** The firefly flies ahead, and waits for the child. */
  private lead(dt: number, time: number) {
    const { guide, me } = this;
    this.fly.visible = !!guide;
    if (!guide) return;
    if (guide.goal.distanceTo(me.at) < 4) {
      this.magic.dust.burst(guide.at, ["#d8ff7a", "#ffffff"], 30, 4);
      const { id } = guide;
      this.guide = null;
      this.onEvent({ type: "note", text: id === WANDERER.id || TREASURES.some((t) => t.id === id && (!t.y || this.me.at.y > 20)) ? "Here it is!" : "Step into the ring of light!" });
      return;
    }
    // On to the next place once the child could walk there in a straight line.
    while (guide.path.length > 1) {
      const near = Math.hypot(guide.path[0].x - me.at.x, guide.path[0].z - me.at.z);
      if (near > 1.3 && !(near < 9 && (me.flying || this.straight(me.at, guide.path[1])))) break;
      guide.path.shift();
    }
    const next = guide.path[0];
    const [dx, dz] = [next.x - me.at.x, next.z - me.at.z];
    const long = Math.hypot(dx, dz) || 1;
    const ahead = Math.min(long, 5.2);
    const [x, z] = [me.at.x + (dx / long) * ahead, me.at.z + (dz / long) * ahead];
    guide.at.x = damp(guide.at.x, x, 3, dt);
    guide.at.z = damp(guide.at.z, z, 3, dt);
    guide.at.y = damp(guide.at.y, Math.max(this.stage.floor(guide.at.x, guide.at.z, me.at.y + 0.5), me.flying ? me.at.y : -9) + 1.5 + Math.sin(time * 4) * 0.25, 4, dt);
    this.fly.position.copy(guide.at);
    this.fly.scale.setScalar(1 + Math.sin(time * 9) * 0.25);
    if (Math.random() < 0.7) this.magic.dust.add(guide.at, Math.random() < 0.5 ? "#d8ff7a" : "#fffbd0", 0.08, 1.1, 0.5, 0.3);
    // Wandered off: a new way from here.
    if (long > 34) guide.path = route(me.at, guide.goal);
  }
  private straight(a: Vector3, b: Vector3) {
    const long = Math.hypot(b.x - a.x, b.z - a.z);
    let y = a.y;
    for (let d = 0.8; d < long; d += 0.8) {
      const p = { x: a.x + ((b.x - a.x) / long) * d, z: a.z + ((b.z - a.z) / long) * d };
      const was = { ...p };
      this.stage.keep(p, 0.6, y);
      if (Math.hypot(p.x - was.x, p.z - was.z) > 0.02) return false;
      y = this.stage.floor(p.x, p.z, y + 0.6);
    }
    return true;
  }
  /** Finds what the next spell would hit, and what could be used here. */
  private aim(dt: number, time: number) {
    const { me } = this;
    this.aimed = null;
    if (!this.act && !this.dressing) {
      let best = Infinity;
      const [sin, cos] = [-Math.sin(this.yaw), -Math.cos(this.yaw)];
      for (const thing of this.places.things) {
        if (thing.kind === "bubble" && !thing.root.visible) continue;
        const at = base(thing);
        const [dx, dz] = [at.x - me.at.x, at.z - me.at.z];
        const d = Math.hypot(dx, dz);
        if (d > (me.flying ? REACH + 9 : REACH) || Math.abs(at.y - me.at.y) > (me.flying ? 22 : 7)) continue;
        const ahead = (dx * sin + dz * cos) / (d || 1);
        if (ahead < 0.72) continue;
        const cost = d * (1 + (1 - ahead) * 5) * (this.magic.touched(thing) ? 1.8 : 1) * (this.game.left > 0 && thing.kind !== "bubble" ? 4 : 1);
        if (cost < best) { best = cost; this.aimed = thing; }
      }
    }
    const spell = spellOf(this.spell);
    this.aimRing.visible = !!this.aimed && spell.aims;
    if (this.aimed && spell.aims) {
      const at = base(this.aimed);
      this.aimRing.position.set(at.x, at.y + 0.1, at.z);
      this.aimRing.scale.setScalar((this.aimed.r + 0.35) * (1 + Math.sin(time * 5) * 0.06));
      (this.aimRing.material as MeshBasicMaterial).color.set(spell.color).lerp(white, 0.35);
    }
    let spot: Spot | null = null;
    let near = Infinity;
    if (!this.act && !me.flying) for (const s of this.places.spots) {
      if (Math.abs(s.at.y - me.at.y) > 2.5) continue;
      if (this.opened.includes(s.id)) continue;
      const d = Math.hypot(s.at.x - me.at.x, s.at.z - me.at.z) / s.reach;
      if (d < 1 && d < near) { near = d; spot = s; }
    }
    this.spotNow = spot;
    this.spotGem.visible = !!spot;
    if (spot) { this.spotGem.position.copy((spot as Spot).mid).y += (spot as Spot).size + 0.35 + Math.sin(time * 3) * 0.14; this.spotGem.rotation.y = time * 2; }
    this.tapLeft = Math.max(0, this.tapLeft - dt);
    this.tapRing.visible = this.tapLeft > 0;
    this.tapRing.scale.setScalar(0.6 + (0.8 - this.tapLeft) * 1.3);
    (this.tapRing.material as MeshBasicMaterial).opacity = this.tapLeft / 0.8;
  }
  private evening(dt: number) {
    const want = this.darkness;
    if (Math.abs(night.value - want) < 0.002 && night.value === want) return;
    night.value = Math.abs(night.value - want) < 0.004 ? want : damp(night.value, want, 1.7, dt);
    const n = night.value;
    this.sun.intensity = 4.3 - 3.25 * n;
    this.sun.color.set("#fff0d2").lerp(tone.set("#9fb2ff"), n);
    this.sky.intensity = 0.95 - 0.3 * n;
    this.sky.color.set("#efe2ff").lerp(tone.set("#7f8cf0"), n);
    this.scene.environmentIntensity = 0.62 - 0.4 * n;
    this.fog.color.set(EVENING.fog).lerp(tone.set(NIGHT.fog), n);
  }

  private wide = 1;
  private glide = 0;
  private faceFrom: { yaw: number; clear: number } | null = null;
  /** The side of the child with the most room for a look in the mirror. */
  private openSide(far: number) {
    const { me, stage, places } = this;
    const head = new Vector3(me.at.x, me.at.y + 1.1, me.at.z);
    const near = [...places.things.filter((t) => t.root.visible).map((t) => base(t)), ...places.spots.map((s) => s.at), ...stage.solids.filter((s) => s.r < 1.3 && s.top > me.at.y).map((s) => new Vector3(s.x, me.at.y, s.z))].filter((p) => p.distanceTo(me.at) < far + 2);
    let best = { yaw: me.yaw, clear: 0, score: -Infinity };
    for (let i = 0; i < 24; i++) {
      const yaw = me.yaw + (i / 24) * TAU;
      const eye = new Vector3(me.at.x + Math.sin(yaw) * far, head.y + far * 0.12, me.at.z + Math.cos(yaw) * far);
      const clear = Math.min(1, Math.min(...[-0.3, 0, 0.3].map((a) => stage.clear(head, new Vector3(me.at.x + Math.sin(yaw + a) * far, eye.y, me.at.z + Math.cos(yaw + a) * far)))));
      const way = eye.clone().sub(head).normalize();
      const crowd = near.reduce((all, p) => {
        const along = put3.copy(p).sub(head).dot(way);
        const off = along > 0.5 && along < far + 1 ? put3.addScaledVector(way, -along).setY(0).length() : 9;
        return all + (off < 0.9 ? 1.8 : off < 1.7 ? 0.8 : 0);
      }, 0);
      // The low sun is best behind the camera.
      const score = clear * 3 - crowd + Math.sin(yaw) * SUNWARD.x * 0.4 + Math.cos(yaw) * SUNWARD.z * 0.4;
      if (score > best.score) best = { yaw, clear, score };
    }
    return best;
  }

  private view(dt: number) {
    const { me, camera, frame, fresh } = this;
    const portrait = frame.width < frame.height;
    let fov = portrait ? 64 : 56;
    if (this.dressing) {
      this.hero.root.visible = true;
      // The child from the front, in the part of the screen the shelves leave free.
      const { left, right, top, bottom } = frame.free;
      const room = Math.min((right - left) / frame.height * 1.25, (bottom - top) / frame.height);
      const far = 4.1 / Math.max(0.24, room);
      if (this.faceFrom === null) this.faceFrom = this.openSide(far);
      const { yaw, clear } = this.faceFrom;
      const turn = yaw + Math.sin(this.time * 0.5) * (clear < 0.8 ? 0.1 : 0.3);
      // The wizard turns to the child. Where a wall is close, a wider view makes up for it.
      me.yaw += turnTo(me.yaw, yaw + Math.sin(this.time * 0.37) * 0.35) * (1 - Math.exp(-6 * dt));
      this.hero.snap(me.at.x, me.at.z, me.yaw);
      const near = Math.max(2.3, far * clear);
      this.eye.set(me.at.x + Math.sin(turn) * near, me.at.y + 1.2 + near * 0.12, me.at.z + Math.cos(turn) * near);
      camera.position.copy(this.eye);
      camera.lookAt(me.at.x, me.at.y + 1.18, me.at.z);
      camera.setViewOffset(frame.width, frame.height, frame.width / 2 - (left + right) / 2, frame.height / 2 - (top + bottom) / 2, frame.width, frame.height);
      camera.fov = (Math.atan((Math.tan(Math.PI / 9) * far) / near) * 360) / Math.PI;
      camera.updateProjectionMatrix();
      return;
    }
    if (camera.view?.enabled) camera.clearViewOffset();
    this.looking = this.holding && this.looking > 0 ? LOOKING : Math.max(0, this.looking - dt);
    let want = 0;
    if (this.behind !== null && this.looking <= 0) {
      const off = turnTo(this.yaw, this.behind);
      const top = this.spinTop * this.calm;
      want = clamp(off * this.spinTop, -top, top);
      if (Math.abs(off) < 0.02) this.behind = null;
      this.tilt = damp(this.tilt, 0, 1.2, dt);
    }
    this.spin = damp(this.spin, want, 5, dt);
    this.yaw += this.spin * dt;
    // After a ride the view glides over to where the child stands.
    this.glide = this.act ? 0.8 : Math.max(0, this.glide - dt);
    const quick = fresh ? 1e6 : this.act ? 7 : 11 - 8 * Math.min(1, this.glide / 0.6);
    const { look } = this;
    look.x = damp(look.x, me.at.x, quick, dt);
    look.y = damp(look.y, me.at.y, fresh ? 1e6 : me.flying || this.act ? 8 : me.air ? 4 : 6, dt);
    look.z = damp(look.z, me.at.z, quick, dt);
    const s = 0.45 + 0.55 * this.size;
    this.wide = fresh ? 1 : damp(this.wide, this.act?.far || (me.flying ? 1.12 : 1), 2.6, dt);
    const wide = this.wide * s;
    const far = (portrait ? 9.8 : 8.4) * wide;
    const tall = (portrait ? 4 : 3.3) * (0.7 + 0.3 * wide) * s + this.tilt * far * 0.8;
    const [sin, cos] = [Math.sin(this.yaw), Math.cos(this.yaw)];
    const head = put3.set(look.x, look.y + 1.5 * this.size, look.z);
    const back = mid.set(look.x + sin * far, look.y + tall, look.z + cos * far);
    // Comes closer rather than hiding behind a wall.
    const open = this.act ? 1 : Math.max(0.06, this.stage.clear(head, back));
    this.pulled = fresh ? open : damp(this.pulled, open, open < this.pulled ? 15 : 2.4, dt);
    this.eye.lerpVectors(head, back, this.pulled);
    this.eye.y = Math.max(this.eye.y, Math.max(WATER, terrain(this.eye.x, this.eye.z)) + 0.8);
    // With a wall right behind, the child sees through the wizard's own eyes.
    this.hero.root.visible = this.pulled > 0.2 || this.zoom > 0;
    camera.position.copy(this.eye);
    const ahead = portrait ? 3.4 : 4.2;
    camera.lookAt(look.x - sin * ahead, look.y + (portrait ? 1.35 : 1.75) * s + (me.flying ? 0.1 : 0.25) - this.tilt * 1.5, look.z - cos * ahead);
    if (this.zoom > 0) {
      leaner.copy(camera.quaternion);
      camera.lookAt(this.eye.x + 42, this.eye.y + 39, this.eye.z - 80);
      camera.quaternion.slerpQuaternions(leaner, tipper.copy(camera.quaternion), this.zoom);
      fov -= this.zoom * (fov - 22);
    }
    if (!this.still && me.flying) fov += clamp(me.speed / 18, 0, 1) * 7;
    camera.fov = fresh || this.zoom > 0 ? fov : damp(camera.fov, fov, 5, dt);
    this.fresh = false;
    // The sky goes along, so its far side never slips out of sight.
    this.dome.position.copy(camera.position);
    this.meadow.update(camera.position);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  dispose() {
    this.closed = true;
    this.scene.remove(sparks.mesh);
    this.magic?.dispose();
    this.scene.environment?.dispose();
    this.scene.traverse((object) => {
      const mesh = object as Mesh;
      mesh.geometry?.dispose();
      for (const material of [mesh.material ?? []].flat()) { (material as MeshBasicMaterial).map?.dispose(); material.dispose(); }
    });
    this.game?.dispose();
    this.lights.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

/** Places that stay free of trees, so that they can be seen from afar. */
const CLEAR = [
  { x: 0, z: 46, r: 21 }, { x: -22, z: 44, r: 9 }, { x: 49, z: 45, r: 15 }, { x: 64, z: -31, r: 9 }, { x: -66, z: -45, r: 15 }, { x: -66, z: 50, r: 15 }, { x: 80, z: 26, r: 4 },
  { x: 82, z: -14, r: 6 }, { x: 13, z: -86, r: 4 }, { x: 60, z: 56, r: 5 }, { x: -54, z: -4, r: 8 }, { x: -6, z: 24, r: 4 }, { x: 0, z: 10, r: 9 }, { x: 68, z: -11, r: 7 },
  ...WANDER.map(([x, z]) => ({ x, z, r: 2.4 })),
];


/** The shortest way along the paths, as a list of places to pass. */
function route(from: Vector3, to: Vector3) {
  const nodes: Vector3[] = [];
  const links: number[][] = [];
  const node = (x: number, z: number) => {
    let i = nodes.findIndex((n) => Math.hypot(n.x - x, n.z - z) < 0.5);
    if (i < 0) { i = nodes.length; nodes.push(new Vector3(x, 0, z)); links.push([]); }
    return i;
  };
  for (const line of [...WAYS.map((w) => w.line), ...TRAILS]) for (let i = 1; i < line.length; i++) {
    const [a, b] = [node(...line[i - 1]), node(...line[i])];
    links[a].push(b);
    links[b].push(a);
  }
  const closest = (p: Vector3) => nodes.reduce((best, n, i) => (Math.hypot(n.x - p.x, n.z - p.z) < Math.hypot(nodes[best].x - p.x, nodes[best].z - p.z) ? i : best), 0);
  const [start, end] = [closest(from), closest(to)];
  const cost = nodes.map(() => Infinity);
  const back = nodes.map(() => -1);
  const open = new Set(nodes.keys());
  cost[start] = 0;
  while (open.size) {
    const now = [...open].reduce((a, b) => (cost[b] < cost[a] ? b : a));
    open.delete(now);
    if (now === end || cost[now] === Infinity) break;
    for (const next of links[now]) { const c = cost[now] + nodes[now].distanceTo(nodes[next]); if (c < cost[next]) { cost[next] = c; back[next] = now; } }
  }
  const path = [to.clone()];
  for (let i = end; i >= 0; i = back[i]) path.unshift(nodes[i]);
  return path;
}

/** Drops the list of numbers behind something that was handed to the graphics chip. */
function forget(this: BufferAttribute) { (this as { array: unknown }).array = null; }
const UP = new Vector3(0, 1, 0);
/** The way around the lake: from the stone, north past the island, and back over the bridge. */
const LAKE = new CatmullRomCurve3([[DOCK.x - 5.4, -3], [-30, -10], [-38, -18], [-50, -21], [-62, -17], [-71, -7], [-71, 4], [-65, 11], [-54, 13.5], [-43, 12], [-34, 7], [-28.5, 1]].map(([x, z]) => new Vector3(x, 0, z)), true);
/** How far along that way the bridge is. */
const LEAP = (() => { let best = 0; for (let i = 0; i <= 200; i++) if (Math.hypot(LAKE.getPointAt(i / 200).x + 54, LAKE.getPointAt(i / 200).z - 13.5) < Math.hypot(LAKE.getPointAt(best / 200).x + 54, LAKE.getPointAt(best / 200).z - 13.5)) best = i; return best / 200; })();
const SPOUT = new Vector3(0, 6, 0);
const placer = new Matrix4();
const leanAt = new Vector3();
const AHEAD = new Vector3(0, 0, 1);
const ASIDE = new Vector3(1, 0, 0);
const put3 = new Vector3();
const mid = new Vector3();
const spinner = new Quaternion();
const leaner = new Quaternion();
const tipper = new Quaternion();
const tone = new Color();
const white = new Color("#ffffff");
const caster = new Raycaster();
