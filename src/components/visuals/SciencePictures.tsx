/* eslint-disable @next/next/no-img-element -- small fixed pictures, already sized and compressed */
import type { ReactNode } from "react";
import type { TopicVisual } from "@/lib/question-visuals/types";
import { Arrow, Ask, C, Cloud, joinWords, range, Sun, Svg, T } from "./parts";

type Of<K extends TopicVisual["kind"]> = Extract<TopicVisual, { kind: K }>;

/** A dotted line from a "?" to the part the question asks about. */
function Pointer({ from, to, label }: { from: [number, number]; to: [number, number]; label?: string }) {
  return (
    <g>
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={C.coral} strokeWidth={2.5} strokeLinecap="round" />
      <circle cx={to[0]} cy={to[1]} r={3.5} fill={C.coral} />
      {label ? <T x={from[0] + 5} y={from[1]} size={13} anchor="start">{label}</T> : <Ask x={from[0]} y={from[1]} />}
    </g>
  );
}

function Ground({ w, y, h = 14, fill = C.greenSoft }: { w: number; y: number; h?: number; fill?: string }) {
  return <rect x={0} y={y} width={w} height={h} rx={4} fill={fill} />;
}

function Person({ x, y, s = 1, color = C.blue, reach = 0 }: { x: number; y: number; s?: number; color?: string; reach?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g stroke={C.ink} strokeWidth={5} strokeLinecap="round" fill="none">
        <path d={`M-4 -20L${-6 - reach * 6} 0M4 -20L${6 - reach * 10} 0`} />
        {reach ? <path d={`M0 -42L${reach * 24} -36M0 -38L${reach * 24} -31`} stroke={color} /> : <path d="M-7 -42L-13 -26M7 -42L13 -26" stroke={color} />}
      </g>
      <rect x={-8} y={-47} width={16} height={29} rx={7} fill={color} />
      <circle cx={0} cy={-56} r={9} fill="#c98f63" />
      <path d="M-9 -57a9 9 0 0 1 18 0q-9 -5 -18 0z" fill={C.brownDark} />
    </g>
  );
}

/* ---------- photos of models ---------- */

export function ArtPicture({ v }: { v: Of<"picture"> }) {
  return v.art.set === "landform"
    ? <img src={`/images/landforms/${v.art.name}.webp`} alt={v.alt} width={480} height={328} className="question-photo" />
    : <img src={`/images/avatars/${v.art.name}.webp`} alt={v.alt} width={170} height={170} className="question-photo small" />;
}

/* ---------- plants, life cycles, food ---------- */

function Leaf({ x, y, a, s = 1 }: { x: number; y: number; a: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path d="M0 0Q14 -15 36 0Q14 15 0 0z" fill={C.green} />
      <path d="M2 0H30" stroke={C.greenDark} strokeWidth={1.5} />
    </g>
  );
}

function Flower({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {range(8).map((i) => <ellipse key={i} cx={0} cy={-13} rx={6.5} ry={10} transform={`rotate(${i * 45})`} fill={C.coral} />)}
      <circle r={8} fill={C.sun} />
    </g>
  );
}

function Plant({ v }: { v: Of<"plant"> }) {
  const spots: Record<NonNullable<typeof v.point>, { from: [number, number]; to: [number, number] }> = {
    flower: { from: [196, 24], to: [124, 24] },
    fruit: { from: [196, 58], to: [150, 60] },
    leaf: { from: [22, 72], to: [76, 74] },
    stem: { from: [196, 92], to: [111, 92] },
    roots: { from: [196, 140], to: [128, 140] },
  };
  return (
    <Svg w={220} h={164} label="A whole plant, from the part under the ground to the top. One part is marked with a question mark.">
      <rect x={0} y={116} width={220} height={48} rx={6} fill="#c9a27e" />
      <g stroke="#f4e3cd" fill="none" strokeWidth={3.5} strokeLinecap="round">
        <path d="M110 114V156M110 122Q96 128 88 142M110 126Q124 132 134 146M110 136Q100 142 98 154M110 138Q120 144 122 156" />
      </g>
      <path d="M110 118V34" stroke={C.greenDark} strokeWidth={6} strokeLinecap="round" />
      <path d="M110 66Q132 62 146 54" stroke={C.greenDark} strokeWidth={3.5} fill="none" />
      <Leaf x={110} y={88} a={200} s={1.15} />
      <Leaf x={110} y={106} a={-24} />
      <Flower x={110} y={24} s={0.95} />
      <circle cx={150} cy={62} r={11} fill="#d8362f" />
      <path d="M150 52q1 -5 4 -7" stroke={C.brownDark} strokeWidth={2.5} fill="none" />
      {v.point && <Pointer {...spots[v.point]} />}
    </Svg>
  );
}

/** One of the app's animal pictures in a round frame. */
function Portrait({ name, x, y }: { name: string; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id="portrait"><circle r={30} /></clipPath>
      <image href={`/images/avatars/${name}.webp`} x={-30} y={-30} width={60} height={60} clipPath="url(#portrait)" />
    </g>
  );
}

type Stage = { name: string; draw: ReactNode };

const butterfly = (
  <g>
    <path d="M0 0C-8 -26 -32 -26 -30 -8C-29 2 -14 6 0 0zM0 0C8 -26 32 -26 30 -8C29 2 14 6 0 0z" fill={C.coral} stroke={C.ink} strokeWidth={2} />
    <path d="M0 2C-14 2 -24 10 -18 19C-12 26 -3 16 0 4zM0 2C14 2 24 10 18 19C12 26 3 16 0 4z" fill={C.sun} stroke={C.ink} strokeWidth={2} />
    <path d="M0 -12V14M0 -12L-5 -20M0 -12L5 -20" stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
  </g>
);

const CYCLES: Record<Exclude<Of<"cycle">["of"], "seasons">, Stage[]> = {
  butterfly: [
    { name: "egg", draw: <g><path d="M-26 6Q0 -20 26 4Q2 22 -26 6z" fill={C.green} /><ellipse cx={0} cy={-1} rx={5} ry={7} fill={C.white} stroke={C.gray} strokeWidth={1.5} /></g> },
    { name: "caterpillar", draw: <g>{range(6).map((i) => <circle key={i} cx={-22 + i * 9} cy={i % 2 ? -2 : 2} r={8} fill={i % 2 ? C.sun : C.green} stroke={C.ink} strokeWidth={1.5} />)}<circle cx={25} cy={-4} r={1.8} /><path d="M24 -10L28 -18M21 -10L20 -18" stroke={C.ink} strokeWidth={2} strokeLinecap="round" /></g> },
    { name: "chrysalis", draw: <g><path d="M-22 -22H22" stroke={C.brown} strokeWidth={5} strokeLinecap="round" /><path d="M0 -20C14 -12 12 10 0 22C-12 10 -14 -12 0 -20z" fill={C.greenSoft} stroke={C.greenDark} strokeWidth={2} /><path d="M-9 -4H9M-8 5H8" stroke={C.greenDark} strokeWidth={1.5} /></g> },
    { name: "butterfly", draw: butterfly },
  ],
  frog: [
    { name: "eggs", draw: <g>{[[-14, -8], [2, -12], [16, -5], [-18, 6], [-3, 3], [12, 9], [-8, 16], [6, 19]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={8} fill={C.waterSoft} stroke={C.water} strokeWidth={1.5} /><circle cx={x} cy={y} r={3} /></g>)}</g> },
    { name: "tadpole", draw: <g><path d="M4 0Q-14 -12 -30 4Q-14 4 4 8z" fill={C.greenDark} /><ellipse cx={12} cy={2} rx={14} ry={11} fill={C.greenDark} /><circle cx={18} cy={-1} r={2.2} fill={C.white} /></g> },
    { name: "froglet", draw: <g><path d="M0 0Q-14 -6 -26 6Q-12 6 0 8z" fill={C.green} /><path d="M-2 8L-12 14L-4 20M14 8L18 18L26 18" stroke={C.green} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /><ellipse cx={8} cy={0} rx={15} ry={11} fill={C.green} /><circle cx={16} cy={-8} r={4} fill={C.green} /><circle cx={16} cy={-8} r={2} /></g> },
    { name: "frog", draw: null },
  ],
  bean: [
    { name: "seed", draw: <path d="M-14 2C-16 -12 -2 -16 8 -10C18 -4 18 10 8 12C2 13 2 6 -3 7C-9 9 -13 9 -14 2z" fill={C.brown} stroke={C.brownDark} strokeWidth={2} /> },
    { name: "seedling", draw: <g><rect x={-26} y={12} width={52} height={10} rx={4} fill="#c9a27e" /><path d="M0 14V-6" stroke={C.greenDark} strokeWidth={4} /><Leaf x={0} y={-5} a={-28} s={0.55} /><Leaf x={0} y={-5} a={208} s={0.55} /></g> },
    { name: "grown plant", draw: <g><rect x={-26} y={12} width={52} height={10} rx={4} fill="#c9a27e" /><path d="M0 14V-20" stroke={C.greenDark} strokeWidth={4} /><Leaf x={0} y={4} a={-24} s={0.65} /><Leaf x={0} y={-4} a={204} s={0.65} /><Leaf x={0} y={-14} a={-34} s={0.6} /><Leaf x={0} y={-18} a={218} s={0.5} /></g> },
    { name: "flowers", draw: <g><rect x={-26} y={12} width={52} height={10} rx={4} fill="#c9a27e" /><path d="M0 14V-10M0 2L-13 -9M0 4L13 -7" stroke={C.greenDark} strokeWidth={3.5} fill="none" /><Flower x={0} y={-14} s={0.48} /><Flower x={-15} y={-9} s={0.38} /><Flower x={15} y={-7} s={0.38} /></g> },
  ],
};

