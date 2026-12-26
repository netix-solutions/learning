import { experienceFor } from '@/lib/grade-experience';
import Link from 'next/link';
import { RecordedNarration } from '@/components/LessonNarration';
import { Icon } from '@/components/ui/Icon';
import { SubjectArt, Sun } from '@/components/ui/Art';
import { HOME_NARRATION } from '@/lib/home-narration';
import type { Grade, Subject } from '@/lib/types';

const CORE = ['math', 'reading', 'science'];
const hints: Record<string, string> = { math: 'Numbers & shapes', reading: 'Words & stories', science: 'How things work', geography: 'Maps & places', history: 'People & the past', civics: 'People & rules', economics: 'Money & choices' };

function Voice({ name }: { name: string }) {
  const id = `home:${name}`;
  return HOME_NARRATION[id] ? <RecordedNarration id={id} text={HOME_NARRATION[id]} label={`Hear about ${name === 'learn' ? 'learning' : name}`} /> : null;
}

function SubjectTiles({ subjects }: { subjects: Subject[] }) {
  return <div className="subject-grid">{subjects.map(subject => <article key={subject.id} className={`subject-card subject-${subject.id}`}>
    <Link href={subject.id === 'reading' ? '/reading' : `/practice/${subject.id}`}>
      <SubjectArt subject={subject.id} className="subject-art" />
      <h3>{subject.name}</h3>
      <p>{hints[subject.id] ?? 'Explore & practice'}</p>
    </Link>
    <div className="subject-listen"><Voice name={subject.id} /></div>
  </article>)}</div>;
}

export function HomeLearningChoices({ grade, subjects }: { grade: Grade | null; subjects: Subject[] }) {
  const experience = experienceFor(grade);
  const more = subjects.filter(subject => !CORE.includes(subject.id));
  return <section aria-label="Choose your learning" className="learning-choices">
    <div className="practice-hero">
      <Link href="/practice/daily" className="practice-hero-link">
        <h2>Practice quizzes</h2>
        <p>{experience.quizHint} {experience.roundSize} questions, at your own pace.</p>
        <span className="practice-hero-cta">Let’s practice <Icon name="right" size={24} /></span>
      </Link>
      <Sun className="practice-hero-art" body="#ffe27d" spin />
      <div className="practice-hero-voice"><Voice name="practice" /></div>
    </div>
    <div className="section-heading"><h2>Pick a subject</h2><RecordedNarration id="home:guide" text={HOME_NARRATION['home:guide']} label="Hear how to use this page" /></div>
    <SubjectTiles subjects={subjects.filter(subject => CORE.includes(subject.id))} />
    {more.length > 0 && <details className="more-subjects"><summary>Explore more subjects <Icon name="plus" size={26} /></summary><SubjectTiles subjects={more} /></details>}
    <div className="lesson-invitation"><Link href="/learn"><span className="lesson-invitation-icon"><Icon name="bulb" size={32} /></span><span><strong>Learn something new</strong><span>Step-by-step lessons, whenever you’re curious.</span></span></Link><Voice name="learn" /></div>
  </section>;
}
