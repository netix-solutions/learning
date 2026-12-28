// Checks Pre-K questions the way a child meets them: by ear and by picture.
// Answers are worked out again from the pictures, not from how the content was built.
import assert from "node:assert/strict";
import { biggerBankRows } from "./generate-bigger-bank.mjs";
import { prekRows, SOUND_FIXES } from "./generate-prek-upgrade.mjs";
import { thousandsMoreRows } from "./generate-thousands-more.mjs";
import { questionUpgradeRows } from "./generate-question-upgrade.mjs";
import { PREK_QUESTIONS } from "./prek-content.mjs";
import { pictureName, preKParts, preKQuestion, preKSpeech } from "../src/lib/prek.ts";
import { SKILL_TEACH } from "../src/lib/teaching.ts";
import { forSpeech } from "../src/lib/speech-text.ts";
import { LESSONS } from "../src/lib/lessons.ts";
import { PREK_BOOK_ART, PREK_LESSON_ART } from "../src/lib/prek-pictures.ts";
import { books as BOOKS } from "./books/catalog.mjs";

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const segments = (s) => [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(s)].map((x) => x.segment);
const pics = (s) => segments(s).filter((g) => /\p{Extended_Pictographic}/u.test(g) && g !== "❓");
const rows = [...prekRows(), ...[...biggerBankRows(), ...thousandsMoreRows()].filter((q) => q.grade === "PK")];
const earlier = [...PREK_QUESTIONS.map((q) => ({ subject_id: q.subject, skill: q.skill, prompt: q.prompt, explanation: q.explanation, choices: q.choices, answer_index: q.choices.indexOf(q.answer), payload: null })), ...questionUpgradeRows().filter((q) => q.grade === "PK").map((q) => ({ ...q, prompt: new Map(SOUND_FIXES).get(q.prompt) ?? q.prompt }))];
const problems = [];
let solved = 0;

