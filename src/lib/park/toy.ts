import {
  Bone, BufferAttribute, BufferGeometry, CircleGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, Quaternion,
  Skeleton, SkinnedMesh, Sphere, SRGBColorSpace, TextureLoader, Vector3, type InstancedMesh, type Texture,
} from "three";
import { height } from "./land";

const ease = (from: number, to: number, speed: number, dt: number) => to + (from - to) * Math.exp(-speed * dt);

/** Anyone who can walk through a land: the child's character, a friend, a neighbor. */
export interface Walker {
  readonly root: Group;
  size: number;
  goTo(x: number, z: number): void;
  jump(times: number, somersault?: boolean): void;
  greet(): void;
  watch(seconds: number): void;
  rest(down: boolean): void;
  update(dt: number, time: number, cameraAt: Vector3, party: boolean): void;
}

/* ---- The characters -------------------------------------------------------------- */
/** The joints of every character. 0 is the arm or leg at -x, 1 the one at +x; e0 and e1 are ears, wings or fins. */
const JOINTS = ["body", "head", "a0", "a1", "l0", "l1", "tail", "lids", "e0", "e1"] as const;
type Joint = (typeof JOINTS)[number];
const HANGS: Record<Joint, Joint | null> = { body: null, head: "body", a0: "body", a1: "body", l0: null, l1: null, tail: "body", lids: "head", e0: "head", e1: "head" };
/** Units of a place in the file, per meter. */
const UNIT = 8000;

/** How a character gets around: on two legs, hopping, gliding along the ground, or in the air. */
type Gait = "walk" | "hop" | "glide" | "float";
type Figure = {
  geometry: BufferGeometry; texture: Texture; tall: number;
  /** How high its bottom is above its feet. */
  seat: number;
  at: Partial<Record<Joint, Vector3>>;
  gait: Gait;
  /** Its e0 and e1 are wings on its back instead of ears. */
  wings: boolean;
  /** How far its arms and legs swing. Tentacles and claws hold back, or they would tear away from the body. */
  limber: number;
  /** What hangs from its tail joint is a cape of its own. */
  caped: boolean;
  /** The top of its head, under a hat or a horn, where the figure says so. */
  crown: number;
  /** The figure without the hat or toy it came with, for when it wears something else. */
  plain: BufferGeometry;
};
type Header = { points: number; corners: number; tall: number; seat: number; at: Partial<Record<Joint, [number, number, number]>>; gait?: Gait; wings?: boolean; limber?: number; crown?: number; spare?: number; cape?: number };
const figures = new Map<string, Promise<Figure>>();
const pictures = new TextureLoader();
const picture = (src: string) => new Promise<Texture>((resolve, reject) => pictures.load(src, (texture) => { texture.colorSpace = SRGBColorSpace; texture.anisotropy = 4; resolve(texture); }, undefined, reject));

