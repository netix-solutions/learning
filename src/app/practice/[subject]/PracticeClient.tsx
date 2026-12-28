"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { experienceFor, mixedRoundCounts } from "@/lib/grade-experience";
import Link from "next/link";
import { AudioControls } from "@/components/AudioControls";
import { MusicSwitch } from "@/components/MusicSwitch";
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
import { arrived, beginJourney, journeyNow, learned, newJourney, onJourney, parkCue, walkOn } from "@/lib/park/cues";
import { atStep, readProgress, type Progress } from "@/lib/journey";
import { TrailPips } from "@/components/world/TrailPips";
import { FindBanner } from "@/components/world/FindBanner";
import { CorrectCelebration } from "@/components/CorrectCelebration";
import { ActivityTracker } from "@/components/ActivityTracker";
import { playCorrect, playWrong, playQuizStart, playSound } from "@/lib/sound";
import { CoachPanel, coachScreens } from "@/components/coach/CoachPanel";
import { coachLesson, partsClue, type CoachLesson } from "@/lib/coach";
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
const FIXED_CHEERS = ["You fixed it!", "You worked it out!", "Now you've got it!"];
/** A missed skill comes back this many questions later, when it takes real remembering. */
const COMEBACK_GAP = 3;
/** Tries at the same question after its lesson, before the answer is shown. */
const RETRIES = 2;
/** Longest the next question waits to hear how far the last answer took the child. */
const COUNT_MS = 2000;
const START = atStep(0);
export type PracticePreview = {question: PracticeQuestion; result: AttemptResult}[];


/** Two answers fit side by side on a phone only when no word would have to break. */
const fitsHalfRow = (choice: string) => choice.length <= 24 && choice.split(/\s+/).every(word => word.length <= 6);

