import type { ReactNode } from "react";
import type { BarPart, Coin, MathVisual } from "@/lib/question-visuals/types";
import { Arrow, Ask, C, joinWords, range, Svg, T } from "./parts";

type Of<K extends MathVisual["kind"]> = Extract<MathVisual, { kind: K }>;

/* ---------- counting ---------- */

const CELL = 24;

function Counters({ v }: { v: Of<"counters"> }) {
  const total = v.mode === "join" ? v.a + v.b : v.mode === "take" ? v.a : v.b;
  const frames = Math.ceil(total / 10);
  const width = frames * (CELL * 5 + 14) - 14 + 4;
  const label =
    v.mode === "join" ? `${v.a} blue counters and ${v.b} orange counters.`
    : v.mode === "take" ? `${v.a} counters. ${v.b} of them are crossed out.`
    : `${v.a} blue counters, then empty places up to ${v.b}.`;
  return (
    <Svg w={width} h={CELL * 2 + 4} label={label} scale={1.6}>
      {range(frames * 10).map((i) => {
        const x = 2 + Math.floor(i / 10) * (CELL * 5 + 14) + (i % 5) * CELL;
        const y = 2 + Math.floor((i % 10) / 5) * CELL;
        const cx = x + CELL / 2;
        const cy = y + CELL / 2;
        const on = i < total;
        const second = v.mode === "take" ? i >= v.a - v.b : i >= v.a;
        const empty = v.mode === "missing" && second;
        return (
          <g key={i}>
            <rect x={x} y={y} width={CELL} height={CELL} fill={C.white} stroke={C.line} strokeWidth={1.5} />
            {on && empty && <circle cx={cx} cy={cy} r={8} fill="none" stroke={C.coral} strokeWidth={2} strokeDasharray="3.5 3" />}
            {on && !empty && <circle cx={cx} cy={cy} r={8.5} fill={v.mode === "join" && second ? C.coral : C.blue} opacity={v.mode === "take" && second ? 0.35 : 1} />}
            {on && v.mode === "take" && second && <path d={`M${cx - 8} ${cy - 8}L${cx + 8} ${cy + 8}M${cx + 8} ${cy - 8}L${cx - 8} ${cy + 8}`} stroke={C.ink} strokeWidth={2.5} strokeLinecap="round" />}
          </g>
        );
      })}
    </Svg>
  );
}

function DotRows({ v }: { v: Of<"dot-rows"> }) {
  return (
    <Svg w={46 + 10 * 24} h={v.rows.length * 34} label={v.rows.map((r) => `A row of ${r.n} dots`).join(". ")}>
      {v.rows.map((row, y) => (
        <g key={y}>
          <T x={16} y={17 + y * 34} size={20} weight={800}>{row.label}</T>
          {range(row.n).map((i) => <circle key={i} cx={50 + i * 24} cy={17 + y * 34} r={9.5} fill={y ? C.coral : C.blue} />)}
        </g>
      ))}
    </Svg>
  );
}

function Track({ v }: { v: Of<"track"> }) {
  return (
    <Svg w={v.boxes.length * 54 + 2} h={52} label={`Numbers in a row: ${v.boxes.map((b) => (b === "?" ? "a missing number" : b)).join(", ")}`}>
      {v.boxes.map((box, i) => (
        <g key={i}>
          <rect x={3 + i * 54} y={3} width={48} height={46} rx={12} fill={box === "?" ? C.white : C.bluePale} stroke={box === "?" ? C.coral : C.blueSoft} strokeWidth={2.5} strokeDasharray={box === "?" ? "6 5" : undefined} />
          <T x={27 + i * 54} y={27} size={22} weight={800} fill={box === "?" ? C.coral : C.ink}>{box}</T>
        </g>
      ))}
    </Svg>
  );
}

function NumberLine({ v }: { v: Of<"number-line"> }) {
  const W = 340;
  const at = (n: number) => 22 + ((n - v.min) / (v.max - v.min)) * (W - 44);
  const y = v.hops?.length || v.marks?.some((m) => m.label !== "?") ? 48 : 18;
  const ticks = Math.round((v.max - v.min) / v.step);
  const small = v.labels.length > 12;
  const says = [v.marks?.some((m) => m.label === "?" && m.at === v.max) ? `A number line that starts at ${v.min}` : v.marks?.some((m) => m.label === "?" && m.at === v.min) ? `A number line that ends at ${v.max}` : `A number line from ${v.min} to ${v.max}`, v.hops?.length ? `with jumps of ${v.hops[0].label.replace("+", "")}` : "", v.marks?.length ? `with ${joinWords(v.marks.map((m) => (m.label === "?" ? "a missing number" : `${m.label} marked`)))}` : ""].filter(Boolean).join(" ");
  return (
    <Svg w={W} h={y + 36} label={`${says}.`}>
      <line x1={8} x2={W - 8} y1={y} y2={y} stroke={C.ink} strokeWidth={2.5} strokeLinecap="round" />
      {range(ticks + 1).map((i) => <line key={i} x1={at(v.min + i * v.step)} x2={at(v.min + i * v.step)} y1={y - 6} y2={y + 6} stroke={C.ink} strokeWidth={2} />)}
      {v.labels.map((n) => <T key={n} x={at(n)} y={y + 20} size={small ? 11 : 15}>{n}</T>)}
      {v.hops?.map((hop) => (
        <g key={hop.from}>
          <path d={`M${at(hop.from)} ${y - 8}Q${(at(hop.from) + at(hop.to)) / 2} ${y - 40} ${at(hop.to)} ${y - 8}`} fill="none" stroke={C.blue} strokeWidth={2.5} />
          <T x={(at(hop.from) + at(hop.to)) / 2} y={y - 36} size={13} fill={C.blue}>{hop.label}</T>
        </g>
      ))}
      {v.marks?.map((m) => m.label === "?" ? <Ask key={m.at} x={at(m.at)} y={y + 22} r={11} /> : (
        <g key={m.at}>
          <circle cx={at(m.at)} cy={y} r={6} fill={C.coral} />
          <T x={at(m.at)} y={y - 22} size={16} fill={C.coral} weight={800}>{m.label}</T>
        </g>
      ))}
    </Svg>
  );
}

/* ---------- place value ---------- */

function blockWidth(value: number) {
  const h = Math.floor(value / 100);
  const t = Math.floor((value % 100) / 10);
  const o = value % 10;
  return { h, t, o, w: Math.max(h ? Math.min(h, 5) * 46 + 6 : 0, 0) + (t ? t * 9 + 8 : 0) + (o ? Math.ceil(o / 5) * 11 : 0) };
}

