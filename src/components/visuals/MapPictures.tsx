import type { ReactNode } from "react";
import type { Pin, TopicVisual } from "@/lib/question-visuals/types";
import { FLORIDA, USA, WORLD } from "./map-data";
import { Ask, C, joinWords, range, Svg, T } from "./parts";

type Of<K extends TopicVisual["kind"]> = Extract<TopicVisual, { kind: K }>;
type Places = Record<string, readonly number[]>;

const SEA = "#dcedfb"; const LAND = "#c3d8b2"; const EDGE = "#fff"; const HILITE = C.coral;

/** A small north arrow, so left and right on the map have a meaning. */
function North({ x, y }: { x: number; y: number }) {
  return <g><path d={`M${x} ${y - 9}L${x + 5} ${y + 5}L${x} ${y + 2}L${x - 5} ${y + 5}z`} fill={C.ink} /><T x={x} y={y - 15} size={9} weight={800}>N</T></g>;
}

function Pins({ pins, places, size = 11, r = 8, dots = [] }: { pins?: Pin[]; places: Places; size?: number; r?: number; dots?: string[] }) {
  return pins?.map(({ place, label }) => {
    const x = places[place][0];
    const y = Math.max(places[place][1], r + 3);
    if (label === "?") return <Ask key={place} x={x} y={y} r={r} />;
    const dot = dots.includes(place);
    const words = label.split(" ");
    // Long names over a small area read better on two lines.
    const lines = label.length > 11 && words.length > 1 ? [words.slice(0, -1).join(" "), words[words.length - 1]] : [label];
    return (
      <g key={place} stroke={C.white} strokeWidth={3} paintOrder="stroke" strokeLinejoin="round">
        {dot && <circle cx={x} cy={y} r={3.5} fill={C.coral} strokeWidth={1.5} />}
        {lines.map((line, i) => <text key={line} x={dot ? x - 6 : x} y={y + (i - (lines.length - 1) / 2) * size} fontSize={size} textAnchor={dot ? "end" : "middle"} dominantBaseline="central" fontWeight={700} fill={C.ink}>{line}</text>)}
      </g>
    );
  }) ?? null;
}

const pinWords = (pins?: Pin[]) => {
  const named = pins?.filter((p) => p.label !== "?").map((p) => p.label) ?? [];
  return `${named.length ? ` ${joinWords(named)} ${named.length === 1 ? "is" : "are"} labelled.` : ""}${pins?.some((p) => p.label === "?") ? " A question mark shows the place to name." : ""}`;
};

const TINTS: Record<string, string> = { "North America": "#f6c28b", "South America": "#a9d89a", Europe: "#a8bdf5", Africa: "#f3a9a0", Asia: "#f4dd8d", Australia: "#cbb2ee", Antarctica: "#fff" };

function World({ v }: { v: Of<"world"> }) {
  const mark = v.mark ?? [];
  const plain = mark.length > 0 || v.pins || v.lines;
  const shape = (name: string) => (WORLD.continents as Record<string, string>)[name] ?? (WORLD.countries as Record<string, string>)[name];
  return (
    <Svg w={360} h={180} scale={1.25} label={`A map of the world.${mark.length ? ` ${mark.length === 1 ? "One place is" : `${mark.length} places are`} coloured in.` : ""}${v.lines?.includes("equator") ? " The equator is drawn across the middle." : ""}${v.lines?.includes("prime") ? " The Prime Meridian is drawn from top to bottom." : ""}${pinWords(v.pins)}`}>
      <rect width={360} height={180} rx={8} fill={SEA} />
      {Object.entries(WORLD.continents).map(([name, d]) => { const fill = plain ? (name === "Antarctica" ? "#eef4ee" : LAND) : TINTS[name]; return <path key={name} d={d} fill={fill} stroke={fill} strokeWidth={0.7} />; })}
      {mark.map((name) => <path key={name} d={shape(name)} fill={HILITE} stroke={HILITE} strokeWidth={0.5} />)}
      {v.lines?.includes("equator") && <g><path d="M0 90H360" stroke={C.ink} strokeWidth={1.6} strokeDasharray="5 3" /><T x={42} y={97} size={9.5}>equator</T></g>}
      {v.lines?.includes("prime") && <g><path d="M180 0V180" stroke={C.ink} strokeWidth={1.6} strokeDasharray="5 3" /><T x={184} y={150} size={9.5} anchor="start">Prime Meridian</T></g>}
      <Pins pins={v.pins} places={WORLD.places} size={12} r={9} />
      <North x={350} y={26} />
    </Svg>
  );
}

