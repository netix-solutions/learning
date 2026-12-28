import {
  BackSide, BufferAttribute, BufferGeometry, CircleGeometry, Color, ConeGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry,
  Quaternion, ShaderMaterial, SphereGeometry, Vector3, type Material,
} from "three";
import { clock, dice, Kit, TAU, type Triple } from "./kit";
import { PATH, spot, STOPS, type Look } from "./land";
import { STEP, type Site } from "./site";

const CREAM = "#fff6e3";

/** A leafy crown: round clumps, darker underneath. */
export function puffs(kit: Kit, random: () => number, at: Triple, wide: number, tall: number, dark: string, bright: string, sway = 0.05, count = 6) {
  kit.ball({ color: dark, top: bright, at, size: [wide, tall, wide], sway }, 12);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + random();
    const up = (random() - 0.35) * tall * 0.9;
    const s = 0.5 + random() * 0.2;
    const out = wide * (0.62 - Math.max(0, up / tall) * 0.3);
    kit.ball({ color: dark, top: bright, at: [at[0] + Math.sin(a) * out, at[1] + up, at[2] + Math.cos(a) * out], size: [wide * s, tall * s, wide * s], sway }, 9);
  }
}

export const LEAVES: [string, string][] = [["#2f9e4c", "#8fdf5e"], ["#3aa845", "#b4ea62"], ["#23946a", "#74dd8c"]];
export function tree(kit: Kit, random: () => number, place: Matrix4) {
  kit.base = place;
  const kind = random();
  if (kind < 0.24) {
    // A tidy fir.
    kit.rod(0.24, 0.18, 1.2, { color: "#8a5a34", top: "#a8713f", at: [0, 0.6, 0] }, 8);
    for (let i = 0; i < 4; i++) kit.cone(1.75 - i * 0.36, 1.9, { color: "#1f8a5f", top: "#5fd191", at: [0, 1.7 + i * 1.05, 0], sway: 0.012 * (i + 1) }, 12);
  } else {
    const blossom = kind > 0.86;
    const [dark, bright] = blossom ? ["#f0699f", "#ffc6dc"] : LEAVES[Math.floor(random() * 3)];
    const tall = 1.9 + random() * 0.9;
    kit.rod(0.34, 0.2, tall, { color: "#8a5a34", top: "#b57c48", at: [0, tall / 2, 0] }, 8);
    puffs(kit, random, [0, tall + 1.35, 0], 1.65, 1.6, dark, bright, 0.05, 6);
  }
}

export function bunting(kit: Kit, from: Triple, to: Triple, droop: number, flags: string[]) {
  const steps = 9;
  let before = from;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const next: Triple = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * droop, from[2] + (to[2] - from[2]) * t];
    kit.bar(before, next, 0.02, { color: CREAM });
    if (i < steps) kit.add(new ConeGeometry(0.2, 0.44, 3), { color: flags[i % flags.length], at: [next[0], next[1] - 0.24, next[2]], turn: [Math.PI, Math.atan2(to[0] - from[0], to[2] - from[2]) + Math.PI / 2, 0], size: [1, 1, 0.25], sway: 0.05 });
    before = next;
  }
}

export function hotAirBalloon(colors: [string, string]) {
  const kit = new Kit();
  const gores = 12;
  for (let i = 0; i < gores; i++) {
    const slice = new SphereGeometry(1, 3, 14, (i / gores) * TAU, TAU / gores);
    const p = slice.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const y = p.getY(k);
      // Narrow toward the basket, the way the real ones are.
      const pinch = y < 0 ? 1 - 0.5 * y * y : 1;
      p.setXYZ(k, p.getX(k) * pinch, y < 0 ? y * 1.22 : y, p.getZ(k) * pinch);
    }
    kit.add(slice, { color: colors[i % 2], top: colors[i % 2], size: 2.6, at: [0, 5.2, 0] });
  }
  kit.rod(0.62, 0.95, 0.5, { color: colors[0], at: [0, 1.95, 0] }, 16);
  kit.box(1.05, 0.78, 1.05, { color: "#a86a35", top: "#d69a5c", at: [0, 0.4, 0] }, 0.16);
  kit.box(1.18, 0.16, 1.18, { color: "#7d4b22", at: [0, 0.8, 0] }, 0.07);
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) kit.bar([x * 0.48, 0.8, z * 0.48], [x * 0.42, 1.9, z * 0.42], 0.022, { color: "#7d4b22" });
  return kit;
}

