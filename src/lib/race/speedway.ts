import {
  NeutralToneMapping, Color, DirectionalLight, DoubleSide, Fog, HemisphereLight, Matrix4, Mesh, MeshBasicMaterial, PCFShadowMap, PerspectiveCamera, PMREMGenerator,
  Quaternion, Scene, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer, type InstancedMesh, type Material,
} from "three";
import { sky } from "../park/build";
import { Sun } from "../park/cast";
import { breeze, clock, paint, TAU } from "../park/kit";
import type { Look } from "../park/land";
import { PARTY, smooth, sparks } from "../park/site";
import { pictures, surfaces } from "../park/surface";
import { Toy } from "../park/toy";
import { shades } from "../park/vapor";
import { playSound } from "../sound";
import { Car } from "./car";
import { carPower, CUPS, LAPS, RACERS, type CarPower, type RaceLook } from "./parts";
import { build, gridSpot, PADS, PIT, type Scenery } from "./scenery";
import { beside, COUNT, CURB, EDGE, floor, HALF, isBridge, LENGTH, nearest, roadAt, terrain, turnTo, UNDER, wallAt, type Near } from "./track";

const damp = (from: number, to: number, speed: number, dt: number) => to + (from - to) * Math.exp(-speed * dt);
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
const wrap = (s: number) => ((s % LENGTH) + LENGTH) % LENGTH;
/** The short way around, in meters. */
const between = (from: number, to: number) => wrap(to - from + LENGTH / 2) - LENGTH / 2;

const LOOK: Look = {
  grass: "#4f9a38", light: "#7cba47", far: "#5c9150", path: "#565b66", edge: "#ffffff", shore: "#7cba47",
  sky: ["#d8f3ff", "#5cc0ff", "#1c7fe6"], fog: "#d0ecff", shade: ["#eaf6ff", "#8fae66"], sun: "#fff0cc",
  water: ["#0fa7d8", "#5fe6e2", "#ffffff"], blades: ["#4f8a33", "#a3c45c"], air: null, cloud: ["#cfe6fb", "#ffffff"],
};
/** The sun stands ahead and to the right of the start. */
const SUNWARD = new Vector3(0.62, 0.66, -0.42).normalize();
const FOV = 58;
const GRAVITY = 21;
const REACH = 1.05;
/** Seconds of the countdown: three red lights, then green. */
const COUNTDOWN = 3.6;

export type RaceMode = "drive" | "garage" | "grid" | "race" | "done";
export type RaceEvent =
  | { type: "count"; left: number }
  | { type: "go" }
  | { type: "lap"; lap: number }
  | { type: "last" }
  | { type: "jump"; seconds: number }
  | { type: "finish"; place: number; seconds: number };
/** What the screen shows while driving. */
export type RaceStatus = { mode: RaceMode; place: number; lap: number; charge: number; turbo: boolean; speed: number };
/** The part of the screen nothing covers, in CSS pixels. */
export type RaceFrame = { width: number; height: number; free: { left: number; top: number; right: number; bottom: number } };

const RIVAL_LOOKS: RaceLook[] = [
  { body: "roadster", paint: "blue", stripe: "lines", wheels: "steel", wing: "small" },
  { body: "formula", paint: "yellow", stripe: "none", wheels: "red", wing: "small" },
  { body: "rocket", paint: "purple", stripe: "star", wheels: "gold", wing: "none" },
  { body: "roadster", paint: "green", stripe: "flames", wheels: "gold", wing: "big" },
  { body: "formula", paint: "orange", stripe: "lines", wheels: "steel", wing: "big" },
];
/** Drives along the road by itself, `s` meters from the start and `lat` beside the middle. */
type Rival = { car: Car; toy: Toy; s: number; lat: number; lane: number; v: number; top: number; grip: number; gone: number; bump: number; out: boolean; beat: number; aside: number };

/**
 * The speedway: a 3D world of its own, with one car to drive and others to race. It listens
 * to nobody. A screen tells it what the thumbs do (`steer`, `boost`), what to show (`garage`,
 * `line`, `free`) and when time passes (`advance`, `draw`).
 */
export class Speedway {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(FOV, 1, 0.3, 460);
  readonly car: Car;
  readonly hero = new Toy(0);
  mode: RaceMode = "drive";
  onEvent: (event: RaceEvent) => void = () => {};
  power: CarPower = carPower([]);
  /** Where the child's car is and how it moves. */
  readonly me = { at: new Vector3(), yaw: 0, v: 0, up: 0, air: 0, near: nearest(0, 65) as Near, s: 0, gone: 0, steer: 0, turbo: 0, push: 0, charge: 1, pitch: 0, roll: 0, bumped: 0, side: 0, slid: 0, still: 0 };
  /** Where the car was when it last got anywhere. */
  private moved = new Vector3();
  readonly rivals: Rival[] = [];
  scenery!: Scenery;

