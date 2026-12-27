"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { experienceFor, mixedRoundCounts } from "@/lib/grade-experience";
import Link from "next/link";
import { AudioControls } from "@/components/AudioControls";
import { Icon } from "@/components/ui/Icon";
import { SubjectArt, Sun } from "@/components/ui/Art";
import { createClient } from "@/lib/supabase/client";
import { FitBox } from "@/components/app/FitBox";
import { ViewTabs } from "@/components/app/ViewTabs";
import { RoundComplete } from "@/components/RoundComplete";
import { Confetti } from "@/components/Confetti";
import { DriftShapes } from "@/components/app/DriftShapes";
import { PracticeLoading } from "@/components/PracticeLoading";
import { SunBuddy, type SunMood } from "@/components/ui/SunBuddy";
import { prefersStill } from "@/lib/particles";
import { CorrectCelebration } from "@/components/CorrectCelebration";
import { ActivityTracker } from "@/components/ActivityTracker";
import { playCorrect, playWrong, playQuizStart, playSound } from "@/lib/sound";
import { TeachMe } from "@/components/TeachMe";
import { PreKQuestion } from "@/components/prek/PreKQuestion";
import { ReadingPrompt } from "@/components/ReadingPrompt";
import { QuestionArt } from "@/components/visuals/QuestionPicture";
import { splitReadingPrompt } from "@/lib/reading-prompt";
import { SpeakButton } from "@/components/SpeakButton";
import { ScienceObservation } from "@/components/ScienceObservation";
import { isScienceObservation } from "@/lib/science-observation";
import { ScienceDiagram, hasScienceDiagram } from "@/components/ScienceDiagram";
import { QuestionInteraction } from "@/components/QuestionTypes";
import { speak, stop } from "@/lib/speech";
import { parseArithmetic, type ParsedArithmetic } from "@/lib/math-parse";
import { StackedProblem } from "@/components/StackedProblem";
import { canAnimate, buildNarration } from "@/components/AnimatedMath";
import { MathTeachMe } from "@/components/MathTeachMe";
import {
  gradeLabel,
  type AttemptResult,
  type Grade,
  type PracticeQuestion,
  type SubmittedAnswer,
  type Subject,
} from "@/lib/types";

const subscribeVoicePreference = (notify: () => void) => {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
};
const CHEERS = ["Nice!", "Boom!", "You got it!", "Sharp!", "Yes!"];
export type PracticePreview = {question: PracticeQuestion; result: AttemptResult}[];


/** Two answers fit side by side on a phone only when no word would have to break. */
const fitsHalfRow = (choice: string) => choice.length <= 24 && choice.split(/\s+/).every(word => word.length <= 6);

