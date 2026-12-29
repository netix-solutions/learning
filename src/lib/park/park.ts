import {
  Color, DirectionalLight, Fog, HemisphereLight, type InstancedMesh, Matrix4, ACESFilmicToneMapping, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Quaternion, Ray,
  Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer, type Mesh, type Object3D,
} from "three";
import { chestsOpen, findAt, placeAt, type Find, type SkyTime } from "@/lib/journey";
import { playSound } from "@/lib/sound";
import { PETALS } from "./build";
import { Balloons, birds, Sun } from "./cast";
import type { ParkCue, ParkState } from "./cues";
import { breeze, clock, dice, paint, TAU } from "./kit";
import { height, PATH } from "./land";
import { Realm, treasureAt } from "./realm";
import { Roam } from "./roam";
import { PARTY, smooth, sparks, STEP } from "./site";
import { Toy } from "./toy";

/** Where the page has put things, in CSS pixels. The world arranges itself around them. */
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
  /** A page that sets its own scene, such as the front page, says where everything goes. */
  pose?: ParkPose;
};
/** Places are parts of the screen, from 0 to 1. Sizes are in CSS pixels. */
export type ParkPose = { horizon: number; spots: [[number, number], [number, number]]; size: number; sun: { x: number; y: number; size: number } | null };

const FOV = 52;
const AWAY = 36;
/** From here on, the next land is built quietly while the child is still in this one. */
const UP = new Vector3(0, 1, 0);
export const damp = (from: number, to: number, speed: number, dt: number) => to + (from - to) * Math.exp(-speed * dt);
const glide = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const turnBetween = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

type Sprout = { mesh: InstancedMesh; slot: number; at: Vector3; turn: number; size: number; age: number };
/** One part of a trip. `until` holds the trip at its end while something is still being made. */
type Leg = { seconds: number; start?: () => void; run?: (t: number, dt: number) => void; until?: () => boolean };

/**
 * The 3D world. It owns its scene and its clock, listens to nobody, and is driven
 * by `arrange` (where the page left room), `cue` (what the child just did),
 * `travel` (one step along the trail), `advance` (time passing) and `draw`.
 */
export class Park {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(FOV, 1, 0.3, 420);
  readonly hero = new Toy(0);
  /** The friends the child brought along, if any. */
  friends: Toy[] = [];
  private invited = "";
  realm!: Realm;
  /** Set while the child walks around freely instead of practicing. */
  roam: Roam | null = null;
  onFind: (find: Find | null) => void = () => {};
  steps = 0;
  frame: ParkFrame = { width: 1, height: 1, top: 0, card: null, dock: null, sunTaken: false };
  sunShown = false;

  private lights!: PMREMGenerator;
  private skyLight = new HemisphereLight("#ffffff", "#a6cf78", 1);
  private sunLight = new DirectionalLight("#fff0cc", 3);
  /** Comes from the child's side, so faces are never in the dark. */
  private faceLight = new DirectionalLight("#fff8ee", 0.4);
  private fog = new Fog("#c3efff", 48, 190);
  private ahead: { land: number; time: SkyTime; realm: Promise<Realm>; ready: Realm | null } | null = null;
  private sun!: Sun;
  private flock!: InstancedMesh;
  private sprouts: Sprout[] = [];
  private planted = 0;
  private balloons = new Balloons(paint());
  private random = dice(99);

  private time = 0;
  private stage: ParkState["stage"] = "gather";
  private angle = 0;
  /** 0 sits with the child at a question, 1 looks over the whole land. */
  private aerial = 1;
  /** 1 is a full view of the child's character on the trail. */
  private near = 0;
  /** 1 has turned all the way around, to what a chest just gave. */
  private swing = 0;
  private horizon = 0.36;
  private spots = [new Vector2(0.2, 0.9), new Vector2(0.8, 0.9)];
  private spotSize = 1;
  /** The toys share one strip under the card. */
  private row = false;
  private sunAt = new Vector3(0.5, 0.2, 0);
  private sunGoal = new Vector3(0.5, 0.2, 0);
  /** The part of the sky the sun may cross during practice, where the page leaves it free. */
  private sunSky: { left: number; right: number; high: number; low: number; sides: boolean } | null = null;
  private glee = 0;
  private joyLeft = 0;
  private party = 0;
  private flockLeft = 0;
  private lively = 6;
  private gust = 1;
  private subject = new Color("#5cd3ff");
  private streak = 0;
  private legs: Leg[] = [];
  private legTime = -1;
  private arrived: (() => void) | null = null;
  private hurry = 1;

