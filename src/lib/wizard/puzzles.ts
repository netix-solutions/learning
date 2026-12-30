import type { Grade } from "../types";
import type { PuzzleKind } from "./spells";

/**
 * The locks on the books and chests. Every opening makes a new puzzle, made for the child's grade.
 * Nobody can lose: a miss gives a hint, and a second miss makes the puzzle smaller.
 */
export type RuneShape = "star" | "moon" | "sun" | "drop" | "leaf" | "heart" | "bolt" | "gem";
export type Rune = { shape: RuneShape; color: string; /** Quarter turns. */ turn?: number; /** How many of them. */ many?: number };
type Common = { /** What is asked, on the screen and aloud. */ ask: string; hint: string };
export type PatternPuzzle = Common & { kind: "pattern"; row: (Rune | null)[]; choices: Rune[]; right: number };
export type Bottle = { id: string; name: string; color: string; /** In parts of `unit`. */ worth: number; label?: string };
export type PotionPuzzle = Common & {
  kind: "potion"; bottles: Bottle[];
  /** So many of each, for the youngest. */
  recipe?: Record<string, number>;
  /** Or a sum to reach, exactly. */
  total?: number; totalLabel?: string; unit?: number;
  /** With this many scoops, when that is asked too. */
  scoops?: number;
  /** One way to do it, for the last hint. */
  way: string[];
};
export type ScalePuzzle = Common & {
  kind: "scale";
  /** What lies on each side: gems of an unknown weight and loose weights. */
  left: { gems: number; plus: number }; right: { gems: number; plus: number };
  /** Drawn as single pebbles instead of numbers. */
  pebbles: boolean;
  choices: number[]; answer: number;
};
export type NumberPuzzle = Common & { kind: "number"; dials: { clue: string; runes?: Rune[]; answer: number }[] };
export type PathPuzzle = Common & {
  kind: "path"; size: number; rocks: number[]; start: number; key: number | null; goal: number;
  /** How many steps the wizard may take. Null when there is no limit. */
  steps: number | null;
  way: number[];
};
export type WordPuzzle = Common & {
  kind: "word"; word: string; picture?: string; tiles: string[];
  /** What stands there already. */
  given: (string | null)[];
  /** Which letter each secret sign means. */
  code?: { sign: Rune; letter: string }[]; secret?: Rune[]; written?: string;
};
export type Puzzle = PatternPuzzle | PotionPuzzle | ScalePuzzle | NumberPuzzle | PathPuzzle | WordPuzzle;
export const LOCK_NAMES: Record<PuzzleKind, string> = { pattern: "Rune lock", potion: "Potion lock", scale: "Scale lock", number: "Number lock", path: "Path lock", word: "Word lock" };

type Random = () => number;
const LEVELS: Grade[] = ["PK", "K", "1", "2", "3", "4", "5"];
const COLORS = ["#f0476b", "#2f7bf0", "#f5a81c", "#3fae4a", "#8a4fe0", "#1aa7b0"];
const COLOR_NAMES: Record<string, string> = { "#f0476b": "red", "#2f7bf0": "blue", "#f5a81c": "yellow", "#3fae4a": "green", "#8a4fe0": "purple", "#1aa7b0": "teal" };
const SHAPES: RuneShape[] = ["star", "moon", "sun", "drop", "leaf", "heart", "bolt", "gem"];

/** The same seed makes the same puzzle, which is how they are checked. */
export function seeded(seed: number): Random {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const int = (r: Random, low: number, high: number) => low + Math.floor(r() * (high - low + 1));
const pick = <T,>(r: Random, list: readonly T[]) => list[Math.floor(r() * list.length)];
export const mix = <T,>(r: Random, list: readonly T[]) => { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [out[i], out[k]] = [out[k], out[i]]; } return out; };
export const sameRune = (a: Rune, b: Rune) => a.shape === b.shape && a.color === b.color && (a.turn ?? 0) === (b.turn ?? 0) && (a.many ?? 1) === (b.many ?? 1);

export function makePuzzle(kind: PuzzleKind, grade: Grade, random: Random = Math.random): Puzzle {
  const level = LEVELS.indexOf(grade);
  return { pattern, potion, scale, number, path, word }[kind](level, random);
}

