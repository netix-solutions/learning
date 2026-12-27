import type { MathVisual } from "../question-visuals/types";
import { addMany, operation, slipFor, solve, times, type Op } from "./arithmetic.ts";
import type { CoachPicture, CoachStep } from "./types";

export type MathPlan = { slip: string | null; steps: CoachStep[] };
type Ask = { prompt: string; choices: string[]; correct: string; picked: string | null; explanation: string };

const num = (text: string) => Number(text.replace(/[^\d.-]/g, "") || NaN);
const lines = (...text: string[]): CoachPicture => ({ kind: "lines", lines: text, point: true });
const step = (say: string, show?: CoachPicture): CoachStep => ({ say, show });
const OPS: Record<string, Op> = { "+": "+", "-": "−", "−": "−", "×": "×", x: "×", "÷": "÷", times: "×", "divided by": "÷" };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const PLACE = ["ones", "tens", "hundreds", "thousands", "ten thousands"];
const fraction = (text: string | null) => { const m = text?.match(/^(\d+)\/(\d+)$/); return m ? { n: +m[1], d: +m[2] } : null; };
const more = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
/** "5, 10, 15" with the child's number still to come. */
const upTo = (by: number, last: number) => Array.from({ length: Math.max(1, last / by - 1) }, (_, i) => by * (i + 1)).slice(-6);

type Rule = [RegExp, (m: string[], q: Ask) => MathPlan | null];
const plan = (slip: string | null, ...steps: CoachStep[]): MathPlan => ({ slip, steps });

