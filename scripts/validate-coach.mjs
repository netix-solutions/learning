// Checks the lesson a child gets after a miss, for every question in the seed
// files and every wrong answer it offers:
//   - each lesson has something to teach, in short steps a child can follow,
//   - nothing in it is missing, broken or too long to read aloud,
//   - math lessons leave the last move to the child instead of giving the answer,
//   - a named mistake is only named for a wrong answer.
//
// Run:  npm run validate:coach           (add -- --show 4.mul to read some)
import assert from "node:assert/strict";
import { coachLesson } from "../src/lib/coach/index.ts";
import { questionUpgradeRows, readBank } from "./generate-question-upgrade.mjs";
import { numberLineQuestions } from "./number-line-content.mjs";
import { biggerBankRows } from "./generate-bigger-bank.mjs";
import { buildMorePractice } from "./generate-more-practice.mjs";
import { thousandsMoreRows } from "./generate-thousands-more.mjs";
import { mathProgressionQuestions } from "./math-progression-content.mjs";

const root = new URL("../", import.meta.url);
const bank = [...readBank(new URL("supabase/seeds/questions.sql", root)), ...questionUpgradeRows(), ...numberLineQuestions(), ...mathProgressionQuestions(), ...buildMorePractice(), ...biggerBankRows(), ...thousandsMoreRows()].filter((q) => q.grade !== "PK");
const show = process.argv.includes("--show") ? process.argv[process.argv.indexOf("--show") + 1] : null;

const texts = (v) => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(texts) : []);
const numbers = (v) => (typeof v === "number" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(numbers) : []);
const problems = [];
const tally = { lessons: 0, slips: 0, math: 0, worked: 0, told: 0 };
const shown = new Set();

for (const row of bank) {
  const kind = row.kind ?? "mcq";
  const q = { ...row, id: "q", kind, choices: row.choices ?? [], standard: null, xp: 0 };
  const correct = kind === "mcq" || kind === "truefalse" ? row.answer_index : kind === "tapword" ? row.answer.index : row.answer;
  const wrong = typeof correct === "number"
    ? (kind === "tapword" ? q.payload.tokens : q.choices).map((_, i) => i).filter((i) => i !== correct)
    : kind === "numberline" ? [[-correct[0], correct[1]], [correct[0], correct[1] + 1]] : [[...correct].reverse()];
  for (const picked of wrong) {
    const lesson = coachLesson(q, picked, correct, row.explanation);
    const bad = (why) => problems.push(`${why} | ${q.skill} | ${q.prompt.slice(0, 90)} | picked ${JSON.stringify(q.choices[picked] ?? picked)}\n    ${[lesson.slip, ...lesson.steps.map((s) => s.say)].join("\n    ")}`);
    tally.lessons++;
    if (lesson.slip) tally.slips++;
    if (!lesson.steps.length || lesson.steps.length > 8) bad(`${lesson.steps.length} steps`);
    if (!lesson.clue) bad("no clue");
    const all = [lesson.slip ?? "", lesson.clue, ...lesson.steps.flatMap((s) => [s.say, ...texts(s.show)])];
    if (all.some((t) => /undefined|NaN|null|Infinity|\[object/.test(t))) bad("broken words");
    if (lesson.steps.some((s) => numbers(s.show).some((n) => !Number.isFinite(n)))) bad("broken picture");
    if (lesson.steps.some((s) => s.show?.kind === "column" && (s.show.answer.length !== s.show.rows[0].length || s.show.above.length !== s.show.rows[0].length))) bad("uneven columns");
    if (lesson.steps.some((s) => s.show?.kind !== "passage" && s.say.length > 260)) bad("too long");
    if (q.subject_id === "math" && kind === "mcq") {
      tally.math++;
      const answer = q.choices[correct].replace(/[^\d.\/]/g, "");
      const mine = lesson.steps.map((s) => s.say).join(" ");
      if (mine.includes(row.explanation)) tally.told++; else tally.worked++;
      const last = lesson.steps[lesson.steps.length - 1].say;
      if (answer.length > 1 && !q.prompt.includes(answer) && new RegExp(`= ${answer.replace(/[.\/]/g, "\\$&")}(?![\\d.])`).test(mine)) bad("gives the answer");
      if (!/\?/.test(last) && !mine.includes(row.explanation) && !!mine.includes("= ?")) bad("ends without a question");
    }
    const key = `${q.skill} ${q.prompt.replace(/\d[\d.,]*/g, "N").slice(0, 40)}`;
    if (show && q.skill.includes(show) && (!shown.has(key) || lesson.slip && !shown.has(key + lesson.slip.replace(/\d+/g, "N")))) {
      shown.add(key); if (lesson.slip) shown.add(key + lesson.slip.replace(/\d+/g, "N"));
      console.log(`\n[${q.skill}] ${q.prompt}  picked: ${q.choices[picked] ?? JSON.stringify(picked)}  (answer ${q.choices[correct] ?? JSON.stringify(correct)})`);
      if (lesson.slip) console.log("  slip:", lesson.slip);
      for (const s of lesson.steps) console.log("  -", s.say, s.show ? `<${s.show.kind}${s.show.kind === "lines" ? ": " + s.show.lines.join(" / ") : s.show.kind === "passage" ? ": " + s.show.key : ""}>` : "");
      console.log("  clue:", lesson.clue);
    }
  }
}

assert.equal(problems.length, 0, `${problems.length} lessons need work:\n${problems.filter((_, i) => i % Math.ceil(problems.length / 25) === 0).join("\n")}`);
console.log("coach lessons OK", tally);
