import { pictureName } from "../../src/lib/prek.ts";

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
export const NUMBER = (n, start = false) => (start ? WORDS[n][0].toUpperCase() + WORDS[n].slice(1) : WORDS[n]);
/** What to call a picture: many("🐥") is "chicks", many("🐥", 1) is "chick". */
export function many(emoji, n = 2) {
  const name = pictureName(emoji);
  if (!name) throw new Error(`No name for ${emoji}`);
  return n === 1 ? name.one : name.many;
}
export const a = (word) => `${/^[aeiou]/i.test(word) && !/^(uni|one)/i.test(word) ? "an" : "a"} ${word}`;
/** One question. The first choice is right; the generator moves it. `art` holds drawings for payload.prek. */
export function row(subject, skill, level, prompt, choices, why, art) {
  return { subject, skill, level, prompt, choices: choices.map(String), why, art };
}
