import type { ReactNode } from "react";

/** Colours for drawings on white cards. Values come from globals.css. */
export const C = {
  ink: "#17164a", soft: "#5a5f8c", line: "#b7bcde", pale: "#e9ecfa", white: "#fff",
  blue: "#2f55f0", blueSoft: "#bccfff", bluePale: "#eef3ff",
  coral: "#f2643d", coralSoft: "#ffc0ac",
  green: "#12a865", greenSoft: "#9de8bb", greenDark: "#08703f",
  violet: "#7a4df0", violetSoft: "#d9ccff",
  sun: "#ffc91f", brown: "#9a6a45", brownDark: "#6d4a2f", gray: "#8d93b5", graySoft: "#d8dcf1",
  water: "#4aa3e8", waterSoft: "#cfe8fb", night: "#1d2352",
} as const;

export function Svg({ w, h, label, children, scale = 1.25 }: { w: number; h: number; label: string; children: ReactNode; scale?: number }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} style={{ width: w * scale }} fontFamily="inherit" fontWeight={600} fill={C.ink}>
      {children}
    </svg>
  );
}

export function T({ x, y, children, size = 14, fill = C.ink, anchor = "middle", weight = 600 }: { x: number; y: number; children: ReactNode; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; weight?: number }) {
  return <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} dominantBaseline="central" fontWeight={weight}>{children}</text>;
}

/** The place the child has to fill in. */
export function Ask({ x, y, r = 12 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={C.white} stroke={C.coral} strokeWidth={2.5} />
      <T x={x} y={y + 0.5} size={r * 1.3} fill={C.coral} weight={800}>?</T>
    </g>
  );
}

export function Arrow({ from, to, color = C.ink, width = 3, bend = 0, dashed = false }: { from: [number, number]; to: [number, number]; color?: string; width?: number; bend?: number; dashed?: boolean }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const cx = (x1 + x2) / 2 - ((y2 - y1) * bend);
  const cy = (y1 + y2) / 2 + ((x2 - x1) * bend);
  const angle = Math.atan2(y2 - cy, x2 - cx);
  const s = width * 2 + 3;
  const tip = (a: number) => `${x2 - Math.cos(angle + a) * s} ${y2 - Math.sin(angle + a) * s}`;
  const end = [x2 - Math.cos(angle) * s * 0.7, y2 - Math.sin(angle) * s * 0.7];
  return (
    <g stroke={color} fill="none" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${x1} ${y1} Q${cx} ${cy} ${end[0]} ${end[1]}`} strokeDasharray={dashed ? `${width * 2} ${width * 2}` : undefined} />
      <path d={`M${tip(0.5)} L${x2} ${y2} L${tip(-0.5)}Z`} fill={color} strokeWidth={1} />
    </g>
  );
}

export function Sun({ x, y, r = 16 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return <line key={i} x1={x + Math.cos(a) * r * 1.25} y1={y + Math.sin(a) * r * 1.25} x2={x + Math.cos(a) * r * 1.6} y2={y + Math.sin(a) * r * 1.6} stroke={C.sun} strokeWidth={r * 0.16} strokeLinecap="round" />;
      })}
      <circle cx={x} cy={y} r={r} fill={C.sun} />
    </g>
  );
}

export function Cloud({ x, y, s = 1, fill = C.graySoft }: { x: number; y: number; s?: number; fill?: string }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M-24 10a11 11 0 0 1 2-21.800a15 15 0 0 1 28-3a12 12 0 0 1 17 9a8.5 8.5 0 0 1 0 15.800z" fill={fill} />;
}

export const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
export const joinWords = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`);
