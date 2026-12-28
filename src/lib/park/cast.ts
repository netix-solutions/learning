import { CircleGeometry, Color, Group, type InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, SRGBColorSpace, TextureLoader, type Material, type Texture, Vector3 } from "three";
import blink from "@/assets/art/buddy/blink.webp";
import happy from "@/assets/art/buddy/happy.webp";
import joy from "@/assets/art/buddy/joy.webp";
import kind from "@/assets/art/buddy/kind.webp";
import rays from "@/assets/art/buddy/rays.webp";
import think from "@/assets/art/buddy/think.webp";
import { Kit } from "./kit";
import { height } from "./land";

const ease = (from: number, to: number, speed: number, dt: number) => to + (from - to) * Math.exp(-speed * dt);

/* ---- The sun ---------------------------------------------------------------- */
const FACES = { happy, blink, joy, kind, think };
export type SunFace = Exclude<keyof typeof FACES, "blink">;

/** The SunSharp sun in the park's sky. It is drawn over everything, so nothing ever covers its smile. */
export class Sun {
  readonly group = new Group();
  private face: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private halo: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private textures = {} as Record<keyof typeof FACES, Texture>;
  private spin = 0;
  private spinSpeed = 0.09;
  private mood: SunFace = "happy";
  private moodLeft = 0;
  private hop = 0;

  /** Settles when all the faces have arrived, or failed to. */
  readonly ready: Promise<unknown>;

  constructor() {
    const loader = new TextureLoader();
    const arrivals: Promise<void>[] = [];
    const load = (src: string) => {
      let done = () => {};
      arrivals.push(new Promise((resolve) => { done = resolve; }));
      const texture = loader.load(src, done, undefined, done);
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = 4;
      return texture;
    };
    const layer = (map: Texture, size: number, order: number) => {
      const mesh = new Mesh(new PlaneGeometry(size, size), new MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, fog: false }));
      mesh.renderOrder = order;
      mesh.frustumCulled = false;
      this.group.add(mesh);
      return mesh;
    };
    for (const name of Object.keys(FACES) as (keyof typeof FACES)[]) this.textures[name] = load(FACES[name].src);
    this.halo = layer(load(rays.src), 2, 11);
    // The same proportions as the sun drawn in the page.
    this.face = layer(this.textures.happy, 1, 12);
    this.ready = Promise.all(arrivals);
  }

  feel(mood: SunFace, seconds: number, jump = 0) {
    this.mood = mood;
    this.moodLeft = seconds;
    if (jump) this.hop = Math.max(this.hop, jump);
  }

  update(dt: number, time: number) {
    if (this.moodLeft > 0 && (this.moodLeft -= dt) <= 0) this.mood = "happy";
    this.hop = Math.max(0, this.hop - dt / 1.3);
    this.spinSpeed = ease(this.spinSpeed, this.hop > 0 ? 4.2 : 0.09, 5, dt);
    this.spin += this.spinSpeed * dt;
    this.halo.rotation.z = -this.spin;
    const bounce = this.hop > 0 ? Math.abs(Math.sin(this.hop * Math.PI * 2)) * 0.13 : 0;
    this.halo.scale.setScalar(1 + bounce + 0.015 * Math.sin(time * 1.7));
    this.face.position.y = bounce * 0.8;
    this.face.rotation.z = Math.sin(time * 0.8) * 0.06 + (this.hop > 0 ? Math.sin(this.hop * 14) * 0.12 : 0);
    const closed = this.mood === "happy" && time % 4.7 < 0.16;
    const map = this.textures[closed ? "blink" : this.mood];
    if (this.face.material.map !== map) this.face.material.map = map;
  }
}

/* ---- The two friends who come along on the walk ----------------------------- */
type Coat = { body: string; belly: string; ear: string; tail: "puff" | "brush" };
const INK = "#17164a";

/** A bunny or a fox: they run beside the child, watch the question, and celebrate. */
export class Friend {
  readonly root = new Group();
  private lean = new Object3D();
  private head = new Object3D();
  private ears: Object3D[] = [];
  private arms: Object3D[] = [];
  private tail = new Object3D();
  private shadow: Mesh;
  private at = new Vector3();
  private target = new Vector3();
  private placed = false;
  private stride = 0;
  private yaw = 0;
  private cheer = 0;
  private flip = 0;
  private wave = 0;
  private look = 0;
  private sit = 0;
  private wantSit = 0;
  size = 1;

