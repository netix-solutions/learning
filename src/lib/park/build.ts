import {
  BackSide, BufferAttribute, BufferGeometry, CircleGeometry, Color, ConeGeometry, ExtrudeGeometry, InstancedMesh, Matrix4, Mesh,
  Quaternion, ShaderMaterial, Shape, SphereGeometry, Vector3, type Material,
} from "three";
import { clock, dice, Kit, type LeafKind, TAU, type Triple } from "./kit";
import { PATH, spot, STOPS, trail, type Look } from "./land";
import { STEP, type Site } from "./site";
import { pictures, RIPPLES } from "./surface";

const CREAM = "#fff6e3";

const spin = new Quaternion();
const lean = new Quaternion();
const FRONT = new Vector3(0, 0, 1);
/** A picture card facing `out`, turned any which way around it. */
const facingOut = (out: Vector3, roll: number) => spin.setFromUnitVectors(FRONT, out).multiply(lean.setFromAxisAngle(FRONT, roll)).clone();

/** A leafy crown: twigs all around, darker and dimmer inside and underneath. */
export function puffs(kit: Kit, random: () => number, at: Triple, wide: number, tall: number, dark: string, bright: string, sway = 0.05, count = 6, kind: LeafKind = "twig") {
  const [low, high] = [new Color(dark).multiplyScalar(0.5), new Color(bright).lerp(new Color(dark), 0.35)];
  const cards = count * 5;
  const middle = new Vector3(...at);
  for (let i = 0; i < cards; i++) {
    // Evenly spread over a ball, a little out of line.
    const up = 1 - (2 * (i + 0.5)) / cards;
    const a = i * 2.39996 + random() * 0.6;
    const flat = Math.sqrt(1 - up * up);
    const way = new Vector3(Math.sin(a) * flat, up, Math.cos(a) * flat);
    const depth = 0.6 + random() * 0.34;
    const place = new Vector3(way.x * wide * depth, way.y * tall * depth, way.z * wide * depth).add(middle);
    const size = Math.min(wide, tall) * (0.95 + random() * 0.4);
    const light = way.clone().setY(way.y + 0.35).normalize();
    const lit = Math.min(1, Math.max(0, 0.25 + way.y * 0.42 + (depth - 0.6) * 0.9 + random() * 0.16));
    const tone = low.clone().lerp(high, lit);
    // Half face outward, half show their edge, so the outline stays ragged from everywhere.
    const out = i % 2 ? way : new Vector3(way.z, way.y * 0.4, -way.x).normalize();
    kit.leaf(kind, place, facingOut(out, random() * TAU), size, size, light, tone, tone, sway);
  }
}

