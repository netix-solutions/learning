import { BufferAttribute, BufferGeometry, Color, type Matrix4, Matrix4 as M4, MeshLambertMaterial, Mesh, Vector3 } from "three";
import { TAU, type Triple } from "./kit";

/** The park is a round walk: a pond in the middle, a path around it, hills all around. */
export const PATH = 25;
export const STOPS = 12;

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
/** The path wanders a little instead of being a perfect circle. */
const wander = (angle: number, radius: number) => (1.1 * Math.sin(angle * 3) + 0.7 * Math.sin(angle * 5 + 1)) * smooth(13, 20, radius) * (1 - smooth(30, 40, radius));

export function height(x: number, z: number) {
  const r = Math.hypot(x, z);
  const a = Math.atan2(x, z);
  const rolls = 0.35 * Math.sin(x * 0.17 + 1) * Math.cos(z * 0.15) * smooth(13, 22, r);
  const hills = smooth(46, 92, r) * (7.5 + 4 * Math.sin(a * 5 + 0.6) + 2.6 * Math.sin(a * 9 + 2) + 1.4 * Math.sin(a * 17));
  const pond = -1.5 * (1 - smooth(8.5, 11.6, r));
  return rolls + hills + pond;
}

/** A spot by its angle around the pond and its distance from the middle. */
export function spot(angle: number, radius: number, lift = 0): Triple {
  const x = Math.sin(angle) * radius;
  const z = Math.cos(angle) * radius;
  return [x, height(x, z) + lift, z];
}
/** Placement for something that faces the path. */
export function facing(angle: number, radius: number, turn = 0, size = 1): Matrix4 {
  const [x, y, z] = spot(angle, radius);
  return new M4().makeRotationY(angle + turn).scale(new Vector3(size, size, size)).setPosition(x, y, z);
}

export function buildLand() {
  const rings: number[] = [];
  for (let r = 0; r < 8; r += 4) rings.push(r);
  for (let r = 8; r < 13; r += 0.6) rings.push(r);
  for (let r = 13; r < 23; r += 1.6) rings.push(r);
  rings.push(23.25, 23.45, 23.65, 24.4, PATH, 25.7, 26.35, 26.55, 26.75);
  for (let r = 28; r < 46; r += 2) rings.push(r);
  for (let r = 46; r < 140; r *= 1.06) rings.push(r);
  const around = 144;
  const place = new Float32Array(rings.length * (around + 1) * 3);
  const colors = new Float32Array(place.length);
  const index: number[] = [];
  const grass = new Color("#79cf4b");
  const light = new Color("#a5e35f");
  const far = new Color("#58b957");
  const sand = new Color("#f8dfa4");
  const edge = new Color("#fff2cf");
  const shore = new Color("#f3dc9b");
  const color = new Color();
  rings.forEach((ring, i) => {
    for (let j = 0; j <= around; j++) {
      const a = (j / around) * TAU;
      const r = ring + wander(a, ring);
      const x = Math.sin(a) * r;
      const z = Math.cos(a) * r;
      const n = (i * (around + 1) + j) * 3;
      place.set([x, height(x, z), z], n);
      color.copy(grass).lerp(light, 0.5 + 0.5 * Math.sin(x * 0.21) * Math.sin(z * 0.19 + 1));
      color.lerp(far, smooth(44, 90, ring) * (0.55 + 0.45 * Math.sin(a * 11 + ring * 0.1)));
      if (ring > 23.4 && ring < 26.6) color.copy(ring < 23.5 || ring > 26.5 ? edge : sand);
      if (ring < 11.5) color.copy(shore).lerp(grass, smooth(10.4, 11.4, ring));
      colors.set([color.r, color.g, color.b], n);
      if (i && j) {
        const d = i * (around + 1) + j;
        const b = d - around - 1;
        index.push(b - 1, d - 1, d, b - 1, d, b);
      }
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(place, 3));
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const material = new MeshLambertMaterial({ vertexColors: true });
  // A little grain, so near ground is not one flat color.
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 parkGround;").replace("#include <begin_vertex>", "#include <begin_vertex>\nparkGround = position.xz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec2 parkGround;
        float parkHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float parkNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(parkHash(i), parkHash(i + vec2(1.0, 0.0)), f.x), mix(parkHash(i + vec2(0.0, 1.0)), parkHash(i + vec2(1.0)), f.x), f.y); }`)
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= 0.9 + 0.13 * parkNoise(parkGround * 1.7) + 0.1 * parkNoise(parkGround * 7.0);");
  };
  const land = new Mesh(geometry, material);
  land.receiveShadow = true;
  return land;
}