function solve(q) {
  const p = q.prompt, art = q.payload?.prek ?? {}, ok = (want) => [want];
  const sizes = q.choices.map((c) => pics(c).length);
  const at = (test) => [q.choices.findIndex((c, i) => test(c, art.pictures?.[i], i))];
  let m;
  if (/how many dots/i.test(p)) return at((c) => c === art.show[0].split(":")[1]);
  if (/^(How many|Touch and count)/.test(p)) return at((c) => +c === pics(p).length);
  if (/just like this one/.test(p)) return at((c) => c === art.show[0].split(":")[1]);
  if ((m = p.match(/number (\d+)[.?]/))) return at((c) => c === m[1]);
  if ((m = p.match(/^Let's count\. ([\d, ]+)\./))) return at((c) => +c === +m[1].split(", ").at(-1) + 1);
  if ((m = p.match(/^What comes next\? (.+)❓/))) {
    const line = pics(m[1]);
    const period = [2, 3].find((n) => line.every((x, i) => i < n || x === line[i - n]));
    return at((c) => c === line[line.length % period]);
  }
  if (/with the most/.test(p)) return ok(sizes.indexOf(Math.max(...sizes)));
  if (/with the fewest/.test(p)) return ok(sizes.indexOf(Math.min(...sizes)));
  if ((m = p.match(/group that has (\d+)/))) return ok(sizes.indexOf(+m[1]));
  if (/just enough/.test(p)) return ok(sizes.indexOf(pics(p).length));
  if (/One more/.test(p)) return at((c) => +c === WORDS.indexOf(p.split(" ")[0].toLowerCase()) + 1);
  if ((m = p.match(/^There are (\w+) .*left\?/))) return at((c) => +c === WORDS.indexOf(m[1]) - 1);
  if (/same as this one/.test(p)) return at((c, s) => s.split(":")[1] === art.show[0].split(":")[1]);
  if (/same as this\./.test(p)) return at((c) => c === pics(p)[0]);
  if (/shadow/.test(p)) return at((c) => c === art.show[0].split(":")[1]);
  if (/^(Tap|Find|Can you find|Where is) the (circle|square|triangle|rectangle|oval|diamond|star|heart)[.?]/.test(p)) return at((c, s) => s.split(":")[1] === p.match(/the (\w+)/)[1]);
  if ((m = p.match(/^(?:Tap|Find) the (\w+) (?:paint|crayon)/))) return at((c, s) => s.split(":")[1] === m[1]);
  if (/biggest .*smallest|(biggest|smallest|longest|shortest|tallest)/.test(p) && art.pictures) {
    const size = art.pictures.map((s) => +s.split(":")[2]);
    const sorted = [...size].sort((a, b) => a - b);
    return ok(size.indexOf(/not the biggest/.test(p) ? sorted[1] : /biggest|longest|tallest/.test(p) ? sorted.at(-1) : sorted[0]));
  }
  if ((m = p.match(/^Where is the .*Tap the .+ (on|under|in|next to|above) the (?:table|box)\./))) return at((c, s) => s.split(":")[0] === (m[1] === "next to" ? "beside" : m[1]));
  if ((m = p.match(/letter ([A-Z])[.?]/))) return at((c) => c === m[1]);
  if ((m = p.match(/find little ([A-Z])/))) return at((c) => c === m[1].toLowerCase());
  return null;
}

/** The drawing must show what its words say, because the words are what a screen reader gets. */
function matches(name, spec) {
  const [kind, x, y] = spec.split(":");
  const has = (w) => name.includes(w);
  if (kind === "shape") return has(x);
  if (kind === "paint") return has(x);
  if (kind === "bar") return has("crayon") && (has(x) || { 5: "long", 3: "middle", 1: "short" }[y] && has({ 5: "long", 3: "middle", 1: "short" }[y]));
  if (kind === "tower") return has(+y === 5 ? "tall" : +y === 3 ? "middle" : "short");
  if (kind === "size") return has(+y > 1 ? "big" : +y > 0.5 ? "middle" : "little") && has(pictureName(x).one);
  if (kind === "cup") return +x === 0 ? has("empty") : +x === 1 ? has("full") : has("cup");
  return has(pictureName(x).one) && has(y) && has({ on: " on ", under: " under ", in: " in ", beside: " next to ", above: " above " }[kind]);
}

// Books and lessons: every answer has a picture beside its word.
for (const book of BOOKS.filter((b) => b.grade === "PK")) for (const q of book.questions) for (const c of q.choices) if (!PREK_BOOK_ART[c]) problems.push(`${book.title}: no picture for "${c}"`);
for (const lesson of LESSONS.filter((l) => l.grade === "PK")) {
  const art = PREK_LESSON_ART[lesson.id];
  if (!art) { problems.push(`${lesson.id}: no pictures`); continue; }
  if (art.steps.length !== lesson.steps.length) problems.push(`${lesson.id}: a step has no picture`);
  for (const [stage, q] of [["guided", lesson.check], ["transfer", lesson.transfer]]) q.choices.forEach((c, i) => { if (preKQuestion({ prompt: q.prompt, choices: art[stage].choices, payload: null }).choices[i]?.name !== c) problems.push(`${lesson.id} ${stage}: answer ${i + 1} does not say "${c}"`); });
}

const seen = new Set();
const places = [0, 0, 0];
for (const q of [...earlier, ...rows]) {
  const fail = (why) => problems.push(`${q.skill} "${q.prompt}" [${q.choices}]: ${why}`);
  const isNew = rows.includes(q);
  const key = JSON.stringify([q.prompt, [...q.choices].sort(), q.payload?.prek?.show ?? null, [...(q.payload?.prek?.pictures ?? [])].sort()]);
  if (isNew && seen.has(key)) fail("repeats another question");
  seen.add(key);
  if (!SKILL_TEACH[q.skill]) fail("skill has no name for parents");
  if (new Set(q.choices).size !== q.choices.length) fail("two answers are the same");
  if (q.answer_index < 0 || q.answer_index >= q.choices.length) fail("no right answer");
  for (const e of [...pics(q.prompt), ...q.choices.flatMap(pics)]) if (!pictureName(e)) fail(`no spoken name for ${e}`);
  const seenAs = preKQuestion(q);
  const parts = preKParts(seenAs);
  for (const part of [...parts, preKSpeech(q.explanation)]) {
    const said = forSpeech(part);
    if (!said || /\p{Extended_Pictographic}/u.test(part) || /\b[A-Z]{2,}\b(?<!TV)/.test(said) || / [.,?!]/.test(said)) fail(`does not read well aloud: "${said}"`);
    if (/\b(\w)-\1-/.test(said)) fail("spells out a sound");
  }
  if (parts[0].split(/\s+/).length > 32) fail("too long to listen to");
  // A question a child can hear must not depend on a picture it never mentions or shows.
  if (/\bthis\b/i.test(q.prompt) && !/In this|open the|Wear this|You |This tells/i.test(q.prompt) && !seenAs.show.length && !seenAs.scenes.length) fail("points at a picture that is not there");
  if (seenAs.choices.some((c) => c.caption && !c.pictures.length)) fail("an answer has words but no picture");
  if (!isNew) continue;
  places[q.answer_index] += 1;
  // The very first "where is it" questions compare just two places.
  if (q.choices.length !== 3 && !(q.skill === "PK.where" && q.difficulty === 1 && q.choices.length === 2)) fail("needs three answers");
  if (q.payload?.prek.pictures) q.choices.forEach((c, i) => { if (!matches(c, q.payload.prek.pictures[i])) fail(`"${c}" is drawn as ${q.payload.prek.pictures[i]}`); });
  if (/^(How many|Touch)/.test(q.prompt) && new RegExp(`\\b(${q.choices[q.answer_index]}|${WORDS[+q.choices[q.answer_index]]})\\b`).test(parts[0])) fail("says the answer");
  const answer = solve(q);
  if (answer) { solved += 1; if (answer[0] !== q.answer_index) fail(`worked out ${q.choices[answer[0]]}`); }
}
if (problems.length) { console.log(problems.join("\n")); process.exitCode = 1; }
const by = {};
for (const q of rows) { const s = (by[q.skill] ??= { easy: 0, middle: 0, stretch: 0 }); s[["", "easy", "middle", "stretch"][q.difficulty]] += 1; }
console.table(by);
console.log(`${rows.length} new Pre-K questions, ${solved} answers worked out again, ${problems.length} problems. Right answers by place: ${places}.`);
assert.ok(Math.max(...places) - Math.min(...places) < rows.length * 0.05, "Right answers favor one place");
