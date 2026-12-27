// Puts together mobile/www, the pages that ship inside the app and work with no
// internet: the offline practice screen, its questions, and the art, sounds and
// font it shares with the website.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { questionUpgradeRows, readBank } from "../../scripts/generate-question-upgrade.mjs";

const mobile = new URL("../", import.meta.url);
const root = new URL("../", mobile);
const www = new URL("www/", mobile);
const offline = new URL("offline/", www);
const path = (url) => fileURLToPath(url);

const GRADES = ["PK", "K", "1", "2", "3", "4", "5"];
const PER_SUBJECT = { math: 60, reading: 60, science: 40 };
/** Longer than this will not fit a small phone without scrolling. */
const LONGEST = 240;

const bank = [
  ...readBank(new URL("supabase/seeds/questions.sql", root)),
  ...questionUpgradeRows().filter((q) => q.kind === "mcq"),
].filter((q) => q.prompt.length <= LONGEST);

/** Take turns between skills, and spread the picks across each skill's questions. */
function pick(rows, count) {
  const skills = Map.groupBy(rows, (q) => q.skill);
  const queues = [...skills.values()].map((list) => {
    const step = Math.max(1, Math.floor(list.length / Math.ceil(count / skills.size)));
    return [...list.filter((_, i) => i % step === 0), ...list.filter((_, i) => i % step !== 0)];
  });
  const picked = [];
  for (let turn = 0; picked.length < count && queues.some((q) => turn < q.length); turn++)
    for (const queue of queues) if (turn < queue.length && picked.length < count) picked.push(queue[turn]);
  return picked;
}

const questions = {};
for (const grade of GRADES) {
  questions[grade] = {};
  for (const [subject, count] of Object.entries(PER_SUBJECT)) {
    const picked = pick(bank.filter((q) => q.grade === grade && q.subject_id === subject), count);
    if (picked.length < 8) throw new Error(`Only ${picked.length} ${subject} questions for grade ${grade}`);
    questions[grade][subject] = picked.map((q) => {
      if (!(q.answer_index in q.choices)) throw new Error(`No answer: ${q.prompt}`);
      return [q.prompt, q.choices, q.answer_index, q.explanation];
    });
  }
}

rmSync(www, { recursive: true, force: true });
mkdirSync(offline, { recursive: true });
cpSync(new URL("offline/", mobile), offline, { recursive: true });
const site = createRequire(import.meta.url)("../capacitor.config.js").server.url;
writeFileSync(new URL("data.js", offline), `window.SUNSHARP = ${JSON.stringify({ site, questions })};\n`);
for (const name of ["logo", "math", "reading", "science", "sun"]) cpSync(new URL(`src/assets/art/${name}.webp`, root), new URL(`${name}.webp`, offline));
for (const name of ["correct-1", "correct-2", "correct-3", "correct-4", "correct-5", "answer-retry", "round-win"]) cpSync(new URL(`public/sounds/${name}.wav`, root), new URL(`${name}.wav`, offline));
cpSync(new URL("node_modules/@fontsource-variable/lexend/files/lexend-latin-wght-normal.woff2", mobile), new URL("lexend.woff2", offline));
// Capacitor won't start unless its first pages also exist inside the app, even though it opens the website's.
const first = '<!doctype html><meta http-equiv="refresh" content="0;url=/offline/index.html">\n';
mkdirSync(new URL("welcome/", www));
for (const page of ["index.html", "welcome/index.html"]) writeFileSync(new URL(page, www), first);

const total = Object.values(questions).flatMap((g) => Object.values(g)).flat().length;
console.log(`Built ${path(www)} with ${total} offline questions, for ${site}`);