function Usa({ v }: { v: Of<"usa"> }) {
  const states = USA.states as Record<string, string>;
  return (
    <Svg w={v.view === "east" ? 160 : 360} h={v.view === "east" ? 160 : 206} scale={v.view === "east" ? 1.6 : 1.2} label={`A map of the United States${v.view === "east" ? ", showing the eastern side" : ""}.${v.mark ? ` ${v.mark.length === 1 ? "One state is" : `${v.mark.length} states are`} coloured in.` : ""}${v.river ? " A long river is drawn in blue." : ""}${v.ranges ? " A line of mountains is marked." : ""}${pinWords(v.pins)}`}>
      <g transform={v.view === "east" ? "translate(-186 -32)" : "translate(20 0)"}>
        <rect x={-20} width={v.view === "east" ? 400 : 360} height={210} rx={8} fill={SEA} />
        <path d={USA.nation} fill={LAND} />
        {Object.entries(states).map(([name, d]) => <path key={name} d={d} fill={v.mark?.includes(name) ? HILITE : LAND} stroke={EDGE} strokeWidth={0.8} strokeLinejoin="round" />)}
        {v.river && <path d={USA.river} fill="none" stroke={C.blue} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />}
        {v.ranges?.map((name) => <path key={name} d={USA[name]} fill="none" stroke={C.brownDark} strokeWidth={7} strokeDasharray="1.5 6" strokeLinecap="butt" />)}
        {v.ranges?.map((name) => <path key={`${name}-line`} d={USA[name]} fill="none" stroke={C.brown} strokeWidth={3} strokeLinecap="round" />)}
        <Pins pins={v.pins} places={USA.places} size={12} r={9} dots={["Jamestown"]} />
      </g>
      <North x={v.view === "east" ? 148 : 348} y={26} />
    </Svg>
  );
}

function Florida({ v }: { v: Of<"florida"> }) {
  const states = FLORIDA.states as Record<string, string>;
  const [kx, ky] = FLORIDA.places.Keys; const [px, py] = FLORIDA.places.Panhandle;
  return (
    <Svg w={240} h={160} label={`A map of Florida with water around it.${v.mark ? " A question mark shows the part to name." : ""}${pinWords(v.pins)}`}>
      <clipPath id="florida-map"><rect width={240} height={160} rx={8} /></clipPath>
      <g clipPath="url(#florida-map)">
        <rect width={240} height={160} fill={SEA} />
        {Object.entries(states).map(([name, d]) => <path key={name} d={d} fill={name === "Florida" ? "#f6c28b" : "#dfe5d3"} stroke={EDGE} strokeWidth={1.2} strokeLinejoin="round" />)}
        <circle cx={FLORIDA.places.Okeechobee[0]} cy={FLORIDA.places.Okeechobee[1]} r={5} fill={C.water} />
      </g>
      {v.mark === "keys" && <g><ellipse cx={kx} cy={ky - 4} rx={27} ry={9} fill="none" stroke={C.coral} strokeWidth={2.5} strokeDasharray="5 4" /><Ask x={kx - 42} y={ky - 8} r={10} /></g>}
      {v.mark === "panhandle" && <g><ellipse cx={px + 4} cy={py + 5} rx={44} ry={14} fill="none" stroke={C.coral} strokeWidth={2.5} strokeDasharray="5 4" /><Ask x={px} y={py + 34} r={10} /></g>}
      <Pins pins={v.pins} places={FLORIDA.places} size={11} r={9} dots={["Miami", "Tampa", "Jacksonville", "St. Augustine", "Kennedy"]} />
      <North x={226} y={26} />
    </Svg>
  );
}

function Rose({ v }: { v: Of<"compass-rose"> }) {
  const main = [["N", 80, 14], ["E", 146, 80], ["S", 80, 146], ["W", 14, 80]] as const;
  const hidden = (d: string) => v.hide?.includes(d as "N");
  const turn = { N: 0, E: 90, S: 180 }[v.face ?? "N"];
  const facing = { N: "north", E: "east", S: "south" }[v.face ?? "N"];
  return (
    <Svg w={160} h={160} scale={1.05} label={`A compass rose${v.hide?.includes("N") ? "" : " with north at the top"}.${v.face ? ` An arrow in the middle points ${facing}.` : ""}${v.hide ? " One direction is marked with a question mark." : ""}`}>
      <circle cx={80} cy={80} r={48} fill={C.bluePale} stroke={C.blueSoft} strokeWidth={2} />
      {!v.face && [45, 135, 225, 315].map((a) => <path key={a} d="M80 44L86 74L80 80L74 74z" fill={C.blueSoft} transform={`rotate(${a} 80 80)`} />)}
      {!v.face && [0, 90, 180, 270].map((a) => <g key={a} transform={`rotate(${a} 80 80)`}><path d="M80 28L89 71L80 80z" fill={C.blue} /><path d="M80 28L71 71L80 80z" fill={C.ink} /></g>)}
      {v.face && <g transform={`rotate(${turn} 80 80)`}><path d="M80 42L98 72H88V108H72V72H62z" fill={C.coral} /></g>}
      {main.map(([d, x, y]) => (hidden(d) ? <Ask key={d} x={x} y={y} /> : <T key={d} x={x} y={y} size={18} weight={800}>{d}</T>))}
      {hidden("NE") && <Ask x={126} y={34} />}
      {v.face && <T x={80} y={v.face === "N" ? 121 : v.face === "S" ? 39 : 116} size={10} fill={C.soft}>you face</T>}
    </Svg>
  );
}

