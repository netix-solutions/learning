import type { ReactNode } from "react";
import type { TopicVisual } from "@/lib/question-visuals/types";
import { Arrow, Ask, C, range, Svg, T } from "./parts";

type Of<K extends TopicVisual["kind"]> = Extract<TopicVisual, { kind: K }>;

const Buyer = ({ x, y, color }: { x: number; y: number; color: string }) => <g><circle cx={x} cy={y - 7} r={4.5} fill={color} /><path d={`M${x - 7} ${y + 8}a7 8 0 0 1 14 0z`} fill={color} /></g>;

function Market({ v }: { v: Of<"market"> }) {
  const cols = (n: number) => (n > 15 ? 10 : n > 6 ? 5 : 3);
  const block = (n: number, left: number, title: string, draw: (x: number, y: number, i: number) => ReactNode) => {
    const c = cols(n);
    const step = c === 10 ? 15 : 24;
    return (
      <g>
        <T x={left + 80} y={12} size={14}>{title}</T>
        {range(n).map((i) => draw(left + 80 + ((i % c) - (Math.min(c, n) - 1) / 2) * step, 40 + Math.floor(i / c) * 24, i))}
      </g>
    );
  };
  return (
    <Svg w={340} h={102} label={`${v.items} things for sale and ${v.buyers} people who want one.`}>
      <rect x={1} y={24} width={158} height={76} rx={10} fill={C.bluePale} /><rect x={181} y={24} width={158} height={76} rx={10} fill={C.bluePale} />
      {block(v.items, 0, "for sale", (x, y, i) => <g key={i}><rect x={x - 8} y={y - 6} width={16} height={14} rx={2} fill={C.coral} /><path d={`M${x} ${y - 6}V${y + 8}M${x - 8} ${y - 1}H${x + 8}`} stroke={C.white} strokeWidth={2} /></g>)}
      {block(v.buyers, 180, "people who want one", (x, y, i) => <Buyer key={i} x={x} y={y} color={C.blue} />)}
    </Svg>
  );
}

const Box = ({ x, w, label, tone = C.bluePale, edge = C.blueSoft }: { x: number; w: number; label: string; tone?: string; edge?: string }) => <g><rect x={x} y={18} width={w} height={42} rx={10} fill={tone} stroke={edge} strokeWidth={2.5} />{label === "?" ? <Ask x={x + w / 2} y={39} r={13} /> : <T x={x + w / 2} y={39.5} size={16}>{label}</T>}</g>;

function Swap({ v }: { v: Of<"swap"> }) {
  return (
    <Svg w={330} h={78} label={`${v.left} goes one way and ${v.right === "?" ? "something else" : v.right} comes back.`}>
      <Box x={2} w={112} label={v.left} /><Box x={216} w={112} label={v.right} tone="#fff1ec" edge={C.coralSoft} />
      <Arrow from={[126, 28]} to={[204, 28]} color={C.blue} width={4} /><Arrow from={[204, 52]} to={[126, 52]} color={C.coral} width={4} />
    </Svg>
  );
}

function Choice({ v }: { v: Of<"choice"> }) {
  return (
    <Svg w={310} h={88} label={`Two choices. ${v.picked} is picked. ${v.other} is not picked and is marked with a question mark.`}>
      <Box x={14} w={124} label={v.picked} tone="#e2f8ea" edge={C.green} />
      <circle cx={136} cy={19} r={11} fill={C.green} /><path d="M130 19l4 5l8 -9" stroke={C.white} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={172} y={18} width={124} height={42} rx={10} fill={C.white} stroke={C.gray} strokeWidth={2.5} strokeDasharray="7 5" /><T x={234} y={39.5} size={16} fill={C.soft}>{v.other}</T><Ask x={294} y={19} />
      <T x={76} y={76} size={13}>picked</T><T x={234} y={76} size={13}>given up</T>
    </Svg>
  );
}

const BRANCHES = [
  { id: "legislative", who: "Congress", job: ["makes", "laws"] },
  { id: "executive", who: "President", job: ["carries out", "laws"] },
  { id: "judicial", who: "Courts", job: ["decide what", "laws mean"] },
] as const;

function Building({ x, of }: { x: number; of: string }) {
  return (
    <g transform={`translate(${x} 0)`} fill={C.blue}>
      {of === "legislative" && <><path d="M-14 38a14 14 0 0 1 28 0z" /><path d="M0 14V24" stroke={C.blue} strokeWidth={3} /><rect x={-28} y={38} width={56} height={5} /></>}
      {of === "executive" && <path d="M-28 34L0 22L28 34V43H-28z" />}
      {of === "judicial" && <path d="M-28 36L0 18L28 36V43H-28z" />}
      {range(5).map((i) => <rect key={i} x={-25 + i * 11.2} y={45} width={5.5} height={17} />)}
      <rect x={-30} y={63} width={60} height={5} />
    </g>
  );
}

