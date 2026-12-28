import Link from "next/link";
import duskTall from "@/assets/world/dusk-tall.webp";
import duskWide from "@/assets/world/dusk-wide.webp";
import { Icon } from "@/components/ui/Icon";
import { ScenePicture } from "./ScenePicture";

/** The last stop on every public page: the park at sunset, and the way in. */
export function Dusk({ title, cta, offer }: { title: string; cta: string; offer: string }) {
  return <section className="dusk" aria-labelledby="final-heading">
    <ScenePicture strip wide={duskWide} tall={duskTall} />
    <div className="wrap"><h2 id="final-heading">{title}</h2><Link href="/signup" className="cta">{cta}<Icon name="right" size={24} /></Link><p className="offer">{offer}</p></div>
  </section>;
}
