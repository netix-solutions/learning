import Image from "next/image";

/**
 * Avatars for kids to pick from: one picture per id in
 * public/images/avatars, made from the same sculpture as its figure in public/figures.
 *
 * An avatar is stored on a profile as its string `id` (e.g. "fox"). Legacy
 * profiles that still hold an emoji render via the `<Avatar>` fallback below,
 * so nothing breaks for existing kids.
 */

type AvatarDef = {
  id: string;
  /** Friendly label, used for aria + the picker. */
  name: string;
};

export const AVATAR_DEFS: AvatarDef[] = [
  { id: "fox", name: "Fox" },
  { id: "panda", name: "Panda" },
  { id: "monkey", name: "Monkey" },
  { id: "lion", name: "Lion" },
  { id: "tiger", name: "Tiger" },
  { id: "frog", name: "Frog" },
  { id: "octopus", name: "Octopus" },
  { id: "unicorn", name: "Unicorn" },
  { id: "dog", name: "Puppy" },
  { id: "cat", name: "Kitty" },
  { id: "turtle", name: "Turtle" },
  { id: "penguin", name: "Penguin" },
  { id: "owl", name: "Owl" },
  { id: "bee", name: "Bee" },
  { id: "dino", name: "Dino" },
  { id: "whale", name: "Whale" },
  { id: "koala", name: "Koala" },
  { id: "bunny", name: "Bunny" },
  { id: "bear", name: "Bear" },
  { id: "pig", name: "Piggy" },
  { id: "superhero", name: "Superhero" },
  { id: "starhero", name: "Star Hero" },
  { id: "astronaut", name: "Astronaut" },
  { id: "doctor", name: "Doctor" },
  { id: "chef", name: "Chef" },
  { id: "firefighter", name: "Firefighter" },
  { id: "police", name: "Police Officer" },
  { id: "scientist", name: "Scientist" },
  { id: "artist", name: "Artist" },
  { id: "robot", name: "Robot" },
  { id: "ninja", name: "Ninja" },
  { id: "wizard", name: "Wizard" },
  { id: "pirate", name: "Pirate" },
  { id: "alien", name: "Alien" },
  { id: "knight", name: "Knight" },
];

/** Free to play as from the start. The others are bought with tokens in the toy shop. */
export const FREE_AVATARS = ["fox", "dog", "cat", "bunny"];

const DEF_BY_ID: Record<string, AvatarDef> = Object.fromEntries(
  AVATAR_DEFS.map((d) => [d.id, d]),
);

/** Ordered list of valid avatar ids (single source of truth for the picker). */
export const AVATAR_IDS = AVATAR_DEFS.map((d) => d.id);

export const DEFAULT_AVATAR = "fox";

/** Avatars bought in the shop are stored as an image path/URL, not an id. */
export function isImageAvatar(id: string) {
  return id.startsWith("/") || id.startsWith("http");
}

/**
 * Render a kid's avatar. `id` is an avatar id (e.g. "fox") or, for avatars
 * bought in the shop, an image URL; other unknown values — including legacy
 * emoji stored on older profiles — fall back to rendering the raw string
 * centred in the same square so nothing looks broken.
 */
export function Avatar({
  id,
  className = "h-full w-full",
}: {
  id: string;
  className?: string;
}) {
  if (isImageAvatar(id)) {
    // Plain <img>: sources include Supabase Storage URLs, which next/image
    // would reject without remotePatterns config. These are small squares.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={id} alt="Avatar" className={`${className} object-cover`} />;
  }
  const def = DEF_BY_ID[id];
  if (def) {
    // Already about 6 KB each, so the picker loads all of them directly instead of through the optimizer.
    return <Image src={`/images/avatars/${id}.webp`} alt={def.name} width={320} height={320} unoptimized loading="eager" draggable={false} className={`${className} object-cover`} />;
  }
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label="Avatar">
      <text x="50" y="50" fontSize="58" textAnchor="middle" dominantBaseline="central">
        {id}
      </text>
    </svg>
  );
}
