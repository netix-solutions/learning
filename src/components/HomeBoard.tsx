import Link from "next/link";
import { LandHere } from "@/components/world/LandHere";
import { TrailPips } from "@/components/world/TrailPips";
import { atStep, nextFindWords, type Progress } from "@/lib/journey";
import { AvatarChanger } from "@/components/AvatarChanger";
import { GradeWelcome } from "@/components/GradeWelcome";
import { GridPager } from "@/components/app/GridPager";
import { RecordedNarration } from "@/components/LessonNarration";
import { PreKHome } from "@/components/prek/PreKHome";
import { Icon } from "@/components/ui/Icon";
import { SubjectArt } from "@/components/ui/Art";
import { SunBuddy } from "@/components/ui/SunBuddy";
import { experienceFor } from "@/lib/grade-experience";
import { HOME_NARRATION } from "@/lib/home-narration";
import type { Grade, Subject } from "@/lib/types";

const CORE = ["math", "reading", "science"];
const HINTS: Record<string, string> = { math: "Numbers & shapes", reading: "Words & stories", science: "How things work", geography: "Maps & places", history: "People & the past", civics: "People & rules", economics: "Money & choices" };

function Voice({ name }: { name: string }) {
  const id = `home:${name}`;
  return HOME_NARRATION[id] ? <RecordedNarration id={id} text={HOME_NARRATION[id]} label={`Hear about ${name === "learn" ? "learning" : name}`} /> : null;
}

function SubjectTile({ subject }: { subject: Subject }) {
  return (
    <article className={`subject-card subject-${subject.id}`} data-flood-color>
      <Link href={subject.id === "reading" ? "/reading" : `/practice/${subject.id}`} data-flood>
        <span className="subject-art" data-flood-art><SubjectArt subject={subject.id} className="h-full w-full" /></span>
        <span>
          <h3>{subject.name}</h3>
          <p>{HINTS[subject.id] ?? "Explore & practice"}</p>
        </span>
      </Link>
      <div className="subject-listen"><Voice name={subject.id} /></div>
    </article>
  );
}

/** The kid's home screen: one board that fills any display, with nothing below the fold. */
export function HomeBoard({ studentId = "preview", name, avatar, grade, subjects, progress = atStep(0) }: { studentId?: string; name: string; avatar?: string; grade: Grade | null; subjects: Subject[]; progress?: Progress }) {
  if (grade === "PK") return <PreKHome studentId={studentId} name={name} avatar={avatar} subjects={subjects} steps={progress.steps} />;
  const experience = experienceFor(grade);
  const rank = (subject: Subject) => (CORE.includes(subject.id) ? CORE.indexOf(subject.id) : CORE.length);
  const ordered = [...subjects].sort((a, b) => rank(a) - rank(b));

  return (
    <main data-grade={grade} className="app-screen grade-home kid-page">
      <div className="home-board min-h-0 flex-1">
        <section className="home-greeting">
          {avatar && <AvatarChanger avatar={avatar} className="home-greeting-avatar" />}
          <div className="home-greeting-words min-w-0 flex-1">
            <h1>Hi, {name}!</h1>
            <GradeWelcome grade={grade} />
          </div>
        </section>

        <div className="practice-hero" data-flood-color>
          <Link href="/practice/daily" className="practice-hero-link" data-flood>
            <h2>Practice quizzes</h2>
            <p>{experience.quizHint} {experience.roundSize} questions, at your own pace.</p>
            <span className="practice-hero-cta">Let’s practice <Icon name="right" size={24} /></span>
          </Link>
          <div className="practice-hero-art" data-flood-art><SunBuddy watch ticklish /></div>
          <div className="practice-hero-voice"><Voice name="practice" /></div>
        </div>

        <GridPager
          className="home-subjects"
          label="Subjects"
          items={ordered.map((subject) => ({ key: subject.id, node: <SubjectTile subject={subject} /> }))}
          minWidth={92}
          minHeight={104}
          maxCols={4}
          stretchLast
          title={<><h2>Pick a subject</h2><RecordedNarration id="home:guide" text={HOME_NARRATION["home:guide"]} label="Hear how to use this page" /></>}
        />

        <div className="home-link home-learn">
          <Link href="/learn">
            <span className="home-link-icon"><Icon name="bulb" size={28} /></span>
            <span><strong>Learn something new</strong><span>Step-by-step lessons</span></span>
          </Link>
          <Voice name="learn" />
        </div>
        <div className="home-world">
          <Link href="/world">
            <LandHere studentId={studentId} steps={progress.steps} sizes="(max-width: 760px) 100vw, 620px" />
            <span className="home-world-words">
              <strong>My world</strong>
              <TrailPips progress={progress} />
              <span>{nextFindWords(progress)}</span>
            </span>
          </Link>
        </div>
      </div>
    </main>
  );
}
