import type { CoachPicture, CoachStep } from "./types";

type Ask = { prompt: string; picked: string | null; correct: string; choices: string[]; grade: string; skill: string };
export type WordPlan = { slip: string | null; steps: CoachStep[] };
const lines = (...text: string[]): CoachPicture => ({ kind: "lines", lines: text });
const step = (say: string, show?: CoachPicture): CoachStep => ({ say, show });
const plan = (slip: string | null, ...steps: CoachStep[]): WordPlan => ({ slip, steps });
type Rule = [RegExp, (m: string[], q: Ask) => WordPlan];

const OPPOSITE: Rule[1] = ([, word], q) => plan(null,
  step("Opposites are as far apart as they can be, like hot and cold, or day and night.", lines("hot, cold", "day, night")),
  step(`Say it like this: "It is not ${word}. It is ___." Try each word in the blank.${q.picked ? ` Does "${q.picked}" mean the opposite?` : ""}`, lines(`not ${word}`, "It is ___.")));
const SAME: Rule[1] = ([, word], q) => plan(null,
  step("These words mean almost the same thing, so one can take the other's place. Big and large are like that.", lines("a big dog", "a large dog")),
  step(`Think of a sentence with "${word}". Now put each word in its place. Which one keeps the meaning?${q.picked ? ` "${q.picked}" would change it.` : ""}`, lines(word, "___")));

const FIGURES = step("Ask what the sentence is doing.", lines("Simile: compares with like or as", "Metaphor: says one thing is another", "Personification: a thing acts like a person", "Hyperbole: stretches the truth a lot"));

