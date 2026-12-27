import type { CSSProperties, ReactNode } from "react";

/** Colors a Pre-K child is asked to name, kept far apart from each other. */
export const PREK_COLORS: Record<string, string> = {
  red: "#ec2f3b", orange: "#ff8a14", yellow: "#ffd21f", green: "#1fae54", blue: "#2c62f2", purple: "#8a3fd6",
  pink: "#ff7fb8", brown: "#8a5330", black: "#1c1c24", white: "#ffffff", gray: "#9aa0ad",
};
const OUTLINE = "#17164a";

const SHAPES: Record<string, ReactNode> = {
  circle: <circle cx="50" cy="50" r="38" />,
  square: <rect x="15" y="15" width="70" height="70" rx="3" />,
  triangle: <path d="M50 12 90 82H10Z" />,
  rectangle: <rect x="6" y="27" width="88" height="46" rx="3" />,
  oval: <ellipse cx="50" cy="50" rx="44" ry="27" />,
  diamond: <path d="M50 7 82 50 50 93 18 50Z" />,
  star: <path d="m50 7 12.9 27.6 30.2 3.9-22.2 20.8 5.7 29.9L50 74.6 23.4 89.2l5.7-29.9L6.9 38.500l30.2-3.900Z" />,
  heart: <path d="M50 88S9 62 9 35.500A21.5 21.5 0 0 1 50 27a21.5 21.5 0 0 1 41 8.500C91 62 50 88 50 88Z" />,
};
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

function Drawing({ children, box = "0 0 100 100" }: { children: ReactNode; box?: string }) {
  return <svg viewBox={box} className="prek-drawing" aria-hidden="true">{children}</svg>;
}

const Table = () => <g stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round"><path d="M22 58h10v37H22zM68 58h10v37H68z" fill="#a8693a" /><rect x="8" y="48" width="84" height="12" rx="4" fill="#cf8b52" /></g>;
const BoxFront = () => <g stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round"><path d="M18 56h64v38H18z" fill="#dba766" /><path d="M44 56h12v13H44z" fill="#f3d9a8" /></g>;

/** Where the animal goes in the 100 x 100 drawing, and how big it is. */
const PLACES: Record<string, { x: number; y: number; size: number }> = {
  "on-table": { x: 50, y: 29, size: 38 }, "under-table": { x: 50, y: 78, size: 32 }, "above-table": { x: 50, y: 14, size: 26 },
  "on-box": { x: 50, y: 36, size: 38 }, "in-box": { x: 50, y: 46, size: 40 }, "beside-box": { x: 17, y: 78, size: 31 },
};

/** Draws one picture described by payload.prek, such as "shape:circle:red" or "under:🐱:table". */
export function PreKPicture({ spec }: { spec: string }) {
  const [kind, a = "", b = "", c = ""] = spec.split(":");
  const paint = (name: string) => PREK_COLORS[name] ?? PREK_COLORS.blue;
  if (kind === "shape") return <Drawing><g fill={paint(b)} stroke={OUTLINE} strokeWidth="3" strokeLinejoin="round" transform={c ? `rotate(${Number(c)} 50 50)` : undefined}>{SHAPES[a]}</g></Drawing>;
  if (kind === "paint") return <Drawing><path d="M50 6c15 0 19 11 30 17s15 17 12 30 2 21-8 30-23 5-34 9-23 0-31-9-13-19-12-32S14 30 24 20 37 6 50 6Z" fill={paint(a)} stroke={OUTLINE} strokeWidth="3" /></Drawing>;
  if (kind === "size") return <span className="prek-emoji prek-sized" style={{ "--scale": Number(b) } as CSSProperties}>{a}</span>;
  if (kind === "shadow") return <span className="prek-emoji prek-shadow">{a}</span>;
  if (kind === "gone") return <span className="prek-emoji prek-gone"><span>{a}</span><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M20 20 80 80M80 20 20 80" fill="none" stroke={OUTLINE} strokeWidth="11" strokeLinecap="round" /></svg></span>;
  if (kind === "one") return <span className="prek-emoji">{a}</span>;
  if (kind === "sign") return <span className="prek-sign">{a}</span>;
  if (kind === "bar") {
    const w = 24 + Number(b) * 28;
    return <Drawing box="0 0 170 44"><g stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round"><path d={`M5 10h${w - 18}l14 12-14 12H5Z`} fill={paint(a)} /><path d={`M16 10v24M${w - 23} 10v24`} /></g></Drawing>;
  }
  if (kind === "tower") {
    const n = Number(b);
    return <Drawing><g fill={paint(a)} stroke={OUTLINE} strokeWidth="2.5">{Array.from({ length: n }, (_, i) => <rect key={i} x="37" y={78 - i * 18} width="26" height="18" rx="2" />)}</g></Drawing>;
  }
  if (kind === "cup") {
    const full = Number(a);
    const top = 88 - full * 72;
    const inset = ((top - 14) / 76) * 10;
    return <Drawing>{full > 0 && <path d={`M${19 + inset} ${top}H${81 - inset}L72 88H28Z`} fill="#4db4ff" />}<path d="M18 14 28 90H72L82 14" fill="none" stroke={OUTLINE} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" /></Drawing>;
  }
  if (kind === "dots") {
    return <Drawing><rect x="5" y="5" width="90" height="90" rx="18" fill="#fff" stroke={OUTLINE} strokeWidth="3" />{(PIPS[Number(a)] ?? []).map((p) => <circle key={p} cx={26 + (p % 3) * 24} cy={26 + Math.floor(p / 3) * 24} r="9" fill={PREK_COLORS.blue} />)}</Drawing>;
  }
  const at = PLACES[`${kind}-${b}`];
  if (at) {
    const animal = <text x={at.x} y={at.y} fontSize={at.size} textAnchor="middle" dominantBaseline="central">{a}</text>;
    // An animal in a box is drawn first, so the front of the box hides its feet.
    return <Drawing>{kind === "in" && animal}{b === "table" ? <Table /> : <g transform={kind === "beside" ? "translate(24 22) scale(.76)" : undefined}><BoxFront /></g>}{kind !== "in" && animal}</Drawing>;
  }
  return null;
}
