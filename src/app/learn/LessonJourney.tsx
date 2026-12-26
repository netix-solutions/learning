"use client";

import { playSound } from '@/lib/sound';
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Lesson } from "@/lib/lessons";
import { suggestedLessonIndex } from "@/lib/lesson-sequence";
import { LessonNarration } from "@/components/LessonNarration";
import { LearningRewards } from "@/components/LearningRewards";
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
  const heading = useRef<HTMLHeadingElement>(null);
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
    requestAnimationFrame(() => heading.current?.focus());
  }
  function selectLesson(index: number) {
    if (busy) return;
    stop(); setLessonIndex(index); setRun(null); setLoadError(null); setSaveError(null);
    setLoadNonce(n => n + 1); setLabReady(false); setSupportUsed(false);
    setStep(0); setStage("teach"); setChoice(null); setChecked(false);
  }
  async function submit() {
    if (choice === null) return;
    stop();
    if (await persist("answer", stage, step, choice)) setChecked(true);
  }
  async function finish() {
    if (!(await persist("complete", "reflect"))) return;
    playSound('win');
    const next = [...new Set([...completed, lesson.id])];
    setSessionCompleted(next);
    if (!trackActivity) {
      try { localStorage.setItem(storageKey, JSON.stringify(next)); window.dispatchEvent(new Event("lesson-progress")); }
      catch { setStorageWarning(true); }
    }
  }
  if (!lesson) return <main className="mx-auto max-w-xl p-6"><h1>No lessons available yet.</h1><Link href="/home">Back home</Link></main>;
  const question = stage === "guided" ? lesson.check : lesson.transfer;
  const savedCheck = trackActivity ? run?.checks.find(c => c.stage === stage) : undefined;
  const isCorrect = checked && (trackActivity ? savedCheck?.is_correct === true : choice === question.answer);
  const loading = trackActivity && run?.lesson_id !== lesson.id;
  const currentDone = trackActivity ? !!run?.completed_at : completed.includes(lesson.id);
  const suggestedNext = suggestedLessonIndex(lessons, completed, lesson.subject);
  const prerequisites = lessons.filter(l => lesson.prerequisiteIds?.includes(l.id));
  const allComplete = lessons.every(l => completed.includes(l.id));
  const subject = SUBJECTS[lesson.subject];
  const hasLab = !!mathLabFor(lesson.id);
  const stages: Stage[] = hasLab ? ["teach", "explore", "guided", "transfer", "reflect"] : ["teach", "guided", "transfer", "reflect"];

  return (
    <>
      {trackActivity && !loading && !currentDone && <ActivityTracker />}
      <main data-grade={lesson.grade} className="grade-home lesson-page kid-page">
        <div className="page-heading">
          <h1>Small steps. Big discoveries.</h1>
          <p>Start with a lesson, then put your new idea to work. Take your time.</p>
        </div>
        <div className="lesson-layout">
        <nav aria-label="Choose a lesson" className="lesson-list">
          {lessons.map((item, i) => (
            <button key={item.id} data-subject={item.subject} disabled={busy} onClick={() => selectLesson(i)} aria-current={i === lessonIndex ? "step" : undefined}>
              <SubjectArt subject={item.subject} className="lesson-list-art" />
              <span className="min-w-0 flex-1"><strong>{item.title}</strong><span>{SUBJECTS[item.subject].label}{completed.includes(item.id) && " · Explored"}</span></span>
              {completed.includes(item.id) && <span className="lesson-done"><Icon name="check" size={18} /></span>}
            </button>
          ))}
        </nav>
        <div className="min-w-0">
        {loading ? <section className="rounded-3xl bg-white p-10 text-center" aria-live="polite">
          <p className="text-lg font-bold">{loadError?.id === lesson.id ? loadError.message : "Opening your saved lesson…"}</p>
          {loadError?.id === lesson.id && <button onClick={() => { setLoadError(null); setLoadNonce(n => n + 1); }} className="mt-4 rounded-xl bg-sky-700 px-5 py-3 font-bold text-white">Try again</button>}
        </section> : <section className="lesson-panel" data-subject={lesson.subject}>
          <div className="lesson-panel-heading">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 ref={heading} tabIndex={-1} className="headline outline-none">{lesson.title}</h2>
              </div>
              <LessonNarration lesson={lesson} slot="goal" />
            </div>
            <p className="mt-2 text-lg">{lesson.goal}</p>
            {lesson.preparation && <p className="mt-3 rounded-2xl bg-white/60 p-4 text-base">{lesson.preparation}</p>}
            {prerequisites.length > 0 && <div className="mt-3 text-base">
              <p className="font-bold">Practice first, or revisit for help:</p>
              {prerequisites.map(item => <button key={item.id} disabled={busy} onClick={() => selectLesson(lessons.indexOf(item))} className="mr-2 mt-2 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-white/70 px-4 py-2 font-semibold">{item.title}{completed.includes(item.id) && <Icon name="check" size={20} />}</button>)}
            </div>}
            <ol aria-label="Lesson steps" className={`lesson-steps ${hasLab ? "grid-cols-5" : "grid-cols-4"}`}>
              {stages.map((item, i) => <li key={item} aria-current={item === stage ? "step" : undefined} data-done={i <= stages.indexOf(stage)}>
                {LABELS[item]}
              </li>)}
            </ol>
          </div>
          {saveError && <p role="alert" className="mx-5 mt-5 rounded-xl bg-amber-50 p-4 font-semibold text-amber-950">{saveError}</p>}
          <fieldset disabled={busy} className="min-w-0 border-0 p-5 sm:p-7">
            <legend className="sr-only">Lesson activities</legend>
            {stage === "teach" && <>
              <div className="rounded-3xl bg-slate-50 p-5 sm:p-8" aria-label="Worked example">
                <p className="mb-4 font-semibold text-slate-600">Watch the idea grow</p>
                <div className="space-y-3">
                  {lesson.model.slice(0, step + 1).map((line, i) => <div key={`${lesson.id}-${i}`} className={`lesson-reveal rounded-2xl bg-white p-5 text-center text-2xl sm:text-3xl ${lesson.subject === "reading" ? "font-sans font-medium leading-relaxed" : "font-display font-bold"}`}>{line}</div>)}
                </div>
              </div>
              <div className="mt-5 flex items-start gap-3" aria-live="polite">
                <p className="flex-1 text-lg leading-relaxed">{lesson.steps[step]}</p>
                <LessonNarration lesson={lesson} slot={`step-${step}` as "step-0" | "step-1" | "step-2"} />
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {step > 0 && <button onClick={() => go("teach", step - 1)} className="btn-pop min-h-14 bg-slate-100 px-5"><Icon name="left" size={20} /> Previous</button>}
                <button onClick={() => go(step < 2 ? "teach" : hasLab ? "explore" : "guided", step < 2 ? step + 1 : step)} className="btn-pop min-h-14 bg-sky-700 px-7 text-lg text-white">{step < 2 ? "Next step" : hasLab ? "Explore it" : "Let’s try together"}</button>
              </div>
            </>}
            {stage === "explore" && <>
              <MathLab key={lesson.id} lessonId={lesson.id} onComplete={() => { setLabReady(true); void persist("checkpoint", "explore", step, undefined, true); }} />
              <div className="mt-6 border-t border-slate-200 pt-5">
                <p className="mb-3 text-sm text-slate-600">{labReady ? "You made the idea work. Now try a question." : "Use the activity above to see what changes."}</p>
                <button disabled={!labReady} onClick={() => go("guided")} className="btn-pop min-h-14 bg-sky-700 px-7 text-lg text-white disabled:opacity-40">Let’s try together</button>
              </div>
            </>}
            {(stage === "guided" || stage === "transfer") && <>
              <p className="mb-3 text-sm font-bold text-sky-700">{stage === "guided" ? "Use what we just learned. Help is welcome." : "A different question. Try it yourself first."}</p>
              <div className="flex items-start gap-3">
                <h3 className="flex-1 text-xl font-bold leading-relaxed">{question.prompt}</h3>
                <LessonNarration lesson={lesson} slot={stage} onListen={() => { if (stage === "transfer" && lesson.subject === "reading") setSupportUsed(true); }} />
              </div>
              <fieldset disabled={checked} className="mt-5 space-y-3">
                <legend className="sr-only">Choose an answer</legend>
                {question.choices.map((answer, i) => <label key={answer} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-3xl p-4 text-lg font-semibold ${choice === i ? "bg-sky-200" : "bg-slate-100 hover:bg-sky-100"}`}>
                  <input type="radio" name={`${lesson.id}-${stage}`} value={i} checked={choice === i} onChange={() => setChoice(i)} className="h-5 w-5 accent-sky-600" />{answer}
                </label>)}
              </fieldset>
              {checked && <div role="status" className={`mt-5 rounded-2xl p-5 ${isCorrect ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-950"}`}>
                <p className="font-bold">{isCorrect ? "You used the idea!" : "Let’s work through it."}</p>
                <p className="mt-2 leading-relaxed">{savedCheck?.explanation ?? question.explanation}</p>
                <LessonNarration lesson={lesson} slot={`${stage}-feedback`} className="mt-3" />
              </div>}
              <div className="mt-6 flex flex-wrap gap-3">
                {!checked ? <button disabled={choice === null} onClick={submit} className="btn-pop min-h-14 bg-sky-700 px-7 text-lg text-white disabled:opacity-40">Check my thinking</button>
                  : <button onClick={() => go(stage === "guided" ? "transfer" : "reflect")} className="btn-pop min-h-14 bg-sky-700 px-7 text-lg text-white">{stage === "guided" ? "Try a new question" : "Explain the idea"}</button>}
                <button onClick={() => { const requested = supportUsed || stage === "transfer"; setSupportUsed(requested); void go("teach", 0, requested); }} className="btn-pop min-h-14 bg-slate-100 px-5">See the lesson again</button>
              </div>
            </>}
            {stage === "reflect" && <>
              <div className="rounded-3xl bg-amber-100 p-7">
                <h3 className="font-display text-2xl font-bold">Make the idea your own</h3>
                <p className="mt-3 text-lg leading-relaxed">{lesson.reflect}</p>
                <LessonNarration lesson={lesson} slot="reflect" className="mt-3" />
              </div>
              <p className="mt-4 text-slate-600">Say it aloud, draw it, or share it with a grown-up.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {!currentDone ? <button onClick={finish} className="btn-pop min-h-14 bg-emerald-600 px-7 text-lg text-white disabled:opacity-40">I explained it</button> : <p role="status" className="w-full font-bold text-emerald-700">You explored this lesson.</p>}
                {currentDone && !allComplete && suggestedNext !== lessonIndex && <button onClick={() => selectLesson(suggestedNext)} className="btn-pop min-h-14 bg-sky-700 px-7 text-lg text-white">Next discovery</button>}
                <Link href={`/practice/${lesson.subject}`} onClick={stop} className="btn-pop min-h-14 bg-slate-100 px-6">Practice more {subject.label.toLowerCase()} →</Link>
              </div>
              {currentDone && trackActivity && <LearningRewards grade={lesson.grade} />}
              {allComplete && <p className="mt-5 rounded-xl bg-emerald-50 p-4 text-emerald-900">You explored all available introductory lessons! You can revisit any lesson or keep practicing.</p>}
            </>}
          </fieldset>
          {busy && <p role="status" className="px-5 pb-4 text-sm font-bold text-sky-700">Saving your step…</p>}
        </section>}
        </div>
        </div>
        <p className="mt-5 text-sm text-slate-600">{trackActivity ? "Your lesson steps and first answers are saved to your account. Your grown-up can see your learning progress." : storageWarning || saved === "unavailable" ? "This browser could not save lesson progress. You can still learn and practice." : "Explored lessons are saved on this device. Practice results appear in your grown-up’s dashboard."}</p>
      </main>
    </>
  );
}
