import { redirect } from "next/navigation";
import { getMyJourney } from "@/app/actions/journey";
import { getWorldTime } from "@/app/actions/world-time";
import { getMyToys } from "@/app/actions/toys";
import { WorldScreen } from "@/components/world/WorldScreen";
import { getSessionProfile } from "@/lib/auth";

export const metadata = { title: "My world — SunSharp", robots: { index: false } };
export default async function WorldPage() {
  const { user, profile } = await getSessionProfile();
  if (!user) redirect("/kids");
  if (profile?.role !== "student" || !profile.grade) redirect("/parent");
  const [progress, toys, time] = await Promise.all([getMyJourney(), getMyToys().catch(() => undefined), getWorldTime()]);
  return <WorldScreen studentId={user.id} progress={progress} avatar={profile.avatar} grade={profile.grade} toys={toys} time={time} />;
}
