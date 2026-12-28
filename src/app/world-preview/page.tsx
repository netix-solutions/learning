import { notFound } from "next/navigation";
import { WorldScreen } from "@/components/world/WorldScreen";
import type { Grade } from "@/lib/types";
import { CATALOG } from "../../../scripts/shop-catalog.mjs";

export const metadata = { title: "World preview — SunSharp", robots: { index: false, follow: false } };
/** My World without an account: /world-preview?steps=14&avatar=fox&grade=3&tokens=30 */
export default async function WorldPreview({ searchParams }: { searchParams: Promise<{ steps?: string; avatar?: string; grade?: string; tokens?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { steps, avatar, grade, tokens } = await searchParams;
  const number = (value: string | undefined, other: number) => (value && /^\d{1,4}$/.test(value) ? Number(value) : other);
  const characterCatalog = CATALOG.map((c) => ({ id: c.slug, name: c.name, image: `/shop/${c.slug}.png`, price: c.price >= 400 ? 25 : c.price >= 300 ? 15 : c.price >= 250 ? 12 : c.price >= 200 ? 8 : 5 })).sort((a, b) => a.price - b.price);
  return <WorldScreen steps={number(steps, 0)} avatar={avatar ?? "fox"} grade={(grade ?? "3") as Grade} toys={{ balance: number(tokens, 14), characterCatalog, characters: ["dino-rex"] }} preview />;
}
