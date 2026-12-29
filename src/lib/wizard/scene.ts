import {
  AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry, InstancedMesh, Matrix4, Mesh, MeshLambertMaterial, PlaneGeometry, Points, Quaternion,
  ShaderMaterial, SphereGeometry, Vector2, Vector3,
} from "three";
import { fir, puffs, tree } from "../park/build";
import { BUMP, clock, matte, TAU } from "../park/kit";
import { Kit } from "./kit";
import { smooth } from "../park/site";
import { DIRT, GRASS, pictures, RIPPLES } from "../park/surface";
import { onWall, shore, terrain, trodden, WATER, type Stage } from "./ground";
import { petals, type Yard } from "./parts";

/** 0 in the evening light, 1 at night. */
export const night = { value: 0 };
/** Where the evening sun stands: behind a child who looks at the castle, to the left. */
export const SUNWARD = new Vector3(-0.56, 0.62, 0.55).normalize();
const glsl = (color: string) => { const c = new Color(color); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
export const EVENING = { low: "#ffd9b8", middle: "#c9a4ee", high: "#5a6fdc", fog: "#dcbfe0" };
export const NIGHT = { low: "#5a57a8", middle: "#2b2f7c", high: "#12143f", fog: "#3a3c80" };
const SKY = `
  uniform float time; uniform float night; uniform sampler2D parkClouds;
  vec3 parkSky(vec3 way) {
    float up = way.y;
    vec3 day = mix(${glsl(EVENING.low)}, ${glsl(EVENING.middle)}, smoothstep(0.0, 0.26, up)); day = mix(day, ${glsl(EVENING.high)}, smoothstep(0.18, 0.8, up));
    vec3 dark = mix(${glsl(NIGHT.low)}, ${glsl(NIGHT.middle)}, smoothstep(0.0, 0.3, up)); dark = mix(dark, ${glsl(NIGHT.high)}, smoothstep(0.2, 0.8, up));
    vec3 c = mix(day, dark, night);
    vec2 at = vec2(atan(way.x, way.z) / 6.28318 + time * 0.0009, 0.0);
    float tall = clamp(asin(clamp(up, -1.0, 1.0)) / 0.72, 0.0, 1.0);
    float light = textureLod(parkClouds, at + vec2(0.0, 0.502 + tall * 0.497), 0.0).r;
    float solid = textureLod(parkClouds, at + vec2(0.0, 0.001 + tall * 0.497), 0.0).r * smoothstep(1.0, 0.86, tall) * smoothstep(0.0, 0.05, up);
    vec3 cloud = mix(mix(${glsl("#d59ac6")}, ${glsl("#fff0de")}, smoothstep(0.42, 1.0, light)), mix(${glsl("#34387f")}, ${glsl("#7d83cc")}, smoothstep(0.42, 1.0, light)), night);
    return mix(c, cloud, solid * 0.85);
  }`;
const uniforms = () => ({ time: clock, night, parkClouds: pictures.clouds, parkSkins: pictures.skins });

export function sky() {
  const dome = new Mesh(new SphereGeometry(400, 32, 20), new ShaderMaterial({
    side: BackSide, depthWrite: false, uniforms: uniforms(),
    vertexShader: "varying vec3 way; void main() { way = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 way; ${SKY}
      void main() {
        vec3 way = normalize(way); vec3 c = parkSky(way);
        vec3 p = floor(way * 90.0); float s = fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); float d = length(fract(way * 90.0) - 0.5);
        c += step(0.986, s) * smoothstep(0.42, 0.05, d) * smoothstep(0.04, 0.3, way.y) * (0.65 + 0.35 * sin(time * 2.0 + s * 900.0)) * (0.12 + night);
        // A big moon over the castle.
        vec3 moon = normalize(vec3(0.42, 0.42, -0.8)); float off = distance(way, moon);
        float face = smoothstep(0.105, 0.1, off) * (0.3 + 0.7 * night);
        c = mix(c, vec3(1.0, 0.96, 0.84) * (0.9 + 0.1 * sin(way.x * 60.0) * sin(way.y * 47.0)), face);
        c += vec3(0.5, 0.5, 0.7) * smoothstep(0.34, 0.1, off) * 0.35 * night;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  dome.renderOrder = 2;
  dome.frustumCulled = false;
  return dome;
}

const CELL = 1.5;
const SIDE = 156;
/** How dark the ground is beside whatever stands on it, on a grid of cells. Added to by everything that is built. */
function shades(stage: Stage) {
  const size = 8;
  const near = new Map<string, ((x: number, z: number) => number)[]>();
  const REACH = 1.9;
  const file = (x1: number, z1: number, x2: number, z2: number, far: (x: number, z: number) => number) => {
    for (let i = Math.floor((x1 - REACH) / size); i <= Math.floor((x2 + REACH) / size); i++) for (let j = Math.floor((z1 - REACH) / size); j <= Math.floor((z2 + REACH) / size); j++) {
      const key = `${i},${j}`;
      near.set(key, [...(near.get(key) ?? []), far]);
    }
  };
  for (const { x, z, r, top, low } of stage.solids) if (r >= 0.42 && low === undefined && top - terrain(x, z) > 0.5) file(x - r, z - r, x + r, z + r, (px, pz) => Math.hypot(px - x, pz - z) - r);
  for (const wall of stage.walls) file(Math.min(wall.x1, wall.x2) - wall.half, Math.min(wall.z1, wall.z2) - wall.half, Math.max(wall.x1, wall.x2) + wall.half, Math.max(wall.z1, wall.z2) + wall.half, (px, pz) => { const [x, z] = onWall(wall, px, pz); return Math.hypot(px - x, pz - z) - wall.half; });
  return (x: number, z: number) => (near.get(`${Math.floor(x / size)},${Math.floor(z / size)}`) ?? []).reduce((all, far) => { const d = far(x, z); return d >= REACH ? all : Math.max(all, d <= 0 ? 1 : (1 - d / REACH) ** 1.5); }, 0);
}

/** The ground. Where it is flat and plain a few big pieces are enough; small ones follow paths, shores and slopes. */
export function lawn(yard: Yard) {
  const across = Math.round((SIDE * 2) / CELL) + 1;
  const count = across * across;
  const high = new Float32Array(count);
  const path = new Float32Array(count);
  const dark = new Float32Array(count);
  const warm = new Float32Array(count);
  const moist = new Float32Array(count);
  const shade = shades(yard.stage);
  for (let j = 0, n = 0; j < across; j++) for (let i = 0; i < across; i++, n++) {
    const [x, z] = [i * CELL - SIDE, j * CELL - SIDE];
    const r = Math.hypot(x, z);
    high[n] = terrain(x, z);
    moist[n] = 1 - smooth(0.4, 2.2, shore(x, z));
    if (r < 100) {
      path[n] = trodden(x, z);
      dark[n] = shade(x, z);
      for (const pool of yard.pools) { const d = Math.hypot(pool.x - x, pool.z - z) / pool.r; if (d < 1) warm[n] = Math.max(warm[n], (1 - d) ** 1.6); }
    }
  }
  const node = (i: number, j: number) => j * across + i;
  /** Whether a square of this many cells would look different when it is split. */
  const rough = (i: number, j: number, size: number) => {
    const far = Math.hypot((i + size / 2) * CELL - SIDE, (j + size / 2) * CELL - SIDE) > 104;
    const corners = [node(i, j), node(i + size, j), node(i, j + size), node(i + size, j + size)];
    for (let b = 0; b <= size; b++) for (let a = 0; a <= size; a++) {
      const [u, v] = [a / size, b / size];
      const n = node(i + a, j + b);
      const off = (list: Float32Array) => Math.abs(list[n] - ((list[corners[0]] * (1 - u) + list[corners[1]] * u) * (1 - v) + (list[corners[2]] * (1 - u) + list[corners[3]] * u) * v));
      if (off(high) > (far ? 0.7 : 0.07) || (!far && (off(path) > 0.09 || off(dark) > 0.16 || off(warm) > 0.16 || off(moist) > 0.2))) return true;
    }
    return false;
  };
  const leaves: [number, number, number][] = [];
  const used = new Set<number>();
  const split = (i: number, j: number, size: number) => {
    if (size > 1 && rough(i, j, size)) { const h = size / 2; for (const [a, b] of [[0, 0], [h, 0], [0, h], [h, h]]) split(i + a, j + b, h); return; }
    leaves.push([i, j, size]);
    for (const [a, b] of [[0, 0], [size, 0], [0, size], [size, size]]) used.add(node(i + a, j + b));
  };
  for (let j = 0; j < across - 1; j += 8) for (let i = 0; i < across - 1; i += 8) split(i, j, 8);

  const place: number[] = [];
  const colors: number[] = [];
  const ways: number[] = [];
  const index: number[] = [];
  const at = new Map<number, number>();
  const [low, light, dry, pale, wet, wood] = ["#4b9448", "#83bd55", "#b9b65c", "#5f8a6a", "#c9b184", "#3f7a55"].map((c) => new Color(c));
  const color = new Color();
  const vertex = (n: number) => {
    let k = at.get(n);
    if (k !== undefined) return k;
    k = place.length / 3;
    at.set(n, k);
    const [x, z] = [(n % across) * CELL - SIDE, Math.floor(n / across) * CELL - SIDE];
    place.push(x, high[n], z);
    color.copy(low).lerp(light, 0.5 + 0.5 * Math.sin(x * 0.11) * Math.sin(z * 0.1 + 1)).lerp(dry, 0.3 * smooth(0.5, 1, Math.sin(x * 0.06 + 2) * Math.cos(z * 0.07)));
    // Darker moss under the forest trees.
    color.lerp(wood, 0.75 * (1 - smooth(16, 32, Math.hypot(x - 66, z + 28)))).lerp(pale, smooth(104, 146, Math.hypot(x, z)) * 0.8).lerp(wet, moist[n]);
    colors.push(color.r, color.g, color.b);
    ways.push(path[n], dark[n], warm[n]);
    return k;
  };
  for (const [i, j, size] of leaves) {
    // Corners of smaller neighbors on the edges of this piece belong to it too, so no gap can open.
    const edge: number[] = [];
    for (let k = 0; k < size; k++) edge.push(node(i, j + k));
    for (let k = 0; k < size; k++) edge.push(node(i + k, j + size));
    for (let k = 0; k < size; k++) edge.push(node(i + size, j + size - k));
    for (let k = 0; k < size; k++) edge.push(node(i + size - k, j));
    const rim = edge.filter((n) => used.has(n)).map(vertex);
    if (rim.length === 4) { index.push(rim[0], rim[1], rim[2], rim[0], rim[2], rim[3]); continue; }
    const middle = vertex(node(i + size / 2, j + size / 2));
    rim.forEach((n, k) => index.push(middle, n, rim[(k + 1) % rim.length]));
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(place), 3));
  geometry.setAttribute("color", new BufferAttribute(new Float32Array(colors), 3));
  geometry.setAttribute("trodden", new BufferAttribute(new Float32Array(ways), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const material = new MeshLambertMaterial({ vertexColors: true });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { parkSkins: pictures.skins, parkNight: night });
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 trodden;\nvarying vec3 parkTrodden;\nvarying vec2 parkGround;").replace("#include <begin_vertex>", "#include <begin_vertex>\nparkGround = position.xz; parkTrodden = trodden;");
    shader.fragmentShader = matte(shader.fragmentShader)
      .replace("#include <common>", `#include <common>\nvarying vec2 parkGround;\nvarying vec3 parkTrodden;\nuniform float parkNight;\nuniform mediump sampler2DArray parkSkins;\n${BUMP}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec4 parkBroad = texture(parkSkins, vec3(parkGround * 0.041, ${GRASS}.0));
        vec4 parkFine = texture(parkSkins, vec3(parkGround * 0.37, ${GRASS}.0));
        vec4 parkDust = texture(parkSkins, vec3(parkGround * 0.33, ${DIRT}.0));
        vec4 parkCobble = texture(parkSkins, vec3(parkGround * 0.44, 4.0));
        float parkWay = smoothstep(0.34, 0.62, parkTrodden.x + (parkFine.r - 0.5) * 0.5);
        vec3 parkGreen = diffuseColor.rgb * (0.44 + parkFine.r * 0.72 + (parkBroad.r - 0.5) * 0.8);
        // Round stones, trodden smooth, with sand between them.
        vec3 parkRoad = mix(${glsl("#c9a77c")} * (0.35 + parkDust.r * 1.2), ${glsl("#dcc7a6")} * (0.45 + parkCobble.r * 1.05), smoothstep(0.5, 0.85, parkTrodden.x));
        // Soft shade where walls and trees meet the ground, and warm light under the lamps.
        diffuseColor.rgb = mix(parkGreen, parkRoad, parkWay) * (1.0 - 0.42 * parkTrodden.y);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.62, 0.26) * parkTrodden.z * parkTrodden.z * (0.35 + 1.5 * parkNight);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        normal = parkBump(normal, -vViewPosition, parkGround, (mix(parkFine.gb, parkCobble.gb, parkWay) * 2.0 - 1.0) * 1.1 / (1.0 + vViewPosition.z * 0.06));`);
  };
  const mesh = new Mesh(geometry, material);
  mesh.receiveShadow = true;
  mesh.renderOrder = 1.2;
  return mesh;
}

/** The lake and the stream. */
export function water() {
  const cell = 2;
  const place: number[] = [];
  const deep: number[] = [];
  const index: number[] = [];
  const [x1, x2, z1, z2] = [-80, 110, -32, 28];
  const across = (x2 - x1) / cell + 1;
  for (let z = z1; z <= z2; z += cell) for (let x = x1; x <= x2; x += cell) { place.push(x, WATER, z); deep.push(-shore(x, z)); }
  for (let j = 1; j < place.length / 3 / across; j++) for (let i = 1; i < across; i++) {
    const a = j * across + i;
    const b = a - across;
    if (Math.max(deep[a], deep[b], deep[a - 1], deep[b - 1]) > -3) index.push(b - 1, a - 1, b, b, a - 1, a);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(place), 3));
  geometry.setAttribute("deep", new BufferAttribute(new Float32Array(deep), 1));
  geometry.setIndex(index);
  const sun = SUNWARD.toArray().map((n) => n.toFixed(3)).join(", ");
  return new Mesh(geometry, new ShaderMaterial({
    uniforms: uniforms(),
    vertexShader: "attribute float deep; varying float low; varying vec2 at; varying vec3 eye; void main() { at = position.xz; low = deep; eye = cameraPosition - position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 at; varying float low; varying vec3 eye; uniform mediump sampler2DArray parkSkins; ${SKY}
      void main() {
        vec4 one = texture(parkSkins, vec3(at * 0.13 + vec2(time * 0.011, time * 0.007), ${RIPPLES}.0));
        vec4 two = texture(parkSkins, vec3(at.yx * 0.31 - vec2(time * 0.017, -time * 0.012), ${RIPPLES}.0));
        vec3 look = normalize(eye);
        vec2 tilt = (one.gb + two.gb - 1.0) * 2.4 * mix(0.35, 1.0, clamp(look.y * 2.5, 0.0, 1.0));
        vec3 normal = normalize(vec3(-tilt.x, 1.0, tilt.y));
        float edge = 0.03 + 0.97 * pow(1.0 - max(0.0, dot(normal, look)), 5.0);
        vec3 bounce = reflect(-look, normal); bounce.y = abs(bounce.y);
        vec3 color = mix(${glsl("#57d3cf")}, ${glsl("#2b6fc0")}, smoothstep(0.3, 6.5, low + (one.r - 0.5) * 2.0)) * (0.82 + 0.36 * two.r);
        color = mix(color, color * vec3(0.3, 0.34, 0.62), night);
        color = mix(color, parkSky(bounce), clamp(edge * 1.2 + 0.1, 0.0, 0.9));
        color += mix(vec3(1.0, 0.86, 0.6), vec3(0.7, 0.75, 1.0) * 0.5, night) * pow(max(0.0, dot(bounce, vec3(${sun}))), 220.0) * 2.6;
        color = mix(color, vec3(1.0), smoothstep(0.5, 0.0, abs(low - 0.35 - 0.3 * (one.r - 0.5) - 0.1 * sin(time * 0.9))) * 0.35 * two.r);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
}

/** Blue mountains far behind the hills, with snow on top. */
export function mountains(yard: Yard) {
  const kit = new Kit();
  // Two rings of ridges, the far one higher and paler.
  for (const [from, deep, high, seed, foot, tip] of [[168, 62, 52, 3.1, "#6d62ad", "#d9cdf6"], [232, 80, 104, 7.7, "#8d80c9", "#fffaff"]] as const) {
    const [around, rows] = [190, 9];
    const ring = new PlaneGeometry(1, 1, around, rows);
    const p = ring.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const [u, v] = [(k % (around + 1)) / around, Math.floor(k / (around + 1)) / rows];
      const a = u * TAU;
      // Ridges that meet where the ring closes.
      const fold = (n: number, s: number) => 1 - Math.abs(Math.sin(a * n + s * seed + Math.sin(a * 3 + s) * 0.7));
      const peak = fold(4.5 * 2, 1) ** 1.5 * 0.55 + fold(7 * 2, 2) ** 1.3 * 0.25 + fold(16, 3 + v) * 0.16;
      const slope = Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.5) - Math.max(0, v - 0.8) * 1.4;
      const rough = (fold(31, v * 5) - 0.5) * 7 * v * (1 - v) * 4;
      const far = from + deep * v + (fold(9, 4) - 0.5) * 14 * (1 - v);
      p.setXYZ(k, Math.sin(a) * far, -8 + high * (0.16 + peak) * slope + rough * peak * 1.6, Math.cos(a) * far);
    }
    const index = ring.getIndex()!;
    // Seen from inside the ring.
    for (let i = 0; i < index.count; i += 3) { const swap = index.getX(i); index.setX(i, index.getX(i + 1)); index.setX(i + 1, swap); }
    ring.computeVertexNormals();
    if (new Vector3().fromBufferAttribute(ring.attributes.normal, 400).y < 0) { for (let i = 0; i < index.count; i += 3) { const swap = index.getX(i); index.setX(i, index.getX(i + 1)); index.setX(i + 1, swap); } ring.computeVertexNormals(); }
    kit.add(ring, { color: foot, top: tip, of: "snow" });
  }
  const far = kit.mesh(yard.paint);
  // Drawn after everything that may stand in front of them.
  far.renderOrder = 1.5;
  yard.group.add(far);
}

/** Trees where there is room, the deep forest, bushes, woods on the hills and grass along the paths. */
export function* plants(yard: Yard, small: boolean, clear: { x: number; z: number; r: number }[]) {
  const { stage, random, leafy } = yard;
  const free = (x: number, z: number, room: number) => shore(x, z) > room + 0.6 && [[0, 0], [room, 0], [-room, 0], [0, room], [0, -room]].every(([a, b]) => trodden(x + a, z + b) < 0.05)
    && !(Math.abs(x) < 31 && z < -14 && z > -76) && !clear.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + room) && !stage.solids.some((s) => Math.hypot(s.x - x, s.z - z) < s.r + room + 0.8);
  /* The enchanted forest: old, tall trees with leaves of teal and violet */
  const COLORS: [string, string][] = [["#1f5f5a", "#5fb39a"], ["#4c3a8c", "#a98be0"], ["#2a6a4a", "#8ac36a"], ["#803a7c", "#e29ad0"]];
  const wood = small ? 24 : 34;
  for (let i = 0, tries = 0; i < wood && tries < 900; tries++) {
    const [a, r] = [random() * TAU, 8 + Math.sqrt(random()) * 25];
    const [x, z] = [66 + Math.sin(a) * r, -29 + Math.cos(a) * r];
    if (Math.hypot(x, z) > 98 || !free(x, z, 1.9)) continue;
    const s = 1.25 + random() * 0.6;
    yard.still.base = new Matrix4().makeRotationY(random() * TAU).scale(new Vector3(s, s, s)).setPosition(x, terrain(x, z) - 0.15, z);
    const kit = yard.still;
    const [dark, bright] = COLORS[Math.floor(random() * COLORS.length)];
    // A crooked trunk on wide roots.
    let from: [number, number, number] = [0, 0, 0];
    for (let k = 0; k < 4; k++) { const to: [number, number, number] = [Math.sin(k * 1.9 + i) * 0.42, 1.25 * (k + 1), Math.cos(k * 2.3 + i) * 0.38]; kit.bar(from, to, 0.42 - k * 0.07, { color: "#5a4256", of: "bark" }); kit.ball({ color: "#5a4256", of: "bark", at: to, size: 0.41 - k * 0.07 }, 7); from = to; }
    for (let k = 0; k < 5; k++) { const b = k * 1.26 + i; kit.bar([0, 0.5, 0], [Math.sin(b) * 1.15, -0.12, Math.cos(b) * 1.15], 0.17, { color: "#5a4256", of: "bark" }); }
    for (let k = 0; k < 4; k++) { const b = k * 1.6 + i; const end: [number, number, number] = [Math.sin(b) * 1.8, 4.9 + (k % 2) * 0.7, Math.cos(b) * 1.8]; kit.bar([from[0], 3.6, from[2]], end, 0.13, { color: "#5a4256", of: "bark" }); puffs(kit, random, end, 1.35, 0.95, dark, bright, 0.04, 3); }
    puffs(kit, random, [from[0], 6.1, from[2]], 1.9, 1.35, dark, bright, 0.04, 5);
    if (i % 3 === 0) { kit.rod(0.02, 0.02, 1, { color: "#5d3c25", at: [1.2, 3.9, 0.6] }, 5); yard.lit.base = kit.base; yard.lantern([1.2, 3, 0.6], 0.9); }
    stage.solids.push({ x, z, r: 0.6 * s, top: terrain(x, z) + 6.5 * s });
    if (++i % 9 === 0) yield;
  }
  yard.settle();
  yield;
  const many = small ? 52 : 84;
  for (let i = 0, tries = 0; i < many && tries < 2500; tries++) {
    const a = random() * TAU;
    const r = 34 + 74 * Math.sqrt(random());
    const [x, z] = [Math.sin(a) * r, Math.cos(a) * r];
    if (!free(x, z, r > 92 ? 2 : 3)) continue;
    const s = 1.1 + random() * 0.7;
    const place = new Matrix4().makeRotationY(random() * TAU).scale(new Vector3(s, s, s)).setPosition(x, terrain(x, z) - 0.1, z);
    if (i % 3) tree(yard.still, random, place); else { yard.still.base = place; fir(yard.still, random, "#23504f", "#6fa58a"); }
    if (r < 100) stage.solids.push({ x, z, r: 0.65, top: terrain(x, z) + 5 * s });
    if (++i % 22 === 0) yield;
  }
  yard.at(0, 0, 0, 0);
  for (let i = 0, tries = 0; i < 40 && tries < 700; tries++) {
    const [x, z] = [(random() - 0.5) * 186, (random() - 0.5) * 186];
    if (Math.hypot(x, z) > 94 || !free(x, z, 1.4)) continue;
    const s = 0.55 + random() * 0.55;
    const y = terrain(x, z);
    if (i++ % 3) puffs(yard.still, random, [x, y + s * 0.5, z], s * 1.4, s, ...COLORS[i % 4], 0.012, 4);
    else for (let k = 0; k < 3; k++) { const t = s * (1 - k * 0.28); yard.still.ball({ color: "#9a92a0", at: [x + Math.sin(k * 2.2 + i) * s * k * 0.6, y + t * 0.2, z + Math.cos(k * 2.2 + i) * s * k * 0.6], size: [t * 1.1, t * 0.8, t * 0.9] }, 9); }
    stage.solids.push({ x, z, r: s, top: y + s });
  }
  yard.settle();
  yield;

  const up = new Vector3(0, 1, 0);
  const WOODS = [["#2c5550", "#86b065"], ["#2c5550", "#86b065"], ["#275a5c", "#5fb09a"], ["#4a3a86", "#a184d6"], ["#7a3d6e", "#dc93c4"], ["#6d5a2c", "#d9b255"]].map((pair) => pair.map((c) => new Color(c)));
  const haze = new Color("#dcbfe0");
  const hills = new Kit();
  for (let i = 0; i < 210; i++) {
    const a = random() * TAU;
    const r = 108 + random() * 34;
    const place = new Vector3(Math.sin(a) * r, 0, Math.cos(a) * r);
    place.y = terrain(place.x, place.z);
    const s = 5.5 + random() * 4.5;
    // Trees of one color stand together.
    const [low, high] = WOODS[Math.floor((0.5 + 0.5 * Math.sin(a * 7 + r * 0.09)) * 3.2 + random() * 2.7)];
    for (let k = 0; k < 3; k++) {
      const tone = low.clone().lerp(high, 0.25 + random() * 0.6).lerp(haze, 0.03 + (r - 108) * 0.005);
      hills.leaf(k ? "hedge" : "twig", place.clone().add(new Vector3((random() - 0.5) * s, s * (0.3 + random() * 0.28), (random() - 0.5) * s)), new Quaternion().setFromAxisAngle(up, a + (random() - 0.5) * 0.9), s, s, new Vector3(-Math.sin(a) * 0.5, 0.9, -Math.cos(a) * 0.5).normalize(), tone.clone().multiplyScalar(0.55), tone);
    }
  }
  yard.group.add(hills.takeLeaves()!.mesh(leafy));
  yield;

  return new Meadow(yard, small);
}

/** Grass and flowers in squares, so that only what is near and in sight is drawn. */
export class Meadow {
  private beds: { mesh: InstancedMesh; x: number; z: number; count: number; far: number }[] = [];
  private part = 1;
  constructor(yard: Yard, small: boolean) {
    const { stage, random, leafy, paint } = yard;
    const up = new Vector3(0, 1, 0);
    const blade = new Kit();
    for (const a of [0.2, 1.75]) blade.leaf("tuft", new Vector3(0, -0.04, 0), new Quaternion().setFromAxisAngle(up, a), 1.05, 0.55, up, new Color("#4a8a40"), new Color("#a9c95f"), 0.035, true, false);
    const flower = new Kit();
    for (const [x, z, h, s] of [[0, 0, 0.4, 1], [0.2, 0.12, 0.3, 0.8], [-0.12, 0.2, 0.25, 0.7]]) {
      flower.add(new CylinderGeometry(0.012, 0.02, h, 3, 1, true), { color: "#4f8f3a", at: [x, h / 2, z], sway: 0.012 });
      flower.add(petals(0.17 * s), { color: "#ffffff", tint: true, of: "gloss", at: [x, h, z], turn: [0.25, x * 9, 0.15], sway: 0.02 });
      flower.add(new CircleGeometry(0.055 * s, 5).rotateX(-Math.PI / 2), { color: "#ffd23f", of: "gloss", at: [x, h + 0.03, z], turn: [0.25, 0, 0.15], sway: 0.02 });
    }
    const [grass, bloom] = [blade.takeLeaves()!.geometry(), flower.geometry()];
    const put = new Matrix4();
    const tone = new Color();
    const free = (x: number, z: number) => Math.hypot(x, z) < 94 && shore(x, z) > 0.8 && trodden(x, z) < 0.1 && !(Math.abs(x) < 9 && z < -53 && z > -73) && !stage.solids.some((s) => s.low === undefined && s.r > 1 && Math.hypot(s.x - x, s.z - z) < s.r) && !stage.walls.some((w) => { const [wx, wz] = onWall(w, x, z); return Math.hypot(wx - x, wz - z) < w.half + 0.2; });
    const cell = 40;
    for (let cx = -80; cx <= 80; cx += cell) for (let cz = -80; cz <= 80; cz += cell) {
      const wanted = WANTED.some(([a, b, r]) => Math.hypot(cx - a, cz - b) < r + 14);
      for (const [geometry, material, many, far] of [[grass, leafy, (wanted ? 430 : 230) * (small ? 0.6 : 1), 70], [bloom, paint, (wanted ? 110 : 50) * (small ? 0.7 : 1), 54]] as const) {
        const spots: [number, number][] = [];
        // Flowers grow in patches.
        for (let tries = 0; spots.length < many && tries < many * 3; tries++) {
          const [px, pz] = geometry === bloom && spots.length % 9 ? [spots.at(-1)![0] + (random() - 0.5) * 2.4, spots.at(-1)![1] + (random() - 0.5) * 2.4] : [cx + (random() - 0.5) * cell, cz + (random() - 0.5) * cell];
          if (free(px, pz)) spots.push([px, pz]);
        }
        if (!spots.length) continue;
        const mesh = new InstancedMesh(geometry, material, spots.length);
        spots.forEach(([x, z], i) => {
          const s = geometry === bloom ? 0.9 + random() * 0.6 : 0.5 + random() * 0.75;
          mesh.setMatrixAt(i, put.compose(new Vector3(x, terrain(x, z), z), new Quaternion().setFromAxisAngle(up, random() * TAU), new Vector3(s, s * (0.75 + random() * 0.5), s)));
          mesh.setColorAt(i, geometry === bloom ? tone.set(PETALS[(Math.floor(i / 9) * 5 + cx / 8 + 40) % PETALS.length | 0]) : tone.setRGB(0.86 + random() * 0.3, 0.9 + random() * 0.16, 0.8 + random() * 0.2));
        });
        mesh.receiveShadow = geometry === grass;
        mesh.computeBoundingSphere();
        yard.group.add(mesh);
        this.beds.push({ mesh, x: cx, z: cz, count: spots.length, far });
      }
    }
  }
  /** Fewer blades far away, and none where nobody could see them. */
  update({ x, y, z }: { x: number; y: number; z: number }) {
    for (const bed of this.beds) {
      const d = Math.hypot(bed.x - x, bed.z - z, y - 4);
      bed.mesh.visible = d < bed.far;
      bed.mesh.count = Math.ceil(bed.count * this.part * (d < 34 ? 1 : 0.55));
    }
  }
  thin() { this.part = 0.4; }
}
const PETALS = ["#ff8fc0", "#ffe07a", "#b79bff", "#ffffff", "#ff9a6a", "#8fd0ff"];
/** Where children walk most, so grass is worth more there. */
const WANTED = [[0, 40, 26], [48, 42, 20], [64, -28, 24], [-30, 40, 24], [0, -36, 24]];

/** A soft glow around every lamp, window and crystal, in one drawing. It grows as the night falls. */
export function glows(yard: Yard) {
  const geometry = new BufferGeometry();
  const list = yard.glows;
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(list.flatMap(({ at }) => at.toArray())), 3));
  geometry.setAttribute("glow", new BufferAttribute(new Float32Array(list.flatMap(({ size, color }) => { const c = new Color(color); return [c.r, c.g, c.b, size]; })), 4));
  const tall = { value: 1 };
  const points = new Points(geometry, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { time: clock, night, tall },
    vertexShader: `attribute vec4 glow; varying vec3 tone; varying float bright; uniform float time; uniform float night; uniform float tall;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        float far = -p.z;
        // A step toward the eye, so that a lamp does not cut its own glow.
        p.xyz *= 1.0 - min(0.5, 0.55 / max(far, 0.1));
        gl_Position = projectionMatrix * p;
        gl_PointSize = min(360.0, glow.w * (1.0 + 0.5 * night) * tall * projectionMatrix[1][1] * 0.5 / max(far, 0.1));
        tone = glow.rgb;
        bright = (0.3 + 0.55 * night) * smoothstep(170.0, 50.0, far) * smoothstep(1.2, 4.0, far) * (0.92 + 0.08 * sin(time * 4.0 + position.x * 5.0 + position.z));
      }`,
    fragmentShader: `varying vec3 tone; varying float bright;
      void main() { float a = max(0.0, 1.0 - 2.0 * length(gl_PointCoord - 0.5)); a = a * a * bright; if (a < 0.004) discard; gl_FragColor = vec4(tone, a); }`,
  }));
  const size = new Vector2();
  points.onBeforeRender = (renderer) => { tall.value = renderer.getDrawingBufferSize(size).y; };
  return points;
}

