import { notFound } from "next/navigation";
import { WizardScreen } from "@/components/wizard/WizardScreen";
import { readLook, readOpened } from "@/lib/wizard/spells";
import type { Grade } from "@/lib/types";

export const metadata = { title: "Wizard World preview — SunSharp", robots: { index: false, follow: false } };
/** Wizard World without an account: /world-preview/wizard?avatar=fox&grade=2&tokens=60&owned=spell-frost,hat-star&look=robe:red,hat:star&opened=chest-yard,book-moon. Without a spell book: ?tokens=none */
export default async function WizardPreview({ searchParams }: { searchParams: Promise<{ avatar?: string; grade?: string; tokens?: string; owned?: string; look?: string; opened?: string; time?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { avatar, grade, tokens, owned, look, opened, time } = await searchParams;
  const book = tokens === "none" ? null : {
    balance: Number(tokens ?? 60), owned: owned?.split(",").filter(Boolean) ?? [], opened: readOpened(opened?.split(",")),
    look: readLook(Object.fromEntries((look ?? "").split(",").map((pair) => pair.split(":")))),
  };
  return <WizardScreen studentId="preview" avatar={avatar ?? "fox"} grade={(grade ?? "3") as Grade} book={book} time={time ? { left: Number(time), perRound: 600, need: 7, round: 7 } : null} preview />;
}