function Tree({ fill, bare, flowers, leaves }: { fill?: string; bare?: boolean; flowers?: boolean; leaves?: boolean }) {
  return (
    <g>
      <path d="M0 22V-6M0 6L-13 -10M0 2L13 -14M0 -4L-4 -20M-8 -4L-20 -8M8 -8L20 -8" stroke={C.brown} strokeWidth={4} strokeLinecap="round" fill="none" />
      {!bare && <g fill={fill}><circle cx={-12} cy={-10} r={12} /><circle cx={12} cy={-11} r={12} /><circle cx={0} cy={-19} r={13} /></g>}
      {flowers && [[-14, -14], [-4, -24], [9, -20], [15, -8], [0, -12], [-9, -5]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.8} fill="#f8a6c8" />)}
      {leaves && [[-22, 12], [-14, 21], [12, 20], [22, 8], [24, 21]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={4} ry={2.5} fill={i % 2 ? "#e0761f" : "#d4552a"} />)}
      {bare && <g><path d="M-28 23H28" stroke={C.blueSoft} strokeWidth={6} strokeLinecap="round" />{[[-24, -18], [22, -20], [-26, 4], [25, 6], [8, -26]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.4} fill={C.water} />)}</g>}
    </g>
  );
}

const SEASONS: Stage[] = [
  { name: "spring", draw: <Tree fill="#8fd694" flowers /> },
  { name: "summer", draw: <Tree fill={C.green} /> },
  { name: "fall", draw: <Tree fill="#e8892c" leaves /> },
  { name: "winter", draw: <Tree bare /> },
];

function Cycle({ v }: { v: Of<"cycle"> }) {
  const stages = v.of === "seasons" ? SEASONS : CYCLES[v.of];
  const shown = stages.filter((_, i) => i !== v.hide).map((s) => s.name);
  return (
    <Svg w={408} h={112} scale={1.2} label={`${v.of === "seasons" ? "The seasons" : "The steps of a life cycle"}, one after another in a circle: ${joinWords(shown)}.${v.hide === undefined ? "" : ` Step ${v.hide + 1} is missing.`}`}>
      {stages.map((stage, i) => {
        const x = 48 + i * 104;
        return (
          <g key={stage.name}>
            {i < 3 && <Arrow from={[x + 40, 42]} to={[x + 63, 42]} color={C.gray} />}
            {i === v.hide ? <Ask x={x} y={42} r={20} /> : (
              <>
                {stage.name === "frog" ? <Portrait name="frog" x={x} y={42} /> : <g transform={`translate(${x} 42)`}>{stage.draw}</g>}
                <T x={x} y={80} size={14}>{stage.name}</T>
              </>
            )}
          </g>
        );
      })}
      <Arrow from={[360, 96]} to={[48, 96]} color={C.gray} />
    </Svg>
  );
}

const LIVING: Record<string, ReactNode> = {
  grass: <g stroke={C.green} strokeWidth={5} strokeLinecap="round" fill="none"><path d="M-20 20Q-20 0 -26 -10M-10 20Q-10 -8 -13 -20M0 20Q0 -8 4 -22M10 20Q10 0 18 -14M20 20Q20 6 27 -4" /></g>,
  plants: <g><path d="M0 22V-10" stroke={C.greenDark} strokeWidth={5} /><Leaf x={0} y={12} a={-24} s={0.75} /><Leaf x={0} y={4} a={204} s={0.75} /><Flower x={0} y={-12} s={0.6} /></g>,
  seeds: <g fill={C.brown} stroke={C.brownDark} strokeWidth={1.5}>{[[-14, 8, 20], [0, 12, -30], [14, 8, 10], [-7, -4, -10], [8, -5, 40]].map(([x, y, a], i) => <ellipse key={i} cx={x} cy={y} rx={8} ry={5} transform={`rotate(${a} ${x} ${y})`} />)}</g>,
  mouse: <g><path d="M-22 8Q-34 12 -32 -2" stroke={C.gray} strokeWidth={3} fill="none" strokeLinecap="round" /><path d="M-24 14Q-24 -10 2 -10Q18 -10 30 10Q30 15 24 15H-22z" fill={C.gray} /><circle cx={9} cy={-10} r={8} fill={C.graySoft} stroke={C.gray} strokeWidth={2.5} /><circle cx={18} cy={3} r={2} /></g>,
  snake: <path d="M-30 14Q-20 -4 -10 8T10 8T22 -8" stroke={C.greenDark} strokeWidth={9} fill="none" strokeLinecap="round" />,
  hawk: <g><path d="M0 -2C-10 -20 -26 -18 -36 -6C-24 -8 -12 0 -4 10zM0 -2C10 -20 26 -18 36 -6C24 -8 12 0 4 10z" fill={C.brown} /><ellipse cx={0} cy={4} rx={7} ry={14} fill={C.brownDark} /><path d="M-6 16L0 26L6 16z" fill={C.brown} /><circle cx={0} cy={-11} r={6} fill="#f4e3cd" /><path d="M-2 -8L0 -3L2 -8z" fill={C.sun} /></g>,
};
const LIVING_ART: Record<string, string> = { rabbit: "bunny", fox: "fox", owl: "owl" };

function Chain({ v }: { v: Of<"chain"> }) {
  return (
    <Svg w={v.items.length * 100} h={88} label={`A food chain. Arrows go from ${v.items.map((item) => (item === "?" ? "a missing part" : item)).join(" to ")}.`}>
      {v.items.map((item, i) => {
        const x = 50 + i * 100;
        return (
          <g key={i}>
            {i > 0 && <Arrow from={[x - 63, 36]} to={[x - 36, 36]} color={C.coral} width={3.5} />}
            {item === "?" ? <Ask x={x} y={36} r={18} /> : LIVING_ART[item] ? <Portrait name={LIVING_ART[item]} x={x} y={36} /> : <g transform={`translate(${x} 38)`}>{LIVING[item]}</g>}
            {item !== "?" && <T x={x} y={78}>{item}</T>}
          </g>
        );
      })}
    </Svg>
  );
}

/* ---------- light, sky, moon and planets ---------- */

