import type { CoachStep, ColumnWork, DotGroups } from "./types";

/**
 * Teaching steps for bare number work. Each builder stops one move before the
 * answer, so the child still has something to do when the question comes back.
 */
export type Op = "+" | "−" | "×" | "÷";

const PLACES = ["ones", "tens", "hundreds", "thousands", "ten thousands"];
const say = (text: string, show?: CoachStep["show"]): CoachStep => ({ say: text, show });
const lines = (...text: string[]): CoachStep["show"] => ({ kind: "lines", lines: text, point: true });
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const list = (from: number, step: number, count: number) => Array.from({ length: count }, (_, i) => from + step * i);

export function solve(a: number, op: Op, b: number): number {
  const value = op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : a / b;
  return Number(value.toFixed(6));
}

/* ---------- adding and taking away ---------- */

function smallAdd(a: number, b: number): CoachStep[] {
  if (a === 0 || b === 0) return [say(`Zero means none. Start with ${a || b} and add none. Does the number change?`, a + b ? { kind: "counters", a: a || b, b: 0, mode: "join" } : undefined)];
  const big = Math.max(a, b);
  const small = Math.min(a, b);
  const picture = { kind: "counters", a: big, b: small, mode: "join" } as const;
  if (big < 10 && big + small > 10) {
    const need = 10 - big;
    return [
      say(`Start with the bigger number, ${big}. How many more to make 10? It needs ${need}.`, { kind: "counters", a: big, b: 0, mode: "join" }),
      say(`Take ${need} from the ${small} to fill the 10. That leaves ${small - need} more.`, picture),
      say(`So ${a} + ${b} is the same as 10 + ${small - need}. What is that?`, lines(`${big} + ${need} = 10`, `10 + ${small - need} = ?`)),
    ];
  }
  if (big >= 10) return [
    say(`Start at the bigger number, ${big}. You don't need to count those again.`, { kind: "counters", a: big, b: 0, mode: "join" }),
    say(`Now count on ${small} more, starting after ${big}. Where do you stop?`, big + small <= 20 ? picture : lines(`${big} + ${small} = ?`)),
  ];
  return [
    say(`Start with ${big}. These are the blue ones.`, { kind: "counters", a: big, b: 0, mode: "join" }),
    say(`Put ${small} more with them. Start at ${big} and count on the orange ones. Where do you stop?`, picture),
  ];
}

function smallTake(a: number, b: number): CoachStep[] {
  if (b === 0) return [say(`Zero means none. Start with ${a} and take none away. Does the number change?`, a ? { kind: "counters", a, b: 0, mode: "join" } : undefined)];
  return [
    say(`Start with ${a}.`, { kind: "counters", a, b: 0, mode: "join" }),
    say(`Take away ${b}. They are crossed out. How many are left?`, { kind: "counters", a, b, mode: "take" }),
  ];
}

/** Two numbers that are close together: hop from the smaller one to the bigger one. */
function countUp(a: number, b: number): CoachStep[] {
  const ten = Math.ceil(b / 10) * 10;
  const viaTen = ten > b && ten < a;
  const hops = viaTen ? [{ from: b, to: ten, label: `+${ten - b}` }, { from: ten, to: a, label: `+${a - ten}` }] : [{ from: b, to: a, label: "?" }];
  const line = { kind: "number-line", min: b, max: a, step: 1, labels: viaTen ? [b, ten, a] : [b, a] } as const;
  return [
    say(`${a} and ${b} are close together, so there is a quick way. Start at ${b} and count up to ${a}.`, { ...line, labels: [...line.labels] }),
    viaTen
      ? say(`Hop to ${ten} first. That is ${ten - b}. Then hop to ${a}. That is ${a - ten}. How far is that in all?`, { ...line, labels: [...line.labels], hops })
      : say(`Count the little steps from ${b} to ${a}. How many are there?`, { ...line, labels: [...line.labels], hops }),
  ];
}

const places = (value: string) => (value.split(".")[1] ?? "").length;