export const LEAVES: [string, string][] = [["#3f7a34", "#86b04a"], ["#4c8436", "#9dbb52"], ["#2f6b45", "#6f9f58"]];
/** A fir: rings of drooping boughs around a straight trunk. */
export function fir(kit: Kit, random: () => number, dark = "#2c5638", bright = "#6f9f5c") {
  kit.rod(0.2, 0.05, 5.6, { color: "#5b4433", at: [0, 2.8, 0], of: "bark" }, 7);
  const [low, high] = [new Color(dark), new Color(bright)];
  for (let ring = 0; ring < 6; ring++) {
    const up = 1.05 + ring * 0.8;
    const long = 2.35 - ring * 0.32;
    const around = 9 - ring;
    for (let i = 0; i < around; i++) {
      const a = ((i + random() * 0.4) / around) * TAU + ring * 0.7;
      const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), a).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 1.9 - ring * 0.13 + random() * 0.12));
      const light = new Vector3(Math.sin(a) * 0.8, 0.75, Math.cos(a) * 0.8).normalize();
      const tone = low.clone().lerp(high, 0.35 + ring * 0.1 + random() * 0.2);
      kit.leaf("fir", new Vector3(0, up + 0.55, 0), turn, long * 1.5, long * 1.3, light, low, tone, 0.006 * (ring + 1), false, false);
    }
  }
  const tip = high.clone();
  for (const a of [0, Math.PI / 2]) kit.leaf("fir", new Vector3(0, 5, 0), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), a), 0.7, 1.3, new Vector3(0, 1, 0), low, tip, 0.02, false, false);
}
export function tree(kit: Kit, random: () => number, place: Matrix4) {
  kit.base = place;
  const kind = random();
  if (kind < 0.3) return fir(kit, random);
  const blossom = kind > 0.9;
  const [dark, bright] = blossom ? ["#b0607e", "#eeb6c8"] : LEAVES[Math.floor(random() * 3)];
  const tall = 2 + random() * 0.9;
  kit.rod(0.3, 0.16, tall + 1, { color: "#6b5340", at: [0, (tall + 1) / 2, 0], of: "bark" }, 9).rod(0.46, 0.27, 0.4, { color: "#6b5340", at: [0, 0.16, 0], of: "bark" }, 9);
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + random(); kit.bar([0, tall * 0.72, 0], [Math.sin(a) * 1.05, tall + 1 + random() * 0.6, Math.cos(a) * 1.05], 0.07, { color: "#6b5340", of: "bark" }); }
  // One big crown and two or three smaller ones beside it.
  puffs(kit, random, [0, tall + 1.5, 0], 1.65, 1.45, dark, bright, 0.04, 5);
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + random(); puffs(kit, random, [Math.sin(a) * 0.95, tall + 0.9 + random() * 1, Math.cos(a) * 0.95], 1.05, 0.9, dark, bright, 0.05, 2); }
}
/** Woods on the hills, too far away to be more than leaves. */
export function woods(leafy: Material, look: Look, count: number) {
  const kit = new Kit();
  const random = dice(77);
  const [low, high, haze] = [...(look.woods ?? [new Color(look.blades![0]).multiplyScalar(0.45), new Color(look.blades![1]).multiplyScalar(0.75)]).map((c) => new Color(c)), new Color(look.fog)];
  for (let i = 0; i < count; i++) {
    const a = random() * TAU;
    const far = 72 + random() ** 0.8 * 42;
    const place = new Vector3(...spot(a, far));
    const s = 4.2 + random() * 3.2;
    for (let k = 0; k < 3; k++) {
      const tone = low.clone().lerp(high, 0.15 + random() * 0.6).lerp(haze, 0.04 + (far - 72) * 0.003);
      const at = place.clone().add(new Vector3((random() - 0.5) * s, s * (0.3 + random() * 0.28), (random() - 0.5) * s));
      kit.leaf(k ? "hedge" : "twig", at, new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), a + (random() - 0.5) * 0.9), s, s, new Vector3(-Math.sin(a) * 0.5, 0.9, -Math.cos(a) * 0.5).normalize(), tone.clone().multiplyScalar(0.55), tone);
    }
  }
  return kit.takeLeaves()!.mesh(leafy);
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
const SKY = (look: Look) => {
  const [low, middle, high] = look.sky.map(glsl);
  const [dim, bright] = (look.cloud ?? ["#ffffff", "#ffffff"]).map(glsl);
  return `
    uniform float time; uniform sampler2D parkClouds;
    vec3 parkSky(vec3 way) {
      float up = way.y;
      vec3 c = mix(${low}, ${middle}, smoothstep(-0.02, 0.2, up)); c = mix(c, ${high}, smoothstep(0.12, 0.75, up));
      ${look.cloud ? `float turn = atan(way.x, way.z);
      vec2 at = vec2(turn / 6.28318 + time * 0.0009, 0.0);
      // Up to 40 degrees above the horizon. Nothing in the picture ever wraps upward.
      float tall = clamp(asin(clamp(up, -1.0, 1.0)) / 0.72, 0.0, 1.0);
      float light = textureLod(parkClouds, at + vec2(0.0, 0.502 + tall * 0.497), 0.0).r;
      float solid = textureLod(parkClouds, at + vec2(0.0, 0.001 + tall * 0.497), 0.0).r * smoothstep(1.0, 0.86, tall) * smoothstep(0.0, 0.05, up);
      c = mix(c, mix(${dim}, ${bright}, smoothstep(0.42, 1.0, light)), solid);` : ""}
      return c;
    }`;
};
export function sky(look: Look, night: boolean) {
  // A dark sky has stars in it.
  const stars = night ? "vec3 p = floor(way * 90.0); float s = fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); float d = length(fract(way * 90.0) - 0.5); c += step(0.988, s) * smoothstep(0.42, 0.05, d) * smoothstep(0.02, 0.2, way.y) * (0.65 + 0.35 * sin(time * 2.0 + s * 900.0));" : "";
  const dome = new Mesh(new SphereGeometry(160, 24, 16), new ShaderMaterial({
    side: BackSide, depthWrite: false, uniforms: { time: clock, parkClouds: pictures.clouds },
    vertexShader: "varying vec3 way; void main() { way = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 way; ${SKY(look)} void main() { vec3 way = normalize(way); vec3 c = parkSky(way); ${stars} gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
  }));
  // Drawn after everything else, so only the sky that shows is worked out.
  dome.renderOrder = 2;
  dome.frustumCulled = false;
  return dome;
}