  /** Builds a world without ever holding the page up for long. */
  static async open(small: boolean, steps: number, [own, ...friends]: string[], land?: number) {
    const park = new Park(document.createElement("canvas"), small);
    park.steps = steps;
    const place = placeAt(steps);
    const [realm] = await Promise.all([Realm.open(land ?? place.land, place.sky, small, park.lights), park.hero.become(own), park.bring(friends), park.sun.ready]);
    park.enter(realm);
    await park.renderer.compileAsync(park.scene, park.camera);
    return park;
  }

  private constructor(readonly canvas: HTMLCanvasElement, readonly small: boolean) {
    // Throws where there is no real graphics chip. Those devices keep the plain colored screen.
    this.renderer = new WebGLRenderer({ canvas, antialias: true, failIfMajorPerformanceCaveat: true, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    // Only the things that never move cast shadows, so one drawing of them is enough.
    this.renderer.shadowMap.autoUpdate = false;
    this.lights = new PMREMGenerator(this.renderer);
    this.scene.fog = this.fog;
    const light = this.sunLight;
    light.castShadow = true;
    light.shadow.mapSize.setScalar(2048);
    Object.assign(light.shadow.camera, { left: -60, right: 60, top: 48, bottom: -48, near: 1, far: 140 });
    light.shadow.bias = -0.0005;
    light.shadow.normalBias = 0.05;
    light.shadow.radius = 2;
    this.sun = new Sun();
    this.faceLight.position.set(-3, 5, 4);
    this.camera.add(this.sun.group, this.balloons.mesh, this.faceLight, this.faceLight.target);
    this.faceLight.target.position.set(0, 0, -10);
    const wings = paint({ side: 2 });
    this.flock = birds(wings, 7);
    this.flock.visible = false;
    for (let i = 0; i < 7; i++) this.flock.setColorAt(i, PETALS[1]);
    this.scene.add(this.skyLight, light, this.flock, sparks.mesh, this.hero.root, this.camera);
  }

  /* ---- Friends ---- */
  /** The child's character first, then everyone who came along. */
  get everyone() { return [this.hero, ...this.friends]; }
  /** Makes these the friends who walk along. Settles with true once somebody new came or somebody left. */
  async bring(names: string[]) {
    const key = names.join();
    if (key === this.invited) return false;
    this.invited = key;
    const next = names.map((name, i) => this.friends.find((f) => f.name === name) ?? new Toy(2.4 + i * 1.7));
    await Promise.all(next.map((toy, i) => toy.become(names[i])));
    const fresh = next.filter((toy) => !this.friends.includes(toy));
    // Somebody else was chosen in the meantime.
    if (this.invited !== key) { fresh.forEach((toy) => toy.dispose()); return false; }
    this.friends.forEach((toy) => { if (!next.includes(toy)) toy.dispose(); });
    this.friends = next;
    fresh.forEach((toy) => this.scene.add(toy.root));
    this.roam?.meet(fresh);
    this.lively = 5;
    return true;
  }
  /** Where a toy stands on the screen, and how much of the full size it has there. */
  private spot(i: number): [number, number, number] {
    const [own, other] = this.spots;
    if (i < 2) return [this.spots[i].x, this.spots[i].y, 1];
    // In the strip under a card everyone stands in one row.
    if (this.row) return [own.x + ((other.x - own.x) * (i - 1)) / this.friends.length, own.y, 1];
    const { width: w, height: h, card, pose } = this.frame;
    const side = i % 2 ? 1 : -1;
    const near = i % 2 ? other : own;
    // Beside a card there is only room behind the one in front.
    if (this.stage === "round" && (card || pose)) return [near.x + (side * this.spotSize * 0.2) / w, near.y - (this.spotSize * 0.72) / h, 0.8];
    return [near.x - side * 0.1, near.y - 0.09, 1];
  }

  /* ---- Lands ---- */
  /** Stands in a land that is ready. The one before it is taken down. */
  enter(realm: Realm) {
    const before = this.realm;
    this.realm = realm;
    this.sprouts = [];
    this.planted = 0;
    this.scene.add(realm.group);
    this.scene.environment = realm.env;
    this.scene.environmentIntensity = realm.light.night ? 0.7 : 0.6;
    this.fog.color.set(realm.light.look.fog);
    [this.fog.near, this.fog.far] = realm.light.night ? [55, 230] : [48, 190];
    this.skyLight.color.set(realm.light.look.shade[0]);
    this.skyLight.groundColor.set(realm.light.look.shade[1]);
    this.skyLight.intensity = realm.light.skyPower * 0.85;
    this.sunLight.position.set(Math.sin(realm.sunward) * 38, 40, Math.cos(realm.sunward) * 38);
    this.sunLight.color.set(realm.light.sun);
    this.sunLight.intensity = realm.light.sunPower * 1.75;
    this.renderer.shadowMap.needsUpdate = true;
    this.realm.unlock(chestsOpen(this.steps, realm.land));
    if (before) { this.scene.remove(before.group); before.dispose(); }
  }
  /** Starts building a land, or returns the one already on its way. */
  prepare(land: number, time: SkyTime) {
    if (this.ahead?.land === land && this.ahead.time === time) return this.ahead;
    this.ahead?.realm.then((realm) => realm.dispose(), () => {});
    const ahead: NonNullable<Park["ahead"]> = { land, time, realm: Realm.open(land, time, this.small, this.lights), ready: null };
    ahead.realm.then((realm) => { ahead.ready = realm; }, () => {});
    return (this.ahead = ahead);
  }
  private enterAhead() {
    if (!this.ahead?.ready) return;
    this.enter(this.ahead.ready);
    this.ahead = null;
  }
  /** Goes to another land with the screen closing and opening like an eye. */
  async visit(land: number) {
    const time = placeAt(this.steps).sky;
    const ahead = this.prepare(land, time);
    await this.iris(false);
    await ahead.realm;
    this.enterAhead();
    this.roam?.land();
    this.lively = 5;
    this.advance(0.016);
    this.draw();
    void this.iris(true);
  }
  iris(open: boolean) {
    this.canvas.getAnimations().forEach((a) => a.cancel());
    const [from, to] = open ? ["0%", "125%"] : ["125%", "0%"];
    const at = "at 50% 62%";
    return this.canvas.animate([{ clipPath: `circle(${from} ${at})` }, { clipPath: `circle(${to} ${at})` }], { duration: open ? 800 : 480, easing: open ? "cubic-bezier(.4, 0, .2, 1)" : "cubic-bezier(.6, 0, .9, .6)", fill: "both" }).finished.then((a) => { if (open) a.cancel(); }, () => {});
  }

  /** True while something worth drawing smoothly is going on. */
  get busy() { return this.lively > 0 || this.legs.length > 0 || sparks.busy || !!this.roam?.busy; }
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

  /** Puts the horizon, the sun and the toys where the page leaves room for them. */
  private compose() {
    this.row = false;
    this.sunSky = null;
    const { width: w, height: h, card, dock, top, sunTaken } = this.frame;
    const floor = dock ?? h;
    if (this.roam) {
      this.horizon = w < h ? 0.36 : 0.34;
      const room = Math.min(w * 0.27, h * 0.18, 150);
      this.sunShown = !sunTaken;
      this.sunGoal.set(this.sunGoal.x, sunTaken ? -0.3 : (top + room * 0.56) / h, room / h);
      return;
    }
    const { pose } = this.frame;
    if (pose) {
      this.horizon = pose.horizon;
      pose.spots.forEach(([x, y], i) => this.spots[i].set(x, y));
      this.spotSize = pose.size;
      this.sunShown = !!pose.sun;
      if (pose.sun) this.sunGoal.set(pose.sun.x, pose.sun.y, pose.sun.size / h);
      else this.sunGoal.set(this.sunGoal.x, -0.3, this.sunGoal.z);
      return;
    }
    if (this.legs.length || !card || this.stage !== "round") {
      this.horizon = this.legs.length ? 0.38 : w < h ? 0.4 : 0.42;
      this.spots[0].set(w < h ? 0.2 : 0.13, 0.9);
      this.spots[1].set(w < h ? 0.8 : 0.87, 0.9);
      this.spotSize = 1.15;
      this.sunShown = this.legs.length > 0 && !sunTaken;
      const room = Math.min(w * 0.3, h * 0.2, 170);
      const y = this.sunShown ? (top + room * 0.56) / h : -0.3;
      this.sunGoal.set(this.sunGoal.x, y, room / h);
      this.sunSky = { left: 0.16, right: 0.84, high: y, low: y, sides: false };
      return;
    }
    const above = card.top - top;
    const below = floor - card.bottom;
    const side = Math.min(card.left, w - card.right);
    // With open sky over the card the hills show just above it. Otherwise the view opens at the sides.
    this.horizon = above > 90 ? Math.min(0.42, (card.top - above * 0.2) / h) : side > 70 ? 0.44 : Math.max(0.14, (card.top + 20) / h);

    this.row = below > 58 && below * 0.72 > side;
    if (this.row) {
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

    // The sun gets the sky over the card, or the sky at both sides when that holds a bigger one.
    const over = Math.min(above * 0.98, w * 0.42, 200);
    const beside = Math.min(side * 0.98, 200);
    const sides = beside > over;
    const room = sides ? beside : over;
    this.sunShown = !sunTaken && room >= 76;
    const high = (top + (sides ? room * 0.62 : above * 0.44)) / h;
    const inset = (sides ? side / 2 : room / 2) / w;
    this.sunSky = { left: inset, right: 1 - inset, high: this.sunShown ? high : -0.25, low: this.sunShown ? (sides ? Math.max(high, this.horizon - (room * 0.6) / h) : high) : -0.25, sides };
    this.sunGoal.z = (this.sunShown ? room : Math.max(80, this.sunGoal.z * h)) / h;
  }

  cue(cue: ParkCue) {
    this.lively = 5;
    const friends = this.everyone;
    if (cue.type === "gather") {
      this.stage = "gather";
      this.balloons.stop();
    } else if (cue.type === "question") {
      if (this.stage !== "round") this.angle = this.heading(placeAt(this.steps).stop);
      this.stage = "round";
      friends.forEach((f) => { f.rest(false); f.greet(); });
      this.sun.feel("happy", 1);
      this.gust = 2.4;
    } else if (cue.type === "pick") {
      friends.forEach((f) => f.watch(6));
      this.sun.feel("think", 6);
    } else if (cue.type === "right" || cue.type === "fixed") {
      this.streak = cue.type === "right" ? cue.streak : 1;
      friends.forEach((f) => f.watch(0));
      this.hero.jump(3, true);
      this.friends.forEach((f) => f.jump(4));
      this.sun.feel("joy", 3.2, 1.3);
      this.glee = 1;
      this.joyLeft = 3.5;
      this.grow(Math.min(18, 9 + this.streak * 2));
      if (this.streak >= 2) this.flockLeft = 5;
      if (this.streak >= 3) this.balloons.rise(4);
    } else if (cue.type === "miss") {
      // Nothing sad ever happens here. The friends wave, and a soft wind goes by.
      friends.forEach((f) => { f.watch(0); f.greet(); });
      this.sun.feel("kind", 5);
      this.gust = 1.8;
    } else if (cue.type === "lesson") {
      friends.forEach((f) => { f.rest(true); f.watch(60); });
      this.sun.feel("happy", 1);
    } else {
      this.stage = "finish";
      this.lively = 14;
      this.balloons.rise(12);
      this.flockLeft = 7;
      this.glee = 1;
      this.joyLeft = 9;
      this.party = 9;
      this.compose();
      this.grow(26);
      friends.forEach((f, i) => f.jump(9 + i, true));
    }
    this.compose();
  }

  /* ---- One step along the trail ------------------------------------------------------------ */
  private heading(stop: number) { return stop * STEP; }
  /** The nearest turn of the circle for an angle, so the view never spins the long way round. */
  private near2(angle: number) { return this.angle + turnBetween(this.angle, angle); }

  /** Hops to the next stop, opens what is waiting there, and settles when it is time for the next question. */
  travel(steps: number) {
    this.finishTrip();
    const from = placeAt(steps - 1);
    const find = findAt(steps);
    const start = this.near2(this.heading(from.stop));
    const end = start + STEP;
    const big = this.streak >= 3;
    const hops = big ? 3 : 4;
    const legs: Leg[] = [];
    const lines = { a: 0, r: PATH };
    const place = new Vector3();
    const yaw = new Quaternion();
    let hop = -1;
    const run = (first: number, last: number, count: number, high: number, flip: boolean, lag = 0.98) => (t: number) => {
      const s = t < 1 ? t : 1;
      const a = first + (last - first) * s;
      const join = smooth(0, 0.3, s);
      const angle = lines.a + (a - lines.a) * join;
      const radius = lines.r + (PATH - lines.r) * join;
      const step = Math.min(count - 1, Math.floor(s * count));
      const part = s * count - step;
      if (step !== hop) { hop = step; playSound("hop", 0.92 + step * 0.07); }
      place.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
      place.y = height(place.x, place.z) + Math.sin(part * Math.PI) * high;
      const heading = angle + Math.PI / 2 - 0.42;
      const over = flip && step === count - 1 ? part * TAU : 0;
      yaw.setFromAxisAngle(UP, heading);
      if (over) { yaw.multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), over)); place.y += (this.hero.tall * this.hero.size * (1 - Math.cos(over))) / 2; }
      this.hero.carry(place, yaw, 1 + 0.16 * Math.sin(part * Math.PI) - 0.14 * Math.max(0, 1 - part * 7), "jump");
      this.friends.forEach((f, i) => { const back = angle - trail(i); const r = PATH + (i % 2 ? -0.9 : 0.9); f.goTo(Math.sin(back) * r, Math.cos(back) * r); });
      this.angle = start + (a - start) * lag;
    };
    const land = () => {
      const a = Math.atan2(this.hero.at.x, this.hero.at.z);
      this.hero.letGo(this.hero.at.x, this.hero.at.z, a + 0.4);
      hop = -1;
    };
    legs.push({ seconds: 0.3, start: () => { lines.a = this.near2(Math.atan2(this.hero.at.x, this.hero.at.z)); lines.r = Math.hypot(this.hero.at.x, this.hero.at.z); this.everyone.forEach((f) => f.rest(false)); } });

    if (find?.kind === "land") {
      // The gate at the end of the trail opens. Whether to move there is up to the child, later on.
      legs.push({ seconds: big ? 1.25 : 1.35, run: run(start, end, hops, big ? 1.9 : 1, big) });
      legs.push({ seconds: 3, start: () => {
        this.steps = steps;
        land();
        this.hero.jump(3, true); this.friends.forEach((f) => f.jump(4));
        sparks.burst(this.hero.at.clone().setY(this.hero.at.y + 1.4), PARTY, 90, 7.5, 0.13);
        this.sun.feel("joy", 3, 1);
        this.balloons.rise(4); this.flockLeft = 5; this.glee = 1; this.joyLeft = 4; this.party = 4;
        this.onFind(find);
        playSound("gate"); playSound("win");
      } });
    } else {
      legs.push({ seconds: big ? 1.25 : 1.35, run: run(start, end, hops, big ? 1.9 : 1, big) });
      if (find) {
        const chest = this.realm.chests[find.chest - 1];
        // In a land whose chests are open already, this one shuts so that it can open again.
        chest.want = 0;
        const elsewhere = find.land !== this.realm.land;
        const front = chest.root.position.clone().add(new Vector3(0, 0.9, 0));
        legs.push({ seconds: 0.55, start: () => { this.steps = steps; land(); this.hero.jump(1); chest.shake(); } });
        legs.push({ seconds: 1.05, start: () => { chest.want = 1; playSound("chest"); sparks.burst(front, PARTY, 90, 7.5, 0.13); this.glee = 1; this.joyLeft = 3; this.party = 3; this.hero.jump(2, true); this.friends.forEach((f) => f.jump(2)); this.sun.feel("joy", 3, 1); if (find.kind === "tokens" || elsewhere) this.onFind(find); } });
        // A toy that belongs in another land waits there. The banner says where.
        if (find.kind === "treasure" && !elsewhere) {
          const gift = this.realm.site.treasures[find.chest - 1];
          const at = treasureAt(find.chest - 1);
          legs.push({ seconds: 2.7, start: () => { this.onFind(find); gift.visible = true; }, run: (t) => {
            // The view turns around, and there stands the new toy.
            this.swing = smooth(0, 0.22, t) * (1 - smooth(0.86, 1, t));
            // Behind the turning view, the toys come over to look at it.
            if (t > 0.09 && t < 0.9 && !this.crossed) {
              this.crossed = true;
              const a = Math.atan2(at.x, at.z);
              this.hero.snap(Math.sin(a + 0.062) * 36.4, Math.cos(a + 0.062) * 36.4, a + Math.PI);
              this.friends.forEach((f, i) => { const b = a + (i ? (i % 2 ? 0.125 : -0.125) : -0.062); const r = i ? 37.6 : 36.4; f.snap(Math.sin(b) * r, Math.cos(b) * r, a + Math.PI); f.jump(4); });
              this.hero.jump(3, true);
            }
            if (t > 0.93 && this.crossed) {
              this.crossed = false;
              const a = Math.atan2(at.x, at.z);
              this.hero.snap(Math.sin(a) * PATH, Math.cos(a) * PATH, a); this.friends.forEach((f, i) => f.snap(Math.sin(a - trail(i)) * PATH, Math.cos(a - trail(i)) * PATH, a));
            }
            const s = Math.min(1, Math.max(0, t * 3.2 - 0.35));
            const grown = s >= 1 ? 1 : Math.max(0.001, 1 - Math.exp(-6 * s) * Math.cos(s * 12));
            gift.position.copy(at).multiplyScalar(1 - grown);
            gift.scale.setScalar(grown);
            if (s > 0 && !this.popped) { this.popped = true; sparks.burst(at.clone().setY(at.y + 1.6), PARTY, 60, 7, 0.16); playSound("star"); }
          } });
          legs.push({ seconds: 0, start: () => { this.popped = this.crossed = false; this.swing = 0; gift.position.set(0, 0, 0); gift.scale.setScalar(1); } });
        } else legs.push({ seconds: elsewhere ? 1.8 : 0.9 });
      } else legs.push({ seconds: 0.35, start: () => { this.steps = steps; land(); this.everyone.forEach((f) => f.jump(1)); sparks.burst(this.hero.at.clone().setY(this.hero.at.y + 0.3), PARTY, big ? 40 : 16, 4, 0.09); } });
    }
    this.legs = legs;
    this.legTime = -1;
    this.hurry = 1;
    this.compose();
    return new Promise<void>((done) => { this.arrived = done; });
  }
  private popped = false;
  private crossed = false;
  /** A tap during a trip makes it quick. */
  hasten() { if (!this.legs.length) return false; this.hurry = 3.5; return true; }