/** Written addition or subtraction, right to left. Works for decimals too. */
function columns(a: string, op: "+" | "−", b: string): CoachStep[] {
  const decimals = Math.max(places(a), places(b));
  const unit = 10 ** decimals;
  const total = solve(Number(a), op, Number(b));
  const width = Math.max(...[Number(a), Number(b), total].map((n) => String(Math.floor(n)).length)) + decimals;
  const digits = (n: number) => String(Math.round(n * unit)).padStart(decimals + 1, "0").padStart(width, " ").split("").map((d) => d.trim());
  const top = digits(Number(a));
  const bottom = digits(Number(b));
  const point = decimals ? width - decimals : -1;
  const dotted = (cells: string[]) => (point < 0 ? cells : [...cells.slice(0, point), ".", ...cells.slice(point)]);
  const at = (c: number) => (point >= 0 && c >= point ? c + 1 : c);
  const spread = <V,>(cells: V[], gap: V) => (point < 0 ? cells : [...cells.slice(0, point), gap, ...cells.slice(point)]);
  const name = (c: number) => { const p = width - 1 - c - decimals; return p >= 0 ? PLACES[p] : ["tenths", "hundredths", "thousandths"][-p - 1]; };

  const above: (string | null)[] = Array(width).fill(null);
  const lent: boolean[] = Array(width).fill(false);
  const given: boolean[] = Array(width).fill(false);
  const answer: string[] = Array(width).fill("");
  const now = top.map((d) => Number(d || 0));
  const work = (active: number | null): ColumnWork => ({
    kind: "column", op, rows: [dotted(top), dotted(bottom)], above: spread([...above], null), lent: spread([...lent], false), given: spread([...given], false),
    active: active === null ? null : at(active), answer: dotted([...answer]),
  });
  const steps: CoachStep[] = [say(decimals
    ? `Line up the points, so tenths sit under tenths${decimals > 1 ? " and hundredths under hundredths" : ""}. Start at the right.`
    : `Line up the numbers, ones under ones. Start at the right with the ones.`, work(null))];
  // The first column on the left that has anything in it is the child's to finish.
  let last = 0;
  while (last < width - 1 && !top[last] && !bottom[last]) last++;
  // When the left column comes out empty, the one beside it carries the answer.
  if (op === "−") while (last < width - decimals - 1 && String(Math.floor(total)).length + decimals < width - last) last++;
  let carry = 0;

  for (let c = width - 1; c >= last; c--) {
    const x = now[c];
    const y = Number(bottom[c] || 0);
    const finish = c === last;
    if (op === "+") {
      const parts = [top[c], bottom[c]].filter(Boolean).concat(carry ? [String(carry)] : []);
      const sum = x + y + carry;
      const asked = parts.length > 1 ? parts.join(" + ") : parts[0];
      if (finish) {
        answer[c] = "?";
        steps.push(say(`Last, the ${name(c)}: ${asked}${carry ? ", with the 1 we carried" : ""}. What goes there?`, work(c)));
      } else {
        carry = sum > 9 ? 1 : 0;
        answer[c] = String(sum % 10);
        if (carry) above[c - 1] = "1";
        steps.push(say(carry
          ? `${cap(name(c))}: ${asked} = ${sum}. That is too big for one place. Write ${sum % 10} and carry 1 to the ${name(c - 1)}.`
          : `${cap(name(c))}: ${asked}${parts.length > 1 ? ` = ${sum}` : ""}. Write ${sum % 10}.`, work(c)));
      }
      continue;
    }
    if (x < y) {
      let from = c - 1;
      while (now[from] === 0) from--;
      const through = c - 1 - from;
      now[from] -= 1;
      lent[from] = true;
      above[from] = String(now[from]);
      for (let k = from + 1; k < c; k++) { now[k] = 9; lent[k] = true; above[k] = "9"; }
      now[c] += 10;
      if (lent[c]) above[c] = String(now[c]);
      else given[c] = true;
      if (finish) answer[c] = "?";
      steps.push(say(`${cap(name(c))}: ${x} is smaller than ${y}, so we need more. ${through
        ? `The ${name(c - 1)} place has none, so go to the ${name(from)} and trade 1 across.`
        : `Trade 1 from the ${name(from)}.`} Now we have ${now[c]}.`, work(c)));
    }
    if (finish) {
      answer[c] = "?";
      steps.push(say(`Last, the ${name(c)}: ${now[c]} − ${y}. What goes there?`, work(c)));
    } else {
      answer[c] = String(now[c] - y);
      steps.push(say(`${cap(name(c))}: ${now[c]} − ${y} = ${now[c] - y}. Write ${now[c] - y}.`, work(c)));
    }
  }
  return steps;
}