function Shadow({ v }: { v: Of<"shadow"> }) {
  const ray = (x1: number, y1: number, x2: number, y2: number, key?: number) => <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.sun} strokeWidth={3} strokeDasharray="7 6" strokeLinecap="round" />;
  if (v.scene === "torch") return (
    <Svg w={260} h={104} label="A flashlight on the left shines its light on a ball in the middle.">
      <path d="M62 40L230 12V92L62 62z" fill="#fff4c7" />
      <path d="M8 40H42L60 30V72L42 62H8z" fill={C.blue} />
      <rect x={58} y={30} width={6} height={42} rx={2} fill={C.ink} />
      <path d="M150 28A24 24 0 0 0 150 76" fill={C.coralSoft} />
      <circle cx={150} cy={52} r={24} fill={C.coral} />
      <path d="M150 28a24 24 0 0 0 0 48a34 34 0 0 1 0 -48z" fill={C.coralSoft} />
    </Svg>
  );
  if (v.scene === "lamp") return (
    <Svg w={280} h={120} label="A lamp on the left, a hand in the middle, and a wall on the right.">
      <rect x={262} y={4} width={14} height={112} rx={3} fill={C.graySoft} />
      {ray(48, 48, 256, 14)}{ray(48, 58, 256, 96)}
      <path d="M22 40H50L58 66H14z" fill={C.sun} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
      <path d="M36 66V106M20 108H52" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <g fill="#c98f63">
        <rect x={150} y={52} width={26} height={30} rx={9} />
        {range(4).map((i) => <rect key={i} x={150 + i * 6.7} y={[36, 31, 32, 38][i]} width={5.8} height={30} rx={3} />)}
        <path d="M152 70L141 58" stroke="#c98f63" strokeWidth={6} strokeLinecap="round" />
        <rect x={155} y={78} width={16} height={30} rx={4} />
      </g>
      <T x={36} y={16} size={13}>lamp</T><T x={240} y={110} size={13}>wall</T>
      <Arrow from={[134, 98]} to={[86, 98]} color={C.coral} />
    </Svg>
  );
  if (v.scene === "all-day") return (
    <Svg w={280} h={120} label="A tree with the sun in three places: low in the morning, high at noon, and low in the evening.">
      <path d="M36 84Q140 -52 244 84" fill="none" stroke={C.sun} strokeWidth={2.5} strokeDasharray="4 7" />
      <Sun x={36} y={74} r={12} /><Sun x={140} y={18} r={12} /><Sun x={244} y={74} r={12} />
      <Ground w={280} y={104} />
      <g transform="translate(140 84) scale(.85)"><Tree fill={C.green} /></g>
      <T x={78} y={82} size={12} fill={C.soft}>morning</T><T x={176} y={20} size={12} fill={C.soft}>noon</T><T x={202} y={82} size={12} fill={C.soft}>evening</T>
    </Svg>
  );
  const high = v.scene === "high-sun";
  return (
    <Svg w={260} h={132} label={high ? "The sun is high overhead, right above a child." : "The sun is low in the sky behind a child."}>
      <Sun x={high ? 124 : 34} y={high ? 20 : 50} r={14} />
      {high ? <>{ray(112, 44, 104, 112)}{ray(142, 44, 158, 112)}</> : <>{ray(60, 50, 118, 62)}{ray(60, 62, 116, 86)}</>}
      <Ground w={260} y={118} />
      <Person x={132} y={120} />
    </Svg>
  );
}

/** The moon as we see it. 0 is new, 0.25 first quarter, 0.5 full, 0.75 last quarter. */
function MoonFace({ x, y, r, p }: { x: number; y: number; r: number; p: number }) {
  const waxing = p <= 0.5;
  const k = Math.cos(2 * Math.PI * p);
  const lit = k < 0;
  const outer = waxing ? 1 : 0;
  // The edge between light and dark is half of an ellipse.
  const inner = lit ? outer : 1 - outer;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#3a4274" stroke="#56609a" strokeWidth={1.5} />
      {p > 0.01 && <path d={`M${x} ${y - r}A${r} ${r} 0 0 ${outer} ${x} ${y + r}A${Math.abs(k) * r} ${r} 0 0 ${inner} ${x} ${y - r}z`} fill="#f6f0d8" />}
    </g>
  );
}

const Stars = ({ at }: { at: [number, number][] }) => <g fill="#dfe6ff">{at.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 1.1 : 1.8} />)}</g>;

function Moon({ v }: { v: Of<"moon"> }) {
  const one = v.phases.length === 1;
  const step = one ? 150 : v.phases.length > 6 ? 46 : 64;
  const r = one ? 38 : v.phases.length > 6 ? 17 : 22;
  const w = Math.max(150, step * (v.phases.length + (v.ask ? 1 : 0)) + (one ? 0 : 12));
  const h = one ? 104 : 72;
  return (
    <Svg w={w} h={h} label={one ? "The moon in the night sky." : `The moon on ${v.phases.length} different nights, in order from left to right.${v.ask ? " What comes next is not shown." : ""}`}>
      <rect width={w} height={h} rx={12} fill={C.night} />
      <Stars at={[[14, 14], [w - 16, 20], [w - 26, h - 12], [22, h - 16], [w / 2 + 8, 7]]} />
      {v.phases.map((p, i) => <MoonFace key={i} x={one ? w / 2 : 6 + step * (i + 0.5)} y={h / 2} r={r} p={p} />)}
      {v.ask && <Ask x={6 + step * (v.phases.length + 0.5)} y={h / 2} r={16} />}
    </Svg>
  );
}

function Earth({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 30})`}>
      <circle r={30} fill={C.water} />
      <g fill={C.green}>
        <path d="M-22 -16Q-10 -27 -2 -22Q2 -12 -8 -8Q-10 0 -17 -3Q-25 -6 -22 -16z" />
        <path d="M-10 3Q0 2 2 9Q-2 20 -7 22Q-12 14 -10 3z" />
        <path d="M10 -18Q22 -20 26 -10Q28 0 22 0Q24 12 16 15Q10 8 12 0Q6 -6 10 -18z" />
      </g>
    </g>
  );
}

function MoonOrbit({ v }: { v: Of<"moon-orbit"> }) {
  // Seen from the side of space: the sun is on the left, so every left half is lit.
  const cx = 196; const cy = 74;
  const a = Math.PI + v.at * 2 * Math.PI;
  const mx = cx + Math.cos(a) * 62; const my = cy + Math.sin(a) * 50;
  const name = (n: "Sun" | "Earth" | "Moon", x: number, y: number) => (v.hide === n ? <Ask x={x} y={y} r={11} /> : <text x={x} y={y} fill={C.white} fontSize={13} textAnchor="middle" dominantBaseline="central" stroke={C.night} strokeWidth={4} paintOrder="stroke">{n}</text>);
  return (
    <Svg w={290} h={148} label={`${v.hide === "Sun" ? "A glowing ball" : "The Sun"} on the left shines on ${v.hide === "Earth" ? "a ball" : "Earth"} and ${v.hide === "Moon" ? "a smaller ball" : "the Moon"}. The small ball's path goes around the bigger one. The sides facing left are lit.`}>
      <rect width={290} height={148} rx={12} fill={C.night} />
      <Sun x={38} y={62} r={18} />
      {name("Sun", 38, 106)}
      {[44, 66, 88].map((y) => <Arrow key={y} from={[78, y]} to={[106, y]} color={C.sun} width={2} />)}
      <ellipse cx={cx} cy={cy} rx={62} ry={50} fill="none" stroke="#8e97cf" strokeWidth={2} strokeDasharray="5 6" />
      <Earth x={cx} y={cy} r={20} />
      <path d={`M${cx} ${cy - 20}a20 20 0 0 1 0 40z`} fill={C.night} opacity={0.6} />
      {name("Earth", cx, cy + 32)}
      <circle cx={mx} cy={my} r={10} fill="#3a4274" stroke="#8e97cf" strokeWidth={1} />
      <path d={`M${mx} ${my - 10}a10 10 0 0 0 0 20z`} fill="#f6f0d8" />
      {name("Moon", v.at === 0 ? mx : mx + 32, v.at === 0 ? my + 22 : my - 4)}
    </Svg>
  );
}

const PLANETS = [
  { name: "Mercury", r: 5, fill: "#a7a4a8" }, { name: "Venus", r: 8.5, fill: "#e9c07a" }, { name: "Earth", r: 9, fill: C.water }, { name: "Mars", r: 6.5, fill: "#d4552a" },
  { name: "Jupiter", r: 25, fill: "#d9a877" }, { name: "Saturn", r: 20, fill: "#e6cd92" }, { name: "Uranus", r: 14, fill: "#a5dfe6" }, { name: "Neptune", r: 13.5, fill: "#4a6ee0" },
];
const PLANET_X = [74, 105, 139, 171, 220, 294, 352, 394];

