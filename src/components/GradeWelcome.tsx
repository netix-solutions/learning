import { experienceFor } from '@/lib/grade-experience';
import { gradeLabel, type Grade } from '@/lib/types';
export function GradeWelcome({ grade }: { grade: Grade | null }) {
  return <p className="grade-welcome">{gradeLabel(grade)} <span aria-hidden="true">·</span> {experienceFor(grade).name}</p>;
}