/** A figure is one small mesh with one picture and a few joints. The files are made from the same sculptures as the shop pictures. */
async function carve(name: string): Promise<Figure> {
  const [data, texture] = await Promise.all([
    fetch(`/figures/${name}.bin`).then((r) => { if (!r.ok) throw new Error("No figure"); return r.arrayBuffer(); }),
    picture(`/figures/${name}.webp`),
  ]);
  const start = 4 + new Uint32Array(data, 0, 1)[0];
  const { points, corners, tall, seat, at, gait = "walk", wings = false, limber = 1, crown = 0, spare = 0, cape = 0 } = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, start - 4))) as Header;
  let from = start;
  const take = (bytes: number) => { const here = from; from += points * bytes; return here; };
  const place = new Int16Array(data, take(8), points * 4);
  const spot = new Uint16Array(data, take(4), points * 2);
  const facing = new Int8Array(data, take(4), points * 4);
  const joints = new Uint8Array(data, take(4), points * 4);
  const pull = new Uint8Array(data, take(4), points * 4);
  const look = new Uint8Array(data, take(4), points * 4);
  const position = new Float32Array(points * 3);
  const normal = new Float32Array(points * 3);
  const uv = new Float32Array(points * 2);
  for (let i = 0; i < points; i++) {
    for (let k = 0; k < 3; k++) { position[i * 3 + k] = place[i * 4 + k] / UNIT; normal[i * 3 + k] = facing[i * 4 + k] / 127; }
    uv[i * 2] = spot[i * 2] / 65535;
    uv[i * 2 + 1] = 1 - spot[i * 2 + 1] / 65535;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new BufferAttribute(uv, 2));
  geometry.setAttribute("skinIndex", new BufferAttribute(joints, 4));
  geometry.setAttribute("skinWeight", new BufferAttribute(pull, 4, true));
  geometry.setAttribute("look", new BufferAttribute(look, 4, true));
  geometry.setIndex(new BufferAttribute(new Uint16Array(data, from, corners), 1));
  // Wide enough for every pose.
  geometry.boundingSphere = new Sphere(new Vector3(0, tall / 2, 0), tall * 1.1);
  // Both share one set of points.
  let plain = geometry;
  if (spare) { plain = new BufferGeometry(); plain.attributes = geometry.attributes; plain.setIndex(geometry.index); plain.setDrawRange(0, spare); plain.boundingSphere = geometry.boundingSphere; }
  return { geometry, plain, crown, caped: cape > 0, texture, tall, seat, gait, wings, limber, at: Object.fromEntries(Object.entries(at).map(([joint, p]) => [joint, new Vector3(...p)])) };
}
export function figure(name: string) {
  let wanted = figures.get(name);
  if (!wanted) {
    wanted = carve(name);
    wanted.catch(() => figures.delete(name));
    figures.set(name, wanted);
  }
  return wanted;
}

/** Fur, cloth, metal and moist eyes in one material: every corner of the mesh says how rough, metallic, soft and glowing it is. */
function coat(map: Texture) {
  const material = new MeshStandardMaterial({ map, roughness: 1, metalness: 1, envMapIntensity: 0.85 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 look;\nvarying vec4 vLook;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLook = look;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec4 vLook;")
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = vLook.x;")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vLook.y;")
      // Light catches the tips of fur along the outline.
      .replace("#include <emissivemap_fragment>", "float rim = 1.0 - saturate(dot(normal, normalize(vViewPosition)));\ntotalEmissiveRadiance += diffuseColor.rgb * (vLook.w * 0.9 + vLook.z * 0.4 * rim * rim * rim);");
  };
  material.customProgramCacheKey = () => "character";
  return material;
}

/** One character's own joints around the shared figure. */
class Frame {
  readonly mesh: SkinnedMesh;
  readonly joint = {} as Record<Joint, Bone>;
  constructor(readonly made: Figure) {
    this.mesh = new SkinnedMesh(made.geometry, coat(made.texture));
    const spot = (joint: Joint) => made.at[joint] ?? new Vector3();
    for (const name of JOINTS) {
      const bone = (this.joint[name] = new Bone());
      const above = made.wings && (name === "e0" || name === "e1") ? "body" : HANGS[name];
      bone.position.copy(spot(name));
      if (above) { bone.position.sub(spot(above)); this.joint[above].add(bone); } else this.mesh.add(bone);
    }
    this.mesh.updateMatrixWorld(true);
    this.mesh.bind(new Skeleton(JOINTS.map((name) => this.joint[name])));
    this.mesh.boundingSphere = made.geometry.boundingSphere;
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.skeleton.dispose(); (this.mesh.material as MeshStandardMaterial).dispose(); }
}

