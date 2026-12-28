"use client";

import { useSyncExternalStore } from "react";
import { LandPicture } from "@/components/world/LandPicture";
import { LANDS, placeAt } from "@/lib/journey";
import { landOf, onJourney } from "@/lib/park/cues";

/** A picture of the land a child is in: the one they picked, or their newest. */
export function LandHere({ studentId, steps, sizes }: { studentId: string; steps: number; sizes: string }) {
  const land = useSyncExternalStore(onJourney, () => landOf(studentId, steps), () => placeAt(steps).land);
  return <LandPicture id={LANDS[land].id} sizes={sizes} />;
}
