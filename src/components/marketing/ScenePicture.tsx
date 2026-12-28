import { getImageProps, type StaticImageData } from "next/image";

/** One scene of the 3D world, in a wide cut and a tall one for phones held upright. */
export function ScenePicture({ wide, tall, alt = "", first = false, className = "" }: { wide: StaticImageData; tall?: StaticImageData; alt?: string; first?: boolean; className?: string }) {
  const common = { alt, sizes: "100vw", ...(first ? { loading: "eager" as const, fetchPriority: "high" as const } : { loading: "lazy" as const }) };
  const { props } = getImageProps({ ...common, src: wide });
  const upright = tall && getImageProps({ ...common, src: tall }).props;
  return <picture className={`scene-picture ${className}`}>
    {upright && <source media="(max-aspect-ratio: 1/1)" srcSet={upright.srcSet} sizes="100vw" />}
    {/* eslint-disable-next-line jsx-a11y/alt-text -- the alt text is in props */}
    <img {...props} draggable={false} />
  </picture>;
}