function Solar({ v }: { v: Of<"solar"> }) {
  // Names stay off when the question asks for one, so nothing can be ruled out by reading.
  const named = (n: string) => (v.point ? v.point.includes(n) : !v.ask);
  return (
    <Svg w={420} h={112} scale={1.15} label={v.ask === "Sun" ? "The planets in a row beside one very large, bright ball marked with a question mark." : `The planets in order from the Sun, not to scale.${v.ask ? " One place is marked with a question mark." : ` ${joinWords(v.point ?? PLANETS.map((p) => p.name))} ${v.point?.length === 1 ? "is" : "are"} named.`}`}>
      <rect width={420} height={112} rx={12} fill={C.night} />
      <path d="M0 12A12 12 0 0 1 12 0H30A74 74 0 0 1 30 112H12A12 12 0 0 1 0 100z" fill={C.sun} />
      {PLANETS.map((p, i) => <path key={p.name} d={`M${PLANET_X[i] - 14} 4Q${PLANET_X[i] + 14} 56 ${PLANET_X[i] - 14} 108`} fill="none" stroke="#434c86" strokeWidth={1.2} />)}
      {PLANETS.map((p, i) => (
        <g key={p.name}>
          {p.name === "Saturn" && <ellipse cx={PLANET_X[i]} cy={56} rx={34} ry={8} fill="none" stroke="#cbb27a" strokeWidth={4.5} transform={`rotate(-14 ${PLANET_X[i]} 56)`} />}
          {p.name === "Earth" ? <Earth x={PLANET_X[i]} y={56} r={p.r} /> : <circle cx={PLANET_X[i]} cy={56} r={p.r} fill={p.fill} />}
          {p.name === "Jupiter" && <g stroke="#b77f4f" strokeWidth={3.5}><path d="M197 48H243M196 60H244M201 70H239" /></g>}
          {p.name === "Saturn" && <path d={`M${PLANET_X[i] - 33} 64A34 8 -14 0 0 ${PLANET_X[i] + 33} 48`} fill="none" stroke="#cbb27a" strokeWidth={4.5} />}
          {v.ask === p.name && <Ask x={PLANET_X[i]} y={98} r={11} />}
          {named(p.name) && <T x={PLANET_X[i]} y={i % 2 ? 12 : 100} size={11.5} fill={C.white}>{p.name}</T>}
        </g>
      ))}
      {v.ask === "Sun" ? <Ask x={25} y={56} r={14} /> : <T x={24} y={56} size={14}>Sun</T>}
    </Svg>
  );
}

function EarthLight({ v }: { v: Of<"earth-light"> }) {
  const tilt = v.mode === "tilt";
  return (
    <Svg w={280} h={128} label={tilt ? "Earth is tilted. The top part, marked with a question mark, leans toward the Sun." : "The Sun shines on one side of Earth. The other side is dark."}>
      <rect width={280} height={128} rx={12} fill={C.night} />
      <Sun x={44} y={64} r={20} />
      {[34, 64, 94].map((y) => <Arrow key={y} from={[88, y]} to={[126, y]} color={C.sun} width={2.5} />)}
      <g transform={tilt ? "rotate(-23 200 64)" : undefined}>
        <line x1={200} y1={8} x2={200} y2={120} stroke="#dfe6ff" strokeWidth={2.5} strokeLinecap="round" strokeDasharray="5 5" />
        <Earth x={200} y={64} r={42} />
        {tilt && <line x1={158} y1={64} x2={242} y2={64} stroke={C.white} strokeWidth={2} />}
      </g>
      <path d="M200 22a42 42 0 0 1 0 84z" fill={C.night} opacity={0.72} />
      {tilt && <Ask x={174} y={40} r={11} />}
    </Svg>
  );
}

