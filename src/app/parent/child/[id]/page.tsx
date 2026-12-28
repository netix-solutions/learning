import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import { ReportTabs } from "@/components/parent/ReportTabs";
import { ParentHeader } from "@/components/ParentHeader";
import { AvatarChanger } from "@/components/AvatarChanger";
import { Icon } from "@/components/ui/Icon";
import { SubjectArt } from "@/components/ui/Art";
import { ParentPracticeTrends } from "@/components/ParentPracticeTrends";
import type { PracticeTrends } from "@/lib/practice-trends";
import { ParentPracticePlan } from "@/components/ParentPracticePlan";
import { PracticeEvidence, type EvidenceSubject } from "@/components/PracticeEvidence";
import { GradeStandards, type SubjectStanding } from "@/components/GradeStandards";
import { ReadingSummary } from "@/components/reading/ReadingSummary";
import { LessonProgress } from "@/components/LessonProgress";
import { GoalForm } from "@/components/GoalForm";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEFAULT_DAYS_PER_WEEK, DEFAULT_MINUTES_PER_DAY } from "@/lib/goals";
import {
  gradeLabel,
  type SkillProgress,
  type StudentSummary,
} from "@/lib/types";

export default async function ChildDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user, profile, supabase } = await getSessionProfile();
  if (!user) redirect("/login");
  if (profile?.role !== "parent") redirect("/home");

  // RLS (can_view_student) blocks children that aren't this parent's.
  const { data, error } = await supabase.rpc("get_student_summary", {
    p_student_id: id,
  });
  if (error || !data) redirect("/parent");
  const s = data as StudentSummary;
  const nameFor = new Map(s.subjects.map((x) => [x.subject_id, x.name]));

  const trendsPromise = supabase.rpc("get_practice_trends", { p_student_id: id }).then(result => result);

  // Recent skill evidence, one authorized RPC per subject, in parallel.
  // Skills the child hasn't touched are dropped so the breakdown stays focused.
  const grade = s.profile.grade;
  const skillsBySubject: EvidenceSubject[] = grade
    ? await Promise.all(
        s.subjects.map(async (sub) => {
          const { data: rows, error: progressError } = await supabase.rpc("get_skill_progress", {
            p_student_id: id,
            p_subject: sub.subject_id,
            p_grade: grade,
          });
          return {
            id: sub.subject_id,
            name: sub.name,
            progress: ((rows as SkillProgress[]) ?? []).filter((k) => k.attempts > 0),
            unavailable: !!progressError,
          };
        }),
      )
    : [];

  const { data: trends, error: trendsError } = await trendsPromise;

  // Pair each subject's progress with skill standings for the grade-goals view.
  const subjectStandings: SubjectStanding[] = s.subjects.map((sub) => {
    const sk = skillsBySubject.find((x) => x.id === sub.subject_id);
    const counts = (sk?.progress ?? []).reduce(
      (acc, m) => {
        const st = m.state;
        if (st === "secure") acc.strong += 1;
        else if (st === "support") acc.focus += 1;
        return acc;
      },
      { strong: 0, focus: 0 },
    );
    return {
      id: sub.subject_id,
      name: sub.name,
      attempts: sub.attempts,
      correct: sub.correct,
      strong: counts.strong,
      focus: counts.focus,
    };
  });

  // Current time goal (if any) for the goal-setting form.
  const { data: goalRow } = await createAdminClient()
    .from("child_goals")
    .select("days_per_week, minutes_per_day")
    .eq("child_id", id)
    .maybeSingle();

  return (
    <>
      <ParentHeader current="family" />
      <main className="app-screen wrap parent-page">
        <section className="report-hero">
          <Link href="/parent" className="back-link" aria-label="Back to all kids">
            <Icon name="left" />
          </Link>
          <AvatarChanger avatar={s.profile.avatar} child={{ id, name: s.profile.display_name }} className="report-hero-face" />
          <div className="min-w-0">
            <h1>{s.profile.display_name}</h1>
            <p>{gradeLabel(s.profile.grade)}</p>
          </div>
          <dl className="p-stats">
            <Stat label="Questions" value={s.totals.attempts} />
            <Stat label="Correct" value={s.totals.correct} />
            <Stat label="Accuracy" value={`${s.totals.accuracy}%`} />
          </dl>
        </section>

        <ReportTabs
          parts={[
            {
              id: "plan",
              label: "Plan",
              content: (
                <>
                  <ParentPracticePlan subjects={skillsBySubject} grade={grade} />
                  <GoalForm
                    childId={id}
                    childName={s.profile.display_name}
                    initialDays={goalRow?.days_per_week ?? DEFAULT_DAYS_PER_WEEK}
                    initialMinutes={goalRow?.minutes_per_day ?? DEFAULT_MINUTES_PER_DAY}
                  />
                  <p className="report-note">Practice moves your child through their 3D world, and a miss they work out counts too. The world rewards effort; independent practice evidence shows how skills are developing.</p>
                </>
              ),
            },
            {
              id: "trends",
              label: "Trends",
              content: <ParentPracticeTrends data={trendsError ? null : trends as PracticeTrends | null} subjects={s.subjects} />,
            },
            { id: "skills", label: "Skills", content: <PracticeEvidence subjects={skillsBySubject} /> },
            {
              id: "grade",
              label: "Grade",
              content: <GradeStandards grade={s.profile.grade} childName={s.profile.display_name} subjects={subjectStandings} />,
            },
            {
              id: "activity",
              label: "Activity",
              content: (
                <>
                  <LessonProgress studentId={id} />
                  <ReadingSummary studentId={id} />
                  <section className="panel">
                    <h2>Recent activity</h2>
                    {s.recent.length === 0 ? (
                      <p className="panel-lede">Nothing yet today.</p>
                    ) : (
                      <ul className="side-list">
                        {s.recent.map((r, i) => (
                          <li key={i} className="recent-row" data-subject={r.subject_id}>
                            <SubjectArt subject={r.subject_id} />
                            <div>
                              <strong>{nameFor.get(r.subject_id) ?? "Practice"}</strong>
                              <p>{r.is_correct ? "Answered correctly" : "Practiced"}</p>
                            </div>
                            {r.is_correct && <Icon name="check" className="recent-mark" />}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </>
              ),
            },
          ]}
        />
      </main>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
