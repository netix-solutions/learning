"use client";

import { useEffect, useMemo, useState } from "react";
import { PreKTiles } from "@/components/prek/PreKTiles";
import { SpeakButton } from "@/components/SpeakButton";
import { Icon } from "@/components/ui/Icon";
import { preKParts, preKQuestion } from "@/lib/prek";
import { bookAnswer } from "@/lib/prek-pictures";
import { speak, speakInTurn } from "@/lib/speech";
import type { ReadingQuestion } from "@/lib/books/types";

/** A story question for a child who can't read: spoken, with a picture for each answer. */
export function PreKBookCheck({ id, question, result, choice, busy, onAnswer, onLookBack, onNext }: {
  id: string;
  question: ReadingQuestion;
  result: { correct: boolean; answer: number; explanation: string } | null;
  choice: number | null;
  busy: boolean;
  onAnswer: (choice: number) => void;
  onLookBack: () => void;
  onNext: () => void;
}) {
  const q = useMemo(() => preKQuestion({ prompt: question.prompt, choices: question.choices.map(bookAnswer), payload: null }), [question]);
  const [heard, setHeard] = useState(-1);
  const answered = !!result;
  const explanation = result?.explanation ?? "";
  const correct = result?.correct ?? false;
  useEffect(() => {
    if (!answered) { speakInTurn(id, preKParts(q), (part) => setHeard(part - 1), undefined, true); return; }
    const timer = setTimeout(() => speak(`${id}:why`, `${correct ? "Yes!" : "Good try! Look."} ${explanation}`), 550);
    return () => clearTimeout(timer);
  }, [id, q, answered, correct, explanation]);

  return <section className="prek-card prek-book-check">
    <div className="prek-ask">
      <SpeakButton id={answered ? `${id}:why` : id} text={answered ? explanation : [q.spoken, ...q.choices.map((c) => c.name)].join(". ")} label="Hear it again" className="prek-guide" />
      <h1 tabIndex={-1}>{answered ? explanation : question.prompt}</h1>
    </div>
    <PreKTiles choices={q.choices} answer={result ? result.answer : null} selected={choice} heard={answered ? -1 : heard} disabled={busy} onPick={onAnswer} onNext={onNext} />
    <div className="prek-book-actions">
      {answered
        ? <button type="button" className="btn-pop prek-next" onClick={onNext} aria-label="Next"><Icon name="right" size={44} /></button>
        : <button type="button" className="prek-back-to-page" onClick={onLookBack}><Icon name="eye" size={34} /><span>Look again</span></button>}
    </div>
  </section>;
}
