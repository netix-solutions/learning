"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode, type Ref } from "react";
import { DriftShapes } from "@/components/app/DriftShapes";
import { FitBox } from "@/components/app/FitBox";
import { PreKPicture } from "@/components/prek/PreKPicture";
import { PreKTiles } from "@/components/prek/PreKTiles";
import { Icon } from "@/components/ui/Icon";
import { SunBuddy } from "@/components/ui/SunBuddy";
import { preKParts, preKQuestion, preKSpeech, pictureName } from "@/lib/prek";
import { serverSpeechState, speak, speakInTurn, speechState, stop, subscribe } from "@/lib/speech";
import type { AttemptResult, PracticeQuestion } from "@/lib/types";

const PRAISE = ["Yes!", "You got it!", "Hooray!", "Great job!"];
const COUNT_WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
/** A child who is still quiet after this long hears the question once more. */
const NUDGE_MS = 14_000;

/** The pictures a question is about. Things to count light up and count along when touched. */
function ShowPictures({ pictures, countable, silent }: { pictures: string[]; countable: boolean; silent: boolean }) {
  const [touched, setTouched] = useState<number[]>([]);
  if (!countable) return <div className="prek-show" data-count={pictures.length}>{pictures.map((p, i) => p === "❓" ? <span key={i} className="prek-gap">?</span> : <span key={i} className="prek-emoji">{p}</span>)}</div>;
  return <div className="prek-show" data-count={pictures.length}>{pictures.map((p, i) => {
    const n = touched.indexOf(i) + 1;
    return <button key={i} type="button" data-on={n > 0} aria-label={n ? `${pictureName(p)?.one ?? "picture"}, number ${n}` : `Count this ${pictureName(p)?.one ?? "picture"}`} onClick={() => {
      // Touching a counted one again starts over, which is how small children recount.
      const next = n ? [i] : [...touched, i];
      setTouched(next);
      if (!silent) speak(`count-${next.length}`, COUNT_WORDS[next.length] ?? String(next.length));
    }}><span className="prek-emoji">{p}</span>{n > 0 && <span className="prek-count">{n}</span>}</button>;
  })}</div>;
}

/**
 * One Pre-K question. Nothing here has to be read: the question is spoken when it
 * opens, the sun says it again, answers are big pictures, and after a miss the right
 * picture is shown and explained aloud.
 */
export function PreKQuestion({ question, header, result, selected, busy, silent, cheer, onAnswer, onNext, moving, notice, card }: {
  question: PracticeQuestion;
  header: ReactNode;
  result: AttemptResult | null;
  selected: number | null;
  busy: boolean;
  /** Previews have no voice service. */
  silent: boolean;
  cheer: string;
  onAnswer: (choice: number) => void;
  onNext: () => void;
  moving: boolean;
  notice: ReactNode;
  /** The card, so the round can toss it aside for the next question. */
  card?: Ref<HTMLDivElement>;
}) {
  const q = useMemo(() => preKQuestion(question), [question]);
  const askId = `q-${question.id}`;
  const voice = useSyncExternalStore(subscribe, speechState, serverSpeechState);
  const talking = voice.id === askId && (voice.status === "playing" || voice.status === "loading");
  const [heard, setHeard] = useState({ id: "", choice: -1 });
  const ask = useCallback(() => speakInTurn(askId, preKParts(q), (part) => setHeard({ id: askId, choice: part - 1 }), undefined, true), [askId, q]);

  useEffect(() => {
    if (silent) return;
    ask();
  }, [ask, silent]);

  const answered = !!result;
  useEffect(() => {
    if (silent || answered) return;
    const timer = setTimeout(() => { if (speechState().status === "idle") ask(); }, NUDGE_MS);
    return () => clearTimeout(timer);
  }, [ask, answered, silent]);

  useEffect(() => {
    if (!result || silent) return;
    // Let the chime finish first.
    const timer = setTimeout(() => speakInTurn(`e-${question.id}`, [result.is_correct ? PRAISE[question.id.charCodeAt(0) % PRAISE.length] : "Good try! Look.", preKSpeech(result.explanation ?? "")]), 550);
    return () => clearTimeout(timer);
  }, [result, silent, question.id]);
  // Leaving the round takes the voice with it.
  useEffect(() => () => stop(), []);

  const replay = () => {
    if (talking) stop();
    else if (result) speak(`e-${question.id}`, preKSpeech(result.explanation ?? ""));
    else ask();
  };
  // "How many?" pictures can be touched and counted. A row to copy or match can't.
  const countable = q.show.length > 0 && q.show.every((p) => p === q.show[0]) && /how many|count/i.test(q.words);

  return <main tabIndex={-1} data-grade="PK" data-subject={question.subject_id} className={`app-screen grade-quiz practice-screen prek-screen ${result ? "has-feedback" : ""}`}>
    <DriftShapes subject={question.subject_id} />
    {header}
    <FitBox className="practice-stage" innerClassName="practice-stage-inner" min={0.45} max={1.35}>
      <div className="quiz-card prek-card" key={question.id} ref={card}>
        <div className="quiz-question prek-ask">
          <button type="button" className="prek-say" data-talking={talking} onClick={replay} aria-label={talking ? "Stop the voice" : "Hear it again"}>
            <SunBuddy mood={result ? (result.is_correct ? "joy" : "kind") : "happy"} moods={["joy", "kind"]} sizes="180px" className="prek-say-sun" />
            <span className="prek-say-badge"><Icon name={talking ? "stop" : "sound"} size={26} /></span>
          </button>
          <h1>{q.words}</h1>
        </div>
        {q.scenes.length > 0 && <div className="prek-show" data-count={q.scenes.length} role="img" aria-label="The picture to look at">{q.scenes.map((s, i) => <span key={i} className="prek-scene"><PreKPicture spec={s} /></span>)}</div>}
        {q.show.length > 0 && <ShowPictures pictures={q.show} countable={countable} silent={silent} />}
        <PreKTiles choices={q.choices} answer={result?.correct_index ?? null} selected={selected} heard={talking && heard.id === askId ? heard.choice : -1} disabled={busy || moving} onPick={onAnswer} onNext={onNext} />
        {notice}
      </div>
    </FitBox>
    {result && <div className={`quiz-dock prek-dock ${result.is_correct ? "is-right" : "is-miss"}`}><div className="quiz-dock-inner">
      <button type="button" onClick={replay} aria-label="Hear it again" className="prek-round"><Icon name="sound" size={34} /></button>
      <div className="quiz-feedback" role="status">
        <p className="quiz-cheer">{result.is_correct ? cheer : "Good try! Look."}</p>
        <p className="prek-because">{result.explanation}</p>
      </div>
      <button type="button" onClick={onNext} disabled={moving} aria-label="Next" className="btn-pop prek-next"><Icon name="right" size={44} /></button>
    </div></div>}
  </main>;
}