function Branches({ v }: { v: Of<"branches"> }) {
  // Only what the question already says is shown; the part it asks for is left off.
  const names = v.hide !== "names"; const jobs = v.hide !== "job"; const who = v.hide === "job" || v.ask === "all";
  return (
    <Svg w={372} h={138} label={`Three parts of the government, side by side.${names ? ` ${BRANCHES.filter((b) => !(v.hide === "name" && b.id === v.ask)).map((b) => b.id).join(", ")}.` : ""}${v.ask === "all" ? "" : " One is marked with a question mark."}`}>
      {BRANCHES.map((b, i) => {
        const x = 62 + i * 124; const asked = b.id === v.ask;
        const hideName = v.hide === "name" && asked;
        return (
          <g key={b.id}>
            <rect x={x - 57} y={2} width={114} height={134} rx={12} fill={asked ? "#fff1ec" : C.bluePale} stroke={asked ? C.coral : C.blueSoft} strokeWidth={2.5} />
            <Building x={x} of={b.id} />
            {names && !hideName && <T x={x} y={84} size={15} weight={800}>{b.id}</T>}
            {(hideName || (asked && !names)) && <Ask x={x} y={86} r={11} />}
            {asked && v.hide === "job" ? <Ask x={x} y={122} r={10} /> : null}
            {who && <T x={x} y={101} size={13} fill={C.soft}>{b.who}</T>}
            {jobs && v.ask !== "all" && b.job.map((line, j) => <T key={line} x={x} y={(names ? 106 : 107) + j * 15} size={12.5}>{line}</T>)}
          </g>
        );
      })}
      {v.ask === "all" && [124, 248].map((x) => <g key={x}><Arrow from={[x - 10, 122]} to={[x + 11, 122]} color={C.coral} /><Arrow from={[x + 10, 114]} to={[x - 11, 114]} color={C.coral} /></g>)}
    </Svg>
  );
}

function Levels({ v }: { v: Of<"levels"> }) {
  const rows = [["national", "whole country", 150], ["state", "one state", 104], ["local", "city or town", 58]] as const;
  return (
    <Svg w={v.names ? 330 : 320} h={152} label={`Three circles, one inside the next. The biggest is the whole country, then one state, then a city or town.${v.names ? " The smallest is named local and the middle one state. The biggest is marked with a question mark." : ""}`}>
      {rows.map(([id, area, d], i) => {
        const top = 151 - d;
        return (
          <g key={id}>
            <circle cx={78} cy={151 - d / 2} r={d / 2} fill={[C.bluePale, C.blueSoft, C.blue][i]} stroke={C.blue} strokeWidth={2} />
            <path d={`M${78 + (i === 2 ? 14 : 20)} ${top + (i === 2 ? 26 : 16)}L176 ${[17, 66, 118][i]}`} stroke={C.ink} strokeWidth={1.8} />
            <circle cx={78 + (i === 2 ? 14 : 20)} cy={top + (i === 2 ? 26 : 16)} r={3} />
            {v.names ? <>{id === "national" ? <Ask x={196} y={18} /> : <T x={182} y={[17, 66, 118][i]} size={16} weight={800} anchor="start">{id}</T>}<T x={id === "national" ? 216 : id === "state" ? 226 : 224} y={[17, 66, 118][i]} size={12.5} fill={C.soft} anchor="start">{area}</T></> : <T x={182} y={[17, 66, 118][i]} size={15} anchor="start">{area}</T>}
          </g>
        );
      })}
    </Svg>
  );
}

