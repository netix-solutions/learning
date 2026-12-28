import {
  BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, Euler, InstancedMesh, Matrix4, Mesh,
  MeshLambertMaterial, MeshStandardMaterial, Quaternion, ShaderChunk, SphereGeometry, TorusGeometry, Vector3, type Material,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { madeOf, pictures, SURFACES, surfaceFor, surfaceNumber, surfaceTables, type Surface } from "./surface";

export type Triple = [number, number, number];
export const TAU = Math.PI * 2;

/** The park is the same every time it is built. */
export function dice(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Part = {
  color: string;
  /** Color at the top of the part. The base color is used at the bottom, which reads as soft shade. */
  top?: string;
  at?: Triple;
  turn?: Triple;
  size?: Triple | number;
  /** How far the wind moves it, in meters. */
  sway?: number;
  /** Takes the color of its instance instead of its own. */
  tint?: boolean;
  /** Wing beat: how far from the body this part flaps. */
  flap?: boolean;
  /** What it is made of, when that is not what its color says. */
  of?: Surface;
};

/** How far a picture reaches over a part, in meters. Boxes are wrapped side by side, round things follow their own shape. */
function wrap(geometry: BufferGeometry, scale: Vector3, surface: Surface, from: Vector3) {
  const { wide, grain } = madeOf(surface);
  const { position, normal, uv } = geometry.attributes;
  const out = new Float32Array(position.count * 2);
  const box = geometry.boundingBox!;
  const size = [(box.max.x - box.min.x) * scale.x, (box.max.y - box.min.y) * scale.y, (box.max.z - box.min.z) * scale.z];
  const round = (geometry as BufferGeometry & { parameters?: Record<string, number> }).parameters ?? {};
  const kind = geometry.type;
  const long = size.indexOf(Math.max(...size));
  // Neighbors never show the same spot of a picture.
  const shift = Math.abs(from.x * 0.37 + from.y * 0.61 + from.z * 0.23);
  for (let i = 0; i < position.count; i++) {
    let u: number;
    let v: number;
    const face = [Math.abs(normal.getX(i)), Math.abs(normal.getY(i)), Math.abs(normal.getZ(i))];
    if (uv && kind === "CylinderGeometry" && face[1] < 0.9) {
      u = uv.getX(i) * TAU * Math.max(round.radiusTop, round.radiusBottom) * Math.max(scale.x, scale.z);
      v = uv.getY(i) * size[1];
      if (grain) [u, v] = [v, u];
    } else if (uv && kind === "Sheet") {
      [u, v] = [uv.getX(i), uv.getY(i)];
    } else if (uv && (kind === "SphereGeometry" || kind === "TorusGeometry")) {
      u = uv.getX(i) * (kind === "SphereGeometry" ? TAU * scale.x : (round.arc ?? TAU) * round.radius * scale.x);
      v = uv.getY(i) * (kind === "SphereGeometry" ? Math.PI * scale.y : TAU * round.tube * scale.y);
    } else {
      const p = [position.getX(i) * scale.x, position.getY(i) * scale.y, position.getZ(i) * scale.z];
      const side = face.indexOf(Math.max(...face));
      const [a, b] = side === 0 ? [2, 1] : side === 1 ? [0, 2] : [0, 1];
      [u, v] = grain && long === b ? [p[b], p[a]] : [p[a], p[b]];
    }
    out[i * 2] = u / wide + shift;
    out[i * 2 + 1] = v / wide + (surface === "brick" || surface === "slate" ? 0 : shift * 1.7);
  }
  return out;
}

const low = new Color();
const high = new Color();
const point = new Vector3();

/**
 * Collects painted parts and joins them into one mesh, so a whole windmill or a
 * whole forest costs the phone a single draw.
 */
export class Kit {
  private parts: BufferGeometry[] = [];
  /** Where the parts that follow are placed. */
  base = new Matrix4();
  /** Leaves are cut-out pictures, so they are kept apart. */
  private green: Kit | null = null;

  add(geometry: BufferGeometry, { color, top, at = [0, 0, 0], turn = [0, 0, 0], size = 1, sway = 0, tint = false, flap = false, of = surfaceFor(color) }: Part) {
    const count = geometry.attributes.position.count;
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!;
    low.set(color);
    high.set(top ?? color);
    // Real light does most of the shading now, so painted shade is kept faint.
    if (!tint) high.lerp(low, of === "plain" ? 0.35 : 0.6);
    const colors = new Float32Array(count * 3);
    const moves = new Float32Array(count * 4);
    const material = surfaceNumber(of);
    const height = box.max.y - box.min.y || 1;
    for (let i = 0; i < count; i++) {
      point.fromBufferAttribute(geometry.attributes.position, i);
      const t = (point.y - box.min.y) / height;
      colors[i * 3] = low.r + (high.r - low.r) * t;
      colors[i * 3 + 1] = low.g + (high.g - low.g) * t;
      colors[i * 3 + 2] = low.b + (high.b - low.b) * t;
      moves[i * 4] = sway;
      moves[i * 4 + 1] = tint ? 1 : 0;
      moves[i * 4 + 2] = flap ? 1 : 0;
      moves[i * 4 + 3] = material;
    }
    geometry.setAttribute("color", new BufferAttribute(colors, 3));
    geometry.setAttribute("moves", new BufferAttribute(moves, 4));
    const scale = typeof size === "number" ? new Vector3(size, size, size) : new Vector3(...size);
    geometry.setAttribute("uv", new BufferAttribute(wrap(geometry, scale, of, new Vector3(...at).applyMatrix4(this.base)), 2));
    if (!geometry.index) geometry.setIndex(Array.from({ length: count }, (_, i) => i));
    geometry.applyMatrix4(new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn, "YXZ")), scale));
    geometry.applyMatrix4(this.base);
    this.parts.push(geometry);
    return this;
  }

  ball(part: Part, detail = 14) { return this.add(new SphereGeometry(1, detail, Math.max(6, Math.round(detail * 0.7))), part); }
  box(width: number, height: number, depth: number, part: Part, round = 0.06, smooth = 2) {
    return this.add(new RoundedBoxGeometry(width, height, depth, smooth, Math.min(round, width / 2.1, height / 2.1, depth / 2.1)), part);
  }
  rod(bottom: number, topRadius: number, height: number, part: Part, sides = 12) { return this.add(new CylinderGeometry(topRadius, bottom, height, sides), part); }
  cone(radius: number, height: number, part: Part, sides = 16) { return this.add(new ConeGeometry(radius, height, sides), part); }
  ring(radius: number, thick: number, part: Part, arc = TAU, around = 28, sides = 8) { return this.add(new TorusGeometry(radius, thick, sides, around, arc), part); }
  /** A straight bar from one point to another. */
  bar(from: Triple, to: Triple, radius: number, part: Part) {
    const a = new Vector3(...from);
    const b = new Vector3(...to);
    const along = b.clone().sub(a);
    const geometry = new CylinderGeometry(radius, radius, along.length(), 8);
    geometry.applyMatrix4(new Matrix4().compose(a.add(b).multiplyScalar(0.5), new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), along.normalize()), new Vector3(1, 1, 1)));
    return this.add(geometry, part);
  }

  /**
   * A cut-out picture of leaves or grass, `wide` and `tall` meters, standing on `at`.
   * It is lit as part of the round crown it belongs to, whichever way it faces.
   */
  leaf(kind: LeafKind, at: Vector3, turn: Quaternion, wide: number, tall: number, light: Vector3, color: Color, tip: Color, sway = 0, tint = false, centered = true) {
    const kit = (this.green ??= new Kit());
    const geometry = new BufferGeometry();
    const place: number[] = [];
    const colors: number[] = [];
    const [column, row] = LEAF_PLACE[kind];
    for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      point.set((x - 0.5) * wide, (centered ? y - 0.5 : y) * tall, 0).applyQuaternion(turn).add(at);
      place.push(point.x, point.y, point.z);
      const c = y ? tip : color;
      colors.push(c.r, c.g, c.b);
    }
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(place), 3));
    geometry.setAttribute("normal", new BufferAttribute(new Float32Array([light, light, light, light].flatMap((l) => [l.x, l.y, l.z])), 3));
    geometry.setAttribute("color", new BufferAttribute(new Float32Array(colors), 3));
    geometry.setAttribute("uv", new BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1].map((n, i) => (i % 2 ? (n + 1 - row) / 2 : (n + column) / 2))), 2));
    geometry.setAttribute("moves", new BufferAttribute(new Float32Array([0, 0, 1, 1].flatMap((up) => [centered ? sway : sway * up, tint ? 1 : 0, 0, 0])), 4));
    geometry.setIndex([0, 1, 2, 2, 1, 3]);
    kit.parts.push(geometry.applyMatrix4(this.base));
    return this;
  }
  /** The leaves collected so far, as a kit of their own. */
  takeLeaves() { const green = this.green; this.green = null; return green; }

  /** Takes in something another kit made. */
  adopt(geometry: BufferGeometry) { this.parts.push(geometry.applyMatrix4(this.base)); return this; }
  get empty() { return !this.parts.length; }
  geometry() {
    const joined = mergeGeometries(this.parts);
    this.parts.forEach((part) => part.dispose());
    this.parts = [];
    return joined;
  }
  mesh(material: Material) { return new Mesh(this.geometry(), material); }
  many(material: Material, count: number) {
    const mesh = new InstancedMesh(this.geometry(), material, count);
    mesh.frustumCulled = false;
    return mesh;
  }
}

