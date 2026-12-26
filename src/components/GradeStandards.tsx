import { standardsFor } from "@/lib/standards";
import { gradeLabel, type Grade } from "@/lib/types";
import { Icon } from "@/components/ui/Icon";
import { SubjectArt } from "@/components/ui/Art";

export type SubjectStanding = {
  id: string;
  name: string;
  attempts: number;
  correct: number;
  strong: number; // # of attempted skills the child is strong in
  focus: number; // # of attempted skills needing practice
};

/** Translate a subject's numbers into a friendly, parent-readable verdict. */
function verdictFor(attempts: number, pct: number) {
  if (attempts === 0) return "Not started yet";
  if (pct >= 80) return "Strong practice accuracy";
  if (pct >= 60) return "Building";
  return "Needs practice";
}

/**
 * How the child is doing in every subject. Opening a subject explains what kids
 * are expected to learn in it at this grade (aligned to Florida's B.E.S.T. domains).
 */
export function GradeStandards({
  grade,
  childName,
  subjects,
}: {
  grade: Grade | null;
  childName: string;
  subjects: SubjectStanding[];
}) {
  const label = grade ? gradeLabel(grade) : "";
  return (
    <section className="panel">
      <h2>{grade ? `${label} goals, and how ${childName} is doing` : "By subject"}</h2>
      {grade && (
        <p className="panel-lede">
          Open a subject to see what kids are expected to learn in {label}. The
          percentage reflects answered questions, not completion of every
          grade-level goal. Florida uses B.E.S.T. for math and English language
          arts, and separate science standards.
        </p>
      )}

      {subjects.map((s) => {
        const std = grade ? standardsFor(grade, s.id) : undefined;
        const pct = s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) : 0;
        const skills = [
          s.strong > 0 && `${s.strong} skill${s.strong === 1 ? "" : "s"} strong`,
          s.focus > 0 && `${s.focus} to practice`,
        ].filter(Boolean);
        const row = (
          <>
            <SubjectArt subject={s.id} />
            <div>
              <div className="standard-head">
                {s.name}
                <span>
                  {verdictFor(s.attempts, pct)}
                  {s.attempts > 0 && `, ${s.correct} of ${s.attempts} correct (${pct}%)`}
                </span>
              </div>
              {/* Accuracy on attempted questions; not a standards coverage measure. */}
              <div className="p-bar" aria-hidden="true">
                <div style={{ width: `${pct}%` }} />
              </div>
              {skills.length > 0 && <p className="standard-skills">{skills.join(", ")}</p>}
            </div>
          </>
        );
        if (!std)
          return (
            <div key={s.id} className="standard" data-subject={s.id}>
              <div className="standard-row">{row}</div>
            </div>
          );
        return (
          <details key={s.id} className="standard" data-subject={s.id}>
            <summary className="standard-row">
              {row}
              <Icon name="down" />
            </summary>
            <div className="standard-body">
              <p>{std.summary}</p>
              <ul>
                {std.goals.map((g) => (
                  <li key={g.area}>
                    <strong>{g.area}:</strong> {g.can}
                  </li>
                ))}
              </ul>
            </div>
          </details>
        );
      })}
    </section>
  );
}
