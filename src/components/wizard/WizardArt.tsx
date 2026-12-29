import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import type { Rune, RuneShape } from "@/lib/wizard/puzzles";
import { spellOf, type SpellId, type Treasure } from "@/lib/wizard/spells";
import door from "../../../public/images/wizard/castle.webp";
import map from "../../../public/images/wizard/map.webp";

const PICTURES: Record<"castle" | "map", StaticImageData> = { castle: door, map };
/** A view of Wizard World. It fills the box around it. */
export function WizardPicture({ id, sizes = "100vw" }: { id: keyof typeof PICTURES; sizes?: string }) {
  return <Image src={PICTURES[id]} alt="" fill sizes={sizes} draggable={false} className="object-cover" />;
}

const STAR = "M20 3.5l4.9 10.6 11.6 1.4-8.6 7.9 2.3 11.5L20 29.2 9.8 34.9l2.3-11.5-8.6-7.9 11.6-1.4Z";
const SHAPES: Record<RuneShape, ReactNode> = {
  star: <path d={STAR} />,
  moon: <path d="M25.5 4.5a16 16 0 1 0 10 23.3A14.5 14.5 0 0 1 25.5 4.500Z" />,
  sun: <><circle cx="20" cy="20" r="8.5" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M17.3 9 20 2.5 22.7 9Z" transform={`rotate(${i * 45} 20 20)`} />)}</>,
  drop: <path d="M20 3c6.5 8.5 11.5 14.5 11.5 21a11.5 11.5 0 0 1-23 0C8.5 17.5 13.5 11.5 20 3Z" />,
  leaf: <path d="M33.5 5.500C17 5 7 12 7 23c0 3 .8 5.2 2 7l-4 5.5 2.8 1.800L12 32c10.5 3.5 23-4 21.5-26.500ZM13 27.500C16 20 21 15 27 11.5 22.5 17 17.5 22 15.5 28.500Z" fillRule="evenodd" />,
  heart: <path d="M20 35C8 26.5 3.5 20.5 3.5 14A8.8 8.8 0 0 1 20 9.8 8.8 8.8 0 0 1 36.5 14C36.5 20.5 32 26.5 20 35Z" />,
  bolt: <path d="M23.5 2.5 7 22.500h10.500L14 37.5 33 16.500H21.500Z" />,
  gem: <path d="M11 6h18l8 10-17 20L3 16ZM3 16h34M13.5 16 20 35.5 26.5 16 20 6Z" />,
};
/** A rune: a shape in a color, sometimes turned. */
export function RuneArt({ rune, className }: { rune: Rune; className?: string }) {
  return <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill={rune.color} style={rune.turn ? { transform: `rotate(${rune.turn * 90}deg)` } : undefined}><g stroke={rune.shape === "gem" ? "#ffffff90" : "none"} strokeWidth="1.5" strokeLinejoin="round">{SHAPES[rune.shape]}</g></svg>;
}

const WORDS: Record<string, ReactNode> = {
  sun: <g fill="#ffb71c">{SHAPES.sun}</g>, moon: <g fill="#8d9cf5">{SHAPES.moon}</g>, star: <g fill="#ffb71c">{SHAPES.star}</g>, leaf: <g fill="#3fae4a">{SHAPES.leaf}</g>, drop: <g fill="#2f9df0">{SHAPES.drop}</g>, heart: <g fill="#f0476b">{SHAPES.heart}</g>,
  hat: <><path d="M10 28 21 5c2-3 6-3 9-1l-5 3 5 21Z" fill="#6a3fc0" /><ellipse cx="20" cy="30" rx="17.5" ry="5.5" fill="#4b2a94" /><path d="M10.5 27c5 3 14.5 3 19 0l-1-4.500c-5 2.5-11 2.5-15.5 0Z" fill="#ffc531" /></>,
  key: <path d="M12.5 3.500a9 9 0 0 1 3.3 17.400V24H20v4h-4.200v3H20v4.500h-7.500l-3.3-3V20.900A9 9 0 0 1 12.5 3.500Zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" transform="translate(6.5)" fill="#f0a91e" fillRule="evenodd" />,
  bell: <><circle cx="20" cy="33" r="4" fill="#b87514" /><path d="M20 3a3 3 0 0 1 3 3c6 1.5 9 6.5 9 12.5 0 6 1.5 8.5 4 11.500H4c2.5-3 4-5.5 4-11.500C8 12.5 11 7.5 17 6a3 3 0 0 1 3-3Z" fill="#ffc02a" /></>,
  book: <><path d="M20 10C15.5 6.5 9.5 5.5 3 6v24c6.5-.5 12.5.5 17 4 4.5-3.5 10.5-4.5 17-4V6c-6.5-.5-12.5.5-17 4Z" fill="#2f6fd8" /><path d="M18.5 12C14.5 9.5 10.5 8.5 6 8.700v18.600c4.5-.2 8.5.7 12.5 3Zm3 0c4-2.5 8-3.5 12.5-3.300v18.600c-4.5-.2-8.5.7-12.5 3Z" fill="#fff7e4" /></>,
};
export function WordPicture({ word }: { word: string }) { return <svg viewBox="0 0 40 40" className="word-picture" aria-hidden="true">{WORDS[word]}</svg>; }

