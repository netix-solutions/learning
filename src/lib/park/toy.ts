import {
  BufferAttribute, BufferGeometry, CircleGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, Quaternion,
  SRGBColorSpace, TextureLoader, Vector3, type Texture,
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

/* ---- The wooden toy characters -------------------------------------------------- */
// Measurements shared with the script that makes the figures (/toys3d).
const UNIT = 8000;
const SPAN = 3.6;
const LOW = -0.55;
/** One model unit in meters. */
const SCALE = 0.52;

type Figure = { geometry: BufferGeometry; texture: Texture; tall: number };
const figures = new Map<string, Promise<Figure>>();
const pictures = new TextureLoader();
const picture = (src: string) => new Promise<Texture>((resolve, reject) => pictures.load(src, (texture) => { texture.colorSpace = SRGBColorSpace; texture.anisotropy = 4; resolve(texture); }, undefined, reject));

/** A figure is a small mesh with a picture of its front and one of its back laid onto it. */
async function carve(name: string): Promise<Figure> {
  const [data, texture] = await Promise.all([
    fetch(`/toys3d/${name}.bin`).then((r) => { if (!r.ok) throw new Error("No figure"); return r.arrayBuffer(); }),
    picture(`/toys3d/${name}.webp`),
  ]);
  const [points, corners] = new Uint16Array(data, 0, 2);
  const raise = new Int16Array(data, 4, 1)[0] / UNIT;
  const place = new Int16Array(data, 8, points * 3);
  const facing = new Int8Array(data, 8 + points * 6, points * 3);
  const skip = 8 + points * 9 + (points % 2);
  const index = new Uint16Array(data.slice(skip, skip + corners * 2));
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const order: number[] = [];
  const known = new Map<number, number>();
  let tall = 0;
  for (let i = 0; i < corners; i += 3) {
    const front = facing[index[i] * 3 + 2] + facing[index[i + 1] * 3 + 2] + facing[index[i + 2] * 3 + 2] >= 0;
    for (let k = 0; k < 3; k++) {
      const p = index[i + k];
      const key = p * 2 + (front ? 0 : 1);
      let at = known.get(key);
      if (at === undefined) {
        at = position.length / 3;
        known.set(key, at);
        const x = place[p * 3] / UNIT;
        const y = place[p * 3 + 1] / UNIT;
        position.push(x * SCALE, y * SCALE, (place[p * 3 + 2] / UNIT) * SCALE);
        tall = Math.max(tall, y * SCALE);
        normal.push(facing[p * 3] / 127, facing[p * 3 + 1] / 127, facing[p * 3 + 2] / 127);
        const across = Math.min(0.995, Math.max(0.005, 0.5 + (front ? x : -x) / SPAN));
        uv.push((across + (front ? 0 : 1)) / 2, (y + raise - 0.5 - LOW) / SPAN);
      }
      order.push(at);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  geometry.setIndex(order);
  return { geometry, texture, tall };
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

const shade = () => {
  const mesh = new Mesh(new CircleGeometry(0.46, 20), new MeshBasicMaterial({ color: "#17164a", transparent: true, opacity: 0.26, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.045;
  return mesh;
};

/** A wooden toy that hops along, waddles, cheers and rides. */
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
  private body: Mesh | null = null;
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
    const { geometry, texture, tall } = await figure(name).catch(() => figure("fox"));
    if (this.name !== name) return;
    if (this.body) { this.lean.remove(this.body); (this.body.material as MeshStandardMaterial).dispose(); }
    this.body = new Mesh(geometry, new MeshStandardMaterial({ map: texture, roughness: 0.7, envMapIntensity: 0.8 }));
    this.tall = tall;
    this.lean.add(this.body);
  }

  /** Lets go of what only this toy uses. Its figure is shared, and stays. */
  dispose() {
    this.root.removeFromParent();
    (this.body?.material as MeshStandardMaterial | undefined)?.dispose();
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
  wear(thing: Object3D) { this.lean.add(thing); }
  jump(times: number, somersault = false) { this.cheer = times; this.flip = somersault; this.wantSit = 0; }
  greet() { this.wave = 1.6; }
  watch(seconds: number) { this.look = seconds; }
  rest(down: boolean) { this.wantSit = down ? 1 : 0; }

  /** Used by rides: puts the toy exactly here. */
  carry(at: Vector3, turn: Quaternion, stretch = 1) {
    this.held = true;
    this.at.copy(at);
    this.target.copy(at);
    this.root.position.copy(at);
    this.root.quaternion.copy(turn);
    this.root.scale.setScalar(this.size);
    this.lean.position.set(0, 0, 0);
    this.lean.rotation.set(0, 0, 0);
    this.lean.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
    this.shadow.visible = false;
  }
  letGo(x: number, z: number, yaw: number) {
    this.held = false;
    this.shadow.visible = true;
    this.snap(x, z, yaw);
  }

  update(dt: number, time: number, cameraAt: Vector3, party: boolean, pace = 5.5) {
    if (this.held) return;
    const t = time + this.offset;
    const beforeX = this.at.x;
    const beforeZ = this.at.z;
    this.at.x = ease(this.at.x, this.target.x, pace, dt);
    this.at.z = ease(this.at.z, this.target.z, pace, dt);
    const speed = dt > 0 ? Math.hypot(this.at.x - beforeX, this.at.z - beforeZ) / dt : 0;
    const running = Math.min(1, speed / 2);
    if (running > 0.08) this.stride += dt * (8.5 + Math.min(4, speed * 0.4)); else this.stride = 0;

    const step = Math.abs(Math.sin(this.stride));
    let lift = step * 0.42 * running;
    let roll = 0;
    let stretch = 1 + (step - 0.45) * 0.2 * running;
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
    this.lean.rotation.set(running * 0.2 - roll - (this.look > 0 ? 0.14 : 0), 0, Math.sin(this.stride) * 0.13 * running + (this.wave > 0 ? Math.sin(this.wave * 12) * 0.2 : Math.sin(t * 0.9) * 0.025));
    this.lean.position.set(0, lift - this.sit * 0.07, 0);
    // A somersault turns around the middle, not the feet.
    if (roll) this.lean.position.set(0, lift + middle - middle * Math.cos(roll), middle * Math.sin(roll));
    stretch *= (1 + 0.014 * Math.sin(t * 2.6)) * (1 - this.sit * 0.09);
    this.lean.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
    this.shadow.scale.setScalar(1 - Math.min(0.5, lift * 0.42));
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
