// Checks the December 2026 question upgrade. Math answers are solved again from the
// words of each prompt, without looking at how the content was built.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { questionUpgradeRows, questionUpgradeSQL, readBank } from "./generate-question-upgrade.mjs";
import { SKILL_FOLDS, SKILL_TAGS } from "./question-upgrade/interactive-content.mjs";

const COINS = { penny: 1, pennies: 1, nickel: 5, nickels: 5, dime: 10, dimes: 10, quarter: 25, quarters: 25 };
const UNITS = { inches: 1, feet: 12, yards: 36, centimeters: 1, meters: 100, minutes: 1, hours: 60, ounces: 1, pounds: 16, grams: 1, kilograms: 1000, milliliters: 1, liters: 1000 };
const near = (a, b) => Math.abs(a - b) < 1e-9;
const money = (s) => { const m = s.match(/^\$(\d+)\.(\d\d)$/); return m ? +m[1] * 100 + +m[2] : Number(s.match(/^(\d+) cents?$/)?.[1]); };
const minutes = (s) => { const m = s.match(/^(\d+):(\d\d)$/); return m ? (+m[1] % 12) * 60 + +m[2] : NaN; };
const span = (s) => { const h = s.match(/(\d+) hour/), m = s.match(/(\d+) minute/); return (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0); };
/** Value of "3", "2.5 meters", "3/4 cup", or "5 3/5 miles". */
function amount(s) {
  const mixed = s.match(/^(\d+) (\d+)\/(\d+)/), frac = s.match(/^(\d+)\/(\d+)/), plain = s.match(/^\d+(?:\.\d+)?/);
  if (mixed) return +mixed[1] + mixed[2] / mixed[3];
  if (frac) return frac[1] / frac[2];
  return plain ? +plain[0] : NaN;
}
const f = (s) => amount(s);

