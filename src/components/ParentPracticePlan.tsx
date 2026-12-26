import { parentPracticePlan, type PlanSubject } from '@/lib/parent-practice-plan';
import type { Grade } from '@/lib/types';

export function ParentPracticePlan({ subjects, grade }: { subjects: PlanSubject[]; grade: Grade | null }) {
  const plan = parentPracticePlan(subjects, grade);
  return <section aria-labelledby="parent-plan-heading" className="panel plan-panel">
    <h2 id="parent-plan-heading">Your next practice together</h2>
    <p className="panel-lede">Pick one idea for a short, relaxed session. Let your child explain their thinking; help is part of learning.</p>
    {plan.incomplete && <p className="panel-warn">Some subjects couldn’t load. These suggestions use only the details available.</p>}
    {plan.steps.length ? <ol className="plan-steps">{plan.steps.map(step => <li key={`${step.subjectId}:${step.skill}`}>
      <span>{step.subjectName}: {step.state === 'support' ? 'start with help' : 'keep building'}</span>
      <h3>{step.title}</h3>
      <p>{step.tip ?? 'Work through one example together. Ask your child to show or tell you how they found the answer.'}</p>
      {step.lesson && <p className="plan-lesson">In your child’s <strong>Lessons</strong>, choose <strong>“{step.lesson.title}”</strong> for a related introduction. Then return to Practice.</p>}
      <p className="plan-why">{step.state === 'support' ? 'Suggested because recent answers show repeated difficulty or help used.' : 'Suggested because this skill is still building independent evidence.'} Next time this skill appears, invite your child to try a fresh question before offering help.</p>
    </li>)}</ol> : <p className="plan-empty">{plan.hasRecentEvidence ? 'Keep the momentum: let your child choose a subject in Practice and explain one answer to you. Current details don’t identify a skill needing extra support.' : 'Start with a short Practice round in a subject your child enjoys. We need recent answers with a help record before suggesting a particular skill.'}</p>}
    <p className="panel-fine">Based on available skill details practiced within the past 30 days. Success with help is useful practice; a fresh answer without help gives a clearer picture of independent learning.</p>
  </section>;
}
