// Checks the pictures that go with practice questions, against every question in
// the seed files:
//   - each science, map, money, civics and history rule still matches a question,
//   - the words put on a picture never spell out the answer,
//   - every map place and picture file a rule names exists,
//   - each sample question used by /quiz-preview?scenario=visuals gets its picture.
//
// Run:  npm run validate:question-visuals
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { FLORIDA, USA, WORLD } from "../src/components/visuals/map-data.ts";
import { mathVisual } from "../src/lib/question-visuals/math.ts";
import { TOPIC_RULES, topicVisual } from "../src/lib/question-visuals/topics.ts";
import { biggerBankRows } from "./generate-bigger-bank.mjs";
import { buildMorePractice } from "./generate-more-practice.mjs";
import { questionUpgradeRows, readBank } from "./generate-question-upgrade.mjs";
import { thousandsMoreRows } from "./generate-thousands-more.mjs";
import { QUESTION_VISUAL_SAMPLES } from "./question-visual-samples.mjs";

const root = new URL("../", import.meta.url);
const bank = [
  ...readBank(new URL("supabase/seeds/questions.sql", root)),
  ...questionUpgradeRows().filter((q) => q.kind === "mcq"),
  ...buildMorePractice().filter((q) => q.kind === "mcq"),
  ...[...biggerBankRows(), ...thousandsMoreRows()].filter((q) => q.grade !== "PK"),
];

// Each rule must still be the one that draws at least one question.
const unused = TOPIC_RULES.filter(([, , picture]) => !bank.some((q) => topicVisual(q) === picture));
assert.deepEqual(unused.map(([skills, words]) => `${skills} ${words}`), [], "rules that no question uses");

// Places and files.
const MAPS = { world: WORLD, usa: USA, florida: FLORIDA };
for (const [, words, v] of TOPIC_RULES) {
  if (v.kind === "picture") {
    const folder = v.art.set === "landform" ? "landforms" : "avatars";
    assert(existsSync(new URL(`public/images/${folder}/${v.art.name}.webp`, root)), `no picture file for ${v.art.name}`);
  }
  const map = MAPS[v.kind];
  if (!map) continue;
  for (const { place } of v.pins ?? []) assert(map.places[place], `${words}: ${place} is not on the ${v.kind} map`);
  if (v.kind === "florida") continue;
  const areas = v.kind === "usa" ? map.states : { ...map.continents, ...map.countries };
  for (const name of v.mark ?? []) assert(areas[name], `${words}: ${name} is not on the ${v.kind} map`);
}

// Words a child can read on the picture, as the rules give them.
const plain = (text) => ` ${text.toLowerCase().replace(/[^a-z0-9$]+/g, " ").trim()} `;
const shownWords = (v) => [
  v.alt, v.left, v.right, v.picked, v.other,
  ...(v.pins ?? []).map((p) => p.label),
  ...(v.items && Array.isArray(v.items) ? v.items.filter((item, i) => typeof item === "string" && i !== v.ask) : []),
  ...(v.kind === "bars" ? v.rows.flatMap((r) => [r.name, r.total, ...r.parts.map((p) => p.label)]) : []),
  ...(v.kind === "timeline" ? v.events.map((e) => e.label) : []),
].filter((text) => typeof text === "string").join(" | ");

const count = {};
for (const q of bank) {
  const v = mathVisual(q) ?? topicVisual(q);
  if (!v) continue;
  count[q.subject_id] = (count[q.subject_id] ?? 0) + 1;
  const answer = plain(q.choices[q.answer_index].replace(/^(the|an?) /i, ""));
  if (q.subject_id !== "math" && !plain(q.prompt).includes(answer)) {
    assert(!plain(shownWords(v)).includes(answer), `the picture gives away "${answer.trim()}": ${q.prompt}`);
  }
  const numbers = (value) => typeof value === "number" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(numbers) : [];
  assert(numbers(v).every(Number.isFinite), `a number is missing in the picture for: ${q.prompt}`);
}

for (const q of QUESTION_VISUAL_SAMPLES) {
  assert.equal((mathVisual(q) ?? topicVisual(q))?.kind, q.visual, `sample lost its picture: ${q.prompt}`);
}

const total = Object.values(count).reduce((a, b) => a + b, 0);
console.log(`question visuals OK: ${total} of ${bank.length} questions have a picture`, count);
