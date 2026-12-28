import {
  CanvasTexture, DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, MirroredRepeatWrapping, NoColorSpace, RepeatWrapping,
  type Texture, TextureLoader, Vector3, Vector4,
} from "three";

/**
 * What things are made of. Every painted part shares one stack of surface pictures, so
 * brick, wood and iron still cost the device a single draw. The pictures are made ahead
 * of time by scripts/world-textures/make.py.
 */
const LAYERS = 11;
export const GRASS = 8;
export const DIRT = 9;
export const RIPPLES = 10;

type Made = {
  /** Which picture. */
  layer: number;
  /** Meters one picture covers. */
  wide: number;
  /** How strongly the picture shows, and how deep its bumps are. */
  shade: number; bump: number;
  rough: number; metal: number;
  /** What shows between bricks or under worn paint, and how much of it. */
  bare: [number, number, number]; worn: number;
  /** Grain that runs along the longest side. */
  grain?: boolean;
};
const MADE = {
  plain: { layer: 0, wide: 2.6, shade: 0.9, bump: 0.35, rough: 0.72, metal: 0, bare: [0.3, 0.27, 0.22], worn: 0.2 },
  enamel: { layer: 3, wide: 2.2, shade: 0.55, bump: 0.1, rough: 0.3, metal: 0.05, bare: [0.1, 0.09, 0.08], worn: 0.5 },
  gloss: { layer: 0, wide: 2.6, shade: 0.12, bump: 0.02, rough: 0.24, metal: 0.05, bare: [0, 0, 0], worn: 0 },
  wood: { layer: 1, wide: 1.1, shade: 1, bump: 0.7, rough: 0.78, metal: 0, bare: [0, 0, 0], worn: 0, grain: true },
  brick: { layer: 2, wide: 1.36, shade: 1, bump: 1, rough: 0.9, metal: 0, bare: [0.42, 0.38, 0.33], worn: 1 },
  iron: { layer: 3, wide: 1.4, shade: 1, bump: 0.5, rough: 0.5, metal: 0.55, bare: [0.16, 0.07, 0.03], worn: 0.9 },
  brass: { layer: 3, wide: 1.8, shade: 0.7, bump: 0.15, rough: 0.24, metal: 0.9, bare: [0.12, 0.08, 0.03], worn: 0.3 },
  stone: { layer: 4, wide: 1.9, shade: 1, bump: 1, rough: 0.92, metal: 0, bare: [0.1, 0.14, 0.05], worn: 0.7 },
  slate: { layer: 5, wide: 1.8, shade: 1, bump: 0.9, rough: 0.66, metal: 0, bare: [0.1, 0.13, 0.05], worn: 0.6 },
  bark: { layer: 6, wide: 1.1, shade: 1, bump: 1.1, rough: 0.95, metal: 0, bare: [0.12, 0.17, 0.05], worn: 0.7, grain: true },
  gravel: { layer: 7, wide: 1.5, shade: 1.15, bump: 1.1, rough: 0.95, metal: 0, bare: [0.45, 0.42, 0.4], worn: 0.6 },
  turf: { layer: 8, wide: 2.4, shade: 1.1, bump: 1.1, rough: 0.95, metal: 0, bare: [0.3, 0.28, 0.1], worn: 0.5 },
  steel: { layer: 3, wide: 1.8, shade: 0.7, bump: 0.25, rough: 0.34, metal: 0.6, bare: [0.12, 0.12, 0.16], worn: 0.3 },
  sand: { layer: 9, wide: 1.6, shade: 0.9, bump: 0.8, rough: 0.98, metal: 0, bare: [0.45, 0.3, 0.13], worn: 0.35 },
  biscuit: { layer: 9, wide: 1.1, shade: 1.1, bump: 1.1, rough: 0.9, metal: 0, bare: [0.3, 0.13, 0.05], worn: 0.6 },
  snow: { layer: 9, wide: 2.4, shade: 0.35, bump: 0.6, rough: 0.8, metal: 0, bare: [0.7, 0.8, 0.95], worn: 0.25 },
  ice: { layer: 4, wide: 2.6, shade: 0.35, bump: 0.5, rough: 0.12, metal: 0.1, bare: [0.75, 0.9, 1], worn: 0.4 },
  glass: { layer: 0, wide: 2.6, shade: 0.2, bump: 0.05, rough: 0.05, metal: 0.35, bare: [0, 0, 0], worn: 0 },
  coal: { layer: 4, wide: 0.6, shade: 1, bump: 1.2, rough: 0.4, metal: 0.2, bare: [0, 0, 0], worn: 0 },
} satisfies Record<string, Made>;
export type Surface = keyof typeof MADE;
const NAMES = Object.keys(MADE) as Surface[];
export const surfaceNumber = (name: Surface) => NAMES.indexOf(name);
export const madeOf = (name: Surface): Made => MADE[name];