/** An animal that belongs to a land. The land moves `root`; by itself it breathes, blinks, looks around and wags. */
export class Beast {
  readonly root = new Group();
  readonly joint: Partial<Record<Joint, Bone>> = {};
  readonly ready: Promise<void>;
  private frame: Frame | null = null;
  constructor(name: string, { size = 1, turn = 0, lift = 0, color = "#ffffff" }: BeastLook = {}, private offset = 0) {
    this.ready = figure(name).then((made) => {
      const frame = (this.frame = new Frame(made));
      frame.mesh.scale.setScalar(size);
      frame.mesh.rotation.y = turn;
      frame.mesh.position.y = lift;
      (frame.mesh.material as MeshStandardMaterial).color.set(color);
      Object.assign(this.joint, frame.joint);
      this.root.add(frame.mesh);
    }).catch(() => {});
  }
  update(time: number) {
    if (!this.frame) return;
    const { joint } = this.frame;
    const t = time + this.offset;
    joint.head.rotation.set(Math.sin(t * 0.9) * 0.035, Math.sin(t * 0.47) * 0.16, 0);
    joint.tail.rotation.y = Math.sin(t * 1.3) * 0.16;
    joint.lids.rotation.x = blink(t);
    const twitch = (t + 1) % 5.3;
    if (!this.frame.made.wings) joint.e0.rotation.x = twitch < 0.26 ? Math.sin((twitch / 0.26) * Math.PI) * 0.3 : 0;
  }
}
export type BeastLook = { /** Meters per meter of the figure. */ size?: number; turn?: number; lift?: number; /** Tints the whole animal. */ color?: string };
/** Gives many small animals of one kind their body. All of them together are one drawing. */
export async function herd(name: string, mesh: InstancedMesh) {
  const { geometry, texture } = await figure(name);
  mesh.geometry = geometry;
  mesh.material = coat(texture);
}
/** How far the eyelids are down: a blink every few seconds, and sometimes two. */
function blink(t: number) {
  const beat = t % 4.3;
  const shut = Math.max(0, 1 - Math.abs(beat - 0.09) / 0.09, t % 12.9 > 8.6 ? 1 - Math.abs(beat - 0.32) / 0.08 : 0);
  return Math.min(1, shut * 1.4) * 1.12;
}

