import Image, { type StaticImageData } from "next/image";
import civics from "@/assets/art/civics.webp";
import economics from "@/assets/art/economics.webp";
import geography from "@/assets/art/geography.webp";
import history from "@/assets/art/history.webp";
import logo from "@/assets/art/logo.webp";
import math from "@/assets/art/math.webp";
import mix from "@/assets/art/mix.webp";
import reading from "@/assets/art/reading.webp";
import science from "@/assets/art/science.webp";
import sun from "@/assets/art/sun.webp";
import token from "@/assets/art/token.webp";

/**
 * SunSharp's artwork: rendered studio objects on transparent backgrounds, with
 * their own shadow, so one picture works on any card color.
 */
function Picture({ src, sizes, className }: { src: StaticImageData; sizes: string; className: string }) {
  return <Image src={src} alt="" sizes={sizes} loading="eager" draggable={false} className={`object-art ${className}`} />;
}

/** The SunSharp sun. `sway` rocks it gently, for large decorative uses. */
export function Sun({ className = "", sway = false, sizes = "(max-width: 700px) 320px, 500px" }: { className?: string; sway?: boolean; sizes?: string }) {
  return <Picture src={sun} sizes={sizes} className={`${sway ? "sun-sway " : ""}${className}`} />;
}

/** Brand emblem: the sun rising out of an open book. */
export function SunBook({ className = "" }: { className?: string }) {
  return <Picture src={logo} sizes="112px" className={className} />;
}

const SUBJECT_ART: Record<string, StaticImageData> = { math, reading, science, geography, history, civics, economics };

export function SubjectArt({ subject, className = "", sizes = "220px" }: { subject: string; className?: string; sizes?: string }) {
  return <Picture src={SUBJECT_ART[subject] ?? mix} sizes={sizes} className={className} />;
}

/** The practice token kids earn, used wherever a balance is shown. */
export function Token({ size = 24, className = "" }: { size?: number; className?: string }) {
  return <Image src={token} alt="" width={size} height={size} loading="eager" draggable={false} className={`shrink-0 ${className}`} />;
}
