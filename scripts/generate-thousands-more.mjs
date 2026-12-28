// Builds the third and largest batch of extra practice questions, Pre-K to grade 5, all subjects.
// The content is in scripts/thousands-more. Reading, science and social studies were written by
// hand for what each grade is taught. Math answers are worked out from each story's numbers.
//
// Run:  npm run generate:thousands-more        (add -- --migration <path> for a new migration)
// Then: npm run validate:thousands-more
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { observationNarration } from "../src/lib/science-observation.ts";
import { ALREADY_ASKED } from "./thousands-more/already-asked.mjs";
import { expand } from "./thousands-more/expand.mjs";
import { frames } from "./thousands-more/frames.mjs";
import { MATH_35 } from "./thousands-more/math-35.mjs";
import { MATH_K2 } from "./thousands-more/math-k2.mjs";
import { MORE_OBSERVATIONS } from "./thousands-more/observations.mjs";
import { PREK_MORE } from "./thousands-more/prek.mjs";
import { READING_35_MORE } from "./thousands-more/reading-35.mjs";
import { READING_K2_MORE } from "./thousands-more/reading-k2.mjs";
import { SCIENCE_MORE } from "./thousands-more/science.mjs";
import { SOCIAL_35 } from "./thousands-more/social-35.mjs";
import { SOCIAL_K2 } from "./thousands-more/social-k2.mjs";

const STANDARDS = {
  "K.sight": "ELA.K.F.1", "K.story": "ELA.K.R.1", "K.sound": "ELA.K.F.1", "K.print": "ELA.K.F.1",
  "1.phon": "ELA.1.F.1", "1.cloze": "ELA.1.F.1", "1.vocab": "ELA.1.V.1", "1.grammar": "ELA.1.C.3", "1.read": "ELA.1.R.1",
  "2.foundation": "ELA.2.F.1", "2.vocab": "ELA.2.V.1", "2.grammar": "ELA.2.C.3", "2.main": "ELA.2.R.2", "2.perspective": "ELA.2.R.1.3",
  "3.vocab": "ELA.3.V.1", "3.fig": "ELA.3.R.3", "3.grammar": "ELA.3.C.3", "3.main": "ELA.3.R.2", "3.detail": "ELA.3.R.2.2", "3.perspective": "ELA.3.R.1.3",
  "4.theme": "ELA.4.R.1", "4.purpose": "ELA.4.R.2", "4.vocab": "ELA.4.V.1", "4.grammar": "ELA.4.C.3",
  "5.infer": "ELA.5.R.2", "5.vocab": "ELA.5.V.1", "5.fig": "ELA.5.R.3", "5.grammar": "ELA.5.C.3", "5.perspective": "ELA.5.R.1.3",
  "K.addsub": "MA.K.AR.1", "K.compare": "MA.K.NSO.2", "K.count": "MA.K.NSO.1", "K.measure": "MA.K.M.1", "K.shape": "MA.K.GR.1", "K.tens": "MA.K.NSO.2",
  "1.addsub": "MA.1.NSO.2", "1.compare": "MA.1.NSO.1", "1.measure": "MA.1.M.1", "1.money": "MA.1.M.2", "1.place": "MA.1.NSO.1", "1.shape": "MA.1.GR.1", "1.time": "MA.1.M.2",
  "2.addsub": "MA.2.NSO.2", "2.data": "MA.2.DP.1", "2.frac": "MA.2.FR.1", "2.measure": "MA.2.M.1", "2.money": "MA.2.M.2", "2.numberline": "MA.2.NSO.2", "2.place": "MA.2.NSO.1", "2.shape": "MA.2.GR.1", "2.skip": "MA.2.AR.3", "2.time": "MA.2.M.2",
  "3.area": "MA.3.GR.2", "3.data": "MA.3.DP.1", "3.frac": "MA.3.FR.2", "3.muldiv": "MA.3.NSO.2", "3.perim": "MA.3.GR.2", "3.round": "MA.3.NSO.1", "3.shape": "MA.3.GR.1", "3.time": "MA.3.M.2", "3.word": "MA.3.AR.1",
  "4.angle": "MA.4.GR.1", "4.convert": "MA.4.M.1", "4.dec": "MA.4.FR.1", "4.div": "MA.4.NSO.2", "4.factor": "MA.4.AR.3", "4.frac": "MA.4.FR.1", "4.fracadd": "MA.4.FR.2", "4.mul": "MA.4.NSO.2", "4.pattern": "MA.4.AR.3", "4.place": "MA.4.NSO.1",
  "5.convert": "MA.5.M.1", "5.coord": "MA.5.GR.4", "5.data": "MA.5.DP.1", "5.dec": "MA.5.NSO.2", "5.decmul": "MA.5.NSO.2", "5.frac": "MA.5.FR.2", "5.fracmul": "MA.5.FR.2", "5.order": "MA.5.AR.2", "5.shape": "MA.5.GR.1", "5.volume": "MA.5.GR.3",
};
const SOCIAL = { civ: "civics", econ: "economics", geo: "geography", hist: "history" };
const gradeOf = (skill) => skill.split(".").find((part) => /^(?:K|[1-5])$/.test(part));