export type LeafKind = "twig" | "fir" | "tuft" | "hedge";
/** Column and row in leaves.webp. */
const LEAF_PLACE: Record<LeafKind, [number, number]> = { twig: [0, 0], fir: [1, 0], tuft: [0, 1], hedge: [1, 1] };

/** Shared clock for everything the wind, or a wing beat, moves. */
export const clock = { value: 0 };
export const breeze = { value: 1 };

/**
 * Ground, grass and leaves have no shine, so they skip the costly mirror light and take
 * their light from the open sky alone. They cover most of the screen.
 */
export const matte = (fragment: string) => fragment
  .replace("#include <lights_fragment_maps>", "")
  .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= 1.55;");

/** Everything that is built out of parts, and the leaves when a cut-out picture is given. Wind, wing beats and per-instance color all happen on the graphics chip. */
export function paint(options: ConstructorParameters<typeof MeshLambertMaterial>[0] = {}) {
  const cutout = !!options.map;
  const material = cutout ? new MeshLambertMaterial({ vertexColors: true, ...options }) : new MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, ...options });
  // Blades and wings are single sheets: both sides catch the light the same way.
  const sheet = ShaderChunk.normal_fragment_begin.replace(/float faceDirection = [^;]+;/, "float faceDirection = 1.0;");
  material.onBeforeCompile = (shader) => {
    shader.uniforms.parkTime = clock;
    shader.uniforms.parkBreeze = breeze;
    shader.fragmentShader = shader.fragmentShader.replace("#include <normal_fragment_begin>", sheet);
    if (cutout) shader.fragmentShader = matte(shader.fragmentShader);
    else surfaced(shader);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\nattribute vec4 moves;${cutout ? "" : "\nvarying vec2 parkUv;\nflat varying int parkMade;"}\nuniform float parkTime;\nuniform float parkBreeze;`)
      .replace("#include <color_vertex>", `#include <color_vertex>
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb = color * mix(vec3(1.0), instanceColor.rgb, moves.y);
        #endif`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        ${cutout ? "" : "parkUv = uv; parkMade = int(moves.w + 0.5);"}
        vec3 parkPlace = position;
        #ifdef USE_INSTANCING
          parkPlace = (instanceMatrix * vec4(position, 1.0)).xyz;
        #endif
        float parkGust = sin(parkTime * 1.5 + parkPlace.x * 0.35 + parkPlace.z * 0.27) + 0.45 * sin(parkTime * 3.7 + parkPlace.x * 1.3);
        transformed.x += moves.x * parkGust * parkBreeze;
        transformed.z += moves.x * 0.6 * cos(parkTime * 1.2 + parkPlace.z * 0.4) * parkBreeze;
        if (moves.z > 0.5) {
          #ifdef USE_INSTANCING
            float beat = sin(parkTime * 15.0 + float(gl_InstanceID) * 2.1) * 0.95 + 0.15;
          #else
            float beat = 0.2;
          #endif
          transformed.y += abs(position.x) * sin(beat);
          transformed.x = position.x * cos(beat);
        }`);
  };
  material.customProgramCacheKey = () => (cutout ? "park-leaves" : "park-paint");
  return material;
}

/** Bumps from a surface picture, without a stored direction for every corner. */
export const BUMP = `
  vec3 parkBump(vec3 normal, vec3 place, vec2 at, vec2 tilt) {
    vec3 px = dFdx(place), py = dFdy(place);
    vec2 ux = dFdx(at), uy = dFdy(at);
    vec3 a = cross(py, normal), b = cross(normal, px);
    vec3 t = a * ux.x + b * uy.x, s = a * ux.y + b * uy.y;
    float size = max(dot(t, t), dot(s, s));
    return size == 0.0 ? normal : normalize(normal + (t * tilt.x + s * tilt.y) * inversesqrt(size));
  }`;
type Shader = Parameters<Material["onBeforeCompile"]>[0];
/** Lays the right surface picture over each part: its shade, its worn spots, its bumps and its shine. */
function surfaced(shader: Shader) {
  Object.assign(shader.uniforms, surfaceTables, { parkSkins: pictures.skins });
  shader.fragmentShader = shader.fragmentShader
    // Only what shines looks up its reflection. The rest is lit by the open sky, like the ground.
    .replace("#include <lights_fragment_maps>", "if (material.roughness < 0.62) radiance += getIBLRadiance(geometryViewDir, geometryNormal, material.roughness);")
    .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= 1.55;")
    .replace("#include <common>", `#include <common>
      varying vec2 parkUv;
      flat varying int parkMade;
      uniform mediump sampler2DArray parkSkins;
      uniform vec4 parkLook[${SURFACES}];
      uniform vec4 parkShine[${SURFACES}];
      uniform vec3 parkBare[${SURFACES}];
      ${BUMP}`)
    .replace("#include <color_fragment>", `#include <color_fragment>
      vec4 parkHow = parkLook[parkMade];
      vec4 parkSkin = texture(parkSkins, vec3(parkUv, parkHow.x));
      diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))), diffuseColor.rgb, 0.84);
      diffuseColor.rgb *= mix(1.0, parkSkin.r * 2.0, parkHow.y);
      diffuseColor.rgb = mix(diffuseColor.rgb, parkBare[parkMade] * (0.6 + 0.8 * parkSkin.r), parkSkin.a * parkHow.w);`)
    .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(parkShine[parkMade].x + (0.5 - parkSkin.r) * 0.35 + parkSkin.a * parkHow.w * 0.3, 0.04, 1.0);")
    .replace("#include <metalnessmap_fragment>", "float metalnessFactor = parkShine[parkMade].y * (1.0 - parkSkin.a * parkHow.w * 0.8);")
    .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      normal = parkBump(normal, -vViewPosition, parkUv, (parkSkin.gb * 2.0 - 1.0) * parkHow.z * 1.6);`);
}
