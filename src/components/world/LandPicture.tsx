import Image from "next/image";
import type { LandId } from "@/lib/journey";

/** A still of one land, taken from the 3D world itself. */
export function LandPicture({ id, sizes, className = "" }: { id: LandId; sizes: string; className?: string }) {
  return <Image src={`/images/lands/${id}.webp`} alt="" fill sizes={sizes} draggable={false} className={`object-cover ${className}`} />;
}
