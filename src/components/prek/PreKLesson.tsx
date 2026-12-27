"use client";

import { LessonNarration } from "@/components/LessonNarration";
import { ChoicePicture, PreKTiles } from "@/components/prek/PreKTiles";
import { SunBuddy } from "@/components/ui/SunBuddy";
import type { Lesson } from "@/lib/lessons";
import type { NarrationSlot } from "@/lib/lesson-narration";
import { preKQuestion, type PreKChoice } from "@/lib/prek";
import { PREK_LESSON_ART } from "@/lib/prek-pictures";

const drawn = (words: string[]): PreKChoice[] => preKQuestion({ prompt: "", choices: words, payload: null }).choices;

function Pictures({ words }: { words: string[] }) {
  return <div className="prek-lesson-row" data-count={words.length}>{drawn(words).map((c, i) => <span key={i}><ChoicePicture choice={c} /></span>)}</div>;
}

function Say({ lesson, slot, text }: { lesson: Lesson; slot: NarrationSlot; text: string }) {
  return <div className="prek-ask"><LessonNarration lesson={lesson} slot={slot} className="prek-guide" /><h3>{text}</h3></div>;
}

/** One idea at a time: a row of pictures, and the recorded voice saying what they show. */
export function PreKLessonStep({ lesson, step }: { lesson: Lesson; step: number }) {
  return <div className="prek-lesson">
    <Pictures words={PREK_LESSON_ART[lesson.id]?.steps[step] ?? [lesson.model[step]]} />
    <Say lesson={lesson} slot={`step-${step}` as NarrationSlot} text={lesson.steps[step]} />
  </div>;
}

export function PreKLessonAsk({ lesson, stage, checked, choice, answer, explanation, busy, onPick, onNext }: {
  lesson: Lesson; stage: "guided" | "transfer"; checked: boolean; choice: number | null; answer: number; explanation: string; busy: boolean;
  onPick: (choice: number) => void; onNext: () => void;
}) {
  const question = stage === "guided" ? lesson.check : lesson.transfer;
  const art = PREK_LESSON_ART[lesson.id]?.[stage] ?? { show: [], choices: question.choices };
  // The dots are drawn below, so the words don't repeat them.
  return <div className="prek-lesson">
    <Say lesson={lesson} slot={checked ? `${stage}-feedback` : stage} text={checked ? explanation : question.prompt.replace(/:?\s*[●\s]+$/, ".")} />
    {art.show.length > 0 && <div className="prek-show" data-count={art.show.length}>{art.show.map((p, i) => <span key={i} className="prek-emoji">{p}</span>)}</div>}
    <PreKTiles choices={drawn(art.choices)} answer={checked ? answer : null} selected={choice} disabled={busy} onPick={onPick} onNext={onNext} />
  </div>;
}

export function PreKLessonEnd({ lesson, done }: { lesson: Lesson; done: boolean }) {
  return <div className="prek-lesson">
    <SunBuddy mood="joy" ticklish className="prek-lesson-sun" />
    <Say lesson={lesson} slot="reflect" text={lesson.reflect} />
    {done && <p role="status" className="prek-lesson-done">You did it!</p>}
  </div>;
}