const NOBODY: string[] = [];
export function PracticeClient({
  subject,
  grade,
  studentId = "preview",
  preview,
  skill,
  progress: arrivedAt = START,
  avatar = "fox",
  friends = NOBODY,
}: {
  subject: Subject;
  grade: Grade;
  studentId?: string;
  preview?: PracticePreview;
  skill?: string;
  /** How far along the trail this child is, and which figure walks it. */
  progress?: Progress;
  avatar?: string;
  /** Pictures of the friends who walk along. */
  friends?: string[];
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
  // After a miss (K to 5): a short lesson, then the same question again until it is
  // fixed, or told once the tries run out. Null means the first answer is all there is.
  const [coach, setCoach] = useState<"lesson" | "retry" | "fixed" | "told" | null>(null);
  const [lesson, setLesson] = useState<CoachLesson | null>(null);
  const [tries, setTries] = useState<SubmittedAnswer[]>([]);
  const [followUp, setFollowUp] = useState(false);
  /** Settles when the server has counted the latest answer. */
  const counted = useRef<Promise<void>>(Promise.resolve());
  const trail = useSyncExternalStore(onJourney, journeyNow, newJourney);
  const [setOff, setSetOff] = useState(arrivedAt.steps);
  const comebacks = useRef<{ skill: string; subject: string; at: number }[]>([]);
  const [secondLook, setSecondLook] = useState<string | null>(null);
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
  const [marks, setMarks] = useState<("right" | "tried" | "fixed")[]>([]);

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

  useEffect(() => { beginJourney(studentId, arrivedAt, avatar, friends); }, [studentId, arrivedAt, avatar, friends]);

  function clearCoach() { setCoach(null); setLesson(null); setTries([]); }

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
    clearCoach(); setFollowUp(false); setSecondLook(null); comebacks.current=[];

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
      setSetOff(journeyNow().steps);
      setPhase(qs.length ? "playing" : "empty");
      if (qs.length) playQuizStart();
    } catch { setPhase("error"); }
  }, [subject.id, grade, experience.roundSize, samples, skill]);

  useEffect(() => {
    // This effect starts the external question request; explicit retries also reset the round.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadQuestions();
  }, [loadQuestions]);

  // The park behind the round: a new spot for every question, and a big finish.
  useEffect(() => {
    if (phase === "playing") parkCue({ type: "question", index });
    else parkCue({ type: phase === "done" ? "finish" : "gather" });
  }, [phase, index]);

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
  // Pre-K keeps its own, simpler "good try, look" moment.
  const coaches = !isPreK;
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
    parkCue({ type: "pick" });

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
    if (!samples) counted.current = countLearning();
    else if (res.is_correct) learned(atStep(journeyNow().steps + 1));
    setMarks((all) => [...all.slice(0, index), res.is_correct ? "right" : "tried"]);
    if (res.is_correct) {
      playCorrect(combo);
      setCorrectCount((c) => c + 1);
      setCorrectKey((k) => k + 1);
      const newCombo = combo + 1;
      setCombo(newCombo);
      parkCue({ type: "right", streak: newCombo });

      setCheer(CHEERS[index % CHEERS.length]);
    } else {
      playWrong();
      parkCue({ type: "miss" });
      setCombo(0);
      if (coaches) {
        setTries([answer]);
        setLesson(coachLesson(current, answer, res.correct ?? res.correct_index, res.explanation));
        if (current.skill && !followUp) comebacks.current.push({ skill: current.skill, subject: current.subject_id, at: index });
      }
    }
  }

  function say(key: string, text: string) { if (autoRead && !samples) speak(key, text); else stop(); }

  function startLesson() {
    if (!lesson || !current) return;
    say(`coach-${current.id}-0`, coachScreens(lesson)[0].say);
    setCoach("lesson");
    parkCue({ type: "lesson" });
  }

  // With only two choices the miss already gave the answer away, so there is nothing left to try.
  const canRetry = !!current && (["order", "match", "categorize", "numberline"].includes(current.kind ?? "")
    || (current.kind === "tapword" ? current.payload?.tokens?.length ?? 0 : current.choices.length) > 2);

  function endLesson() {
    stop();
    setView("question");
    setCoach(canRetry ? "retry" : "told");
  }

  // The first answer is the one that was saved. These tries are for learning, so they stay on the device.
  function tryAgain(answer: SubmittedAnswer) {
    if (coach !== "retry" || !result || !current || !lesson) return;
    if (typeof answer === "number") setSelected(answer);
    if (JSON.stringify(answer) === JSON.stringify(result.correct ?? result.correct_index)) {
      stop();
      playCorrect(0);
      setCheer(FIXED_CHEERS[index % FIXED_CHEERS.length]);
      setCorrectKey((k) => k + 1);
      setMarks((all) => all.map((mark, i) => (i === index ? "fixed" : mark)));
      setCoach("fixed");
      parkCue({ type: "fixed" });
      if (!samples && requestId.current) counted.current = saveFix(requestId.current, answer);
      else learned(atStep(journeyNow().steps + 1));
      return;
    }
    playWrong();
    parkCue({ type: "miss" });
    const all = [...tries, answer];
    setTries(all);
    const left = typeof answer === "number" && current.kind !== "tapword" ? current.choices.length - new Set(all).size : 2;
    if (all.length > RETRIES || left < 2) setCoach("told");
    else say(`clue-${current.id}`, clueFor(answer));
  }
  const clueFor = (answer: SubmittedAnswer) => (current && partsClue(current, answer, result?.correct ?? null)) || lesson?.clue || "";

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

  /** Walks on when the answers have added up to a step. A count that is late is walked after the next question. */
  async function takeStep() {
    await Promise.race([counted.current, new Promise((done) => setTimeout(done, COUNT_MS))]);
    await walkOn();
  }

  async function next() {
    if(transitionInFlight.current || adapting || tryingMore)return;
    transitionInFlight.current=true;
    setTransitionError('');
    stop();
    if (index + 1 >= questions.length) {
      setAdapting(true);
      await tossCard().then(takeStep);
      playSound("win");
      setPhase("done");
      setConfettiKey((k) => k + 1);
      returnCard(); arrived(); setAdapting(false);
      transitionInFlight.current=false;
      return;
    }
    setAdapting(true);
    const tossed=tossCard().then(takeStep);
    try {
      const upcoming=questions[index+1];
      const ask=(subjectId:string,skillId?:string)=>createClient().rpc("get_progressive_questions",{
        p_subject:subjectId,p_grade:grade,p_count:1,p_exclude:questions.map(q=>q.id),
        ...(skillId ? { p_skill: skillId } : {}),
      }).abortSignal(AbortSignal.timeout(15000));
      // A skill that was missed earlier takes this turn, a little sooner if the round is about to end.
      const gap=index+1>=questions.length-1?COMEBACK_GAP-1:COMEBACK_GAP;
      const due=samples||skill?undefined:comebacks.current.find(c=>index+1-c.at>=gap);
      let fresh:PracticeQuestion|undefined;
      if(due){
        fresh=((await ask(due.subject,due.skill)).data as PracticeQuestion[] | null)?.find(q=>q.skill===due.skill);
        comebacks.current=comebacks.current.filter(c=>c!==due);
      }
      setSecondLook(fresh?.id??null);
      if(!fresh&&!samples){
        const {data,error}=await ask(upcoming.subject_id,skill);
        if(error)throw error;
        fresh=(data as PracticeQuestion[] | null)?.[0];
      }
      await tossed;
      if(fresh)setQuestions(qs=>qs.map((q,i)=>i===index+1?fresh:q));
      requestId.current=null;supportUsed.current=false;
      setIndex((i) => i + 1);
      setSelected(null);setUnsavedAnswer(null);setResult(null);setView("evidence");clearCoach();setFollowUp(false);
    } catch {setTransitionError('The next question couldn’t load. Your saved answer is safe. Try again.');}
    finally {returnCard();arrived();transitionInFlight.current=false;setAdapting(false);}
  }

  // After a miss, pull a fresh question of the SAME skill and slot it in next,
  // so the kid re-practices what they just got wrong (the answer key stays
  // server-side). Reuse an unseen queued question if the bank has no extra one.
  async function tryOneMore() {
    if (!current?.skill || transitionInFlight.current || tryingMore || adapting) return;
    transitionInFlight.current=true;
    setTryingMore(true);
    stop();
    setTransitionError('');
    try {
      const {data,error}=samples?{data:[],error:null}:await createClient().rpc("get_progressive_questions",{
        p_subject:current.subject_id,p_grade:grade,p_count:1,p_exclude:questions.map(q=>q.id),p_skill:current.skill,
      }).abortSignal(AbortSignal.timeout(15000));
      if(error)throw error;
      const extra=((data as PracticeQuestion[])??[]).find(q=>q.skill===current.skill);
      const queued=questions.findIndex((q,i)=>i>index&&q.skill===current.skill);
      if(!extra&&queued<0){setTransitionError('No new question for this skill right now. You can continue your round.');return;}
      setQuestions(qs=>{const copy=qs.slice();const followUp=extra??copy.splice(queued,1)[0];copy.splice(index+1,0,followUp);return copy;});
      await tossCard().then(takeStep);
      requestId.current=null;supportUsed.current=true;
      setSelected(null);setUnsavedAnswer(null);setResult(null);setView("evidence");clearCoach();setFollowUp(true);setIndex(i=>i+1);
    } catch {setTransitionError('That practice question couldn’t load. Try again, or continue your round.');}
    finally {returnCard();arrived();transitionInFlight.current=false;setTryingMore(false);}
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
      <RoundComplete grade={grade} total={questions.length} correct={correctCount} fixed={marks.filter((mark) => mark === "fixed").length} from={setOff} preview={!!samples} onAgain={loadQuestions} />
    </>;
  }

  // phase === "playing"
  if (isPreK && (!current.kind || current.kind === "mcq")) {
    return <>
      <CorrectCelebration fire={correctKey} streak={0} />
      <FindBanner say={!samples} />
      {!samples&&<ActivityTracker />}
      <PreKQuestion card={card} question={current} result={result} selected={selected} busy={submitting||unsavedAnswer!==null} silent={!!samples} cheer={cheer} moving={adapting} onAnswer={submit} onNext={next}
        header={<header className="practice-top">
          <Link href="/home" onClick={stop} aria-label="Leave practice" title="Leave practice" className="practice-tool"><Icon name="home" size={26} /></Link>
          <div className="practice-progress" role="img" aria-label={`Question ${index + 1} of ${questions.length}`}><div style={{ width: `${((index + (result ? 1 : 0)) / questions.length) * 100}%` }} />
            {/* Every question a Pre-K child tries is a star. */}
            {questions.map((question, i) => <span key={question.id} className="progress-stop" data-state={marks[i] === undefined ? "ahead" : "right"} style={{ left: `${((i + 1) / questions.length) * 100}%` }}>{marks[i] !== undefined && <Icon name="star" size={14} />}</span>)}
          </div>
          <MusicSwitch />
          <AudioControls />
        </header>}
        notice={(unsavedAnswer !== null && !result) || transitionError ? <div role="alert" className="prek-notice">
          <p>{transitionError || "That answer didn’t save. Tap to try again."}</p>
          <button type="button" onClick={() => (unsavedAnswer !== null && !result ? submit(unsavedAnswer) : next())} disabled={submitting||adapting} aria-label="Try again" className="btn-pop"><Icon name="retry" size={40} /></button>
        </div> : null} />
    </>;
  }
  const evidence = readingParts ? "Story" : observation ? "Notes" : null;
  // What the question shows: open again while the child retries, right once it is fixed.
  const graded = coach === "retry" ? null : coach === "fixed" && result ? { ...result, is_correct: true } : result;
  const hideAnswer = coaches && !!result && !result.is_correct && coach !== "fixed" && coach !== "told";
  const missed = !!result && !result.is_correct;
  const canFollowUp = !!current.skill && !followUp;
  const retryMisses = coach === "retry" ? tries.length - 1 : 0;
  const clue = retryMisses > 0 ? clueFor(tries[tries.length - 1]) : null;
  const onward = index + 1 >= questions.length ? "See my results" : "Keep going";
  const mood: SunMood = graded ? (graded.is_correct ? "joy" : "kind") : submitting ? "think" : combo >= 2 ? "happy" : "think";
  const progress = ((index + (result ? 1 : 0)) / questions.length) * 100;
  return (
    <>
      <CorrectCelebration fire={correctKey} streak={combo} />
      <FindBanner say={!samples && autoRead} />
      {!samples&&<ActivityTracker />}
      <main ref={playingMain} tabIndex={-1} data-grade={grade} data-subject={current.subject_id} data-streak={Math.min(combo, 5)} className={`app-screen grade-quiz practice-screen ${graded&&coach!=='lesson'?'has-feedback':''}`}>
        <DriftShapes subject={current.subject_id} />
        <span className="sun-rays-spin streak-rays" aria-hidden="true" />
        <header className="practice-top">
          <Link href="/home" onClick={stop} aria-label="Leave practice" title="Leave practice" className="practice-tool"><Icon name="close" size={26} /></Link>
          <div className="practice-progress" aria-hidden="true"><div style={{ width: `${progress}%` }} />
            {questions.map((question, i) => <span key={question.id} className="progress-stop" data-state={marks[i] ?? "ahead"} style={{ left: `${((i + 1) / questions.length) * 100}%` }}>{marks[i] !== undefined && <Icon name={marks[i] === "right" ? "star" : marks[i] === "fixed" ? "check" : "dots"} size={14} />}</span>)}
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
          <MusicSwitch />
          <AudioControls />
        </header>

        {coach === "lesson" && lesson ? (
          <CoachPanel id={current.id} question={readingParts?.question ?? current.prompt} lesson={lesson} lastLabel={canRetry ? "My turn!" : "Got it"} onSay={say} onDone={endLesson} />
        ) : <>
        {evidence && <div className="practice-views"><ViewTabs label="Show" value={graded ? "question" : view} onChange={setView} tabs={[{ id: "evidence", label: evidence }, { id: "question", label: "Question" }]} /></div>}
        <FitBox className="practice-stage" innerClassName="practice-stage-inner" min={0.5} max={1.25}>
        <div key={current.id} ref={card} data-view={evidence ? (graded ? "question" : view) : undefined} className={`quiz-card ${evidence?'quiz-with-evidence':''}`}>
          <div className="quiz-question" key={current.id}>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <p className="quiz-count">
              Question {index + 1} of {questions.length}
            </p>
            {secondLook === current.id && <span className="quiz-tag">Second look</span>}
            {followUp && <span className="quiz-tag">One more like it</span>}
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
            <TrailPips progress={trail} />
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
          {coach === "retry" && (clue ? (
            <div role="status" className="coach-clue"><p>{clue}</p><SpeakButton id={`clue-${current.id}`} label="Read the clue" text={clue} /></div>
          ) : null)}
          {coach === "retry" && <button type="button" onClick={startLesson} className="btn-pop quiz-help is-again"><Icon name="retry" /> Show me again</button>}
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
          <QuestionInteraction key={current.id} question={current} result={graded} hideAnswer={hideAnswer} initial={tries[tries.length - 1]} tried={tries.filter((t) => typeof t === "number")} submitting={submitting||unsavedAnswer!==null} onSubmit={coach === "retry" ? tryAgain : submit} onSupport={() => { supportUsed.current = true; }} />

          {(!current.kind || current.kind === "mcq") && (
          <div className={`quiz-choices mt-6 grid gap-3 ${current.choices.every(fitsHalfRow) ? "grid-cols-2" : "sm:grid-cols-2"}`}>
            {current.choices.map((choice, i) => {
              // Once graded, keep the learner's choice and the correct answer.
              // Distractors have served their purpose; repeating them crowds
              // out the explanation and the next-question control on phones.
              // While the answer is still theirs to find, every choice stays.
              if (graded && !hideAnswer && i !== selected && i !== graded.correct_index) return null;
              const out = coach === "retry" && tries.includes(i);
              let cls = out ? "is-out" : selected === i && !graded ? "is-picked" : "";
              if (graded) {
                if (i === graded.correct_index && !hideAnswer)
                  cls = "is-right";
                else if (i === selected)
                  cls = "is-wrong";
              }
              // Make the right answer pop + glow when the kid nails it.
              if (graded?.is_correct && i === graded.correct_index) {
                cls += " answer-correct";
              }
              return (
                <button
                  key={i}
                  disabled={!!graded || out || submitting || unsavedAnswer!==null}
                  onClick={() => (coach === "retry" ? tryAgain(i) : submit(i))}
                  className={`answer-tile ${cls}`}
                >
                  <span className="answer-letter">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="min-w-0 break-words">{choice}</span>
                  {graded && !hideAnswer && i === graded.correct_index && <Icon name="check" size={26} className="ml-auto" />}
                  {graded && i === selected && !graded.is_correct && (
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
          {evidence && !graded && view === "evidence" && <button type="button" onClick={() => setView("question")} className="btn-pop quiz-to-question">Go to the question <Icon name="right" size={24} /></button>}
        </div>
        </FitBox>

        {(graded||transitionError)&&<div className={`quiz-dock ${graded?.is_correct?'is-right':'is-miss'}`}><div className="quiz-dock-inner">
          {/* feedback: a quick cheer when right, an offer to work it out when not */}
          {graded && (
            <div className="quiz-dock-say">
            <SunBuddy key={`${current.id}-${coach}`} mood={graded.is_correct ? "joy" : "kind"} sizes="160px" className="quiz-dock-sun" />
            <FitBox hug min={0.6} className="quiz-feedback">
              <p className="quiz-cheer">
                {graded.is_correct ? cheer : hideAnswer ? "Not quite yet. Let’s figure it out." : coaches ? "Here is how it works." : "Let's learn it"}
              </p>
              {graded.explanation && !hideAnswer && (
                <div className="mt-1 flex items-start gap-2">
                  <p className="flex-1">{graded.explanation}</p>
                  <SpeakButton
                    id={`e-${current.id}`}
                    label="Read the explanation"
                    text={graded.explanation}
                  />
                </div>
              )}
              {!hideAnswer && current.subject_id === "science" && !observation && hasScienceDiagram(current.skill) && <details className="quiz-more"><summary>Explore this science topic</summary><ScienceDiagram skill={current.skill} /></details>}
            </FitBox>
            </div>
          )}
        <div className="quiz-actions">
        {transitionError&&<p role="alert" className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950">{transitionError}</p>}
        {graded &&
          (!missed ? (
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
                onClick={next}
                disabled={adapting||tryingMore}
                className={`btn-pop ${hideAnswer || canFollowUp ? "quiz-skip" : "quiz-next"}`}
              >
                {adapting?"Getting your next question…":hideAnswer?"Skip":onward}
              </button>
              {hideAnswer ? (
                <button onClick={startLesson} className="btn-pop quiz-next"><Icon name="bulb" size={24} /> Show me how</button>
              ) : canFollowUp && (
                <button onClick={tryOneMore} disabled={tryingMore||adapting} className="btn-pop quiz-next">
                  {tryingMore ? "Getting one…" : "Try one like it"}
                </button>
              )}
            </div>
          ))}
        </div>
        </div></div>}
        </>}
      </main>

      {mathHelp && <MathTeachMe parsed={mathHelp} onClose={() => setMathHelp(null)} />}
    </>
  );
}

/** Asks the server how far the saved answers have taken the child. */
async function countLearning() {
  const { data } = await createClient().rpc("get_my_journey").then((response) => response, () => ({ data: null }));
  const progress = readProgress(data);
  if (progress) learned(progress);
}

/** Tells the server a missed question was worked out. A slow connection gets a second and a third go. */
async function saveFix(request: string, answer: SubmittedAnswer) {
  for (let go = 0; go < 3; go++) {
    if (go) await new Promise((done) => setTimeout(done, 2500 * go));
    const progress = readProgress(await createClient().rpc("fix_practice_attempt", { p_request_id: request, p_answer: answer }).then(({ data, error }) => (error ? null : data), () => null));
    if (progress) { learned(progress); return; }
  }
}

function Centered({ children, subject }: { children: React.ReactNode; subject: string }) {
  return (
    <main data-subject={subject} className="app-screen practice-state">
      <FitBox className="px-6 py-4" innerClassName="flex flex-col items-center text-center">{children}</FitBox>
    </main>
  );
}
