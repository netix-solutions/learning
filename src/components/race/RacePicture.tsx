import Image, { type StaticImageData } from "next/image";
import garage from "../../../public/images/race/garage.webp";
import track from "../../../public/images/race/track.webp";

const PICTURES: Record<"track" | "garage", StaticImageData> = { track, garage };
/** A view of the speedway. It fills the box around it. */
export function RacePicture({ id, sizes = id === "track" ? "100vw" : "90px" }: { id: keyof typeof PICTURES; sizes?: string }) {
  return <Image src={PICTURES[id]} alt="" fill sizes={sizes} draggable={false} className="object-cover" />;
}
