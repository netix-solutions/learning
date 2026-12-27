import { mathVisual } from "../question-visuals/math.ts";
import { topicVisual } from "../question-visuals/topics.ts";
import { splitReadingPrompt } from "../reading-prompt.ts";
import { teachFor } from "../teaching.ts";
import type { PracticeQuestion, SubmittedAnswer } from "../types";
import { mathPlan } from "./math.ts";
import type { CoachLesson, CoachPicture, CoachStep } from "./types";
import { clueInPassage, related, wordPlan } from "./words.ts";

export type { CoachLesson, CoachPicture, CoachStep, ColumnWork, CountOff, DotGroups, Lines, Passage, SplitArea } from "./types";

/** Explanations sometimes end with a stray emoji. The lesson is read aloud, so drop it. */
const clean = (text: string) => text.replace(/\p{Extended_Pictographic}\uFE0F?/gu, "").replace(/\s+/g, " ").trim();

/** How many of the child's placements were right, for the kinds with several parts. */
function partsRight(answer: SubmittedAnswer, correct: SubmittedAnswer | null) {
  if (!Array.isArray(answer) || !Array.isArray(correct)) return null;
  return { right: answer.filter((a, i) => a === correct[i]).length, of: correct.length };
}

/** The explanation with its last mention of the answer blanked out. */
function holdBack(why: string, answer: string) {
  const said = [answer, answer.match(/\d[\d.,/:]*\d|\d/)?.[0]].filter((v): v is string => !!v);
  for (const value of said) {
    const at = [...why.matchAll(new RegExp(`(?<![\\w./:])${value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w/:]|[.,]\\d)`, "gi"))].pop()?.index;
    if (at !== undefined) return `${why.slice(0, at)}___${why.slice(at + value.length)}`;
  }
  return why;
}

/** What to say about an answer with several parts, without saying which part is wrong. */
export function partsMessage(kind: string | null | undefined, answer: SubmittedAnswer, correct: SubmittedAnswer | null): string | null {
  if (kind !== "order" && kind !== "match" && kind !== "categorize") return null;
  const parts = partsRight(answer, correct);
  if (!parts) return null;
  const what = kind === "order" ? "in the right spot" : kind === "match" ? "matched" : "in the right group";
  return parts.right ? `You have ${parts.right} of ${parts.of} ${what}.` : null;
}

/** Puts one misplaced part right, and leaves the rest for the child. Null when nothing is misplaced. */
function firstFix(q: PracticeQuestion, answer: SubmittedAnswer, correct: SubmittedAnswer | null): string | null {
  const { items = [], buckets = [], left = [], right = [] } = q.payload ?? {};
  if (!Array.isArray(answer) || !Array.isArray(correct)) return null;
  const at = correct.findIndex((c, i) => c !== answer[i]);
  if (at < 0) return null;
  if (q.kind === "order") return at === 0 ? `${items[correct[0]]} goes first.` : `The first ${at === 1 ? "one is" : `${at} are`} right. ${items[correct[at]]} goes next.`;
  if (q.kind === "match") return `${left[at]} goes with ${right[correct[at]]}.`;
  return q.kind === "categorize" ? `${items[at]} goes with ${buckets[correct[at]]}.` : null;
}

/** After another miss on a question with several parts: how many are right, and one more put in place. */
export function partsClue(q: PracticeQuestion, answer: SubmittedAnswer, correct: SubmittedAnswer | null): string | null {
  const fix = firstFix(q, answer, correct);
  return fix && [partsMessage(q.kind, answer, correct), fix].filter(Boolean).join(" ");
}

function partsLesson(q: PracticeQuestion, picked: SubmittedAnswer, correct: SubmittedAnswer | null): CoachStep[] | null {
  const fix = firstFix(q, picked, correct);
  if (!fix || !Array.isArray(correct)) return null;
  const { items = [], buckets = [], left = [], right = [], label } = q.payload ?? {};
  const at = correct.findIndex((c, i) => !Array.isArray(picked) || c !== picked[i]);
  if (q.kind === "order") {
    const spots = correct.map((c, i) => (i <= at ? `${i + 1}.  ${items[c]}` : `${i + 1}.  ?`));
    return [
      { say: label ? `Read the direction first: ${label.replace(/→|->/g, "to")}. Find the one that goes at the very start.` : "Look at all of them. Find the one that goes at the very start.", show: { kind: "lines", lines: items } },
      { say: `Let's do some together. ${fix} Now look at only the ones that are left. Which one comes after that?`, show: { kind: "lines", lines: spots } },
    ];
  }
  if (q.kind === "match") return [{ say: `Let's do one together. ${fix} Do you see why they belong together? Check each of your other pairs the same way.`, show: { kind: "lines", lines: [left[at], right[correct[at]]] } }];
  return [
    { say: `Let's do one together. ${fix}`, show: { kind: "lines", lines: [items[at], buckets[correct[at]]] } },
    { say: "Now take the others one at a time. What makes something belong in each group?", show: { kind: "lines", lines: buckets } },
  ];
}

/**
 * Builds the lesson for one miss. `correct` is the graded answer the server sent
 * back, `picked` is what the child chose.
 */