  private walk(dt: number) {
    let left = dt * this.hurry;
    while (this.legs.length) {
      const leg = this.legs[0];
      if (this.legTime < 0) { this.legTime = 0; leg.start?.(); }
      this.legTime += left;
      leg.run?.(leg.seconds ? Math.min(1, this.legTime / leg.seconds) : 1, left);
      if (this.legTime < leg.seconds || (leg.until && !leg.until())) return;
      left = leg.until ? 0 : this.legTime - leg.seconds;
      this.legs.shift();
      this.legTime = -1;
    }
    this.finishTrip();
  }
  private finishTrip() {
    const done = this.arrived;
    this.arrived = null;
    this.legs = [];
    this.legTime = -1;
    if (this.hero.held && !this.roam) this.hero.letGo(this.hero.at.x, this.hero.at.z, this.hero.heading);
    if (done) { this.lively = 4; this.compose(); done(); }
  }
  /** Goes straight to a step, for a world that holds still. */
  async jumpTo(steps: number, land = placeAt(steps).land) {
    const before = placeAt(this.steps);
    const place = placeAt(steps);
    this.steps = steps;
    if (land !== this.realm.land || place.sky !== before.sky) {
      await this.prepare(land, place.sky).realm;
      this.enterAhead();
    } else this.realm.unlock(chestsOpen(steps, land));
    this.settle({ stage: this.stage, index: 0 });
  }

