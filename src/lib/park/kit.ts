import {
  BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, Euler, InstancedMesh, Matrix4, Mesh,
  MeshStandardMaterial, Quaternion, ShaderChunk, SphereGeometry, TorusGeometry, Vector3, type Material,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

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
};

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

  add(geometry: BufferGeometry, { color, top, at = [0, 0, 0], turn = [0, 0, 0], size = 1, sway = 0, tint = false, flap = false }: Part) {
    const count = geometry.attributes.position.count;
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!;
    low.set(color);
    high.set(top ?? color);
    const colors = new Float32Array(count * 3);
    const moves = new Float32Array(count * 3);
    const height = box.max.y - box.min.y || 1;
    for (let i = 0; i < count; i++) {
      point.fromBufferAttribute(geometry.attributes.position, i);
      const t = (point.y - box.min.y) / height;
      colors[i * 3] = low.r + (high.r - low.r) * t;
      colors[i * 3 + 1] = low.g + (high.g - low.g) * t;
      colors[i * 3 + 2] = low.b + (high.b - low.b) * t;
      moves[i * 3] = sway;
      moves[i * 3 + 1] = tint ? 1 : 0;
      moves[i * 3 + 2] = flap ? 1 : 0;
    }
    geometry.setAttribute("color", new BufferAttribute(colors, 3));
    geometry.setAttribute("moves", new BufferAttribute(moves, 3));
    geometry.deleteAttribute("uv");
    if (!geometry.index) geometry.setIndex(Array.from({ length: count }, (_, i) => i));
    const scale = typeof size === "number" ? new Vector3(size, size, size) : new Vector3(...size);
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

/** Shared clock for everything the wind, or a wing beat, moves. */
export const clock = { value: 0 };
export const breeze = { value: 1 };

/** Painted wood and leaves. Wind, wing beats and per-instance color all happen on the graphics chip. */
export function paint(options: ConstructorParameters<typeof MeshStandardMaterial>[0] = {}) {
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, ...options });
  // Blades and wings are single sheets: both sides catch the light the same way.
  const sheet = ShaderChunk.normal_fragment_begin.replace(/float faceDirection = [^;]+;/, "float faceDirection = 1.0;");
  material.onBeforeCompile = (shader) => {
    shader.uniforms.parkTime = clock;
    shader.uniforms.parkBreeze = breeze;
    shader.fragmentShader = shader.fragmentShader.replace("#include <normal_fragment_begin>", sheet);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 moves;\nuniform float parkTime;\nuniform float parkBreeze;")
      .replace("#include <color_vertex>", `#include <color_vertex>
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb = color * mix(vec3(1.0), instanceColor.rgb, moves.y);
        #endif`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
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
  material.customProgramCacheKey = () => "park-paint";
  return material;
}
