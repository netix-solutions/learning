// Checks the bigger question bank before publishing. Math is solved again from the words
// of each prompt, without looking at how the content was built.
//
// Run:  npm run validate:bigger-bank     (add -- --near to list questions that read alike)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SEED, biggerBankRows, biggerBankSQL } from "./generate-bigger-bank.mjs";
import { buildMorePractice } from "./generate-more-practice.mjs";
import { prekRows } from "./generate-prek-upgrade.mjs";
import { questionUpgradeRows, readBank } from "./generate-question-upgrade.mjs";
import { mathProgressionQuestions } from "./math-progression-content.mjs";
import { numberLineQuestions } from "./number-line-content.mjs";
import { SOLVERS, amount } from "./question-upgrade/solvers.mjs";
import { isScienceObservation } from "../src/lib/science-observation.ts";

const near9 = (a, b) => Math.abs(a - b) < 1e-9;
const is = (v) => (c) => near9(amount(c), v);
const same = (v) => (c) => c === v;
const SIDES = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6 };
const PER = { "centimeters|meters": 100, "minutes|hours": 60, "grams|kilograms": 1000, "inches|feet": 12, "ounces|pounds": 16, "milliliters|liters": 1000 };
const MORE = [
  [/^Count the (?:stars|dots): (.+)$/, (m) => is(m[1].split(" ").length)],
  [/^A train visits stops \d+, \d+, and (\d+)\. Which/, (m) => is(+m[1] + 1)],
  [/^Which is greater: (\d+) or (\d+)\?$/, (m) => is(Math.max(m[1], m[2]))],
  [/^One train carries (\d+) people\. Another carries (\d+) people\. Which/, (m) => is(Math.max(m[1], m[2]))],
  [/^There (?:is|are) (\d+) train cars?\. Add (\d+) more/, (m) => is(+m[1] + +m[2])],
  [/^The bakery has (\d+) treats\. It sells (\d+)/, (m) => is(m[1] - m[2])],
  [/^Find the missing number: (\d+) \+ \? = (\d+)/, (m) => is(m[2] - m[1])],
  [/^You have (\d+) (?:bags|boxes) of 10 /, (m) => is(m[1] * 10)],
  [/^A ribbon is (\d+) blocks long\. A string is (\d+)/, (m) => same(+m[1] > +m[2] ? "the ribbon" : "the string")],
  [/^Mo's tower is (\d+) blocks\. Kay's tower is (\d+)/, (m) => same(+m[1] > +m[2] ? "Mo's" : "Kay's")],
  [/^A stick is (\d+) cubes long\. A leaf is (\d+) cubes? shorter/, (m) => is(m[1] - m[2])],
  [/^In (\d+), what is the value of the (tens|hundreds|thousands) digit/, (m) => { const p = { tens: 10, hundreds: 100, thousands: 1000 }[m[2]]; return is(Math.floor(m[1] / p) % 10 * p); }],
  [/^A counter shows (\d+)\. Add (\d+)/, (m) => is(+m[1] + +m[2])],
  [/^How many corners does a (\w+) have in all/, (m) => is(SIDES[m[1]])],
  [/^A \w+(?: square)? is cut into ([24]) equal parts\. What is one part/, (m) => same({ 2: "a half", 4: "a fourth" }[m[1]])],
  [/^There are (\d+) groups of (\d+) shells/, (m) => is(m[1] * m[2])],
  [/^Share (\d+) (?:cupcakes|blocks) (?:equally among|into) (\d+)/, (m) => is(m[1] / m[2])],
  [/^A rectangle has (\d+) rows of (\d+)/, (m) => is(m[1] * m[2])],
  [/^A rectangular garden is (\d+) meters long and (\d+) meters wide\. (What is its area|A 2-meter gate)/, (m) => is(m[3].endsWith("area") ? m[1] * m[2] : 2 * m[1] + 2 * m[2] - 2)],
  [/^A rectangle has sides (\d+) cm, (\d+) cm, (\d+) cm, and (\d+) cm/, (m) => is(+m[1] + +m[2] + +m[3] + +m[4])],
  [/(?:Round|has) (\d+)(?: books\. Round this number)? to the nearest (\d+)/, (m) => is(Math.floor((+m[1] + m[2] / 2) / m[2]) * m[2])],
  [/^(\d+) × (\d+) = \?$/, (m) => is(m[1] * m[2])],
  [/^(\d+) trains each carry (\d+)/, (m) => is(m[1] * m[2])],
  [/factor of (\d+)\?$|^A shelf has (\d+) treats/, (m) => (c) => (m[1] ?? m[2]) % c === 0],
  [/^(One|Two|Three) of (\d+) equal parts of a whole/, (m) => is({ One: 1, Two: 2, Three: 3 }[m[1]] / m[2])],
  [/^Complete the equivalent fraction: (\d+)\/(\d+) = \?\/(\d+)/, (m) => is(m[1] * m[3] / m[2])],
  [/^A garden uses (\d+)\/(\d+) of a plot/, (m) => is(m[1] / m[2])],
  [/^Write (0\.\d+) as a fraction/, (m) => is(+m[1])],
  [/^A design has 100 equal tiles\. (\d+)/, (m) => is(m[1] / 100)],
  [/^An angle of (\d+) degrees and another angle make a (right|straight)/, (m) => is((m[2] === "right" ? 90 : 180) - m[1])],
  [/^(\d+\.\d+) \+ (\d+\.\d+) = \?/, (m) => is(+m[1] + +m[2])],
  [/^A train travels ([\d.]+) kilometers, then ([\d.]+)/, (m) => is(+m[1] + +m[2])],
  [/^Multiply first\. What is (\d+) \+ (\d+) × (\d+)/, (m) => is(+m[1] + m[2] * m[3])],
  [/^What is \((\d+) \+ (\d+)\) × (\d+)/, (m) => is((+m[1] + +m[2]) * m[3])],
  [/^A box has (\d+) layers\. Each layer has (\d+) rows of (\d+)/, (m) => is(m[1] * m[2] * m[3])],
  [/^A box has volume (\d+) cubic centimeters, length (\d+) cm, and width (\d+)/, (m) => is(m[1] / m[2] / m[3])],
  [/^How many (\w+) are in ([\d.]+) (\w+)\?/, (m) => is(PER[`${m[1]}|${m[3]}`] ? m[2] * PER[`${m[1]}|${m[3]}`] : m[2] / PER[`${m[3]}|${m[1]}`])],
];
// Answered from meaning or pictures rather than arithmetic. Read by a person.
const READ_BY_HAND = new Set(["K.shape", "K.measure", "1.shape", "4.angle"]);