function Sky({ v }: { v: Of<"sky"> }) {
  const night = v.scene === "night"; const storm = v.scene === "lightning";
  const low = v.scene === "sunrise" || v.scene === "sunset";
  return (
    <Svg w={260} h={128} label={low ? "The sun low in the sky, close to the ground." : "A picture of the sky above green hills."}>
      <clipPath id={`sky-${v.scene}`}><rect width={260} height={128} rx={12} /></clipPath>
      <g clipPath={`url(#sky-${v.scene})`}>
        <rect width={260} height={128} fill={night ? C.night : storm ? "#6d7599" : low ? "#ffe0b8" : "#cfe8fb"} />
        {low && <Sun x={130} y={92} r={24} />}
        {v.scene === "rainbow" && ["#e5484d", "#f59e2b", "#ffd43b", "#3fbf6b", "#3e8be8", "#7a5bd6"].map((c, i) => <circle key={c} cx={130} cy={122} r={98 - i * 8} fill="none" stroke={c} strokeWidth={8.5} />)}
        {v.scene === "clouds" && <><Cloud x={60} y={36} s={1.2} fill={C.white} /><Cloud x={150} y={56} s={1.5} fill={C.white} /><Cloud x={222} y={28} s={0.9} fill={C.white} /></>}
        {storm && <><Cloud x={98} y={34} s={1.6} fill="#454c70" /><Cloud x={160} y={34} s={1.6} fill="#454c70" /><path d="M136 48L116 82H132L122 110L154 72H138L150 48z" fill={C.sun} /></>}
        {night && [[24, 20], [52, 52], [80, 16], [110, 42], [138, 14], [164, 56], [186, 24], [214, 48], [238, 18], [36, 80], [92, 74], [226, 78]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y}) scale(${i % 3 ? 0.7 : 1})`} d="M0 -7L1.8 -1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8 -1.8z" fill="#fff3bf" />)}
        <path d="M0 106Q60 84 130 102T260 98V128H0z" fill={night ? "#10402c" : storm ? "#3e7d57" : C.green} />
      </g>
    </Svg>
  );
}

/* ---------- weather and tools ---------- */

const F_LOW = 40; const F_HIGH = 100;
function Tube({ x, value, label }: { x: number; value?: number; label?: string }) {
  const y = (f: number) => 96 - ((f - F_LOW) / (F_HIGH - F_LOW)) * 80;
  return (
    <g>
      <path d={`M${x - 8} 100V18a8 8 0 0 1 16 0V100a15 15 0 1 1 -16 0z`} fill={C.white} stroke={C.ink} strokeWidth={2.5} />
      <circle cx={x} cy={112} r={10} fill={C.coral} />
      <path d={`M${x} 112V${y(value ?? 72)}`} stroke={C.coral} strokeWidth={7} strokeLinecap="round" />
      {range(7).map((i) => <g key={i}><line x1={x + 12} x2={x + (i % 2 ? 17 : 21)} y1={y(40 + i * 10)} y2={y(40 + i * 10)} stroke={C.ink} strokeWidth={1.8} />{i % 2 === 0 && <T x={x + 25} y={y(40 + i * 10)} size={11} anchor="start" fill={C.soft}>{40 + i * 10}°</T>}</g>)}
      {label && <T x={x} y={138} size={14}>{label}</T>}
    </g>
  );
}

function Thermometers({ v }: { v: Of<"thermometers"> }) {
  return (
    <Svg w={v.readings.length * 110} h={148} scale={1.1} label={`Thermometers. ${v.readings.map((r) => `${r.label}: ${r.value} degrees`).join(". ")}.`}>
      {v.readings.map((r, i) => <Tube key={r.label} x={44 + i * 110} value={r.value} label={r.label} />)}
    </Svg>
  );
}

function Tool({ v }: { v: Of<"tool"> }) {
  const label = "A picture of the tool the question is about.";
  switch (v.name) {
    case "thermometer": return <Svg w={110} h={130} label={label}><Tube x={44} /></Svg>;
    case "rain-gauge": return (
      <Svg w={150} h={128} label={label}>
        <path d="M44 14H106L96 32V116H54V32z" fill={C.white} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
        <rect x={56} y={78} width={38} height={36} fill={C.water} />
        {range(6).map((i) => <line key={i} x1={i % 2 ? 84 : 78} x2={95} y1={42 + i * 13} y2={42 + i * 13} stroke={C.ink} strokeWidth={2} />)}
        {[[22, 14], [32, 38], [124, 24], [134, 50], [16, 62]].map(([x, y], i) => <path key={i} d={`M${x} ${y}q6 9 0 13q-6 -4 0 -13z`} fill={C.water} />)}
      </Svg>
    );
    case "wind-vane": return (
      <Svg w={170} h={128} label={label}>
        <path d="M85 122V30" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <path d="M24 34H140" stroke={C.coral} strokeWidth={6} strokeLinecap="round" />
        <path d="M158 34L134 20V48zM14 20H40L50 34L40 48H14L24 34z" fill={C.coral} />
        <path d="M52 82H118" stroke={C.ink} strokeWidth={3} /><path d="M70 92L100 72" stroke={C.ink} strokeWidth={3} />
        <T x={42} y={82}>W</T><T x={128} y={82}>E</T><T x={108} y={66}>N</T><T x={62} y={98}>S</T>
      </Svg>
    );
    case "anemometer": return (
      <Svg w={170} h={128} label={label}>
        <path d="M85 120V40M56 122H114" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <path d="M30 32L140 44M58 52L116 24" stroke={C.gray} strokeWidth={4} strokeLinecap="round" />
        <circle cx={85} cy={38} r={7} fill={C.ink} />
        {[[24, 31, 0], [146, 45, 180], [52, 56, 0], [122, 21, 180]].map(([x, y, a], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><path d="M0 -13A13 13 0 0 0 0 13z" fill={C.blue} /><ellipse rx={4} ry={13} fill={C.blueSoft} /></g>)}
      </Svg>
    );
    case "compass": return (
      <Svg w={130} h={128} label={label}>
        <circle cx={65} cy={64} r={56} fill="#d9a441" /><circle cx={65} cy={64} r={47} fill={C.white} />
        {range(16).map((i) => <line key={i} x1={65} x2={65} y1={20} y2={i % 4 ? 25 : 29} stroke={C.gray} strokeWidth={2} transform={`rotate(${i * 22.5} 65 64)`} />)}
        <g transform="rotate(28 65 64)"><path d="M65 28L73 64H57z" fill={C.coral} /><path d="M65 100L73 64H57z" fill={C.graySoft} stroke={C.gray} strokeWidth={1} /></g>
        <circle cx={65} cy={64} r={5} fill={C.ink} />
      </Svg>
    );
    case "balance": return (
      <Svg w={210} h={122} label={label}>
        <path d="M105 112V26M74 114H136" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <path d="M38 30H172" stroke={C.brown} strokeWidth={6} strokeLinecap="round" />
        <path d="M38 30L18 74M38 30L58 74M172 30L152 74M172 30L192 74" stroke={C.gray} strokeWidth={2} />
        <path d="M12 74H64Q56 90 38 90T12 74zM146 74H198Q190 90 172 90T146 74z" fill={C.blueSoft} stroke={C.blue} strokeWidth={2} />
      </Svg>
    );
    case "scale": return (
      <Svg w={150} h={122} label={label}>
        <path d="M22 22H128L118 36H32z" fill={C.blueSoft} stroke={C.blue} strokeWidth={2} strokeLinejoin="round" />
        <path d="M44 36H106L124 114H26z" fill={C.blue} />
        <circle cx={75} cy={76} r={27} fill={C.white} />
        {range(12).map((i) => <line key={i} x1={75} x2={75} y1={53} y2={58} stroke={C.ink} strokeWidth={2} transform={`rotate(${i * 30} 75 76)`} />)}
        <path d="M75 76L88 62" stroke={C.coral} strokeWidth={3.5} strokeLinecap="round" /><circle cx={75} cy={76} r={3.5} />
      </Svg>
    );
  }
}

function RainIcon({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><Cloud x={0} y={-6} s={0.95} fill={C.gray} />{[-12, 0, 12].map((d) => <path key={d} d={`M${d + 2} 10L${d - 3} 21`} stroke={C.water} strokeWidth={3.5} strokeLinecap="round" />)}</g>;
}

function WeatherDays({ v }: { v: Of<"weather-days"> }) {
  return (
    <Svg w={v.days.length * 104} h={94} label={v.days.map((d) => `${d.name}: ${d.sky === "sun" ? "sun" : "rain"}`).join(". ") + "."}>
      {v.days.map((d, i) => (
        <g key={d.name}>
          <rect x={i * 104 + 4} y={2} width={96} height={90} rx={12} fill={C.bluePale} stroke={C.blueSoft} strokeWidth={2} />
          <T x={i * 104 + 52} y={18} size={13}>{d.name}</T>
          {d.sky === "sun" ? <Sun x={i * 104 + 52} y={57} r={16} /> : <RainIcon x={i * 104 + 52} y={56} />}
        </g>
      ))}
    </Svg>
  );
}

function RainWeeks({ v }: { v: Of<"rain-weeks"> }) {
  return (
    <Svg w={330} h={v.rows.length * 46} label={v.rows.map((r) => `${r.label}: ${r.n} rainy ${r.n === 1 ? "day" : "days"}`).join(". ") + "."}>
      {v.rows.map((r, i) => (
        <g key={r.label}>
          <T x={78} y={i * 46 + 23} anchor="end" size={14}>{r.label}</T>
          {range(7).map((d) => <g key={d}><rect x={90 + d * 34} y={i * 46 + 6} width={30} height={34} rx={6} fill={C.white} stroke={C.line} strokeWidth={1.5} />{d < r.n && <RainIcon x={105 + d * 34} y={i * 46 + 22} s={0.48} />}</g>)}
        </g>
      ))}
    </Svg>
  );
}

/* ---------- matter and water ---------- */

function Particles({ v }: { v: Of<"particles"> }) {
  const spots = {
    solid: range(25).map((i) => [14 + (i % 5) * 14, 76 - Math.floor(i / 5) * 13]),
    liquid: [[12, 77], [27, 74], [43, 78], [58, 74], [73, 77], [15, 61], [33, 58], [50, 62], [68, 59], [10, 46], [25, 43], [44, 46], [60, 43], [75, 45]],
    gas: [[16, 20], [58, 14], [38, 42], [72, 48], [18, 66], [54, 74]],
  };
  return (
    <Svg w={v.show.length * 110} h={v.names ? 114 : 94} label={v.names ? `Boxes of tiny dots for a ${joinWords(v.show)}.` : "A box of tiny dots, lined up in rows."}>
      {v.show.map((state, i) => (
        <g key={state} transform={`translate(${i * 110 + 12} 2)`}>
          <rect width={86} height={88} rx={8} fill={C.bluePale} stroke={C.blueSoft} strokeWidth={2.5} />
          {spots[state].map(([x, y], j) => <circle key={j} cx={x} cy={y} r={6.3} fill={C.blue} />)}
          {v.names && <T x={43} y={102}>{state}</T>}
        </g>
      ))}
    </Svg>
  );
}

function Mass({ v }: { v: Of<"mass"> }) {
  return (
    <Svg w={330} h={104} label={`${v.parts[0]} of salt and ${v.parts[1]} of water go into one glass. The total is not known yet.`}>
      <path d="M20 74Q50 26 80 74z" fill={C.white} stroke={C.gray} strokeWidth={2.5} />
      {[[40, 66], [50, 54], [60, 66], [50, 66]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.6} fill={C.gray} />)}
      <T x={50} y={90}>{v.parts[0]}</T><T x={94} y={54} size={22}>+</T>
      <rect x={118} y={40} width={44} height={36} fill={C.waterSoft} /><path d="M116 18L120 78H160L164 18" fill="none" stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
      <T x={140} y={90}>{v.parts[1]}</T><T x={194} y={54} size={22}>=</T>
      <rect x={226} y={36} width={44} height={40} fill={C.waterSoft} /><path d="M224 18L228 78H268L272 18" fill="none" stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
      <Ask x={300} y={54} r={15} />
    </Svg>
  );
}

function WaterCycle({ v }: { v: Of<"water-cycle"> }) {
  const at: Record<string, [number, number]> = { evaporation: [226, 66], condensation: [150, 26], precipitation: [66, 66], collection: [104, 134], plants: [118, 76] };
  return (
    <Svg w={300} h={156} scale={1.2} label={`Water moving between the sea, the sky and the land, shown with arrows that go around.${v.ask ? " One part is marked with a question mark." : ""}`}>
      <clipPath id="water-cycle"><rect width={300} height={156} rx={12} /></clipPath>
      <g clipPath="url(#water-cycle)">
        <rect width={300} height={156} fill="#e6f3fe" />
        <path d="M0 78L30 52L62 86L96 100Q150 108 176 120V156H0z" fill={C.green} />
        <path d="M0 124Q90 126 176 142V156H0z" fill="#c9a27e" />
        <path d="M168 118Q236 112 300 114V156H172z" fill={C.water} />
        <path d="M60 86Q104 96 116 106T174 122" stroke={C.water} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
      <Cloud x={62} y={32} s={1.05} fill={C.gray} /><Cloud x={158} y={31} s={1.05} fill={C.white} />
      {[42, 58, 74, 86].map((x, i) => <path key={x} d={`M${x} 46l-4 ${i % 2 ? 12 : 16}`} stroke={C.blue} strokeWidth={3} strokeLinecap="round" />)}
      {v.ask === "sun" ? <Ask x={270} y={28} r={17} /> : <Sun x={270} y={26} r={14} />}
      <Arrow from={[204, 108]} to={[196, 48]} color={C.blue} bend={-0.15} width={3.5} /><Arrow from={[244, 108]} to={[214, 44]} color={C.blue} bend={-0.15} width={3.5} />
      <Arrow from={[130, 26]} to={[100, 27]} color={C.blue} width={3.5} />
      {(v.ask === "plants" || v.ask === "collection") && <g><path d="M134 116V92" stroke={C.brown} strokeWidth={5} /><circle cx={134} cy={86} r={13} fill={C.greenDark} /></g>}
      {v.ask === "plants" && <Arrow from={[136, 70]} to={[142, 46]} color={C.blue} />}
      {v.ask === "collection" && <Arrow from={[72, 104]} to={[72, 142]} color={C.blue} width={3.5} />}
      {v.ask && v.ask !== "sun" && <Ask x={at[v.ask][0] + (v.ask === "precipitation" ? 40 : v.ask === "evaporation" ? 8 : 0)} y={at[v.ask][1]} r={13} />}
    </Svg>
  );
}

function ColdGlass() {
  return (
    <Svg w={190} h={128} label="A glass of ice water on a warm day. Drops of water are on the outside of the glass.">
      <Sun x={164} y={24} r={13} />
      <path d="M50 34L58 112H112L120 34z" fill={C.waterSoft} />
      {[[62, 40], [86, 46], [72, 62]].map(([x, y], i) => <rect key={i} x={x} y={y} width={19} height={18} rx={4} fill={C.white} stroke={C.water} strokeWidth={2} transform={`rotate(${i * 14 - 10} ${x} ${y})`} />)}
      <path d="M46 14L56 114H114L124 14" fill="none" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      {[[46, 46], [51, 76], [49, 62], [122, 50], [118, 72], [116, 96], [54, 98]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 7}q7 10 0 14q-7 -4 0 -14z`} fill={C.blue} />)}
      <path d="M20 120H172" stroke={C.brown} strokeWidth={7} strokeLinecap="round" />
    </Svg>
  );
}