  constructor(paint: Material, coat: Coat, private offset: number) {
    const body = new Kit();
    body.ball({ color: coat.body, at: [0, 0.46, 0], size: [0.36, 0.44, 0.33] }, 18);
    body.ball({ color: coat.belly, at: [0, 0.44, 0.1], size: [0.26, 0.34, 0.26] }, 16);
    for (const x of [-1, 1]) body.ball({ color: coat.belly, at: [x * 0.19, 0.08, 0.17], size: [0.14, 0.09, 0.24] }, 12);
    this.lean.add(body.mesh(paint));

    const head = new Kit();
    head.ball({ color: coat.body, size: [0.38, 0.34, 0.34] }, 20);
    if (coat.tail === "brush") {
      head.ball({ color: coat.belly, at: [0, -0.1, 0.17], size: [0.25, 0.17, 0.25] }, 14).ball({ color: INK, at: [0, -0.04, 0.42], size: [0.058, 0.045, 0.045] }, 10);
      for (const x of [-1, 1]) head.ball({ color: coat.belly, at: [x * 0.24, -0.08, 0.13], size: [0.15, 0.14, 0.17] }, 12);
    } else {
      for (const x of [-1, 1]) head.ball({ color: coat.belly, at: [x * 0.085, -0.1, 0.27], size: [0.115, 0.09, 0.1] }, 12).ball({ color: "#ffb3c9", at: [x * 0.25, -0.08, 0.22], size: [0.075, 0.05, 0.05] }, 10);
      head.ball({ color: "#ff7fa6", at: [0, -0.035, 0.35], size: [0.05, 0.036, 0.036] }, 10);
    }
    for (const x of [-1, 1]) head.ball({ color: INK, at: [x * 0.155, 0.055, 0.287], size: [0.056, 0.076, 0.04] }, 12).ball({ color: "#ffffff", at: [x * 0.155 + 0.018, 0.085, 0.323], size: 0.019 }, 8);
    this.head.add(head.mesh(paint));
    this.head.position.set(0, 1.03, 0.04);
    for (const x of [-1, 1]) {
      const ear = new Kit();
      if (coat.tail === "puff") ear.ball({ color: coat.body, at: [0, 0.29, 0], size: [0.095, 0.33, 0.06] }, 14).ball({ color: coat.ear, at: [0, 0.29, 0.03], size: [0.056, 0.25, 0.045] }, 12);
      else ear.cone(0.17, 0.36, { color: coat.body, top: coat.ear, at: [0, 0.12, 0], size: [1, 1, 0.55] }, 14).cone(0.1, 0.22, { color: coat.belly, at: [0, 0.09, 0.055], size: [1, 1, 0.4] }, 12);
      const pivot = new Object3D();
      pivot.position.set(x * (coat.tail === "puff" ? 0.14 : 0.22), coat.tail === "puff" ? 0.26 : 0.24, -0.02);
      pivot.rotation.z = -x * (coat.tail === "puff" ? 0.12 : 0.3);
      pivot.add(ear.mesh(paint));
      this.ears.push(pivot);
      this.head.add(pivot);
      const arm = new Kit();
      arm.ball({ color: coat.tail === "brush" ? INK : coat.body, top: coat.body, at: [0, -0.17, 0], size: [0.085, 0.2, 0.09] }, 12);
      const shoulder = new Object3D();
      shoulder.position.set(x * 0.29, 0.66, 0.1);
      shoulder.add(arm.mesh(paint));
      this.arms.push(shoulder);
      this.lean.add(shoulder);
    }
    const tail = new Kit();
    if (coat.tail === "puff") tail.ball({ color: "#ffffff", size: 0.15 });
    else tail.ball({ color: coat.body, at: [0, 0.2, -0.2], size: [0.16, 0.36, 0.17], turn: [-0.7, 0, 0] }).ball({ color: coat.belly, at: [0, 0.44, -0.4], size: [0.115, 0.18, 0.12], turn: [-0.7, 0, 0] });
    this.tail.add(tail.mesh(paint));
    this.tail.position.set(0, 0.26, -0.3);
    this.lean.add(this.head, this.tail);
    this.shadow = new Mesh(new CircleGeometry(0.46, 20), new MeshBasicMaterial({ color: "#1c5a2c", transparent: true, opacity: 0.3, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2;
    this.root.add(this.shadow, this.lean);
  }

  goTo(x: number, z: number) {
    this.target.set(x, height(x, z), z);
    if (!this.placed) { this.at.copy(this.target); this.placed = true; }
  }
  jump(times: number, somersault = false) { this.cheer = times; this.flip = somersault ? 1 : 0; this.wantSit = 0; }
  greet() { this.wave = 1.8; }
  /** Looks up at the question while an answer is being checked. */
  watch(seconds: number) { this.look = seconds; }
  rest(down: boolean) { this.wantSit = down ? 1 : 0; }

  /** `party` keeps them facing the child, even while they move. */
  update(dt: number, time: number, cameraAt: Vector3, party: boolean) {
    const t = time + this.offset;
    const beforeX = this.at.x;
    const beforeZ = this.at.z;
    this.at.x = ease(this.at.x, this.target.x, 5.5, dt);
    this.at.z = ease(this.at.z, this.target.z, 5.5, dt);
    const moved = Math.hypot(this.at.x - beforeX, this.at.z - beforeZ);
    const speed = dt > 0 ? moved / dt : 0;
    const running = Math.min(1, speed / 2.2);
    this.stride += dt * (running > 0.08 ? 9 + Math.min(5, speed * 0.4) : 0);
    if (running <= 0.08) this.stride = 0;

    let lift = Math.abs(Math.sin(this.stride)) * 0.5 * running;
    let roll = 0;
    let squash = 1 + (running ? 0.1 * Math.cos(this.stride * 2) * running : 0);
    if (this.cheer > 0) {
      const part = this.cheer % 1;
      this.cheer = Math.max(0, this.cheer - dt * 1.75);
      lift = Math.max(lift, Math.sin(part * Math.PI) * (this.flip ? 1.15 : 0.62));
      squash = 1 + 0.16 * Math.sin(part * Math.PI) - 0.1 * Math.max(0, 1 - part * 8);
      // One somersault, on the first jump.
      if (this.flip) { roll = (1 - part) * Math.PI * 2; if (this.cheer % 1 > part || this.cheer === 0) this.flip = 0; }
    }
    this.wave = Math.max(0, this.wave - dt);
    this.look = Math.max(0, this.look - dt);
    this.sit = ease(this.sit, this.wantSit, 7, dt);

    const toCamera = Math.atan2(cameraAt.x - this.at.x, cameraAt.z - this.at.z);
    const heading = running > 0.35 && !party ? Math.atan2(this.at.x - beforeX, this.at.z - beforeZ) : toCamera + 0.3 * Math.sin(t * 0.37);
    const turn = Math.atan2(Math.sin(heading - this.yaw), Math.cos(heading - this.yaw));
    this.yaw += turn * (1 - Math.exp(-9 * dt));

    const ground = height(this.at.x, this.at.z);
    this.root.position.set(this.at.x, ground, this.at.z);
    this.root.rotation.y = this.yaw;
    this.root.scale.setScalar(this.size);
    this.lean.position.y = lift - this.sit * 0.1;
    this.lean.scale.set(1 / Math.sqrt(squash), squash * (1 + 0.018 * Math.sin(t * 2.6)) * (1 - this.sit * 0.08), 1 / Math.sqrt(squash));
    this.lean.rotation.x = (party ? 0 : running * 0.28) - roll;
    if (roll) this.lean.position.y += 0.5 - 0.5 * Math.cos(roll);
    if (roll) this.lean.position.z = -0.5 * Math.sin(roll); else this.lean.position.z = 0;
    const cheering = this.cheer > 0 ? 1 : 0;
    const watching = this.look > 0 ? 1 : 0;
    this.head.rotation.set(ease(this.head.rotation.x, -0.12 - watching * 0.34 - cheering * 0.2, 8, dt), Math.sin(t * 0.61) * 0.28 * (1 - watching), ease(this.head.rotation.z, this.wave > 0 ? 0.24 : Math.sin(t * 0.47) * 0.09, 7, dt));
    // Ears stream back on the run, and one twitches now and then.
    const twitch = t % 3.3 < 0.24 ? Math.sin(((t % 3.3) / 0.24) * Math.PI) * 0.4 : 0;
    this.ears.forEach((ear, i) => { ear.rotation.x = ease(ear.rotation.x, -running * 0.85 - lift * 0.55 + (watching ? 0.1 : -0.06) - (i ? twitch : 0), 14, dt); });
    this.arms.forEach((arm, i) => {
      const side = i ? 1 : -1;
      const up = cheering ? 2.5 : this.wave > 0 && i ? 2.35 + Math.sin(t * 13) * 0.38 : running ? 0.4 : 0.2;
      arm.rotation.z = ease(arm.rotation.z, side * up, 13, dt);
      arm.rotation.x = running * Math.sin(this.stride + i * 0.6) * 0.8;
    });
    this.tail.rotation.y = Math.sin(t * (cheering ? 17 : 3.1)) * (cheering ? 0.6 : 0.24);
    this.shadow.position.y = 0.045;
    this.shadow.scale.setScalar(1 - Math.min(0.5, lift * 0.42));
  }
}
export const BUNNY: Coat = { body: "#fff3e2", belly: "#ffffff", ear: "#ffb3c9", tail: "puff" };
export const FOX: Coat = { body: "#f98a3c", belly: "#fff6e8", ear: "#4a2c3f", tail: "brush" };

/* ---- Wings -------------------------------------------------------------------- */
export function butterflies(paint: Material, count: number) {
  const kit = new Kit();
  for (const x of [-1, 1]) {
    kit.add(new CircleGeometry(1, 14), { color: "#dcdcec", top: "#ffffff", tint: true, flap: true, at: [x * 0.17, 0, -0.07], size: [0.17, 0.15, 1], turn: [-Math.PI / 2, 0, 0] });
    kit.add(new CircleGeometry(1, 12), { color: "#ffffff", top: "#d5d5ea", tint: true, flap: true, at: [x * 0.13, 0, 0.13], size: [0.12, 0.12, 1], turn: [-Math.PI / 2, 0, 0] });
    kit.add(new CircleGeometry(1, 10), { color: "#fff6d8", flap: true, at: [x * 0.2, 0.012, -0.08], size: [0.055, 0.055, 1], turn: [-Math.PI / 2, 0, 0] });
  }
  kit.ball({ color: "#3a2a5c", size: [0.026, 0.026, 0.16] }, 8);
  return kit.many(paint, count);
}
export function birds(paint: Material, count: number) {
  const kit = new Kit();
  kit.ball({ color: "#ffffff", top: "#2f6bf2", size: [0.24, 0.24, 0.52] }, 12).ball({ color: "#2f6bf2", at: [0, 0.14, 0.48], size: 0.2 }, 10).cone(0.07, 0.22, { color: "#ffb21f", at: [0, 0.12, 0.74], turn: [Math.PI / 2, 0, 0] }, 8);
  kit.ball({ color: "#1b44b4", at: [0, 0.06, -0.62], size: [0.16, 0.04, 0.3] }, 8);
  for (const x of [-1, 1]) kit.ball({ color: "#2f6bf2", top: "#6fa1ff", flap: true, at: [x * 0.56, 0.06, 0], size: [0.55, 0.04, 0.24] }, 10);
  return kit.many(paint, count);
}

/** Party balloons that rise from behind the hills when a child is on a roll. They hang in front of the camera, farther away than the sun. */
export class Balloons {
  readonly mesh: InstancedMesh;
  private age = 99;
  private seconds = 0;
  constructor(material: Material, count = 16) {
    const kit = new Kit();
    kit.ball({ color: "#cfcfd6", top: "#ffffff", tint: true, of: "enamel", size: [0.5, 0.6, 0.5] }, 18).cone(0.1, 0.13, { color: "#cfcfd6", tint: true, of: "enamel", at: [0, -0.63, 0] }, 8);
    for (let i = 0; i < 4; i++) kit.bar([Math.sin(i * 1.6) * 0.05, -0.68 - i * 0.24, 0], [Math.sin((i + 1) * 1.6) * 0.05, -0.92 - i * 0.24, 0], 0.012, { color: "#ffffff" });
    this.mesh = kit.many(material, count);
    this.mesh.visible = false;
    for (let i = 0; i < count; i++) this.mesh.setColorAt(i, new Color(["#f0503f", "#ffb52e", "#3f8cf5", "#3fbd78", "#ee6fa6", "#9a7bf0"][i % 6]));
  }
  /** More of them come for as long as this. */
  rise(seconds: number) {
    if (this.age > this.seconds) this.age = 0;
    this.seconds = this.age + seconds;
  }
  stop() { this.seconds = Math.min(this.seconds, this.age); }
  /** The view is `tall` and `wide` where they are, `far` away, and ends `top` above the horizon. */
  update(dt: number, tall: number, wide: number, top: number, far: number) {
    this.age += dt;
    let left = 0;
    for (let i = 0; i < this.mesh.count; i++) {
      // Each one sets off a little after the last, and sets off again while the party lasts.
      const round = 6 + (i % 3) * 0.8;
      const first = i * 0.23;
      const begun = this.age - first;
      const lap = Math.floor(begun / round);
      const part = begun < 0 || first + lap * round > this.seconds ? -1 : begun / round - lap;
      if (part >= 0) left++;
      const size = part < 0 ? 0 : tall * (0.05 + (i % 4) * 0.008);
      const x = ((((i + lap * 5) * 0.618) % 1) - 0.5) * wide * 0.96 + Math.sin(this.age * 0.9 + i * 2) * size * 0.5;
      const from = -3 * size;
      place.makeRotationZ(Math.sin(this.age * 1.3 + i) * 0.13).scale(stretch.setScalar(size)).setPosition(x, from + (top + size * 2 - from) * Math.max(0, part), -far - (i % 4));
      this.mesh.setMatrixAt(i, place);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.visible = left > 0;
  }
}
const place = new Matrix4();
const stretch = new Vector3();
