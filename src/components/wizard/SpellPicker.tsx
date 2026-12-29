"use client";

import { GridPager } from "@/components/app/GridPager";
import { Icon } from "@/components/ui/Icon";
import { SpellIcon } from "@/components/wizard/WizardArt";
import { WorldDialog } from "@/components/world/WorldDialog";
import { SPELLS, type SpellId } from "@/lib/wizard/spells";

/** The child's own spell book: every spell that is known, and question marks for the secret ones. */
export function SpellPicker({ known, spell, onPick, onShop, onMap, onClose }: { known: SpellId[]; spell: SpellId; onPick: (spell: SpellId) => void; onShop: () => void; onMap: () => void; onClose: () => void }) {
  const secrets = SPELLS.filter((s) => s.secret && !known.includes(s.id)).length;
  return <WorldDialog title="My spells" say={`Tap a spell to use it. ${secrets ? "The question marks are secret spells. Find the hidden spell books to learn them. " : ""}You can buy more spells in the shop.`} className="spell-dialog" onClose={onClose}>
    <GridPager label="Spells" minWidth={92} minHeight={96} maxHeight={150} maxCols={6} gap={9} aspect={0.95} items={[
      ...SPELLS.filter((s) => known.includes(s.id)).map((s) => ({ key: s.id, node: <button type="button" className="picture-choice race-part spell-choice" aria-pressed={s.id === spell} onClick={() => onPick(s.id)}><SpellIcon id={s.id} /><span>{s.name}</span></button> })),
      ...SPELLS.filter((s) => s.secret && !known.includes(s.id)).map((s) => ({ key: s.id, node: <button type="button" className="picture-choice race-part spell-choice" onClick={onMap} aria-label="A secret spell. Look for its book."><SpellIcon id={s.id} locked /><span>Secret</span></button> })),
    ]} />
    <button type="button" className="race-buy spell-more" onClick={onShop}>More spells <Icon name="right" size={22} /></button>
  </WorldDialog>;
}