const cap = (word: string) => word[0].toUpperCase() + word.slice(1);

/** Three or more numbers added in a row. */
export function addMany(numbers: number[]): CoachStep[] {
  if (numbers.every((n) => n < 10)) {
    for (let i = 0; i < numbers.length; i++) for (let j = i + 1; j < numbers.length; j++) if (numbers[i] + numbers[j] === 10) {
      const rest = numbers.filter((_, k) => k !== i && k !== j);
      return [
        say("You can add in any order. Look for two numbers that make 10.", lines(numbers.join(" + "))),
        say(`${numbers[i]} and ${numbers[j]} make 10. Now add the ${rest.join(" and ")}. What do you get?`, lines(numbers.join(" + "), `10 + ${rest.join(" + ")} = ?`)),
      ];
    }
  }
  if (numbers.every((n) => n < 20) || numbers.some((n) => n > 99)) {
    const [a, b, ...rest] = numbers;
    return [
      say(`Add two numbers first. ${a} + ${b} = ${a + b}.`, lines(numbers.join(" + "), `${a} + ${b} = ${a + b}`)),
      say(`Now add the ${rest.join(" and ")}. What is ${[a + b, ...rest].join(" + ")}?`, lines(numbers.join(" + "), `${a} + ${b} = ${a + b}`, `${[a + b, ...rest].join(" + ")} = ?`)),
    ];
  }
  const tens = numbers.map((n) => n - (n % 10));
  const ones = numbers.map((n) => n % 10);
  const sum = (all: number[]) => all.reduce((x, y) => x + y, 0);
  const some = (all: number[]) => all.filter(Boolean).join(" + ") || "0";
  const t = `Tens: ${some(tens)} = ${sum(tens)}`;
  const o = `Ones: ${some(ones)} = ${sum(ones)}`;
  return [
    say(`Split each number into tens and ones. Add all the tens first. That makes ${sum(tens)}.`, lines(numbers.join(" + "), t)),
    say(`Now add all the ones. That makes ${sum(ones)}.`, lines(numbers.join(" + "), t, o)),
    say("Put the tens and the ones together. What do you get?", lines(t, o, `${sum(tens)} + ${sum(ones)} = ?`)),
  ];
}

/* ---------- multiplying and dividing ---------- */

