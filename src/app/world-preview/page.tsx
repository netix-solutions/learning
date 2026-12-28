import { notFound } from "next/navigation";
import { WorldScreen } from "@/components/world/WorldScreen";
import { atStep } from "@/lib/journey";
import { AVATAR_DEFS } from "@/components/Avatar";
import type { Grade } from "@/lib/types";
import { CATALOG } from "../../../scripts/shop-catalog.mjs";

export const metadata = { title: "World preview — SunSharp", robots: { index: false, follow: false } };
/** My World without an account: /world-preview?steps=14&avatar=fox&grade=3&tokens=30&friends=bunny,robot&part=8, or at a gate: ?steps=11&part=24&gate=6. With 70 seconds left to play: ?time=70, and need=2 right answers to more */
export default async function WorldPreview({ searchParams }: { searchParams: Promise<{ steps?: string; avatar?: string; grade?: string; tokens?: string; friends?: string; part?: string; gate?: string; time?: string; need?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { steps, avatar, grade, tokens, friends, part, gate, time, need } = await searchParams;
  const number = (value: string | undefined, other: number) => (value && /^\d{1,4}$/.test(value) ? Number(value) : other);
  const characterCatalog = CATALOG.map((c) => ({ id: c.slug, name: c.name, image: `/shop/${c.slug}.png`, price: c.price >= 400 ? 25 : c.price >= 300 ? 15 : c.price >= 250 ? 12 : c.price >= 200 ? 8 : 5 })).sort((a, b) => a.price - b.price);
  const along = friends?.split(",").filter(Boolean) ?? [];
  const catalog = [
    ...AVATAR_DEFS.map(({ id, name }, i) => ({ id, name, image: `/images/avatars/${id}.webp`, price: i < 20 ? 30 : 40, owned: along.includes(id) })),
    ...characterCatalog.map((c) => ({ ...c, owned: c.id === "dino-rex" || along.includes(c.id) })),
  ].sort((a, b) => a.price - b.price);
  return <WorldScreen progress={{ ...atStep(number(steps, 0)), part: number(part, 0), gate: gate ? { right: number(gate, 0), need: 8 } : null }} avatar={avatar ?? "fox"} grade={(grade ?? "3") as Grade} toys={{ balance: number(tokens, 14), catalog, along }} time={time ? { left: number(time, 300), perRound: 300, need: number(need, 7), round: 7 } : null} preview />;
}
