"use client";

import Image from "next/image";
import { useState } from "react";
import { GridPager } from "@/components/app/GridPager";
import { ViewTabs } from "@/components/app/ViewTabs";
import { SpeakButton } from "@/components/SpeakButton";
import { Token } from "@/components/ui/Art";
import { Icon } from "@/components/ui/Icon";
import { playSound } from "@/lib/sound";
import { BOOSTS, LEVEL_PRICES, levelOf, LEVELS, owns, PARTS, type RaceGarage, type RaceLook, type RacePart, type Slot } from "@/lib/race/parts";

type View = "paint" | "parts" | "cars" | "speed";
const VIEWS: { id: View; label: string; slots: Slot[] }[] = [
  { id: "paint", label: "Paint", slots: ["paint", "stripe"] },
  { id: "parts", label: "Parts", slots: ["wheels", "wing"] },
  { id: "cars", label: "Cars", slots: ["body"] },
  { id: "speed", label: "Speed", slots: [] },
];
const FAILED = "That didn’t save. Tap it again.";

/** Paint, parts and speed for the race car. A tap puts a part on the car to look at, and the button below buys it. */
export function Garage({ garage, look, onTry, onWear, onBuy, onClose }: {
  /** Missing when it could not be read: then only the free parts are here. */
  garage: RaceGarage | null;
  look: RaceLook;
  onTry: (look: RaceLook) => void;
  onWear: (look: RaceLook) => void;
  onBuy: (part: string, look: RaceLook | null) => Promise<void>;
  onClose: () => void;
}) {
  const [view, setView] = useState<View>("paint");
  /** The part on the car that is not paid for yet. */
  const [wanted, setWanted] = useState<{ slot: Slot; part: RacePart } | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const owned = garage?.owned ?? [];
  const balance = garage?.balance ?? 0;
  const slots = VIEWS.find(({ id }) => id === view)!.slots;
  const saved = garage?.look;

  /** The look without anything that was only tried on. */
  const paid = (): RaceLook => (wanted && saved ? { ...look, [wanted.slot]: saved[wanted.slot] } : look);
  function pick(slot: Slot, part: RacePart) {
    const next = { ...paid(), [slot]: part.id };
    setError("");
    playSound("pop", 1.1);
    onTry(next);
    if (owns(owned, slot, part.id)) { setWanted(null); onWear(next); } else setWanted({ slot, part });
  }
  function change(next: View) { setView(next); setError(""); if (wanted) { onTry(paid()); setWanted(null); } }
  async function buy(part: string, next: RaceLook | null) {
    if (busy) return;
    setBusy(part); setError("");
    try { await onBuy(part, next); setWanted(null); } catch { setError(FAILED); }
    setBusy("");
  }

  const short = wanted ? wanted.part.price - balance : 0;
  return <section className="race-garage" aria-label="My garage">
    <header>
      {garage && <span className="world-tokens" role="img" aria-label={`${balance} tokens`}><Token size={28} /><strong aria-hidden="true">{balance}</strong></span>}
      <SpeakButton id="race-garage" text="This is your garage. Tap a color or a part to see it on your car. You buy new parts with the gold tokens you get for right answers. The speed page makes your car faster." label="Hear about this" />
      <button type="button" className="race-done" onClick={onClose}>Drive <Icon name="right" size={22} /></button>
    </header>
    {garage && <ViewTabs label="Garage" value={view} onChange={change} tabs={VIEWS} />}
    {view === "speed" ? <ul className="race-boosts">{BOOSTS.map(({ id, name, does }) => {
      const level = levelOf(owned, id);
      const price = LEVEL_PRICES[level];
      const more = price - balance;
      const part = `${id}-${level + 1}`;
      return <li key={id}>
        <RacePartPicture part={id} />
        <p><strong>{name}</strong><span>{does}</span><span className="race-level" role="img" aria-label={`Level ${level} of ${LEVELS}`}>{Array.from({ length: LEVELS }, (_, n) => <i key={n} data-on={n < level} />)}</span></p>
        {level === LEVELS ? <span className="race-most"><Icon name="check" size={20} />Best!</span>
          : <button type="button" className="race-buy" disabled={!!busy || more > 0} aria-busy={busy === part} onClick={() => buy(part, null)} aria-label={more > 0 ? `${name}, ${more} more tokens to go` : `Buy a better ${name.toLowerCase()} for ${price} tokens`}><Token size={22} />{price}</button>}
      </li>;
    })}</ul>
      : <GridPager key={view} label={view} minWidth={64} minHeight={view === "paint" ? 72 : 92} maxHeight={150} maxCols={6} gap={7} aspect={0.95}
        items={slots.flatMap((slot) => PARTS[slot].filter((part) => garage || !part.price).map((part) => {
          const mine = owns(owned, slot, part.id);
          return { key: `${slot}-${part.id}`, node: <button type="button" className="picture-choice race-part" aria-pressed={look[slot] === part.id} data-new={!mine || undefined} onClick={() => pick(slot, part)} aria-label={mine ? part.name : `${part.name}, ${part.price} tokens`}>
            {part.color ? <Swatch color={part.color} shiny={part.id === "gold" || part.id === "silver"} /> : <RacePartPicture part={`${slot}-${part.id}`} />}
            {mine ? <span>{part.name}</span> : <span className="toy-price"><Token size={18} />{part.price}</span>}
          </button> };
        }))} />}
    <p className="race-shelf" role={error ? "alert" : undefined}>{error || (wanted
      ? short > 0 ? <span className="race-short">{wanted.part.name}: {short} more {short === 1 ? "token" : "tokens"} to go</span>
        : <button type="button" className="race-buy" disabled={!!busy} aria-busy={!!busy} onClick={() => buy(`${wanted.slot}-${wanted.part.id}`, look)}>Buy {wanted.part.name} for <Token size={24} />{wanted.part.price}</button>
      : view === "speed" ? "Right answers earn tokens." : "Tap to try it on.")}</p>
  </section>;
}
function RacePartPicture({ part }: { part: string }) {
  return <Image src={`/images/race/${part}.webp`} alt="" width={120} height={120} draggable={false} unoptimized />;
}
function Swatch({ color, shiny }: { color: string; shiny: boolean }) {
  return <svg viewBox="0 0 40 40" className="race-swatch" aria-hidden="true">
    <circle cx="20" cy="20" r="18" fill={color} stroke="#17164a" strokeOpacity=".14" strokeWidth="1.5" />
    {shiny ? <path d="M7 24 24 7l6 3L10 30Z" fill="#fff" opacity=".6" /> : <ellipse cx="14" cy="12" rx="6" ry="4" transform="rotate(-38 14 12)" fill="#fff" opacity=".6" />}
  </svg>;
}