export function times(a: number, b: number): CoachStep[] {
  if (a === 0 || b === 0) return [say("Zero groups, or groups with nothing in them. How many is that in all?")];
  if (a === 1 || b === 1) return [say(`One group of ${a * b}. How many is that in all?`)];
  if (a === 10 || b === 10) {
    const n = a === 10 ? b : a;
    return [
      say(`${a} × ${b} is ${n} tens.`, n <= 9 ? { kind: "blocks", numbers: [{ value: n * 10 }] } : undefined),
      say(`Count by ten, ${n} times. ${list(10, 10, Math.min(3, n - 1)).join(", ")}, and keep going. Where do you stop?`, lines(`${n} tens = ?`)),
    ];
  }
  // Two digits: break the bigger number into tens and ones.
  const wide = a > 12 ? a : b > 12 ? b : null;
  if (wide !== null) {
    const side = wide === a ? b : a;
    const parts = String(wide).split("").map((d, i, all) => Number(d) * 10 ** (all.length - 1 - i)).filter(Boolean);
    if (parts.length === 1) {
      const zeros = String(parts[0]).length - 1;
      const lead = parts[0] / 10 ** zeros;
      return [say(`${wide} is ${lead} ${zeros === 1 ? "tens" : zeros === 2 ? "hundreds" : "thousands"}. First do ${lead} × ${side} = ${lead * side}.`, lines(`${lead} × ${side} = ${lead * side}`)),
        say(`So you have ${lead * side} ${zeros === 1 ? "tens" : zeros === 2 ? "hundreds" : "thousands"}. What number is that?`, lines(`${lead} × ${side} = ${lead * side}`, `${wide} × ${side} = ?`))];
    }
    const area = (known: number) => ({ kind: "split-area", side, parts: parts.map((size, i) => ({ size, value: i < known ? String(size * side) : "" })) } as const);
    return [
      say(`${wide} is a big number, so break it apart: ${parts.join(" and ")}.`, { ...area(0), parts: [...area(0).parts] }),
      ...parts.map((size, i) => say(`${i ? "Next" : "First"}, ${size} × ${side} = ${size * side}.`, { ...area(i + 1), parts: [...area(i + 1).parts] })),
      say(`Now put the parts together. What is ${parts.map((p) => p * side).join(" + ")}?`, lines(...parts.map((p) => `${p} × ${side} = ${p * side}`), `${parts.map((p) => p * side).join(" + ")} = ?`)),
    ];
  }
  const known = a > 10 ? 10 : a > 5 ? 5 : 0;
  if (!known) {
    const seen = list(b, b, a - 1);
    return [
      say(`${a} × ${b} means ${a} groups with ${b} in each.`, groups(b, a, "", 0, "")),
      say(`Count by ${b}s, one for each group: ${seen.join(", ")}. What comes next?`, lines(`${seen.join(", ")}, ?`)),
    ];
  }
  const rest = a - known;
  return [
    say(`${a} × ${b} means ${a} groups with ${b} in each.`, groups(b, a, "", 0, "")),
    say(`Start with a part that is easy. ${known} groups of ${b} is ${known * b}.`, groups(b, known, String(known * b), rest, "?")),
    say(`There ${rest === 1 ? "is" : "are"} ${plural(rest, "more group")}. ${rest} × ${b} = ${rest * b}. Put them together. What is ${known * b} + ${rest * b}?`, groups(b, known, String(known * b), rest, String(rest * b))),
  ];
}
const groups = (each: number, first: number, firstLabel: string, rest: number, restLabel: string): DotGroups => ({ kind: "dot-groups", each, first, firstLabel, rest, restLabel });

export function divide(a: number, b: number): CoachStep[] {
  const q = a / b;
  if (b === 1) return [say(`Share ${a} with just 1 group. That group gets them all. How many is that?`)];
  if (q === 1) return [say(`How many ${b}s fit in ${a}? Look closely at the two numbers.`, lines(`? × ${b} = ${a}`))];
  const ask = say(`${a} ÷ ${b} asks: how many ${b}s make ${a}?`, lines(`${a} ÷ ${b} = ?`, `? × ${b} = ${a}`));
  if (q <= 5) return [ask, say(`Count by ${b}s until you reach ${a}. How many numbers did you say?`, lines(list(b, b, q).join(", ")))];
  if (q === 10) return [ask, say(`Try ${b} × 5 = ${b * 5}. That is only half of ${a}. So how many ${b}s do you need?`, lines(`5 × ${b} = ${b * 5}`, `? × ${b} = ${a}`))];
  if (q > 100) return [ask, say(`Work from the left. See how many ${b}s fit in each part of ${a}.`, lines(`? × ${b} = ${a}`))];
  const known = q > 10 ? Math.floor(q / 10) * 10 : 5;
  const left = a - known * b;
  if (!left) return [ask, say(`${known / 10} × ${b} = ${(known / 10) * b}. The number we want is 10 times as big. So how many ${b}s make ${a}?`, lines(`${known / 10} × ${b} = ${(known / 10) * b}`, `? × ${b} = ${a}`))];
  return [
    ask,
    say(`Start with one you know. ${known} × ${b} = ${known * b}.`, lines(`${known} × ${b} = ${known * b}`)),
    say(`${a} − ${known * b} leaves ${left}. How many more ${b}s are in ${left}? Add that to the ${known}.`, lines(`${known} × ${b} = ${known * b}`, `? × ${b} = ${left}`)),
  ];
}

