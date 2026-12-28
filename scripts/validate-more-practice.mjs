// Checks the extra practice questions. Math is solved again from the words of each prompt.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SEED, bankBefore, buildMorePractice, morePracticeSQL } from "./generate-more-practice.mjs";
import { SOLVERS, amount } from "./question-upgrade/solvers.mjs";
import { isNumberLineProblem, numberLineJumps } from "../src/lib/number-line.ts";

const PARTS = { 3: "thirds", 4: "fourths" };
const MORE = [
  [/cut into (\d) equal parts\. (\d) parts are shaded/, (m) => (c) => c === `${m[2]} ${PARTS[m[1]]}`],
  [/^You eat (\d) (third|fourth)s? of a/, (m) => (c) => (parseInt(c) || 0) === { third: 3, fourth: 4 }[m[2]] - m[1]],
  [/^Count by 10s: \d+, \d+, (\d+), \?/, (m) => (c) => +c === +m[1] + 10],
  [/^There are (\d+) (\w+)s\. Each \w+ has (\d+) wheels/, (m) => (c) => { assert.equal({ bicycle: 2, scooter: 2, tricycle: 3, wagon: 4, car: 4 }[m[2]], +m[3]); return +c === m[1] * m[3]; }],
];
// Best unit for a length: chosen by meaning, read by a person.
const BY_HAND = /^Which unit is best/;

const rows = buildMorePractice();
const bank = new Set(bankBefore().map((q) => `${q.grade}|${q.prompt}`));
const taught = readFileSync("src/lib/teaching.ts", "utf8");
const seen = new Set(), spots = [0, 0, 0, 0];
let solved = 0, lines = 0;
for (const q of rows) {
  const name = `${q.skill}: ${q.prompt}`, key = `${q.grade}|${q.prompt}`;
  assert(!bank.has(key), `Already in the bank: ${name}`);
  assert(!seen.has(key), `Repeated: ${name}`); seen.add(key);
  assert(taught.includes(`"${q.skill}": {`), `No title or tip in teaching.ts: ${q.skill}`);
  assert(!/  |\s$|undefined|NaN|null|\b1 (?:minutes|inches|feet|ounces)\b/.test(q.prompt + q.explanation), `Untidy text: ${name}`);
  assert(!/\bA (?:8|11|18)\b/.test(q.prompt), `Should be "An": ${name}`);
  if (q.kind === "numberline") {
    const p = q.payload.numberLine;
    assert(isNumberLineProblem(p), name);
    assert.deepEqual(q.answer, [Math.sign(p.target - p.start), Math.abs(p.target - p.start)]);
    assert.equal(numberLineJumps(p.start, q.answer).at(-1), p.target);
    assert(!JSON.stringify(q.payload).includes("answer"));
    lines++;
    continue;
  }
  assert.equal(new Set(q.choices).size, 4, name);
  assert(q.choices.every((c) => !/^-|undefined|NaN/.test(c)), `Odd choice: ${name} ${q.choices.join(" | ")}`);
  spots[q.answer_index]++;
  // The picture for these is a grid from 0 to 10.
  if (q.skill === "5.coord") assert(q.choices[q.answer_index].match(/\d+/g).every((n) => +n <= 10), `Off the grid: ${name}`);
  if (BY_HAND.test(q.prompt)) continue;
  const found = [...MORE, ...SOLVERS].map(([pattern, solve]) => [q.prompt.match(pattern), solve]).find(([m]) => m);
  assert(found, `No independent solver: ${name}`);
  const right = q.choices.map(found[1](found[0]));
  assert.equal(right.filter(Boolean).length, 1, `Not exactly one right choice: ${name} ${q.choices.join(" | ")}`);
  assert(right[q.answer_index], `Wrong answer: ${name}`);
  // Two spellings of one amount, such as 2/4 and 1/2, would both be right.
  if (q.skill !== "2.frac" && !q.choices.some((c) => /[:(]|hour/.test(c))) {
    const same = q.choices.filter((c) => Number.isFinite(amount(c)) && Math.abs(amount(c) - amount(q.choices[q.answer_index])) < 1e-9);
    assert(same.length <= 1, `Two equal choices: ${name} ${q.choices.join(" | ")}`);
  }
  solved++;
}
assert(Math.max(...spots) - Math.min(...spots) < rows.length * 0.05, `Answers bunch up: ${spots}`);
for (const grade of ["1", "2"]) for (const level of [1, 2, 3]) {
  const stage = rows.filter((q) => q.kind === "numberline" && q.grade === grade && q.difficulty === level);
  assert.equal(stage.length, 36);
  assert.equal(stage.filter((q) => q.answer[0] === 1).length, 18);
}
assert.equal(readFileSync(SEED, "utf8"), morePracticeSQL(rows), "Run npm run generate:more-practice");
console.log(`PASS: ${rows.length} new questions, ${solved} answers solved again, ${lines} number lines checked, answer places ${spots.join("/")}.`);