  private paints: Material;
  private leafy!: Material;
  private lights: PMREMGenerator;
  private sun = new Sun();
  private shadows: InstancedMesh;
  private input = { x: 0, y: 0 };
  private time = 0;
  private clock = 0;
  private counted = 0;
  private place = RACERS;
  private lap = 1;
  private cup = 0;
  private dust = 0;
  private frame: RaceFrame = { width: 1, height: 1, free: { left: 0, top: 0, right: 1, bottom: 1 } };
  private eyeYaw = 0;
  private eye = new Vector3();
  private aim = new Vector3();
  private fresh = true;
  private still = false;

  static async open(small: boolean, own: string, look: RaceLook, others: string[]) {
    const way = new Speedway(document.createElement("canvas"));
    try {
      await Promise.all([surfaces(small), way.hero.become(own), way.sun.ready, ...others.slice(0, RACERS - 1).map((name, i) => way.enlist(name, i))]);
      way.leafy = paint({ map: pictures.leaves.value, alphaTest: 0.42, side: DoubleSide });
      const pieces = build(way.paints, way.leafy, small);
      let since = performance.now();
      for (;;) {
        const { done, value } = pieces.next();
        if (done) { way.scenery = value; break; }
        if (performance.now() - since < 9) continue;
        await new Promise((next) => setTimeout(next, 0));
        since = performance.now();
      }
      way.furnish();
      way.car.dress(look);
      way.free();
      way.advance(0.016);
      await way.renderer.compileAsync(way.scene, way.camera);
      return way;
    } catch (error) { way.dispose(); throw error; }
  }

