// Builds the bigger question bank from scripts/bigger-bank/*, for skills where a child
// would run out of questions and meet old ones again.
//
//   node scripts/generate-bigger-bank.mjs [--migration supabase/migrations/<stamp>_bigger_bank.sql]
//
// Rows are only added. Running the SQL twice adds nothing the second time.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { observationNarration } from "../src/lib/science-observation.ts";
import { bankBefore, buildMorePractice } from "./generate-more-practice.mjs";
import { mathRows } from "./bigger-bank/math.mjs";
import { OBSERVATIONS } from "./bigger-bank/observations.mjs";
import { BIGGER_PREK } from "./bigger-bank/prek.mjs";
import { READING_35 } from "./bigger-bank/reading-35.mjs";
import { READING_K2 } from "./bigger-bank/reading-k2.mjs";
import { SCIENCE } from "./bigger-bank/science.mjs";
import { CIVICS_ECONOMICS } from "./bigger-bank/social-civ-econ.mjs";
import { GEOGRAPHY_HISTORY } from "./bigger-bank/social-geo-hist.mjs";

// Broad B.E.S.T. strand tags, as elsewhere in the bank. Science and social studies have none.
const READING_STANDARDS = {
  "K.sight": "ELA.K.F.1", "K.story": "ELA.K.R.1", "K.sound": "ELA.K.F.1", "K.print": "ELA.K.F.1",
  "1.phon": "ELA.1.F.1", "1.cloze": "ELA.1.F.1", "1.vocab": "ELA.1.V.1", "1.grammar": "ELA.1.C.3", "1.read": "ELA.1.R.1",
  "2.foundation": "ELA.2.F.1", "2.vocab": "ELA.2.V.1", "2.grammar": "ELA.2.C.3", "2.main": "ELA.2.R.2", "2.perspective": "ELA.2.R.1.3",
  "3.vocab": "ELA.3.V.1", "3.fig": "ELA.3.R.3", "3.grammar": "ELA.3.C.3", "3.main": "ELA.3.R.2", "3.detail": "ELA.3.R.2.2", "3.perspective": "ELA.3.R.1.3",
  "4.theme": "ELA.4.R.1", "4.purpose": "ELA.4.R.2", "4.vocab": "ELA.4.V.1", "4.grammar": "ELA.4.C.3",
  "5.infer": "ELA.5.R.2", "5.vocab": "ELA.5.V.1", "5.fig": "ELA.5.R.3", "5.grammar": "ELA.5.C.3", "5.perspective": "ELA.5.R.1.3",
};
const SOCIAL = { civ: "civics", econ: "economics", geo: "geography", hist: "history" };
const gradeOf = (skill) => skill.split(".").find((part) => /^(?:K|[1-5])$/.test(part));

/** Reads "# skill" headers and "level | passage | question | right | wrong | wrong | wrong | why" lines. */
function written(source, subject) {
  let skill;
  return source.trim().split("\n").flatMap((line) => {
    if (line.startsWith("# ")) { skill = line.slice(2).trim(); return []; }
    if (!line.trim()) return [];
    const parts = line.split("|").map((x) => x.trim());
    if (parts.length !== 8 || !skill) throw new Error(`Needs 8 parts, has ${parts.length}: ${line}`);
    const [level, passage, question, right, w1, w2, w3, why] = parts;
    return [{ subject: subject ?? SOCIAL[skill.split(".")[0]], skill, level: +level, standard: READING_STANDARDS[skill] ?? null, prompt: passage ? `Read: "${passage}" ${question}` : question, choices: [right, w1, w2, w3], why }];
  });
}

const observations = () => OBSERVATIONS.flatMap(([grade, level, observation, questions]) => questions.map(([question, choices, why]) => ({
  subject: "science", skill: `${grade}.observation`, level, standard: null, prompt: `${observationNarration(observation)} Question: ${question}`, choices, why, payload: { observation, observationQuestion: question },
})));

/** Puts the right answer in each place equally often, and turns the wrong ones around it. */
function placed(list, i) {
  const n = list.length, at = (i * (n === 4 ? 7 : 1) + Math.floor(i / n)) % n;
  const [right, ...wrong] = list, turn = i % wrong.length;
  const out = [...wrong.slice(turn), ...wrong.slice(0, turn)];
  out.splice(at, 0, right);
  return { out, at };
}

export function biggerBankRows() {
  const math = [...bankBefore(), ...buildMorePractice()];
  const items = [
    ...written(READING_K2, "reading"), ...written(READING_35, "reading"), ...written(SCIENCE, "science"), ...observations(),
    ...written(CIVICS_ECONOMICS), ...written(GEOGRAPHY_HISTORY), ...mathRows(new Set(math.map((q) => `${q.grade}|${q.prompt}`))),
  ];
  const rows = items.map((q, i) => {
    const { out, at } = placed(q.choices, i);
    return { subject_id: q.subject, grade: gradeOf(q.skill), difficulty: q.level, skill: q.skill, standard: q.standard, prompt: q.prompt, explanation: q.why, xp: q.level === 3 ? 15 : 10, kind: "mcq", payload: q.payload ?? null, answer: null, choices: out, answer_index: at };
  });
  BIGGER_PREK.forEach((q, i) => {
    const { out, at } = placed(q.choices, i);
    const payload = q.art?.pictures ? { prek: { pictures: placed(q.art.pictures, i).out } } : null;
    rows.push({ subject_id: q.subject, grade: "PK", difficulty: q.level, skill: q.skill, standard: null, prompt: q.prompt, explanation: q.why, xp: q.level === 3 ? 15 : 10, kind: "mcq", payload, answer: null, choices: out, answer_index: at });
  });
  return rows;
}
export function biggerBankSQL(rows) {
  const body = `[\n${rows.map((r) => `  ${JSON.stringify(r)}`).join(",\n")}\n]`;
  if (body.includes("$bigger$")) throw new Error("Invalid content delimiter");
  // Short prompts such as "Which sentence is right?" repeat with other choices, so choices count too.
  return `-- GENERATED by scripts/generate-bigger-bank.mjs. Do not edit by hand.
-- Run npm run validate:bigger-bank before publishing.
-- Only adds questions: every existing question, answer and mark stays as it is.
with incoming as (
  select * from jsonb_to_recordset($bigger$${body}$bigger$::jsonb)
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
export const SEED = new URL("../supabase/seeds/bigger-bank.sql", import.meta.url);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rows = biggerBankRows(), sql = biggerBankSQL(rows);
  writeFileSync(SEED, sql);
  const at = process.argv.indexOf("--migration");
  if (at > 0) {
    const path = process.argv[at + 1];
    if (!/^supabase\/migrations\/\d{14}_bigger_bank\.sql$/.test(path)) throw new Error("Use a new supabase/migrations/<stamp>_bigger_bank.sql path");
    writeFileSync(path, sql);
  }
  console.log(`Wrote ${rows.length} new questions.`);
}
