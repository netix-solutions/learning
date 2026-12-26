import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import { Avatar } from "@/components/Avatar";
import { LearningRewards } from "@/components/LearningRewards";
import { getMyTrain } from "@/app/actions/train";
import { getMyGarden } from "@/app/actions/garden";
import { GradeWelcome } from "@/components/GradeWelcome";
import { HomeLearningChoices } from "@/components/HomeLearningChoices";
import { type Subject } from "@/lib/types";

export default async function StudentHome() {
  const { user, profile, supabase } = await getSessionProfile();
  if (!user) redirect("/kids");
  if (profile?.role !== "student") redirect("/parent");

  const [{ data: subjects }, garden, train] = await Promise.all([
    supabase.rpc("get_grade_subjects", { p_grade: profile.grade }),
    getMyGarden(),
    getMyTrain().catch(() => undefined),
  ]);

  return (
    <main data-grade={profile.grade} className="grade-home kid-page">
      <section className="home-greeting">
        <div className="home-greeting-avatar">
          <Avatar id={profile.avatar} className="h-full w-full" />
        </div>
        <div className="min-w-0 flex-1">
          <h1>Hi, {profile.display_name}!</h1>
          <GradeWelcome grade={profile.grade} />
        </div>
      </section>

      <HomeLearningChoices grade={profile.grade} subjects={(subjects ?? []) as Subject[]} />
      <section className="home-rewards" aria-label="My rewards"><LearningRewards grade={profile.grade} initialGarden={garden} initialTrain={train} /></section>
    </main>
  );
}
