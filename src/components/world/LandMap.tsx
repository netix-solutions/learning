"use client";

import Link from "next/link";
import { GridPager } from "@/components/app/GridPager";
import { RacePicture } from "@/components/race/RacePicture";
import { Icon } from "@/components/ui/Icon";
import { LandPicture } from "@/components/world/LandPicture";
import { WorldDialog } from "@/components/world/WorldDialog";
import { WizardPicture } from "@/components/wizard/WizardArt";
import { answersTo, chestsOpen, LAND_STEPS, LANDS, landsOpen, moreAnswers, type Progress } from "@/lib/journey";
import { WORLD_NAME } from "@/lib/wizard/spells";

/** Every land on the trail, the race track and Wizard World. Open ones can be visited any time. */
export function LandMap({ progress, here, track, wizards, onVisit, onClose }: { progress: Progress; /** Where the race track is. */ track: string; /** Where Wizard World is. */ wizards: string; here: number; onVisit: (land: number) => void; onClose: () => void }) {
  const { steps, gate } = progress;
  const open = landsOpen(steps);
  return <WorldDialog title="My map" say={`This is your map. ${open === 1 ? "One land is" : `${open} lands are`} open. Tap a picture to go there and stay as long as you like. ${WORLD_NAME} and the race track are always open.`} onClose={onClose}>
    <GridPager
      label="Lands"
      minWidth={138}
      minHeight={112}
      maxHeight={230}
      maxCols={4}
      gap={10}
      aspect={1.15}
      items={[{
        key: "wizard",
        node: <Link href={wizards} className="map-land map-race" aria-label={`${WORLD_NAME}, magic spells`}>
          <span className="map-land-picture"><WizardPicture id="castle" sizes="260px" /></span>
          <strong>{WORLD_NAME}</strong>
          <span className="map-land-left">Magic spells</span>
        </Link>,
      }, {
        key: "race",
        node: <Link href={track} className="map-land map-race" aria-label="Sunny Speedway, race cars">
          <span className="map-land-picture"><RacePicture id="track" sizes="260px" /></span>
          <strong>Sunny Speedway</strong>
          <span className="map-land-left">Race cars</span>
        </Link>,
      }, ...LANDS.map((land, i) => {
        const locked = i >= open;
        const left = answersTo(progress, i * LAND_STEPS);
        const atGate = gate && i === open;
        const chests = chestsOpen(steps, i);
        const fresh = !locked && i === open - 1 && i > 0 && i !== here && !chests;
        return {
          key: land.id,
          node: <button type="button" className="map-land" disabled={locked} aria-current={i === here ? "location" : undefined} onClick={() => onVisit(i)}
            aria-label={locked ? `${land.name}, locked. ${atGate ? `${gate.right} of ${gate.need} right on the first try` : moreAnswers(left)}.` : `${land.name}${fresh ? ", new" : ""}, ${chests} of 3 chests open`}>
            <span className="map-land-picture"><LandPicture id={land.id} sizes="260px" />{locked && <span className="map-land-lock"><Icon name="lock" size={26} /></span>}{fresh && <span className="map-land-new">New!</span>}</span>
            <strong>{land.name}</strong>
            {locked ? <span className="map-land-left">{atGate ? `${gate.right} of ${gate.need} first try` : `${left} to go`}</span> : <span className="map-land-chests" aria-hidden="true">{[0, 1, 2].map((n) => <i key={n} data-on={n < chests}><Icon name="gift" size={15} /></i>)}</span>}
          </button>,
        };
      })]}
    />
  </WorldDialog>;
}