/** The pond in the middle: water, lemonade, ice or moon goo, depending on its colors. */
export function pond(look: Look, sunward: number) {
  const [deep, shallow, foam] = look.water.map(glsl);
  const water = new Mesh(new CircleGeometry(11.4, 48), new ShaderMaterial({
    uniforms: { time: clock, parkClouds: pictures.clouds, parkSkins: pictures.skins },
    vertexShader: "varying vec2 at; varying vec3 eye; void main() { at = position.xy; eye = cameraPosition - (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 at; varying vec3 eye; uniform mediump sampler2DArray parkSkins; ${SKY(look)}
      void main() {
        float r = length(at);
        // Two sheets of ripples sliding over each other.
        vec4 one = texture(parkSkins, vec3(at * 0.13 + vec2(time * 0.011, time * 0.007), ${RIPPLES}.0));
        vec4 two = texture(parkSkins, vec3(at.yx * 0.31 - vec2(time * 0.017, -time * 0.012), ${RIPPLES}.0));
        vec2 tilt = (one.gb + two.gb - 1.0) * 2.4;
        vec3 look = normalize(eye);
        // Far ripples blur together.
        tilt *= mix(0.35, 1.0, clamp(look.y * 2.5, 0.0, 1.0));
        vec3 normal = normalize(vec3(-tilt.x, 1.0, tilt.y));
        float edge = 0.03 + 0.97 * pow(1.0 - max(0.0, dot(normal, look)), 5.0);
        vec3 bounce = reflect(-look, normal); bounce.y = abs(bounce.y);
        // Hills and trees stand in the water just above the far shore.
        vec3 above = mix(${glsl(look.far)} * 0.35, parkSky(bounce), smoothstep(0.07, 0.17, bounce.y));
        vec3 color = mix(${deep}, ${shallow}, smoothstep(5.5, 11.2, r + (one.r - 0.5) * 2.2)) * (0.82 + 0.36 * two.r);
        color = mix(color, above, clamp(edge * 1.25 + 0.06, 0.0, 0.92));
        color += vec3(1.0, 0.93, 0.78) * pow(max(0.0, dot(bounce, normalize(vec3(${[Math.sin(sunward) * 33, 40, Math.cos(sunward) * 33].map((n) => n.toFixed(2)).join(", ")})))), 260.0) * 3.0;
        color = mix(color, ${foam}, smoothstep(0.42, 0.0, abs(r - 10.75 - 0.3 * (one.r - 0.5) - 0.07 * sin(time * 0.9))) * 0.32 * two.r);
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
    const a = (i / beyond) * TAU + random() * 0.1;
    const r = 42 + random() * 25;
    const [x, y, z] = spot(a, r);
    const s = 1 + random() * 0.55;
    if (site.onRails(a, r, s * 2)) continue;
    // The big places and the treasures keep their room, and the view of them stays open.
    if (site.clearings.some((c) => Math.hypot(c.x - x, c.z - z) < c.r)) continue;
    if (Math.hypot(x, z) < 60) site.solids.push({ x, z, r: 0.6 });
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
      kit.ball({ color: dark, top: bright, at: [x, y + s * 0.2, z], size: [s * 1.3, s * 0.75, s], of: "stone" }, 7);
      continue;
    }
    let r = i % 3 ? 21.6 + random() * 0.7 : 14.2 + random() * 0.6;
    const a = random() * TAU;
    const s = 0.42 + random() * 0.3;
    // Bushes stand back from the trains.
    while (site.onRails(a, r, s * 1.6)) r += i % 3 ? -0.2 : 0.2;
    const [x, y, z] = spot(a, r);
    if (site.taken(x, z, s * 1.6)) continue;
    for (let k = 0; k < 2; k++) puffs(kit, random, [x + (k - 0.5) * s * 1.1, y + s * 0.5, z + (random() - 0.5) * s], s * 1.05, s * 0.85, dark, bright, 0.012, 3);
  }
}
/** Bushes and rocks in the wide land outside the path, in small groups. */
export function outskirts(site: Site, green: [string, string] | null, [dark, bright]: [string, string]) {
  const { random, still: kit } = site;
  kit.base = new Matrix4();
  for (let i = 0; i < 34; i++) {
    const a = random() * TAU;
    const r = 34 + random() * 30;
    const [x, y, z] = spot(a, r);
    if ([-1.4, 0, 1.4].some((off) => trail(a + off / r, r) > 0) || site.onRails(a, r, 1.4) || site.clearings.some((c) => Math.hypot(c.x - x, c.z - z) < c.r * 0.86) || site.solids.some((s) => Math.hypot(s.x - x, s.z - z) < s.r + 1.4)) continue;
    const s = 0.6 + random() * 0.6;
    if (green && i % 3) for (let k = 0; k < 2; k++) puffs(kit, random, [x + (k - 0.5) * s * 1.3, y + s * 0.45, z + (random() - 0.5) * s], s * 1.1, s * 0.85, green[0], green[1], 0.012, 3);
    else for (let k = 0; k < 3; k++) { const t = s * (1 - k * 0.28); kit.ball({ color: dark, top: bright, at: [x + Math.sin(k * 2.2 + i) * s * k * 0.6, y + t * 0.2, z + Math.cos(k * 2.2 + i) * s * k * 0.6], size: [t * 1.1, t * 0.8, t * 0.9], turn: [0, i, 0], of: "stone" }, 9); }
    if (r < 60) site.solids.push({ x, z, r: s });
  }
  // A signpost where each side trail leaves the walk.
  for (let i = 0; i < 4; i++) {
    const a = (1.5 + i * 3) * STEP + 0.075;
    const [x, y, z] = spot(a, 28.6);
    kit.rod(0.08, 0.07, 1.7, { color: "#7a5a3a", at: [x, y + 0.8, z], of: "bark" }, 8);
    kit.base = new Matrix4().makeRotationY(a - Math.PI / 2).setPosition(x, y + 1.4, z);
    kit.box(0.95, 0.3, 0.09, { color: "#b08a5a", of: "wood", at: [0.2, 0, 0.06] }, 0.03).box(0.25, 0.25, 0.09, { color: "#b08a5a", of: "wood", at: [0.68, 0, 0.06], turn: [0, 0, Math.PI / 4] }, 0.03);
    kit.base = new Matrix4();
  }
}
/** The gate at the end of the trail: a garden arch with a golden star on top. Going through it leads to the next land. */
export function gate(site: Site, color: string) {
  site.stop(STOPS - 0.62, PATH);
  const kit = site.still;
  const [wood, white] = [{ color: "#8a5f3a", of: "wood" }, { color, top: "#ffffff", of: "enamel" }] as const;
  const [wide, tall] = [2.75, 2.3];
  for (const z of [-wide, wide]) {
    for (const x of [-0.42, 0.42]) kit.box(0.2, tall + 0.3, 0.2, { ...wood, at: [x, (tall - 0.3) / 2, z] }, 0.03);
    kit.box(1.3, 0.34, 0.62, { color: "#a9a69c", of: "stone", at: [0, 0.1, z] }, 0.06);
    for (let i = 0; i < 4; i++) kit.box(0.9, 0.09, 0.09, { ...wood, at: [0, 0.62 + i * 0.5, z] }, 0.02);
  }
  for (const x of [-0.42, 0.42]) kit.ring(wide, 0.11, { ...wood, at: [x, tall, 0], turn: [0, Math.PI / 2, 0] }, Math.PI, 30, 6);
  for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; kit.box(1.16, 0.08, 0.16, { ...white, at: [0, tall + Math.sin(a) * (wide + 0.1), Math.cos(a) * (wide + 0.1)], turn: [-a, 0, 0] }, 0.02); }
  // Pennants all along the arch, and lanterns to light the way.
  for (const x of [-0.5, 0.5]) for (let i = 1; i < 12; i++) { const a = (i / 12) * Math.PI; kit.add(new ConeGeometry(0.17, 0.42, 3), { color: i % 2 ? color : "#fff6e3", at: [x, tall + Math.sin(a) * (wide - 0.12) - 0.2, Math.cos(a) * (wide - 0.12)], turn: [Math.PI, 0, 0], size: [0.25, 1, 1], sway: 0.03 }); }
  for (const z of [-wide, wide]) for (const x of [-0.6, 0.6]) kit.ball({ color: "#fff0a8", top: "#fffdf2", at: [x, tall - 0.1, z], size: 0.16 }, 10);
  const star = new Shape();
  for (let i = 0; i < 10; i++) { const [r, a] = [i % 2 ? 0.34 : 0.76, (i / 10) * TAU]; star[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r); }
  star.closePath();
  // On its own, so that the front page can keep it from behind the words.
  const top = new Kit();
  top.add(new ExtrudeGeometry(star, { depth: 0.16, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.07, bevelSegments: 2 }).translate(0, 0, -0.08).rotateY(Math.PI / 2), { color: "#ffc426", top: "#ffe07a", of: "enamel", at: [0, tall + wide + 0.85, 0] });
  site.piece(top).name = "gate star";
  site.solids.push(...[-wide, wide].map((z) => { const p = site.world([0, 0, z]); return { x: p.x, z: p.z, r: 0.7 }; }));
}

/** Grass in tufts along the walk, thickest where the camera passes. */
export function grass(leafy: Material, count: number, [low, tip]: [string, string], site: Site) {
  const kit = new Kit();
  const [dark, bright] = [new Color(low), new Color(tip)];
  for (const a of [0.2, 1.75]) kit.leaf("tuft", new Vector3(0, -0.04, 0), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), a), 0.95, 0.56, new Vector3(0, 1, 0), dark, bright, 0.035, true, false);
  const mesh = kit.takeLeaves()!.many(leafy, count);
  const random = dice(21);
  const place = new Matrix4();
  const turn = new Quaternion();
  const up = new Vector3(0, 1, 0);
  const tone = new Color();
  for (let i = 0; i < count; i++) {
    let r = 27.4 + random() ** 1.5 * 12;
    if (i % 4 === 0) r = 14 + random() * 8.6; else if (i % 4 === 1) r = 38 + random() * 20;
    const s = 0.55 + random() * 0.7;
    let a = random() * TAU;
    while (r > PATH && trail(a, r) > 0.1) a += 0.1;
    while (r < PATH && site.onRails(a, r, 0.1)) r -= 0.4;
    const at = spot(a, r);
    place.compose(new Vector3(...at), turn.setFromAxisAngle(up, random() * TAU), new Vector3(s, s * (0.75 + random() * 0.5), s));
    mesh.setMatrixAt(i, place);
    // Dry and lush patches, as in the ground below.
    const dry = 0.5 + 0.5 * Math.sin(at[0] * 0.21) * Math.sin(at[2] * 0.19 + 1);
    mesh.setColorAt(i, tone.setRGB(0.86 + dry * 0.26 + random() * 0.12, 0.88 + random() * 0.16, 0.8 + random() * 0.2));
  }
  mesh.receiveShadow = true;
  return mesh;
}