function Blocks({ v }: { v: Of<"blocks"> }) {
  const sizes = v.numbers.map((n) => blockWidth(n.value));
  const tall = sizes.some((s) => s.h > 5);
  const top = v.numbers.some((n) => n.label) ? 26 : 2;
  const gap = 42;
  const slots = sizes.map((s) => Math.max(s.w, 40));
  const width = slots.reduce((a, s) => a + s, 0) + gap * (sizes.length - 1) + 8;
  const starts = slots.map((_, i) => 4 + slots.slice(0, i).reduce((a, s) => a + s + gap, 0));
  const words = v.numbers.map((n, i) => {
    const s = sizes[i];
    const bits = [s.h && `${s.h} hundreds ${s.h === 1 ? "square" : "squares"}`, s.t && `${s.t} tens ${s.t === 1 ? "rod" : "rods"}`, s.o && `${s.o} ${s.o === 1 ? "one" : "ones"}`].filter(Boolean) as string[];
    return `${n.label ? `${n.label}: ` : ""}${joinWords(bits) || "no blocks"}`;
  });
  return (
    <Svg w={Math.max(width, 90)} h={top + (tall ? 92 : 46)} label={`Number blocks. ${words.join(". ")}.`} scale={width > 260 ? 1.25 : 1.7}>
      {v.numbers.map((n, i) => {
        const s = sizes[i];
        const x0 = starts[i];
        const tensAt = x0 + (s.h ? Math.min(s.h, 5) * 46 + 6 : 0);
        const onesAt = tensAt + (s.t ? s.t * 9 + 8 : 0);
        const fill = i ? C.coralSoft : C.blueSoft;
        const edge = i ? C.coral : C.blue;
        return (
          <g key={i} stroke={edge} strokeWidth={0.9} fill={fill}>
            {n.label && <g stroke="none"><T x={x0 + slots[i] / 2} y={12} size={18} weight={800}>{n.label}</T></g>}
            {range(s.h).map((k) => {
              const x = x0 + (k % 5) * 46;
              const y = top + Math.floor(k / 5) * 46;
              return <g key={k}><rect x={x} y={y} width={42} height={42} /><path d={range(9).map((c) => `M${x + (c + 1) * 4.2} ${y}v42M${x} ${y + (c + 1) * 4.2}h42`).join("")} strokeWidth={0.45} /></g>;
            })}
            {range(s.t).map((k) => <g key={k}><rect x={tensAt + k * 9} y={top} width={6.5} height={42} /><path d={range(9).map((c) => `M${tensAt + k * 9} ${top + (c + 1) * 4.2}h6.5`).join("")} strokeWidth={0.7} /></g>)}
            {range(s.o).map((k) => <rect key={k} x={onesAt + Math.floor(k / 5) * 11} y={top + 34.5 - (k % 5) * 8.6} width={7} height={7} />)}
          </g>
        );
      })}
    </Svg>
  );
}

const PLACES = ["Ones", "Tens", "Hundreds", "Thousands", "Ten thousands", "Hundred thousands"];
function PlaceChart({ v }: { v: Of<"place-chart"> }) {
  const digits = String(v.value).split("");
  const cw = digits.length > 4 ? 62 : 82;
  return (
    <Svg w={digits.length * cw + 4} h={72} label={`Place value chart: ${digits.map((d, i) => `${d} in the ${PLACES[digits.length - 1 - i].toLowerCase()} place`).join(", ")}.`}>
      {digits.map((d, i) => (
        <g key={i}>
          <rect x={2 + i * cw} y={2} width={cw} height={26} fill={C.pale} stroke={C.line} strokeWidth={1.5} />
          <rect x={2 + i * cw} y={28} width={cw} height={42} fill={C.white} stroke={C.line} strokeWidth={1.5} />
          <T x={2 + (i + 0.5) * cw} y={15.5} size={digits.length > 4 ? 8 : 13} fill={C.soft}>{PLACES[digits.length - 1 - i]}</T>
          <T x={2 + (i + 0.5) * cw} y={50} size={28} weight={800}>{d}</T>
        </g>
      ))}
    </Svg>
  );
}

/* ---------- groups ---------- */

function ArrayDots({ v }: { v: Of<"array"> }) {
  const s = v.rows > 6 ? 15 : 20;
  return (
    <Svg w={v.cols * s + 4} h={v.rows * s + 4} label={`${v.rows} rows of dots with ${v.cols} in each row.`} scale={v.rows > 6 ? 1.15 : 1.4}>
      {range(v.rows).flatMap((r) => range(v.cols).map((c) => <circle key={`${r}-${c}`} cx={2 + (c + 0.5) * s} cy={2 + (r + 0.5) * s} r={s * 0.37} fill={C.blue} />))}
    </Svg>
  );
}

function Groups({ v }: { v: Of<"groups"> }) {
  const inner = v.each <= 4 ? 2 : v.each <= 9 ? 3 : 4;
  const s = 13;
  const w = inner * s + 14;
  const h = Math.ceil(v.each / inner) * s + 14;
  const perRow = Math.min(v.groups, 5);
  return (
    <Svg w={perRow * (w + 10) - 6} h={Math.ceil(v.groups / 5) * (h + 8) - 4} label={`${v.groups} groups with ${v.each} in each group.`} scale={1.2}>
      {range(v.groups).map((g) => {
        const x = 2 + (g % 5) * (w + 10);
        const y = 2 + Math.floor(g / 5) * (h + 8);
        return (
          <g key={g}>
            <rect x={x} y={y} width={w} height={h} rx={12} fill={C.bluePale} stroke={C.blueSoft} strokeWidth={2} />
            {range(v.each).map((i) => <circle key={i} cx={x + 7 + ((i % inner) + 0.5) * s} cy={y + 7 + (Math.floor(i / inner) + 0.5) * s} r={5} fill={C.blue} />)}
          </g>
        );
      })}
    </Svg>
  );
}

