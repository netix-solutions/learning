"use client";

import { playCorrect, playSound, playWrong } from '@/lib/sound';
import { burst, cannons, tap } from '@/lib/particles';
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Lesson } from "@/lib/lessons";
import { suggestedLessonIndex } from "@/lib/lesson-sequence";
import { LessonNarration, playNarration } from "@/components/LessonNarration";
import { PreKLessonAsk, PreKLessonEnd, PreKLessonStep } from "@/components/prek/PreKLesson";
import { narrationFor, narrationId, type NarrationSlot } from "@/lib/lesson-narration";
import { FitBox } from "@/components/app/FitBox";
import { ActivityTracker } from "@/components/ActivityTracker";
import { MathLab } from "@/components/lessons/MathLab";
import { mathLabFor } from "@/lib/math-labs";
import { beginLesson, saveLessonStep } from "@/app/actions/learning";
import type { LearningRun } from "@/lib/learning-progress";
import { stop } from "@/lib/speech";
import { Icon } from "@/components/ui/Icon";
import { SubjectArt } from "@/components/ui/Art";

type Stage = "teach" | "explore" | "guided" | "transfer" | "reflect";

const LABELS = { teach: "Learn", explore: "Explore", guided: "Try together", transfer: "Try a new one", reflect: "Explain it" };
const SUBJECTS = { reading: { label: "Reading" }, math: { label: "Math" }, science: { label: "Science" } };

function subscribeProgress(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener("lesson-progress", notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener("lesson-progress", notify);
  };
}

