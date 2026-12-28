"use client";

import { useState } from "react";
import { SubjectArt } from "@/components/ui/Art";
import { playCorrect, playWrong, unlockAudio } from "@/lib/sound";

type Sample = { subject: "math" | "reading" | "science"; prompt: string; choices: string[]; answer: number; why: string };
type Grade = { short: string; name: string; math: string; reading: string; science: string; sample: Sample };

/** What each grade practices, with a question of that grade from the question bank. */
const GRADES: Grade[] = [
  { short: "Pre-K", name: "Pre-K", math: "Counting, shapes, patterns and sorting", reading: "Letters, first sounds, rhymes and listening to stories", science: "Animals, weather and how our bodies work",
    sample: { subject: "reading", prompt: "What rhymes with rock?", choices: ["whale", "tree", "sock"], answer: 2, why: "Listen. Rock, sock. They sound the same at the end." } },
  { short: "K", name: "kindergarten", math: "Numbers to 20, adding, taking away and shapes", reading: "Letter sounds, first words and short stories", science: "The senses, day and night, and what animals need",
    sample: { subject: "math", prompt: "Which solid shape is like a ball?", choices: ["cube", "sphere", "cone"], answer: 1, why: "A sphere is round all over, like a ball." } },
  { short: "1", name: "grade 1", math: "Adding and subtracting, tens and ones, time and money", reading: "Phonics, word meanings and reading for detail", science: "Plants, seasons, materials and shadows",
    sample: { subject: "science", prompt: "A doll’s chair must hold up a rock. What should you make it from?", choices: ["paper", "wood", "yarn"], answer: 1, why: "Wood is stiff and strong enough to hold the rock." } },
  { short: "2", name: "grade 2", math: "Two-digit adding, skip counting, money and first fractions", reading: "Main ideas, word parts and point of view", science: "Habitats, life cycles, magnets and weather",
    sample: { subject: "math", prompt: "A pie is cut into 3 equal parts. You take 1 part. How much did you take?", choices: ["one half", "one third", "one fourth"], answer: 1, why: "3 equal parts are thirds. One part is one third." } },
  { short: "3", name: "grade 3", math: "Times tables, dividing, fractions, area and word problems", reading: "Details, main ideas and figures of speech", science: "Forces, energy, rocks and the water cycle",
    sample: { subject: "math", prompt: "18 girls and 14 boys make teams of 4. How many teams are there?", choices: ["8", "9", "32"], answer: 0, why: "18 + 14 = 32. Then 32 ÷ 4 = 8." } },
  { short: "4", name: "grade 4", math: "Bigger multiplying and dividing, fractions, decimals and angles", reading: "Themes, author’s purpose and word roots", science: "Circuits, the moon, climate and how animals adapt",
    sample: { subject: "reading", prompt: "The root “vis” means see. Which word means “able to be seen”?", choices: ["visitor", "visible", "vision"], answer: 1, why: "Vis means see, and -ible means able to be." } },
  { short: "5", name: "grade 5", math: "Decimals, multiplying fractions, volume and coordinates", reading: "Reading between the lines and comparing points of view", science: "Food webs, the body, matter and the solar system",
    sample: { subject: "science", prompt: "You stir 10 grams of salt into 100 grams of water. What is the total mass?", choices: ["100 grams", "110 grams", "90 grams"], answer: 1, why: "The salt is still there, so 100 + 10 = 110 grams." } },
];
const SUBJECTS = [["math", "Math"], ["reading", "Reading"], ["science", "Science"]] as const;

/** Parents pick a grade and see what it covers, with one real question to try. */
export function GradePicker() {
  const [at, setAt] = useState(3);
  const [picked, setPicked] = useState<number | null>(null);
  const grade = GRADES[at];
  const { sample } = grade;
  const right = picked === sample.answer;

  function choose(choice: number) {
    if (right) return;
    unlockAudio();
    setPicked(choice);
    if (choice === sample.answer) playCorrect(0); else playWrong();
  }

  return <div className="look-picker" data-silent-click>
    <div className="look-tabs" role="group" aria-label="Choose a grade">{GRADES.map(({ short, name }, i) => <button key={short} type="button" aria-label={name} aria-pressed={i === at} onClick={() => { setAt(i); setPicked(null); }}>{short}</button>)}</div>
    <div className="look-panel">
      <ul className="look-subjects" aria-live="polite">
        {SUBJECTS.map(([id, name]) => <li key={id}><SubjectArt subject={id} sizes="96px" /><div><h3>{name}</h3><p>{grade[id]}</p></div></li>)}
        {at > 0 && <li className="look-more">Plus geography, history, civics and economics.</li>}
      </ul>
      <div className="look-try" data-subject={sample.subject}>
        <div>
          <p>Try one from {grade.name}</p>
          <h3>{sample.prompt}</h3>
          <div className="look-answers" role="group" aria-label="Choose your answer">{sample.choices.map((choice, i) => <button key={choice} type="button" aria-pressed={picked === i} aria-disabled={right} className={picked === i ? (right ? "is-correct" : "try-again") : ""} onClick={() => choose(i)}>{choice}</button>)}</div>
          <p role="status" className="look-why">{picked === null ? "" : right ? sample.why : "Not quite yet. Try another one."}</p>
        </div>
      </div>
    </div>
  </div>;
}