/** One flower: green stays green, the petals take the color of the instance. */
function flowerKit(kind: number) {
  const kit = new Kit();
  kit.rod(0.02, 0.014, 0.62, { color: "#4d7a35", at: [0, 0.31, 0], sway: 0.02 }, 4);
  /** One petal or leaf: a sheet folded along its middle. */
  const sheet = (long: number, wide: number, fold: number, part: Parameters<Kit["add"]>[1]) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array([0, 0, 0, -wide, fold, long * 0.55, 0, 0, long * 0.6, wide, fold, long * 0.55, 0, fold * 0.6, long]), 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 3]);
    geometry.computeVertexNormals();
    kit.add(geometry, part);
  };
  for (const [a, y] of [[0.4, 0.05], [2.6, 0.12], [4.4, 0.02]]) sheet(0.34, 0.04, 0.05, { color: "#4a7a33", top: "#6f9a48", at: [0, y, 0], turn: [-0.75, a, 0], sway: 0.008 });
  if (kind === 0) {
    for (let i = 0; i < 11; i++) sheet(0.2, 0.042, 0.018, { color: "#d8d8dc", top: "#ffffff", tint: true, at: [0, 0.62, 0], turn: [-0.28 - (i % 2) * 0.14, (i / 11) * TAU, 0], sway: 0.03 });
    kit.ball({ color: "#b9791c", top: "#e8b23a", at: [0, 0.635, 0], size: [0.062, 0.035, 0.062], sway: 0.03 }, 8);
  } else {
    for (let i = 0; i < 6; i++) sheet(0.27, 0.088, -0.035, { color: "#c4c4cc", top: "#ffffff", tint: true, at: [0, 0.6, 0], turn: [-1.12 - (i % 2) * 0.1, (i / 6) * TAU, 0], sway: 0.03 });
  }
  return kit;
}

const PETALS = ["#e0628f", "#f6f3ea", "#d2412f", "#8f74cf", "#efbd2c", "#e8823a", "#5b8fd6"].map((c) => new Color(c));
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