function Bill({ v }: { v: Of<"bill"> }) {
  const steps = [["an idea is", "written down"], ["Congress", "votes"], ["the President", "signs it"], ["it is a law"]];
  return (
    <Svg w={432} h={104} scale={1.1} label={`How a law is made, in four steps. Step ${v.ask + 1} is marked with a question mark.`}>
      {steps.map((lines, i) => {
        const x = 50 + i * 111;
        return (
          <g key={i}>
            {i > 0 && <Arrow from={[x - 76, 34]} to={[x - 36, 34]} color={C.gray} />}
            <g transform={`translate(${x} 34)`}>
              {i === 0 && <><path d="M-20 -26H12L22 -16V26H-20z" fill={C.white} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" /><path d="M-11 -10H12M-11 0H12M-11 10H4" stroke={C.gray} strokeWidth={3} /></>}
              {i === 1 && <><rect x={-24} y={-4} width={48} height={30} rx={3} fill={C.blue} /><rect x={-12} y={-7} width={24} height={5} rx={2} fill={C.ink} /><rect x={-9} y={-26} width={18} height={20} fill={C.white} stroke={C.ink} strokeWidth={2} /></>}
              {i === 2 && (v.ask === 2 ? null : <><path d="M-22 -22H22V26H-22z" fill={C.white} stroke={C.ink} strokeWidth={2.5} /><path d="M-14 12q5 -10 9 0t9 0t8 -2" stroke={C.blue} strokeWidth={2.5} fill="none" /><path d="M10 4L26 -18" stroke={C.coral} strokeWidth={5} strokeLinecap="round" /></>)}
              {i === 3 && <><path d="M-20 -26H20V26H-20z" fill={C.ink} /><path d="M-14 -26V26" stroke={C.sun} strokeWidth={3} /><T x={4} y={0} fill={C.white} size={13} weight={800}>LAW</T></>}
            </g>
            {i === v.ask ? <Ask x={x} y={i === 2 ? 34 : 84} r={i === 2 ? 18 : 12} /> : lines.map((line, j) => <T key={line} x={x} y={76 + j * 16} size={13}>{line}</T>)}
          </g>
        );
      })}
    </Svg>
  );
}

const starPath = (x: number, y: number, r: number) => `M${range(10).map((i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; const q = i % 2 ? r * 0.382 : r; return `${(x + Math.cos(a) * q).toFixed(2)} ${(y + Math.sin(a) * q).toFixed(2)}`; }).join("L")}z`;

/** The real proportions: 13 stripes, 9 rows of stars, hoist 1 by fly 1.9. */
function Flag() {
  const H = 130; const W = H * 1.9; const s = H / 13; const cw = H * 0.76; const ch = s * 7;
  const stars = range(9).flatMap((row) => range(row % 2 ? 5 : 6).map((col) => [(cw / 12) * (row % 2 ? 2 + col * 2 : 1 + col * 2), (ch / 10) * (row + 1)]));
  return (
    <Svg w={W} h={H} label="The flag the question is about.">
      {range(13).map((i) => <rect key={i} y={i * s} width={W} height={s + 0.2} fill={i % 2 ? C.white : "#b22234"} />)}
      <rect width={cw} height={ch} fill="#3c3b6e" />
      <path d={stars.map(([x, y]) => starPath(x, y, s * 0.4)).join("")} fill={C.white} />
      <rect x={0.5} y={0.5} width={W - 1} height={H - 1} fill="none" stroke={C.line} />
    </Svg>
  );
}

function TrafficLight({ v }: { v: Of<"traffic-light"> }) {
  const colors = { red: "#e5383b", yellow: C.sun, green: "#19b45b" };
  return (
    <Svg w={70} h={140} scale={1.05} label={`A traffic light. The ${v.light} light is on.`}>
      <rect x={9} y={2} width={52} height={136} rx={14} fill={C.ink} />
      {(["red", "yellow", "green"] as const).map((c, i) => <circle key={c} cx={35} cy={26 + i * 44} r={17} fill={c === v.light ? colors[c] : "#44476f"} />)}
    </Svg>
  );
}

function Timeline({ v }: { v: Of<"timeline"> }) {
  const years = v.events.map((e) => e.year); const from = Math.min(...years); const to = Math.max(...years);
  const x = (y: number) => 60 + ((y - from) / (to - from)) * 260;
  const plain = v.events.every((e) => e.label === String(e.year));
  return (
    <Svg w={380} h={plain ? 54 : 104} label={`A line of years. ${v.events.map((e) => (plain ? e.label : `${e.year}: ${e.label}`)).join(". ")}.`}>
      <Arrow from={[14, plain ? 18 : 58]} to={[370, plain ? 18 : 58]} color={C.blue} width={4} />
      {v.events.map((e, i) => {
        const y = plain ? 18 : 58; const up = !plain && i % 2 === 1; const words = e.label.split(" "); const cut = Math.ceil(words.length / 2);
        return (
          <g key={e.year}>
            <circle cx={x(e.year)} cy={y} r={7} fill={C.white} stroke={C.coral} strokeWidth={3.5} />
            <T x={x(e.year)} y={plain ? 40 : up ? 78 : 40} size={14} weight={800}>{e.year}</T>
            {!plain && (words.length > 3 ? [words.slice(0, cut).join(" "), words.slice(cut).join(" ")] : [e.label]).map((line, j, all) => <T key={line} x={x(e.year)} y={up ? 94 + j * 13 : 23 - (all.length - 1 - j) * 13} size={12}>{line}</T>)}
          </g>
        );
      })}
    </Svg>
  );
}

function Strip({ v }: { v: Of<"strip"> }) {
  const w = 98;
  return (
    <Svg w={v.items.length * w + 4} h={48} label={`In order: ${v.items.map((item, i) => (i === v.ask ? "a missing word" : item)).join(", ")}.`}>
      {v.items.map((item, i) => (
        <g key={item}>
          <rect x={i * w + 4} y={3} width={w - 6} height={42} rx={10} fill={i === v.ask ? "#fff1ec" : C.bluePale} stroke={i === v.ask ? C.coral : C.blueSoft} strokeWidth={2.5} />
          {i === v.ask ? <Ask x={i * w + 50} y={24} /> : <T x={i * w + 50} y={24.5} size={15}>{item}</T>}
        </g>
      ))}
    </Svg>
  );
}

export function SocialPicture({ v }: { v: TopicVisual }) {
  switch (v.kind) {
    case "market": return <Market v={v} />;
    case "swap": return <Swap v={v} />;
    case "choice": return <Choice v={v} />;
    case "branches": return <Branches v={v} />;
    case "levels": return <Levels v={v} />;
    case "bill": return <Bill v={v} />;
    case "flag": return <Flag />;
    case "traffic-light": return <TrafficLight v={v} />;
    case "timeline": return <Timeline v={v} />;
    case "strip": return <Strip v={v} />;
    default: return null;
  }
}