const RULES: Rule[] = [
  /* bare number work */
  [/^(?:What is )?([\d.]+) ([-+−×÷]|times|divided by) ([\d.]+)(?: = \?|\?)$/, ([, a, sign, b], q) => {
    const op = OPS[sign];
    const slip = q.picked ? slipFor(a, op, b, num(q.picked)) : null;
    if (op === "×" && /^10+$/.test(b) && a.includes(".")) {
      const zeros = b.length - 1;
      const first = String(solve(Number(a), "×", 10));
      return plan(q.picked && num(q.picked) === Number(first) && zeros > 1 ? `${first} is what you get after 1 hop, for × 10. We need × ${b}.` : slip,
        step(`Multiplying by 10 makes each digit worth 10 times more. The point hops 1 place to the right.`, lines(`${a} × ${b}`)),
        zeros === 1
          ? step(`Hop the point in ${a} one place to the right. Where does it land?`, lines(`${a} × 10 = ?`))
          : step(`${b} has ${zeros} zeros, so the point hops ${zeros} times. After 1 hop we have ${first}. Where does it land after ${zeros}?`, lines(`1 hop: ${first}`, `${zeros} hops: ?`)));
    }
    if (op === "×" && (a.includes(".") || b.includes("."))) {
      const places = [a, b].reduce((n, x) => n + (x.split(".")[1] ?? "").length, 0);
      const x = Number(a.replace(".", "")), y = Number(b.replace(".", ""));
      return plan(slip,
        step(`Forget the points for a moment. ${x} × ${y} = ${x * y}.`, lines(`${x} × ${y} = ${x * y}`)),
        step(`Now count the digits after the points in ${a} and ${b}. There ${places === 1 ? "is" : "are"} ${places} in all. The answer needs ${places} too. Where does the point go in ${x * y}?`, lines(`${x} × ${y} = ${x * y}`, `${a} × ${b} = ?`)));
    }
    if (op === "÷" && Number(a) % Number(b)) {
      const x = Number(a), y = Number(b), fits = Math.floor(x / y);
      return Number.isInteger(x) && Number.isInteger(y) ? plan(slip,
        step(`How many ${y}s fit in ${x} without going past it? ${y} × ${fits} = ${y * fits}. One more would be ${y * (fits + 1)}, and that is too big.`, lines(`${y} × ${fits} = ${y * fits}`, `${y} × ${fits + 1} = ${y * (fits + 1)}, too big`)),
        step(`So ${fits} groups fit. How many are left over? Find ${x} − ${y * fits}.`, lines(`${x} − ${y * fits} = ?`))) : null;
    }
    return plan(slip, ...operation(a, op, b));
  }],
  [/^(\d+(?: \+ \d+){2,}) = \?$/, ([, sum], q) => {
    const all = sum.split(" + ").map(Number);
    const picked = q.picked ? num(q.picked) : NaN;
    const total = all.reduce((x, y) => x + y, 0);
    const missed = all.find((n) => n && total - n === picked);
    return plan(missed ? `You got ${picked}. It looks like the ${missed} did not get added.` : Math.abs(total - picked) === 10 ? `You got ${picked}. The ones are right. Let's check the tens.` : Math.abs(total - picked) === 1 ? `You got ${picked}. So close! You are just 1 away.` : null, ...addMany(all));
  }],
  [/^What is \(?(\d+) ([-+−×]) (\d+)\)? ([-+−×]) (\d+)\)?\?$/, ([all, a, s1, b, s2, c], q) => {
    if (all.includes("(")) return null;
    const one = OPS[s1], two = OPS[s2];
    const second = two === "×" && one !== "×";
    const [x, y, z] = [Number(a), Number(b), Number(c)];
    const part = second ? y * z : solve(x, one, y);
    if (!second && one !== "×") return null;
    const written = second ? `${b} × ${c}` : `${a} × ${b}`;
    const left = second ? `${a} ${one} ${part}` : `${part} ${two} ${c}`;
    const wrongWay = second ? solve(solve(x, one, y), "×", z) : solve(x, "×", solve(y, two, z));
    return plan(q.picked && num(q.picked) === wrongWay ? `You got ${q.picked}. That is what happens when you ${second ? `do ${a} ${one} ${b} first` : `do ${b} ${two} ${c} first`}. Multiplying has to go first.` : null,
      step(`Multiplying goes before adding and taking away${second ? ", even when it is written second" : ""}. Do ${written} first.`, lines(`${a} ${one} ${b} ${two} ${c}`, `${written} = ${part}`)),
      step(`${written} = ${part}. Now what is ${left}?`, lines(`${a} ${one} ${b} ${two} ${c}`, `${left} = ?`)));
  }],
  [/^What is (\d+) (more|less) than (\d+)\?$/, ([, by, way, from], q) => {
    const n = Number(from), d = Number(by), up = way === "more";
    const picked = q.picked ? num(q.picked) : NaN;
    const slip = picked === (up ? n - d : n + d) ? `${picked} is ${d} ${up ? "less" : "more"}. We need ${d} ${way}.`
      : d > 1 && Math.abs(picked - n) === 1 ? `You changed the ones. ${d} ${way} changes the ${d === 100 ? "hundreds" : "tens"}.`
      : d === 100 && Math.abs(picked - n) === 10 ? `You changed the tens. 100 ${way} changes the hundreds.`
      : d === 10 && Math.abs(picked - n) === 100 ? `You changed the hundreds. 10 ${way} changes the tens.` : null;
    if (d === 1) {
      const row = up ? [n - 2, n - 1, n].filter((v) => v >= 0).map(String).concat("?") : ["?", String(n), String(n + 1), String(n + 2)];
      return plan(slip, step(`1 ${way} is the number that comes just ${up ? "after" : "before"} ${n} when you count. Which one is that?`, { kind: "track", boxes: row }));
    }
    const place = d === 100 ? "hundreds" : "tens";
    const digit = Math.floor(n / d) % 10;
    const rolls = up ? digit === 9 : digit === 0;
    return plan(slip,
      step(`${n} has ${digit} in the ${place} place. ${d} ${way} means one ${up ? "more" : "fewer"} ${place.slice(0, -1)}.`, { kind: "blocks", numbers: [{ value: n }] }),
      rolls ? step(`Count by ${place} from ${n}: one ${up ? "more" : "fewer"} ${place.slice(0, -1)} is ${up ? Math.floor(n / d) + 1 : Math.floor(n / d) - 1} ${place} in all. The ones stay ${n % 10}. What number is it?`, lines(`${n} ${up ? "+" : "−"} ${d} = ?`))
        : step(`Change ${digit} ${place} to ${up ? digit + 1 : digit - 1}. Leave the other digits alone. What number is it?`, { kind: "place-chart", value: n }));
  }],

  /* comparing */
  [/^Which sign makes it true\?\s+(\d+) ___ (\d+)/, ([, a, b], q) => {
    const x = Number(a), y = Number(b);
    const picture: MathVisual | undefined = x <= 10 && y <= 10 ? { kind: "dot-rows", rows: [{ label: a, n: x }, { label: b, n: y }] } : x < 100 && y < 100 && x && y ? { kind: "blocks", numbers: [{ value: x, label: a }, { value: y, label: b }] } : undefined;
    const slip = q.picked === ">" ? `${a} > ${b} says that ${a} is bigger than ${b}. Is it?` : q.picked === "<" ? `${a} < ${b} says that ${a} is smaller than ${b}. Is it?` : q.picked === "=" ? `The = sign says both sides are the same. Are ${a} and ${b} the same?` : q.picked === "+" ? "The + sign adds. We need a sign that compares." : null;
    return plan(slip, step(`Look at ${a} and ${b}. Is one of them bigger, or are they the same?`, picture),
      step("The wide, open side of the sign always faces the bigger number. The point faces the smaller one. If they are the same, use =. Which sign fits here?", lines("big > small", "small < big", "same = same")));
  }],
  [/^Which number is the (biggest|smallest)\?/, ([, want], q) => {
    const all = q.choices.map(num);
    const top = Math.max(...all);
    if (all.some((n) => !Number.isInteger(n))) return null;
    const picked = q.picked ? num(q.picked) : NaN;
    const opposite = picked === (want === "biggest" ? Math.min(...all) : top);
    const max = top <= 10 ? 10 : top <= 20 ? 20 : null;
    return plan(opposite ? `${picked} is the ${want === "biggest" ? "smallest" : "biggest"} one here. We want the ${want}.` : null,
      step("When you count, numbers get bigger as you go. On this line they get bigger to the right.", max ? { kind: "number-line", min: 0, max, step: 1, labels: Array.from({ length: max + 1 }, (_, i) => i) } : lines(all.join("   "))),
      step(`Find ${all.slice(0, -1).join(", ")} and ${all[all.length - 1]} on the line. Which one is farthest to the ${want === "biggest" ? "right" : "left"}?`, max ? { kind: "number-line", min: 0, max, step: 1, labels: [...all].sort((a, b) => a - b), marks: all.map((at) => ({ at, label: String(at) })) } : undefined));
  }],
  [/^Which number is (even|odd)\?/, ([, want], q) => {
    const last = q.picked?.slice(-1);
    return plan(q.picked ? `${q.picked} ends in ${last}. That makes it ${want === "even" ? "odd" : "even"}.` : null,
      step("Even numbers can be split into pairs with none left. Odd numbers have one left over.", lines("Even: 2, 4, 6, 8, 10", "Odd: 1, 3, 5, 7, 9")),
      step(`You only need to look at the last digit. Even numbers end in 0, 2, 4, 6 or 8. Which number here is ${want}?`, lines("Even ends in 0, 2, 4, 6, 8", "Odd ends in 1, 3, 5, 7, 9")));
  }],

  /* counting */
  [/^How many (\S+)\s+(?:are there)?\s*\?\s+(\S+)$/u, ([, item, row], q) => {
    const total = num(q.correct);
    if (!Number.isInteger(total) || total < 1 || total > 20 || !row.startsWith(item)) return null;
    const picked = q.picked ? num(q.picked) : NaN;
    const counted = total > 10 ? 10 : total > 5 ? 5 : 1;
    return plan(Math.abs(picked - total) === 1 ? "So close! Just 1 away. It is easy to skip one or count one twice." : null,
      step("Touch each one and say one number. Go along the row, so you don't miss any.", { kind: "count-off", item, total, tagged: 0 }),
      step(total === 1 ? "Touch it and count. How many?" : `We counted ${counted} together. Now you keep going from ${counted}. What is the last number you say?`, { kind: "count-off", item, total, tagged: counted }));
  }],
  [/^(?:Skip count|Count) by (\d+|ten)s:\s+([\d, ]+)/, ([, , seen], q) => {
    const all = seen.split(",").map((s) => s.trim()).filter(Boolean).map(Number);
    const by = all[1] - all[0], last = all[all.length - 1];
    return plan(q.picked && num(q.picked) === last + 1 ? `${q.picked} is just 1 more. We are jumping by ${by} each time.` : null,
      step(`Look at the jumps. From ${all[0]} to ${all[1]} is ${by}. Every jump is the same size.`, lines(`${all.join(", ")}, ?`)),
      step(`Make one more jump of ${by}. What is ${last} + ${by}?`, { kind: "number-line", min: all[0], max: last + by, step: by, labels: all, marks: [{ at: last + by, label: "?" }], hops: [...all.slice(1), last + by].map((to) => ({ from: to - by, to, label: `+${by}` })) }));
  }],
  [/^What (?:number )?comes (?:right )?(after|before) (\d+)/, ([, way, n], q) => {
    const at = Number(n), after = way === "after";
    return plan(q.picked && num(q.picked) === (after ? at - 1 : at + 1) ? `${q.picked} comes ${after ? "before" : "after"} ${at}. We want the one ${way} it.` : null,
      step(after ? `Count up to ${at}, then say one more number. What is it?` : `Think about counting. Which number do you say just before ${at}?`, { kind: "track", boxes: after ? [at - 2, at - 1, at].filter((v) => v >= 0).map(String).concat("?") : ["?", n, String(at + 1), String(at + 2)] }));
  }],
  [/^(\d+) is 10 and how many more/, ([, n]) => plan(null, step(`Start with a full 10. Then keep going until you have ${n}. How many more did you need?`, { kind: "counters", a: 10, b: Number(n), mode: "missing" }))],

  /* place value */
  [/^In the number (\d+), what is the (ones|tens) digit\?/, ([, n, place], q) => {
    const digits = [Number(n) % 10, Math.floor(Number(n) / 10) % 10];
    const other = place === "ones" ? 1 : 0;
    return plan(q.picked === String(digits[other]) ? `${q.picked} is the ${PLACE[other]} digit. We want the ${place} digit.` : q.picked === n ? `${n} is the whole number. We want just one digit from it.` : null,
      step(`${n} is made of tens and ones. The long rods are tens. The little cubes are ones.`, { kind: "blocks", numbers: [{ value: Number(n) }] }),
      step(`The digit on the left tells how many tens. The digit on the right tells how many ones. Which digit tells the ${place}?`, { kind: "place-chart", value: Number(n) }));
  }],
  [/^What is the value of the (\d|\w+ digit) in ([\d,]+)\?/, ([, which, written], q) => {
    const value = num(written), digits = [...String(value)].reverse();
    const answer = num(q.correct);
    const named = PLACE.indexOf(which.replace(" digit", ""));
    const at = named >= 0 ? named : digits.findIndex((d, i) => d === which && Number(d) * 10 ** i === answer);
    if (at < 0) return null;
    const digit = digits[at], picked = q.picked ? num(q.picked) : NaN;
    const place = PLACE[at];
    return plan(at && picked === Number(digit) ? `${digit} is the digit. But its value depends on where it sits in ${written}.` : Number(digit) && picked > 0 && /^10*$/.test(String(picked / Number(digit))) ? `${q.picked} is what ${digit} is worth in the ${PLACE[String(picked / Number(digit)).length - 1] ?? "next"} place. Let's see where it sits.` : null,
      step(`Name the places from the right: ${PLACE.slice(0, digits.length).join(", ")}.`, { kind: "place-chart", value }),
      step(digit === "0" ? "A 0 means there is nothing in that place. So what is it worth?" : at === 0 ? `The ${digit} is in the ones place. ${more(Number(digit), "one")}: how much is that?` : `The ${digit} is in the ${place} place. So it means ${digit} ${Number(digit) === 1 ? place.slice(0, -1) : place}. What number is that?`, lines(`${digit} ${place} = ?`)));
  }],
  [/^(\d) hundreds, (\d) tens, and (\d) ones make/, ([, h, t, o]) => plan(null,
    step(`${h} hundreds is ${+h * 100}. ${t} tens is ${+t * 10}. ${o} ones is ${o}.`, +h * 100 + +t * 10 + +o ? { kind: "blocks", numbers: [{ value: +h * 100 + +t * 10 + +o }] } : undefined),
    step("Write one digit in each place: hundreds, then tens, then ones. If a place has none, write 0 there.", lines(`${+h * 100} + ${+t * 10} + ${o} = ?`)))],
  [/^Which number is the greatest: ([\d, ]+)\?/, ([, all]) => plan(null, step("Compare the digits on the left first. Those are the hundreds, and they matter most.", lines(...all.split(", "))), step("If the hundreds are the same, look at the tens. Which number wins?", lines(...all.split(", "))))],

  /* rounding */
  [/(?:^Round (\d+) to the nearest (ten|hundred|10|100)\b|has (\d+) \w+\. Round this number to the nearest (\d+))/, ([, a, toA, b, toB], q) => {
    const n = Number(a ?? b), to = /^(hundred|100)$/.test(toA ?? toB) ? 100 : 10;
    const low = Math.floor(n / to) * to, high = low + to, mid = low + to / 2;
    const picked = q.picked ? num(q.picked) : NaN;
    const other = to === 10 ? 100 : 10;
    const slip = picked === n ? `${n} is the number we started with. Round it to a number that ends in ${to === 10 ? "0" : "00"}.`
      : picked === low || picked === high ? `${picked} is next to ${n} on the line, but another one is closer.`
      : picked === Math.round(n / other) * other ? `That is ${n} rounded to the nearest ${other === 10 ? "ten" : "hundred"}. We want the nearest ${to === 10 ? "ten" : "hundred"}.` : null;
    const line = (marked: boolean): CoachPicture => ({ kind: "number-line", min: low, max: high, step: to / 10, labels: [low, mid, high], marks: marked ? [{ at: n, label: String(n) }] : [] });
    return plan(slip,
      step(`Find the ${to === 10 ? "tens" : "hundreds"} on each side. ${n} sits between ${low} and ${high}. Halfway is ${mid}.`, line(false)),
      step(n === mid ? `${n} is right in the middle. When that happens, we round up. Which number is that?` : `Here is ${n}. Has it passed ${mid}, the middle? Which end is it closer to?`, line(true)));
  }],

  /* rows, area, perimeter, volume */
  [/^(?:How many in|A rectangle has) (\d+) rows of (\d+)/, ([, r, c], q) => plan(q.picked ? slipFor(r, "×", c, num(q.picked), false) : null, step(`${r} rows with ${c} in each row. That is ${r} × ${c}.`, { kind: "array", rows: +r, cols: +c }), ...times(+r, +c).slice(1))],
  [/^A rectangle is (\d+) (\w+) by (\d+) \w+\. What is its (area|perimeter)/, ([, l, unit, w, what], q) => {
    const a = Number(l), b = Number(w), picked = q.picked ? num(q.picked) : NaN;
    if (what === "area") {
      const slip = picked === 2 * (a + b) ? `${picked} is the distance around the outside. Area is the space inside.` : picked === a + b ? `${picked} is ${a} + ${b}. For area we multiply the sides.` : slipFor(l, "×", w, picked, false);
      return plan(slip,
        step(`Area is the space inside. Think of ${b} rows with ${a} little squares in each row.`, { kind: "rectangle", w: a, h: b, wLabel: `${a} ${unit}`, hLabel: `${b} ${unit}`, grid: true }),
        ...times(b, a).slice(b > 5 && b <= 12 && a <= 12 && a > 1 && a !== 10 && b !== 10 ? 1 : 0));
    }
    const slip = picked === a * b ? `${picked} is the space inside, the area. Perimeter is the distance around the outside.` : picked === a + b ? `${picked} is only 2 of the sides. A rectangle has 4 sides.` : null;
    const around: CoachPicture = { kind: "rectangle", w: a, h: b, wLabel: `${a} ${unit}`, hLabel: `${b} ${unit}`, edge: true };
    return plan(slip,
      step("Perimeter is the distance all the way around, like walking along the edge.", around),
      step(`One long side and one short side is ${a} + ${b} = ${a + b}. That gets you halfway around.`, around),
      step(`Now walk the other half. It is ${a + b} again. What is ${a + b} + ${a + b}?`, lines(`${a} + ${b} = ${a + b}`, `${a + b} + ${a + b} = ?`)));
  }],
  [/^A box is (\d+) × (\d+) × (\d+)\. What is its volume/, ([, l, w, h], q) => {
    const [a, b, c] = [Number(l), Number(w), Number(h)], picked = q.picked ? num(q.picked) : NaN;
    const box: CoachPicture = { kind: "box", l: a, w: b, h: c, labels: [l, w, h], cubes: true };
    return plan(picked === a + b + c ? `${picked} is ${a} + ${b} + ${c}. For volume we multiply.` : picked === a * b ? `${picked} is just the bottom layer. The box is ${c} layers tall.` : null,
      step("Volume is how many little cubes fill the box. Start with just the bottom layer.", box),
      step(`The bottom layer is ${a} × ${b} = ${a * b} cubes.`, lines(`Bottom layer: ${a} × ${b} = ${a * b}`)),
      step(c === 1 ? "The box is only 1 layer tall. So how many cubes in all?" : `The box is ${c} layers tall, and each layer has ${a * b} cubes. What is ${a * b} × ${c}?`, lines(`Bottom layer: ${a} × ${b} = ${a * b}`, `${more(c, "layer")}: ${a * b} × ${c} = ?`)));
  }],

  /* shapes */
  [/^(?:Which shape has (\d) (sides|corners)|How many (sides|corners) does an? (\w+) have)/, ([, n, what, asked, name], q) => name
    ? plan(null, step(`Put your finger on one ${asked.slice(0, -1)} and go around the shape. Count each ${asked.slice(0, -1)} once. How many?`, { kind: "shapes", shapes: [{ name }] }))
    : plan(null, step(`Go around each shape and count the ${what}. Which one has ${n}?`, { kind: "shapes", shapes: q.choices.map((c) => ({ name: c, label: c })) }))],

  /* clocks */
  [/^The short hand (?:points to|is between|is just past|is \w+ past|is past|is a little past) (\d+)(?: and \d+)?\. The long hand points to (\d+)\./, ([, hour, long], q) => {
    const h = Number(hour), m = (Number(long) % 12) * 5;
    const clock: CoachPicture = { kind: "clocks", clocks: [{ h, m }] };
    const [ph, pm] = (q.picked ?? "").split(":").map(Number);
    return plan(pm === Number(long) && pm !== m ? `The long hand points to ${long}, but that does not mean ${long} minutes. Each number is 5 minutes.` : pm === m && ph !== h ? "The minutes are right! Let's check the hour." : ph === h && pm !== m ? "The hour is right! Let's check the minutes." : null,
      step(m ? `The short hand tells the hour. It has passed ${h} but has not reached ${(h % 12) + 1}. So the hour is still ${h}.` : `The short hand tells the hour. It points right at ${h}.`, clock),
      step(m === 0 ? "The long hand tells the minutes. On 12, it is o'clock, with 00 minutes. So what time is it?" : m === 30 ? "The long hand tells the minutes. On 6 it is halfway around. An hour is 60 minutes, so what is half?" : `The long hand tells the minutes. Count by 5s for each number until you get to ${long}. How many minutes?`, clock));
  }],
  [/^(?:\w+ )+starts at (\d+):(\d+) and ends at (\d+):(\d+)/, ([, a, b, c, d], q) => {
    const from = +a * 60 + +b;
    const to = (+c < +a ? +c + 12 : +c) * 60 + +d;
    const hour = (Math.floor(from / 60) + 1) * 60;
    const clocks: CoachPicture = { kind: "clocks", clocks: [{ h: +a, m: +b, caption: "Starts" }, { h: +c, m: +d, caption: "Ends" }] };
    if (+b && to > hour) return plan(null, step(`Hop to the next hour first. From ${a}:${b} to ${(hour / 60 - 1) % 12 + 1}:00 is ${hour - from} minutes.`, clocks), step(`Then go on to ${c}:${d}. That is ${to - hour} more minutes. Add ${hour - from} and ${to - hour}. How long is it?`, lines(`${hour - from} + ${to - hour} = ?`)));
    return plan(q.picked ? null : null, step(`Find how far the long hand moves, from ${a}:${b} to ${c}:${d}.`, clocks), step(`Count by 5s from ${a}:${b} until you reach ${c}:${d}. How many minutes is that?`, clocks));
  }],
  [/^A cake bakes for (\d+) minutes\. It is done at (\d+):00/, ([, n, h]) => plan(null, step("We know the end, so go backward in time.", { kind: "clocks", clocks: [{ h: +h, m: 0, caption: "Done" }], between: `${n} minutes earlier` }), step(`One hour is 60 minutes. Going back ${n} minutes from ${h}:00 lands in the hour before. What is 60 − ${n}?`, lines(`60 − ${n} = ?`)))],

  /* fractions and decimals */
  [/^Which (?:fraction is the largest|is greater:? (\d+\/\d+) or (\d+\/\d+))\?/, ([, a, b], q) => {
    const items = (a ? [a, b] : q.choices).map(fraction);
    if (items.some((f) => !f)) return null;
    const all = items as { n: number; d: number }[];
    const sameTop = all.every((f) => f.n === all[0].n), sameBottom = all.every((f) => f.d === all[0].d);
    const p = fraction(q.picked);
    const show: CoachPicture = { kind: "fractions", whole: "bar", items: all };
    return plan(p && sameTop && p.d === Math.max(...all.map((f) => f.d)) ? `${p.d} is the biggest bottom number, but that means the pieces are the smallest.` : null,
      step(sameTop ? "The bottom number tells how many equal pieces the whole is cut into. More pieces means each piece is smaller." : sameBottom ? "The bottom numbers match, so all the pieces are the same size. The top number tells how many pieces you have." : "The bottom number tells the size of the pieces. The top number tells how many you have.", all.length <= 2 ? { ...show, items: [all[0]] } : lines(all.map((f) => `${f.n}/${f.d}`).join("   "))),
      step("Now look at the bars. Which one has the most colored in?", show));
  }],
  [/^Which (?:fraction is equal to|fraction names the same amount as) (\d+)\/(\d+)\?/, ([, n, d], q) => {
    const a = +n, b = +d, f = fraction(q.correct), p = fraction(q.picked);
    if (!f) return null;
    const bars: CoachPicture = { kind: "fractions", whole: "bar", items: [{ n: a, d: b }] };
    const slip = p && p.n - a === p.d - b && p.n !== a ? `It looks like the same number was added to the top and the bottom. That changes the amount. We have to multiply.` : p && p.d === f.d ? `The pieces are the right size, but ${p.n} is not the right number of them.` : null;
    if (f.d < b) return plan(slip, step(`Here is ${n}/${d}. We want a fraction for the same amount with bigger pieces.`, bars), step(`Find a number that divides both ${n} and ${d}. Try ${gcd(a, b)}. What do you get on top and on the bottom?`, lines(`${n} ÷ ${gcd(a, b)} = ?`, `${d} ÷ ${gcd(a, b)} = ?`)));
    const by = f.d / b;
    return plan(slip, step(`Here is ${n}/${d}. Now cut every piece into ${by}. The colored part stays the same size.`, bars),
      step(`Both numbers get ${by} times as big, the top and the bottom. What is the new fraction?`, lines(`top: ${n} × ${by} = ?`, `bottom: ${d} × ${by} = ?`)));
  }],
  [/^You eat (\d) (thirds|fourths) of a pie/, ([, n, name]) => {
    const all = name === "thirds" ? 3 : 4;
    return plan(null, step(`The pie was cut into ${all} equal parts. The whole pie is ${all} ${name}.`, { kind: "fractions", whole: "circle", items: [{ n: all, d: all, label: "whole pie" }] }), step(`You ate ${n} of the ${all} parts. How many ${name} are left?`, { kind: "fractions", whole: "circle", items: [{ n: +n, d: all, label: "eaten" }] }));
  }],
  [/^A box has (\d+) layers\. Each layer has (\d+) rows of (\d+) unit cubes/, ([, h, r, c], q) => {
    const layer = +r * +c;
    return plan(q.picked && num(q.picked) === layer ? `${layer} is just one layer. The box has ${h} layers.` : null,
      step(`Start with one layer. ${r} rows of ${c} is ${layer} cubes.`, { kind: "array", rows: +r, cols: +c }),
      step(`There are ${h} layers, and each one has ${layer} cubes. What is ${layer} × ${h}?`, lines(`One layer: ${layer}`, `${layer} × ${h} = ?`)));
  }],
  [/^(\d+)\/(\d+) ([-+−]) (\d+)\/(\d+) = \?/, ([, an, ad, sign, bn, bd], q) => {
    const op = OPS[sign] as "+" | "−", [a, b, c, d] = [+an, +ad, +bn, +bd];
    const both = (b * d) / gcd(b, d), x = a * (both / b), y = c * (both / d), p = fraction(q.picked);
    const f = fraction(q.correct);
    const simpler = f && f.d !== both;
    const slip = op === "+" && p?.n === a + c && p?.d === b + d ? `You added the tops and the bottoms. The bottom only names the size of the pieces, so it does not get added.` : p && p.n === a + c && b !== d && p.d === Math.max(b, d) ? "The pieces were not the same size yet when the tops were added." : null;
    const verb = op === "+" ? "Add" : "Take away";
    const picture = (items: { n: number; d: number }[]): CoachPicture => ({ kind: "fractions", whole: "bar", items, op, ask: true });
    const end = simpler ? " Then make it simpler if you can." : "";
    if (b === d) return plan(slip, step(`Both fractions are made of pieces the same size. The bottom is ${b} both times.`, picture([{ n: a, d: b }, { n: c, d }])), step(`${verb} just the tops: ${a} ${op} ${c}. The bottom stays ${b}.${end} What do you get?`, lines(`${an}/${ad} ${op} ${bn}/${bd}`, `top: ${a} ${op} ${c} = ?`)));
    const changes = [a !== x ? `${an}/${ad} = ${x}/${both}` : "", c !== y ? `${bn}/${bd} = ${y}/${both}` : ""].filter(Boolean);
    return plan(slip,
      step("The bottoms are different, so the pieces are different sizes. We can't put them together yet.", picture([{ n: a, d: b }, { n: c, d }])),
      step(`Cut them into pieces that match. ${changes.join(", and ")}.`, lines(...changes)),
      step(`Now ${op === "+" ? "add" : "take away"} just the tops: ${x} ${op} ${y}. The bottom stays ${both}.${end} What do you get?`, lines(`${x}/${both} ${op} ${y}/${both} = ?`)));
  }],
  [/^What is (\d+)\/(\d+) of (\d+)\?/, ([, n, d, whole], q) => {
    const part = +whole / +d;
    if (!Number.isInteger(part)) return null;
    return plan(q.picked && num(q.picked) === part && +n > 1 ? `${part} is just 1/${d} of ${whole}. We need ${n} of those parts.` : null,
      step(`The bottom number says to split ${whole} into ${d} equal parts.`, { kind: "bars", rows: [{ parts: Array.from({ length: +d }, () => ({ size: 1, label: "?", tone: "ask" as const })), total: whole }] }),
      +n === 1 ? step(`How many are in 1 part? What is ${whole} ÷ ${d}?`, lines(`${whole} ÷ ${d} = ?`)) : step(`Each part is ${whole} ÷ ${d} = ${part}. The top number says to take ${n} parts. What is ${n} × ${part}?`, lines(`${whole} ÷ ${d} = ${part}`, `${n} × ${part} = ?`)));
  }],
  [/^(0?\.\d+) written as a fraction/, ([, n], q) => {
    const size = n.split(".")[1].length, value = Number(n.split(".")[1]), p = fraction(q.picked);
    const name = size === 1 ? "tenths" : "hundredths";
    return plan(p && p.n === value && p.d !== 10 ** size ? `The top is right. Now check the bottom: is it tenths or hundredths?` : p && p.d === value ? "Those numbers are upside down. The bottom tells the size of the parts." : null,
      step(`Count the digits after the point. ${size === 1 ? "One digit means tenths" : "Two digits means hundredths"}.`, { kind: "hundredths", items: [{ n: value, d: size === 1 ? 10 : 100 }] }),
      step(`Read ${n} as "${value} ${name}". Write ${value} on top. What goes on the bottom for ${name}?`, lines(`${n} = ${value} ${name}`)));
  }],
  [/^Which is greater: (0?\.\d+) or (0?\.\d+)\?/, ([, a, b]) => {
    const size = Math.max(a.length, b.length);
    return plan(null, step("More digits does not mean a bigger number. Look at the first digit after the point, the tenths.", lines(a, b)), step("Write a zero on the end so both have the same number of digits. Now which one is greater?", lines(a.padEnd(size, "0"), b.padEnd(size, "0"))));
  }],

  /* measuring around, in other words */
  [/^(?:A rectangle has sides (\d+) cm, (\d+) cm, \1 cm, and \2 cm\.|Walk around a rectangle (\d+) cm long and (\d+) cm wide\.|A rectangular garden is (\d+) meters long and (\d+) meters wide\. A (\d+)-meter gate)/, (m, q) => {
    const [a, b] = m.slice(1, 7).filter(Boolean).map(Number), gate = m[7] ? Number(m[7]) : 0;
    const picked = q.picked ? num(q.picked) : NaN, half = a + b, unit = gate ? "m" : "cm";
    const around: CoachPicture = { kind: "rectangle", w: a, h: b, wLabel: `${a} ${unit}`, hLabel: `${b} ${unit}`, edge: true };
    const slip = picked === a * b ? `${picked} is the space inside. We want the distance around the outside.` : picked === half ? `${picked} is only 2 of the sides. A rectangle has 4 sides.` : gate && picked === 2 * half ? `${picked} is all the way around. The gate does not need a fence, so take it off.` : null;
    return plan(slip,
      step(`One long side and one short side is ${a} + ${b} = ${half}. That gets you halfway around.`, around),
      gate ? step(`All the way around is ${half} + ${half} = ${2 * half}. The gate takes up ${gate} of that. What is ${2 * half} − ${gate}?`, lines(`${half} + ${half} = ${2 * half}`, `${2 * half} − ${gate} = ?`))
        : step(`Now go the other half. It is ${half} again. What is ${half} + ${half}?`, lines(`${a} + ${b} = ${half}`, `${half} + ${half} = ?`)));
  }],
  [/^You have (\d+) pounds of nuts\. Each bag holds 1\/(\d+) pound/, ([, pounds, d]) => plan(null,
    step(`Start with just 1 pound. A bag holds 1/${d} of a pound, so 1 pound fills ${d} bags.`, { kind: "fractions", whole: "bar", items: [{ n: 1, d: +d }] }),
    step(`Each pound fills ${d} bags, and you have ${pounds} pounds. What is ${pounds} × ${d}?`, lines(`1 pound: ${d} bags`, `${pounds} × ${d} = ?`)))],

  /* parts of a whole */
  [/^(?:A bar has (\d+) equal parts\. (\d+) parts? (?:is|are) shaded|A design has (\d+) equal tiles\. (\d+) tiles? (?:is|are) blue)/, ([, d1, n1, d2, n2], q) => {
    const d = Number(d1 ?? d2), n = Number(n1 ?? n2), p = fraction(q.picked);
    return plan(p && p.n === d - n && p.d === d ? `${p.n} is how many are not colored. We want the colored ones.` : p && p.n === d && p.d === n ? "Those numbers are upside down. The number of parts in the whole goes on the bottom." : null,
      step(`The bottom number is how many equal parts there are in all. Here it is ${d}.`, lines(`?/${d}`)),
      step(`The top number is how many are colored. Look for that number in the question. What is the fraction?`, lines(`colored parts`, `all ${d} parts`)));
  }],
  [/^Write (0?\.\d+) as a fraction with denominator (\d+)/, ([, n, d]) => plan(null,
    step(`The denominator is the bottom number. It tells us there are ${d} equal parts in all.`, { kind: "hundredths", items: [{ n: Math.round(Number(n) * +d), d: +d === 10 ? 10 : 100 }] }),
    step(`Read ${n} out loud as ${+d === 10 ? "tenths" : "hundredths"}. How many ${+d === 10 ? "tenths" : "hundredths"} is it? That number goes on top.`, lines(`${n} = ?/${d}`)))],
  [/^(?:One of (\d+) equal parts of a whole is shaded|A garden uses 1\/(\d+) of a plot)/, ([, one, two]) => {
    const d = Number(one ?? two);
    return plan(null, step(`Here is 1/${d} of the whole. The answer has to cover just as much.`, { kind: "fractions", whole: "bar", items: [{ n: 1, d }] }),
      step(`If you cut every piece into the same number of smaller pieces, the top and bottom grow the same number of times. In which choice is the bottom ${d} times the top?`, lines(`1/${d}`, `top × ${d} = bottom`)));
  }],

  /* time */
  [/^A party starts at (\d+):00\. It lasts (\d+) hours?/, ([, h, n]) => plan(null, step(`Start at ${h}:00. Every hour, the short hand moves ahead by 1 number.`, { kind: "clocks", clocks: [{ h: +h, m: 0, caption: "Starts" }], between: `${more(+n, "hour")} later` }),
    step(`Count on ${more(+n, "hour")} from ${h}. Where does the short hand land?`, lines(`${h}:00`, `${more(+n, "hour")} later: ?`)))],
  [/^It is (\d+):(\d+)\. What time will it be in (\d+) minutes/, ([, h, m, n]) => +m + +n < 60 ? plan(null, step(`Start at ${h}:${m}. The hour stays ${h}, because we don't pass 12.`, { kind: "clocks", clocks: [{ h: +h, m: +m, caption: "Now" }], between: `${n} minutes later` }),
    step(`Add the minutes: ${m} + ${n}. What time is that?`, lines(`${m} + ${n} = ?`))) : null],

  /* factors */
  [/(?:Which number is a factor of (\d+)|A shelf has (\d+) treats)/, ([, a, b], q) => {
    const n = Number(a ?? b), picked = q.picked ? num(q.picked) : NaN, fits = Math.floor(n / picked);
    return plan(picked && n % picked ? picked > n ? `${picked} is bigger than ${n}. A factor can't be bigger.` : `Let's test ${picked}. ${picked} × ${fits} = ${picked * fits}, so ${n} has ${n - picked * fits} left over.` : null,
      step(`${b ? `We need equal groups with none left over.` : `A factor of ${n} splits ${n} into equal groups with none left over.`}`, lines(`? × ? = ${n}`)),
      step(`Try each number that is left. Count by it. Which one lands right on ${n}?`, lines(...q.choices.filter((c) => c !== q.picked).map((c) => `Count by ${c}s`))));
  }],
  [/^Which number is a multiple of (\d+)\?/, ([, n], q) => {
    const by = +n, answer = num(q.correct), picked = q.picked ? num(q.picked) : NaN;
    const seen = upTo(by, answer);
    return plan(picked % by ? `Let's test ${picked}. ${by} × ${Math.floor(picked / by)} = ${by * Math.floor(picked / by)}, so ${picked} has ${picked % by} left over.` : null,
      step(`Multiples of ${by} are the numbers you say when you count by ${by}s.`, lines(`${by}, ${by * 2}, ${by * 3}, ...`)),
      step(`Keep counting by ${by}s. ${answer === by ? "Which number here do you land on?" : `${seen.join(", ")}. What comes next?`}`, lines(answer === by ? `${by} × 1 = ?` : `${seen.join(", ")}, ?`)));
  }],
  [/^A factor pair of (\d+) is/, ([, n], q) => {
    const m = q.picked?.match(/(\d+) and (\d+)/);
    return plan(m ? `Let's test ${m[1]} and ${m[2]}. ${m[1]} × ${m[2]} = ${+m[1] * +m[2]}. We need ${n}.` : null,
      step(`A factor pair is two numbers you multiply to make ${n}.`, lines(`? × ? = ${n}`)),
      step(`Multiply each pair. Which pair makes exactly ${n}?`, lines(...q.choices.filter((c) => c !== q.picked).map((c) => `${c.replace(" and ", " × ")} = ?`))));
  }],
  [/^What kind of angle measures (\d+) degrees/, ([, deg]) => plan(null, step("A square corner is 90 degrees. That is a right angle. A straight line is 180 degrees.", lines("right = 90", "straight = 180")), step(`Smaller than 90 is acute. Between 90 and 180 is obtuse. Where does ${deg} go?`, { kind: "angle", mode: "plain", degrees: +deg }))],
];