  /* ---- Flowers ---- */
  /** A finger on the grass plants a flower there. Returns false when it touched the sky. */
  touch(x: number, y: number) {
    const at = this.ground(x / this.frame.width, y / this.frame.height);
    if (!at) return false;
    this.lively = 3;
    this.plant(at, 0);
    playSound("pop", 0.9 + Math.random() * 0.4);
    sparks.burst(at.clone().setY(at.y + 0.3), PARTY, 8, 3, 0.07);
    // Whoever stands nearest is glad about it.
    this.everyone.reduce((a, b) => (b.at.distanceTo(at) < a.at.distanceTo(at) ? b : a)).jump(1);
    this.glee = Math.max(this.glee, 0.4);
    return true;
  }
  private grow(count: number) {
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
      if (at && this.everyone.every((f) => f.at.distanceTo(at) > 0.62)) this.plant(at, i * 0.05);
    }
  }
  plant(at: Vector3, wait: number) {
    const { gardens, flowers } = this.realm;
    const slot = this.planted++ % (flowers * 2);
    const mesh = gardens[slot % 2];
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
    putAt.compose(sprout.at, turnTo.setFromAxisAngle(UP, sprout.turn + (1 - Math.min(1, grown)) * 2.4), scaleTo.set(sprout.size * Math.min(1, s * 1.1), sprout.size * s, sprout.size * Math.min(1, s * 1.1)));
    sprout.mesh.setMatrixAt(sprout.slot, putAt);
    sprout.mesh.instanceMatrix.needsUpdate = true;
  }

  /** A line from the eye through a point on the screen, both from 0 to 1. */
  ray(x: number, y: number) {
    const from = new Vector3(x * 2 - 1, 1 - y * 2, -1).unproject(this.camera);
    const to = new Vector3(x * 2 - 1, 1 - y * 2, 0.5).unproject(this.camera);
    return new Ray(from, to.sub(from).normalize());
  }
  /** The point on the ground under a point on the screen. */
  ground(x: number, y: number, far = 46) {
    const ray = this.ray(x, y);
    if (ray.direction.y > -0.03) return null;
    const at = new Vector3();
    let near = 0;
    for (let d = 1; d < far; d += 0.8) {
      ray.at(d, at);
      if (at.y < height(at.x, at.z)) {
        for (let end = d, i = 0; i < 7; i++) {
          const middle = (near + end) / 2;
          ray.at(middle, at);
          if (at.y < height(at.x, at.z)) end = middle; else near = middle;
        }
        at.y = height(at.x, at.z);
        return Math.hypot(at.x, at.z) > 12 ? at : null;
      }
      near = d;
    }
    return null;
  }

  /** Jumps to where the child already is, for a world that opened late or that holds still. */
  settle(state: ParkState) {
    this.stage = state.stage;
    this.angle = this.heading(placeAt(this.steps).stop);
    this.aerial = state.stage === "round" ? 0 : 1;
    this.near = this.swing = 0;
    this.compose();
    if (this.roam) { this.roam.land(); return; }
    this.view(1, true);
    this.view(1, true);
    this.everyone.forEach((f, i) => { const [x, y] = this.spot(i); const at = this.ground(x, y); if (at) f.snap(at.x, at.z, this.angle); });
  }

  /* ---- The view ---- */
  private view(dt: number, now = false) {
    const speed = now ? 1e6 : 1;
    this.shift = damp(this.shift, this.horizon, 3.4 * speed, dt);
    if (this.roam) this.roam.view(this.camera, dt);
    else {
      const trip = this.legs.length > 0;
      if (this.stage !== "round" && !trip) this.angle += dt * (this.stage === "finish" ? 0.05 : 0.035);
      this.aerial = damp(this.aerial, this.stage === "round" || trip ? 0 : this.stage === "finish" ? 0.8 : 1, 1.9 * speed, dt);
      this.near = damp(this.near, trip ? 1 : 0, 4.2 * speed, dt);
      const portrait = this.camera.aspect < 0.8;
      const away = AWAY - this.near * (portrait ? 1.6 : 3) - this.swing * (portrait ? 5 : 3.5);
      const x = Math.sin(this.angle) * away;
      const z = Math.cos(this.angle) * away;
      const tall = height(x, z) + (portrait ? 4.1 : 3.7) + this.aerial * 4.2 - this.near * 0.5;
      this.camera.position.set(x, tall + 0.05 * Math.sin(this.time * 0.7), z);
      this.camera.rotation.set(0, this.angle - glide(this.swing) * Math.PI + 0.012 * Math.sin(this.time * 0.31), 0, "YXZ");
    }
    this.camera.updateProjectionMatrix();
    // Slides the view up or down like an architect's camera, so trees stay upright wherever the horizon goes.
    this.camera.projectionMatrix.elements[9] = -(1 - 2 * this.shift);
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
    this.camera.updateMatrixWorld();
  }
  private shift = 0.36;

  /** Moves everything on by `dt` seconds. */
  advance(dt: number) {
    this.time += dt;
    clock.value = this.time;
    const t = this.time;
    this.lively = Math.max(0, this.lively - dt);
    this.gust = damp(this.gust, 1, 0.9, dt);
    breeze.value = this.gust;
    this.joyLeft -= dt;
    this.party = Math.max(0, this.party - dt);
    this.glee = damp(this.glee, this.joyLeft > 0 ? 1 : 0, 1.6, dt);
    if (this.legs.length) this.walk(dt);
    this.realm.advance(t, dt, this.glee, this.party);
    this.roam?.advance(dt, t);
    this.view(dt);
    sparks.update(dt);
    this.sprouts = this.sprouts.filter((sprout) => {
      sprout.age += dt;
      if (sprout.age > 0) this.raise(sprout, sprout.age);
      return sprout.age < 1.6;
    });
    this.sky(dt);
    this.company(dt);
  }
  draw() { this.renderer.render(this.scene, this.camera); }
  celebrate(seconds: number) { this.glee = 1; this.joyLeft = seconds; this.party = seconds; this.sun.feel("joy", seconds, 1); }

  /** Everything that hangs in front of the camera: the sun and the party balloons. */
  private sky(dt: number) {
    const far = 60;
    const tall = Math.tan((FOV * Math.PI) / 360) * far * 2;
    // How far to the right of straight ahead the sun is.
    const turned = this.camera.rotation.y + Math.PI - this.realm.sunward;
    const across = Math.sin(turned);
    const facing = Math.cos(turned);
    if (this.sunSky) {
      // During practice it cheers for every answer, so it stays in the free sky and only drifts across as the child gets on.
      const { left, right, high, low, sides } = this.sunSky;
      const x = sides ? (Math.abs(across) > 0.12 ? across > 0 : this.sunGoal.x > 0.5) ? right : left : left + (right - left) * (0.5 + across * 0.5);
      this.sunGoal.set(x, low + (high - low) * (0.5 + facing * 0.5), this.sunGoal.z);
    }
    this.sunAt.lerp(this.sunGoal, 1 - Math.exp(-3.6 * dt));
    // A child who walks around freely sees it where it hangs, and turns away from it like from anything else.
    const away = !!this.roam && facing < 0.2;
    if (this.roam) this.sunAt.x = this.sunGoal.x = 0.5 + (across / Math.max(0.2, facing) / (tall * this.camera.aspect)) * far;
    const place = (object: Object3D, x: number, y: number) => object.position.set((x - 0.5) * tall * this.camera.aspect, (this.shift - y) * tall, -far);
    place(this.sun.group, this.sunAt.x, this.sunAt.y);
    this.sun.group.scale.setScalar((this.sunAt.z * tall) / 2.12);
    this.sun.group.visible = this.sunAt.y > -0.2 && !away;
    this.sun.update(dt, this.time);

    const deep = 80;
    const high = Math.tan((FOV * Math.PI) / 360) * deep * 2;
    this.balloons.update(dt, high, high * this.camera.aspect, this.shift * high, deep);
  }

  /** The friends, the butterflies and the birds. */
  private company(dt: number) {
    const eye = this.camera.position;
    this.camera.getWorldDirection(ahead);
    if (!this.roam) this.everyone.forEach((friend, i) => {
      if (this.legs.length) friend.size = damp(friend.size, 1.3, 5, dt);
      else {
        const [x, y, part] = this.spot(i);
        const at = this.ground(x, y);
        if (at) {
          friend.goTo(at.x, at.z);
          // Big enough to see, small enough to stay clear of the card.
          const depth = at.clone().sub(eye).dot(ahead);
          const perMeter = this.frame.height / (Math.tan((FOV * Math.PI) / 360) * 2 * depth);
          const want = this.stage === "round" && (this.frame.card || this.frame.pose) ? this.spotSize / (friend.tall * perMeter) : this.spotSize;
          friend.size = damp(friend.size, Math.min(2, Math.max(0.35, want * part)), 4, dt);
        }
      }
      friend.update(dt, this.time, eye, this.stage === "finish");
    });

    const t = this.time;
    const right = side.set(1, 0, 0).applyQuaternion(this.camera.quaternion);
    const yaw = this.camera.rotation.y;
    const flutter = this.realm.flutter;
    if (flutter) {
      for (let i = 0; i < flutter.count; i++) {
        const own = i * 1.713;
        const near = 8.5 + (i % 4) * 2.2;
        const wide = near * 0.49 * this.camera.aspect;
        const across = Math.sin(t * 0.23 + own * 2.1) * wide * 1.02 + Math.sin(t * 0.9 + own) * 0.35;
        point.copy(eye).addScaledVector(ahead, near).addScaledVector(right, across);
        const rise = 0.55 + (i % 3) * 0.45 + 0.4 * Math.sin(t * 1.1 + own * 3) + this.glee * (0.7 + (i % 5) * 0.65);
        point.y = height(point.x, point.z) + rise;
        turnTo.setFromAxisAngle(UP, yaw + Math.PI / 2 + Math.sin(t * 0.7 + own) * 1.6);
        flutter.setMatrixAt(i, putAt.compose(point, turnTo, scaleTo.setScalar(0.85)));
      }
      flutter.instanceMatrix.needsUpdate = true;
    }

    this.flock.visible = this.flockLeft > 0;
    if (!this.flock.visible) return;
    this.flockLeft -= dt;
    const through = 1 - this.flockLeft / 5;
    const deep = 26;
    const wide = deep * 0.49 * this.camera.aspect + 6;
    const tall = deep * 0.976;
    for (let i = 0; i < this.flock.count; i++) {
      const row = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
      point.copy(eye).addScaledVector(ahead, deep + row * 0.8).addScaledVector(right, -wide + through * wide * 2 - Math.abs(row) * 1.5);
      point.y = eye.y + tall * this.shift * 0.5 + row * 0.35 + Math.sin(t * 2 + i) * 0.25 + Math.sin(through * 3) * 1.4;
      turnTo.setFromAxisAngle(UP, yaw + Math.PI / 2);
      this.flock.setMatrixAt(i, putAt.compose(point, turnTo, scaleTo.setScalar(0.95)));
    }
    this.flock.instanceMatrix.needsUpdate = true;
  }

  /** Thins the grass for a device that is falling behind. */
  thin() { if (this.realm.meadow) this.realm.meadow.count = Math.floor(this.realm.meadow.count / 2.5); }

  dispose() {
    this.ahead?.realm.then((realm) => realm.dispose(), () => {});
    this.realm?.dispose();
    this.scene.remove(sparks.mesh);
    this.scene.traverse((object) => {
      const mesh = object as Mesh;
      mesh.geometry?.dispose();
      for (const material of [mesh.material ?? []].flat()) material.dispose();
    });
    this.lights.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
/** How far behind the child each friend hops along, as a turn of the circle. */
const trail = (i: number) => 0.085 + i * 0.05;
const putAt = new Matrix4();
const turnTo = new Quaternion();
const scaleTo = new Vector3();
const point = new Vector3();
const side = new Vector3();
const ahead = new Vector3();
