"use client";

import { useState } from "react";
import { GridPager } from "@/components/app/GridPager";
import { Icon } from "@/components/ui/Icon";
import { CrystalArt, SpellIcon, TreasureArt, WizardPicture } from "@/components/wizard/WizardArt";
import { WorldDialog } from "@/components/world/WorldDialog";
import { CHESTS, crystals, PETS, petOf, spellOf, TREASURES } from "@/lib/wizard/spells";

/** Meters from the middle of the world to the edge of the map picture. */
export const MAP_REACH = 100;
const place = (meters: number) => `${50 + (meters / MAP_REACH) * 50}%`;

/** All the hidden books and chests. Each has a riddle, and the firefly shows the way to it. */
export function MagicMap({ opened, onShow, onClose }: { opened: string[]; onShow: (id: string) => void; onClose: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const treasure = TREASURES.find(({ id }) => id === open);
  const count = crystals(opened);
  const next = PETS.find(({ at }) => at > count);
  if (treasure) {
    const found = opened.includes(treasure.id);
    return <WorldDialog key={treasure.id} title={treasure.name} say={found ? "You opened this one." : `${treasure.hint} Tap show me the way, and follow the firefly.`} className="magic-map" onClose={() => setOpen(null)}>
      <div className="map-find">
        <div className="map-paper"><WizardPicture id="map" sizes="420px" /><span className="map-pin" style={{ left: place(treasure.x), top: place(treasure.z) }}><TreasureArt treasure={treasure} open={found} /></span></div>
        <div className="map-words">
          <p>{treasure.hint}</p>
          {found ? <p className="map-found">{treasure.spell ? <><SpellIcon id={treasure.spell} />{spellOf(treasure.spell).name}</> : <><CrystalArt on />You have this crystal.</>}</p>
            : <button type="button" className="race-buy" onClick={() => onShow(treasure.id)}>Show me the way <Icon name="right" size={22} /></button>}
          <button type="button" className="map-back" onClick={() => setOpen(null)}><Icon name="left" size={20} />All treasures</button>
        </div>
      </div>
    </WorldDialog>;
  }
  return <WorldDialog title="Magic map" say="These are all the hidden spell books and chests. Tap one to hear its riddle. Each chest holds a star crystal. Bring them home to the castle, and a pet comes to you." className="magic-map" onClose={onClose}>
    <GridPager label="Treasures" minWidth={112} minHeight={92} maxHeight={170} maxCols={4} gap={9} aspect={1.1} items={TREASURES.map((t) => {
      const found = opened.includes(t.id);
      return { key: t.id, node: <button type="button" className="picture-choice race-part treasure-choice" data-found={found || undefined} onClick={() => setOpen(t.id)} aria-label={`${t.name}${found ? ", open" : ", still shut"}`}><TreasureArt treasure={t} open={found} /><span>{t.name.replace("The Book of ", "Book of ")}</span></button> };
    })} />
    <p className="map-crystals"><span role="img" aria-label={`${count} of ${CHESTS.length} crystals`}>{CHESTS.map((_, i) => <CrystalArt key={i} on={i < count} />)}</span><span>{next ? `${next.name} at ${next.at} crystals` : `Your ${petOf(opened)!.name.toLowerCase()} is with you!`}</span></p>
  </WorldDialog>;
}
