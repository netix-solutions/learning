import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import { getMyJourney } from "@/app/actions/journey";
import { HomeBoard } from "@/components/HomeBoard";
import { type Subject } from "@/lib/types";

export default async function StudentHome() {
  const { user, profile, supabase } = await getSessionProfile();
  if (!user) redirect("/kids");
  if (profile?.role !== "student") redirect("/parent");

  const [{ data: subjects }, progress] = await Promise.all([
    supabase.rpc("get_grade_subjects", { p_grade: profile.grade }),
    getMyJourney(),
  ]);

  return <HomeBoard studentId={user.id} name={profile.display_name} avatar={profile.avatar} grade={profile.grade} subjects={(subjects ?? []) as Subject[]} progress={progress} />;
}