/** What a spell does, as a little sign. */
const SIGNS: Record<SpellId, ReactNode> = {
  spark: <path d={STAR} />,
  glow: <><path d="M12 13h16l2 16H10Z" /><path d="M13 9h14l2 4H11ZM17 5h6v4h-6ZM9 29h22v4H9Z" /></>,
  bubbles: <><circle cx="16" cy="22" r="12" /><circle cx="31" cy="10" r="6" /><circle cx="32" cy="29" r="4" /><path d="M9.5 20a7 7 0 0 1 5-5" fill="none" stroke="var(--sign)" strokeWidth="2.5" strokeLinecap="round" /></>,
  paint: <><path d="M20 5C10.5 5 3.5 11.5 3.5 20S10.5 35 18 35c3 0 4-2 3-4.500s.5-4.5 3.5-4.500H30c4 0 6.5-3 6.5-7C36.5 11 29.5 5 20 5Z" /><g fill="var(--sign)"><circle cx="12" cy="20" r="2.7" /><circle cx="16.5" cy="12.5" r="2.7" /><circle cx="25" cy="12" r="2.7" /></g></>,
  float: <path d="M20 3 32 16h-7v7H15v-7H8ZM8 28h24v3.500H8ZM12 34h16v3H12Z" />,
  bloom: <>{Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx="20" cy="10" rx="5.5" ry="7.5" transform={`rotate(${i * 60} 20 20)`} />)}<circle cx="20" cy="20" r="5.5" fill="var(--sign)" /></>,
  dance: <path d="M15 8.5 33 4v20.500a5.5 5.5 0 1 1-4-5.300V12l-10 2.500V29a5.5 5.5 0 1 1-4-5.300Z" />,
  frost: <g fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round">{[0, 60, 120].map((a) => <path key={a} d="M20 4v32M15.5 8 20 12l4.5-4M15.5 32l4.5-4 4.5 4" transform={`rotate(${a} 20 20)`} />)}</g>,
  frog: <><circle cx="12" cy="12" r="6.5" /><circle cx="28" cy="12" r="6.5" /><ellipse cx="20" cy="23" rx="16" ry="12.5" /><g fill="var(--sign)"><circle cx="12" cy="11.5" r="3" /><circle cx="28" cy="11.5" r="3" /></g><path d="M10.5 24c5 5.5 14 5.5 19 0" fill="none" stroke="var(--sign)" strokeWidth="2.6" strokeLinecap="round" /></>,
  giant: <path d="M20 3 33 17h-7v19H14V17H7Z" />,
  fireworks: <g fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round">{Array.from({ length: 8 }, (_, i) => <path key={i} d="M20 14V9M20 5.500V4" transform={`rotate(${i * 45} 20 20)`} />)}<circle cx="20" cy="20" r="1.5" /></g>,
  dragon: <><path d="M8 2c1 5 3 8 6 10a17 17 0 0 1 12 0c3-2 5-5 6-10 4 5 4 11 1 15l5-1c0 5-3 8-6 9-1 8-6 13-12 13S9 33 8 25c-3-1-6-4-6-9l5 1C4 13 4 7 8 2Z" /><g fill="var(--sign)"><ellipse cx="13.5" cy="20" rx="2.4" ry="3" /><ellipse cx="26.5" cy="20" rx="2.4" ry="3" /><circle cx="17" cy="30" r="1.5" /><circle cx="23" cy="30" r="1.5" /></g></>,
  moon: SHAPES.moon,
  butterflies: <><path d="M18.5 18C15 7 4 5 4 12c0 6 5 9 9 9-5 0-7 4-6 8 1.5 5 9 5 11.5-5Zm3 0C25 7 36 5 36 12c0 6-5 9-9 9 5 0 7 4 6 8-1.5 5-9 5-11.5-5Z" /><rect x="18.5" y="12" width="3" height="18" rx="1.5" /></>,
  leap: <path d="M20 3 30 14h-6v6h-8v-6H10ZM6 34c3-10 8-10 9 0h-3c-.5-4-2-4-3 0Zm13 0c3-10 8-10 9 0h-3c-.5-4-2-4-3 0Z" />,
  tiny: <path d="M20 37 30 26h-6V4h-8v22h-6Z" />,
};
export function SpellIcon({ id, locked }: { id: SpellId; /** A secret that is not found yet. */ locked?: boolean }) {
  const { color } = spellOf(id);
  return <span className="spell-icon" data-locked={locked || undefined} style={{ "--sign": color } as React.CSSProperties} aria-hidden="true">
    <svg viewBox="0 0 40 40" fill="currentColor">{locked ? <text x="20" y="31" textAnchor="middle" fontSize="32" fontWeight="700">?</text> : SIGNS[id]}</svg>
  </span>;
}