const rows = biggerBankRows();
const inline = (name) => JSON.parse(readFileSync(`supabase/seeds/${name}.sql`, "utf8").match(/\$(\w+)\$(\[[\s\S]*\])\$\1\$/)[2]);
const bank = [...readBank("supabase/seeds/questions.sql"), ...questionUpgradeRows(), ...mathProgressionQuestions(), ...numberLineQuestions(), ...buildMorePractice(), ...prekRows(), ...inline("reading-detail")];
const task = (q) => [q.subject_id, q.grade, q.prompt, JSON.stringify(q.payload ?? null), [...(q.choices ?? [])].sort().join("/")].join("|");
const existing = new Set(bank.map(task));
const knownSkills = new Set(bank.map((q) => q.skill));
const taught = readFileSync("src/lib/teaching.ts", "utf8");
const seen = new Set(), spots = [0, 0, 0, 0], bySkill = {}, problems = [];
let solved = 0, longest = 0, words = 0;
const SAME_WORDS = /grammar|print|sound|phon|foundation|sight/;
for (const q of rows) {
  const name = `${q.skill}: ${q.prompt} [${q.choices.join(" | ")}]`;
  const check = (ok, why) => { if (!ok) problems.push(`${why}: ${name}`); };
  const key = task(q);
  check(!seen.has(key), "Repeated"); seen.add(key);
  check(!existing.has(key), "Already in the bank");
  check([1, 2, 3].includes(q.difficulty) && q.prompt && q.explanation && q.grade, "Missing part");
  check(q.standard || q.grade === "PK" || !["math", "reading"].includes(q.subject_id), "No standard");
  check(taught.includes(`"${q.skill}": {`), "No title or tip in teaching.ts");
  check(knownSkills.has(q.skill) || q.skill.endsWith(".observation") || /perspective/.test(q.skill), "Unknown skill");
  check(!/  |\s$|undefined|NaN|\?\.|\.\./.test(q.prompt + q.explanation) && !/\bA (?:8|11|18)\b/.test(q.prompt), "Untidy text");
  check(q.prompt.length <= 260 || q.payload?.observation, `Too long for a small phone (${q.prompt.length})`);
  if (q.prompt.startsWith("Read:")) check(q.prompt.match(/["“”]/g).length === 2, "Passage will not display");
  if (q.payload?.observation) check(isScienceObservation(q.payload.observation) && !JSON.stringify(q.payload).includes("answer"), "Broken record");
  check(new Set(q.choices.map((c) => (SAME_WORDS.test(q.skill) ? c : c.toLowerCase()).trim())).size === q.choices.length, "Matching choices");
  check(q.choices.length === 4 || (q.choices.length === 3 && (q.grade === "PK" || q.payload?.observation)), "Wrong number of choices");
  check(q.choices.every((c) => c && !(q.subject_id === "math" ? /^-|undefined|NaN/ : /undefined|NaN/).test(c)), "Odd choice");
  if (q.choices.length === 4) spots[q.answer_index]++;
  (bySkill[q.skill] ??= []).push(q);
  if (q.subject_id !== "math") {
    const size = q.choices.map((c) => c.length);
    words++;
    if (size.every((s, i) => i === q.answer_index || s < size[q.answer_index])) longest++;
    continue;
  }
  if (q.grade === "PK") continue; // validate:prek works these out from their pictures.
  const found = [...MORE, ...SOLVERS].map(([pattern, solve]) => [q.prompt.match(pattern), solve]).find(([m]) => m);
  if (!found) { check(READ_BY_HAND.has(q.skill), "No independent solver"); continue; }
  const right = q.choices.map(found[1](found[0]));
  check(right.filter(Boolean).length === 1 && right[q.answer_index], "Not exactly one right choice, or the wrong one is marked");
  solved++;
}
if (process.argv.includes("--near")) {
  const bag = (q) => new Set(q.prompt.toLowerCase().replace(/^read:/, "").match(/[a-z0-9']+/g) ?? []);
  const old = [...bank, ...rows].filter((q) => q.subject_id !== "math" && q.grade !== "PK").map((q) => ({ q, b: bag(q) }));
  for (const { q, b } of old.filter(({ q }) => rows.includes(q) && !q.payload)) {
    const twin = old.find((o) => o.q !== q && o.q.skill === q.skill && (() => { const both = [...b].filter((w) => o.b.has(w)).length; return both / (b.size + o.b.size - both) >= 0.7; })());
    if (twin) console.log(`${q.skill} | ${q.prompt} => ${q.choices[q.answer_index]}\n      ~ ${twin.q.prompt} => ${twin.q.choices?.[twin.q.answer_index]}`);
  }
}
if (problems.length) { console.log(problems.join("\n")); process.exitCode = 1; }
assert(Math.max(...spots) - Math.min(...spots) < rows.length * 0.05, `Answers bunch up: ${spots}`);
assert.equal(readFileSync(SEED, "utf8"), biggerBankSQL(rows), "Run npm run generate:bigger-bank");
console.log(`${problems.length ? "PROBLEMS" : "PASS"}: ${rows.length} new questions, ${solved} math answers solved again, answer places ${spots.join("/")}, ${problems.length} problems.`);
console.log(`The right choice is the longest in ${longest} of ${words} word questions.`);
console.log(Object.entries(bySkill).map(([k, v]) => `${k} ${v.length}`).join(", "));