/* ---------- magnets, pushes and pulls ---------- */

function Magnet({ x, y, poles }: { x: number; y: number; poles: string }) {
  const tone = (p: string) => (p === "N" ? C.coral : p === "S" ? C.blue : C.gray);
  return (
    <g>
      {[0, 1].map((i) => <g key={i}><rect x={x + i * 48} y={y} width={48} height={34} rx={4} fill={tone(poles[i])} />{poles[i] === "?" ? <Ask x={x + 24 + i * 48} y={y + 17} r={11} /> : <T x={x + 24 + i * 48} y={y + 18} size={19} fill={C.white} weight={800}>{poles[i]}</T>}</g>)}
    </g>
  );
}

function Magnets({ v }: { v: Of<"magnets"> }) {
  if (!v.right) return <Svg w={120} h={50} scale={1.6} label="A bar magnet. Each end is marked with question marks."><Magnet x={12} y={8} poles={v.left} /></Svg>;
  return (
    <Svg w={270} h={v.arrows ? 74 : 52} label={`Two bar magnets end to end. The ends that face each other are ${v.left[1]} and ${v.right[0]}.${v.arrows ? " Arrows show the magnets moving apart." : ""}`}>
      <Magnet x={14} y={8} poles={v.left} /><Magnet x={160} y={8} poles={v.right} />
      {v.arrows && <><Arrow from={[86, 60]} to={[38, 60]} /><Arrow from={[184, 60]} to={[232, 60]} /></>}
    </Svg>
  );
}

function MagnetPull({ v }: { v: Of<"magnet-pull"> }) {
  return (
    <Svg w={230} h={92} label={`A magnet near ${v.object === "can" ? "a soda can" : `a paper clip${v.object === "paper" ? ", with a thin sheet between them" : ""}`}.`}>
      <path d="M94 16H44a30 30 0 0 0 0 60H94V56H46a10 10 0 0 1 0 -20H94z" fill={C.coral} />
      <path d="M78 16H94V36H78zM78 56H94V76H78z" fill={C.graySoft} stroke={C.gray} strokeWidth={1.5} />
      {v.object === "paper" && <path d="M112 6L122 2V88L112 92z" fill={C.white} stroke={C.gray} strokeWidth={2} />}
      {v.object === "can" ? (
        <g><rect x={156} y={14} width={46} height={66} rx={7} fill={C.blue} /><ellipse cx={179} cy={15} rx={21} ry={5} fill={C.graySoft} stroke={C.gray} strokeWidth={1.5} /><path d="M156 40H202V56H156z" fill={C.white} /><T x={179} y={49} size={12}>soda</T></g>
      ) : <path d="M146 40H190a8 8 0 0 1 0 16H150a11 11 0 0 1 0 -22H196a14 14 0 0 1 0 28H160" fill="none" stroke={C.gray} strokeWidth={3.5} strokeLinecap="round" />}
      {v.object === "clip" && range(3).map((i) => <path key={i} d={`M${102 + i * 11} ${30 - i * 2}Q${108 + i * 11} 46 ${102 + i * 11} ${62 + i * 2}`} stroke={C.blueSoft} strokeWidth={3} fill="none" strokeLinecap="round" />)}
    </Svg>
  );
}

function Tug({ v }: { v: Of<"tug"> }) {
  const n = v.left + v.right;
  const w = n * 38 + 90;
  const mid = v.left * 38 + 45;
  return (
    <Svg w={w} h={84} label={`A rope with ${v.left} ${v.left === 1 ? "child" : "children"} pulling left and ${v.right} pulling right.`}>
      <Ground w={w} y={76} h={8} />
      {range(v.left).map((i) => <Person key={i} x={26 + i * 38} y={77} reach={0.55} color={C.blue} />)}
      {range(v.right).map((i) => <Person key={i} x={mid + 50 + i * 38} y={77} reach={-0.55} color={C.coral} />)}
      <path d={`M10 41H${w - 8}`} stroke={C.brown} strokeWidth={5} strokeLinecap="round" />
      <path d={`M${mid - 6} 38h12v22l-6 -6l-6 6z`} fill={C.sun} stroke={C.ink} strokeWidth={1.5} />
    </Svg>
  );
}

const Crate = ({ x, y, s = 26 }: { x: number; y: number; s?: number }) => <g><rect x={x} y={y} width={s} height={s} rx={2} fill="#c99462" stroke={C.brownDark} strokeWidth={1.8} /><path d={`M${x} ${y + s / 2}h${s}`} stroke={C.brownDark} strokeWidth={1.3} /></g>;

function Cart({ x, y, boxes, label }: { x: number; y: number; boxes: number; label: string }) {
  return (
    <g>
      {range(boxes).map((i) => <Crate key={i} x={x + 12 + (i % 3) * 22} y={y - 22 - Math.floor(i / 3) * 21} s={20} />)}
      <path d={`M${x} ${y - 24}L${x + 8} ${y}H${x + 82}`} stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x + 24} cy={y + 9} r={7} /><circle cx={x + 68} cy={y + 9} r={7} />
      <Arrow from={[x - 42, y - 12]} to={[x - 6, y - 12]} color={C.coral} width={4} />
      <T x={x + 46} y={y + 28} size={13}>{label}</T>
    </g>
  );
}