export function PracticeClient({
  subject,
  grade,
  studentId = "preview",
  preview,
  skill,
}: {
  subject: Subject;
  grade: Grade;
  studentId?: string;
  preview?: PracticePreview;
  skill?: string;
}) {
  const samples=process.env.NODE_ENV==='development'?preview:undefined;
  const experience = experienceFor(grade);
  const voiceKey = `sunsharp:autoread:${studentId}:${grade}`;
  const [phase, setPhase] = useState<"loading" | "playing" | "done" | "empty" | "error">(
    "loading",
  );
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [unsavedAnswer, setUnsavedAnswer] = useState<SubmittedAnswer | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [confettiKey, setConfettiKey] = useState(0);
  const [correctKey, setCorrectKey] = useState(0);
  const [combo, setCombo] = useState(0);
  const [cheer, setCheer] = useState(CHEERS[0]);
  const submissionInFlight = useRef(false);
  const transitionInFlight = useRef(false);
  const requestId = useRef<string | null>(null);
  const supportUsed = useRef(false);
  const [adapting, setAdapting] = useState(false);
  const [transitionError, setTransitionError] = useState('');
  const [tryingMore, setTryingMore] = useState(false);
  const [showTeach, setShowTeach] = useState(false);
  // Pre-answer "Teach me how" for arithmetic (animated numbers + voiceover).
  // Phones show the story and its question as two views of one card.
  const [view, setView] = useState<"evidence" | "question">("evidence");
  const [mathHelp, setMathHelp] = useState<ParsedArithmetic | null>(null);
  // Approved AI scene art per "subject/skill" (RLS only exposes approved rows).
  // Skills can have several variants; each question hashes to one so a given
  // question always shows the same art but a round feels varied.
  const [artMap, setArtMap] = useState<Record<string, string[]>>({});
  const playingMain=useRef<HTMLElement>(null);
  const card=useRef<HTMLDivElement>(null);
  const cardExit=useRef<Animation | null>(null);
  // How each question went, for the marks along the progress bar.
  const [marks, setMarks] = useState<boolean[]>([]);

  useEffect(() => {
    if(samples)return;
    const supabase = createClient();
    supabase
      .from("skill_art")
      .select("subject_id, skill, image_url")
      .order("id")
      .then(({ data }) => {
        if (!data) return;
        const map: Record<string, string[]> = {};
        for (const r of data) {
          const k = `${r.subject_id}/${r.skill}`;
          (map[k] ??= []).push(r.image_url);
        }
        setArtMap(map);
      });
  }, [samples]);

  const loadQuestions = useCallback(async () => {
    requestId.current=null; supportUsed.current=false; setTransitionError('');
    setPhase("loading");
    setQuestions([]);
    setIndex(0);
    setSelected(null);
    setUnsavedAnswer(null);
    setResult(null);
    setView("evidence");
    setCorrectCount(0);
    setCombo(0);
    setMarks([]);

    try {
      if(samples){setQuestions(samples.map(sample=>sample.question));setPhase(samples.length?'playing':'empty');return;}
      if (!navigator.onLine) throw new Error("Offline");
      const supabase = createClient();
      let qs: PracticeQuestion[] = [];

      if (subject.id === "daily") {
        const subjectIds = ["math", "reading", "science"];
        const results = await Promise.all(
          subjectIds.map((s, subjectIndex) =>
            supabase.rpc("get_progressive_questions", {
              p_subject: s,
              p_grade: grade,
              p_count: mixedRoundCounts(experience.roundSize)[subjectIndex],
            }).abortSignal(AbortSignal.timeout(15000)),
          ),
        );
        if (results.some(r => r.error)) throw new Error("Questions unavailable");
        qs = results.flatMap((r) => (r.data as PracticeQuestion[]) ?? []);
        // shuffle the mix
        for (let i = qs.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [qs[i], qs[j]] = [qs[j], qs[i]];
        }
      } else {
        const { data, error } = await supabase.rpc("get_progressive_questions", {
          p_subject: subject.id,
          p_grade: grade,
          p_count: experience.roundSize,
          ...(skill ? { p_skill: skill } : {}),
        }).abortSignal(AbortSignal.timeout(15000));
        if (error) throw new Error("Questions unavailable");
        qs = (data as PracticeQuestion[]) ?? [];
      }

      setQuestions(qs);
      setPhase(qs.length ? "playing" : "empty");
      if (qs.length) playQuizStart();
    } catch { setPhase("error"); }
  }, [subject.id, grade, experience.roundSize, samples, skill]);

  useEffect(() => {
    // This effect starts the external question request; explicit retries also reset the round.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadQuestions();
  }, [loadQuestions]);

  const rawCurrent = questions[index];
  // The stored prompt includes plain-text evidence for older/offline clients.
  // New clients display the same evidence in its own accessible visual panel.
  const current = rawCurrent && isScienceObservation(rawCurrent.payload?.observation) && typeof rawCurrent.payload?.observationQuestion === "string"
    ? { ...rawCurrent, prompt: rawCurrent.payload.observationQuestion }
    : rawCurrent;
  useEffect(()=>{
    if(phase!=='playing'||!current)return;
    playingMain.current?.focus({preventScroll:true});
  },[current?.id,phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const observation = isScienceObservation(current?.payload?.observation) ? current.payload!.observation! : null;
  const readingParts = current?.subject_id === "reading" ? splitReadingPrompt(current.prompt) : null;
  const isPreK = grade === "PK";
  // Young kids are still learning to read, so auto-read includes the answer
  // choices for them; older kids just hear the question and can tap 🔊 for more.
  const isYoung = isPreK || grade === "K" || grade === "1" || grade === "2";

  // Auto-read is on by default (great for emerging readers) but a kid or grown-up
  // can mute it from the header; the choice is remembered on this device.
  const storedAutoRead = useSyncExternalStore(subscribeVoicePreference, () => {
    try {
      const saved = window.localStorage.getItem(voiceKey);
      return saved == null ? experience.autoRead : saved === "1";
    } catch { return experience.autoRead; }
  }, () => experience.autoRead);
  const [readOverride, setReadOverride] = useState<boolean | null>(null);
  const autoRead = readOverride ?? storedAutoRead;
  const toggleAutoRead = useCallback(() => {
    const next = !autoRead;
    setReadOverride(next);
    try { window.localStorage.setItem(voiceKey, next ? "1" : "0"); } catch {}
    if (!next) stop();
  }, [autoRead, voiceKey]);

  // What to read for a given question: the prompt always, plus the lettered
  // choices for young readers on multiple-choice questions.
  const speechFor = useCallback(
    (q: PracticeQuestion) =>
      isYoung && (!q.kind || q.kind === "mcq")
        ? `${q.prompt}. ${q.choices
            .map((c, i) => `${String.fromCharCode(65 + i)}, ${c}`)
            .join(". ")}`
        : q.prompt,
    [isYoung],
  );

  // Read each new question aloud when auto-read is on (best-effort; browsers may
  // need a prior tap, which the kid provides by tapping into the round).
  useEffect(() => {
    // Pre-K questions speak for themselves (see PreKQuestion).
    if (!samples && !isPreK && autoRead && phase === "playing" && current) {
      speak(`q-${current.id}`, speechFor(current));
    }
  }, [autoRead, phase, current?.id, speechFor, isPreK]); // eslint-disable-line react-hooks/exhaustive-deps

  async function submit(answer: SubmittedAnswer) {
    if (result || submissionInFlight.current || !current) return;
    if(unsavedAnswer!==null && JSON.stringify(answer)!==JSON.stringify(unsavedAnswer))return;
    submissionInFlight.current=true;
    if (typeof answer === "number") setSelected(answer);
    setSubmitting(true);
    setUnsavedAnswer(null);

    requestId.current ??= crypto.randomUUID();
    const sample=samples?.find(s=>s.question.id===current.id);
    const { data, error } = sample?{data:{...sample.result,is_correct:JSON.stringify(answer)===JSON.stringify(sample.result.correct)},error:null}:await createClient().rpc("record_practice_attempt", {
      p_question_id: current.id,
      p_answer: answer,
      p_support_used: supportUsed.current,
      p_request_id: requestId.current,
    }).abortSignal(AbortSignal.timeout(15000)).then(response => response, () => ({ data: null, error: true }));
    submissionInFlight.current=false;
    setSubmitting(false);

    if (error || !data) {
      // Keep this question open until the server confirms the answer was saved.
      setSelected(null);
      setUnsavedAnswer(answer);
      return;
    }

    const res = data as AttemptResult;
    setResult(res);
    setMarks((all) => [...all.slice(0, index), res.is_correct]);
    if (res.is_correct) {
      playCorrect(combo);
      setCorrectCount((c) => c + 1);
      setCorrectKey((k) => k + 1);
      const newCombo = combo + 1;
      setCombo(newCombo);

      setCheer(CHEERS[Math.floor(Math.random() * CHEERS.length)]);
    } else {
      playWrong();
      setCombo(0);
    }
  }

  // The answered card is tossed aside while the next question loads, and comes back if it can't.
  function tossCard() {
    if (prefersStill() || !card.current) return Promise.resolve();
    cardExit.current = card.current.animate(
      [{ transform: "none", opacity: 1 }, { transform: "translateX(5%) rotate(1.5deg)", opacity: 1, offset: 0.28 }, { transform: "translateX(-115%) rotate(-9deg)", opacity: 0 }],
      { duration: 330, easing: "cubic-bezier(.5, 0, .75, .4)", fill: "forwards" },
    );
    return cardExit.current.finished.then(() => {}, () => {});
  }
  function returnCard() { cardExit.current?.cancel(); cardExit.current = null; }

  async function next() {
    if(transitionInFlight.current || adapting || tryingMore)return;
    transitionInFlight.current=true;
    setTransitionError('');
    setShowTeach(false);
    if (index + 1 >= questions.length) {
      playSound("win");
      setPhase("done");
      setConfettiKey((k) => k + 1);
      transitionInFlight.current=false;
      return;
    }
    setAdapting(true);
    const tossed=tossCard();
    try {
      const upcoming=questions[index+1];
      const {data,error}=samples?{data:[],error:null}:await createClient().rpc("get_progressive_questions",{
        p_subject:upcoming.subject_id,p_grade:grade,p_count:1,p_exclude:questions.map(q=>q.id),
        ...(skill ? { p_skill: skill } : {}),
      }).abortSignal(AbortSignal.timeout(15000));
      if(error)throw error;
      const fresh=(data as PracticeQuestion[] | null)?.[0];
      await tossed;
      if(fresh)setQuestions(qs=>qs.map((q,i)=>i===index+1?fresh:q));
      requestId.current=null;supportUsed.current=false;
      setIndex((i) => i + 1);
      setSelected(null);setUnsavedAnswer(null);setResult(null);setView("evidence");
    } catch {setTransitionError('The next question couldn’t load. Your saved answer is safe. Try again.');}
    finally {returnCard();transitionInFlight.current=false;setAdapting(false);}
  }

  // After a miss, pull a fresh question of the SAME skill and slot it in next,
  // so the kid re-practices what they just got wrong (the answer key stays
  // server-side). Reuse an unseen queued question if the bank has no extra one.
  async function tryOneMore() {
    if (!current?.skill || transitionInFlight.current || tryingMore || adapting) return;
    transitionInFlight.current=true;
    setTryingMore(true);
    setTransitionError('');
    try {
      const {data,error}=samples?{data:[],error:null}:await createClient().rpc("get_progressive_questions",{
        p_subject:current.subject_id,p_grade:grade,p_count:1,p_exclude:questions.map(q=>q.id),p_skill:current.skill,
      }).abortSignal(AbortSignal.timeout(15000));
      if(error)throw error;
      const extra=((data as PracticeQuestion[])??[]).find(q=>q.skill===current.skill);
      const queued=questions.findIndex((q,i)=>i>index&&q.skill===current.skill);
      if(!extra&&queued<0){setTransitionError('No new question for this skill right now. You can continue your round.');return;}
      setShowTeach(false);
      setQuestions(qs=>{const copy=qs.slice();const followUp=extra??copy.splice(queued,1)[0];copy.splice(index+1,0,followUp);return copy;});
      requestId.current=null;supportUsed.current=true;
      setSelected(null);setUnsavedAnswer(null);setResult(null);setView("evidence");setIndex(i=>i+1);
    } catch {setTransitionError('That practice question couldn’t load. Try again, or continue your round.');}
    finally {transitionInFlight.current=false;setTryingMore(false);}
  }

  // ---- Render states ------------------------------------------------------

  if (phase === "loading") {
    return <PracticeLoading subject={subject.id} />;
  }

  if (phase === "error") {
    return <Centered subject={subject.id}>
      <Sun className="mb-6 h-36 w-36" />
      <h1 className="headline text-4xl">Let’s get your questions ready</h1>
      <p className="mt-3 max-w-sm text-lg text-slate-600">We couldn’t connect. Check your internet, then try again.</p>
      <button onClick={loadQuestions} className="btn-pop mt-6 min-h-12 rounded-2xl bg-sky-700 px-6 py-3 font-bold text-white">Try again</button>
      <Link href="/home" className="mt-3 inline-flex min-h-12 items-center px-4 font-bold text-slate-600">Back home</Link>
    </Centered>;
  }

  if (phase === "empty") {
    return (
      <Centered subject={subject.id}>
        <SubjectArt subject={subject.id} className="h-36 w-36" />
        <p className="mt-6 text-xl font-semibold">
          No questions here yet for {gradeLabel(grade)}.
        </p>
        <Link href="/home" className="btn-pop mt-6 bg-sky-700 px-6 text-white">
          <Icon name="left" size={20} /> Back home
        </Link>
      </Centered>
    );
  }

  if (phase === "playing" && current?.payload?.observation && !observation) {
    return <Centered subject={subject.id}><p className="text-xl font-bold text-slate-800">These observation notes could not load.</p><p className="mt-2 text-slate-600">Let’s try another set of questions.</p><button onClick={loadQuestions} className="mt-5 min-h-12 rounded-xl bg-sky-700 px-5 py-3 font-bold text-white">Try another set</button><Link href="/home" className="mt-4 block p-3 font-bold text-slate-700">Back home</Link></Centered>;
  }

  if (phase === "done") {
    return <>
      <Confetti fire={confettiKey} />
      <RoundComplete grade={grade} total={questions.length} correct={correctCount} preview={!!samples} onAgain={loadQuestions} />
    </>;
  }

  // phase === "playing"
  if (isPreK && (!current.kind || current.kind === "mcq")) {
    return <>
      <CorrectCelebration fire={correctKey} streak={0} />
      {!samples&&<ActivityTracker />}
      <PreKQuestion card={card} question={current} result={result} selected={selected} busy={submitting||unsavedAnswer!==null} silent={!!samples} cheer={cheer} moving={adapting} onAnswer={submit} onNext={next}
        header={<header className="practice-top">
          <Link href="/home" onClick={stop} aria-label="Leave practice" title="Leave practice" className="practice-tool"><Icon name="home" size={26} /></Link>
          <div className="practice-progress" role="img" aria-label={`Question ${index + 1} of ${questions.length}`}><div style={{ width: `${((index + (result ? 1 : 0)) / questions.length) * 100}%` }} />
            {/* Every question a Pre-K child tries is a star. */}
            {questions.map((question, i) => <span key={question.id} className="progress-stop" data-state={marks[i] === undefined ? "ahead" : "right"} style={{ left: `${((i + 1) / questions.length) * 100}%` }}>{marks[i] !== undefined && <Icon name="star" size={14} />}</span>)}
          </div>
          <AudioControls />
        </header>}
        notice={(unsavedAnswer !== null && !result) || transitionError ? <div role="alert" className="prek-notice">
          <p>{transitionError || "That answer didn’t save. Tap to try again."}</p>
          <button type="button" onClick={() => (unsavedAnswer !== null && !result ? submit(unsavedAnswer) : next())} disabled={submitting||adapting} aria-label="Try again" className="btn-pop"><Icon name="retry" size={40} /></button>
        </div> : null} />
    </>;
  }
  const evidence = readingParts ? "Story" : observation ? "Notes" : null;
  const mood: SunMood = result ? (result.is_correct ? "joy" : "kind") : submitting ? "think" : combo >= 2 ? "happy" : "think";
  const progress = ((index + (result ? 1 : 0)) / questions.length) * 100;
  return (
    <>
      <CorrectCelebration fire={correctKey} streak={combo} />
      {!samples&&<ActivityTracker />}
      <main ref={playingMain} tabIndex={-1} data-grade={grade} data-subject={current.subject_id} data-streak={Math.min(combo, 5)} className={`app-screen grade-quiz practice-screen ${result?'has-feedback':''}`}>
        <DriftShapes subject={current.subject_id} />
        <span className="sun-rays-spin streak-rays" aria-hidden="true" />
        <header className="practice-top">
          <Link href="/home" onClick={stop} aria-label="Leave practice" title="Leave practice" className="practice-tool"><Icon name="close" size={26} /></Link>
          <div className="practice-progress" aria-hidden="true"><div style={{ width: `${progress}%` }} />
            {questions.map((question, i) => <span key={question.id} className="progress-stop" data-state={marks[i] === undefined ? "ahead" : marks[i] ? "right" : "tried"} style={{ left: `${((i + 1) / questions.length) * 100}%` }}>{marks[i] !== undefined && <Icon name={marks[i] ? "star" : "check"} size={14} />}</span>)}
            <span className="progress-runner" style={{ left: `${progress}%` }}><SunBuddy key={correctKey} mood={mood} moods={["joy", "think", "kind"]} sizes="80px" /></span>
          </div>
          <button
            type="button"
            onClick={toggleAutoRead}
            aria-pressed={autoRead}
            aria-label={autoRead ? "Turn off read-aloud" : "Turn on read-aloud"}
            title={autoRead ? "Read-aloud is on" : "Read-aloud is off"}
            className={`practice-tool practice-autoread ${autoRead ? 'is-on' : ''}`}
          >
            Read to me
          </button>
          <AudioControls />
        </header>

        {evidence && <div className="practice-views"><ViewTabs label="Show" value={result ? "question" : view} onChange={setView} tabs={[{ id: "evidence", label: evidence }, { id: "question", label: "Question" }]} /></div>}
        <FitBox className="practice-stage" innerClassName="practice-stage-inner" min={0.5} max={1.25}>
        <div key={current.id} ref={card} data-view={evidence ? (result ? "question" : view) : undefined} className={`quiz-card ${evidence?'quiz-with-evidence':''}`}>
          <div className="quiz-question" key={current.id}>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <p className="quiz-count">
              Question {index + 1} of {questions.length}
            </p>
            {current.focus === "stretch" && <span className="quiz-tag">A little stretch</span>}
            {current.focus === "new" && (
              <span className="quiz-tag">
                New skill
              </span>
            )}
            {current.focus === "review" && (
              <span className="quiz-tag">
                Review
              </span>
            )}
          </div>
          {(() => {
            if (readingParts || current.subject_id === "science") return null;
            // Hand-made science diagrams stay authoritative; AI scene art fills
            // in everywhere else it exists (never math — its SVG manipulatives
            // are answer-exact and live in TeachMe).
            const variants =
              current.subject_id !== "math" && current.skill
                ? artMap[`${current.subject_id}/${current.skill}`]
                : undefined;
            // Stable per-question pick: hash the question id into the variants.
            let art: string | undefined;
            if (variants?.length) {
              let h = 0;
              for (const c of current.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
              art = variants[h % variants.length];
            }
            if (art) {
              return (
                <div className="quiz-decoration mb-4 overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={art}
                    alt=""
                    aria-hidden
                    className="max-h-44 w-full object-cover"
                  />
                </div>
              );
            }
            return null;
          })()}
          {observation && <ScienceObservation key={current.id} observation={observation} id={current.id} />}
          {readingParts ? <ReadingPrompt parts={readingParts} grade={grade} questionId={current.id} /> : <div className="flex items-start gap-3">
            {(() => {
              // Math questions that are pure arithmetic get the school-style
              // stacked layout kids know from worksheets (51 over −13, rule
              // line, ?). Everything else stays as text.
              const parsed =
                current.subject_id === "math" ? parseArithmetic(current.prompt) : null;
              if (parsed) {
                return (
                  <div className="min-w-0 flex-1">
                    <h1 className="sr-only">{current.prompt}</h1>
                    <StackedProblem parsed={parsed} />
                  </div>
                );
              }
              return (
                <h1 className={`quiz-prompt min-w-0 flex-1 font-bold leading-relaxed text-slate-800 ${experience.earlyReader ? "text-3xl" : "text-2xl"}`}>
                  {current.prompt}
                </h1>
              );
            })()}
            <SpeakButton
              id={`q-${current.id}`}
              label="Read the question"
              text={
                (current.kind && current.kind !== "mcq")
                  ? current.prompt
                  : `${current.prompt}. ${current.choices
                      .map((c, i) => `${String.fromCharCode(65 + i)}, ${c}`)
                      .join(". ")}`
              }
              className="mt-1"
            />
          </div>}
          {!observation && !readingParts && <QuestionArt question={current} />}
          </div>
          <div className="quiz-answer-area">

          {/* Pre-answer help for arithmetic: a kid who's stuck can watch the
              numbers work out and hear it explained, instead of guessing. */}
          {!result &&
            (() => {
              const p =
                current.subject_id === "math" ? parseArithmetic(current.prompt) : null;
              if (!p || !canAnimate(p)) return null;
              return (
                <button
                  onClick={() => {
                    // Start the voiceover inside the tap so iOS allows audio.
                    speak("math-teach", buildNarration(p));
                    supportUsed.current=true;
                    setMathHelp(p);
                  }}
                  className="btn-pop quiz-help"
                >
                  <Icon name="bulb" /> Not sure? Teach me how
                </button>
              );
            })()}

          {/* Non-multiple-choice kinds bring their own interaction + feedback. */}
          <QuestionInteraction key={current.id} question={current} result={result} submitting={submitting||unsavedAnswer!==null} onSubmit={submit} onSupport={() => { supportUsed.current = true; }} />

          {(!current.kind || current.kind === "mcq") && (
          <div className={`quiz-choices mt-6 grid gap-3 ${current.choices.every(fitsHalfRow) ? "grid-cols-2" : "sm:grid-cols-2"}`}>
            {current.choices.map((choice, i) => {
              // Once graded, keep the learner's choice and the correct answer.
              // Distractors have served their purpose; repeating them crowds
              // out the explanation and the next-question control on phones.
              if (result && i !== selected && i !== result.correct_index) return null;
              let cls = selected === i && !result ? "is-picked" : "";
              if (result) {
                if (i === result.correct_index)
                  cls = "is-right";
                else if (i === selected)
                  cls = "is-wrong";
              }
              // Make the right answer pop + glow when the kid nails it.
              if (result?.is_correct && i === result.correct_index) {
                cls += " answer-correct";
              }
              return (
                <button
                  key={i}
                  disabled={!!result || submitting || unsavedAnswer!==null}
                  onClick={() => submit(i)}
                  className={`answer-tile ${cls}`}
                >
                  <span className="answer-letter">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="min-w-0 break-words">{choice}</span>
                  {result && i === result.correct_index && <Icon name="check" size={26} className="ml-auto" />}
                  {result && i === selected && !result.is_correct && (
                    <Icon name="close" size={26} className="ml-auto" />
                  )}
                </button>
              );
            })}
          </div>
          )}

          {submitting&&<p role="status" className="mt-4 font-bold text-slate-600">Saving your answer…</p>}
          {unsavedAnswer !== null && !result && <div role="alert" className="mt-5 rounded-3xl bg-amber-100 p-5">
            <p className="text-lg font-bold">Let’s make sure your answer saved. Please try again.</p>
            <div className="mt-3 flex items-center gap-3">
              <button onClick={() => submit(unsavedAnswer)} disabled={submitting} className="min-h-12 rounded-xl bg-sky-700 px-4 py-3 font-bold text-white">Try saving again</button>
              <SpeakButton id="answer-save-error" label="Read the save message" text="Let’s make sure your answer saved. Please try again." />
            </div>
          </div>}

          </div>
          {evidence && !result && view === "evidence" && <button type="button" onClick={() => setView("question")} className="btn-pop quiz-to-question">Go to the question <Icon name="right" size={24} /></button>}
        </div>
        </FitBox>

        {(result||transitionError)&&<div className={`quiz-dock ${result?.is_correct?'is-right':'is-miss'}`}><div className="quiz-dock-inner">
          {/* feedback — a quick cheer when right, a real re-teach when wrong */}
          {result && (
            <div className="quiz-dock-say">
            <SunBuddy key={current.id} mood={result.is_correct ? "joy" : "kind"} sizes="160px" className="quiz-dock-sun" />
            <FitBox hug min={0.6} className="quiz-feedback">
              <p className="quiz-cheer">
                {result.is_correct ? cheer : "Let's learn it"}
              </p>
              {result.explanation && (
                <div className="mt-1 flex items-start gap-2">
                  <p className="flex-1">{result.explanation}</p>
                  <SpeakButton
                    id={`e-${current.id}`}
                    label="Read the explanation"
                    text={result.explanation}
                  />
                </div>
              )}
              {current.subject_id === "science" && !observation && hasScienceDiagram(current.skill) && <details className="quiz-more"><summary>Explore this science topic</summary><ScienceDiagram skill={current.skill} /></details>}
            </FitBox>
            </div>
          )}
        <div className="quiz-actions">
        {transitionError&&<p role="alert" className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950">{transitionError}</p>}
        {result &&
          (result.is_correct ? (
            <button
              onClick={next}
              disabled={adapting||tryingMore}
              className="btn-pop quiz-next"
            >
              {adapting?"Finding your next challenge…":index + 1 >= questions.length ? "See my results" : "Next question"}{!adapting&&<Icon name="right" size={24} />}
            </button>
          ) : (
            <div className="quiz-recovery-actions">
              <button
                onClick={() => setShowTeach(true)}
                className="btn-pop bg-sky-700 text-white"
              >
                Teach me
              </button>
              {current.skill && (
                <button
                  onClick={tryOneMore}
                  disabled={tryingMore||adapting}
                  className="btn-pop bg-sky-700 text-white"
                >
                  {tryingMore ? "Getting one…" : "Try similar"}
                </button>
              )}
              <button
                onClick={next}
              disabled={adapting||tryingMore}
                className="btn-pop bg-white"
              >
                {adapting?"Getting your next question…":index + 1 >= questions.length ? "Finish" : "Continue"}
              </button>
            </div>
          ))}
        </div>
        </div></div>}
      </main>

      {showTeach && current && (
        <TeachMe
          question={current}
          selectedIndex={selected}
          onClose={() => setShowTeach(false)}
          onTryOne={
            current.skill
              ? () => {
                  setShowTeach(false);
                  tryOneMore();
                }
              : undefined
          }
        />
      )}

      {mathHelp && <MathTeachMe parsed={mathHelp} onClose={() => setMathHelp(null)} />}
    </>
  );
}

function Centered({ children, subject }: { children: React.ReactNode; subject: string }) {
  return (
    <main data-subject={subject} className="app-screen practice-state">
      <FitBox className="px-6 py-4" innerClassName="flex flex-col items-center text-center">{children}</FitBox>
    </main>
  );
}
