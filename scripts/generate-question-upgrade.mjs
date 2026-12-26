// Builds the December 2026 question upgrade from scripts/question-upgrade/*.
//
//   node scripts/generate-question-upgrade.mjs
//     writes supabase/seeds/question-upgrade.sql: skill folds and tags, then new questions.
//   node scripts/generate-question-upgrade.mjs --migration supabase/migrations/<stamp>_question_upgrade.sql --previous <old questions.sql>
//     also writes a migration, which first corrects existing rows in place by comparing
//     the old seed file with the current one.
//
// Rows are only updated or added. Deleting a question would delete children's attempts.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { EARLY } from "./question-upgrade/early-content.mjs";
import { GRADE1_READING } from "./question-upgrade/grade1-content.mjs";
import { GRADE2_READING } from "./question-upgrade/grade2-content.mjs";
import { GRADE3_READING } from "./question-upgrade/grade3-content.mjs";
import { GRADE4_READING } from "./question-upgrade/grade4-content.mjs";
import { GRADE5_READING } from "./question-upgrade/grade5-content.mjs";
import { SCIENCE_UPGRADE } from "./question-upgrade/science-content.mjs";
import { mathUpgradeRows } from "./question-upgrade/math-content.mjs";
import { INTERACTIVE, SKILL_FOLDS, SKILL_TAGS } from "./question-upgrade/interactive-content.mjs";

// Broad B.E.S.T. strand tags, as elsewhere in the bank. They are not item-level coverage.
const STANDARDS = {
  "K.shape": "MA.K.GR.1", "K.tens": "MA.K.NSO.2", "K.measure": "MA.K.M.1", "K.sound": "ELA.K.F.1", "K.print": "ELA.K.F.1", "K.sight": "ELA.K.F.1", "K.story": "ELA.K.R.1",
  "1.phon": "ELA.1.F.1", "1.cloze": "ELA.1.F.1", "1.vocab": "ELA.1.V.1", "1.grammar": "ELA.1.C.3", "1.read": "ELA.1.R.1", "1.compare": "MA.1.NSO.1",
  "2.foundation": "ELA.2.F.1", "2.vocab": "ELA.2.V.1", "2.grammar": "ELA.2.C.3", "2.main": "ELA.2.R.2", "2.place": "MA.2.NSO.1", "2.addsub": "MA.2.NSO.2",
  "3.vocab": "ELA.3.V.1", "3.fig": "ELA.3.R.3", "3.grammar": "ELA.3.C.3", "3.main": "ELA.3.R.2", "3.frac": "MA.3.FR.2",
  "4.theme": "ELA.4.R.1", "4.purpose": "ELA.4.R.2", "4.vocab": "ELA.4.V.1", "4.grammar": "ELA.4.C.3", "4.dec": "MA.4.FR.1",
  "5.infer": "ELA.5.R.2", "5.vocab": "ELA.5.V.1", "5.fig": "ELA.5.R.3", "5.grammar": "ELA.5.C.3", "5.frac": "MA.5.FR.2",
};
const ORDERS = { 2: [[1, 0]], 3: [[2, 0, 1], [1, 2, 0], [2, 1, 0], [1, 0, 2]], 4: [[2, 0, 3, 1], [1, 3, 0, 2], [3, 1, 0, 2], [2, 3, 1, 0], [1, 2, 3, 0]] };

export function questionUpgradeRows() {
  const reading = [["1", GRADE1_READING], ["2", GRADE2_READING], ["3", GRADE3_READING], ["4", GRADE4_READING], ["5", GRADE5_READING]]
    .flatMap(([grade, items]) => items.map((item) => ["reading", grade, ...item]));
  const science = SCIENCE_UPGRADE.map(([grade, skill, prompt, choices, explanation, difficulty = 3]) => ["science", grade, skill, difficulty, prompt, choices, explanation]);
  const rows = [...EARLY, ...reading, ...science, ...mathUpgradeRows()].map(([subject_id, grade, skill, difficulty, prompt, choices, explanation, standard], i) => {
    const [answer, ...wrong] = choices;
    // Move the answer through the four places evenly, and vary the wrong choices around it.
    const at = (i * 7 + Math.floor(i / 4)) % 4;
    const turned = [...wrong.slice(i % 3), ...wrong.slice(0, i % 3)];
    turned.splice(at, 0, answer);
    return { subject_id, grade, difficulty, skill, standard: standard ?? STANDARDS[skill] ?? null, prompt, explanation, xp: difficulty === 3 ? 15 : 10, kind: "mcq", payload: null, answer: null, choices: turned, answer_index: at };
  });
  INTERACTIVE.forEach((item, i) => {
    const { kind, content } = item;
    const mix = (n) => ORDERS[n][i % ORDERS[n].length];
    let payload, answer;
    if (kind === "tapword") {
      payload = { tokens: content.words };
      answer = { index: content.words.indexOf(content.target) };
    } else if (kind === "order") {
      const o = mix(content.items.length);
      payload = { items: o.map((k) => content.items[k]), label: content.label };
      answer = content.items.map((_, k) => o.indexOf(k));
    } else if (kind === "categorize") {
      const flat = Object.values(content.buckets).flatMap((items, b) => items.map((text) => ({ text, b })));
      const o = mix(flat.length);
      payload = { buckets: Object.keys(content.buckets), items: o.map((k) => flat[k].text) };
      answer = o.map((k) => flat[k].b);
    } else {
      const o = mix(content.pairs.length);
      payload = { left: content.pairs.map((p) => p[0]), right: o.map((k) => content.pairs[k][1]) };
      answer = content.pairs.map((_, k) => o.indexOf(k));
    }
    rows.push({ subject_id: item.subject, grade: item.grade, difficulty: item.difficulty, skill: item.skill, standard: STANDARDS[item.skill] ?? null, prompt: item.prompt, explanation: item.explanation, xp: 15, kind, payload, answer, choices: null, answer_index: null });
  });
  return rows;
}