const shade = () => {
  const mesh = new Mesh(new CircleGeometry(0.46, 20), new MeshBasicMaterial({ color: "#17164a", transparent: true, opacity: 0.26, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.045;
  return mesh;
};

/** What the arms and legs do while something carries the character: sit down, throw the arms up, stand, or walk along. */
export type Pose = "sit" | "jump" | "stand" | "walk";

/** A character that walks, waves, cheers, blinks and rides. */
export class Toy implements Walker {
  readonly root = new Group();
  readonly at = new Vector3();
  tall = 1.6;
  size = 1;
  /** Something in the land is carrying the toy, so its own feet do nothing. */
  held = false;
  /** How high the ground is. Places other than the seven lands have their own. */
  ground: (x: number, z: number) => number = height;
  private lean = new Object3D();
  private frame: Frame | null = null;
  private hangers: Partial<Record<Joint, Group>> = {};
  private worn: { thing: Object3D; joint: Joint | null }[] = [];
  private pose: Pose = "stand";
  /** How far it has sunk onto a seat. */
  private low = 0;
  private bareheaded = false;
  private nod = 0;
  /** An arm that is swung from outside, such as the one with a wand: 0 is at rest, 1 is up. */
  reach = 0;
  private shadow = shade();
  private target = new Vector3();
  private placed = false;
  private stride = 0;
  private yaw = 0;
  private cheer = 0;
  private flip = false;
  private wave = 0;
  private look = 0;
  private sit = 0;
  private wantSit = 0;
  name = "";

  constructor(private offset = 0) { this.root.add(this.shadow, this.lean); }

  /** Becomes another character. Settles when it has arrived; the old one stays until then. */
  async become(name: string) {
    if (this.name === name) return;
    this.name = name;
    const made = await figure(name).catch(() => figure("fox"));
    if (this.name !== name) return;
    this.frame?.dispose();
    this.frame = new Frame(made);
    this.tall = made.tall;
    this.bare(this.bareheaded);
    this.lean.add(this.frame.mesh);
    for (const { thing, joint } of this.worn) this.hang(thing, joint);
  }

  /** Lets go of what only this toy uses. Its figure is shared, and stays. */
  dispose() {
    this.root.removeFromParent();
    this.frame?.dispose();
    this.shadow.geometry.dispose();
    (this.shadow.material as MeshBasicMaterial).dispose();
  }

  get heading() { return this.yaw; }
  get resting() { return this.at.distanceTo(this.target) < 0.12; }
  goTo(x: number, z: number) {
    this.target.set(x, this.ground(x, z), z);
    if (!this.placed) this.snap(x, z);
  }
  snap(x: number, z: number, yaw = this.yaw) { this.target.set(x, this.ground(x, z), z); this.at.copy(this.target); this.yaw = yaw; this.placed = true; }
  /** Clothes and other things that lean and stretch along with the body. */
  wear(thing: Object3D, joint: Joint | null = null) { this.worn.push({ thing, joint }); this.hang(thing, joint); }
  /** Things keep their place in the whole figure, and move with the joint they hang from. */
  private hang(thing: Object3D, joint: Joint | null) {
    if (!joint || !this.frame) { this.lean.add(thing); return; }
    const group = (this.hangers[joint] ??= new Group());
    group.position.copy(this.frame.made.at[joint] ?? new Vector3()).negate();
    group.add(thing);
    this.frame.joint[joint].add(group);
  }
  /** Puts away the hat it came with, or takes it out again. */
  bare(yes: boolean) { this.bareheaded = yes; if (this.frame) this.frame.mesh.geometry = yes ? this.frame.made.plain : this.frame.made.geometry; }
  /** How the arm at +x is turned right now. */
  get arm() { return this.frame?.joint.a1.rotation ?? null; }
  jump(times: number, somersault = false) { this.cheer = times; this.flip = somersault; this.wantSit = 0; }
  greet() { this.wave = 1.6; }
  watch(seconds: number) { this.look = seconds; }
  rest(down: boolean) { this.wantSit = down ? 1 : 0; }

  /** Used by rides: puts the toy exactly here. */
  carry(at: Vector3, turn: Quaternion, stretch = 1, pose: Pose = "sit") {
    this.held = true;
    this.at.copy(at);
    this.target.copy(at);
    this.root.position.copy(at);
    this.root.quaternion.copy(turn);
    this.root.scale.setScalar(this.size);
    this.pose = pose;
    this.lean.position.set(0, -this.low, 0);
    this.lean.rotation.set(0, 0, 0);
    this.lean.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
    this.shadow.visible = false;
  }
  letGo(x: number, z: number, yaw: number) {
    this.held = false;
    this.pose = "stand";
    this.shadow.visible = true;
    this.snap(x, z, yaw);
  }

  /** Arms, legs, head, tail and eyelids. */
  private move(dt: number, t: number, running: number) {
    if (!this.frame) return;
    const { joint, made: { gait, wings, limber } } = this.frame;
    const { pose } = this;
    const quick = 1 - Math.exp(-14 * dt);
    const bend = (bone: Bone, x: number, y: number, z: number, speed = quick) => {
      bone.rotation.x += (x - bone.rotation.x) * speed;
      bone.rotation.y += (y - bone.rotation.y) * speed;
      bone.rotation.z += (z - bone.rotation.z) * speed;
    };
    const swing = Math.sin(this.stride) * running;
    const sitting = pose === "sit" ? 1 : 0;
    const cheering = this.cheer > 0 || pose === "jump" ? 1 : 0;
    const legs = gait === "walk" ? swing * 0.85 : 0;
    for (const s of [-1, 1]) {
      const [arm, leg, ear] = s < 0 ? [joint.a0, joint.l0, joint.e0] : [joint.a1, joint.l1, joint.e1];
      const swung = (bone: Bone, x: number, y: number, z: number) => bend(bone, x * limber, y * limber, z * limber);
      swung(leg, sitting ? -1.42 : cheering ? 0.25 : -s * legs, 0, sitting ? s * 0.16 : cheering ? s * 0.22 : 0);
      if (this.reach > 0 && s > 0) swung(arm, -0.5 - this.reach * 1.5, 0, 0.12);
      else if (cheering) swung(arm, -0.25, 0, s * (2.25 + Math.sin(t * 15 + s) * 0.18));
      else if (this.wave > 0 && s > 0) swung(arm, -0.2, 0, 2.15 + Math.sin(t * 13) * 0.35);
      else if (sitting) swung(arm, -0.85, 0, s * 0.02);
      else swung(arm, s * swing * 0.8 - this.sit * 0.3, 0, s * (0.03 + 0.035 * Math.sin(t * 1.7) + running * 0.12));
      if (wings) bend(ear, 0, s * Math.sin(t * (gait === "float" ? 17 : cheering || running > 0.3 ? 15 : 2.2)) * (gait === "float" || cheering || running > 0.3 ? 0.5 : 0.12), 0, 1);
      // Ears stream back on the run, and one twitches now and then. Under a hat they lie flat.
      else { const beat = (t + s) % 4.1; bend(ear, -running * 0.35 - (this.bareheaded ? 1.05 : 0) + (beat < 0.26 ? Math.sin((beat / 0.26) * Math.PI) * 0.3 : 0), 0, 0); }
    }
    bend(joint.head, (this.look > 0 ? -0.3 : 0) - cheering * 0.18 + this.nod, Math.sin(t * 0.53) * 0.2 * (1 - running) * (this.look > 0 ? 0 : 1), (this.wave > 0 ? 0.14 : Math.sin(t * 0.41) * 0.05) - swing * 0.04, 1 - Math.exp(-7 * dt));
    joint.tail.rotation.y = Math.sin(t * (cheering ? 15 : 2.6 + running * 5)) * (cheering ? 0.45 : 0.16 + running * 0.14);
    joint.lids.rotation.x = blink(t);
  }

  update(dt: number, time: number, cameraAt: Vector3, party: boolean, pace = 5.5) {
    const t = time + this.offset;
    // A seated character sinks, so its bottom and not its feet is on the seat.
    const seated = this.held && this.pose === "sit";
    this.low = ease(this.low, seated ? (this.frame?.made.seat ?? 0) - 0.03 : 0, 12, dt);
    if (this.held) {
      const walking = this.pose === "walk";
      this.stride = walking ? this.stride + dt * 9 : 0;
      this.lean.position.y = -this.low + (walking ? Math.abs(Math.sin(this.stride)) * 0.08 : 0);
      this.wave = Math.max(0, this.wave - dt);
      this.move(dt, t, walking ? 0.9 : 0);
      return;
    }
    const beforeX = this.at.x;
    const beforeZ = this.at.z;
    this.at.x = ease(this.at.x, this.target.x, pace, dt);
    this.at.z = ease(this.at.z, this.target.z, pace, dt);
    const speed = dt > 0 ? Math.hypot(this.at.x - beforeX, this.at.z - beforeZ) / dt : 0;
    const running = Math.min(1, speed / 2);
    if (running > 0.08) this.stride += dt * (8.5 + Math.min(4, speed * 0.4)); else this.stride = 0;

    const step = Math.abs(Math.sin(this.stride));
    const gait = this.frame?.made.gait ?? "walk";
    let lift = gait === "float" ? 0.16 + Math.sin(t * 2.1) * 0.06 : step * running * (gait === "hop" ? 0.36 : gait === "walk" ? 0.1 : 0.02);
    let roll = 0;
    let stretch = 1 + (step - 0.45) * running * (gait === "hop" ? 0.2 : 0.05);
    if (this.cheer > 0) {
      const part = this.cheer % 1;
      this.cheer = Math.max(0, this.cheer - dt * 1.75);
      lift = Math.max(lift, Math.sin(part * Math.PI) * (this.flip ? 1.2 : 0.62));
      stretch = 1 + 0.16 * Math.sin(part * Math.PI) - 0.1 * Math.max(0, 1 - part * 8);
      if (this.flip) { roll = (1 - part) * Math.PI * 2; if (this.cheer % 1 > part || this.cheer === 0) this.flip = false; }
    }
    this.wave = Math.max(0, this.wave - dt);
    this.look = Math.max(0, this.look - dt);
    this.sit = ease(this.sit, this.wantSit, 7, dt);

    const toCamera = Math.atan2(cameraAt.x - this.at.x, cameraAt.z - this.at.z);
    const heading = running > 0.3 && !party ? Math.atan2(this.at.x - beforeX, this.at.z - beforeZ) : this.homeward ? toCamera + 0.3 * Math.sin(t * 0.37) : this.yaw;
    const turn = Math.atan2(Math.sin(heading - this.yaw), Math.cos(heading - this.yaw));
    this.yaw += turn * (1 - Math.exp(-9 * dt));
    this.root.position.set(this.at.x, this.ground(this.at.x, this.at.z), this.at.z);
    this.root.rotation.set(0, this.yaw, 0);
    this.root.scale.setScalar(this.size);
    const middle = this.tall / 2;
    this.lean.rotation.set(running * 0.13 - roll, 0, Math.sin(this.stride) * (gait === "glide" ? 0.14 : 0.06) * running + (this.wave > 0 ? Math.sin(this.wave * 12) * 0.05 : Math.sin(t * 0.9) * 0.018));
    this.lean.position.set(0, lift - this.sit * 0.07, 0);
    // A somersault turns around the middle, not the feet.
    if (roll) this.lean.position.set(0, lift + middle - middle * Math.cos(roll), middle * Math.sin(roll));
    stretch *= (1 + 0.014 * Math.sin(t * 2.6)) * (1 - this.sit * 0.09);
    this.lean.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
    this.shadow.scale.setScalar(1 - Math.min(0.5, lift * 0.42));
    this.move(dt, t, running);
  }
  /** Turns to the child when standing still. Off while the child steers. */
  homeward = true;
}

/* ---- Things a child bought, standing in the land as painted cut-outs ------------- */
export class Standee {
  readonly root = new Group();
  readonly at = new Vector3();
  private card: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private hop = 0;
  constructor(src: string, readonly wide: number, readonly high: number, private offset = 0) {
    this.card = new Mesh(new PlaneGeometry(wide, high).translate(0, high / 2, 0), new MeshBasicMaterial({ transparent: true, alphaTest: 0.35, side: DoubleSide }));
    this.card.visible = false;
    picture(src).then((map) => { this.card.material.map = map; this.card.material.needsUpdate = true; this.card.visible = true; }, () => {});
    const spot = shade();
    spot.scale.set(wide * 0.8, wide * 0.34, 1);
    this.root.add(spot, this.card);
  }
  stand(x: number, z: number, lift = 0) { this.at.set(x, height(x, z) + lift, z); this.root.position.copy(this.at); return this; }
  cheer() { this.hop = 1.6; }
  /** Always shows its painted side. */
  update(dt: number, time: number, cameraAt: Vector3) {
    this.hop = Math.max(0, this.hop - dt);
    this.root.rotation.y = Math.atan2(cameraAt.x - this.root.position.x, cameraAt.z - this.root.position.z);
    const beat = Math.abs(Math.sin(this.hop * Math.PI * 1.9));
    this.card.position.y = this.hop ? beat * 0.7 : 0;
    this.card.rotation.z = this.hop ? Math.sin(this.hop * 14) * 0.12 : Math.sin(time * 1.3 + this.offset) * 0.02;
    this.card.scale.set(1 - 0.012 * Math.sin(time * 2 + this.offset), 1 + 0.018 * Math.sin(time * 2 + this.offset), 1);
  }
}