const SOCK = "M4 2h11v16c0 3 2 4 5 5c6 2 6 10-1 10c-9 0-16-4-16-13z";
function Pairs({ v }: { v: Of<"pairs"> }) {
  const perRow = 14;
  return (
    <Svg w={Math.min(v.n, perRow) * 24 + 4} h={Math.ceil(v.n / perRow) * 40} label={`${v.n} socks.`} scale={1.1}>
      {range(v.n).map((i) => (
        <path key={i} transform={`translate(${(i % perRow) * 24} ${Math.floor(i / perRow) * 40 + 2}) scale(.95)`} d={SOCK} fill={C.violetSoft} stroke={C.violet} strokeWidth={1.8} strokeLinejoin="round" />
      ))}
    </Svg>
  );
}

/* ---------- bar models ---------- */

const TONE = { a: [C.blueSoft, C.blue], b: [C.coralSoft, C.coral], ask: [C.white, C.coral] } as const;

function Bars({ v }: { v: Of<"bars"> }) {
  const W = 340;
  const names = v.rows.some((r) => r.name);
  const left = names ? 86 : 4;
  const longest = Math.max(...v.rows.map((r) => r.parts.reduce((a, p) => a + p.size, 0)));
  const rowTop = (i: number) => 3 + v.rows.slice(0, i).reduce((a, r) => a + (r.total ? 64 : 40), 0);
  const height = rowTop(v.rows.length) + 1;
  const describe = (parts: BarPart[]) => joinWords(parts.map((p) => (p.label === "?" ? "an unknown part" : p.label || "an equal part")));
  const label = v.rows.map((r) => `${r.name ? `${r.name}: ` : ""}a bar made of ${describe(r.parts)}${r.total ? `, with a total of ${r.total === "?" ? "an unknown amount" : r.total.replace("?", "unknown")}` : ""}`).join(". ");
  return (
    <Svg w={W} h={height} label={`${label}.`}>
      {v.rows.map((row, i) => {
        const y = rowTop(i);
        const unit = (W - left - 4) / longest;
        const end = left + row.parts.reduce((a, p) => a + p.size, 0) * unit;
        return (
          <g key={i}>
            {row.name && <T x={left - 8} y={y + 17} size={13} anchor="end">{row.name}</T>}
            {row.parts.map((p, k) => {
              const x = left + row.parts.slice(0, k).reduce((a, q) => a + q.size, 0) * unit;
              const w = p.size * unit;
              const [fill, edge] = TONE[p.tone ?? "a"];
              const size = Math.min(16, (w - 4) / Math.max(1, p.label.length * 0.6));
              return (
                <g key={k}>
                  <rect x={x} y={y} width={w} height={34} fill={fill} stroke={edge} strokeWidth={2} strokeDasharray={p.tone === "ask" ? "5 4" : undefined} />
                  {p.label && <T x={x + w / 2} y={y + 18} size={size} weight={700} fill={p.label === "?" ? C.coral : C.ink}>{p.label}</T>}
                </g>
              );
            })}
            {row.total && (
              <g>
                <path d={`M${left + 1} ${y + 38}v5h${end - left - 2}v-5`} fill="none" stroke={C.soft} strokeWidth={2} />
                <T x={(left + end) / 2} y={y + 53} size={15} weight={800} fill={row.total.includes("?") ? C.coral : C.ink}>{row.total}</T>
              </g>
            )}
          </g>
        );
      })}
    </Svg>
  );
}

/* ---------- money ---------- */

const COINS: Record<Coin, { r: number; fill: string; edge: string }> = {
  penny: { r: 19, fill: "#d98d62", edge: "#9c5733" },
  nickel: { r: 21, fill: "#d3d7e3", edge: "#7f86a3" },
  dime: { r: 17.5, fill: "#dfe3ee", edge: "#7f86a3" },
  quarter: { r: 25, fill: "#cdd2e0", edge: "#737a99" },
};
function Coins({ v }: { v: Of<"coins"> }) {
  const perRow = v.coins.length > 6 ? Math.ceil(v.coins.length / 2) : v.coins.length;
  const counts = v.coins.reduce<Record<string, number>>((all, c) => ({ ...all, [c]: (all[c] ?? 0) + 1 }), {});
  return (
    <Svg w={perRow * 56} h={Math.ceil(v.coins.length / perRow) * 54} label={`Coins: ${joinWords(Object.entries(counts).map(([c, n]) => `${n} ${n === 1 ? c : c === "penny" ? "pennies" : `${c}s`}`))}.`} scale={v.coins.length > 4 ? 1.15 : 1.4}>
      {v.coins.map((c, i) => {
        const { r, fill, edge } = COINS[c];
        const x = (i % perRow) * 56 + 28;
        const y = Math.floor(i / perRow) * 54 + 27;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill={fill} stroke={edge} strokeWidth={2} strokeDasharray={c === "dime" || c === "quarter" ? "1.5 1" : undefined} />
            <circle cx={x} cy={y} r={r - 3} fill="none" stroke={edge} strokeWidth={1} />
            <T x={x} y={y + 0.5} size={c === "quarter" ? 11 : 9.5} weight={800}>{c}</T>
          </g>
        );
      })}
    </Svg>
  );
}

function Price({ v }: { v: Of<"price"> }) {
  return (
    <Svg w={300} h={78} label={`A snack with a price tag of ${v.costs}. You pay ${v.pays}. Your change is not known yet.`}>
      <path d="M8 22h62l18 17l-18 17H8z" fill={C.coralSoft} stroke={C.coral} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={74} cy={39} r={3.5} fill={C.white} stroke={C.coral} strokeWidth={1.5} />
      <T x={38} y={40} size={18} weight={800}>{v.costs}</T>
      <T x={44} y={69} size={12} fill={C.soft}>snack</T>
      <rect x={116} y={19} width={78} height={40} rx={5} fill={C.greenSoft} stroke={C.green} strokeWidth={2} />
      <T x={155} y={40} size={18} weight={800}>{v.pays}</T>
      <T x={155} y={69} size={12} fill={C.soft}>you pay</T>
      <Ask x={256} y={39} r={20} />
      <T x={256} y={69} size={12} fill={C.soft}>you get back</T>
    </Svg>
  );
}

/* ---------- time ---------- */

