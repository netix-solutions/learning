import { notFound } from "next/navigation";
import { WorldScreen } from "@/components/world/WorldScreen";
import type { Grade } from "@/lib/types";

export const metadata = { title: "World preview — SunSharp", robots: { index: false, follow: false } };
export default async function WorldPreview({ searchParams }: { searchParams: Promise<{ steps?: string; avatar?: string; grade?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { steps, avatar, grade } = await searchParams;
  return <WorldScreen steps={steps && /^\d{1,4}$/.test(steps) ? Number(steps) : 0} avatar={avatar ?? "fox"} grade={(grade ?? "3") as Grade} preview />;
}
