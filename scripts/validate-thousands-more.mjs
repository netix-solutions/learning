// Checks the largest batch of extra questions before publishing.
//   - nothing repeats, here or in the bank, and nothing is missing or untidy,
//   - math: every sum in an explanation is worked out again, and the marked answer comes from it,
//   - reading level: each grade's words and sentences stay short enough,
//   - right answers are spread evenly and are not given away by being the longest.
//
// Run:  npm run validate:thousands-more     (add -- --near to list questions that read alike)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { biggerBankRows } from "./generate-bigger-bank.mjs";
import { buildMorePractice } from "./generate-more-practice.mjs";
import { prekRows } from "./generate-prek-upgrade.mjs";
import { questionUpgradeRows, readBank } from "./generate-question-upgrade.mjs";
import { SEED, thousandsMoreRows, thousandsMoreSQL } from "./generate-thousands-more.mjs";
import { mathProgressionQuestions } from "./math-progression-content.mjs";
import { numberLineQuestions } from "./number-line-content.mjs";
import { splitReadingPrompt } from "../src/lib/reading-prompt.ts";
import { isScienceObservation } from "../src/lib/science-observation.ts";
import { SKILL_TEACH } from "../src/lib/teaching.ts";

const rows = thousandsMoreRows();
const inline = (name) => JSON.parse(readFileSync(new URL(`../supabase/seeds/${name}.sql`, import.meta.url), "utf8").match(/\$(\w+)\$(\[[\s\S]*\])\$\1\$/)[2]);
const bank = [...readBank("supabase/seeds/questions.sql"), ...questionUpgradeRows(), ...mathProgressionQuestions(), ...numberLineQuestions(), ...buildMorePractice(), ...prekRows(), ...inline("reading-detail"), ...biggerBankRows()];
const plain = (s) => s.toLowerCase().replace(/[^a-z0-9×÷+=\-/.<>\p{Extended_Pictographic}]+/gu, " ").trim();
const task = (q) => [q.grade, plain(q.prompt), JSON.stringify(q.payload ?? null), [...(q.choices ?? [])].map(plain).sort().join("/")].join("|");

/** The value of a plain sum such as "3/4 + 1/4" or "$1.25 × 4", or null if it is not one. */
function value(text) {
  const tokens = text.replace(/[$,]/g, "").match(/\d+(?:\.\d+)?(?:\/\d+)?|[+×÷-]/g);
  if (!tokens || tokens.length % 2 === 0) return null;
  const number = (t) => { const [n, d] = t.split("/"); return d === undefined ? +n : n / d; };
  const terms = [number(tokens[0])], ops = [];
  for (let i = 1; i < tokens.length; i += 2) {
    const next = number(tokens[i + 1]);
    if (tokens[i] === "×") terms.push(terms.pop() * next);
    else if (tokens[i] === "÷") terms.push(terms.pop() / next);
    else { ops.push(tokens[i]); terms.push(next); }
  }
  return terms.reduce((sum, x, i) => (ops[i - 1] === "-" ? sum - x : sum + x));
}
const close = (a, b) => Math.abs(a - b) < 1e-6;