/** Ways to work out a word question, for the patterns that come up most. */
const RULES: Rule[] = [
  [/^The (?:opposite|antonym(?: \(opposite\))?) of ["“]([^"”]+)["”] is/, OPPOSITE],
  [/an antonym for ["“]([^"”]+)["”]/, OPPOSITE],
  [/(?:means almost the same as|a synonym for|closest in meaning to) ["“]([^"”]+)["”]/, SAME],
  [/^Which word rhymes with ["“]([^"”]+)["”]/, ([, word], q) => plan(q.picked ? `Say "${word}" and "${q.picked}" out loud. They don't end with the same sound.` : null,
    step("Rhyming words sound the same at the end, like hop and top.", lines("hop", "top")),
    step(`Say "${word}" slowly. Listen to the end of it. Now say each choice. Which one ends the same way?`, lines(word)))],
  [/^Which word starts with the \/(\w+)\/ sound/, ([, sound], q) => plan(q.picked ? `Say "${q.picked}" slowly. It does not start with the ${sound} sound.` : null,
    step(`Say each word slowly. Stretch out the very first sound.`, lines(...q.choices.filter((c) => c !== q.picked))),
    step(`Which one starts with the sound that the letter ${sound} makes?`, lines(sound)))],
  [/^Which word has a short ["“](\w)["”] sound/, ([, v], q) => {
    const like = { a: "cat", e: "bed", i: "pig", o: "dog", u: "cup" }[v] ?? "cat";
    return plan(null, step(`Say "${like}". Listen to the middle. That is the short ${v} sound.`, lines(like)), step(`Now say each word and listen to the middle. Which one sounds like the middle of "${like}"?`, lines(...q.choices.filter((c) => c !== q.picked))));
  }],
  [/^Which word has (\d) syllables?/, ([, n], q) => plan(null,
    step("A syllable is one beat in a word. Clap once for each beat: sun-set is 2 claps.", lines("sun · set", "2 claps")),
    step(`Say each word and clap the beats. Which word gets ${n} ${n === "1" ? "clap" : "claps"}?`, lines(...q.choices.filter((c) => c !== q.picked))))],
  [/^How many letters are in the word ["“]([a-z]+)["”]/i, ([, word]) => plan(null, step("Put your finger under the first letter. Move along and count each letter once. What is the last number you say?", lines([...word].join("   "))))],
  [/^Which word is a noun/, (_, q) => plan(null, step("A noun is a person, a place or a thing. Girl, park and shoe are nouns.", lines("person", "place", "thing")), step(`Try "the" in front of each word. A noun sounds right after it.${q.picked ? ` "The ${q.picked}" does not name anything.` : ""}`, lines("the ___")))],
  [/^Which word is a verb/, (_, q) => plan(null, step("A verb is an action. It is something you can do, like run or sing.", lines("run", "sing")), step(`Try each word here: "I can ___."${q.picked ? ` "I can ${q.picked}" does not work.` : ""} Which one does?`, lines("I can ___.")))],
  [/^Which word is an adjective/, () => plan(null, step("An adjective tells what something is like, such as tall, red or sleepy.", lines("a tall tree", "a red hat")), step("Try each word here: \"the ___ dog\". Which one tells what the dog is like?", lines("the ___ dog")))],
  [/^The prefix ["“]([\w-]+)["”] means/, ([, part]) => { const like: Record<string, string> = { "un-": "unhappy, unlocked", "re-": "redo, reread", "pre-": "preheat, preschool", "mis-": "misspell, mistake", "dis-": "disagree, dislike", "non-": "nonstop, nonfiction" }; return plan(null, step(`A prefix is a word part at the front. It changes the meaning of the word.`, lines(like[part] ?? part)), step(`Think of words that start with ${part}${like[part] ? `, like ${like[part].replace(", ", " and ")}` : ""}. What does that part do to the word?`, lines(like[part] ?? part))); }],
  [/^The suffix ["“]([\w-]+)["”] means/, ([, part]) => { const like: Record<string, string> = { "-ful": "joyful, colorful", "-less": "fearless, endless", "-er": "teacher, singer", "-est": "tallest, fastest", "-ly": "slowly, kindly", "-able": "washable, breakable", "-ness": "kindness, darkness" }; return plan(null, step(`A suffix is a word part at the end. It changes the meaning of the word.`, lines(like[part] ?? part)), step(`Think of words that end with ${part}${like[part] ? `, like ${like[part].replace(", ", " and ")}` : ""}. What does that part do to the word?`, lines(like[part] ?? part))); }],
  [/^Which contraction means ["“]([^"”]+)["”]/, ([, words]) => plan(null, step("A contraction squeezes two words into one. The little mark, the apostrophe, sits where letters were dropped.", lines("do not", "don't")), step(`Start with "${words}". Squeeze it together. Which choice has the same two words inside it?`, lines(words)))],
  [/^What is the plural of ["“]([^"”]+)["”]/, ([, word]) => plan(null, step("Plural means more than one. Most words just add s. Words that end in s, x, ch or sh add es.", lines("one cat, two cats", "one box, two boxes")), step(`Look at the end of "${word}". Then say it: "one ${word}, two ___."`, lines(`one ${word}`, "two ___")))],
  [/^Which word is spelled correctly/, (_, q) => plan(null, step("Cover the choices and say the word slowly. Listen for each part of it."), step("Now look at each spelling, one letter at a time. Which one looks like the word you have seen in books?", lines(...q.choices.filter((c) => c !== q.picked))))],
  [/(?:is an example of|This is an example of)/, () => plan(null, FIGURES, step("Look for a clue. Is there a like or as? Is a thing doing something only people do? Is it too big to be true?", FIGURES.show))],
  [/^Choose the correct word: .*___.*/, ([sentence], q) => {
    const set = q.choices.join(" ").toLowerCase();
    const guide = /\btwo\b/.test(set) && /\btoo\b/.test(set) ? ["two = the number 2", "too = also, or more than enough", "to = toward, or before an action"]
      : /they['’]re/.test(set) ? ["they're = they are", "their = belongs to them", "there = in that place"]
      : /you['’]re/.test(set) ? ["you're = you are", "your = belongs to you"]
      : /it['’]s/.test(set) ? ["it's = it is", "its = belongs to it"] : null;
    const blank = sentence.replace(/^Choose the correct word:\s*/, "");
    return guide ? plan(null, step("These words sound alike, but each one has its own job.", lines(...guide)), step("Read the sentence again. What does the missing word need to mean?", lines(blank, ...guide)))
      : plan(null, step("Read the sentence out loud with each word in the blank. Listen for the one that sounds right and makes sense.", lines(blank)));
  }],
  [/^(?:Fill in the blank: |Which word finishes the sentence\? )(.+)/, ([, sentence]) => plan(null, step("Read the whole sentence, and say \"blank\" where the word is missing. What is the sentence about?", lines(sentence)), step("Now try each word in the blank. Which one sounds right and makes sense?", lines(sentence)))],
];

export function wordPlan(q: Ask): WordPlan | null {
  const prompt = q.prompt.replace(/\s+/g, " ").trim();
  for (const [pattern, build] of RULES) {
    const found = prompt.match(pattern);
    if (found) return build(found, q);
  }
  return null;
}

const COMMON = new Set("the a an and or but of to in on at for with from by is are was were be been it its this that these those he she they them his her their you your we our i as not no so then than when what which who how why where do does did has have had will would can could there here because about into out up down over just all one two most more very after before".split(" "));
const stems = (text: string) => new Set((text.toLowerCase().match(/[a-z0-9’']+/g) ?? []).filter((w) => w.length > 2 && !COMMON.has(w)).map((w) => w.replace(/['’]s$/, "").replace(/(?:ing|ed|es|s)$/, "")));

/**
 * The sentence of a passage that holds the clue: the one that shares the most
 * words with the answer and its explanation. Null when no sentence stands out.
 */
export function clueInPassage(passage: string, answer: string, explanation: string, question: string): CoachPicture | null {
  const sentences = passage.match(/[^.!?]+[.!?]+["”’']?\s*|[^.!?]+$/g);
  if (!sentences || sentences.length < 2) return null;
  const a = stems(answer), e = stems(explanation), q = stems(question);
  // Words that turn up in many sentences, like the main character's name, don't point anywhere.
  const seen = new Map<string, number>();
  for (const s of sentences) for (const w of stems(s)) seen.set(w, (seen.get(w) ?? 0) + 1);
  const scores = sentences.map((s) => [...stems(s)].reduce((n, w) => n + ((a.has(w) ? 2 : 0) + (e.has(w) ? 1.5 : 0) + (q.has(w) ? 0.5 : 0)) / (seen.get(w) ?? 1), 0));
  const best = Math.max(...scores);
  const at = scores.indexOf(best);
  if (best < 2 || scores.filter((s) => s > best * 0.85).length > 1) return null;
  return { kind: "passage", before: sentences.slice(0, at).join(""), key: sentences[at].trim(), after: sentences.slice(at + 1).join("") };
}

/** Whether a skill's general tip says something about this answer. */
export function related(tip: string, answer: string, explanation: string): boolean {
  const t = stems(tip);
  return [...stems(answer)].some((w) => t.has(w)) || [...stems(explanation)].filter((w) => t.has(w)).length > 1;
}