const PARALLELS = [-60, -40, -23, 0, 23, 40, 60];
function Globe({ v }: { v: Of<"globe"> }) {
  const R = 62; const cx = 92; const cy = 76;
  const lat = (deg: number) => { const a = (deg * Math.PI) / 180; return { y: cy - R * Math.sin(a), w: R * Math.cos(a) }; };
  const across = v.lines !== "longitude"; const down = v.lines !== "latitude";
  const named = v.names ?? [];
  const markLat = v.mark === "equator" || v.mark === "crossing" ? 0 : v.mark === "cancer" ? 23 : v.mark === "capricorn" ? -23 : null;
  const line = (deg: number, color: string, width: number) => { const { y, w } = lat(deg); return <path key={`${deg}${color}`} d={`M${cx - w} ${y}A${w} ${w * 0.16} 0 0 0 ${cx + w} ${y}`} fill="none" stroke={color} strokeWidth={width} />; };
  const half = { "north-half": `M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}A${R} ${R * 0.16} 0 0 1 ${cx - R} ${cy}z`, "south-half": `M${cx - R} ${cy}A${R} ${R} 0 0 0 ${cx + R} ${cy}A${R} ${R * 0.16} 0 0 1 ${cx - R} ${cy}z`, "west-half": `M${cx} ${cy - R}A${R} ${R} 0 0 0 ${cx} ${cy + R}z` }[v.mark as "north-half"];
  const ask: Partial<Record<NonNullable<typeof v.mark>, [number, number]>> = { equator: [176, cy + 4], prime: [cx, 152], "north-pole": [cx, 12], "south-pole": [cx, 141], "north-half": [cx, cy - 26], "south-half": [cx, cy + 34], "west-half": [cx - 32, cy], cancer: [172, lat(23).y + 4], capricorn: [172, lat(-23).y + 4], crossing: [cx, 152] };
  return (
    <Svg w={210} h={168} scale={1.05} label={`A globe with ${v.lines === "both" ? "lines going across it and lines going from top to bottom" : v.lines === "latitude" ? "lines going across it" : "lines going from top to bottom"}.${named.length ? ` The ${joinWords(named.map((n) => (n === "prime" ? "Prime Meridian" : n)))} is named.` : ""}${v.mark ? " One place is marked with a question mark." : ""}`}>
      <circle cx={cx} cy={cy} r={R} fill={SEA} stroke={C.water} strokeWidth={2.5} />
      <g fill={LAND}><path d="M50 46Q66 24 90 26Q96 38 84 44Q82 58 72 58Q66 70 58 62Q46 58 50 46z" /><path d="M78 80Q94 78 98 90Q96 108 86 122Q78 108 78 80z" /><path d="M124 42Q138 46 146 62Q150 78 140 92Q128 88 128 72Q116 62 124 42z" /></g>
      {half && <path d={half} fill={C.coral} opacity={0.35} />}
      {down && [18, 42].map((w) => <ellipse key={w} cx={cx} cy={cy} rx={w} ry={R} fill="none" stroke={C.gray} strokeWidth={1.6} />)}
      {down && <path d={`M${cx} ${cy - R}V${cy + R}`} stroke={v.mark === "prime" || v.mark === "crossing" || named.includes("prime") ? C.coral : C.gray} strokeWidth={v.mark === "prime" || v.mark === "crossing" || named.includes("prime") ? 4 : 1.6} />}
      {across && PARALLELS.map((d) => line(d, C.gray, 1.6))}
      {(named.includes("equator") || markLat === 0) && line(0, v.mark === "equator" || v.mark === "crossing" ? C.coral : C.ink, v.mark === "equator" || v.mark === "crossing" ? 4 : 2.5)}
      {markLat !== null && markLat !== 0 && line(markLat, C.coral, 4)}
      {(v.mark === "north-pole" || v.mark === "south-pole") && <circle cx={cx} cy={v.mark === "north-pole" ? cy - R : cy + R} r={4.5} fill={C.coral} />}
      {named.includes("equator") && v.mark !== "equator" && <T x={cx + R + 5} y={cy} size={11} anchor="start">equator</T>}
      {named.includes("equator") && v.mark === "equator" ? <T x={cx + R + 5} y={cy} size={11} anchor="start">equator</T> : v.mark && ask[v.mark] && <Ask x={ask[v.mark]![0]} y={v.mark === "north-pole" ? 12 : Math.min(ask[v.mark]![1], 154)} r={11} />}
      {named.includes("prime") && <T x={cx} y={150} size={11}>Prime Meridian</T>}
    </Svg>
  );
}

