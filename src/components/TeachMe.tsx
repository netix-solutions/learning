"use client";

import { useEffect, useRef, useState } from "react";
import { FitBox } from "@/components/app/FitBox";
import { SkillVisual } from "@/components/SkillVisual";
import { ScienceDiagram } from "@/components/ScienceDiagram";
import { Icon } from "@/components/ui/Icon";
import { SunBuddy } from "@/components/ui/SunBuddy";
import { AnimatedMath, canAnimate } from "@/components/AnimatedMath";
import { SpeakButton } from "@/components/SpeakButton";
import { parseArithmetic } from "@/lib/math-parse";
import type { PracticeQuestion } from "@/lib/types";

/**
 * A one-tap AI tutor panel. Streams a short, grounded, kid-safe lesson for the
 * given question from /api/teach (the child never types — no chat surface), and
 * shows an animated visual aid alongside it.
 */
export function TeachMe({
  question,
  selectedIndex,
  onClose,
  onTryOne,
}: {
  question: PracticeQuestion;
  selectedIndex: number | null;
  onClose: () => void;
  /** Jump straight into a fresh question of the same skill — the lesson only
   *  sticks when the kid immediately applies it. */
  onTryOne?: () => void;
}) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"loading" | "streaming" | "done" | "error">("loading");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return; // guard against double-invoke in dev StrictMode
    started.current = true;
    const ctrl = new AbortController();
    (async () => {
      try {
        const res = await fetch("/api/teach", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ questionId: question.id, selectedIndex }),
          signal: ctrl.signal,
        });
        if (!res.ok || !res.body) {
          setText((await res.text().catch(() => "")) || "Hmm, I couldn't load a lesson — try again!");
          setStatus("error");
          return;
        }
        setStatus("streaming");
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          setText((t) => t + decoder.decode(value, { stream: true }));
        }
        setStatus("done");
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          setStatus("error");
          setText("Something went wrong — try again!");
        }
      }
    })();
    return () => ctrl.abort();
  }, [question.id, selectedIndex]);

  const subject = ["reading", "science"].includes(question.subject_id) ? question.subject_id : "math";
  const busy = status === "loading" || status === "streaming";

  return (
    <div
      className="teach-sheet"
      onClick={onClose}
    >
      <div
        className="teach-card"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center gap-2 px-5 pt-4">
          <SunBuddy sizes="80px" className="h-16 w-16 shrink-0" />
          <div className="flex-1">
            <p className="headline text-2xl">Your tutor</p>
            <p className="text-sm text-slate-600">Let&apos;s understand it together</p>
          </div>
          {text && <SpeakButton id={`teach-${question.id}`} text={text} label="Read the lesson" />}
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-slate-100"
          >
            <Icon name="close" />
          </button>
        </header>

        <FitBox hug min={0.5} className="teach-body" innerClassName="teach-body-inner">
          <div className="rounded-2xl bg-slate-50 p-4">
            {(() => {
              // Arithmetic gets the animated walkthrough (carrying, borrowing,
              // counting) — the visual analog of what the tutor text explains.
              const parsed = subject === "math" ? parseArithmetic(question.prompt) : null;
              if (parsed && canAnimate(parsed)) return <AnimatedMath parsed={parsed} />;
              if (subject === "science") return <ScienceDiagram skill={question.skill} />;
              return (
                <SkillVisual prompt={question.prompt} skill={question.skill} subject={subject} />
              );
            })()}
          </div>
          <div>
          <div className="whitespace-pre-wrap text-lg leading-relaxed text-slate-700">
            {text}
            {busy && (
              <span className="ml-0.5 inline-block h-5 w-2 animate-pulse rounded-sm bg-sky-500 align-middle" />
            )}
          </div>
          {status === "loading" && !text && (
            <p className="mt-2 text-slate-400">Thinking of the best way to explain…</p>
          )}
          </div>
        </FitBox>

        {/* Bottom sheet on phones: keep the buttons above the iOS home indicator. */}
        <footer className="teach-actions">
          {status === "done" && onTryOne ? (
            <>
              <button
                onClick={onTryOne}
                className="btn-pop animate-pop w-full bg-sky-700 px-6 py-3 text-lg text-white"
              >
                Now you try one!
              </button>
              <button
                onClick={onClose}
                className="btn-pop w-full bg-slate-100 px-6 py-2.5 text-base"
              >
                Got it
              </button>
            </>
          ) : (
            <button
              onClick={onClose}
              className="btn-pop w-full px-6 py-3 text-lg text-white"
              style={{ background: "var(--brand-blue)" }}
            >
              {status === "done" || status === "error" ? "Got it!" : "Keep reading…"}
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