function Push({ v }: { v: Of<"push"> }) {
  switch (v.scene) {
    case "both-sides": return (
      <Svg w={250} h={88} label="Two arrows of the same size push on a box from opposite sides.">
        <Crate x={98} y={18} s={54} /><Arrow from={[22, 46]} to={[92, 46]} color={C.blue} width={6} /><Arrow from={[228, 46]} to={[158, 46]} color={C.coral} width={6} /><Ground w={250} y={74} h={10} fill={C.graySoft} />
      </Svg>
    );
    case "carts": case "empty-full": {
      const [a, b] = v.scene === "carts" ? [["A", 2], ["B", 6]] as const : [["empty", 0], ["full", 6]] as const;
      return <Svg w={300} h={92} label={`Two carts get the same push. ${v.scene === "carts" ? "Cart A has 2 boxes. Cart B has 6 boxes." : "One is empty and one is full."}`}><Cart x={50} y={56} boxes={a[1]} label={a[0]} /><Cart x={204} y={56} boxes={b[1]} label={b[0]} /></Svg>;
    }
    case "ramps": return (
      <Svg w={300} h={104} label="Two sleds at the top of two hills. One hill is steep and one is gentle.">
        <path d="M14 14L74 92H14z" fill={C.blueSoft} /><path d="M126 56L290 92H126z" fill={C.blueSoft} />
        {[[30, 34, 52], [152, 60, 12.5]].map(([x, y, a], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><path d="M-14 -3H14Q20 -3 20 -9" stroke={C.coral} strokeWidth={4.5} fill="none" strokeLinecap="round" /><rect x={-11} y={-13} width={20} height={9} rx={3} fill={C.blue} /></g>)}
        <T x={96} y={46} size={13}>steep</T><T x={226} y={52} size={13}>gentle</T>
      </Svg>
    );
    case "surfaces": return (
      <Svg w={280} h={98} label="The same ball rolls on a wood floor and on carpet.">
        <rect x={0} y={26} width={210} height={12} rx={2} fill="#c99462" />{range(4).map((i) => <line key={i} x1={42 + i * 42} x2={42 + i * 42} y1={26} y2={38} stroke={C.brownDark} strokeWidth={1.5} />)}
        <rect x={0} y={80} width={210} height={12} rx={2} fill={C.violet} /><path d={range(35).map((i) => `M${4 + i * 6} 80v-6`).join("")} stroke={C.violet} strokeWidth={2.5} strokeLinecap="round" />
        <circle cx={16} cy={15} r={10} fill={C.coral} /><circle cx={16} cy={65} r={10} fill={C.coral} />
        <T x={218} y={33} size={13} anchor="start">wood</T><T x={218} y={87} size={13} anchor="start">carpet</T>
      </Svg>
    );
    case "drop": return <Svg w={170} h={122} label="A ball falling to the ground."><Ground w={170} y={108} /><Person x={42} y={110} reach={0.9} /><circle cx={94} cy={50} r={11} fill={C.coral} /><Arrow from={[94, 68]} to={[94, 100]} color={C.ink} width={4} /></Svg>;
    case "throw": return <Svg w={170} h={122} label="A child throws a ball up. An arrow shows it coming back down."><Ground w={170} y={108} /><Person x={42} y={110} reach={0.9} /><path d="M76 66V22" stroke={C.gray} strokeWidth={3} strokeDasharray="5 6" strokeLinecap="round" /><circle cx={96} cy={18} r={11} fill={C.coral} /><Arrow from={[114, 24]} to={[114, 88]} color={C.ink} width={4} /></Svg>;
    case "table": return <Svg w={200} h={92} label="A book lying still on a table."><rect x={66} y={20} width={68} height={17} rx={3} fill={C.blue} /><rect x={71} y={24} width={63} height={9} fill={C.white} /><rect x={26} y={38} width={148} height={10} rx={3} fill="#c99462" /><path d="M42 48V88M158 48V88" stroke={C.brownDark} strokeWidth={8} strokeLinecap="round" /></Svg>;
    case "wall": return (
      <Svg w={200} h={112} label="A skater pushes on a wall with both hands.">
        <rect x={164} y={2} width={22} height={100} fill={C.coralSoft} stroke={C.coral} strokeWidth={2} />{range(4).map((i) => <line key={i} x1={164} x2={186} y1={22 + i * 20} y2={22 + i * 20} stroke={C.coral} strokeWidth={2} />)}
        <Person x={132} y={90} s={1.1} reach={1.1} /><circle cx={112} cy={96} r={4.5} /><circle cx={122} cy={96} r={4.5} /><circle cx={128} cy={96} r={4.5} /><circle cx={138} cy={96} r={4.5} /><Ground w={200} y={101} h={8} fill={C.graySoft} />
      </Svg>
    );
  }
}

/* ---------- circuits and heat ---------- */

function Bulb({ x, y, on, bright }: { x: number; y: number; on?: boolean; bright?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {on && range(bright ? 9 : 7).map((i) => { const a = Math.PI + (i * Math.PI) / (bright ? 8 : 6); return <line key={i} x1={Math.cos(a) * 23} y1={-10 + Math.sin(a) * 23} x2={Math.cos(a) * 31} y2={-10 + Math.sin(a) * 31} stroke={C.sun} strokeWidth={3.5} strokeLinecap="round" />; })}
      <path d="M-9 8C-9 0 -17 -3 -17 -12A17 17 0 0 1 17 -12C17 -3 9 0 9 8z" fill={on ? "#ffe27a" : C.white} stroke={C.ink} strokeWidth={2.5} />
      <path d="M-5 8V-6L0 -11L5 -6V8" fill="none" stroke={C.coral} strokeWidth={2} />
      <rect x={-9} y={8} width={18} height={11} rx={2} fill={C.gray} />
    </g>
  );
}

function Circuit({ v }: { v: Of<"circuit"> }) {
  const lit = v.state === "closed"; const two = v.state === "two-batteries";
  const batteries = two ? [80, 128] : [104];
  // When the question asks what the bulb will do, it is drawn unlit with a "?".
  return (
    <Svg w={240} h={148} label={v.point ? "A loop of wire with several parts joined to it. The part the question asks about is marked with a question mark." : `A loop of wire with a battery${two ? ", then a second battery," : ""} a switch and a light bulb.${v.state === "open" ? " The switch is open." : v.state === "gap" ? " There is a gap in the wire." : ""}`}>
      <g transform="translate(0 14)">
      <g fill="none" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
        <path d="M111 46H26V118H78M128 118H214V96" />
        {v.state === "gap" ? <><path d="M129 46H168" /><path d="M192 46H214V66" /><path d="M168 46l5 -5M192 46l-5 5" stroke={C.coral} /></> : <path d="M129 46H214V66" />}
      </g>
      <Bulb x={120} y={28} on={lit} />
      {batteries.map((x) => <g key={x}><rect x={x - (two ? 24 : 26)} y={107} width={two ? 38 : 44} height={22} rx={3} fill={C.blue} /><rect x={x + 6} y={107} width={two ? 10 : 14} height={22} fill={C.sun} /><rect x={x + (two ? 16 : 20)} y={113} width={5} height={10} rx={1.5} fill={C.ink} /><T x={x - 9} y={118.5} size={14} fill={C.white} weight={800}>−</T><T x={x + (two ? 11 : 13)} y={118.5} size={13} weight={800}>+</T></g>)}
      <g transform="translate(214 0)">{/* switch */}
        <rect x={-10} y={66} width={20} height={30} fill={C.white} />
        <circle cy={66} r={4.5} fill={C.ink} /><circle cy={96} r={4.5} fill={C.ink} />
        <line x1={0} y1={96} x2={v.state === "open" ? -20 : 0} y2={v.state === "open" ? 72 : 66} stroke={C.coral} strokeWidth={5} strokeLinecap="round" />
      </g>
      {lit && !v.point && <Arrow from={[58, 74]} to={[96, 74]} color={C.sun} width={3} bend={-0.35} />}
      {v.point === "switch" && <Pointer from={[158, 80]} to={[190, 82]} />}
      {v.point === "battery" && <Pointer from={[104, 78]} to={[104, 104]} />}
      {two && <Ask x={158} y={22} />}
      </g>
    </Svg>
  );
}

const Flame = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0C-16 -4 -14 -20 -5 -28C-5 -20 0 -20 1 -36C14 -26 18 -6 0 0z" fill={C.coral} /><path d="M1 -1C-7 -4 -5 -12 1 -18C8 -11 8 -4 1 -1z" fill={C.sun} /></g>;
const Steam = ({ x, y }: { x: number; y: number }) => <g stroke={C.line} strokeWidth={3.5} fill="none" strokeLinecap="round">{[-14, 0, 14].map((d) => <path key={d} d={`M${x + d} ${y}q-6 -7 0 -14t0 -14`} />)}</g>;

function Heat({ v }: { v: Of<"heat"> }) {
  switch (v.scene) {
    case "spoon": return (
      <Svg w={210} h={120} label="A metal spoon standing in a bowl of hot soup.">
        <path d="M112 74L164 14" stroke={C.gray} strokeWidth={7} strokeLinecap="round" /><Steam x={80} y={50} />
        <ellipse cx={95} cy={64} rx={66} ry={13} fill="#e8892c" /><path d="M29 64A66 13 0 0 0 161 64Q158 112 95 112T29 64z" fill={C.blue} />
      </Svg>
    );
    case "cocoa": return (
      <Svg w={200} h={118} label="A hot cup of cocoa on a table, with cooler air around it.">
        <Steam x={92} y={38} /><path d="M52 46H132V84A18 18 0 0 1 114 102H70A18 18 0 0 1 52 84z" fill={C.coral} /><path d="M132 58h10a13 13 0 0 1 0 26H132" fill="none" stroke={C.coral} strokeWidth={8} /><ellipse cx={92} cy={47} rx={40} ry={7} fill={C.brownDark} />
        <path d="M14 108H186" stroke="#c99462" strokeWidth={9} strokeLinecap="round" /><T x={166} y={26} size={13} fill={C.soft}>cool air</T><T x={92} y={76} fill={C.white} size={15}>hot</T>
      </Svg>
    );
    case "ice-tea": return (
      <Svg w={190} h={118} label="An ice cube floating in a glass of warm tea.">
        <path d="M58 40L65 108H121L128 40z" fill="#d98a3d" /><path d="M54 14L64 110H122L132 14" fill="none" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" /><rect x={78} y={32} width={28} height={26} rx={5} fill={C.waterSoft} stroke={C.water} strokeWidth={2.5} transform="rotate(-8 92 45)" />
        <T x={92} y={46} size={12}>ice</T><T x={93} y={82} size={12} fill={C.white}>warm tea</T>
      </Svg>
    );
    case "stove": return (
      <Svg w={200} h={124} label="A pot of water boiling on a stove burner.">
        <Steam x={96} y={32} /><rect x={48} y={38} width={96} height={52} rx={6} fill={C.gray} /><path d="M144 50H180" stroke={C.ink} strokeWidth={8} strokeLinecap="round" /><rect x={42} y={34} width={108} height={8} rx={4} fill={C.ink} />
        {[[72, 60], [94, 70], [116, 58], [104, 52]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="none" stroke={C.white} strokeWidth={2} />)}
        {[62, 84, 106, 128].map((x) => <Flame key={x} x={x} y={112} s={0.5} />)}<rect x={20} y={112} width={150} height={10} rx={4} fill={C.ink} />
      </Svg>
    );
    case "campfire": return (
      <Svg w={240} h={116} label="A child sits across from a campfire. Heat is shown coming from the fire.">
        <Ground w={240} y={102} /><path d="M34 104L92 92M34 92L92 104" stroke={C.brownDark} strokeWidth={9} strokeLinecap="round" /><Flame x={63} y={96} s={1.6} />
        {range(3).map((i) => <path key={i} d={`M${108 + i * 20} 62q6 -8 0 -16t0 -16`} stroke={C.coral} strokeWidth={3.5} fill="none" strokeLinecap="round" />)}<Person x={196} y={104} />
      </Svg>
    );
  }
}

/* ---------- body and soil ---------- */

function Body({ v }: { v: Of<"body"> }) {
  const spots: Record<Of<"body">["point"], { from: [number, number]; to: [number, number]; label?: string }> = {
    brain: { from: [146, 24], to: [106, 20], label: "brain" }, lungs: { from: [166, 66], to: [111, 80] }, heart: { from: [166, 66], to: [97, 84] },
    stomach: { from: [166, 100], to: [102, 110] }, kidneys: { from: [166, 118], to: [103, 125] }, bones: { from: [166, 66], to: [112, 82] }, blood: { from: [166, 66], to: [97, 84] },
  };
  const bones = v.point === "bones";
  return (
    <Svg w={190} h={158} label={`The upper body, seen from the front. ${v.point === "brain" ? "The brain is labelled." : "One part inside is marked with a question mark."}`}>
      <path d="M92 2C110 2 117 14 116 28C115 38 109 45 104 48V56C124 58 138 64 142 80L148 156H126L124 98L120 156H64L60 98L58 156H36L42 80C46 64 60 58 80 56V48C75 45 69 38 68 28C67 14 74 2 92 2z" fill="#f1d3b8" stroke="#d9b08b" strokeWidth={2} />
      {bones ? (
        <g stroke={C.white} strokeWidth={5} strokeLinecap="round" fill="none">
          <circle cx={92} cy={22} r={16} fill={C.white} stroke="none" /><circle cx={86} cy={22} r={4} fill="#d9b08b" stroke="none" /><circle cx={98} cy={22} r={4} fill="#d9b08b" stroke="none" />
          <path d="M92 44V144" strokeWidth={7} strokeDasharray="6 3.5" strokeLinecap="butt" /><path d="M66 66H118" />{range(4).map((i) => <path key={i} d={`M92 ${74 + i * 10}Q72 ${70 + i * 10} 70 ${84 + i * 10}M92 ${74 + i * 10}Q112 ${70 + i * 10} 114 ${84 + i * 10}`} strokeWidth={4} />)}
          <path d="M70 138Q92 128 114 138Q110 152 92 150T70 138z" fill={C.white} /><path d="M52 76L48 148M132 76L136 148" />
        </g>
      ) : (
        <g>
          <path d="M92 6C104 5 111 12 109 21C108 28 100 30 92 29C84 30 76 28 75 21C73 12 80 5 92 6z" fill="#f29bb0" stroke="#d76e88" strokeWidth={1.8} /><path d="M92 6V28M82 11q4 5 0 9M102 11q-4 5 0 9" stroke="#d76e88" strokeWidth={1.8} fill="none" />
          <path d="M92 48V68" stroke="#b9c3ea" strokeWidth={5} />
          <path d="M88 66C74 66 67 84 68 100C76 104 86 100 88 94zM96 66C110 66 117 84 116 100C108 104 98 100 96 94z" fill="#9fb2f0" stroke="#6f86d8" strokeWidth={1.8} />
          <path d="M96 92C88 86 87 78 92 77C95 76 96 79 96 79C97 76 103 76 103 81C103 86 99 90 96 92z" fill="#d8362f" />
          <path d="M96 104C110 100 113 112 106 118C100 123 90 122 86 117C92 116 97 112 96 104z" fill="#e8a24a" stroke="#b97722" strokeWidth={1.8} />
          <path d="M80 124c-7 -2 -9 10 -2 12c5 1 3 -4 3 -6s2 -5 -1 -6zM104 124c7 -2 9 10 2 12c-5 1 -3 -4 -3 -6s-2 -5 1 -6z" fill="#a4473c" />
          <path d="M78 142q6 -5 9 0t9 0t10 0M80 149q6 -5 9 0t9 0t8 0" stroke="#e58f86" strokeWidth={4.5} fill="none" strokeLinecap="round" />
        </g>
      )}
      <Pointer {...spots[v.point]} />
    </Svg>
  );
}

function Soil({ v }: { v: Of<"soil"> }) {
  const layers = [["#5d3f28", 28], ["#a9774a", 32], ["#c9b8a4", 30], ["#8d93b5", 26]] as const;
  return (
    <Svg w={230} h={144} label="A cut through the ground, with grass on top and layers of soil and rock below. The top layer is marked with a question mark.">
      {range(20).map((i) => <path key={i} d={`M${8 + i * 8.4} 26q-1 -8 ${i % 2 ? 4 : -4} -15`} stroke={C.green} strokeWidth={3} fill="none" strokeLinecap="round" />)}
      {layers.map(([fill, h], i) => { const y = 24 + layers.slice(0, i).reduce((n, l) => n + l[1], 0); return <g key={i}><rect x={2} y={y} width={172} height={h} fill={fill} />{i === v.ask && <Pointer from={[208, y + h / 2]} to={[160, y + h / 2]} />}</g>; })}
      <g fill="#8a7a68">{[[30, 94], [64, 104], [98, 92], [136, 102], [156, 90]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={9} ry={6} />)}</g>
      <g stroke="#f4e3cd" strokeWidth={2} fill="none"><path d="M50 26q-3 12 2 20M96 26q4 10 -2 22M140 26q-4 10 2 18" /></g>
    </Svg>
  );
}

export function SciencePicture({ v }: { v: TopicVisual }) {
  switch (v.kind) {
    case "picture": return <ArtPicture v={v} />;
    case "plant": return <Plant v={v} />;
    case "cycle": return <Cycle v={v} />;
    case "chain": return <Chain v={v} />;
    case "shadow": return <Shadow v={v} />;
    case "moon": return <Moon v={v} />;
    case "moon-orbit": return <MoonOrbit v={v} />;
    case "solar": return <Solar v={v} />;
    case "earth-light": return <EarthLight v={v} />;
    case "sky": return <Sky v={v} />;
    case "thermometers": return <Thermometers v={v} />;
    case "tool": return <Tool v={v} />;
    case "weather-days": return <WeatherDays v={v} />;
    case "rain-weeks": return <RainWeeks v={v} />;
    case "particles": return <Particles v={v} />;
    case "mass": return <Mass v={v} />;
    case "water-cycle": return <WaterCycle v={v} />;
    case "cold-glass": return <ColdGlass />;
    case "magnets": return <Magnets v={v} />;
    case "magnet-pull": return <MagnetPull v={v} />;
    case "tug": return <Tug v={v} />;
    case "push": return <Push v={v} />;
    case "circuit": return <Circuit v={v} />;
    case "heat": return <Heat v={v} />;
    case "body": return <Body v={v} />;
    case "soil": return <Soil v={v} />;
    default: return null;
  }
}