function MapKey({ v }: { v: Of<"map-key"> }) {
  const p = v.point;
  const row: [Of<"map-key">["point"], string, ReactNode][] = [
    ["river", "river", <path key="r" d="M-11 3q5 -8 11 0t11 -3" stroke={C.blue} strokeWidth={3.5} fill="none" strokeLinecap="round" />],
    ["tree", "forest", <g key="t"><path d="M0 -10L9 5H-9z" fill={C.greenDark} /><rect x={-2} y={5} width={4} height={5} fill={C.brown} /></g>],
    ["school", "school", <g key="s"><path d="M-10 9V-2L0 -9L10 -2V9z" fill={C.coral} /><rect x={-3} y={1} width={6} height={8} fill={C.white} /></g>],
    ["star", "capital", <path key="st" d="M0 -9L2.6 -2.8L9 -2.5L4 1.7L5.7 8L0 4.5L-5.7 8L-4 1.7L-9 -2.5L-2.6 -2.8z" fill={C.ink} />],
    ["airport", "airport", <path key="a" d="M0 -11q3 2 3 8L12 3V6L3 4L2 9L5 11V12H-5V11L-2 9L-3 4L-12 6V3L-3 -3q0 -6 3 -8z" fill={C.violet} />],
  ];
  const on = (x: number, y: number, w: number, h: number) => <rect x={x} y={y} width={w} height={h} rx={6} fill="none" stroke={C.coral} strokeWidth={3} />;
  const icon = (name: string) => row.find((r) => r[0] === name)![2];
  return (
    <Svg w={310} h={158} scale={1.15} label="A small map of a town, with a box of symbols beside it. The part the question asks about is marked.">
      <rect x={1} y={1} width={308} height={156} rx={8} fill={C.white} stroke={C.line} strokeWidth={2} />
      <T x={98} y={15} size={14} weight={800}>Map of Pine Town</T>
      <rect x={8} y={28} width={184} height={106} rx={4} fill="#e8f1dc" />
      {p === "grid" && <g stroke={C.coral} strokeWidth={2}>{range(4).map((i) => <path key={i} d={`M${44.8 + i * 36.8} 28V134`} />)}{range(2).map((i) => <path key={i} d={`M8 ${63 + i * 35}H192`} />)}</g>}
      <path d="M8 62Q50 40 86 72T192 92" stroke={C.water} strokeWidth={8} fill="none" />
      <g transform="translate(40 104)">{icon("tree")}</g><g transform="translate(60 112)">{icon("tree")}</g><g transform="translate(30 120)">{icon("tree")}</g><g transform="translate(116 52)">{icon("school")}</g><g transform="translate(152 62)">{icon("star")}</g><g transform="translate(124 114)">{icon("airport")}</g>
      <g transform="translate(174 48)"><path d="M0 -10L3.5 0H-3.5z" fill={C.ink} /><path d="M0 10L3.5 0H-3.5z" fill={C.gray} /><T x={0} y={-15} size={8} weight={800}>N</T></g>
      <path d="M60 146H140M60 142V150M100 142V150M140 142V150" stroke={C.ink} strokeWidth={2} /><T x={52} y={146} size={9} anchor="end">0</T><T x={148} y={146} size={9} anchor="start">2 miles</T>
      <rect x={202} y={10} width={100} height={132} rx={6} fill={C.bluePale} stroke={C.blueSoft} strokeWidth={2} />
      {row.map(([name, label, art], i) => <g key={name} transform={`translate(220 ${28 + i * 24})`}>{art}{p === name ? <Ask x={28} y={0} r={10} /> : <T x={18} y={0.5} size={12} anchor="start">{label}</T>}</g>)}
      {p === "key" && on(202, 10, 100, 132)}{p === "title" && on(30, 4, 136, 21)}{p === "rose" && on(160, 28, 29, 34)}{p === "scale" && on(40, 137, 146, 18)}
    </Svg>
  );
}

export default function MapPicture({ v }: { v: TopicVisual }) {
  switch (v.kind) {
    case "world": return <World v={v} />;
    case "usa": return <Usa v={v} />;
    case "florida": return <Florida v={v} />;
    case "compass-rose": return <Rose v={v} />;
    case "globe": return <Globe v={v} />;
    case "map-key": return <MapKey v={v} />;
    default: return null;
  }
}
