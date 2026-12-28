"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/Icon";
import { Token } from "@/components/ui/Art";
import type { Find } from "@/lib/journey";
import { foundNow, nothingFound, onFound } from "@/lib/park/cues";
import { speak } from "@/lib/speech";

const KIND: Record<Find["kind"], string> = { treasure: "You found a treasure!", land: "A new land!", tokens: "You found tokens!" };

/** What a chest or a gate just gave the child, over the 3D world. */
export function FindBanner({ say }: { say: boolean }) {
  const find = useSyncExternalStore(onFound, foundNow, nothingFound);
  useEffect(() => {
    if (find && say) speak(`find-${find.land}-${find.chest}`, `${KIND[find.kind]} ${find.name}!`);
  }, [find, say]);
  return <div role="status" className="find-banner-place">
    {find && <div className="find-banner" data-kind={find.kind}>
      <span className="find-banner-mark" aria-hidden="true">{find.kind === "tokens" ? <Token size={52} /> : <Icon name={find.kind === "land" ? "star" : "gift"} size={40} />}</span>
      <p><span>{KIND[find.kind]}</span><strong>{find.name}</strong></p>
    </div>}
  </div>;
}