const glsl = (color: string) => { const c = new Color(color); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
export function sky(look: Look, night: boolean) {
  const [low, middle, high] = look.sky.map(glsl);
  // A dark sky has stars in it.
  const stars = night ? "vec3 p = floor(way * 90.0); float s = fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); float d = length(fract(way * 90.0) - 0.5); c += step(0.988, s) * smoothstep(0.42, 0.05, d) * smoothstep(0.02, 0.2, up) * (0.65 + 0.35 * sin(time * 2.0 + s * 900.0));" : "";
  const dome = new Mesh(new SphereGeometry(160, 24, 16), new ShaderMaterial({
    side: BackSide, depthWrite: false, uniforms: { time: clock },
    vertexShader: "varying vec3 way; void main() { way = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 way; uniform float time; void main() { vec3 way = normalize(way); float up = way.y; vec3 c = mix(${low}, ${middle}, smoothstep(0.0, 0.26, up)); c = mix(c, ${high}, smoothstep(0.2, 0.8, up)); ${stars} gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
  }));
  dome.renderOrder = -1;
  dome.frustumCulled = false;
  return dome;
}

export function clouds(look: Look) {
  if (!look.cloud) return null;
  const random = dice(5);
  const cloud = new Kit();
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + random() * 0.3;
    const far = 92 + random() * 14;
    const at: Triple = [Math.sin(a) * far, 23 + random() * 20, Math.cos(a) * far];
    const s = 3 + random() * 1.8;
    for (let k = -2; k <= 2; k++) cloud.ball({ color: look.cloud[0], top: look.cloud[1], at: [at[0] + Math.cos(a) * k * s * 0.85, at[1] + (k ? 0 : s * 0.25) + random(), at[2] - Math.sin(a) * k * s * 0.85], size: s * (1.05 - Math.abs(k) * 0.24) }, 14);
  }
  return cloud.mesh(new MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false }));
}