  private constructor(readonly canvas: HTMLCanvasElement) {
    // Throws where there is no real graphics chip, and the screen says so.
    this.renderer = new WebGLRenderer({ canvas, antialias: true, failIfMajorPerformanceCaveat: true, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = SRGBColorSpace;
    // Keeps bright paint bright: a yellow car stays yellow in the sun.
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    // Only what never moves casts a real shadow, so one drawing of them is enough. Cars have soft ones.
    this.renderer.shadowMap.autoUpdate = false;
    this.lights = new PMREMGenerator(this.renderer);
    this.paints = paint();
    this.car = new Car(this.paints);
    this.shadows = shades(RACERS);
    this.scene.add(this.car.root, this.hero.root, this.shadows, sparks.mesh, this.camera);
    this.hero.size = 0.86;
    this.camera.add(this.sun.group);
  }
  private async enlist(name: string, i: number) {
    const toy = new Toy(i);
    toy.size = 0.86;
    await toy.become(name);
    const car = new Car(this.paints);
    car.dress(RIVAL_LOOKS[i]);
    this.rivals[i] = { car, toy, s: 0, lat: 0, lane: 0, v: 0, top: 13, grip: 12, gone: 0, bump: 0, out: true, beat: i * 1.9, aside: 0 };
    this.scene.add(car.root, toy.root);
  }
  private furnish() {
    const dome = sky(LOOK, false);
    const room = new Scene();
    const inside = dome.clone();
    const bulb = new Mesh(new SphereGeometry(16, 12, 8), new MeshBasicMaterial({ color: new Color(LOOK.sun).multiplyScalar(9) }));
    bulb.position.copy(SUNWARD).setLength(120);
    const under = new Mesh(new SphereGeometry(150, 16, 8, 0, TAU, Math.PI / 2, Math.PI / 2), new MeshBasicMaterial({ color: LOOK.shade[1], side: DoubleSide }));
    room.add(inside, bulb, under);
    this.scene.environment = this.lights.fromScene(room, 0.02, 1, 400).texture;
    this.scene.environmentIntensity = 0.6;
    for (const { geometry, material } of [bulb, under]) { geometry.dispose(); material.dispose(); }
    // Farther off than any hill.
    dome.scale.setScalar(2.6);
    this.scene.fog = new Fog(LOOK.fog, 90, 330);
    const light = new DirectionalLight(LOOK.sun, 4.5);
    light.position.copy(SUNWARD).multiplyScalar(170);
    light.castShadow = true;
    light.shadow.mapSize.setScalar(4096);
    Object.assign(light.shadow.camera, { left: -125, right: 125, top: 110, bottom: -110, near: 20, far: 330 });
    light.shadow.bias = -0.0008;
    light.shadow.normalBias = 0.09;
    light.shadow.radius = 2;
    this.scene.add(dome, light, new HemisphereLight(LOOK.shade[0], LOOK.shade[1], 0.85), this.scenery.group);
    this.renderer.shadowMap.needsUpdate = true;
  }

  /* ---- What the screen asks for ------------------------------------------------------- */
  arrange(frame: RaceFrame, pixelRatio: number) {
    this.frame = frame;
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(frame.width, frame.height, false);
    this.camera.aspect = frame.width / frame.height;
  }
  /** x to the right and y ahead, together at most 1 long. */
  steer(x: number, y: number) { this.input.x = x; this.input.y = y; }
  boost() {
    const { me } = this;
    if (me.charge < 1 || me.turbo > 0 || !(this.mode === "drive" || this.mode === "race")) return false;
    me.charge = 0;
    me.turbo = this.power.turbo;
    playSound("rocket", 1.2);
    return true;
  }
  tune(owned: string[]) { this.power = carPower(owned); }

  /** Drives around wherever the child likes, with a few others out for a spin. */
  free() {
    if (this.mode !== "drive" || !this.time) {
      const from = this.mode === "garage" || !this.time ? nearest(PIT.x, 64).s : null;
      {
        const s = from ?? this.me.s; const [x, , z] = beside(s, 0); this.put(x, z, roadAt(s).yaw, from === null ? this.me.v : 0);
      }
      this.rivals.forEach((r, i) => { r.out = i < 3; r.top = 12.5 + i * 0.8; r.grip = 9; if (from !== null) { r.s = LENGTH * (0.12 + i * 0.27); r.lat = r.lane = i % 2 ? 2.2 : -2.2; } });
    }
    this.mode = "drive";
    this.scenery.lights(0);
  }
  /** Stands in front of the garage, to be painted and fitted. */
  garage() {
    this.mode = "garage";
    this.put(PIT.x, PIT.z, PIT.yaw + 0.6);
    this.scenery.lights(0);
  }
  /** Lines up for a race. The child starts at the back, where there is somebody to overtake. */
  line(cup: number) {
    const { top: [low, high], grip } = CUPS[cup];
    this.cup = cup;
    this.mode = "grid";
    this.clock = this.counted = 0;
    this.place = RACERS;
    this.lap = 1;
    this.rivals.forEach((r, i) => {
      const spot = gridSpot(i);
      // The quickest starts in front.
      Object.assign(r, { ...spot, gone: spot.s, lane: spot.lat * 0.8, v: 0, out: true, grip, top: high - ((high - low) * i) / (RACERS - 2), bump: 0 });
    });
    const spot = gridSpot(RACERS - 1);
    const [x, , z] = beside(spot.s, spot.lat);
    this.put(x, z, roadAt(spot.s).yaw);
    this.me.gone = spot.s;
    this.me.charge = 0.35;
    this.scenery.lights(0);
  }
  private put(x: number, z: number, yaw: number, v = 0) {
    const { me } = this;
    me.near = nearest(x, z);
    Object.assign(me, { yaw, v, up: 0, air: 0, steer: 0, turbo: 0, push: 0, charge: Math.max(me.charge, 0.5), pitch: 0, roll: 0, s: me.near.s });
    me.at.set(x, floor(x, z, me.near), z);
    this.fresh = true;
  }
  get status(): RaceStatus {
    const { me } = this;
    return { mode: this.mode, place: this.place, lap: Math.min(LAPS, this.lap), charge: me.charge, turbo: me.turbo > 0, speed: Math.abs(me.v) };
  }

  /* ---- Time ----------------------------------------------------------------------------- */
  advance(dt: number) {
    const t = (this.time += dt);
    clock.value = t;
    breeze.value = 1;
    const racing = this.mode === "race" || this.mode === "done";
    if (this.mode === "grid") this.count(dt);
    if (racing) this.clock += dt;
    this.rivals.forEach((r) => this.ride(r, dt));
    if (this.mode !== "garage" && this.mode !== "grid") this.drive(dt);
    if (this.mode === "race") this.rank();
    this.show(dt);
    this.scenery.advance(t, dt);
    sparks.update(dt);
    this.view(dt);
  }
  draw() { this.renderer.render(this.scene, this.camera); }

  private count(dt: number) {
    this.clock += dt;
    const n = Math.min(3, Math.floor(this.clock / (COUNTDOWN / 4) + 0.35));
    if (n > this.counted && n <= 3) { this.counted = n; this.scenery.lights(n); playSound("bell", 0.85); this.onEvent({ type: "count", left: 4 - n }); }
    if (this.clock < COUNTDOWN) return;
    this.mode = "race";
    this.clock = 0;
    this.scenery.lights(4);
    this.scenery.cheer(4);
    playSound("bell", 1.45);
    this.onEvent({ type: "go" });
  }

  /** The child's car. It follows the road by itself as long as it is pushed ahead, and the child steers across it. */
  private drive(dt: number) {
    const { me, power, input } = this;
    const race = this.mode === "race";
    const done = this.mode === "done";
    const long = Math.min(1, Math.hypot(input.x, input.y));
    const back = !done && input.y < -0.55 && Math.abs(input.x) < 0.75;
    const push = done ? 0.55 : back ? 0 : long;
    me.push = push;
    const wantSteer = done ? clamp((me.near.lat - 0) * -0.12, -0.4, 0.4) : input.x;
    me.steer = damp(me.steer, wantSteer, 8, dt);
    const lat = me.near.lat;
    const onRoad = me.near.far < HALF + CURB + 0.6;
    const grass = !onRoad && !me.air;
    me.turbo = Math.max(0, me.turbo - dt);
    if (!me.turbo) me.charge = Math.min(1, me.charge + dt / power.refill);

    /* Speed */
    const top = power.top * (me.turbo ? 1.36 : 1) * (grass ? Math.min(1, power.grass + (me.turbo ? 0.25 : 0)) : 1);
    if (!me.air) {
      const want = back ? -6.5 : push * top;
      if (back) me.v = Math.max(want, me.v - (me.v > 0 ? 24 : 9) * dt);
      else if (me.v < want) me.v = Math.min(want, me.v + power.push * (me.turbo ? 2.4 : 1) * (1.2 - Math.max(0, me.v) / want) * dt);
      else me.v = damp(me.v, want, push ? 1.6 : 0.95, dt);
      if (onRoad && me.v > 0) {
        // Tires hold a car in a turn up to a certain speed.
        const bend = Math.max(...[1, 5, 9].map((m) => Math.abs(roadAt(me.s + m).bend)));
        const most = Math.sqrt((power.grip * (me.turbo ? 1.25 : 1)) / Math.max(0.002, bend));
        if (me.v > most) me.v = damp(me.v, most, 2.6, dt);
      }
    }

    /* Direction */
    const rate = me.steer * 1.9 * Math.max(race || done ? 0 : 0.4 * long, Math.min(1, Math.abs(me.v) / 6)) * (1 - Math.min(0.42, Math.abs(me.v) / 70)) * Math.sign(me.v || 1);
    let turned = -rate * dt;
    if (me.near.far < HALF + CURB + 4 && me.v > 1 && !me.air) {
      const road = roadAt(me.s);
      const way = race || done || Math.cos(me.yaw - road.yaw) > 0 ? 1 : -1;
      const ahead = road.yaw + (way < 0 ? Math.PI : 0);
      const off = turnTo(me.yaw, ahead);
      if (Math.abs(off) < 1.1) {
        turned += road.bend * way * me.v * dt * (1 - 0.25 * Math.abs(me.steer)) * push;
        // A race stays on the road: near the edge the car straightens out by itself.
        const edge = Math.abs(lat) - (HALF - 2);
        if (race && edge > 0 && Math.sign(off) === Math.sign(lat)) turned += off * (1 - Math.exp(-(2 + 4 * edge) * dt));
        // Steering never spins a racing car around.
        if (race && Math.abs(off) > 0.55 && Math.sign(-turned) === Math.sign(off)) turned *= clamp((0.85 - Math.abs(off)) / 0.3, 0, 1);
        if (Math.abs(me.steer) < 0.2 && push > 0.3) {
          const over = Math.sign(lat) * Math.max(0, Math.abs(lat) - (HALF - 2.4));
          turned += turnTo(me.yaw, ahead + way * clamp(over * 0.14, -0.5, 0.5)) * (1 - Math.exp(-2.8 * dt));
        }
      } else if (race || done) turned += Math.sign(off) * 2.1 * dt;
    }
    me.yaw += turned;

    /* Moving, and what stands in the way */
    const from = { x: me.at.x, z: me.at.z, y: me.at.y };
    me.at.x += Math.sin(me.yaw) * me.v * dt;
    me.at.z += Math.cos(me.yaw) * me.v * dt;
    const above = me.at.y - beside(me.s, 0)[1];
    const high = isBridge(me.near.index) && above > -UNDER && above < 2;
    me.near = race || done || high || (me.near.far < HALF + CURB + 2 && above > -UNDER) ? nearest(me.at.x, me.at.z, me.near.index) : nearest(me.at.x, me.at.z, undefined, me.at.y);
    const wall = race || done || high || me.near.far < HALF + CURB + 0.5 ? wallAt(me.near.index, race || done) : Infinity;
    if (Math.abs(me.near.lat) > wall) {
      const side = Math.sign(me.near.lat);
      // Never farther out than before, and back in without a jump.
      const [x, , z] = beside(me.near.s, side * Math.max(wall, Math.min(Math.abs(me.near.lat), Math.abs(lat)) - 6 * dt));
      me.at.x = x;
      me.at.z = z;
      me.near = nearest(x, z, me.near.index);
      me.v *= Math.exp(-0.5 * dt);
      const road = roadAt(me.near.s);
      const way = Math.cos(me.yaw - road.yaw) > 0 ? road.yaw : road.yaw + Math.PI;
      me.yaw += turnTo(me.yaw, way) * (1 - Math.exp(-7 * dt));
    }
    me.bumped = Math.max(0, me.bumped - dt);
    me.slid = Math.max(0, me.slid - dt);
    if (!high) for (const { x, z, r } of this.scenery.solids) {
      const [dx, dz] = [me.at.x - x, me.at.z - z];
      const keep = r + REACH;
      const d = Math.hypot(dx, dz) || 0.01;
      if (d >= keep) continue;
      me.at.x = x + (dx / d) * keep;
      me.at.z = z + (dz / d) * keep;
      this.slide(dx / d, dz / d, dt);
    }
    const r = Math.hypot(me.at.x, me.at.z);
    if (r > EDGE) { me.at.x *= EDGE / r; me.at.z *= EDGE / r; this.slide(-me.at.x / EDGE, -me.at.z / EDGE, dt); }
    for (const other of this.rivals) if (other.out) this.touch(other);

    /* Ground, ramps and flying */
    let ground = floor(me.at.x, me.at.z, me.near);
    if (!me.air && ground - from.y > 1.1) {
      // The high end of a ramp is a wall.
      this.bump(Math.abs(me.v));
      me.at.x = from.x;
      me.at.z = from.z;
      me.v *= -0.25;
      me.near = nearest(from.x, from.z, me.near.index);
      ground = from.y;
    }
    if (!me.air && me.at.y - ground > 0.7 && me.v > 5) { me.air = 0.001; playSound("whoosh", 1.25); }
    if (me.air) {
      me.air += dt;
      me.up -= GRAVITY * dt;
      me.at.y += me.up * dt;
      if (me.at.y <= ground) {
        me.at.y = ground;
        if (me.air > 0.45) {
          sparks.burst(me.at.clone(), ["#ffffff", "#d9cfb2", "#b9d58a"], 22, 4, 0.16);
          playSound("boing", 0.8);
          this.scenery.cheer(2);
          this.onEvent({ type: "jump", seconds: me.air });
        }
        me.air = me.up = 0;
      }
    } else {
      // The springs soften every small step in the ground.
      const next = this.fresh ? ground : damp(me.at.y, ground, 20, dt);
      me.up = dt > 0 ? clamp((next - me.at.y) / dt, -4, 8.5) : 0;
      me.at.y = next;
    }

    /* Whoever pushes and gets nowhere is put back on the road */
    if (me.air || (!push && !back) || Math.hypot(me.at.x - this.moved.x, me.at.z - this.moved.z) > 1.5) { this.moved.copy(me.at); me.still = 0; }
    else if ((me.still += dt) > 1.6) {
      const spot = race || high ? me.near : nearest(me.at.x, me.at.z);
      const road = roadAt(spot.s);
      const [x, , z] = beside((spot.index / COUNT) * LENGTH, 0);
      const { gone, s, charge } = me;
      this.put(x, z, Math.cos(me.yaw - road.yaw) > 0 || race ? road.yaw : road.yaw + Math.PI, 4);
      if (race || high) { me.near = spot; me.s = spot.s; me.at.y = floor(x, z, spot); }
      Object.assign(me, { gone: gone + between(s, me.s), charge });
      this.moved.copy(me.at);
      me.still = 0;
      playSound("whoosh", 1.1);
      return;
    }

    /* Arrows on the road, and how far the race has come */
    const s = me.near.s;
    if (onRoad && !me.air && me.turbo < 0.8) for (const pad of PADS) if (Math.abs(between(pad.s + 1, s)) < 1.9 && Math.abs(me.near.lat - pad.lat) < 2.1) { me.turbo = Math.max(me.turbo, 0.95); playSound("whoosh", 1.4); }
    const went = between(me.s, s);
    if (Math.abs(went) < 12) me.gone += went;
    me.s = s;

    this.dust -= dt;
    if (grass && Math.abs(me.v) > 5 && this.dust < 0) { this.dust = 0.08; sparks.burst(me.at.clone().add(tmp.set(-Math.sin(me.yaw) * 1.5, 0.15, -Math.cos(me.yaw) * 1.5)), ["#8bbf57", "#b9a679", "#6ea043"], 2, 2, 0.11, true); }
  }
  /** Against something solid the car turns along it and keeps going, so nobody gets stuck. x and z point away from it. */
  private slide(x: number, z: number, dt: number) {
    const { me } = this;
    const into = -(x * Math.sin(me.yaw) + z * Math.cos(me.yaw)) * Math.sign(me.v || 1);
    if (into <= 0) return;
    if (!me.bumped) { this.bump(Math.abs(me.v) * into); me.v *= 1 - 0.6 * into; }
    if (me.v < 0) { me.v = 0; return; }
    const along = Math.atan2(x, z);
    // To the side the car already leans to, or the side the child steers to.
    const lean = turnTo(along + Math.PI, me.yaw) - me.steer * 0.8;
    // It keeps to that side for a moment, or it would swing to and fro between two trees.
    if (!me.slid) me.side = lean < 0 ? 1 : -1;
    me.slid = 0.7;
    me.yaw += turnTo(me.yaw, along + (me.side * Math.PI) / 2) * (1 - Math.exp(-5 * me.push * dt));
    me.v = Math.min(me.v, 4 + 14 * (1 - into));
  }
  private bump(hard: number) {
    const { me } = this;
    if (hard < 4 || me.bumped > 0) return;
    me.bumped = 0.5;
    playSound("boing", 0.9);
    sparks.burst(me.at.clone().setY(me.at.y + 0.6), PARTY, 14, 3.5, 0.1);
  }
  /** Two cars side by side push each other apart a little. Nobody ever crashes. */
  private touch(r: Rival) {
    const { me } = this;
    const at = r.car.root.position;
    const [dx, dy, dz] = [me.at.x - at.x, me.at.y - at.y, me.at.z - at.z];
    const d = Math.hypot(dx, dz) || 0.01;
    if (d > 2.5 || Math.abs(dy) > 1.6) return;
    const road = roadAt(r.s);
    const right = -dx * Math.cos(road.yaw) + dz * Math.sin(road.yaw);
    const ahead = dx * Math.sin(road.yaw) + dz * Math.cos(road.yaw);
    const deep = 2.5 - d;
    const side = right >= 0 ? 1 : -1;
    me.at.x += -Math.cos(road.yaw) * side * deep * 0.5;
    me.at.z += Math.sin(road.yaw) * side * deep * 0.5;
    r.lat = clamp(r.lat - side * deep * 0.5, -HALF + 0.8, HALF - 0.8);
    r.lane = clamp(r.lat - side * 1.4, -HALF + 1.3, HALF - 1.3);
    if (Math.abs(right) < 1.3 && ahead < 0 && me.v > r.v) { me.v = damp(me.v, r.v, 0.5, 0.1); r.v += 0.4; } else if (Math.abs(right) < 1.3 && ahead > 0 && r.v > me.v) r.v = Math.max(0, me.v - 0.5);
    if (r.bump <= 0) this.bump(Math.max(4.5, Math.abs(me.v - r.v)));
    r.bump = 0.6;
    me.near = nearest(me.at.x, me.at.z, me.near.index);
  }

  private ride(r: Rival, dt: number) {
    if (!r.out || this.mode === "garage") return;
    r.bump = Math.max(0, r.bump - dt);
    if (this.mode !== "grid") {
      const race = this.mode === "race";
      let top = r.top * (1 + 0.025 * Math.sin(this.time * 0.5 + r.beat));
      if (race) {
        // A race stays close: whoever is far ahead of the child eases off, and whoever is far behind hurries.
        const lead = r.gone - this.me.gone;
        top *= 1 - 0.08 * smooth(10, 80, lead) + 0.05 * smooth(10, 70, -lead);
      } else if (this.mode === "done") top = Math.min(top, 15);
      const bend = Math.max(...[2, 8, 14].map((m) => Math.abs(roadAt(r.s + m).bend)));
      let want = Math.min(top, Math.sqrt(r.grip / Math.max(0.002, bend)));
      // Around whoever is slower, on the side with more room.
      for (const other of [{ s: this.me.s, lat: this.me.near.lat, v: this.me.v, mine: true }, ...this.rivals.filter((o) => o !== r && o.out).map((o) => ({ s: o.s, lat: o.lat, v: o.v, mine: false }))]) {
        const gap = between(r.s, other.s);
        if (gap <= 0.2 || gap > 9 || Math.abs(other.lat - r.lat) > 2.5 || Math.abs(other.lat) > HALF + 1) continue;
        if (other.v < want + 0.5) r.lane = clamp(other.lat + (other.lat > 0 ? -2.9 : 2.9), -HALF + 1.3, HALF - 1.3);
        if (gap < 4.4) want = Math.min(want, Math.max(2, other.v - 0.4));
      }
      r.v = r.v < want ? Math.min(want, r.v + (race ? 8.5 : 5) * (1.2 - r.v / Math.max(1, want)) * dt) : damp(r.v, want, 2.6, dt);
      const went = r.v * dt;
      r.s += went;
      r.gone += went;
      const across = clamp((r.lane - r.lat) * 1.5, -3.2, 3.2);
      r.lat += across * dt * Math.min(1, r.v / 6);
      r.aside = damp(r.aside, Math.atan2(across, Math.max(6, r.v)), 6, dt);
      this.pose(r, dt);
      r.car.roll(went, clamp(r.aside * 2 - roadAt(r.s).bend * 9, -1, 1));
    } else { r.aside = 0; this.pose(r, dt); }
  }
  private pose(r: Rival, dt: number) {
    const road = roadAt(r.s);
    const { root } = r.car;
    root.position.set(...beside(r.s, r.lat));
    const slope = Math.atan2(roadAt(r.s + 1.4).y - roadAt(r.s - 1.4).y, 2.8);
    root.rotation.set(-slope, road.yaw - r.aside, -Math.atan(road.bank) + (r.bump > 0 ? Math.sin(r.bump * 22) * 0.05 : 0), "YXZ");
    r.toy.carry(r.car.seat(tmp), root.quaternion, 1 + Math.sin(this.time * 9 + r.beat) * 0.012 * Math.min(1, r.v / 8));
    r.toy.update(dt, this.time, this.camera.position, false);
  }

  private rank() {
    const { me } = this;
    const lap = Math.floor(Math.max(0, me.gone) / LENGTH) + 1;
    const place = 1 + this.rivals.filter((r) => r.gone > me.gone).length;
    if (place < this.place) playSound("star", 1.1);
    this.place = place;
    if (lap > this.lap) {
      this.lap = lap;
      this.scenery.cheer(3);
      if (lap <= LAPS) { playSound("bell", 1.2); this.onEvent({ type: "lap", lap }); }
    }
    if (me.gone < LENGTH * LAPS) return;
    this.mode = "done";
    this.scenery.cheer(9);
    this.sun.feel("joy", 5, 1.3);
    sparks.burst(me.at.clone().setY(me.at.y + 2), PARTY, 90, 8, 0.14);
    playSound(place <= 3 ? "win" : "gate");
    this.onEvent({ type: "finish", place, seconds: this.clock });
  }

  /** Lays the child's car on the ground under it, and everyone's shadow. */
  private show(dt: number) {
    const { me, car } = this;
    const [sin, cos] = [Math.sin(me.yaw), Math.cos(me.yaw)];
    const under = (along: number, left: number) => { const [x, z] = [me.at.x + sin * along + cos * left, me.at.z + cos * along - sin * left]; return floor(x, z, nearest(x, z, me.near.index)); };
    let pitch = 0;
    let roll = 0;
    if (me.air) pitch = clamp(-me.up * 0.045, -0.35, 0.3);
    else {
      const lift = (a: number, b: number) => (Math.abs(a - b) > 1.6 ? 0 : a - b);
      pitch = -Math.atan2(lift(under(1.3, 0), under(-1.3, 0)), 2.6);
      roll = Math.atan2(lift(under(0, 0.85), under(0, -0.85)), 1.7) - me.steer * Math.min(1, Math.abs(me.v) / 20) * 0.07;
    }
    const quick = this.fresh ? 1e6 : me.air ? 4 : 13;
    me.pitch = damp(me.pitch, pitch - (me.turbo ? 0.03 : 0), quick, dt);
    me.roll = damp(me.roll, roll, quick, dt);
    car.root.position.copy(me.at);
    car.root.rotation.set(me.pitch, me.yaw, me.roll, "YXZ");
    car.roll(me.v * dt, me.steer);
    car.burn(me.turbo ? Math.min(1, me.turbo * 4) : 0, this.time);
    this.hero.carry(car.seat(tmp), car.root.quaternion, 1 + Math.sin(this.time * 9) * 0.014 * Math.min(1, me.v / 8) + clamp(me.up * 0.012, -0.08, 0.1));
    this.hero.update(dt, this.time, this.camera.position, false);
    const lay = (i: number, at: Vector3, turn: Quaternion, ground: number, on: boolean) => {
      const far = Math.max(0, at.y - ground);
      this.shadows.setMatrixAt(i, on ? put.compose(tmp.set(at.x, ground + 0.07, at.z), turn, size.set(2.5 - Math.min(1, far * 0.2), 1, 4.6 - Math.min(2, far * 0.4))) : put.makeScale(0, 0, 0));
    };
    const flat = me.air ? spin.setFromAxisAngle(UP, me.yaw) : car.root.quaternion;
    lay(0, me.at, flat, floor(me.at.x, me.at.z, me.near), true);
    this.rivals.forEach((r, i) => {
      const on = r.out && this.mode !== "garage";
      r.car.root.visible = r.toy.root.visible = on;
      lay(i + 1, r.car.root.position, r.car.root.quaternion, r.car.root.position.y, on);
    });
    this.shadows.instanceMatrix.needsUpdate = true;
  }

  private view(dt: number) {
    const { me, camera, frame, fresh } = this;
    const portrait = frame.width < frame.height;
    const { left, right, top, bottom } = frame.free;
    let fov = portrait ? 66 : FOV;
    if (this.mode === "garage") {
      // The car turns slowly in the part of the screen the parts leave free.
      const turn = -0.12 + Math.sin(this.time * 0.28) * 0.5;
      const room = Math.min((right - left) / frame.height, ((bottom - top) / frame.height) * 1.55);
      const far = 6.3 / Math.max(0.28, room);
      this.eye.set(PIT.x + Math.sin(turn) * far, me.at.y + far * 0.3, PIT.z + Math.cos(turn) * far);
      camera.position.copy(this.eye);
      camera.lookAt(me.at.x, me.at.y + 0.75, me.at.z);
      camera.setViewOffset(frame.width, frame.height, frame.width / 2 - (left + right) / 2, frame.height / 2 - (top + bottom) / 2, frame.width, frame.height);
      fov = 40;
      this.fresh = true;
    } else {
      if (camera.view?.enabled) camera.clearViewOffset();
      const celebrate = this.mode === "done";
      const behind = celebrate ? me.yaw + this.clock * 0.25 : me.yaw;
      this.eyeYaw = fresh ? behind : this.eyeYaw + turnTo(this.eyeYaw, behind) * (1 - Math.exp(-(celebrate ? 1.4 : 4.4) * dt));
      const quick = clamp(Math.abs(me.v) / 34, 0, 1);
      const far = (portrait ? 8.6 : 7.4) + quick * 0.9;
      const [sin, cos] = [Math.sin(this.eyeYaw), Math.cos(this.eyeYaw)];
      const height = damp(fresh ? me.at.y : this.aim.y, me.at.y, fresh ? 1e6 : 7, dt);
      this.aim.set(me.at.x, height, me.at.z);
      this.eye.set(me.at.x - sin * far, height + (portrait ? 3.7 : 3), me.at.z - cos * far);
      this.eye.y = Math.max(this.eye.y, terrain(this.eye.x, this.eye.z) + 1.4);
      camera.position.copy(this.eye);
      camera.lookAt(me.at.x + sin * 5, height + (portrait ? 0.7 : 1.15), me.at.z + cos * 5);
      if (!this.still) fov += quick * 7 + (me.turbo ? 6 : 0);
      this.fresh = false;
    }
    camera.fov = fresh ? fov : damp(camera.fov, fov, 5, dt);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    // The sun hangs in its place in the sky and always faces the child.
    const { group } = this.sun;
    group.position.copy(SUNWARD).setY(0.36).applyQuaternion(spin.copy(camera.quaternion).invert()).multiplyScalar(60);
    group.visible = group.position.z < -8 && this.mode !== "garage";
    group.scale.setScalar(8);
    this.sun.update(dt, this.time);
  }
  /** Holds the view steady for a child who asked for less motion. */
  steady(on: boolean) { this.still = on; }
  /** Thins the grass for a device that is falling behind. */
  thin() { this.scenery.tufts.count = Math.floor(this.scenery.tufts.count / 2.5); }

  dispose() {
    this.scene.remove(sparks.mesh);
    this.scene.environment?.dispose();
    this.scene.traverse((object) => {
      const mesh = object as Mesh;
      mesh.geometry?.dispose();
      for (const material of [mesh.material ?? []].flat()) { (material as MeshBasicMaterial).map?.dispose(); material.dispose(); }
    });
    this.lights.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
const UP = new Vector3(0, 1, 0);
const tmp = new Vector3();
const size = new Vector3();
const put = new Matrix4();
const spin = new Quaternion();