const COVERS: Record<string, string> = { "book-leap": "#1f9a78", "book-butterflies": "#d8488f", "book-tiny": "#7a45c9", "book-moon": "#3355c4" };
/** A spell book or a chest, shut or open. */
export function TreasureArt({ treasure, open }: { treasure: Pick<Treasure, "id" | "kind">; open: boolean }) {
  const cover = COVERS[treasure.id] ?? "#7a4a26";
  if (treasure.kind === "book") return <svg viewBox="0 0 64 64" className="treasure-art" aria-hidden="true">
    {open ? <><path d="M32 19C24 12 14 10 3 11v38c11-1 21 1 29 8 8-7 18-9 29-8V11c-11-1-21 1-29 8Z" fill={cover} /><path d="M30 22C23 17 16 15 8 15.500V44c8-.5 15 1 22 5.500Zm4 0c7-5 14-7 22-6.500V44c-8-.5-15 1-22 5.500Z" fill="#fff6df" /><path d="m45 21 2.5 5.5 6 .7-4.5 4 1.3 6L45 34.300l-5.3 2.9 1.3-6-4.5-4 6-.700Z" fill="#ffc531" /></>
      : <><path d="M12 8h38a4 4 0 0 1 4 4v42H16a6 6 0 0 1-6-6V10a2 2 0 0 1 2-2Z" fill={cover} /><path d="M16 46h38v8H16a4 4 0 0 1 0-8Z" fill="#fff1cf" /><path d="M17 8h4v38h-4Z" fill="#00000030" /><path d="m37 14 3.5 7.5 8 1-6 5.5 1.7 8L37 32l-7.2 4 1.7-8-6-5.5 8-1Z" fill="#ffc531" /></>}
  </svg>;
  return <svg viewBox="0 0 64 64" className="treasure-art" aria-hidden="true">
    {open ? <><path d="M8 24c0-12 8-17 14-17h20c6 0 14 5 14 17Z" fill="#5c3518" /><path d="M12 24c0-9 6-12.5 11-12.500h18c5 0 11 3.5 11 12.500Z" fill="#3b210f" /><path d="m32 9 5 11 9 2-7 8H25l-7-8 9-2Z" fill="#c79bff" /></>
      : <path d="M8 30c0-13 6-20 14-20h20c8 0 14 7 14 20Z" fill="#9a5f30" />}
    <rect x="7" y="28" width="50" height="27" rx="4" fill="#7a4a26" /><path d="M7 28h50v6H7ZM14 28h6v27h-6Zm30 0h6v27h-6Z" fill="#f0ac2c" /><rect x="26" y="28" width="12" height="13" rx="3" fill="#ffd257" />{!open && <><circle cx="32" cy="33.5" r="2.3" fill="#5c3518" /><path d="M31 34h2l1 5h-4Z" fill="#5c3518" /></>}
  </svg>;
}
/** One lock of a book or chest. */
export function LockArt({ open }: { open: boolean }) {
  return <svg viewBox="0 0 32 32" className="lock-art" data-open={open || undefined} aria-hidden="true"><path d="M10 15v-5a6 6 0 0 1 12 0v5" fill="none" stroke={open ? "#3fae4a" : "#8d93b5"} strokeWidth="3.5" transform={open ? "rotate(28 22 15) translate(0 -2)" : undefined} /><rect x="6" y="14" width="20" height="15" rx="4.5" fill={open ? "#3fae4a" : "#ffc531"} />{open ? <path d="m11.5 21.5 3 3 6-6" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /> : <circle cx="16" cy="21" r="2.5" fill="#17164a" />}</svg>;
}
export function BottleArt({ color }: { color: string }) {
  return <svg viewBox="0 0 40 48" className="bottle-art" aria-hidden="true"><path d="M15 4h10v11c8 3 11 9 11 15 0 9-7 15-16 15S4 39 4 30c0-6 3-12 11-15Z" fill="#dcecff" /><path d="M6.5 27h27c.5 9-5.5 15.5-13.5 15.500S6 36 6.5 27Z" fill={color} /><rect x="13" y="1" width="14" height="6" rx="2.5" fill="#a5703d" /><path d="M10 26c0-4 2-7 5-8.5" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" /></svg>;
}
export function CrystalArt({ on }: { on: boolean }) {
  return <svg viewBox="0 0 24 32" className="crystal-art" aria-hidden="true"><path d="M12 1 22 12 12 31 2 12Z" fill={on ? "#a873ff" : "#d9dcee"} /><path d="M12 1 16 12 12 31 8 12Z" fill={on ? "#d7bcff" : "#e8eaf6"} /></svg>;
}
