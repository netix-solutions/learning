import { redirect } from "next/navigation";
import { getMyRaceCar } from "@/app/actions/race";
import { getWorldTime } from "@/app/actions/world-time";
import { RaceScreen } from "@/components/race/RaceScreen";
import { getSessionProfile } from "@/lib/auth";

export const metadata = { title: "Sunny Speedway — SunSharp", robots: { index: false } };
export default async function RacePage() {
  const { user, profile } = await getSessionProfile();
  if (!user) redirect("/kids");
  if (profile?.role !== "student" || !profile.grade) redirect("/parent");
  const [garage, time] = await Promise.all([getMyRaceCar().catch(() => null), getWorldTime()]);
  return <RaceScreen studentId={user.id} avatar={profile.avatar} grade={profile.grade} garage={garage} time={time} />;
}