export function coachLesson(q: PracticeQuestion, picked: SubmittedAnswer, correct: SubmittedAnswer | null, explanation: string | null): CoachLesson {
  const kind = q.kind ?? "mcq";
  const why = clean(explanation ?? "");
  const tip = teachFor(q.skill);
  const words = (answer: SubmittedAnswer | null) => (typeof answer !== "number" ? null : kind === "tapword" ? q.payload?.tokens?.[answer] ?? null : q.choices[answer] ?? null);
  const chosen = words(picked);
  const answer = words(correct) ?? "";
  const picture: CoachPicture | null = kind === "mcq" ? mathVisual(q) ?? topicVisual(q) : null;
  const tipStep: CoachStep | null = tip ? { say: tip.tip, show: picture ?? undefined } : null;
  const whyStep: CoachStep | null = why ? { say: why, show: picture ?? undefined } : null;
  const general = tip?.tip ?? "Read the question one more time. What is it asking for?";
  const compact = (...steps: (CoachStep | null)[]) => steps.filter((s): s is CoachStep => s !== null);

  if (kind === "numberline" && q.payload?.numberLine && Array.isArray(correct)) {
    const { start, target } = q.payload.numberLine;
    const [way, far] = correct;
    const slip = !Array.isArray(picked) ? null : picked[0] !== way ? `That goes the wrong way. ${target} is ${target > start ? "bigger" : "smaller"} than ${start}.` : picked[1] > far ? "That goes the right way, but too far." : "That goes the right way, but it stops too soon.";
    const by = way < 0 ? "−" : "+";
    const tens = Math.floor(far / 10), ones = far % 10;
    const jumps = Array.from({ length: tens }, (_, i) => start + way * 10 * (i + 1));
    const reached = jumps[jumps.length - 1] ?? start;
    return { slip, clue: `Jump the tens first. ${tens ? `From ${start}, ${jumps.join(", ")}.` : `The jump is smaller than 10.`} Then do the ones.`, steps: compact(
      { say: `Start at ${start} and go to ${target}. That number is ${target > start ? "bigger, so we move right and use plus" : "smaller, so we move left and use minus"}.`, show: { kind: "lines", lines: [`${start} ${by} ? = ${target}`] } },
      tens ? { say: `Jump by tens: ${[start, ...jumps].join(", ")}. How many tens was that?`, show: { kind: "lines", lines: [[start, ...jumps].join(" → ")] } } : null,
      { say: ones ? `Now go from ${reached} to ${target}, one at a time. How many ones?` : "We landed right on the star, so there are no ones to add.", show: { kind: "lines", lines: [ones ? `${reached} → ${target}` : `${reached} ★`] } },
    ) };
  }

  if (kind !== "mcq") {
    const steps = compact(tip && related(tip.tip, answer, why) ? tipStep : null);
    const parts = partsLesson(q, picked, correct);
    if (parts) return { slip: partsMessage(kind, picked, correct), steps: [...steps, ...parts], clue: why || general };
    if (kind === "tapword" && q.payload?.tokens) {
      const word = answer.replace(/^\W+|\W+$/g, "");
      steps.push({ say: "Say the sentence out loud. Then ask about one word at a time: does this word do what the question asks?", show: { kind: "lines", lines: [q.payload.tokens.join(" ")] } });
      return { slip: null, steps, clue: holdBack(why, word) || general };
    }
    // Two choices leave nothing to work out on a second try, so show the reason itself.
    if (whyStep) steps.push(whyStep);
    return { slip: null, steps: steps.length ? steps : [{ say: general }], clue: why || general };
  }

  const passage = q.subject_id === "reading" ? splitReadingPrompt(q.prompt) : null;
  if (passage) {
    // A theme or main idea comes from the whole passage, so no one sentence is the clue.
    const whole = /mostly about|theme|central idea|main idea|lesson/i.test(passage.question);
    const found = whole ? null : clueInPassage(passage.passage, answer, why, passage.question);
    return { slip: null, clue: why || general, steps: found
      ? [{ say: `Here is a clue. Read the yellow part again, and think about the question: ${passage.question}`, show: found }]
      : compact(tipStep, { say: `Go back and read it again with this in mind: ${passage.question}`, show: { kind: "passage", before: passage.passage, key: "", after: "" } }) };
  }

  const ask = { prompt: q.prompt, choices: q.choices, correct: answer, picked: chosen, explanation: why, grade: q.grade, skill: q.skill ?? "" };
  if (q.subject_id === "math") {
    const made = mathPlan(ask, picture as Parameters<typeof mathPlan>[1]);
    if (made) return { slip: made.slip, steps: made.steps, clue: made.steps[made.steps.length - 1].say };
    // No worked steps for this wording. Show the reason, but leave the answer for the child to fill in.
    const held = holdBack(why, answer);
    const say = held === why ? why : `${held} What goes in the blank?`;
    return { slip: null, steps: compact(tipStep, whyStep && { ...whyStep, say }), clue: say || general };
  }
  const made = q.subject_id === "reading" ? wordPlan(ask) : null;
  if (made) return { ...made, clue: made.steps[made.steps.length - 1].say };

  // Facts can't be worked out, so tell them, then let the child bring them back.
  // The big idea comes first, but only when it is about this fact.
  const linked = !!q.payload?.observation || related(tip?.tip ?? "", answer, why);
  const steps = compact(tipStep && linked ? tipStep : null, whyStep);
  return { slip: null, steps: steps.length ? steps : [{ say: general, show: picture ?? undefined }], clue: why || general };
}
