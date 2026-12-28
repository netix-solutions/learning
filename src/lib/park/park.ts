import {
  Color, DirectionalLight, DoubleSide, Fog, Group, HemisphereLight, type InstancedMesh, Matrix4, NoToneMapping, PerspectiveCamera, Quaternion, Ray,
  Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer, type Mesh, type ShaderMaterial, Object3D,
} from "three";
import { buildPark, flowerBeds, garden, grass, PETALS, rainbow, type Movers } from "./build";
import { birds, BUNNY, butterflies, FOX, Friend, Sun } from "./cast";
import type { ParkCue, ParkState } from "./cues";
import { breeze, clock, dice, paint, TAU } from "./kit";
import { buildLand, height, STOPS } from "./land";

/** Where the page has put things, in CSS pixels. The park arranges itself around them. */
export type ParkFrame = {
  width: number;
  height: number;
  /** Bottom edge of the buttons along the top. */
  top: number;
  card: { left: number; top: number; right: number; bottom: number } | null;
  /** Top edge of the feedback panel, when it is open. */
  dock: number | null;
  /** Another sun is already the star of this screen. */
  sunTaken: boolean;
};

const STEP = TAU / STOPS;
const GARDEN = 90;
const FOV = 52;
const UP = new Vector3(0, 1, 0);
const damp = (from: number, to: number, speed: number, dt: number) => to + (from - to) * Math.exp(-speed * dt);
const glide = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

type Sprout = { mesh: InstancedMesh; slot: number; at: Vector3; turn: number; size: number; age: number };

/**
 * The living park behind practice. It owns its scene and its clock, listens to
 * nobody, and is driven by `arrange` (where the page left room), `cue` (what the
 * child just did), `advance` (time passing) and `draw`.
 */
export class Park {
  readonly renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(FOV, 1, 0.5, 400);
  private movers!: Movers;
  private sun!: Sun;
  private friends!: Friend[];
  private meadow!: InstancedMesh;
  private flutter!: InstancedMesh;
  private flock!: InstancedMesh;
  private gardens!: InstancedMesh[];
  private sprouts: Sprout[] = [];
  private planted = 0;
  private bow = rainbow();
  private random = dice(99);

  private time = 0;
  private frame: ParkFrame = { width: 1, height: 1, top: 0, card: null, dock: null, sunTaken: false };
  private stage: ParkState["stage"] = "gather";
  private angle = 0;
  private walk = { from: 0, to: 0, t: 1 };
  private stop = 0;
  /** 0 walks with the child, 1 looks over the whole park. */
  private aerial = 1;
  private horizon = 0.36;
  private spots = [new Vector2(0.2, 0.9), new Vector2(0.8, 0.9)];
  private spotSize = 1;
  private sunAt = new Vector3(0.5, 0.2, 0);
  private sunGoal = new Vector3(0.5, 0.2, 0);
  private glee = 0;
  private joyLeft = 0;
  private bowGoal = 0;
  private bowLeft = 0;
  private bowGrown = 0;
  private flockLeft = 0;
  private lively = 6;
  private subject = new Color("#5cd3ff");
  sunShown = false;

  /** Builds a park without ever holding the page up for long. */
  static async open(small: boolean) {
    const park = new Park(document.createElement("canvas"));
    let since = performance.now();
    for (const piece of park.build(small)) {
      void piece;
      if (performance.now() - since < 9) continue;
      await new Promise((next) => setTimeout(next, 0));
      since = performance.now();
    }
    await Promise.all([park.sun.ready, park.renderer.compileAsync(park.scene, park.camera)]);
    return park;
  }

  private constructor(readonly canvas: HTMLCanvasElement) {
    // Throws where there is no real graphics chip. Those devices keep the plain colored screen.
    this.renderer = new WebGLRenderer({ canvas, antialias: true, failIfMajorPerformanceCaveat: true });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = NoToneMapping;
    this.renderer.shadowMap.enabled = true;
    // Only the things that never move cast shadows, so one drawing of them is enough.
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;

  }

