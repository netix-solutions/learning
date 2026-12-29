import { notFound } from "next/navigation";
import { RaceScreen } from "@/components/race/RaceScreen";
import { readLook } from "@/lib/race/parts";
import type { Grade } from "@/lib/types";

export const metadata = { title: "Race preview — SunSharp", robots: { index: false, follow: false } };
/** The race track without an account: /world-preview/race?avatar=fox&tokens=60&owned=stripe-star,engine-1&look=paint:blue,body:rocket&cup=1. Without a garage: ?tokens=none */
export default async function RacePreview({ searchParams }: { searchParams: Promise<{ avatar?: string; grade?: string; tokens?: string; owned?: string; look?: string; cup?: string; time?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { avatar, grade, tokens, owned, look, cup, time } = await searchParams;
  const garage = tokens === "none" ? null : {
    balance: Number(tokens ?? 60), owned: owned?.split(",").filter(Boolean) ?? [], cup: Number(cup ?? 0),
    look: readLook(Object.fromEntries((look ?? "").split(",").map((pair) => pair.split(":")))),
  };
  return <RaceScreen studentId="preview" avatar={avatar ?? "fox"} grade={(grade ?? "3") as Grade} garage={garage} time={time ? { left: Number(time), perRound: 300, need: 7, round: 7 } : null} preview />;
}