/** The right steps for one operation. */
export function operation(a: string, op: Op, b: string): CoachStep[] {
  const x = Number(a);
  const y = Number(b);
  if (op === "×" || op === "÷") {
    if (!Number.isInteger(x) || !Number.isInteger(y)) return [];
    return op === "×" ? times(x, y) : Number.isInteger(x / y) ? divide(x, y) : [];
  }
  const whole = Number.isInteger(x) && Number.isInteger(y);
  if (whole && op === "+" && Math.max(x, y) <= 20 && Math.min(x, y) < 10 && x + y <= 29) return smallAdd(x, y);
  if (whole && op === "−" && x >= y && x <= 20) return smallTake(x, y);
  if (whole && op === "−" && x > y && x - y <= 10 && x <= 1000) return countUp(x, y);
  if (op === "−" && x < y) return [];
  return columns(a, op, b);
}

/* ---------- what a wrong answer shows ---------- */

const digitwise = (a: string, b: string, join: (x: number, y: number) => number) => {
  const size = Math.max(a.length, b.length);
  return Number([...a.padStart(size, "0")].map((d, i) => join(Number(d), Number(b.padStart(size, "0")[i]))).join(""));
};

/** Names the mistake only when the picked number is exactly what that mistake gives. Stories have no sign to point at (signed = false). */
export function slipFor(a: string, op: Op, b: string, picked: number, signed = true): string | null {
  const x = Number(a);
  const y = Number(b);
  const right = solve(x, op, y);
  if (!Number.isFinite(picked) || picked === right) return null;
  const is = (n: number) => Math.abs(n - picked) < 1e-9;
  const whole = Number.isInteger(x) && Number.isInteger(y);
  const shown = `${picked}`;
  if (op === "+") {
    if (is(Math.abs(x - y)) && y !== 0 && x !== 0) return `${shown} is what you get when you take away. ${signed ? "The + sign means" : "Here we"} put together.`;
    if (whole && y >= 10 && x >= 10 && is(digitwise(a, b, (p, q) => (p + q) % 10))) return `You got ${shown}. The digits are right, but the extra ten was left behind. Let's see where it goes.`;
  }
  if (op === "−") {
    if (is(solve(x, "+", y)) && y !== 0) return `${shown} is what you get when you add. ${signed ? "The − sign means" : "Here we need to"} take away.`;
    if (whole && x > 20 && y >= 10 && is(digitwise(a, b, (p, q) => Math.abs(p - q)))) return `You got ${shown}. In one place the bigger digit was on the bottom, and it got flipped. We need to trade instead.`;
    if (whole && x > 20 && x % 10 < y % 10 && is(right + 10)) return `You got ${shown}. That is one ten too many. When we trade a ten, the tens place has one less.`;
  }
  if (op === "×") {
    if (is(x + y)) return `${shown} is ${a} + ${b}. ${signed ? "The × sign means groups of, not add." : "Here we have equal groups, so we multiply."}`;
    if (is(x) || is(y)) return `${shown} is one of the numbers we multiply. It is not the total yet.`;
    if (is(right + x) || is(right + y)) return `You got ${shown}. So close! That is one group too many.`;
    if (is(right - x) || is(right - y)) return `You got ${shown}. So close! That is one group too few.`;
  }
  if (op === "÷") {
    if (is(x - y)) return `${shown} is ${a} − ${b}. ${signed ? "The ÷ sign means" : "Here we"} split into equal groups.`;
    if (whole && Number.isInteger(right) && Number.isInteger(picked) && picked > 0) return `Let's test ${shown}. ${shown} × ${b} = ${picked * y}, and we need ${a}.`;
  }
  if (whole && Math.abs(right - picked) === 1) return `You got ${shown}. So close! You are just 1 away.`;
  if (whole && x >= 20 && picked > 10 && right > 10 && Math.abs(right - picked) === 10) return `You got ${shown}. The ones are right. Let's check the tens.`;
  return null;
}