/** Lily pads, water flowers and reeds along the shore of the lake. */
export function lilies(yard: Yard) {
  const { random } = yard;
  yard.at(0, 0, 0, 0);
  const { still } = yard;
  for (let i = 0, tries = 0; i < 64 && tries < 2500; tries++) {
    const [x, z] = [-50 + (random() - 0.5) * 56, -2 + (random() - 0.5) * 52];
    const wet = -shore(x, z);
    // Out of the way of the bridge and of the lake dragon.
    if (wet < 0.7 || wet > 2.6 || Math.abs(x + 54) < 3.4 || (x > -36 && Math.abs(z + 3) < 6)) continue;
    const s = 0.4 + random() * 0.45;
    still.add(new CircleGeometry(s, 11, random() * TAU, TAU - 0.5).rotateX(-Math.PI / 2), { color: i % 3 ? "#3f8f52" : "#5fa84a", of: "gloss", at: [x, WATER + 0.035 + (i % 5) * 0.006, z] });
    if (i++ % 4 === 0) for (const [n, r, lift, color] of [[7, 0.2, 0.55, "#ff9fcf"], [5, 0.1, 1.05, "#fff0f8"]] as const) for (let k = 0; k < n; k++) { const a = (k / n) * TAU; still.add(new ConeGeometry(0.075, 0.27, 4), { color, of: "gloss", at: [x + Math.sin(a) * r * 0.8, WATER + 0.14, z + Math.cos(a) * r * 0.8], turn: [1.25 - lift, a, 0] }); }
  }
  const up = new Vector3(0, 1, 0);
  for (let i = 0, tries = 0; i < 90 && tries < 3000; tries++) {
    const [x, z] = [-50 + (random() - 0.5) * 60, -2 + (random() - 0.5) * 56];
    const wet = -shore(x, z);
    if (wet < -0.5 || wet > 0.5 || Math.abs(x + 54) < 3.4 || (x > -34 && Math.abs(z + 3) < 6)) continue;
    const tall = 1.1 + random() * 0.8;
    for (let k = 0; k < 2; k++) still.leaf("tuft", new Vector3(x, WATER - 0.2, z), new Quaternion().setFromAxisAngle(up, random() * TAU), 1, tall, up, new Color("#2f6b45"), new Color("#9cc65c"), 0.06, false, false);
    if (i++ % 3 === 0) still.rod(0.02, 0.02, tall, { color: "#6f8f3f", at: [x, WATER + tall / 2, z], sway: 0.02 }, 4).rod(0.06, 0.05, 0.3, { color: "#7a4a2a", at: [x, WATER + tall, z], sway: 0.04 }, 6);
  }
  yard.settle(false);
}