  private *build(small: boolean) {
    const paints = paint();
    this.scene.fog = new Fog("#c3efff", 48, 190);
    this.scene.add(new HemisphereLight("#eaf7ff", "#a6cf78", 2.15));
    const light = new DirectionalLight("#fff0cc", 2.5);
    light.position.set(26, 52, 20);
    light.castShadow = true;
    light.shadow.mapSize.setScalar(small ? 1536 : 2048);
    Object.assign(light.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 5, far: 130 });
    light.shadow.bias = -0.0006;
    light.shadow.normalBias = 0.06;
    this.scene.add(light, buildLand());
    const world = new Group();
    yield;
    this.movers = yield* buildPark(world, paints);
    yield;
    const wings = paint({ side: DoubleSide });
    this.meadow = grass(wings, small ? 2600 : 4200);
    world.add(this.meadow, flowerBeds(paints, 0, 170), flowerBeds(paints, 1, 170));
    yield;
    this.gardens = [garden(paints, 0, GARDEN), garden(paints, 1, GARDEN)];
    this.flutter = butterflies(wings, 12);
    this.flock = birds(wings, 7);
    this.flock.visible = false;
    for (let i = 0; i < 12; i++) this.flutter.setColorAt(i, PETALS[[0, 6, 4, 3, 5, 2][i % 6]]);
    for (let i = 0; i < 7; i++) this.flock.setColorAt(i, PETALS[1]);
    yield;
    this.friends = [new Friend(paints, BUNNY, 0), new Friend(paints, FOX, 2.4)];
    this.sun = new Sun();
    this.bow.renderOrder = 1;
    this.camera.add(this.sun.group, this.bow);
    this.scene.add(world, ...this.gardens, this.flutter, this.flock, ...this.friends.map((f) => f.root), this.camera);
    this.placeMovers();
  }

  /** True while something worth drawing smoothly is going on. */
  get busy() { return this.lively > 0; }

  dress(color: string) { try { this.subject.set(color); } catch { /* Keep the last one. */ } }

  arrange(frame: ParkFrame, pixelRatio: number) {
    const size = this.renderer.getSize(new Vector2());
    if (size.x !== frame.width || size.y !== frame.height || this.renderer.getPixelRatio() !== pixelRatio) {
      this.renderer.setPixelRatio(pixelRatio);
      this.renderer.setSize(frame.width, frame.height, false);
      this.camera.aspect = frame.width / frame.height;
    }
    this.frame = frame;
    this.compose();
  }

  /** Puts the horizon, the sun and the two friends where the page leaves room for them. */
  private compose() {
    const { width: w, height: h, card, dock, top, sunTaken } = this.frame;
    const floor = dock ?? h;
    if (!card || this.stage !== "round") {
      this.horizon = w < h ? 0.4 : 0.42;
      this.spots[0].set(w < h ? 0.2 : 0.13, 0.9);
      this.spots[1].set(w < h ? 0.8 : 0.87, 0.9);
      this.spotSize = 1.15;
      this.sunShown = false;
      this.sunGoal.set(0.5, -0.3, 0.2);
      return;
    }
    const above = card.top - top;
    const below = floor - card.bottom;
    const side = Math.min(card.left, w - card.right);
    // With open sky over the card the hills show just above it. Otherwise the view opens at the sides.
    this.horizon = above > 90 ? Math.min(0.42, (card.top - above * 0.2) / h) : side > 70 ? 0.44 : Math.max(0.14, (card.top + 20) / h);

    if (below > 58 && below * 0.72 > side) {
      const feet = (card.bottom + below * 0.88) / h;
      const inset = Math.max(0.15, Math.min(0.26, 90 / w));
      this.spots[0].set(inset, feet);
      this.spots[1].set(1 - inset, feet);
      this.spotSize = below * 0.72;
    } else {
      const x = side > 60 ? side / 2 / w : -0.1;
      this.spots[0].set(x, (floor - 16) / h);
      this.spots[1].set(1 - x, (floor - 16) / h);
      this.spotSize = Math.min(side * 1.1, h * 0.26);
    }

    // The biggest patch of sky that holds the whole sun, rays and all.
    const patches = [
      { x: w * 0.76, y: top + above * 0.44, room: Math.min(above * 0.98, w * 0.42) },
      { x: w - side / 2, y: top + side * 0.62, room: side * 0.98 },
    ].sort((a, b) => b.room - a.room);
    const best = patches[0];
    this.sunShown = !sunTaken && best.room >= 76;
    if (this.sunShown) this.sunGoal.set(best.x / w, best.y / h, Math.min(best.room, 230) / h);
    else this.sunGoal.set(best.x / w, -0.25, Math.max(80, this.sunGoal.z * h) / h);
  }

  cue(cue: ParkCue) {
    this.lively = 5;
    if (cue.type === "gather") {
      this.stage = "gather";
      this.bowGoal = 0;
      this.stop = Math.round(this.angle / STEP);
    } else if (cue.type === "question") {
      const first = this.stage !== "round";
      this.stage = "round";
      this.stop += 1;
      if (first && this.stop * STEP < this.angle) this.stop = Math.ceil(this.angle / STEP);
      this.walk = { from: this.angle, to: this.stop * STEP, t: 0 };
      this.friends.forEach((f) => f.rest(false));
      this.sun.feel("happy", 1);
      this.breeze(2.4);
    } else if (cue.type === "pick") {
      this.friends.forEach((f) => f.watch(6));
      this.sun.feel("think", 6);
    } else if (cue.type === "right" || cue.type === "fixed") {
      const streak = cue.type === "right" ? cue.streak : 3;
      this.friends[0].watch(0);
      this.friends[1].watch(0);
      this.friends[this.stop % 2].jump(3, true);
      this.friends[(this.stop + 1) % 2].jump(4);
      this.sun.feel("joy", 3.2, 1.3);
      this.glee = 1;
      this.joyLeft = 3.5;
      this.grow(Math.min(18, 9 + streak * 2));
      if (streak >= 2) this.flockLeft = 5;
      if (streak >= 3) { this.bowGoal = 1; this.bowLeft = 14; }
    } else if (cue.type === "miss") {
      // Nothing sad ever happens here. The friends wave, and a soft wind goes by.
      this.friends.forEach((f) => { f.watch(0); f.greet(); });
      this.sun.feel("kind", 5);
      this.breeze(1.8);
    } else if (cue.type === "lesson") {
      this.friends.forEach((f) => { f.rest(true); f.watch(60); });
      this.sun.feel("happy", 1);
    } else {
      this.stage = "finish";
      this.lively = 14;
      this.bowGoal = 1;
      this.bowLeft = Infinity;
      this.flockLeft = 7;
      this.glee = 1;
      this.joyLeft = 9;
      this.compose();
      this.grow(26);
      this.friends.forEach((f, i) => f.jump(9 + i, true));
    }
    this.compose();
  }

  private gust = 1;
  private breeze(force: number) { this.gust = force; }

  /** A finger on the grass plants a flower there. Returns false when it touched the sky. */
  touch(x: number, y: number) {
    const at = this.ground(x / this.frame.width, y / this.frame.height);
    if (!at) return false;
    this.lively = 3;
    this.plant(at, 0);
    this.friends[x < this.frame.width / 2 ? 0 : 1].jump(1);
    this.glee = Math.max(this.glee, 0.4);
    return true;
  }

  private grow(count: number) {
    // An answer can come before the walk is over. The flowers wait for the child to arrive.
    if (this.walk.t < 1) { this.waiting = count; return; }
    this.waiting = 0;
    const { width: w, height: h, card, dock } = this.frame;
    const floor = (dock ?? h) / h;
    for (let i = 0; i < count; i++) {
      // Mostly where the child can see them: under the card, or down both sides.
      let x = this.random();
      let y = floor - this.random() * 0.12;
      if (card && this.stage === "round") {
        const below = floor - card.bottom / h;
        const side = card.left / w;
        if (below > 0.05) y = card.bottom / h + below * (0.2 + this.random() * 0.75);
        else if (side > 0.04) { x = this.random() * side; if (i % 2) x = 1 - x; y = this.horizon + (floor - this.horizon) * (0.35 + this.random() * 0.6); }
      } else y = 0.68 + this.random() * 0.28;
      const at = this.ground(x, y);
      // Friends keep a clear spot to stand on.
      if (at && this.friends.every((f) => f.root.position.distanceTo(at) > 0.62)) this.plant(at, i * 0.05);
    }
  }

  private waiting = 0;

  private plant(at: Vector3, wait: number) {
    const slot = this.planted++ % (GARDEN * 2);
    const mesh = this.gardens[slot % 2];
    const index = slot >> 1;
    this.sprouts = this.sprouts.filter((s) => s.mesh !== mesh || s.slot !== index);
    mesh.setColorAt(index, slot % 3 ? PETALS[Math.floor(this.random() * PETALS.length)] : this.subject);
    mesh.count = Math.max(mesh.count, index + 1);
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    this.sprouts.push({ mesh, slot: index, at, turn: this.random() * TAU, size: 0.55 + this.random() * 0.4, age: -wait });
  }

  private raise(sprout: Sprout, grown: number) {
    // Springs up a little too tall, then settles.
    const s = grown >= 1 ? 1 : Math.max(0, 1 - Math.exp(-5.5 * grown) * Math.cos(grown * 11));
    placeAt.compose(sprout.at, turnTo.setFromAxisAngle(UP, sprout.turn + (1 - Math.min(1, grown)) * 2.4), scaleTo.set(sprout.size * Math.min(1, s * 1.1), sprout.size * s, sprout.size * Math.min(1, s * 1.1)));
    sprout.mesh.setMatrixAt(sprout.slot, placeAt);
    sprout.mesh.instanceMatrix.needsUpdate = true;
  }

  /** The point on the ground under a point on the screen, both from 0 to 1. */
  private ground(x: number, y: number) {
    const from = new Vector3(x * 2 - 1, 1 - y * 2, -1).unproject(this.camera);
    const to = new Vector3(x * 2 - 1, 1 - y * 2, 0.5).unproject(this.camera);
    const ray = new Ray(from, to.sub(from).normalize());
    if (ray.direction.y > -0.03) return null;
    const at = new Vector3();
    let near = 0;
    for (let d = 1; d < 46; d += 0.8) {
      ray.at(d, at);
      if (at.y < height(at.x, at.z)) {
        for (let far = d, i = 0; i < 7; i++) {
          const middle = (near + far) / 2;
          ray.at(middle, at);
          if (at.y < height(at.x, at.z)) far = middle; else near = middle;
        }
        at.y = height(at.x, at.z);
        return Math.hypot(at.x, at.z) > 12 ? at : null;
      }
      near = d;
    }
    return null;
  }

  /** Jumps to where the round already is, for a park that opened late or that holds still. */
  settle(state: ParkState) {
    this.stage = state.stage;
    if (state.stage === "round") this.stop = Math.max(1, this.stop);
    this.angle = this.stop * STEP;
    this.walk = { from: this.angle, to: this.angle, t: 1 };
    this.aerial = state.stage === "round" ? 0 : 1;
    this.compose();
    this.view(1, true);
    this.view(1, true);
    this.friends.forEach((f, i) => { const at = this.ground(this.spots[i].x, this.spots[i].y); if (at) f.goTo(at.x, at.z); });
  }

  private view(dt: number, now = false) {
    const speed = now ? 1e6 : 1;
    if (this.stage === "round") {
      if (this.walk.t < 1) {
        this.walk.t = Math.min(1, this.walk.t + dt / 1.7);
        this.angle = this.walk.from + (this.walk.to - this.walk.from) * glide(this.walk.t);
        if (this.walk.t === 1 && this.waiting) this.grow(this.waiting);
      }
    } else this.angle += dt * (this.stage === "finish" ? 0.05 : 0.035);
    this.aerial = damp(this.aerial, this.stage === "round" ? 0 : this.stage === "finish" ? 0.8 : 1, 1.9 * speed, dt);
    this.shift = damp(this.shift, this.horizon, 3.4 * speed, dt);

    const portrait = this.camera.aspect < 0.8;
    const away = 36 + this.aerial * 4;
    const striding = this.walk.t < 1 ? Math.sin(this.walk.t * Math.PI) : 0;
    const x = Math.sin(this.angle) * away;
    const z = Math.cos(this.angle) * away;
    const tall = height(x, z) + (portrait ? 4.1 : 3.7) + this.aerial * 4.2 + striding * Math.abs(Math.sin(this.walk.t * 13)) * 0.16;
    this.camera.position.set(x, tall + 0.05 * Math.sin(this.time * 0.7), z);
    this.camera.rotation.set(0, this.angle + 0.012 * Math.sin(this.time * 0.31) - striding * 0.1, 0, "YXZ");
    this.camera.fov = FOV;
    this.camera.updateProjectionMatrix();
    // Slides the view up or down like an architect's camera, so trees stay upright wherever the horizon goes.
    this.camera.projectionMatrix.elements[9] = -(1 - 2 * this.shift);
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
    this.camera.updateMatrixWorld();
  }
  private shift = 0.36;

  private placeMovers() {
    const m = this.movers;
    const t = this.time;
    m.ducks.forEach((duck, i) => {
      const a = -t * 0.075 - (i ? 0.13 + i * 0.12 : 0);
      const r = 7.4 + Math.sin(a * 3) * 0.7;
      duck.position.set(Math.sin(a) * r, -0.42 + 0.035 * Math.sin(t * 2 + i), Math.cos(a) * r);
      duck.rotation.y = a - Math.PI / 2;
    });
    m.boats.forEach((boat, i) => {
      const a = t * 0.045 + i * 2.6;
      const r = 4 + i * 1.3;
      boat.position.set(Math.sin(a) * r, -0.45 + 0.04 * Math.sin(t * 1.3 + i), Math.cos(a) * r);
      boat.rotation.set(0.05 * Math.sin(t * 1.1 + i), a + Math.PI / 2, 0.06 * Math.sin(t * 0.9 + i));
    });
    m.balloons.forEach((balloon, i) => {
      const a = (i / m.balloons.length) * TAU + 0.35 + t * 0.006;
      const r = i % 2 ? 11 : 21;
      balloon.position.set(Math.sin(a) * r, (i % 2 ? 8.6 : 13) + 0.9 * Math.sin(t * 0.32 + i * 1.7) + this.aloft * (3 + (i % 3) * 2.2), Math.cos(a) * r);
      balloon.rotation.set(0.03 * Math.sin(t * 0.6 + i), t * 0.06 + i, 0.035 * Math.sin(t * 0.5 + i * 2));
      balloon.scale.setScalar(i % 2 ? 0.85 : 1.15);
    });
  }
  private aloft = 0;

  /** Moves everything on by `dt` seconds. */
  advance(dt: number) {
    this.time += dt;
    clock.value = this.time;
    const t = this.time;
    this.lively = Math.max(0, this.lively - dt);
    this.gust = damp(this.gust, 1, 0.9, dt);
    breeze.value = this.gust;
    this.joyLeft -= dt;
    this.glee = damp(this.glee, this.joyLeft > 0 ? 1 : 0, 1.6, dt);
    this.aloft = damp(this.aloft, this.stage === "finish" ? 1 : 0, 0.7, dt);
    this.view(dt);

    const m = this.movers;
    this.turning += dt * (0.32 + this.glee * 1.7);
    m.carousel.rotation.y = this.turning;
    m.windmill.rotation.z = -this.turning * 1.15;
    m.spinner.rotation.y = -this.turning * 1.4;
    this.swinging += dt * 1.7;
    m.swings.forEach((swing, i) => { swing.rotation.x = Math.sin(this.swinging + i * 1.9) * (0.26 + this.glee * 0.42); });
    m.seesaw.rotation.z = Math.sin(this.swinging * 0.8) * 0.21;
    m.clouds.rotation.y = t * 0.0045;
    this.placeMovers();

    this.sprouts = this.sprouts.filter((sprout) => {
      sprout.age += dt;
      if (sprout.age > 0) this.raise(sprout, sprout.age);
      return sprout.age < 1.6;
    });

    this.sky(dt);
    this.company(dt);
  }
  draw() { this.renderer.render(this.scene, this.camera); }
  private turning = 0;
  private swinging = 0;

  /** Everything that hangs in front of the camera: the sun and the rainbow. */
  private sky(dt: number) {
    this.sunAt.lerp(this.sunGoal, 1 - Math.exp(-3.6 * dt));
    const far = 60;
    const tall = Math.tan((FOV * Math.PI) / 360) * far * 2;
    const place = (object: Object3D, x: number, y: number) => object.position.set((x - 0.5) * tall * this.camera.aspect, (this.shift - y) * tall, -far);
    place(this.sun.group, this.sunAt.x, this.sunAt.y);
    this.sun.group.scale.setScalar((this.sunAt.z * tall) / 2.12);
    this.sun.group.visible = this.sunAt.y > -0.2;
    this.sun.update(dt, this.time);

    this.bowLeft -= dt;
    if (this.bowLeft < 0) this.bowGoal = 0;
    this.bowGrown = this.bowGoal ? Math.min(1, this.bowGrown + dt / 1.5) : this.bowGrown;
    const { shown, grown, thick } = (this.bow.material as ShaderMaterial).uniforms;
    shown.value = damp(shown.value, this.bowGoal, 2.4, dt);
    if (!this.bowGoal && shown.value < 0.02) this.bowGrown = 0;
    this.bow.visible = this.bowGrown > 0;
    if (!this.bow.visible) return;
    grown.value = glide(this.bowGrown);
    const { width: w, height: h, top } = this.frame;
    const crest = Math.max(0.1, this.shift - Math.max(0.02, (top + 10) / h));
    const reach = Math.min(0.46, (crest * h * 2.1) / w);
    thick.value = Math.min(0.24, 46 / (crest * h) + 0.06);
    const deep = 130;
    const high = Math.tan((FOV * Math.PI) / 360) * deep * 2;
    this.bow.position.set(0, (crest / 2) * high, -deep);
    this.bow.scale.set(Math.max(reach, w < h ? 0.44 : 0.4) * high * this.camera.aspect, crest * high, 1);
  }

  /** The friends, the butterflies and the birds. */
  private company(dt: number) {
    const eye = this.camera.position;
    this.friends.forEach((friend, i) => {
      const at = this.ground(this.spots[i].x, this.spots[i].y);
      if (at) {
        friend.goTo(at.x, at.z);
        // Big enough to see, small enough to stay clear of the card.
        const depth = at.clone().sub(eye).dot(this.camera.getWorldDirection(ahead));
        const perMeter = this.frame.height / (Math.tan((FOV * Math.PI) / 360) * 2 * depth);
        const want = this.stage === "round" && this.frame.card ? this.spotSize / (1.55 * perMeter) : this.spotSize;
        friend.size = damp(friend.size, Math.min(2, Math.max(0.35, want)), 4, dt);
      }
      friend.update(dt, this.time, eye, this.stage === "finish");
    });

    const t = this.time;
    const right = side.set(1, 0, 0).applyQuaternion(this.camera.quaternion);
    this.camera.getWorldDirection(ahead);
    for (let i = 0; i < this.flutter.count; i++) {
      const own = i * 1.713;
      const near = 8.5 + (i % 4) * 2.2;
      const wide = near * 0.49 * this.camera.aspect;
      const across = Math.sin(t * 0.23 + own * 2.1) * wide * 1.02 + Math.sin(t * 0.9 + own) * 0.35;
      point.copy(eye).addScaledVector(ahead, near).addScaledVector(right, across);
      const rise = 0.55 + (i % 3) * 0.45 + 0.4 * Math.sin(t * 1.1 + own * 3) + this.glee * (0.7 + (i % 5) * 0.65);
      point.y = height(point.x, point.z) + rise;
      turnTo.setFromAxisAngle(UP, this.angle + Math.PI / 2 + Math.sin(t * 0.7 + own) * 1.6);
      placeAt.compose(point, turnTo, scaleTo.setScalar(0.85));
      this.flutter.setMatrixAt(i, placeAt);
    }
    this.flutter.instanceMatrix.needsUpdate = true;

    this.flock.visible = this.flockLeft > 0;
    if (this.flock.visible) {
      this.flockLeft -= dt;
      const through = 1 - this.flockLeft / 5;
      const deep = 26;
      const wide = deep * 0.49 * this.camera.aspect + 6;
      const tall = deep * 0.976;
      for (let i = 0; i < this.flock.count; i++) {
        const row = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
        point.copy(eye).addScaledVector(ahead, deep + row * 0.8).addScaledVector(right, -wide + through * wide * 2 - Math.abs(row) * 1.5);
        point.y = eye.y + tall * this.shift * 0.5 + row * 0.35 + Math.sin(t * 2 + i) * 0.25 + Math.sin(through * 3) * 1.4;
        turnTo.setFromAxisAngle(UP, this.angle + Math.PI / 2);
        this.flock.setMatrixAt(i, placeAt.compose(point, turnTo, scaleTo.setScalar(0.95)));
      }
      this.flock.instanceMatrix.needsUpdate = true;
    }
  }

  /** Thins the grass for a device that is falling behind. */
  thin() { this.meadow.count = Math.floor(this.meadow.count / 2); }

  dispose() {
    this.scene.traverse((object) => {
      const mesh = object as Mesh;
      mesh.geometry?.dispose();
      for (const material of [mesh.material ?? []].flat()) material.dispose();
    });
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
const placeAt = new Matrix4();
const turnTo = new Quaternion();
const scaleTo = new Vector3();
const point = new Vector3();
const side = new Vector3();
const ahead = new Vector3();