/** The pond in the middle: water, lemonade, ice or moon goo, depending on its colors. */
export function pond(look: Look) {
  const [deep, shallow, foam] = look.water.map(glsl);
  const [low, , high] = look.sky.map(glsl);
  const water = new Mesh(new CircleGeometry(11.4, 64), new ShaderMaterial({
    uniforms: { time: clock },
    vertexShader: "varying vec2 at; varying vec3 eye; void main() { at = position.xy; vec3 e = cameraPosition - (modelMatrix * vec4(position, 1.0)).xyz; eye = vec3(e.x, -e.z, e.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 at; varying vec3 eye; uniform float time;
      vec2 slope(vec2 p) {
        vec2 s = vec2(0.0);
        for (int i = 0; i < 5; i++) {
          float k = float(i); float a = k * 2.4 + 0.5; vec2 d = vec2(cos(a), sin(a)); float f = 1.1 + k * 1.25;
          s += d * cos(dot(p, d) * f + time * (0.8 + k * 0.32) + sin(p.x * 0.7 + k)) * (0.13 / (1.0 + k * 0.35));
        }
        return s;
      }
      void main() {
        float r = length(at);
        vec2 s = slope(at);
        vec3 normal = normalize(vec3(-s.x, -s.y, 1.0));
        vec3 look = normalize(eye);
        float edge = pow(1.0 - max(0.0, dot(normal, look)), 3.0);
        vec3 bounce = reflect(-look, normal);
        vec3 above = mix(${low}, ${high}, smoothstep(0.05, 0.85, bounce.z));
        vec3 color = mix(${deep}, ${shallow}, smoothstep(2.5, 11.0, r + s.x * 2.0));
        color = mix(color, above, 0.1 + 0.4 * edge);
        // The light plays over the bottom near the shore.
        float play = pow(1.0 - abs(sin(at.x * 1.7 + s.y * 9.0 + time * 0.5) * sin(at.y * 1.7 + s.x * 9.0 - time * 0.4)), 6.0);
        color += ${foam} * play * 0.13 * smoothstep(4.0, 10.0, r);
        // Sun glitter.
        vec3 sun = normalize(vec3(26.0, -20.0, 52.0));
        color += vec3(1.0, 0.95, 0.82) * pow(max(0.0, dot(bounce, sun)), 90.0) * 1.6;
        color = mix(color, ${foam}, smoothstep(0.34, 0.0, abs(r - 10.55 - 0.16 * sin(time * 1.1 + atan(at.y, at.x) * 9.0))) * 0.72);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.42;
  return water;
}

/* ---- Things every land has, in its own colors ---- */
/** Posts between the stops on the inside of the path, with flags from one to the next. */
export function lamps(site: Site, { post: [dark, bright], glow, flags }: { post: [string, string]; glow: string; flags: string[] | null }) {
  const kit = site.still;
  const post = (i: number): Triple => { const [x, y, z] = spot((i + 0.5) * STEP, 22.2); return [x, y + 3.1, z]; };
  kit.base = new Matrix4();
  for (let i = 0; i < STOPS; i++) {
    const [x, y, z] = post(i);
    kit.rod(0.1, 0.07, 3.2, { color: dark, top: bright, at: [x, y - 1.55, z] }, 10);
    kit.rod(0.2, 0.2, 0.12, { color: bright, at: [x, y + 0.05, z] }).ball({ color: glow, top: "#fffdf2", at: [x, y + 0.32, z], size: 0.27 }).cone(0.3, 0.22, { color: bright, at: [x, y + 0.62, z] });
    if (flags && i % 2 === 0) bunting(kit, [x, y - 0.15, z], (([a, b, c]) => [a, b - 0.15, c] as Triple)(post((i + 1) % STOPS)), 0.9, flags);
    site.solids.push({ x, z, r: 0.35 });
  }
  site.settle();
}
/** Tall things: some by the water, more beyond the path. */
export function belt(site: Site, near: number, beyond: number, plant: (kit: Kit, place: Matrix4, far: boolean) => void) {
  const { random } = site;
  for (let i = 0; i < near; i++) {
    const [x, y, z] = spot((i + 0.5) * STEP + (random() - 0.5) * 0.14, 15 + random());
    plant(site.still, new Matrix4().makeScale(0.8, 0.8, 0.8).setPosition(x, y, z), false);
    site.solids.push({ x, z, r: 0.6 });
  }
  for (let i = 0; i < beyond; i++) {
    const [x, y, z] = spot((i / beyond) * TAU + random() * 0.1, 44 + random() * 14);
    const s = 1 + random() * 0.55;
    plant(site.still, new Matrix4().makeRotationY(random() * TAU).scale(new Vector3(s, s, s)).setPosition(x, y - 0.1, z), true);
  }
}
/** Low round things in between: bushes, or stones by the water. */
export function scatter(site: Site, count: number, kind: "bush" | "stone", [dark, bright]: [string, string]) {
  const { random, still: kit } = site;
  kit.base = new Matrix4();
  for (let i = 0; i < count; i++) {
    if (kind === "stone") {
      const [x, y, z] = spot(random() * TAU, 10.6 + random() * 0.9);
      const s = 0.16 + random() * 0.26;
      kit.ball({ color: dark, top: bright, at: [x, y + s * 0.2, z], size: [s * 1.3, s * 0.75, s] }, 9);
      continue;
    }
    const [x, y, z] = spot(random() * TAU, i % 3 ? 21.6 + random() * 0.7 : 14.2 + random() * 0.6);
    const s = 0.42 + random() * 0.3;
    for (let k = 0; k < 3; k++) kit.ball({ color: dark, top: bright, at: [x + (k - 1) * s * 0.8, y + s * 0.5, z + (random() - 0.5) * s], size: [s, s * 0.85, s], sway: 0.02 }, 10);
  }
}
/** The rainbow gate at the end of the trail. Going through it leads to the next land. */
export function gate(site: Site) {
  site.stop(STOPS - 0.62, PATH);
  const kit = site.still;
  ["#f4574a", "#ff9447", "#ffd84d", "#2fbf77", "#4cc6ff", "#9a86ff"].forEach((color, i) => {
    const r = 3.5 - i * 0.24;
    kit.ring(r, 0.15, { color, at: [0, 0.6, 0], turn: [0, Math.PI / 2, 0] }, Math.PI);
    for (const z of [-r, r]) kit.rod(0.15, 0.15, 0.8, { color, at: [0, 0.2, z] }, 8);
  });
  for (const z of [-2.9, 2.9]) for (let k = 0; k < 4; k++) kit.ball({ color: "#e4f4ff", top: "#ffffff", at: [(k % 2) * 0.5 - 0.25, 0.35 + (k > 1 ? 0.3 : 0), z + (k - 1.5) * 0.45], size: 0.5 }, 12);
  site.solids.push(...[-2.9, 2.9].map((z) => { const p = site.world([0, 0, z]); return { x: p.x, z: p.z, r: 0.9 }; }));
}

/** Grass in tufts along the walk, thickest where the camera passes. */
export function grass(paint: Material, count: number, [low, tip]: [string, string]) {
  const kit = new Kit();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    const [x, z, tall] = [Math.sin(a), Math.cos(a), 0.4 + (i % 2) * 0.16];
    // One curved blade: three triangles, lit like the ground it grows from.
    const blade = new BufferGeometry();
    const at = (out: number, up: number, wide: number) => [x * out + z * wide, up, z * out - x * wide];
    blade.setAttribute("position", new BufferAttribute(new Float32Array([...at(0.06, 0, -0.05), ...at(0.06, 0, 0.05), ...at(0.1, tall * 0.55, -0.034), ...at(0.1, tall * 0.55, 0.034), ...at(0.22, tall, 0)]), 3));
    blade.setAttribute("normal", new BufferAttribute(new Float32Array(Array.from({ length: 5 }, () => [x * 0.2, 0.97, z * 0.2]).flat()), 3));
    blade.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
    kit.add(blade, { color: low, top: tip, sway: 0.03 });
  }
  const mesh = kit.many(paint, count);
  const random = dice(21);
  const place = new Matrix4();
  const turn = new Quaternion();
  const up = new Vector3(0, 1, 0);
  for (let i = 0; i < count; i++) {
    let r = 27.6 + random() ** 1.4 * 11;
    if (i % 4 === 0) r = 14 + random() * 8;
    const s = 0.65 + random() * 0.75;
    place.compose(new Vector3(...spot(random() * TAU, r)), turn.setFromAxisAngle(up, random() * TAU), new Vector3(s, s, s));
    mesh.setMatrixAt(i, place);
  }
  mesh.receiveShadow = true;
  return mesh;
}

/** One flower: green stays green, the petals take the color of the instance. */
function flowerKit(kind: number) {
  const kit = new Kit();
  kit.rod(0.035, 0.028, 0.62, { color: "#2f9e4c", top: "#6fd05a", at: [0, 0.31, 0], sway: 0.02 }, 6);
  for (const x of [-1, 1]) kit.ball({ color: "#2f9e4c", top: "#7ed957", at: [x * 0.13, 0.2, 0], size: [0.15, 0.03, 0.06], turn: [0, 0, x * 0.6], sway: 0.01 }, 6);
  if (kind === 0) {
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.ball({ color: "#e9e9f2", top: "#ffffff", tint: true, at: [Math.sin(a) * 0.17, 0.66 + Math.cos(a) * 0.12, 0.03 + Math.cos(a) * -0.09], size: [0.1, 0.1, 0.045], turn: [-0.6, 0, 0], sway: 0.03 }, 6); }
    kit.ball({ color: "#ffb21f", top: "#ffd84d", at: [0, 0.67, 0.07], size: [0.1, 0.09, 0.07], sway: 0.03 }, 8);
  } else {
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; kit.ball({ color: "#d5d5e2", top: "#ffffff", tint: true, at: [Math.sin(a) * 0.08, 0.72, Math.cos(a) * 0.08], size: [0.085, 0.17, 0.06], turn: [Math.cos(a) * 0.2, a, -Math.sin(a) * 0.2], sway: 0.03 }, 6); }
  }
  return kit;
}

const PETALS = ["#ff6fa8", "#ffffff", "#ff5a4f", "#a78bff", "#ffd23f", "#ff9a4d", "#59b8ff"].map((c) => new Color(c));
/** Beds of flowers that are always there. */
export function flowerBeds(paint: Material, kind: number, count: number): InstancedMesh {
  const mesh = flowerKit(kind).many(paint, count);
  const random = dice(40 + kind);
  const place = new Matrix4();
  for (let i = 0; i < count; i++) {
    const bed = Math.floor(random() * 26);
    const a = (bed / 26) * TAU + kind * 0.1 + (random() - 0.5) * 0.1;
    const r = (bed % 2 ? 22.6 : PATH + 3.1) + (random() - 0.5) * 1.5;
    // The bed nearest the camera is planted smaller, so it never towers over the friends.
    const s = (bed % 2 ? 0.85 : 0.55) + random() * 0.4;
    place.makeRotationY(a + (random() - 0.5)).scale(new Vector3(s, s, s)).setPosition(...spot(a, r));
    mesh.setMatrixAt(i, place);
    mesh.setColorAt(i, PETALS[(bed + (random() < 0.2 ? 1 : 0)) % PETALS.length]);
  }
  return mesh;
}
/** Empty ground for the flowers a child grows. The engine plants them. */
export function garden(paint: Material, kind: number, count: number) {
  const mesh = flowerKit(kind).many(paint, count);
  mesh.count = 0;
  for (let i = 0; i < count; i++) { mesh.setMatrixAt(i, new Matrix4().makeScale(0, 0, 0)); mesh.setColorAt(i, PETALS[i % PETALS.length]); }
  return mesh;
}
export { PETALS };

export function rainbow() {
  const mesh = new Mesh(new PlaneGeometry(2, 1), new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { grown: { value: 0 }, thick: { value: 0.2 }, shown: { value: 1 } },
    vertexShader: "varying vec2 at; void main() { at = vec2(position.x, position.y + 0.5); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 at; uniform float grown; uniform float thick; uniform float shown;
      void main() {
        float r = length(at); float band = (0.985 - r) / thick;
        if (band < 0.0 || band > 1.0) discard;
        float along = 1.0 - atan(at.y, at.x) / 3.14159;
        if (along > grown) discard;
        vec3 c = band < 0.2 ? vec3(1.0, 0.42, 0.42) : band < 0.4 ? vec3(1.0, 0.69, 0.3) : band < 0.6 ? vec3(1.0, 0.9, 0.38) : band < 0.8 ? vec3(0.42, 0.89, 0.55) : vec3(0.44, 0.66, 1.0);
        float soft = smoothstep(0.0, 0.05, band) * smoothstep(1.0, 0.95, band);
        gl_FragColor = vec4(c, 0.86 * soft * shown * smoothstep(0.0, 0.12, at.y));
      }`,
  }));
  mesh.visible = false;
  return mesh;
}
