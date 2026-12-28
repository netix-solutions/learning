"use client";

import { GridPager } from "@/components/app/GridPager";
import { Icon } from "@/components/ui/Icon";
import { LandPicture } from "@/components/world/LandPicture";
import { WorldDialog } from "@/components/world/WorldDialog";
import { chestsOpen, LAND_STEPS, LANDS, landsOpen } from "@/lib/journey";

/** Every land on the trail. Open ones can be visited any time. */
export function LandMap({ steps, here, onVisit, onClose }: { steps: number; here: number; onVisit: (land: number) => void; onClose: () => void }) {
  const open = landsOpen(steps);
  return <WorldDialog title="My map" say={`This is your map. ${open === 1 ? "One land is" : `${open} lands are`} open. Tap a picture to go there.`} onClose={onClose}>
    <GridPager
      label="Lands"
      minWidth={138}
      minHeight={112}
      maxHeight={230}
      maxCols={4}
      gap={10}
      aspect={1.15}
      items={LANDS.map((land, i) => {
        const locked = i >= open;
        const left = i * LAND_STEPS - steps;
        const chests = chestsOpen(steps, i);
        return {
          key: land.id,
          node: <button type="button" className="map-land" disabled={locked} aria-current={i === here ? "location" : undefined} onClick={() => onVisit(i)}
            aria-label={locked ? `${land.name}, locked. ${left} more right answers.` : `${land.name}, ${chests} of 3 chests open`}>
            <span className="map-land-picture"><LandPicture id={land.id} sizes="260px" />{locked && <span className="map-land-lock"><Icon name="lock" size={26} /></span>}</span>
            <strong>{land.name}</strong>
            {locked ? <span className="map-land-left">{left} to go</span> : <span className="map-land-chests" aria-hidden="true">{[0, 1, 2].map((n) => <i key={n} data-on={n < chests}><Icon name="gift" size={15} /></i>)}</span>}
          </button>,
        };
      })}
    />
  </WorldDialog>;
}