export function LessonJourney({ lessons, studentId, trackActivity = true, initialCompleted = [] }: { lessons: Lesson[]; studentId: string; trackActivity?: boolean; initialCompleted?: string[] }) {
  const [lessonIndex, setLessonIndex] = useState(() => suggestedLessonIndex(lessons, initialCompleted));
  const [stage, setStage] = useState<Stage>("teach");
  const [step, setStep] = useState(0);
  const [labReady, setLabReady] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState<string[]>([]);
  const [run, setRun] = useState<LearningRun | null>(null);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<{ id: string; message: string } | null>(null);
  const [loadNonce, setLoadNonce] = useState(0);
  const [supportUsed, setSupportUsed] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);
  const justAnswered = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const currentTab = useRef<HTMLButtonElement>(null);
  const lesson = lessons[lessonIndex];
  const storageKey = `summersharp:intro-lessons:v1:${studentId}`;

  const saved = useSyncExternalStore(subscribeProgress, () => {
    try { return localStorage.getItem(storageKey) ?? "[]"; }
    catch { return "unavailable"; }
  }, () => "[]");
  let savedIds: string[] = [];
  try {
    const value: unknown = JSON.parse(saved);
    if (Array.isArray(value)) savedIds = value.filter((id): id is string => typeof id === "string" && lessons.some(l => l.id === id));
  } catch { /* Invalid local data must never prevent a lesson from opening. */ }
  const completed = [...new Set([...(trackActivity ? initialCompleted : savedIds), ...sessionCompleted])];
  useEffect(() => () => stop(), []);
  // Phones show the lessons as a strip you swipe; keep the open one in view.
  useEffect(() => {
    const tab = currentTab.current;
    const strip = tab?.parentElement;
    if (tab && strip) strip.scrollTo({ left: tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2 });
  }, [lessonIndex]);

  // Start/resume only through a server action. Preview lessons never write data.
  useEffect(() => {
    if (!trackActivity || !lesson) return;
    let active = true;
    void beginLesson(lesson.id).then(result => {
      if (!active) return;
      if (result.error) setLoadError({ id: lesson.id, message: result.error });
      else if (result.run) {
        const restored = result.run;
        setRun(restored); setStage(restored.stage); setStep(restored.step);
        setLabReady(restored.lab_explored); setSupportUsed(restored.support_used);
        const answer = restored.checks.find(c => c.stage === restored.stage);
        setChoice(answer?.choice ?? null); setChecked(!!answer);
      }
    }).catch(() => { if (active) setLoadError({ id: lesson.id, message: "We could not open your saved lesson. Please try again." }); });
    return () => { active = false; };
  }, [lesson, trackActivity, loadNonce]);

  function applyRun(next: LearningRun) {
    setRun(next); setStage(next.stage); setStep(next.step);
    setLabReady(next.lab_explored); setSupportUsed(next.support_used);
    const answer = next.checks.find(c => c.stage === next.stage);
    setChoice(answer?.choice ?? null); setChecked(!!answer);
  }
  async function persist(operation: "checkpoint" | "answer" | "complete", nextStage: Stage, nextStep = step, selected?: number, explored = labReady, supported = supportUsed) {
    if (!trackActivity) return true;
    if (!run || busy) return false;
    setBusy(true); setSaveError(null);
    try {
      const result = await saveLessonStep({ lessonId: lesson.id, runId: run.id, operation, stage: nextStage, step: nextStep, labExplored: explored, supportUsed: supported, choice: selected });
      if (result.error) { setSaveError(result.error); return false; }
      if (result.run) applyRun(result.run);
      return !!result.run;
    } catch { setSaveError("We could not save that step. Please try again."); return false; }
    finally { setBusy(false); }
  }
  async function go(next: Stage, nextStep = step, supported = supportUsed) {
    stop();
    if (!(await persist("checkpoint", next, nextStep, undefined, labReady, supported))) return;
    if (!trackActivity) { setStage(next); setStep(nextStep); setChoice(null); setChecked(false); }
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }
  function selectLesson(index: number) {
    if (busy) return;
    stop(); setLessonIndex(index); setRun(null); setLoadError(null); setSaveError(null);
    setLoadNonce(n => n + 1); setLabReady(false); setSupportUsed(false);
    setStep(0); setStage("teach"); setChoice(null); setChecked(false);
  }
  async function submit(picked = choice) {
    if (picked === null) return;
    stop();
    setChoice(picked);
    justAnswered.current = true;
    if (await persist("answer", stage, step, picked)) setChecked(true);
    else justAnswered.current = false;
  }
  async function finish() {
    if (!(await persist("complete", "reflect"))) return;
    playSound('win');
    cannons(90);
    const next = [...new Set([...completed, lesson.id])];
    setSessionCompleted(next);
    if (!trackActivity) {
      try { localStorage.setItem(storageKey, JSON.stringify(next)); window.dispatchEvent(new Event("lesson-progress")); }
      catch { setStorageWarning(true); }
    }
  }
  const question = stage === "guided" ? lesson?.check : lesson?.transfer;
  const savedCheck = trackActivity ? run?.checks.find(c => c.stage === stage) : undefined;
  const isCorrect = checked && (trackActivity ? savedCheck?.is_correct === true : choice === question?.answer);
  // Celebrate an answer the child just gave, not one loaded from an earlier visit.
  useEffect(() => {
    if (!checked || !justAnswered.current) return;
    justAnswered.current = false;
    if (!isCorrect) { playWrong(); return; }
    playCorrect(stage === "transfer" ? 2 : 0);
    tap();
    const box = document.querySelector(".lesson-page .bg-emerald-100[role=status]")?.getBoundingClientRect();
    burst({ x: box ? box.left + box.width / 2 : innerWidth / 2, y: box ? box.top + box.height / 2 : innerHeight / 2, count: 34 });
  }, [checked, isCorrect, stage]);
  // Pre-K children can't read the page, so each step says itself as it opens.
  const preK = lesson?.grade === "PK";
  const waiting = trackActivity && run?.lesson_id !== lesson?.id;
  const finished = trackActivity ? !!run?.completed_at : !!lesson && completed.includes(lesson.id);
  useEffect(() => {
    if (!preK || waiting || !lesson || (stage === "reflect" && finished)) return;
    const timer = setTimeout(() => {
      if (stage === "explore") { const lab = mathLabFor(lesson.id); if (lab) playNarration(`${lesson.id}:explore`, lab.instruction); return; }
      const slot: NarrationSlot = stage === "teach" ? `step-${step}` as NarrationSlot : stage === "reflect" ? "reflect" : checked ? `${stage}-feedback` : stage;
      playNarration(narrationId(lesson, slot), narrationFor(lesson, slot));
    }, checked ? 700 : 350);
    return () => clearTimeout(timer);
  }, [preK, waiting, finished, lesson, stage, step, checked]);
  if (!lesson) return <main className="app-screen kid-page items-center justify-center gap-4 text-center"><h1 className="headline text-3xl">No lessons available yet.</h1><Link href="/home" className="btn-pop bg-sky-700 px-6 text-white">Back home</Link></main>;
  const loading = trackActivity && run?.lesson_id !== lesson.id;
  const currentDone = trackActivity ? !!run?.completed_at : completed.includes(lesson.id);
  const suggestedNext = suggestedLessonIndex(lessons, completed, lesson.subject);
  const prerequisites = lessons.filter(l => lesson.prerequisiteIds?.includes(l.id));
  const allComplete = lessons.every(l => completed.includes(l.id));
  const subject = SUBJECTS[lesson.subject];
  const hasLab = !!mathLabFor(lesson.id);
  const stages: Stage[] = hasLab ? ["teach", "explore", "guided", "transfer", "reflect"] : ["teach", "guided", "transfer", "reflect"];

  const intro = stage === "teach" && step === 0;
  const main = "btn-pop bg-sky-700 text-white disabled:opacity-40";
  const quiet = "btn-pop bg-slate-100";
  const seeAgain = () => { const requested = supportUsed || stage === "transfer"; setSupportUsed(requested); void go("teach", 0, requested); };

  return (
    <>
      {trackActivity && !loading && !currentDone && <ActivityTracker />}
      <main data-grade={lesson.grade} className="app-screen grade-home lesson-page kid-page">
        <h1 className="sr-only">Lessons</h1>
        <div className={`lesson-layout ${preK ? "prek-lessons" : ""}`} data-started={!intro && !loading}>
          <nav aria-label="Choose a lesson" className="lesson-list">
            {lessons.map((item, i) => (
              <button key={item.id} ref={i === lessonIndex ? currentTab : undefined} data-subject={item.subject} disabled={busy} onClick={() => selectLesson(i)} aria-current={i === lessonIndex ? "step" : undefined}>
                <SubjectArt subject={item.subject} className="lesson-list-art" />
                <span className="min-w-0 flex-1"><strong>{item.title}</strong><span>{SUBJECTS[item.subject].label}{completed.includes(item.id) && " · Explored"}</span></span>
                {completed.includes(item.id) && <span className="lesson-done"><Icon name="check" size={18} /></span>}
              </button>
            ))}
          </nav>
          {loading ? <section className="lesson-panel items-center justify-center p-8 text-center" aria-live="polite">
            <p className="text-lg font-bold">{loadError?.id === lesson.id ? loadError.message : "Opening your saved lesson…"}</p>
            {loadError?.id === lesson.id && <button onClick={() => { setLoadError(null); setLoadNonce(n => n + 1); }} className={`${main} mt-4 px-6`}>Try again</button>}
          </section> : <section className="lesson-panel" data-subject={lesson.subject}>
            <div className="lesson-panel-heading">
              <div className="flex items-center justify-between gap-3">
                <h2 ref={heading} tabIndex={-1} className="headline outline-none">{lesson.title}</h2>
                <LessonNarration lesson={lesson} slot="goal" />
              </div>
              <ol aria-label="Lesson steps" className={`lesson-steps ${hasLab ? "grid-cols-5" : "grid-cols-4"}`}>
                {stages.map((item, i) => <li key={item} aria-current={item === stage ? "step" : undefined} data-done={i <= stages.indexOf(stage)}><span>{LABELS[item]}</span></li>)}
              </ol>
            </div>
            <fieldset disabled={busy} className="lesson-activity">
              <legend className="sr-only">Lesson activities</legend>
              <FitBox min={0.5} max={1.3} className="lesson-stage">
                <div key={`${lesson.id}-${stage}`} className="lesson-stage-in">
                  {saveError && <p role="alert" className="mb-4 rounded-xl bg-amber-50 p-4 font-semibold text-amber-950">{saveError}</p>}
                  {intro && !preK && <div className="lesson-goal">
                    <p>{lesson.goal}</p>
                    {lesson.preparation && <p className="lesson-goal-note">{lesson.preparation}</p>}
                    {prerequisites.length > 0 && <div className="lesson-goal-note">
                      <span className="font-bold">Practice first, or revisit for help:</span>
                      {prerequisites.map(item => <button key={item.id} type="button" onClick={() => selectLesson(lessons.indexOf(item))} className="ml-2 inline-flex min-h-11 items-center gap-2 rounded-2xl bg-slate-100 px-4 font-semibold">{item.title}{completed.includes(item.id) && <Icon name="check" size={20} />}</button>)}
                    </div>}
                  </div>}
                  {stage === "teach" && preK && <PreKLessonStep lesson={lesson} step={step} />}
                  {stage === "teach" && !preK && <>
                    <div className="lesson-example" aria-label="Worked example">
                      {lesson.model.slice(0, step + 1).map((line, i) => <div key={`${lesson.id}-${i}`} className={`lesson-reveal ${lesson.subject === "reading" ? "font-medium" : "font-bold"}`}>{line}</div>)}
                    </div>
                    <div className="mt-4 flex items-center gap-3" aria-live="polite">
                      <p className="flex-1 text-lg leading-relaxed">{lesson.steps[step]}</p>
                      <LessonNarration lesson={lesson} slot={`step-${step}` as "step-0" | "step-1" | "step-2"} />
                    </div>
                  </>}
                  {stage === "explore" && <>
                    <MathLab key={lesson.id} lessonId={lesson.id} onComplete={() => { setLabReady(true); void persist("checkpoint", "explore", step, undefined, true); }} />
                    <p role="status" className="mt-3 text-center text-base text-slate-600 empty:hidden">{labReady && "You made the idea work. Now try a question."}</p>
                  </>}
                  {(stage === "guided" || stage === "transfer") && preK && <PreKLessonAsk lesson={lesson} stage={stage} checked={checked} choice={choice} answer={question.answer} explanation={savedCheck?.explanation ?? question.explanation} busy={busy} onPick={i => void submit(i)} onNext={() => void go(stage === "guided" ? "transfer" : "reflect")} />}
                  {(stage === "guided" || stage === "transfer") && !preK && <>
                    <p className="mb-2 text-sm font-bold text-sky-700">{stage === "guided" ? "Use what we just learned. Help is welcome." : "A different question. Try it yourself first."}</p>
                    <div className="flex items-start gap-3">
                      <h3 className="flex-1 text-xl font-bold leading-relaxed">{question.prompt}</h3>
                      <LessonNarration lesson={lesson} slot={stage} onListen={() => { if (stage === "transfer" && lesson.subject === "reading") setSupportUsed(true); }} />
                    </div>
                    <fieldset disabled={checked} className="lesson-choices">
                      <legend className="sr-only">Choose an answer</legend>
                      {question.choices.map((answer, i) => (!checked || i === choice) && <label key={answer} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-3xl px-4 py-3 text-lg font-semibold ${choice === i ? "bg-sky-200" : "bg-slate-100 hover:bg-sky-100"}`}>
                        <input type="radio" name={`${lesson.id}-${stage}`} value={i} checked={choice === i} onChange={() => setChoice(i)} className="h-5 w-5 accent-sky-600" />{answer}
                      </label>)}
                    </fieldset>
                    {checked && <div role="status" className={`mt-4 flex items-center gap-3 rounded-3xl p-5 ${isCorrect ? "animate-pop bg-emerald-100 text-emerald-900" : "bg-orange-100 text-orange-900"}`}>
                      <div className="flex-1">
                        <p className="text-xl font-bold">{isCorrect ? "You used the idea!" : "Let’s work through it."}</p>
                        <p className="mt-1 leading-relaxed">{savedCheck?.explanation ?? question.explanation}</p>
                      </div>
                      <LessonNarration lesson={lesson} slot={`${stage}-feedback`} />
                    </div>}
                  </>}
                  {stage === "reflect" && preK && <PreKLessonEnd lesson={lesson} done={currentDone} />}
                  {stage === "reflect" && !preK && <>
                    <div className="flex items-start gap-4 rounded-3xl bg-amber-100 p-6">
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold">Make the idea your own</h3>
                        <p className="mt-2 text-lg leading-relaxed">{lesson.reflect}</p>
                        <p className="mt-3 text-slate-600">Say it aloud, draw it, or share it with a grown-up.</p>
                      </div>
                      <LessonNarration lesson={lesson} slot="reflect" />
                    </div>
                    {currentDone && <p role="status" className="mt-4 text-center text-lg font-bold text-emerald-700">{allComplete ? "You explored every lesson! Revisit any of them, or keep practicing." : "You explored this lesson."}</p>}
                    <p className="mt-3 text-center text-sm text-slate-600">{trackActivity ? "Your steps are saved. Your grown-up can see your learning progress." : storageWarning || saved === "unavailable" ? "This browser could not save lesson progress. You can still learn and practice." : "Explored lessons are saved on this device."}</p>
                  </>}
                </div>
              </FitBox>
              {preK ? <div className="lesson-actions prek-lesson-actions">
                {(step > 0 || stage !== "teach") && <button type="button" aria-label="Go back" className={quiet} onClick={() => {
                  if (stage === "teach") void go("teach", step - 1);
                  else if (stage === "guided" || stage === "transfer") seeAgain();
                  else void go("teach", 0);
                }}><Icon name="left" size={36} /></button>}
                {stage === "teach" && <button type="button" aria-label="Next" className={main} onClick={() => void go(step < 2 ? "teach" : hasLab ? "explore" : "guided", step < 2 ? step + 1 : step)}><Icon name="right" size={44} /></button>}
                {stage === "explore" && <button type="button" aria-label="Next" disabled={!labReady} className={main} onClick={() => void go("guided")}><Icon name="right" size={44} /></button>}
                {(stage === "guided" || stage === "transfer") && checked && <button type="button" aria-label="Next" className={main} onClick={() => void go(stage === "guided" ? "transfer" : "reflect")}><Icon name="right" size={44} /></button>}
                {stage === "reflect" && !currentDone && <button type="button" aria-label="All done" className={`${main} !bg-emerald-600`} onClick={() => void finish()}><Icon name="check" size={44} /></button>}
                {stage === "reflect" && currentDone && (!allComplete && suggestedNext !== lessonIndex
                  ? <button type="button" aria-label="Next lesson" className={main} onClick={() => selectLesson(suggestedNext)}><Icon name="right" size={44} /></button>
                  : <Link href="/home" aria-label="Home" className={main} onClick={stop}><Icon name="home" size={40} /></Link>)}
              </div> : <div className="lesson-actions">
                {stage === "teach" && <>
                  {step > 0 && <button onClick={() => go("teach", step - 1)} className={quiet}><Icon name="left" size={20} /> Previous</button>}
                  <button onClick={() => go(step < 2 ? "teach" : hasLab ? "explore" : "guided", step < 2 ? step + 1 : step)} className={main}>{step < 2 ? "Next step" : hasLab ? "Explore it" : "Let’s try together"}</button>
                </>}
                {stage === "explore" && <button disabled={!labReady} onClick={() => go("guided")} className={main}>Let’s try together</button>}
                {(stage === "guided" || stage === "transfer") && <>
                  <button onClick={seeAgain} className={quiet}>See it again</button>
                  {!checked ? <button disabled={choice === null} onClick={() => void submit()} className={main}>Check my thinking</button>
                    : <button onClick={() => go(stage === "guided" ? "transfer" : "reflect")} className={main}>{stage === "guided" ? "Try a new question" : "Explain the idea"}</button>}
                </>}
                {stage === "reflect" && <>
                  <Link href={`/practice/${lesson.subject}`} onClick={stop} className={quiet}>Practice {subject.label.toLowerCase()}</Link>
                  {!currentDone ? <button onClick={finish} className={`${main} !bg-emerald-600`}>I explained it</button>
                    : !allComplete && suggestedNext !== lessonIndex ? <button onClick={() => selectLesson(suggestedNext)} className={main}>Next discovery</button>
                    : <Link href="/rewards" onClick={stop} className={main}>My rewards</Link>}
                </>}
                {busy && <p role="status" className="sr-only">Saving your step…</p>}
              </div>}
            </fieldset>
          </section>}
        </div>
      </main>
    </>
  );
}