/* ---- What comes next ---- */
function pattern(level: number, r: Random): PatternPuzzle {
  const [colors, shapes] = [mix(r, COLORS), mix(r, SHAPES.filter((s) => level > 3 ? s === "leaf" || s === "moon" || s === "bolt" || s === "drop" : true))];
  const plain = (i: number): Rune => ({ shape: shapes[i], color: colors[i] });
  let at: (i: number) => Rune;
  let long: number;
  let hint: string;
  let others: Rune[];
  if (level <= 1) {
    const unit = level === 0 ? pick(r, [[0, 1], [0, 1], [0, 0, 1]]) : pick(r, [[0, 0, 1], [0, 1, 1], [0, 1, 2], [0, 1, 2]]);
    at = (i) => plain(unit[i % unit.length]);
    long = unit.length === 2 ? 5 : 7;
    hint = "Say the runes out loud, one by one. Then say what comes next.";
    others = [0, 1, 2].map(plain);
  } else if (level <= 3) {
    // Shapes and colors go around on their own, one in twos and one in threes.
    const swap = r() < 0.5;
    at = (i) => ({ shape: shapes[i % (swap ? 3 : 2)], color: colors[i % (swap ? 2 : 3)] });
    long = 7;
    hint = "Look only at the shapes first. Then look only at the colors.";
    others = [0, 1, 2, 3, 4, 5].map(at);
  } else if (level === 4) {
    // One rune that turns, and a color that goes around.
    const back = r() < 0.5 ? 1 : 3;
    at = (i) => ({ shape: shapes[0], color: colors[i % 3], turn: (i * back) % 4 });
    long = 7;
    hint = "The rune turns a little each time. The color changes too.";
    others = [0, 1, 2].flatMap((c) => [0, 1, 2, 3].map((turn) => ({ shape: shapes[0], color: colors[c], turn })));
  } else {
    const back = r() < 0.5 ? 1 : 3;
    at = (i) => ({ shape: shapes[i % 2], color: colors[i % 3], turn: (i * back) % 4 });
    long = 7;
    hint = "Three things change: the shape, the color and the way it points. Take them one at a time.";
    others = [0, 1].flatMap((s) => [0, 1, 2].flatMap((c) => [0, 1, 2, 3].map((turn) => ({ shape: shapes[s], color: colors[c], turn }))));
  }
  const right = at(long);
  // The rune may be missing from the middle once a child knows how patterns go.
  const gap = level >= 2 && r() < 0.35 ? int(r, 3, long - 1) : long;
  const row = Array.from({ length: long + 1 }, (_, i) => (i === gap ? null : at(i)));
  const answer = gap === long ? right : at(gap);
  // Close ones first: they differ in one thing.
  const apart = (a: Rune) => Number(a.shape !== answer.shape) + Number(a.color !== answer.color) + Number((a.turn ?? 0) !== (answer.turn ?? 0));
  const wrong = mix(r, others.filter((rune, i) => apart(rune) > 0 && others.findIndex((o) => sameRune(o, rune)) === i)).sort((a, b) => apart(a) - apart(b)).slice(0, level === 0 ? 1 : level < 4 ? 2 : 3);
  const choices = mix(r, [answer, ...wrong]);
  return { kind: "pattern", ask: gap === long ? "Which rune comes next?" : "Which rune is missing?", hint, row, choices, right: choices.indexOf(answer) };
}

/* ---- Brew exactly this ---- */
const HERBS = [["star", "Star dust", "#f5a81c"], ["moss", "Moss", "#3fae4a"], ["berry", "Berry juice", "#e0457b"], ["dew", "Moon dew", "#3f8df0"], ["smoke", "Violet smoke", "#8a4fe0"]] as const;
function potion(level: number, r: Random): PotionPuzzle {
  const herbs = mix(r, HERBS);
  const bottle = (i: number, worth: number, label?: string): Bottle => ({ id: herbs[i][0], name: herbs[i][1], color: herbs[i][2], worth, label });
  if (level <= 1) {
    const kinds = level === 0 ? 2 : 3;
    const recipe = Object.fromEntries(Array.from({ length: kinds }, (_, i) => [herbs[i][0], level === 0 ? int(r, 1, 3) : int(r, 1, 4)]));
    return { kind: "potion", ask: "Make the potion from the recipe.", hint: "Count the drops in the recipe. Then count the drops in the pot.", bottles: mix(r, Array.from({ length: kinds + (level === 0 ? 0 : 1) }, (_, i) => bottle(i, 1))), recipe, way: Object.entries(recipe).flatMap(([id, n]) => Array(n).fill(id)) };
  }
  const build = (worths: number[], scoops: number, exact: boolean, unit = 1, label?: (n: number) => string): PotionPuzzle => {
    const bottles = worths.map((worth, i) => bottle(i, worth, label?.(worth)));
    // Every bottle is used where that fits, so that one bottle alone is not the whole answer.
    const way = mix(r, Array.from({ length: scoops }, (_, i) => bottles[i < bottles.length ? i : int(r, 0, bottles.length - 1)]));
    const total = way.reduce((sum, b) => sum + b.worth, 0);
    const name = label ? label(total) : String(total);
    return {
      kind: "potion", ask: exact ? `Use ${scoops} scoops to make exactly ${name}.` : `Fill the pot to exactly ${name}.`,
      hint: exact ? "Start with the big bottles. If there is too much, swap one for a smaller bottle." : "Start with the biggest bottle that fits. See what is still missing.",
      bottles, total, totalLabel: name, unit, scoops: exact ? scoops : undefined, way: way.map((b) => b.id),
    };
  };
  if (level === 2) return build(pick(r, [[1, 2, 5], [2, 3, 5], [1, 3, 4]]), 4, false);
  if (level === 3) return build(pick(r, [[2, 5, 10], [5, 10, 20], [1, 10, 25]]), int(r, 4, 5), false);
  if (level === 4) return build(pick(r, [[3, 4, 7], [4, 6, 9], [3, 5, 8]]), 5, true);
  if (level === 5) return build(pick(r, [[6, 7, 9], [4, 9, 12], [7, 8, 12]]), 5, true);
  // Quarters: a half is two of them.
  const parts = (n: number) => { const whole = Math.floor(n / 4); const rest = ["", "¼", "½", "¾"][n % 4]; return whole ? `${whole}${rest}` : rest || "0"; };
  return build(pick(r, [[1, 2, 6], [1, 3, 4], [2, 3, 5]]), 5, true, 4, parts);
}