// Each solver returns a test that is true for the correct choice only.
const is = (value, read = amount) => (choice) => near(read(choice), value);
const same = (value) => (choice) => choice === value;
const SOLVERS = [
  [/short hand points to (\d+)\. The long hand points to 12/, (m) => same(`${m[1]}:00`)],
  [/short hand is between (\d+) and \d+\. The long hand points to 6/, (m) => same(`${m[1]}:30`)],
  [/just past (\d+)\. The long hand points to (\d+)/, (m) => is((m[1] % 12) * 60 + 5 * m[2], minutes)],
  [/starts at (\S+)\. It lasts (\d+) hours?/, (m) => is((minutes(m[1]) + 60 * m[2]) % 720, minutes)],
  [/^It is (\S+)\. What time will it be in (\d+) minutes/, (m) => is((minutes(m[1]) + +m[2]) % 720, minutes)],
  [/starts at (\S+) and ends at (\S+)\. How long/, (m) => is((minutes(m[2]) - minutes(m[1]) + 720) % 720, span)],
  [/bakes for (\d+) minutes\. It is done at (\d+:\d+)/, (m) => is((minutes(m[2]) - m[1] + 720) % 720, minutes)],
  [/means quarter past (\d+)/, (m) => same(`${m[1]}:15`)], [/means half past (\d+)/, (m) => same(`${m[1]}:30`)], [/means quarter to (\d+)/, (m) => same(`${m[1] - 1}:45`)],
  [/pencil is (\d+) cubes long\. A crayon is (\d+)/, (m) => same(+m[1] > +m[2] ? "The pencil is longer." : "The crayon is longer.")],
  [/(?:ribbon|rope) is (\d+) (?:inches|feet) long\. (?:A string|Another) is (\d+)/, (m) => is(m[1] - m[2])],
  [/^Red is (\d+) inches\. Blue is (\d+) inches\. Green is (\d+)/, (m) => same([["red", +m[1]], ["blue", +m[2]], ["green", +m[3]]].sort((a, b) => a[1] - b[1]).map((x) => x[0]).join(", "))],
  [/^How much is one (\w+) worth/, (m) => is(COINS[m[1]], money)],
  [/^Which coin is worth the (most|least)/, (m) => same(m[1] === "most" ? "quarter" : "penny")],
  [/^(?:How much are|You have) (\d+) (penn\w+|nickels?|dimes?|quarters?)(?: and (\d+) (penn\w+|nickels?|dimes?|quarters?))?/, (m) => is(m[1] * COINS[m[2]] + (m[3] ? m[3] * COINS[m[4]] : 0), money)],
  [/costs (\d+) cents\. You pay with (one dollar|\d+ cents)/, (m) => is((m[2] === "one dollar" ? 100 : parseInt(m[2])) - m[1], money)],
  [/^One juice costs (.+?)\. How much do (\d+)/, (m) => is(money(m[1]) * m[2], money)],
  [/has (\d+) shells\. She finds (\d+)/, (m) => is(+m[1] + +m[2])], [/are (\d+) frogs\. Then (\d+) hop/, (m) => is(m[1] - m[2])], [/has (\d+) cards\. He wants (\d+)/, (m) => is(m[2] - m[1])],
  [/^How many corners does a (\w+)/, (m) => is({ triangle: 3, square: 4, rectangle: 4, hexagon: 6 }[m[1]])],
  [/cut into (\d) equal parts\. (?:What is one part called|You take 1 part)/, (m) => (c) => c.endsWith({ 2: "half", 3: "third", 4: "fourth" }[m[1]])],
  [/^How many (halves|thirds|fourths) make one whole/, (m) => is({ halves: 2, thirds: 3, fourths: 4 }[m[1]])],
  [/^You eat (\d) (thirds|fourths) of a pie/, (m) => (c) => parseInt(c) === { thirds: 3, fourths: 4 }[m[2]] - m[1]],
  [/^Kim has (\d+) inches of tape\. She buys (\d+) more inches, then uses (\d+)/, (m) => is(+m[1] + +m[2] - m[3])],
  [/cats (\d+), dogs (\d+), fish (\d+)\. (Which|How many more|How many children)/, (m) => {
    const v = { cats: +m[1], dogs: +m[2], fish: +m[3] }, list = Object.values(v);
    if (m[4] === "Which") return same(Object.keys(v).find((k) => v[k] === Math.max(...list)));
    return is(m[4] === "How many children" ? list[0] + list[1] + list[2] : Math.max(...list) - Math.min(...list));
  }],
  [/^Which number is the greatest: (.+)\?/, (m) => is(Math.max(...m[1].split(", ").map(Number)))],
  [/^(\d) hundreds, (\d) tens, and (\d) ones/, (m) => is(100 * m[1] + 10 * m[2] + +m[3])],
  [/^(\d+) socks are put in pairs/, (m) => same(m[1] % 2 ? "1 left, odd" : "0 left, even")],
  [/has (\d+) equal parts\. (\d+) parts are shaded/, (m) => is(m[2] / m[1])],
  [/^Which is greater: ([\d./]+) or ([\d./]+)\?/, (m) => is(Math.max(f(m[1]), f(m[2])))],
  [/^Which fraction names the same amount as ([\d/]+)/, (m) => is(f(m[1]))], [/^What whole number is equal to ([\d/]+)/, (m) => is(f(m[1]))],
  [/are (\d+) tables with (\d+) chairs/, (m) => is(m[1] * m[2])], [/^(\d+) stickers are shared equally by (\d+)/, (m) => is(m[1] / m[2])],
  [/has (\d+) bags of (\d+) beads and (\d+)/, (m) => is(m[1] * m[2] + +m[3])], [/makes (\d+) trays of (\d+) rolls\. She sells (\d+)/, (m) => is(m[1] * m[2] - m[3])],
  [/has (\d+) dollars\. He buys (\d+) books for (\d+)/, (m) => is(m[1] - m[2] * m[3])], [/^(\d+) girls and (\d+) boys make teams of (\d+)/, (m) => is((+m[1] + +m[2]) / m[3])],
  [/stands for (\d+) books\. Ada has (\d+) stars and Ben has (\d+)\. (How many books did Ada|How many books did they|What is the diff)/, (m) => is(m[1] * (m[4].endsWith("Ada") ? +m[2] : m[4].endsWith("they") ? +m[2] + +m[3] : Math.abs(m[2] - m[3])))],
  [/^What kind of angle measures (\d+)/, (m) => same(+m[1] < 90 ? "acute" : +m[1] === 90 ? "right" : +m[1] < 180 ? "obtuse" : "straight")],
  [/^A (right|straight) angle is split into two parts\. One part is (\d+)/, (m) => is((m[1] === "right" ? 90 : 180) - m[2])],
  [/^You turn ([\d/]+) of the way/, (m) => is(360 * f(m[1]))],
  [/^([\d/]+) ([+-]) ([\d/]+) (?:= \?|is more than 1)/, (m) => is(m[2] === "+" ? f(m[1]) + f(m[3]) : f(m[1]) - f(m[3]))],
  [/^You walk (.+?) miles, then (.+?) miles/, (m) => is(f(m[1]) + f(m[2]))],
  [/^What is (\d+) divided by (\d+)\?/, (m) => same(`${Math.floor(m[1] / m[2])} remainder ${m[1] % m[2]}`)],
  [/^(\d+) students ride in vans\. Each van holds (\d+)/, (m) => is(Math.ceil(m[1] / m[2]))],
  [/^How many (\w+) are in ([\d.]+) (\w+)(?: and (\d+) \w+)?\?/, (m) => is(m[2] * UNITS[m[3]] / UNITS[m[1]] + +(m[4] ?? 0))],
  [/^You split (\d+) (\w+) into (\d+) equal parts\. How many (\w+)/, (m) => is(m[1] * UNITS[m[2]] / UNITS[m[4]] / m[3])],
  [/^You have (\d+) (\w+)\. You use (\d+) parts of (\d+) (\w+)/, (m) => is(m[1] * UNITS[m[2]] / UNITS[m[5]] - m[3] * m[4])],
  [/weighs (\d+) pounds\. Its mother weighs (\d+) times/, (m) => is(m[1] * m[2])], [/has (\d+) rows with (\d+) seats each\. (\d+) seats are empty/, (m) => is(m[1] * m[2] - m[3])],
  [/^What is (\d\/\d) of (\d+)/, (m) => is(f(m[1]) * m[2])], [/needs (\S+) cup of oats\. You make (\S+) of it/, (m) => is(f(m[1]) * f(m[2]))],
  [/^You have (\d+) pounds of nuts\. Each bag holds (\S+) pound/, (m) => is(m[1] / f(m[2]))], [/^What is ([\d.]+) times ([\d.]+)/, (m) => is(m[1] * m[2])],
  [/^A ([\d.]+) meter rope is cut into (\d+)/, (m) => is(m[1] / m[2])],
  [/^Start at \(0, 0\)\. Go right (\d+) and up (\d+)/, (m) => same(`(${m[1]}, ${m[2]})`)],
  [/robot is at \((\d+), (\d+)\)\. It moves right (\d+) and up (\d+)/, (m) => same(`(${+m[1] + +m[3]}, ${+m[2] + +m[4]})`)],
  [/from \((\d+), (\d+)\) to \((\d+), (\d+)\)/, (m) => is(Math.abs(m[1] - m[3]) + Math.abs(m[2] - m[4]))],
  [/^Scores: (.+)\. What is the (range|mode|mean)/, (m) => {
    const s = m[1].split(", ").map(Number), count = (x) => s.filter((y) => y === x).length;
    return is(m[2] === "range" ? Math.max(...s) - Math.min(...s) : m[2] === "mean" ? s.reduce((a, b) => a + b) / s.length : [...s].sort((a, b) => count(b) - count(a))[0]);
  }],
  [/mean of three scores is (\d+)\. Two scores are (\d+) and (\d+)/, (m) => is(3 * m[1] - m[2] - m[3])],
  [/box is (\d+) cm long, (\d+) cm wide, and (\d+) cm tall\. What is the volume of (\d+)/, (m) => is(m[1] * m[2] * m[3] * m[4])],
  [/^Which shows: add (\d+) and (\d+), then multiply by (\d+)/, (m) => same(`(${m[1]} + ${m[2]}) × ${m[3]}`)],
  [/^Count by tens: (\d+), (\d+), (\d+)/, (m) => is(+m[3] + 10)], [/^What comes after (\d+)/, (m) => is(+m[1] + 1)], [/^(\d+) is 10 and how many more/, (m) => is(m[1] - 10)], [/^10 and (\d+) more/, (m) => is(10 + +m[1])], [/^You have (\d+) (?:bags|boxes) of 10/, (m) => is(10 * m[1])],
];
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