const text = (s) => `'${String(s).replaceAll("'", "''")}'`;
const json = (rows) => {
  const body = `[\n${rows.map((r) => `  ${JSON.stringify(r)}`).join(",\n")}\n]`;
  if (body.includes("$upgrade$")) throw new Error("Invalid content delimiter");
  return `$upgrade$${body}$upgrade$::jsonb`;
};

export function questionUpgradeSQL(rows) {
  return `-- Demo skills with a single question join a real skill, so they stop repeating.
update public.questions q set skill = f.new_skill
from (values
${Object.entries(SKILL_FOLDS).map(([from, to]) => `  (${text(from)}, ${text(to)})`).join(",\n")}
) as f(old_skill, new_skill)
where q.skill = f.old_skill;

-- Curated questions that had no skill never counted toward progress.
update public.questions q set skill = t.skill
from (values
${SKILL_TAGS.map((t) => `  (${t.map(text).join(", ")})`).join(",\n")}
) as t(subject_id, grade, prompt, skill)
where q.skill is null and q.subject_id = t.subject_id and q.grade = t.grade and q.prompt = t.prompt;

-- New questions. Running this twice adds nothing the second time.
with incoming as (
  select * from jsonb_to_recordset(${json(rows)})
  as q(subject_id text, grade text, difficulty integer, skill text, standard text, prompt text,
    explanation text, xp integer, kind text, payload jsonb, answer jsonb, choices jsonb, answer_index integer)
)
insert into public.questions(subject_id, grade, difficulty, skill, standard, prompt, explanation, xp, kind, payload, answer, choices, answer_index)
select q.subject_id, q.grade, q.difficulty, q.skill, q.standard, q.prompt, q.explanation, q.xp, q.kind, q.payload, q.answer, q.choices, q.answer_index
from incoming q
where not exists (
  select 1 from public.questions e
  where e.subject_id = q.subject_id and e.grade = q.grade and e.prompt = q.prompt and e.payload is not distinct from q.payload and e.choices is not distinct from q.choices
);
`;
}

/** Reads the rows of a generated questions.sql file, in order. */
export function readBank(path) {
  const row = /^ {2}\('(\w+)', '(\w+)', (\d+), (?:'([^']*)'|NULL), (?:'[^']*'|NULL), '((?:[^']|'')*)', '((?:[^']|'')*)', (\d+), '((?:[^']|'')*)', \d+\)/;
  const plain = (s) => s.replaceAll("''", "'");
  return readFileSync(path, "utf8").split("\n").filter((l) => l.startsWith("  ('")).map((line) => {
    const m = line.match(row);
    if (!m) throw new Error(`Cannot read row: ${line.slice(0, 100)}`);
    return { subject_id: m[1], grade: m[2], skill: m[4], prompt: plain(m[5]), choices: JSON.parse(plain(m[6])), answer_index: Number(m[7]), explanation: plain(m[8]) };
  });
}

export function correctionRows(before, after) {
  if (before.length !== after.length) throw new Error("Question files no longer line up row by row");
  return before.flatMap((old, i) => {
    const now = after[i];
    if (JSON.stringify(old) === JSON.stringify(now)) return [];
    if (["subject_id", "grade", "skill"].some((k) => old[k] !== now[k])) throw new Error(`Row ${i} is a different question`);
    return [{ subject_id: old.subject_id, grade: old.grade, old_prompt: old.prompt, old_choices: old.choices, prompt: now.prompt, choices: now.choices, answer_index: now.answer_index, explanation: now.explanation }];
  });
}

// Questions that are only in the live database, from before the seed files existed.
export const LIVE_ONLY_CORRECTIONS = [
  { subject_id: "math", grade: "2", old_prompt: "Which number is odd?", old_choices: ["14", "15", "12", "13"], prompt: "Which number is odd?", choices: ["14", "16", "12", "13"], answer_index: 3, explanation: "13 is odd." },
];

function correctionSQL(rows) {
  return `-- Correct existing questions in place. IDs, attempts, and past marks do not change.
with fixed as (
  select * from jsonb_to_recordset(${json(rows)})
  as c(subject_id text, grade text, old_prompt text, old_choices jsonb, prompt text, choices jsonb, answer_index integer, explanation text)
)
update public.questions q
set prompt = c.prompt, choices = c.choices, answer_index = c.answer_index, explanation = c.explanation
from fixed c
where q.subject_id = c.subject_id and q.grade = c.grade and q.prompt = c.old_prompt and q.choices = c.old_choices;

`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (name) => { const at = process.argv.indexOf(name); return at < 0 ? null : process.argv[at + 1]; };
  const head = "-- GENERATED by scripts/generate-question-upgrade.mjs. Do not edit by hand.\n-- Run npm run validate:question-upgrade before publishing.\n\n";
  const rows = questionUpgradeRows();
  writeFileSync("supabase/seeds/question-upgrade.sql", head + questionUpgradeSQL(rows));
  console.log(`Wrote ${rows.length} new questions.`);
  const migration = arg("--migration");
  if (migration) {
    if (!/^supabase\/migrations\/\d{14}_question_upgrade\.sql$/.test(migration)) throw new Error("Use a new supabase/migrations/<stamp>_question_upgrade.sql path");
    const fixes = [...correctionRows(readBank(arg("--previous")), readBank("supabase/seeds/questions.sql")), ...LIVE_ONLY_CORRECTIONS];
    writeFileSync(migration, head + correctionSQL(fixes) + questionUpgradeSQL(rows));
    console.log(`Wrote ${migration} with ${fixes.length} corrections.`);
  }
}