/* ---- Make it level ---- */
function scale(level: number, r: Random): ScalePuzzle {
  let [gem, left, right] = [0, { gems: 1, plus: 0 }, { gems: 0, plus: 0 }];
  if (level === 0) gem = int(r, 1, 4);
  else if (level === 1) { gem = int(r, 1, 5); left = { gems: 1, plus: int(r, 1, 4) }; }
  else if (level === 2) { gem = int(r, 2, 9); left = { gems: 1, plus: int(r, 2, 10) }; }
  else if (level === 3) { gem = int(r, 6, 40); left = { gems: 1, plus: int(r, 11, 45) }; }
  else if (level === 4) { gem = int(r, 3, 12); left = { gems: int(r, 2, 6), plus: 0 }; }
  else if (level === 5) { gem = int(r, 3, 12); left = { gems: int(r, 2, 5), plus: int(r, 2, 15) }; }
  else { gem = int(r, 3, 12); left = { gems: int(r, 3, 4), plus: int(r, 1, 9) }; right = { gems: 1, plus: 0 }; }
  right = { gems: right.gems, plus: (left.gems - right.gems) * gem + left.plus };
  const near = level < 2 ? [gem - 1, gem + 1, gem + 2, gem - 2] : level === 3 ? [gem - 10, gem + 10, gem + 1, gem - 1, gem + 2] : [gem - 1, gem + 1, gem + 2, gem - 2, gem + 3];
  const choices = mix(r, [gem, ...mix(r, near.filter((n) => n > 0)).slice(0, level === 0 ? 2 : 3)]);
  return {
    kind: "scale", left, right, pebbles: level <= 1, choices, answer: choices.indexOf(gem),
    ask: level === 0 ? "How many pebbles make the scale level?" : level < 2 ? "How many pebbles are in the bag?" : left.gems > 1 ? "Each gem weighs the same. How heavy is one gem?" : "The scale is level. How heavy is the gem?",
    hint: level === 0 ? "Count the pebbles on the other side." : level < 4 ? "Both sides are the same. Take the loose weights away from both sides."
      : right.gems ? "Take one gem off both sides. Then take the loose weight away too." : left.plus ? "Take the loose weight away first. Then share the rest between the gems." : "Share the weight between the gems.",
  };
}