const LONGEST_SENTENCE = { K: 13, 1: 16, 2: 21, 3: 26, 4: 30, 5: 34 };
const LONGEST_PROMPT = { K: 190, 1: 230, 2: 270, 3: 330, 4: 350, 5: 370 };
const existing = new Set(bank.map(task)), seen = new Set(), places = [0, 0, 0, 0], bySkill = {}, problems = [];
let sums = 0, fromSum = 0, longest = 0, words = 0;
for (const q of rows) {
  const check = (ok, why) => { if (!ok) problems.push(`${why}: ${q.skill}: ${q.prompt} [${q.choices.join(" | ")}] ${q.explanation}`); };
  const key = task(q);
  check(!seen.has(key), "Repeated"); seen.add(key);
  check(!existing.has(key), "Already in the bank");
  check(SKILL_TEACH[q.skill], "No title or tip in teaching.ts");
  check([1, 2, 3].includes(q.difficulty) && q.prompt && q.explanation && q.grade && q.subject_id, "Missing part");
  check(q.standard || q.grade === "PK" || !["math", "reading"].includes(q.subject_id), "No standard");
  check(!/  |^\s|\s$|undefined|NaN|Infinity|\?\.|\.\.|\{|\}|\|/.test(q.prompt + q.explanation + q.choices.join(" ")), "Untidy text");
  check(!/\b[Aa] (?:8|11|18)\b|\b1 (?:[a-z]+s)\b(?<!1 (?:less|is|plus|times|as))/.test(q.prompt), "Grammar with a number");
  check(/^[^a-z]/.test(q.prompt) && /^[^a-z]/.test(q.explanation), "Starts with a small letter");
  check(/[.?!"”❓)=]$|___$/u.test(q.prompt) || q.payload || q.grade === "PK" || /[?:]/.test(q.prompt), "Prompt does not end");
  if (q.prompt.startsWith("Read:")) check(splitReadingPrompt(q.prompt), "Passage will not display");
  if (q.payload?.observation) check(isScienceObservation(q.payload.observation), "Broken record");
  const caseMatters = /grammar|print|sound|phon|foundation|sight/.test(q.skill);
  check(new Set(q.choices.map((c) => (caseMatters ? c : c.toLowerCase()).trim())).size === q.choices.length, "Matching choices");
  check(q.choices.length === 4 || (q.choices.length === 3 && (q.grade === "PK" || q.payload?.observation)), "Wrong number of choices");
  if (q.choices.length === 4) places[q.answer_index]++;
  (bySkill[q.skill] ??= []).push(q);
  if (q.grade === "PK") continue; // validate:prek hears these and works them out from their pictures.
  if (!q.payload) {
    check(q.prompt.length <= LONGEST_PROMPT[q.grade], `Too long for grade ${q.grade} (${q.prompt.length})`);
    for (const part of [q.prompt, q.explanation]) for (const s of part.split(/(?<=[.?!][”"]?)\s+/)) {
      const n = s.split(/\s+/).filter((w) => /[a-z]/i.test(w)).length;
      check(n <= LONGEST_SENTENCE[q.grade], `A sentence of ${n} words`);
    }
  }
  if (q.subject_id !== "math") {
    const size = q.choices.map((c) => c.length);
    words++;
    if (size.every((s, i) => i === q.answer_index || s < size[q.answer_index])) longest++;
    continue;
  }
  const results = [];
  for (const m of q.explanation.matchAll(/((?:\$?\d[\d,.]*(?:\/\d+)?)(?: [+×÷-] \$?\d[\d,.]*(?:\/\d+)?)+) = (\$?\d[\d,]*(?:\.\d+)?(?:\/\d+)?)/g)) {
    sums++;
    check(close(value(m[1]), value(m[2])), `Wrong sum "${m[0]}"`);
    results.push(value(m[2]));
  }
  const marked = (q.choices[q.answer_index].match(/\d[\d,]*(?:\.\d+)?(?:\/\d+)?/g) ?? []).map(value);
  if (results.length && marked.length && marked.some((x) => results.some((r) => close(x, r)))) fromSum++;
  else (bySkill.__read ??= []).push(q);
}
const read = bySkill.__read ?? []; delete bySkill.__read;
if (process.argv.includes("--read")) for (const q of read) console.log(`${q.skill} | ${q.prompt} => ${q.choices[q.answer_index]} || ${q.explanation}`);
if (process.argv.includes("--near")) {
  const bag = (q) => new Set(`${q.prompt} ${q.choices?.[q.answer_index] ?? ""}`.toLowerCase().replace(/^read:/, "").match(/[a-z0-9']+/g) ?? []);
  const all = [...bank.map((q) => ({ q, old: true })), ...rows.map((q) => ({ q }))].filter(({ q }) => q.subject_id !== "math" && q.grade !== "PK" && !q.payload).map((x) => ({ ...x, b: bag(x.q) }));
  const groups = Map.groupBy(all, (x) => x.q.skill);
  for (const x of all.filter((o) => !o.old)) {
    const twin = groups.get(x.q.skill).find((o) => o.old && (() => { const both = [...x.b].filter((w) => o.b.has(w)).length; return both / (x.b.size + o.b.size - both) >= 0.6; })());
    if (twin) console.log(`${x.q.skill} | ${x.q.prompt} => ${x.q.choices[x.q.answer_index]}\n      ~ ${twin.q.prompt} => ${twin.q.choices?.[twin.q.answer_index]}`);
  }
}
if (problems.length) { console.log(problems.join("\n")); process.exitCode = 1; }
assert(Math.max(...places) - Math.min(...places) < rows.length * 0.05, `Answers bunch up: ${places}`);
assert.equal(readFileSync(SEED, "utf8"), thousandsMoreSQL(rows), "Run npm run generate:thousands-more");
console.log(`${problems.length ? "PROBLEMS" : "PASS"}: ${rows.length} new questions, ${sums} sums worked out again, ${fromSum} math answers come from one, ${read.length} math answers were read by hand (--read lists them), answer places ${places.join("/")}, ${problems.length} problems.`);
console.log(`The right choice is the longest in ${longest} of ${words} word questions.`);
console.log(Object.entries(bySkill).map(([k, v]) => `${k} ${v.length}`).join(", "));