/** Puts the right answer in each place equally often, and turns the wrong ones around it. */
function placed(list, i) {
  const n = list.length, at = (i * (n === 4 ? 7 : 1) + Math.floor(i / n)) % n;
  const [right, ...wrong] = list, turn = i % wrong.length;
  const out = [...wrong.slice(turn), ...wrong.slice(0, turn)];
  out.splice(at, 0, right);
  return { out, at };
}

export function thousandsMoreRows() {
  const from = (items, subject) => items.map((q) => ({
    subject: subject ?? SOCIAL[q.skill.split(".")[0]], skill: q.skill, level: q.level, why: q.why, choices: q.choices, frame: q.frame,
    prompt: q.passage ? `Read: "${q.passage}" ${q.question}` : q.question,
  }));
  const observations = MORE_OBSERVATIONS.flatMap(([grade, level, observation, questions]) => questions.map(([question, choices, why]) => ({
    subject: "science", skill: `${grade}.observation`, level, choices, why,
    prompt: `${observationNarration(observation)} Question: ${question}`, payload: { observation, observationQuestion: question },
  })));
  const rows = [
    ...from(expand(SOCIAL_K2)), ...from(expand(SOCIAL_35)), ...from(expand(SCIENCE_MORE), "science"), ...observations,
    ...from(expand(READING_K2_MORE), "reading"), ...from(expand(READING_35_MORE), "reading"),
    ...from(frames(MATH_K2), "math"), ...from(frames(MATH_35), "math"),
  ].filter((q) => !ALREADY_ASKED.has(`${q.skill} | ${q.prompt} | ${q.choices[0]}`)).map((q, i) => {
    const { out, at } = placed(q.choices, i);
    return { subject_id: q.subject, grade: gradeOf(q.skill), difficulty: q.level, skill: q.skill, standard: STANDARDS[q.skill] ?? null, prompt: q.prompt, explanation: q.why, xp: q.level === 3 ? 15 : 10, kind: "mcq", payload: q.payload ?? null, answer: null, choices: out, answer_index: at };
  });
  PREK_MORE.forEach((q, i) => {
    const { out, at } = placed(q.choices, i);
    rows.push({ subject_id: q.subject, grade: "PK", difficulty: q.level, skill: q.skill, standard: null, prompt: q.prompt, explanation: q.why, xp: q.level === 3 ? 15 : 10, kind: "mcq", payload: q.art ? { prek: q.art } : null, answer: null, choices: out, answer_index: at });
  });
  return rows;
}

export function thousandsMoreSQL(rows) {
  const body = `[\n${rows.map((r) => `  ${JSON.stringify(r)}`).join(",\n")}\n]`;
  if (body.includes("$more$")) throw new Error("Invalid content delimiter");
  // Short prompts such as "Which sentence is right?" repeat with other choices, so choices count too.
  return `-- GENERATED by scripts/generate-thousands-more.mjs. Do not edit by hand.
-- Run npm run validate:thousands-more before publishing.
-- Only adds questions: every existing question, answer and mark stays as it is.
with incoming as (
  select * from jsonb_to_recordset($more$${body}$more$::jsonb)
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
export const SEED = new URL("../supabase/seeds/thousands-more.sql", import.meta.url);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rows = thousandsMoreRows(), sql = thousandsMoreSQL(rows);
  writeFileSync(SEED, sql);
  const at = process.argv.indexOf("--migration");
  if (at > 0) {
    const path = process.argv[at + 1];
    if (!/^supabase\/migrations\/\d{14}_thousands_more\.sql$/.test(path)) throw new Error("Use a new supabase/migrations/<stamp>_thousands_more.sql path");
    writeFileSync(path, sql);
  }
  console.log(`Wrote ${rows.length} new questions.`);
}