/* ---- Turn the dials ---- */
function number(level: number, r: Random): NumberPuzzle {
  const [colors, shapes] = [mix(r, COLORS), mix(r, SHAPES)];
  const many = (n: number, k: number): Rune[] => Array.from({ length: n }, () => ({ shape: shapes[k], color: colors[k] }));
  const digit = (low = 1) => int(r, low, 9);
  if (level <= 1) {
    const names: Record<RuneShape, string> = { star: "stars", moon: "moons", sun: "suns", drop: "drops", leaf: "leaves", heart: "hearts", bolt: "bolts", gem: "gems" };
    const dials = [0, 1].slice(0, level === 0 ? 1 : 2).map((k) => { const n = level === 0 ? int(r, 1, 5) : int(r, 2, 9); return { clue: `How many ${names[shapes[k]]}?`, runes: many(n, k), answer: n }; });
    return { kind: "number", ask: level === 0 ? "Count, and turn the dial to the number." : "Count, and turn each dial to its number.", hint: "Touch each one while you count.", dials };
  }
  const made: ((n: number) => string)[] = level === 2 ? [
    (n) => (n > 1 ? ((a) => `${a} + ${n - a}`)(int(r, 1, n - 1)) : "1 + 0"), (n) => ((a) => `${n + a} − ${a}`)(int(r, 1, 6)), (n) => `One more than ${n - 1}`, (n) => `One less than ${n + 1}`,
  ] : level === 3 ? [
    (n) => ((a) => `${n + a} − ${a}`)(int(r, 5, 18)), (n) => ((t) => `The tens in ${n}${t}`)(int(r, 0, 9)), (n) => ((t) => `The ones in ${t}${n}`)(int(r, 1, 9)), (n) => `Ten less than ${n + 10}`,
  ] : level === 4 ? [
    (n) => ((a) => `${n * a} ÷ ${a}`)(int(r, 2, 9)), (n) => ((a) => `? × ${a} = ${n * a}`)(int(r, 2, 9)), (n) => ((a) => `${n + a * 5} − ${a * 5}`)(int(r, 4, 16)),
  ] : level === 5 ? [
    (n) => ((a) => `${n * a} ÷ ${a}`)(int(r, 6, 12)), (n) => ((a, b) => `${a} × ${b} − ${a * b - n}`)(int(r, 4, 9), int(r, 4, 9)), (n) => ((a) => `The hundreds in ${int(r, 1, 9)},${n}${a}${int(r, 0, 9)}`)(int(r, 0, 9)),
  ] : [
    (n) => ((a) => `(? + ${a}) × 2 = ${(n + a) * 2}`)(int(r, 2, 9)),
    (n) => ((a) => `${n * a * 10} ÷ ${a * 10}`)(int(r, 3, 9)), (n) => ((a) => `${n}${a} ÷ 10 = ?.${a}`)(int(r, 1, 9)), (n) => ((a, b) => `${a * b + n} − ${a} × ${b}`)(int(r, 3, 9), int(r, 3, 9)),
  ];
  const ways = mix(r, made);
  const answers = [digit(), digit(), digit()];
  const dials = answers.slice(0, level === 2 ? 2 : 3).map((n, i) => ({ clue: ways[i](n), answer: n }));
  // From third grade on, the last dial depends on the others.
  if (level >= 4) {
    const [a, b] = answers;
    const last = a + b <= 9 ? { clue: "The other two dials added together", answer: a + b } : a !== b ? { clue: "The big dial take away the small dial", answer: Math.abs(a - b) } : { clue: "The same as the first dial", answer: a };
    dials[2] = last;
  }
  return { kind: "number", ask: "Solve each clue, and turn the dials.", hint: level >= 4 ? "Do the first two dials first. The last clue needs them." : "Do one dial at a time. The green dials are right.", dials };
}

/* ---- A way through ---- */
/** 0 up, 1 right, 2 down, 3 left. */
export function step(size: number, rocks: number[], at: number, way: number): number | null {
  const [x, y] = [at % size, Math.floor(at / size)];
  const [nx, ny] = [x + [0, 1, 0, -1][way], y + [-1, 0, 1, 0][way]];
  const next = ny * size + nx;
  return nx < 0 || ny < 0 || nx >= size || ny >= size || rocks.includes(next) ? null : next;
}
export function shortest(size: number, rocks: number[], from: number, to: number): number[] | null {
  const seen = new Map<number, number[]>([[from, []]]);
  const line = [from];
  for (const at of line) {
    if (at === to) return seen.get(at)!;
    for (let way = 0; way < 4; way++) { const next = step(size, rocks, at, way); if (next !== null && !seen.has(next)) { seen.set(next, [...seen.get(at)!, way]); line.push(next); } }
  }
  return null;
}
function path(level: number, r: Random): PathPuzzle {
  const size = [3, 4, 4, 4, 5, 5, 6][level];
  const [least, most] = [[2, 4], [4, 6], [4, 6], [5, 8], [6, 9], [8, 11], [9, 12]][level];
  for (;;) {
    const cells = mix(r, Array.from({ length: size * size }, (_, i) => i));
    const [start, goal, third] = cells;
    const key = level >= 1 ? third : null;
    const rocks = cells.slice(3, 3 + [1, 3, 4, 5, 8, 9, 13][level]);
    const there = key === null ? [] : shortest(size, [...rocks, goal], start, key);
    const on = shortest(size, rocks, key ?? start, goal);
    if (!there || !on) continue;
    const way = [...there, ...on];
    if (way.length < least || way.length > most || on.length < 2 || (key !== null && there.length < 2)) continue;
    // The chest stays shut until the key is found, so passing it first is no way.
    const steps = level < 3 ? null : way.length + (level === 3 ? 2 : 0);
    return {
      kind: "path", size, rocks, start, key, goal, steps, way,
      ask: key === null ? "Walk to the star. Tap the arrows!" : `Get the key. Then go to the star.${steps ? ` You have ${steps} steps.` : ""}`,
      hint: steps ? "Find a short way around the rocks." : key === null ? "Each arrow is one step. Walk around the rocks." : "The key opens the star. Walk to the key first.",
    };
  }
}

