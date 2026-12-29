"use client";

import Image from "next/image";
import { useState } from "react";
import { GridPager } from "@/components/app/GridPager";
import { ViewTabs } from "@/components/app/ViewTabs";
import { SpeakButton } from "@/components/SpeakButton";
import { Token } from "@/components/ui/Art";
import { Icon } from "@/components/ui/Icon";
import { SpellIcon } from "@/components/wizard/WizardArt";
import { playSound } from "@/lib/sound";
import { knowsSpell, ownsItem, SPELLS, WEAR, type Spell, type SpellId, type WizardBook, type WizardItem, type WizardLook, type WizardSlot } from "@/lib/wizard/spells";

export type ShopTab = "spell" | "robe" | "wand";
const TABS: { id: ShopTab; label: string; slots: WizardSlot[] }[] = [
  { id: "spell", label: "Spells", slots: [] },
  { id: "robe", label: "Clothes", slots: ["robe", "hat"] },
  { id: "wand", label: "Wands", slots: ["wand", "broom"] },
];
const FAILED = "That didn’t save. Tap it again.";
type Wanted = { thing: string; name: string; price: number; slot?: WizardSlot };

/** The three shops of the village. A tap tries something on, and the button below buys it. */
export function SpellShop({ book, first, look, onTab, onTry, onWear, onShow, onBuy, onClose }: {
  /** Missing when it could not be read: then only the free things are here. */
  book: WizardBook | null;
  first: ShopTab; look: WizardLook;
  onTab?: (tab: ShopTab) => void;
  onTry: (look: WizardLook) => void;
  onWear: (look: WizardLook) => void;
  /** Lets the wand glow in the color of a spell. */
  onShow: (spell: SpellId) => void;
  onBuy: (thing: string, look: WizardLook | null) => Promise<void>;
  onClose: () => void;
}) {
  const [tab, setTab] = useState(first);
  const [wanted, setWanted] = useState<Wanted | null>(null);
  const [spell, setSpell] = useState<Spell | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [owned, balance] = [book?.owned ?? [], book?.balance ?? 0];
  const slots = TABS.find(({ id }) => id === tab)!.slots;

  /** The look without anything that was only tried on. */
  const paid = (): WizardLook => (wanted?.slot && book ? { ...look, [wanted.slot]: book.look[wanted.slot] } : look);
  function pick(slot: WizardSlot, item: WizardItem) {
    const next = { ...paid(), [slot]: item.id };
    setError("");
    playSound("pop", 1.1);
    onTry(next);
    if (ownsItem(owned, slot, item.id)) { setWanted(null); onWear(next); } else setWanted({ thing: `${slot}-${item.id}`, name: item.name, price: item.price, slot });
  }
  function inspect(spell: Spell) {
    setError("");
    setSpell(spell);
    onShow(spell.id);
    setWanted(knowsSpell(owned, book?.opened ?? [], spell) ? null : { thing: `spell-${spell.id}`, name: spell.name, price: spell.price });
  }
  function change(next: ShopTab) { setTab(next); onTab?.(next); setError(""); setSpell(null); if (wanted?.slot) onTry(paid()); setWanted(null); }
  async function buy() {
    if (busy || !wanted) return;
    setBusy(true); setError("");
    try { await onBuy(wanted.thing, wanted.slot ? look : null); setWanted(null); } catch { setError(FAILED); }
    setBusy(false);
  }

  const short = wanted ? wanted.price - balance : 0;
  return <section className="race-garage wizard-shop" aria-label="Wizard shop">
    <header>
      {book && <span className="world-tokens" role="img" aria-label={`${balance} tokens`}><Token size={28} /><strong aria-hidden="true">{balance}</strong></span>}
      <SpeakButton id="wizard-shop" text="Welcome to the wizard shop! Tap something to see it. You buy new spells, robes, hats, wands and brooms with the gold tokens you get for right answers." label="Hear about this" />
      <button type="button" className="race-done" onClick={onClose}>Done <Icon name="check" size={22} /></button>
    </header>
    <ViewTabs label="Shops" value={tab} onChange={change} tabs={TABS} />
    <GridPager key={tab} label={TABS.find(({ id }) => id === tab)!.label} minWidth={tab === "spell" ? 76 : 70} minHeight={92} maxHeight={150} maxCols={6} gap={7} aspect={0.92}
      items={tab === "spell" ? SPELLS.filter((s) => !s.secret && (book || !s.price)).map((s) => {
        const mine = knowsSpell(owned, [], s);
        return { key: s.id, node: <button type="button" className="picture-choice race-part spell-choice" aria-pressed={spell?.id === s.id} onClick={() => inspect(s)} aria-label={mine ? `${s.name}, yours` : `${s.name}, ${s.price} tokens`}>
          <SpellIcon id={s.id} /><span>{s.name}</span>{mine ? <span className="spell-mine"><Icon name="check" size={18} /></span> : <span className="toy-price"><Token size={18} />{s.price}</span>}
        </button> };
      }) : slots.flatMap((slot) => WEAR[slot].filter((item) => book || !item.price).map((item) => {
        const mine = ownsItem(owned, slot, item.id);
        return { key: `${slot}-${item.id}`, node: <button type="button" className="picture-choice race-part" aria-pressed={look[slot] === item.id} onClick={() => pick(slot, item)} aria-label={mine ? item.name : `${item.name}, ${item.price} tokens`}>
          {item.id === "none" ? <span className="no-hat" aria-hidden="true"><Icon name="close" size={34} /></span> : <Image src={`/images/wizard/${slot}-${item.id}.webp`} alt="" width={120} height={120} draggable={false} unoptimized />}
          {mine ? <span>{item.name}</span> : <span className="toy-price"><Token size={18} />{item.price}</span>}
        </button> };
      }))} />
    <p className="race-shelf" role={error ? "alert" : undefined}>{error || (wanted
      ? short > 0 ? <span className="race-short">{wanted.name}: {short} more {short === 1 ? "token" : "tokens"} to go</span>
        : <button type="button" className="race-buy" disabled={busy} aria-busy={busy} onClick={buy}>{tab === "spell" ? "Learn" : "Buy"} {wanted.name} for <Token size={24} />{wanted.price}</button>
      : spell ? <span className="race-short">{spell.name}: {spell.does}</span> : tab === "spell" ? "Tap a spell to see what it does." : "Tap to try it on.")}</p>
    {tab === "spell" && wanted && spell && <p className="spell-does">{spell.does}</p>}
  </section>;
}
