// Checks the December 2026 question upgrade. Math answers are solved again from the
// words of each prompt, without looking at how the content was built.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { questionUpgradeRows, questionUpgradeSQL, readBank } from "./generate-question-upgrade.mjs";
import { SOLVERS, amount } from "./question-upgrade/solvers.mjs";
import { SKILL_FOLDS, SKILL_TAGS } from "./question-upgrade/interactive-content.mjs";

// Math prompts answered from meaning or pictures rather than arithmetic. Read by a person.
const READ_BY_HAND = new Set(["PK.more", "PK.sort", "K.shape", "K.measure", "1.shape", "2.time", "2.measure", "2.frac"]);

const rows = questionUpgradeRows();
const bank = [...readBank("supabase/seeds/questions.sql"), ...["math-progression", "reading-detail"].flatMap((name) => JSON.parse(readFileSync(`supabase/seeds/${name}.sql`, "utf8").match(/::jsonb/) ? readFileSync(`supabase/seeds/${name}.sql`, "utf8").match(/\$(\w+)\$(\[[\s\S]*\])\$\1\$/)[2] : "[]"))];
// Short prompts such as "Which sentence is right?" may repeat with other choices.
const task = (q) => [q.subject_id, q.grade, q.prompt, JSON.stringify(q.payload ?? null), [...(q.choices ?? [])].sort().join("/")].join("|");
const existing = new Set(bank.map(task));
const taught = readFileSync("src/lib/teaching.ts", "utf8");
const seen = new Set(), spots = [0, 0, 0, 0], perSkill = {};
let solved = 0, longest = 0, longestOf = 0;
for (const q of rows) {
  const name = `${q.skill}: ${q.prompt}`;
  const key = task(q);
  assert(!seen.has(key), `Repeated: ${name}`); seen.add(key);
  assert(!existing.has(key), `Already in the bank: ${name}`);
  assert(q.explanation && q.prompt && [1, 2, 3].includes(q.difficulty), name);
  assert(q.standard || q.grade === "PK" || q.subject_id === "science", `No standard: ${name}`);
  assert(taught.includes(`"${q.skill}": {`), `No title or tip in teaching.ts: ${q.skill}`);
  assert(!/  |\s$|undefined|NaN/.test(q.prompt + q.explanation), `Untidy text: ${name}`);
  assert(q.prompt.length <= 260, `Too long for a small phone (${q.prompt.length}): ${name}`);
  if (q.prompt.startsWith("Read:")) assert.equal(q.prompt.match(/["“”]/g).length, 2, `Passage will not display: ${name}`);
  (perSkill[q.skill] ??= []).push(q.difficulty);
  if (q.kind !== "mcq") {
    assert(!JSON.stringify(q.payload).includes("answer"));
    if (q.kind === "tapword") assert(q.payload.tokens[q.answer.index], name);
    else if (q.kind === "categorize") assert.equal(q.answer.length, q.payload.items.length, name);
    else assert.deepEqual([...q.answer].sort(), q.answer.map((_, i) => i), name);
    if (q.kind === "order") {
      assert.notDeepEqual(q.answer, q.answer.map((_, i) => i), `Already in order: ${name}`);
      const value = (s) => (/^\d+ \+ \d+$/.test(s) ? s.split(" + ").reduce((a, b) => a + +b, 0) : amount(s));
      const values = q.answer.map((i) => value(q.payload.items[i]));
      if (values.every(Number.isFinite)) assert(values.every((v, i) => !i || v > values[i - 1]), name);
    }
    if (q.kind === "match" && q.subject_id === "math") q.payload.left.forEach((l, i) => assert.equal(l.split(" + ").reduce((a, b) => a + +b, 0), +q.payload.right[q.answer[i]], name));
    continue;
  }
  assert.equal(q.choices.length, 4, name);
  assert.equal(new Set(q.choices.map((c) => (/capital|written|punctuated|sentence/.test(q.prompt) || q.skill.endsWith("grammar") ? c : c.toLowerCase()).trim())).size, 4, `Matching choices: ${name}`);
  spots[q.answer_index]++;
  const sizes = q.choices.map((c) => c.length);
  if (q.subject_id !== "math") { longestOf++; if (sizes.every((s, i) => i === q.answer_index || s < sizes[q.answer_index])) longest++; }
  if (q.subject_id !== "math") continue;
  const solver = SOLVERS.map(([pattern, solve]) => [q.prompt.match(pattern), solve]).find(([m]) => m);
  if (!solver) { assert(READ_BY_HAND.has(q.skill), `No independent solver: ${name}`); continue; }
  const right = q.choices.map(solver[1](solver[0]));
  assert.equal(right.filter(Boolean).length, 1, `Not exactly one right choice: ${name} ${q.choices.join(" | ")}`);
  assert(right[q.answer_index], `Wrong answer: ${name}`);
  solved++;
}
assert(Math.max(...spots) - Math.min(...spots) < rows.length * 0.05, `Answers bunch up: ${spots}`);
// A skill must not lean on a handful of questions, or children meet the same ones again.
const inBank = (skill) => bank.filter((q) => q.skill === skill).length;
for (const [skill, levels] of Object.entries(perSkill)) assert(levels.length + inBank(skill) >= 6, `Too few questions: ${skill}`);
for (const to of [...Object.values(SKILL_FOLDS), ...SKILL_TAGS.map((t) => t[3])]) assert(perSkill[to] || inBank(to), `Unknown skill: ${to}`);
assert(readFileSync("supabase/seeds/question-upgrade.sql", "utf8").endsWith(questionUpgradeSQL(rows)), "Run npm run generate:question-upgrade");
console.log(`PASS: ${rows.length} new questions, ${solved} math answers solved again, answer places ${spots.join("/")}.`);
console.log(`The right choice is the longest in ${longest} of ${longestOf} word questions.`);
console.log(Object.entries(perSkill).map(([k, v]) => `${k} ${v.length}`).join(", "));
