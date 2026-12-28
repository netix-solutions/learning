import { BufferAttribute, BufferGeometry, CanvasTexture, Color, type Matrix4, Matrix4 as M4, Mesh, MeshLambertMaterial, Vector3 } from "three";
import { BUMP, matte, TAU, type Triple } from "./kit";
import { DIRT, GRASS, pictures } from "./surface";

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
  const hills = smooth(60, 106, r) * (7.5 + 4 * Math.sin(a * 5 + 0.6) + 2.6 * Math.sin(a * 9 + 2) + 1.4 * Math.sin(a * 17));
  const pond = -1.5 * (1 - smooth(8.5, 11.6, r));
  return rolls + hills + pond;
}

/** Side trails from the walk to the big places outside. 1 in the middle of one, 0 beside it. */
export const trail = (a: number, r: number) => {
  if (r < PATH || r > 47) return 0;
  const turn = Math.PI / 2;
  const off = Math.abs(((((a - (1.5 / STOPS) * TAU + turn / 2) % turn) + turn) % turn) - turn / 2) * r;
  return (1 - smooth(0.7, 2, off)) * (1 - smooth(42, 46.5, r));
};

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

/** The colors that make one land different from the next. The ground itself has the same shape everywhere. */
export type Look = {
  grass: string; light: string; far: string; path: string; edge: string; shore: string;
  /** Horizon, middle and top of the sky. */
  sky: [string, string, string];
  fog: string;
  shade: [string, string];
  sun: string;
  /** Deep, shallow and foam. */
  water: [string, string, string];
  /** Blades along the path, and what drifts through the air. */
  blades: [string, string] | null;
  air: "snow" | "sprinkles" | "stars" | "leaves" | null;
  cloud: [string, string] | null;
  /** Shaded and sunny leaves of the woods on the hills, when they are not green. */
  woods?: [string, string];
};

export function buildLand(look: Look, solids: { x: number; z: number; r: number }[]) {
  const rings: number[] = [];
  for (let r = 0; r < 8; r += 4) rings.push(r);
  for (let r = 8; r < 13; r += 0.6) rings.push(r);
  for (let r = 13; r < 23; r += 1.6) rings.push(r);
  rings.push(23, 23.4, 23.8, 24.4, PATH, 25.6, 26.2, 26.6, 27);
  for (let r = 28; r < 60; r += 2) rings.push(r);
  for (let r = 60; r < 160; r *= 1.06) rings.push(r);
  const around = 144;
  const place = new Float32Array(rings.length * (around + 1) * 3);
  const colors = new Float32Array(place.length);
  /** 1 on the path, 0 on the grass. */
  const trodden = new Float32Array(place.length / 3);
  const index: number[] = [];
  const grass = new Color(look.grass);
  const light = new Color(look.light);
  const far = new Color(look.far);
  const shore = new Color(look.shore);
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
      color.lerp(far, smooth(56, 104, ring) * (0.55 + 0.45 * Math.sin(a * 11 + ring * 0.1)));
      if (ring < 11.5) color.copy(shore).lerp(grass, smooth(10.4, 11.4, ring));
      trodden[n / 3] = ring < 12 ? 1 - smooth(10.4, 11.4, ring) : Math.max(smooth(22.9, 23.9, ring) * (1 - smooth(26.1, 27.1, ring)), trail(a, ring));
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
  geometry.setAttribute("trodden", new BufferAttribute(trodden, 1));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const material = new MeshLambertMaterial({ vertexColors: true });
  // Sand, snow and moon dust have no blades in them.
  const cover = look.blades ? GRASS : DIRT;
  const soil = { value: footing(solids) };
  const sand = new Color(look.path);
  const edge = new Color(look.edge).lerp(sand, 0.4);
  // Blades and pebbles up close, broad patches farther off, a ragged edge along the path, and soft shade where things meet the ground.
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { parkFooting: soil, parkSkins: pictures.skins, parkSand: { value: sand }, parkEdge: { value: edge } });
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nattribute float trodden;\nvarying float parkTrodden;\nvarying vec2 parkGround;").replace("#include <begin_vertex>", "#include <begin_vertex>\nparkGround = position.xz; parkTrodden = trodden;");
    shader.fragmentShader = matte(shader.fragmentShader)
      .replace("#include <common>", `#include <common>
        varying vec2 parkGround;
        varying float parkTrodden;
        uniform sampler2D parkFooting;
        uniform mediump sampler2DArray parkSkins;
        uniform vec3 parkSand;
        uniform vec3 parkEdge;
        ${BUMP}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec4 parkBroad = texture(parkSkins, vec3(parkGround * 0.047, ${cover}.0));
        vec4 parkFine = texture(parkSkins, vec3(parkGround * 0.41, ${cover}.0));
        vec4 parkDust = texture(parkSkins, vec3(parkGround * 0.33, ${DIRT}.0));
        float parkWay = smoothstep(0.32, 0.62, parkTrodden + (parkFine.r - 0.5) * 0.5 + (parkBroad.r - 0.5) * 0.5);
        vec3 parkGreen = diffuseColor.rgb * (0.42 + parkFine.r * 0.72 + (parkBroad.r - 0.5) * 0.9);
        parkGreen = mix(parkGreen, parkGreen * vec3(1.5, 1.12, 0.75), parkBroad.a * 0.8);
        vec3 parkDry = (parkGround.x * parkGround.x + parkGround.y * parkGround.y < 200.0 ? diffuseColor.rgb : mix(parkEdge * 0.8, parkSand, smoothstep(0.5, 1.0, parkTrodden))) * (0.3 + parkDust.r * 1.25);
        diffuseColor.rgb = mix(parkGreen, parkDry, parkWay);
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.3, 0.32, 0.4), texture2D(parkFooting, parkGround / ${FOOTING * 2}.0 + 0.5).r);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        normal = parkBump(normal, -vViewPosition, parkGround, (mix(parkFine.gb, parkDust.gb, parkWay) * 2.0 - 1.0) * 1.1 / (1.0 + vViewPosition.z * 0.06));`);
  };
  const land = new Mesh(geometry, material);
  land.receiveShadow = true;
  land.addEventListener("removed", () => soil.value?.dispose());
  return land;
}

const FOOTING = 62;
/** A picture of the ground from above, dark where something stands on it. */
function footing(solids: { x: number; z: number; r: number }[]) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 640;
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, 640, 640);
  pen.globalCompositeOperation = "lighten";
  const per = 640 / (FOOTING * 2);
  for (const { x, z, r } of solids) {
    const at = [(x + FOOTING) * per, (z + FOOTING) * per] as const;
    const out = (r * 1.35 + 0.5) * per;
    const soft = pen.createRadialGradient(...at, 0, ...at, out);
    soft.addColorStop(0, "#c8c8c8");
    soft.addColorStop(Math.max(0.05, 1 - (0.9 * per) / out), "#a0a0a0");
    soft.addColorStop(1, "#000000");
    pen.fillStyle = soft;
    pen.beginPath();
    pen.arc(...at, out, 0, TAU);
    pen.fill();
  }
  const picture = new CanvasTexture(canvas);
  picture.flipY = false;
  return picture;
}