/* ---- The secret word ---- */
const PICTURES = { 0: ["sun", "moon", "star", "hat", "key", "bell", "leaf", "drop", "heart", "book"], 1: ["sun", "hat", "key"], 2: ["star", "moon", "bell", "leaf", "drop", "book"] } as const;
const RIDDLES: Record<3 | 4, [string, string][]> = {
  3: [["dragon", "I have wings and breathe fire."], ["castle", "I have towers, and a king may live in me."], ["wizard", "I wear a tall hat and cast spells."], ["forest", "I am full of trees."], ["bridge", "I help you walk over water."], ["broom", "I sweep the floor, or fly!"]],
  4: [["lantern", "I glow and light your way at night."], ["feather", "A bird drops me, and I float down."], ["library", "I am a quiet room full of stories."], ["treasure", "Pirates bury me. An X marks the spot."], ["mushroom", "I look like a small umbrella on the forest floor."], ["thunder", "You hear me after the lightning."]],
};
const SECRETS = { 5: ["crystal", "silver", "potion", "shadow", "magic", "riddle"], 6: ["midnight", "starlight", "alchemy", "enchant", "guardian", "eclipse"] } as const;
const ALPHABET = "abcdefghijklmnopqrstuvwxyz";
function word(level: number, r: Random): WordPuzzle {
  const extra = (not: string, n: number) => mix(r, [...ALPHABET].filter((c) => !not.includes(c) && !"xqz".includes(c))).slice(0, n);
  if (level === 0) {
    const w = pick(r, PICTURES[0]);
    return { kind: "word", ask: `Which letter does ${w} start with?`, hint: `Say it slowly: ${w}. Listen to the first sound.`, word: w, picture: w, tiles: mix(r, [w[0], ...extra(w + "ck", 2)]), given: [...w].map((c, i) => (i ? c : null)) };
  }
  if (level <= 2) {
    const w = pick(r, level === 1 ? PICTURES[1] : PICTURES[2]);
    return { kind: "word", ask: `Spell the word ${w}.`, hint: "Say the word slowly. Tap the first sound you hear.", word: w, picture: w, tiles: mix(r, [...w, ...extra(w, level)]), given: [...w].map(() => null) };
  }
  if (level <= 4) {
    const [w, riddle] = pick(r, RIDDLES[level as 3 | 4]);
    return { kind: "word", ask: `${riddle} What am I?`, hint: `I start with the letter ${w[0].toUpperCase()}.`, word: w, tiles: mix(r, [...w]), given: [...w].map(() => null) };
  }
  const w = pick(r, SECRETS[level as 5 | 6]);
  const letters = mix(r, [...new Set(w)]);
  if (level === 5) {
    const signs = mix(r, SHAPES.flatMap((shape) => COLORS.slice(0, 5).map((color) => ({ shape, color })))).slice(0, letters.length);
    return { kind: "word", ask: "Read the secret signs to find the magic word.", hint: "Find the first sign in the list. Its letter is next to it.", word: w, tiles: mix(r, [...w, ...extra(w, 2)]), given: [...w].map(() => null), code: letters.map((letter, i) => ({ sign: signs[i], letter })), secret: [...w].map((c) => signs[letters.indexOf(c)]) };
  }
  // Every letter moved on by a few.
  const by = int(r, 1, 3);
  const written = [...w].map((c) => ALPHABET[(ALPHABET.indexOf(c) + by) % 26]).join("");
  return { kind: "word", ask: `Somebody moved every letter ${by} ${by === 1 ? "step" : "steps"} forward in the alphabet. Move them back to read the word.`, hint: `${written[0].toUpperCase()} goes back ${by} to ${w[0].toUpperCase()}. Now do the next letter.`, word: w, written, tiles: mix(r, [...w, ...extra(w, 2)]), given: [...w].map(() => null) };
}
export const colorName = (color: string) => COLOR_NAMES[color] ?? "";