/** A land says once what its colors are made of, and every part in that color follows. */
const known = new Map<string, Surface>();
export function made(name: Surface, ...colors: string[]) { for (const color of colors) known.set(color, name); }
export const surfaceFor = (color: string): Surface => known.get(color) ?? "plain";

/** The table above, as the graphics chip reads it. */
export const surfaceTables = {
  parkLook: { value: NAMES.map((n) => new Vector4(MADE[n].layer, MADE[n].shade, MADE[n].bump, MADE[n].worn)) },
  parkShine: { value: NAMES.map((n) => new Vector4(MADE[n].rough, MADE[n].metal, 0, 0)) },
  parkBare: { value: NAMES.map((n) => new Vector3(...(MADE[n].bare as [number, number, number]))) },
};
export const SURFACES = NAMES.length;

export type Pictures = { skins: DataArrayTexture; leaves: Texture; clouds: Texture };
/** Shared by every land, and filled in once the pictures have arrived. */
export const pictures: { [K in keyof Pictures]: { value: Pictures[K] | null } } = { skins: { value: null }, leaves: { value: null }, clouds: { value: null } };

const image = async (name: string) => {
  const response = await fetch(`/textures/world/${name}.webp`);
  if (!response.ok) throw new Error(`No picture: ${name}`);
  return createImageBitmap(await response.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
};
const breath = () => new Promise((next) => setTimeout(next, 0));

/** Unpacks shade, height and bare spots, and works out from the heights which way every spot faces. */
async function unpack(size: number) {
  const sheet = await image("skins");
  const pen = Object.assign(document.createElement("canvas"), { width: size * 3, height: size }).getContext("2d", { willReadFrequently: true })!;
  const data = new Uint8Array(size * size * 4 * LAYERS);
  const from = sheet.height / LAYERS;
  for (let layer = 0; layer < LAYERS; layer++) {
    pen.drawImage(sheet, 0, layer * from, sheet.width, from, 0, 0, size * 3, size);
    const spots = pen.getImageData(0, 0, size * 3, size).data;
    const high = (x: number, y: number) => spots[(((y + size) % size) * size * 3 + size + ((x + size) % size)) * 4];
    const steep = size / 512 / 2;
    let at = layer * size * size * 4;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++, at += 4) {
        const row = (y * size * 3 + x) * 4;
        data[at] = spots[row];
        data[at + 1] = Math.max(0, Math.min(255, 128 - (high(x + 1, y) - high(x - 1, y)) * steep));
        data[at + 2] = Math.max(0, Math.min(255, 128 + (high(x, y + 1) - high(x, y - 1)) * steep));
        data[at + 3] = spots[row + size * 8];
      }
    }
    await breath();
  }
  sheet.close();
  const skins = new DataArrayTexture(data, size, size, LAYERS);
  skins.wrapS = skins.wrapT = RepeatWrapping;
  skins.minFilter = LinearMipmapLinearFilter;
  skins.magFilter = LinearFilter;
  skins.anisotropy = 2;
  skins.generateMipmaps = true;
  skins.colorSpace = NoColorSpace;
  skins.needsUpdate = true;
  return skins;
}
const load = async (name: string) => { const texture = await new TextureLoader().loadAsync(`/textures/world/${name}.webp`); texture.anisotropy = 4; texture.colorSpace = LinearSRGBColorSpace; return texture; };

let ready: Promise<void> | null = null;
/** Fetches the pictures once. Lands wait for them. */
export function surfaces(small: boolean) {
  ready ??= Promise.all([unpack(small ? 256 : 512), load("leaves"), load("clouds")]).then(([skins, leaves, clouds]) => {
    clouds.wrapS = RepeatWrapping;
    clouds.wrapT = MirroredRepeatWrapping;
    clouds.generateMipmaps = false;
    clouds.minFilter = LinearFilter;
    Object.assign(pictures.skins, { value: skins });
    Object.assign(pictures.leaves, { value: leaves });
    Object.assign(pictures.clouds, { value: clouds });
  });
  ready.catch(() => { ready = null; });
  return ready;
}

/** One soft puff, for steam and smoke. */
let vapor: Texture | null = null;
export function puffPicture() {
  if (vapor) return vapor;
  const pen = Object.assign(document.createElement("canvas"), { width: 128, height: 128 }).getContext("2d")!;
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4;
    const far = Math.sqrt(i / 46) * 36;
    const x = 64 + Math.cos(a) * far;
    const y = 64 + Math.sin(a) * far;
    const r = 25 - far * 0.32;
    const soft = pen.createRadialGradient(x, y, 0, x, y, r);
    // Lit from above, dim below.
    const tone = Math.round(222 - (y - 64) * 1.1);
    soft.addColorStop(0, `rgba(${tone},${tone},${tone},.24)`);
    soft.addColorStop(1, `rgba(${tone},${tone},${tone},0)`);
    pen.fillStyle = soft;
    pen.fillRect(0, 0, 128, 128);
  }
  return (vapor = new CanvasTexture(pen.canvas));
}