/** Story questions: their explanations hold the number sentences, so teach those. */
function story(q: Ask, picture: MathVisual | null): MathPlan | null {
  const found = [...q.explanation.matchAll(/(\d[\d,.]*\d|\d)(?: \w+)? ([-+−×÷]) (\d[\d,.]*\d|\d) = (\d[\d,.]*\d|\d)/g)].map((m) => ({ a: m[1].replace(/,/g, ""), op: OPS[m[2]], b: m[3].replace(/,/g, ""), total: m[4].replace(/,/g, "") }))
    .filter((e) => solve(Number(e.a), e.op, Number(e.b)) === Number(e.total));
  if (!found.length) return null;
  const last = found[found.length - 1];
  // "8 + 6 = 14, so he needs 6 more": the unknown is inside the sentence, not at its end.
  const answer = num(q.correct);
  if (Number(last.total) !== answer) {
    if (last.op === "+" && Number(last.b) === answer) return plan(null, step(`We have ${last.a} and want to get to ${last.total}. How far is it from ${last.a} to ${last.total}?`, picture ?? undefined), step(`Start at ${last.a} and count up to ${last.total}. How many did you count?`, lines(`${last.a} + ? = ${last.total}`)));
    return null;
  }
  const words: Record<Op, string> = { "+": "putting together, so we add", "−": "finding what is left or how far apart, so we subtract", "×": "equal groups, so we multiply", "÷": "splitting into equal groups, so we divide" };
  const first = found.slice(0, -1);
  const slip = q.picked && first.some((e) => Number(e.total) === num(q.picked!)) ? `${q.picked} is only the first part. There is one more thing to do.` : q.picked && !first.length ? slipFor(last.a, last.op, last.b, num(q.picked), false) : null;
  const done = first.map((e) => `${e.a} ${e.op} ${e.b} = ${e.total}`);
  return plan(slip,
    first.length ? step(`This one takes ${first.length + 1} steps. First, ${done.join(", then ")}.`, picture ?? lines(...done)) : step(`Picture what is happening. This is ${words[last.op]}: ${last.a} ${last.op} ${last.b}.`, picture ?? lines(`${last.a} ${last.op} ${last.b} = ?`)),
    ...(first.length ? [step(`Next is ${words[last.op]}. What is ${last.a} ${last.op} ${last.b}?`, lines(...done, `${last.a} ${last.op} ${last.b} = ?`))] : operation(last.a, last.op, last.b).slice(-3)));
}

export function mathPlan(q: Ask, picture: MathVisual | null): MathPlan | null {
  const prompt = q.prompt.replace(/\s+/g, " ").trim();
  for (const [pattern, build] of RULES) {
    const found = prompt.match(pattern) ?? q.prompt.match(pattern);
    if (!found) continue;
    const made = build(found, q);
    if (made?.steps.length) return made;
  }
  return story(q, picture);
}