function Clock({ x, y, h, m, r = 46 }: { x: number; y: number; h: number; m: number; r?: number }) {
  const hand = (turn: number, length: number, width: number, color: string) => {
    const a = turn * Math.PI * 2 - Math.PI / 2;
    return <line x1={x} y1={y} x2={x + Math.cos(a) * length} y2={y + Math.sin(a) * length} stroke={color} strokeWidth={width} strokeLinecap="round" />;
  };
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={C.white} stroke={C.ink} strokeWidth={3} />
      {range(60).map((i) => {
        const a = (i * Math.PI) / 30;
        const inner = r - (i % 5 ? 4 : 6);
        return <line key={i} x1={x + Math.cos(a) * inner} y1={y + Math.sin(a) * inner} x2={x + Math.cos(a) * (r - 2)} y2={y + Math.sin(a) * (r - 2)} stroke={i % 5 ? C.line : C.ink} strokeWidth={i % 5 ? 0.8 : 1.5} />;
      })}
      {range(12).map((i) => {
        const a = ((i + 1) * Math.PI) / 6 - Math.PI / 2;
        return <T key={i} x={x + Math.cos(a) * (r - 13)} y={y + Math.sin(a) * (r - 13)} size={11}>{i + 1}</T>;
      })}
      {hand((h % 12) / 12 + m / 720, r * 0.44, 5, C.coral)}
      {hand(m / 60, r * 0.66, 3, C.blue)}
      <circle cx={x} cy={y} r={3.5} fill={C.ink} />
    </g>
  );
}

function Clocks({ v }: { v: Of<"clocks"> }) {
  const caption = v.clocks.some((c) => c.caption);
  const width = v.clocks.length * 108 + (v.between ? 150 : v.clocks.length > 1 ? 30 : 0);
  const label = v.clocks.map((c) => `${c.caption ? `${c.caption}: ` : ""}a clock with the short hand ${c.m ? "past" : "on"} ${c.h} and the long hand on ${c.m % 5 ? `${c.m} minutes` : c.m / 5 || 12}`).join(". ");
  return (
    <Svg w={width} h={caption ? 118 : 98} label={`${label}.${v.between ? ` ${v.between}: unknown.` : ""}`} scale={1.3}>
      {v.clocks.map((c, i) => (
        <g key={i}>
          <Clock x={52 + i * 138} y={49} h={c.h} m={c.m} />
          {c.caption && <T x={52 + i * 138} y={108} size={13} fill={C.soft}>{c.caption}</T>}
        </g>
      ))}
      {v.clocks.length > 1 && <Arrow from={[106, 49]} to={[134, 49]} color={C.soft} />}
      {v.between && (
        <g>
          <T x={156} y={33} size={12.5} fill={C.soft}>{v.between}</T>
          <Arrow from={[108, 50]} to={[204, 50]} color={C.soft} />
          <Ask x={232} y={50} r={18} />
        </g>
      )}
    </Svg>
  );
}

const DAY: [number, string][] = [[0, "midnight"], [6, "6:00"], [12, "noon"], [18, "6:00"], [24, "midnight"]];
function DayLine() {
  const at = (h: number) => 28 + (h / 24) * 292;
  return (
    <Svg w={348} h={76} label="A day from midnight to midnight. The first half is a.m. and the second half is p.m. It is light in the middle and dark at both ends.">
      <rect x={at(0)} y={4} width={at(24) - at(0)} height={34} fill={C.night} />
      <rect x={at(6)} y={4} width={at(18) - at(6)} height={34} fill="#cfe4ff" />
      <T x={at(3)} y={21} size={14} fill={C.white}>a.m.</T><T x={at(9)} y={21} size={14}>a.m.</T><T x={at(15)} y={21} size={14}>p.m.</T><T x={at(21)} y={21} size={14} fill={C.white}>p.m.</T>
      {DAY.map(([h, name]) => <g key={h}><line x1={at(h)} x2={at(h)} y1={4} y2={46} stroke={C.ink} strokeWidth={2} /><T x={at(h)} y={58} size={12} fill={C.soft}>{name}</T></g>)}
    </Svg>
  );
}

/* ---------- shapes ---------- */

