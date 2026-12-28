import { getImageProps, type StaticImageData } from "next/image";

/** One scene of the 3D world, in a wide cut and a tall one for upright screens. A `strip` is shorter than the screen, so only phones need its tall cut. */
export function ScenePicture({ wide, tall, alt = "", first = false, strip = false, className = "" }: { wide: StaticImageData; tall?: StaticImageData; alt?: string; first?: boolean; strip?: boolean; className?: string }) {
  const common = { alt, sizes: strip ? "max(100vw, 1200px)" : "100vw", ...(first ? { loading: "eager" as const, fetchPriority: "high" as const } : { loading: "lazy" as const }) };
  const { props } = getImageProps({ ...common, src: wide });
  const upright = tall && getImageProps({ ...common, src: tall }).props;
  return <picture className={`scene-picture ${className}`}>
    {upright && <source media={strip ? "(max-width: 700px)" : "(max-aspect-ratio: 1/1)"} srcSet={upright.srcSet} sizes="100vw" />}
    {/* eslint-disable-next-line jsx-a11y/alt-text -- the alt text is in props */}
    <img {...props} draggable={false} />
  </picture>;
}
