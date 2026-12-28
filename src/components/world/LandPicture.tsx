import Image, { type StaticImageData } from "next/image";
import beach from "../../../public/images/lands/beach.webp";
import candy from "../../../public/images/lands/candy.webp";
import dinos from "../../../public/images/lands/dinos.webp";
import park from "../../../public/images/lands/park.webp";
import snow from "../../../public/images/lands/snow.webp";
import space from "../../../public/images/lands/space.webp";
import trains from "../../../public/images/lands/trains.webp";
import type { LandId } from "@/lib/journey";

/** Imported, so a new picture gets a new address and no browser keeps showing the old one. */
const PICTURES: Record<LandId, StaticImageData> = { park, trains, beach, dinos, candy, snow, space };

/** A view of a land, for maps and cards. It fills the box around it. */
export function LandPicture({ id, sizes, className = "" }: { id: LandId; sizes: string; className?: string }) {
  return <Image src={PICTURES[id]} alt="" fill sizes={sizes} draggable={false} className={`object-cover ${className}`} />;
}
