"use client";

import { useEffect, useRef, useState } from "react";
import { FitBox } from "@/components/app/FitBox";
import { CoachPictureView } from "@/components/coach/CoachPictures";
import { SpeakButton } from "@/components/SpeakButton";
import { Icon } from "@/components/ui/Icon";
import { SunBuddy } from "@/components/ui/SunBuddy";
import type { CoachLesson, CoachStep } from "@/lib/coach";

/** Everything the child sees, one idea at a time. What went wrong comes first, when we know it. */
export const coachScreens = (lesson: CoachLesson): CoachStep[] => (lesson.slip ? [{ say: lesson.slip }, ...lesson.steps] : lesson.steps);

/**
 * Walks through one missed question a step at a time. It takes the place of the
 * question, and its last button hands the question back.
 */
export function CoachPanel({ id, question, lesson, lastLabel, onSay, onDone }: {
  id: string;
  question: string;
  lesson: CoachLesson;
  lastLabel: string;
  /** Reads a step aloud. Called inside the tap, so phones allow the sound. */
  onSay: (key: string, text: string) => void;
  onDone: () => void;
}) {
  const screens = coachScreens(lesson);
  const [at, setAt] = useState(0);
  const step = screens[at];
  const last = at === screens.length - 1;
  const words = useRef<HTMLParagraphElement>(null);
  useEffect(() => { words.current?.focus({ preventScroll: true }); }, [at]);

  function go(to: number) {
    setAt(to);
    onSay(`coach-${id}-${to}`, screens[to].say);
  }

  return (
    <>
      <FitBox className="practice-stage coach-stage" innerClassName="practice-stage-inner" min={0.45} max={1.25}>
        <div className="quiz-card coach-card">
          <p className="coach-question">{question}</p>
          <div className="coach-say">
            <SunBuddy mood={last ? "happy" : "think"} moods={["happy", "think"]} sizes="120px" className="coach-sun" />
            <div key={at} className="coach-bubble">
              <p ref={words} tabIndex={-1}><span className="sr-only">Step {at + 1} of {screens.length}. </span>{step.say}</p>
              <SpeakButton id={`coach-${id}-${at}`} label="Read this step" text={step.say} />
            </div>
          </div>
          {step.show && <div key={`picture-${at}`} className="coach-picture"><CoachPictureView v={step.show} /></div>}
        </div>
      </FitBox>
      <div className="quiz-dock is-coach">
        <div className="quiz-dock-inner coach-bar">
          <button type="button" onClick={() => go(at - 1)} disabled={at === 0} className="btn-pop coach-back" aria-label="Back one step"><Icon name="left" size={24} /></button>
          <div className="coach-steps" aria-hidden="true">{screens.map((_, i) => <i key={i} data-on={i <= at || undefined} />)}</div>
          <button type="button" onClick={() => (last ? onDone() : go(at + 1))} className="btn-pop quiz-next">{last ? lastLabel : "Next"} <Icon name="right" size={24} /></button>
        </div>
      </div>
    </>
  );
}