const polygon = (n: number, x: number, y: number, r: number, turn = -90) => range(n).map((i) => { const a = ((turn + (i * 360) / n) * Math.PI) / 180; return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`; }).join(" ");
const DRAWN: Record<string, string> = { "can of soup": "a can of soup", ball: "a ball", "party hat": "a party hat", "toy block": "a toy block", "right triangle": "a triangle with a square corner", "right triangle flipped": "a matching triangle", "triangle flipped": "the same shape upside down" };

function Shape({ name, x, y }: { name: string; x: number; y: number }) {
  const s = { fill: C.violetSoft, stroke: C.violet, strokeWidth: 3, strokeLinejoin: "round" as const };
  const dark = "#c3b0ff";
  switch (name) {
    case "triangle": return <polygon points={polygon(3, x, y + 6, 36)} {...s} />;
    case "triangle flipped": return <polygon points={polygon(3, x, y - 6, 36, 90)} {...s} />;
    case "right triangle": return <path d={`M${x - 26} ${y - 26}v52h52z`} {...s} />;
    case "right triangle flipped": return <path d={`M${x - 26} ${y - 26}h52v52z`} {...s} />;
    case "square": return <rect x={x - 27} y={y - 27} width={54} height={54} {...s} />;
    case "rectangle": return <rect x={x - 38} y={y - 21} width={76} height={42} {...s} />;
    case "pentagon": return <polygon points={polygon(5, x, y + 3, 32)} {...s} />;
    case "hexagon": return <polygon points={polygon(6, x, y, 32, 0)} {...s} />;
    case "octagon": return <polygon points={polygon(8, x, y, 32, 22.5)} {...s} />;
    case "circle": return <circle cx={x} cy={y} r={29} {...s} />;
    case "sphere": return <g><circle cx={x} cy={y} r={29} {...s} /><ellipse cx={x} cy={y} rx={29} ry={9} fill="none" stroke={C.violet} strokeWidth={1.5} strokeDasharray="4 3" /></g>;
    case "cube": case "toy block": {
      const block = name === "toy block";
      return (
        <g {...s} strokeWidth={2.5}>
          <path d={`M${x - 30} ${y - 12}h40v40h-40z`} fill={block ? C.blueSoft : C.violetSoft} stroke={block ? C.blue : C.violet} />
          <path d={`M${x - 30} ${y - 12}l16-16h40l-16 16z`} fill={block ? "#dde7ff" : "#ece5ff"} stroke={block ? C.blue : C.violet} />
          <path d={`M${x + 10} ${y - 12}l16-16v40l-16 16z`} fill={block ? "#8eafff" : dark} stroke={block ? C.blue : C.violet} />
          {block && <T x={x - 10} y={y + 9} size={24} weight={800} fill={C.blue}>A</T>}
        </g>
      );
    }
    case "cylinder": return <g {...s} strokeWidth={2.5}><path d={`M${x - 22} ${y - 20}v40a22 8 0 0 0 44 0v-40`} /><ellipse cx={x} cy={y - 20} rx={22} ry={8} fill="#ece5ff" /></g>;
    case "cone": return <g {...s} strokeWidth={2.5}><path d={`M${x - 24} ${y + 20}L${x} ${y - 30}L${x + 24} ${y + 20}a24 8 0 0 1-48 0z`} /><path d={`M${x - 24} ${y + 20}a24 8 0 0 1 48 0`} fill="none" strokeWidth={1.5} strokeDasharray="4 3" /></g>;
    case "ball": return <g><circle cx={x} cy={y} r={30} fill={C.coralSoft} stroke={C.coral} strokeWidth={3} /><path d={`M${x - 30} ${y}q30-16 60 0M${x} ${y - 30}q-18 30 0 60`} fill="none" stroke={C.coral} strokeWidth={2.5} /></g>;
    case "can of soup": return <g stroke="#7f86a3" strokeWidth={2.5}><path d={`M${x - 22} ${y - 24}v46a22 7 0 0 0 44 0v-46`} fill="#e3e6f0" /><path d={`M${x - 22} ${y - 13}v28a22 7 0 0 0 44 0v-28a22 7 0 0 1-44 0`} fill={C.coral} stroke="none" /><ellipse cx={x} cy={y - 24} rx={22} ry={7} fill="#f3f5fb" /><T x={x} y={y + 8} size={13} fill={C.white} weight={800}>soup</T></g>;
    case "party hat": return <g><path d={`M${x - 24} ${y + 22}L${x} ${y - 26}L${x + 24} ${y + 22}a24 7 0 0 1-48 0z`} fill={C.blueSoft} stroke={C.blue} strokeWidth={2.5} strokeLinejoin="round" /><path d={`M${x - 16} ${y + 8}l28 10M${x - 9} ${y - 7}l19 7`} stroke={C.coral} strokeWidth={5} /><circle cx={x} cy={y - 28} r={6} fill={C.coral} /></g>;
    default: return null;
  }
}
const KNOWN = new Set(["triangle", "triangle flipped", "right triangle", "right triangle flipped", "square", "rectangle", "pentagon", "hexagon", "octagon", "circle", "sphere", "cube", "toy block", "cylinder", "cone", "ball", "can of soup", "party hat"]);
export const canDrawShape = (name: string) => KNOWN.has(name);

function Shapes({ v }: { v: Of<"shapes"> }) {
  if (!v.shapes.length || v.shapes.some((s) => !KNOWN.has(s.name))) return null;
  const labels = v.shapes.some((s) => s.label);
  const only = v.shapes.length === 1;
  // A lone shape is described without the number the question asks for.
  const label = labels ? `Pictures of ${joinWords(v.shapes.map((s) => s.label ?? s.name))}.` : `A drawing of ${joinWords(v.shapes.map((s) => DRAWN[s.name] ?? `a ${s.name}`))}.`;
  return (
    <Svg w={v.shapes.length * 88} h={labels ? 96 : 78} label={label} scale={only ? 1.5 : 1.1}>
      {v.shapes.map((s, i) => <g key={i}><Shape name={s.name} x={44 + i * 88} y={39} />{s.label && <T x={44 + i * 88} y={86} size={14}>{s.label}</T>}</g>)}
    </Svg>
  );
}

/* ---------- fractions and decimals ---------- */

const slice = (x: number, y: number, r: number, from: number, to: number) => {
  const p = (t: number) => { const a = t * Math.PI * 2 - Math.PI / 2; return `${(x + Math.cos(a) * r).toFixed(2)} ${(y + Math.sin(a) * r).toFixed(2)}`; };
  return `M${x} ${y}L${p(from)}A${r} ${r} 0 ${to - from > 0.5 ? 1 : 0} 1 ${p(to)}Z`;
};
const showFraction = (f: { n: number; d: number; label?: string }) => (f.label === undefined ? `${f.n}/${f.d}` : f.label);

function Fractions({ v }: { v: Of<"fractions"> }) {
  const label = v.items.map((f) => `a ${v.whole} cut into ${f.d} equal parts with ${f.n} shaded`).join(", ");
  if (v.whole === "circle") {
    const words = v.items.some((f) => (f.label ?? "").trim());
    return (
      <Svg w={v.items.length * 108} h={words ? 104 : 86} label={`${label}.`} scale={1.3}>
        {v.items.map((f, i) => (
          <g key={i}>
            {range(f.d).map((k) => <path key={k} d={slice(54 + i * 108, 42, 38, k / f.d, (k + 1) / f.d)} fill={k < f.n ? C.violet : C.white} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />)}
            {words && <T x={54 + i * 108} y={95} size={13}>{f.label}</T>}
          </g>
        ))}
      </Svg>
    );
  }
  const left = v.items.some((f) => showFraction(f).trim()) ? Math.max(62, 24 + Math.max(...v.items.map((f) => showFraction(f).length)) * 9) : 4;
  const W = left + 254;
  const step = v.items.length > 2 ? 30 : 42;
  const bar = step - 10;
  return (
    <Svg w={W} h={v.items.length * step + (v.ask ? 34 : -4)} label={`${label}${v.op ? `, ${v.op === "+" ? "to be added" : "to be subtracted"}` : ""}.`}>
      {v.items.map((f, i) => {
        // Improper fractions run past the first whole.
        const wholes = Math.max(1, Math.ceil(f.n / f.d));
        const most = Math.max(...v.items.map((g) => Math.max(1, Math.ceil(g.n / g.d))));
        const whole = (250 - (most - 1) * 8) / most;
        return (
          <g key={i}>
            <T x={left - 12} y={i * step + bar / 2 + 3} size={16} anchor="end" weight={800}>{`${i && v.op ? `${v.op} ` : ""}${showFraction(f)}`}</T>
            {range(wholes).flatMap((q) => range(f.d).map((k) => <rect key={`${q}-${k}`} x={left + q * (whole + 8) + (k * whole) / f.d} y={2 + i * step} width={whole / f.d} height={bar} fill={q * f.d + k < f.n ? (i && v.op ? C.coral : C.violet) : C.white} stroke={C.ink} strokeWidth={f.d > 12 ? 1 : 1.8} />))}
          </g>
        );
      })}
      {v.ask && <g><T x={left - 28} y={v.items.length * step + 16} size={18} weight={800}>=</T><Ask x={left + 12} y={v.items.length * step + 16} r={13} /></g>}
    </Svg>
  );
}

function Hundredths({ v }: { v: Of<"hundredths"> }) {
  const words = v.items.some((i) => (i.label ?? "").trim());
  return (
    <Svg w={v.items.length * 118} h={words ? 122 : 102} label={`${v.items.map((i) => `A square cut into ${i.d} equal parts with ${i.n} shaded`).join(". ")}.`}>
      {v.items.map((item, i) => {
        const x = 9 + i * 118;
        return (
          <g key={i}>
            <rect x={x} y={1} width={100} height={100} fill={C.white} />
            {range(item.n).map((k) => item.d === 10 ? <rect key={k} x={x + k * 10} y={1} width={10} height={100} fill={C.violetSoft} /> : <rect key={k} x={x + Math.floor(k / 10) * 10} y={1 + (k % 10) * 10} width={10} height={10} fill={C.violetSoft} />)}
            <path d={range(11).map((k) => `M${x + k * 10} 1v100${item.d === 100 || k % 10 === 0 ? `M${x} ${1 + k * 10}h100` : ""}`).join("")} stroke={C.violet} strokeWidth={0.9} fill="none" />
            <rect x={x} y={1} width={100} height={100} fill="none" stroke={C.ink} strokeWidth={2} />
            {words && <T x={x + 50} y={113} size={15} weight={800}>{item.label}</T>}
          </g>
        );
      })}
    </Svg>
  );
}

function Overlap({ v }: { v: Of<"overlap"> }) {
  return (
    <Svg w={170} h={126} label={`A square cut into 10 columns and 10 rows. ${v.a} columns and ${v.b} rows are coloured.`}>
      <rect x={34} y={20} width={v.a * 10} height={100} fill={C.blueSoft} opacity={0.8} />
      <rect x={34} y={20} width={100} height={v.b * 10} fill={C.coral} opacity={0.4} />
      <path d={range(11).map((k) => `M${34 + k * 10} 20v100M34 ${20 + k * 10}h100`).join("")} stroke={C.soft} strokeWidth={0.8} />
      <rect x={34} y={20} width={100} height={100} fill="none" stroke={C.ink} strokeWidth={2} />
      <T x={34 + v.a * 5} y={9} size={14} fill={C.blue} weight={800}>{`0.${v.a}`}</T>
      <T x={16} y={20 + v.b * 5} size={14} fill={C.coral} weight={800}>{`0.${v.b}`}</T>
    </Svg>
  );
}

/* ---------- measurement and geometry ---------- */

function Rectangle({ v }: { v: Of<"rectangle"> }) {
  const unit = Math.min(210 / v.w, 100 / v.h);
  const w = Math.max(v.w * unit, 34);
  const h = Math.max(v.h * unit, 26);
  const x = 78;
  return (
    <Svg w={x + w + 14} h={h + 36} label={`A rectangle. One side is ${v.wLabel === "?" ? "unknown" : v.wLabel}. The other side is ${v.hLabel}.${v.inside ? ` Its area is ${v.inside}.` : ""}${v.gap ? ` It has a ${v.gap}.` : ""}`} scale={1.3}>
      <rect x={x} y={4} width={w} height={h} fill={v.edge ? C.white : C.violetSoft} stroke={C.violet} strokeWidth={v.edge ? 5 : 2.5} />
      {v.grid && <path d={[...range(v.w - 1).map((i) => `M${x + (i + 1) * (w / v.w)} 4v${h}`), ...range(v.h - 1).map((i) => `M${x} ${4 + (i + 1) * (h / v.h)}h${w}`)].join("")} stroke={C.violet} strokeWidth={0.9} />}
      {v.gap && <g><path d={`M${x + w * 0.35} 4h${Math.max(14, (Number(v.gap.match(/\d+/)?.[0] ?? 1) * w) / v.w)}`} stroke={C.white} strokeWidth={7} /><T x={x + w / 2} y={4 + h / 2} size={13} fill={C.soft}>{v.gap}</T></g>}
      {v.inside && <T x={x + w / 2} y={4 + h / 2} size={Math.min(14, w / 9)}>{v.inside}</T>}
      {v.wLabel === "?" ? <Ask x={x + w / 2} y={h + 22} /> : <T x={x + w / 2} y={h + 22} size={15} weight={800}>{v.wLabel}</T>}
      <T x={x - 9} y={4 + h / 2} size={15} anchor="end" weight={800}>{v.hLabel}</T>
    </Svg>
  );
}

function Angle({ v }: { v: Of<"angle"> }) {
  const R = 84;
  const cx = v.mode === "turn" ? 60 : 110;
  const cy = v.mode === "turn" ? 60 : 98;
  const p = (deg: number, r = R): [number, number] => [cx + Math.cos((deg * Math.PI) / 180) * r, cy - Math.sin((deg * Math.PI) / 180) * r];
  const arc = (from: number, to: number, r: number) => `M${p(from, r).join(" ")}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 0 ${p(to, r).join(" ")}`;
  if (v.mode === "turn") {
    const a = 90 - v.degrees;
    return (
      <Svg w={120} h={120} label="A circle with part of the way around coloured, starting at the top." scale={1.2}>
        <circle cx={60} cy={60} r={50} fill={C.white} stroke={C.line} strokeWidth={3} />
        {v.degrees >= 360 ? <circle cx={60} cy={60} r={50} fill={C.violetSoft} stroke={C.violet} strokeWidth={3} /> : <path d={`M60 60L60 10A50 50 0 ${v.degrees > 180 ? 1 : 0} 1 ${p(a, 50).join(" ")}Z`} fill={C.violetSoft} stroke={C.violet} strokeWidth={3} strokeLinejoin="round" />}
      </Svg>
    );
  }
  const whole = v.whole ?? v.degrees;
  const ray = (deg: number, color: string = C.ink) => <line x1={cx} y1={cy} x2={p(deg)[0]} y2={p(deg)[1]} stroke={color} strokeWidth={4} strokeLinecap="round" />;
  return (
    <Svg w={220} h={108} label={v.mode === "plain" ? "An angle made by two rays." : `A ${whole === 90 ? "right" : "straight"} angle split into two parts. One part is ${v.degrees} degrees and the other is unknown.`} scale={1.3}>
      {v.mode === "plain" ? <path d={`${arc(0, v.degrees, 28)}L${cx} ${cy}Z`} fill={C.violetSoft} /> : (
        <g fill="none" strokeWidth={3}><path d={arc(0, v.degrees, 32)} stroke={C.blue} /><path d={arc(v.degrees, whole, 26)} stroke={C.coral} />
          <T x={p(v.degrees / 2, 58)[0]} y={p(v.degrees / 2, 58)[1]} size={14} weight={800}>{`${v.degrees}°`}</T>
          <Ask x={p((v.degrees + whole) / 2, 52)[0]} y={p((v.degrees + whole) / 2, 52)[1]} />
        </g>
      )}
      {ray(0)}{ray(whole)}{v.mode === "split" && ray(v.degrees, C.soft)}
      <circle cx={cx} cy={cy} r={4.5} fill={C.ink} />
    </Svg>
  );
}

function CubeTrains({ v }: { v: Of<"cube-trains"> }) {
  const most = Math.max(...v.rows.map((r) => r.n ?? 0));
  const s = Math.min(24, 250 / most);
  return (
    <Svg w={78 + most * s} h={v.rows.length * (s + 14)} label={`${v.rows.map((r) => (r.n === null ? `The ${r.name} is not measured yet` : `${r.name}: ${r.n} cubes long`)).join(". ")}.`}>
      {v.rows.map((r, i) => {
        const y = 6 + i * (s + 14);
        return (
          <g key={i}>
            <T x={64} y={y + s / 2 + 1} size={14} anchor="end">{r.name}</T>
            {r.n === null ? <Ask x={76 + s / 2} y={y + s / 2} r={s / 2} /> : range(r.n).map((k) => <rect key={k} x={74 + k * s} y={y} width={s - 2} height={s - 2} rx={3} fill={i ? C.coralSoft : C.blueSoft} stroke={i ? C.coral : C.blue} strokeWidth={2} />)}
          </g>
        );
      })}
    </Svg>
  );
}

function Box({ v }: { v: Of<"box"> }) {
  const u = Math.min(130 / v.l, 84 / v.h, 60 / v.w, 40);
  const L = v.l * u;
  const H = v.h * u;
  const d = v.w * u * 0.5;
  const each = L + d + 34;
  const count = v.count ?? 1;
  const box = (x: number, first: boolean): ReactNode => {
    const y = d + 3;
    return (
      <g key={x} stroke={C.violet} strokeWidth={2.5} strokeLinejoin="round">
        <path d={`M${x} ${y}h${L}v${H}h${-L}z`} fill={C.violetSoft} />
        <path d={`M${x} ${y}l${d} ${-d}h${L}l${-d} ${d}z`} fill="#ece5ff" />
        <path d={`M${x + L} ${y}l${d} ${-d}v${H}l${-d} ${d}z`} fill="#c3b0ff" />
        {v.cubes && <path fill="none" strokeWidth={0.8} d={[
          ...range(v.l - 1).map((i) => `M${x + (i + 1) * u} ${y}v${H}M${x + (i + 1) * u} ${y}l${d} ${-d}`),
          ...range(v.h - 1).map((i) => `M${x} ${y + (i + 1) * u}h${L}l${d} ${-d}`),
          ...range(v.w - 1).map((i) => { const s = ((i + 1) / v.w) * d; return `M${x + s} ${y - s}h${L}v${H}`; }),
        ].join("")} />}
        {first && (
          <g stroke="none">
            <T x={x + L / 2} y={y + H + 13} size={14} weight={800}>{v.labels[0]}</T>
            <T x={x + L + d / 2 + 6} y={y + H - d / 2 + 11} size={14} anchor="start" weight={800}>{v.labels[1]}</T>
            {v.labels[2] === "?" ? <Ask x={x - 18} y={y + H / 2} r={11} /> : <T x={x - 8} y={y + H / 2} size={14} anchor="end" weight={800}>{v.labels[2]}</T>}
          </g>
        )}
      </g>
    );
  };
  return (
    <Svg w={46 + each * count} h={H + d + 26} label={`${count > 1 ? `${count} boxes the same size. Each` : "A box. It"} is ${v.labels[0]} long and ${v.labels[1]} wide. Its height is ${v.labels[2] === "?" ? "unknown" : v.labels[2]}.`} scale={count > 1 ? 0.95 : 1.3}>
      {range(count).map((i) => box(44 + i * each, i === 0))}
    </Svg>
  );
}

/* ---------- graphs ---------- */

function Votes({ v }: { v: Of<"votes"> }) {
  const top = Math.ceil(Math.max(...v.bars.map((b) => b.n)) / 5) * 5;
  const y = (n: number) => 108 - (n / top) * 98;
  return (
    <Svg w={270} h={132} label={`A bar graph of votes. ${v.bars.map((b) => `${b.label}: ${b.n}`).join(", ")}.`}>
      {range(top / 5 + 1).map((i) => <g key={i}><line x1={34} x2={262} y1={y(i * 5)} y2={y(i * 5)} stroke={i ? C.graySoft : C.ink} strokeWidth={i ? 1 : 2} /><T x={26} y={y(i * 5)} size={12} anchor="end" fill={C.soft}>{i * 5}</T></g>)}
      {v.bars.map((b, i) => (
        <g key={b.label}>
          <path d={`M${54 + i * 74} 108V${y(b.n) + 4}q0-4 4-4h36q4 0 4 4V108z`} fill={C.blue} />
          <T x={76 + i * 74} y={y(b.n) + 12} size={13} fill={C.white} weight={800}>{b.n}</T>
          <T x={76 + i * 74} y={122} size={14}>{b.label}</T>
        </g>
      ))}
    </Svg>
  );
}

const STAR = polygonStar();
function polygonStar() { return range(10).map((i) => { const a = (i * Math.PI) / 5 - Math.PI / 2; const r = i % 2 ? 4.4 : 10; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; }).join(" "); }

function Pictograph({ v }: { v: Of<"pictograph"> }) {
  const most = Math.max(...v.rows.map((r) => r.n));
  const w = 64 + most * 25;
  const star = (x: number, y: number, key?: number) => <polygon key={key} points={STAR} transform={`translate(${x} ${y})`} fill={C.sun} stroke="#a86c00" strokeWidth={1.2} strokeLinejoin="round" />;
  return (
    <Svg w={Math.max(w, 230)} h={v.rows.length * 32 + 30} label={`A picture graph. Each star stands for ${v.key}. ${v.rows.map((r) => `${r.label} has ${r.n} stars`).join(". ")}.`}>
      {v.rows.map((r, i) => <g key={r.label}><T x={44} y={17 + i * 32} size={15} anchor="end">{r.label}</T><line x1={52} x2={52} y1={2} y2={v.rows.length * 32} stroke={C.ink} strokeWidth={2} />{range(r.n).map((k) => star(68 + k * 25, 17 + i * 32, k))}</g>)}
      {star(64, v.rows.length * 32 + 16)}
      <T x={80} y={v.rows.length * 32 + 17} size={13} anchor="start" fill={C.soft}>{`= ${v.key}`}</T>
    </Svg>
  );
}

function DotPlot({ v }: { v: Of<"dot-plot"> }) {
  const min = Math.min(...v.values) - 1;
  const max = Math.max(...v.values) + 1;
  const s = Math.min(26, 300 / (max - min));
  const tallest = Math.max(...v.values.map((n) => v.values.filter((m) => m === n).length));
  const base = tallest * 18 + 6;
  const x = (n: number) => 16 + (n - min) * s;
  const seen: Record<number, number> = {};
  return (
    <Svg w={(max - min) * s + 32} h={base + 26} label={`A dot plot of the scores ${v.values.join(", ")}.`}>
      <line x1={4} x2={(max - min) * s + 28} y1={base} y2={base} stroke={C.ink} strokeWidth={2} />
      {range(max - min + 1).map((i) => <g key={i}><line x1={x(min + i)} x2={x(min + i)} y1={base} y2={base + 5} stroke={C.ink} strokeWidth={1.5} /><T x={x(min + i)} y={base + 16} size={s < 18 ? 10 : 13}>{min + i}</T></g>)}
      {v.values.map((n, i) => { const k = (seen[n] = (seen[n] ?? 0) + 1); return <circle key={i} cx={x(n)} cy={base - k * 17 + 6} r={7} fill={C.blue} />; })}
    </Svg>
  );
}

function Columns({ v }: { v: Of<"columns"> }) {
  const top = Math.max(...v.values.map((n) => n ?? 0), (v.mean ?? 0) + 2);
  const y = (n: number) => 104 - (n / top) * 92;
  return (
    <Svg w={v.values.length * 54 + 78} h={126} label={`Columns for the scores ${v.values.map((n) => n ?? "unknown").join(", ")}.${v.mean ? ` A line marks the mean, ${v.mean}.` : ""}`}>
      <line x1={8} x2={v.values.length * 54 + 16} y1={104} y2={104} stroke={C.ink} strokeWidth={2} />
      {v.values.map((n, i) => {
        const x = 20 + i * 54;
        return n === null ? <g key={i}><rect x={x} y={34} width={36} height={70} fill={C.white} stroke={C.coral} strokeWidth={2} strokeDasharray="5 4" /><T x={x + 18} y={116} size={15} fill={C.coral} weight={800}>?</T></g>
          : <g key={i}><rect x={x} y={y(n)} width={36} height={104 - y(n)} fill={C.blueSoft} stroke={C.blue} strokeWidth={2} /><T x={x + 18} y={116} size={15}>{n}</T></g>;
      })}
      {v.mean && <g><line x1={8} x2={v.values.length * 54 + 12} y1={y(v.mean)} y2={y(v.mean)} stroke={C.coral} strokeWidth={2.5} strokeDasharray="7 5" /><T x={v.values.length * 54 + 16} y={y(v.mean)} size={13} anchor="start" fill="#b7330f">{`mean ${v.mean}`}</T></g>}
    </Svg>
  );
}

function Coordinates({ v }: { v: Of<"coordinates"> }) {
  const s = 150 / v.max;
  const x = (n: number) => 24 + n * s;
  const y = (n: number) => 158 - n * s;
  const point = ([a, b]: [number, number]) => (
    <g><circle cx={x(a)} cy={y(b)} r={5.5} fill={C.coral} /><T x={x(a) + 8} y={y(b) - 9} size={11.5} anchor="start" weight={800}>{`(${a}, ${b})`}</T></g>
  );
  return (
    <Svg w={212} h={176} label={`A coordinate grid with a point at (${v.start.join(", ")})${v.end ? ` and a point at (${v.end.join(", ")})` : ""}.`} scale={1.15}>
      <path d={range(v.max + 1).map((i) => `M${x(i)} ${y(0)}V${y(v.max)}M${x(0)} ${y(i)}H${x(v.max)}`).join("")} stroke={C.graySoft} strokeWidth={1} />
      <path d={`M${x(0)} ${y(v.max) - 5}V${y(0)}H${x(v.max) + 5}`} fill="none" stroke={C.ink} strokeWidth={2.5} strokeLinecap="round" />
      {range(v.max + 1).filter((i) => i % 2 === 0).map((i) => <g key={i}><T x={x(i)} y={y(0) + 11} size={10}>{i}</T><T x={x(0) - 9} y={y(i)} size={10}>{i}</T></g>)}
      {point(v.start)}{v.end && point(v.end)}
    </Svg>
  );
}

export function MathPicture({ v }: { v: MathVisual }) {
  switch (v.kind) {
    case "counters": return <Counters v={v} />;
    case "dot-rows": return <DotRows v={v} />;
    case "track": return <Track v={v} />;
    case "number-line": return <NumberLine v={v} />;
    case "blocks": return <Blocks v={v} />;
    case "place-chart": return <PlaceChart v={v} />;
    case "array": return <ArrayDots v={v} />;
    case "groups": return <Groups v={v} />;
    case "pairs": return <Pairs v={v} />;
    case "bars": return <Bars v={v} />;
    case "coins": return <Coins v={v} />;
    case "price": return <Price v={v} />;
    case "clocks": return <Clocks v={v} />;
    case "day-line": return <DayLine />;
    case "shapes": return <Shapes v={v} />;
    case "fractions": return <Fractions v={v} />;
    case "hundredths": return <Hundredths v={v} />;
    case "overlap": return <Overlap v={v} />;
    case "rectangle": return <Rectangle v={v} />;
    case "angle": return <Angle v={v} />;
    case "cube-trains": return <CubeTrains v={v} />;
    case "box": return <Box v={v} />;
    case "votes": return <Votes v={v} />;
    case "pictograph": return <Pictograph v={v} />;
    case "dot-plot": return <DotPlot v={v} />;
    case "columns": return <Columns v={v} />;
    case "coordinates": return <Coordinates v={v} />;
  }
}
