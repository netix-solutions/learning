// More questions for the math skills that had only a few at a level, so children stop
// meeting the same ones. The wording matches questions already in the bank, so lessons,
// pictures and tips recognize them. Every answer is computed here, and
// validate-more-practice.mjs solves each prompt again from its words alone.
import { numberLineRow, numberLineQuestions } from "../number-line-content.mjs";

const PER_LEVEL = 20;
const NUMBER_LINES = 36;
const NAMES = { 2: ["one half", "halves"], 3: ["one third", "thirds"], 4: ["one fourth", "fourths"] };
const COINS = { quarter: [25, "quarters"], dime: [10, "dimes"], nickel: [5, "nickels"], penny: [1, "pennies"] };

const cents = (c) => (c < 100 ? `${c} cents` : `$${Math.floor(c / 100)}.${String(c % 100).padStart(2, "0")}`);
const clock = (m) => { const t = ((m % 720) + 720) % 720; return `${Math.floor(t / 60) || 12}:${String(t % 60).padStart(2, "0")}`; };
const dec = (x) => String(Math.round(x * 1000) / 1000);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const simplify = (n, d) => { const k = gcd(n, d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const near = (n, ...first) => [...first, n + 1, n - 1, n + 2, n + 10, n + 3].filter((x) => x >= 0 && x !== n);
const unit = (list, u) => list.filter((x) => x !== null).map((x) => `${x} ${u}`);
const range = (a, b, step = 1) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step);
const pairs = (as, bs) => as.flatMap((a) => bs.map((b) => [a, b]));
const triples = (as, bs, cs) => pairs(as, bs).flatMap(([a, b]) => cs.map((c) => [a, b, c]));

/** The same well-mixed order every time, so the generated file never changes by itself. */
function mixed(list, seed = 7) {
  const out = list.slice();
  let s = seed;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = Math.floor((s / 2147483648) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** @param {Set<string>} taken prompts already in the bank, as "grade|prompt" */
export function morePracticeRows(taken) {
  const rows = [];
  const used = new Set(taken);
  /** Adds up to `limit` questions, trying each item in a mixed order. `make` returns [prompt, answer, wrong, explanation]. */
  function fill(grade, topic, difficulty, standard, items, make, limit = PER_LEVEL) {
    let added = 0;
    for (const item of mixed(items)) {
      if (added === limit) break;
      const [prompt, answer, wrong, explanation] = make(...[item].flat());
      if (used.has(`${grade}|${prompt}`)) continue;
      const others = [...new Set(wrong.map(String))].filter((w) => w !== String(answer)).slice(0, 3);
      if (others.length < 3) throw new Error(`Needs more wrong choices: ${prompt}`);
      used.add(`${grade}|${prompt}`);
      const n = rows.length, at = (n * 7 + Math.floor(n / 4)) % 4;
      const choices = [...others.slice(n % 3), ...others.slice(0, n % 3)];
      choices.splice(at, 0, String(answer));
      rows.push({ subject_id: "math", grade, difficulty, skill: `${grade}.${topic}`, standard, prompt, explanation, xp: difficulty === 3 ? 15 : 10, kind: "mcq", payload: null, answer: null, choices, answer_index: at });
      added++;
    }
  }

  // ---- Grade 1 ----
  fill("1", "time", 1, "MA.1.M.2", range(1, 12), (h) => [`The short hand points to ${h}. The long hand points to 12. What time is it?`, `${h}:00`, [`${h}:30`, `${h % 12 + 1}:00`, `${(h + 10) % 12 + 1}:00`], `When the long hand is on 12, it is ${h} o'clock.`]);
  fill("1", "time", 2, "MA.1.M.2", range(1, 11), (h) => [`The short hand is between ${h} and ${h + 1}. The long hand points to 6. What time is it?`, `${h}:30`, [`${h + 1}:30`, `${h}:00`, `${h + 1}:00`], `The long hand on 6 means half past. The short hand has passed ${h}, so it is ${h}:30.`]);
  fill("1", "time", 3, "MA.1.M.2", pairs(range(1, 9), [1, 2, 3]), (h, n) => [`A party starts at ${h}:00. It lasts ${n} hour${n > 1 ? "s" : ""}. When does it end?`, `${h + n}:00`, [`${h}:30`, `${h}:00`, `${h + n}:30`], `Count on ${n} hour${n > 1 ? "s" : ""} from ${h}:00 to get ${h + n}:00.`]);
  fill("1", "measure", 1, "MA.1.M.1", pairs(range(3, 15), range(2, 14)).filter(([a, b]) => a !== b && Math.abs(a - b) < 7), (a, b) => [`A pencil is ${a} cubes long. A crayon is ${b} cubes long. Which is true?`, a > b ? "The pencil is longer." : "The crayon is longer.", ["The pencil is longer.", "The crayon is longer.", "They are the same.", "You cannot tell."], `${Math.max(a, b)} is more than ${Math.min(a, b)}, so the ${a > b ? "pencil" : "crayon"} is longer.`]);
  fill("1", "measure", 2, "MA.1.M.1", pairs(range(6, 18), range(2, 12)).filter(([a, b]) => a - b > 1), (a, b) => [`A ribbon is ${a} inches long. A string is ${b} inches long. How much longer is the ribbon?`, `${a - b} inches`, unit([a + b, a, a - b + 1, a - b + 2], "inches"), `${a} - ${b} = ${a - b}.`]);
  fill("1", "measure", 3, "MA.1.M.1", triples(range(3, 12), range(2, 13), range(4, 14)).filter(([a, b, c]) => new Set([a, b, c]).size === 3), (a, b, c) => {
    const [s, m, l] = [["red", a], ["blue", b], ["green", c]].sort((x, y) => x[1] - y[1]).map((x) => x[0]);
    return [`Red is ${a} inches. Blue is ${b} inches. Green is ${c} inches. What is the order from shortest to longest?`, `${s}, ${m}, ${l}`, [`${l}, ${m}, ${s}`, `${m}, ${s}, ${l}`, `${s}, ${l}, ${m}`], `Put the numbers in order: ${[a, b, c].sort((x, y) => x - y).join(", ")}.`];
  });
  fill("1", "money", 2, "MA.1.M.2", ["nickel", "dime", "penny"].flatMap((c) => range(2, 10).map((n) => [n, c])), (n, c) => { const [v, many] = COINS[c]; return [`How much are ${n} ${many} worth?`, `${n * v} cents`, unit([n * v + v, n * v - v, n * v + 5, n * v + 10, n * v + 2], "cents"), `Count by ${v}s, ${n} times: ${n * v} cents.`]; });
  fill("1", "money", 3, "MA.1.M.2", pairs(range(1, 8), range(2, 9)), (d, p) => [`You have ${d} dime${d > 1 ? "s" : ""} and ${p} pennies. How much money is that?`, `${10 * d + p} cents`, unit([d + p, 10 * p + d, 10 * d + p + 10, 10 * d + p + 1], "cents"), `${d} ten${d > 1 ? "s" : ""} and ${p} ones make ${10 * d + p} cents.`]);

  // ---- Grade 2 ----
  const past = (h, k) => `${h}:${String((5 * k) % 60).padStart(2, "0")}`;
  fill("2", "time", 1, "MA.2.M.2", pairs(range(1, 11), [1, 2, 4, 5, 7]), (h, k) => [`The short hand is just past ${h}. The long hand points to ${k}. What time is it?`, past(h, k), [`${h}:${String(k).padStart(2, "0")}`, past(h + 1, k), past(h, k + 1)], `Count by 5s to the ${k}: ${5 * k} minutes. It is ${5 * k} minutes past ${h}.`]);
  fill("2", "time", 2, "MA.2.M.2", pairs(range(2, 11), ["quarter past", "half past", "quarter to"]), (h, w) => {
    const t = h * 60 + { "quarter past": 15, "half past": 30, "quarter to": -15 }[w];
    return [`Which clock time means ${w} ${h}?`, clock(t), [60 * h + 15, 60 * h + 30, 60 * h - 15, 60 * h + 45].map(clock), `A quarter of an hour is 15 minutes, and half an hour is 30 minutes. That makes ${clock(t)}.`];
  });
  fill("2", "time", 3, "MA.2.M.2", pairs(range(65, 650, 15), [10, 15, 20, 25, 30, 35]), (s, n) => [`It is ${clock(s)}. What time will it be in ${n} minutes?`, clock(s + n), [clock(s + n + 5), clock(s + n - 5), clock(s + n + 60)], `Count on ${n} minutes from ${clock(s)} to get ${clock(s + n)}.`]);
  const coins = (level, list) => fill("2", "money", level, "MA.2.M.2", list, (...flat) => {
    const parts = flat.length === 2 ? [flat] : [flat.slice(0, 2), flat.slice(2)];
    const v = parts.reduce((sum, [n, c]) => sum + n * COINS[c][0], 0);
    return [`How much are ${parts.map(([n, c]) => `${n} ${n === 1 ? c : COINS[c][1]}`).join(" and ")} worth in all?`, `${v} cents`, unit([v + 5, v - 5 > 0 ? v - 5 : null, v + 10, v + 1], "cents"), `Count the coins with the biggest value first. The total is ${v} cents.`];
  });
  coins(1, [...range(3, 9).map((n) => [n, "dime"]), ...range(3, 15).map((n) => [n, "nickel"]), ...range(6, 9).map((n) => [n, "penny"])]);
  coins(2, [["quarter", "dime"], ["quarter", "nickel"], ["quarter", "penny"], ["dime", "nickel"], ["dime", "penny"], ["nickel", "penny"]].flatMap(([a, b]) => pairs(range(1, 6), range(2, 5)).map(([n, m]) => [n, a, m, b])).filter(([n, a, m, b]) => n * COINS[a][0] + m * COINS[b][0] < 100));
  fill("2", "money", 3, "MA.2.M.2", pairs(range(15, 90, 5), [50, 75, 100]).filter(([p, c]) => c - p >= 10), (p, c) => [`A snack costs ${p} cents. You pay with ${c === 100 ? "one dollar" : `${c} cents`}. How much do you get back?`, `${c - p} cents`, unit([c - p + 10, c - p - 5, c - p + 5, p], "cents"), `${c} - ${p} = ${c - p}.`]);
  for (const [u, things] of [["inches", ["a crayon", "a fork", "a phone"]], ["feet", ["a door", "a bed", "a car"]], ["yards", ["a soccer field", "a long driveway"]], ["centimeters", ["a bean", "a paper clip", "a ladybug"]]])
    fill("2", "measure", 1, "MA.2.M.1", things, (w) => [`Which unit is best for measuring the length of ${w}?`, u, { inches: ["feet", "yards", "miles"], feet: ["miles", "pounds", "ounces"], yards: ["inches", "centimeters", "pounds"], centimeters: ["meters", "feet", "yards"] }[u], `Use ${u} so the number is easy to work with.`]);
  fill("2", "measure", 2, "MA.2.M.1", pairs(range(41, 95), range(16, 68)).filter(([a, b]) => a - b > 10 && a % 10 < b % 10), (a, b) => [`One rope is ${a} feet long. Another is ${b} feet long. How much longer is the first rope?`, `${a - b} feet`, unit([a + b, a - b + 10, a - b - 1, a - b + 1], "feet"), `${a} - ${b} = ${a - b}.`]);
  fill("2", "measure", 3, "MA.2.M.1", triples(range(18, 45, 3), range(12, 36, 4), range(9, 30, 3)).filter(([a, b, c]) => c < a), (a, b, c) => [`Kim has ${a} inches of tape. She buys ${b} more inches, then uses ${c} inches. How much is left?`, `${a + b - c} inches`, unit([a + b, a + b + c, a + b - c + 10, a + b - c - 1], "inches"), `${a} + ${b} = ${a + b}, and ${a + b} - ${c} = ${a + b - c}.`]);
  const votes = triples(range(3, 16), range(4, 17), range(5, 15)).filter(([a, b, c]) => new Set([a, b, c]).size === 3);
  const poll = (a, b, c) => `Votes for a class pet: cats ${a}, dogs ${b}, fish ${c}.`;
  const placed = (a, b, c) => [["cats", a], ["dogs", b], ["fish", c]].sort((x, y) => y[1] - x[1]);
  fill("2", "data", 1, "MA.2.DP.1", votes, (a, b, c) => { const v = placed(a, b, c); return [`${poll(a, b, c)} Which got the most votes?`, v[0][0], [v[1][0], v[2][0], "a tie"], `${v[0][1]} is the biggest number.`]; });
  fill("2", "data", 2, "MA.2.DP.1", votes.slice().reverse(), (a, b, c) => { const v = placed(a, b, c), d = v[0][1] - v[2][1]; return [`${poll(a, b, c)} How many more votes did ${v[0][0]} get than ${v[2][0]}?`, d, near(d, v[0][1] + v[2][1], v[0][1]), `${v[0][1]} - ${v[2][1]} = ${d}.`]; });
  fill("2", "data", 3, "MA.2.DP.1", votes.filter((v) => v[0] % 2), (a, b, c) => [`${poll(a, b, c)} How many children voted in all?`, a + b + c, near(a + b + c, a + b, b + c), `${a} + ${b} + ${c} = ${a + b + c}.`]);
  fill("2", "frac", 1, "MA.2.FR.1", pairs(["sandwich", "pie", "cake", "garden", "paper strip", "granola bar"], [2, 3, 4]), (thing, n) => [`A ${thing} is cut into ${n} equal parts. You take 1 part. How much did you take?`, NAMES[n][0], ["one half", "one third", "one fourth", "all of it"], `${n} equal parts are ${NAMES[n][1]}. One part is ${NAMES[n][0]}.`]);
  fill("2", "frac", 2, "MA.2.FR.1", pairs(["pizza", "pie", "cake", "sandwich"], [[3, 2], [4, 2], [4, 3]].map((x) => x.join())).map(([t, x]) => [t, ...x.split(",").map(Number)]), (thing, n, k) => [`A ${thing} is cut into ${n} equal parts. ${k} parts are shaded. What fraction is shaded?`, `${k} ${NAMES[n][1]}`, [`1 ${NAMES[n][1].slice(0, -1)}`, `${n} ${NAMES[n][1]}`, `${k} halves`, `${k} ${NAMES[n === 3 ? 4 : 3][1]}`], `The ${n} equal parts are ${NAMES[n][1]}. ${k} of them are shaded, so it is ${k} ${NAMES[n][1]}.`]);
  fill("2", "frac", 3, "MA.2.FR.1", pairs(["pizza", "cake", "sandwich", "melon"], ["3,1", "3,2", "4,1", "4,2", "4,3"]).map(([t, x]) => [t, ...x.split(",").map(Number)]), (thing, n, k) => {
    const say = (x) => (x === 0 ? "none" : `${x} ${x === 1 ? NAMES[n][1].slice(0, -1) : NAMES[n][1]}`);
    return [`You eat ${say(k)} of a ${thing}. How much is left?`, say(n - k), [say(k), ...range(0, n).map(say).filter((x) => x !== say(n - k))], `${n} ${NAMES[n][1]} make the whole ${thing}. ${n} - ${k} = ${n - k}.`];
  });
  fill("2", "skip", 1, "MA.2.AR.3", range(110, 870, 10), (a) => [`Count by 10s: ${a}, ${a + 10}, ${a + 20}, ?.`, a + 30, [a + 31, a + 40, a + 21, a + 25], `Add 10 again: ${a + 20} + 10 = ${a + 30}.`]);
  fill("2", "skip", 3, "MA.2.AR.3", [...pairs(["bicycle", "scooter"], range(3, 12)).map(([t, n]) => [t, n, 2]), ...pairs(["wagon", "car"], range(2, 6)).map(([t, n]) => [t, n, 4]), ...range(3, 9).map((n) => ["tricycle", n, 3])], (thing, n, w) => [`There are ${n} ${thing}s. Each ${thing} has ${w} wheels. How many wheels altogether?`, n * w, near(n * w, n + w, n * w + w), `${n} groups of ${w} wheels make ${n * w}.`]);

  // ---- Grade 3 ----
  const length = (n) => (n < 60 ? `${n} minutes` : `${Math.floor(n / 60)} hour${n >= 120 ? "s" : ""} ${n % 60} minutes`);
  const soccer = (s, n) => [`Soccer starts at ${clock(s)} and ends at ${clock(s + n)}. How long is it?`, length(n), [n + 10, n - 10, n + 5, n - 5].map(length), `Count on from ${clock(s)} to ${clock(s + n)}.`];
  fill("3", "time", 1, "MA.3.M.2", pairs(range(60, 660, 60), [20, 25, 35, 40, 45, 50]), soccer);
  fill("3", "time", 2, "MA.3.M.2", pairs(range(95, 640, 25), [25, 35, 40, 45, 50]).filter(([s, n]) => s % 60 + n > 60 && (s + n) % 60), soccer);
  fill("3", "time", 3, "MA.3.M.2", pairs(range(75, 560, 35), [75, 85, 95, 105, 135]), soccer);
  fill("3", "word", 1, "MA.3.AR.1", pairs(range(3, 9), range(3, 9)), (r, c) => [`There are ${r} tables with ${c} chairs at each. How many chairs are there?`, r * c, near(r * c, r + c, r * c + c, r * c - c), `${r} × ${c} = ${r * c}.`], 10);
  fill("3", "word", 1, "MA.3.AR.1", pairs(range(3, 9), range(3, 9)), (g, e) => [`${g * e} stickers are shared equally by ${g} friends. How many does each friend get?`, e, near(e, g * e - g, e + 2), `${g * e} ÷ ${g} = ${e}.`], 10);
  fill("3", "word", 2, "MA.3.AR.1", triples(range(3, 8), range(3, 9), range(6, 19)), (r, c, x) => [`Lia has ${r} bags of ${c} beads and ${x} loose beads. How many beads in all?`, r * c + x, near(r * c + x, r * c, r + c + x), `${r} × ${c} = ${r * c}. Then ${r * c} + ${x} = ${r * c + x}.`], 10);
  fill("3", "word", 2, "MA.3.AR.1", triples(range(4, 9), range(4, 9), range(5, 14)), (r, c, x) => [`A baker makes ${r} trays of ${c} rolls. She sells ${x}. How many are left?`, r * c - x, near(r * c - x, r * c, r * c + x, r + c), `${r} × ${c} = ${r * c}. Then ${r * c} - ${x} = ${r * c - x}.`], 10);
  fill("3", "word", 3, "MA.3.AR.1", triples(range(40, 90, 5), range(3, 9), range(3, 8)).filter(([s, p, n]) => s - p * n > 3), (s, p, n) => [`Joe has ${s} dollars. He buys ${n} books for ${p} dollars each. How much money is left?`, `${s - p * n} dollars`, unit([p * n, s - p, s - p * n + 10, s - p * n + 1], "dollars"), `${n} × ${p} = ${p * n}. Then ${s} - ${p * n} = ${s - p * n}.`]);
  const graph = triples([2, 3, 4, 5, 10], range(3, 9), range(3, 9)).filter(([, a, b]) => Math.abs(a - b) > 1);
  const stars = (k, a, b) => `On a graph, each star stands for ${k} books. Ada has ${a} stars and Ben has ${b}.`;
  fill("3", "data", 1, "MA.3.DP.1", graph, (k, a, b) => [`${stars(k, a, b)} How many books did Ada read?`, a * k, near(a * k, a, a + k, b * k), `${a} × ${k} = ${a * k}.`]);
  fill("3", "data", 2, "MA.3.DP.1", graph.slice().reverse(), (k, a, b) => [`${stars(k, a, b)} How many books did they read in all?`, (a + b) * k, near((a + b) * k, a + b, a * k, b * k), `${a} + ${b} = ${a + b} stars. Then ${a + b} × ${k} = ${(a + b) * k}.`]);
  fill("3", "data", 3, "MA.3.DP.1", graph.filter(([k]) => k !== 3), (k, a, b) => { const d = Math.abs(a - b); return [`${stars(k, a, b)} What is the difference in books read?`, d * k, near(d * k, d, (a + b) * k), `The difference is ${d} stars. Then ${d} × ${k} = ${d * k}.`]; });

  // ---- Grade 4 ----
  const kinds = ["acute", "right", "obtuse", "straight"];
  const why = ["An acute angle is less than 90 degrees.", "A right angle is exactly 90 degrees.", "An obtuse angle is between 90 and 180 degrees.", "A straight angle is exactly 180 degrees."];
  fill("4", "angle", 1, "MA.4.GR.1", [...range(8, 88, 4), ...range(93, 177, 4)], (d) => { const k = d < 90 ? 0 : 2; return [`What kind of angle measures ${d} degrees?`, kinds[k], kinds, why[k]]; });
  fill("4", "angle", 2, "MA.4.GR.1", [...range(14, 78, 3).map((a) => [90, a]), ...range(25, 160, 6).map((a) => [180, a])], (w, a) => { const n = w === 90 ? "right" : "straight"; return [`A ${n} angle is split into two parts. One part is ${a} degrees. What is the other?`, `${w - a} degrees`, unit([w - a + 10, w + a, a, w - a + 5, w - a + 1], "degrees"), `A ${n} angle is ${w} degrees. ${w} - ${a} = ${w - a}.`]; });
  const tops = triples(range(1, 7), range(1, 7), [5, 6, 7, 8, 9, 10, 12]);
  fill("4", "fracadd", 1, "MA.4.FR.2", tops.filter(([a, b, d]) => a + b < d), (a, b, d) => [`${a}/${d} + ${b}/${d} = ?`, `${a + b}/${d}`, [`${a + b}/${2 * d}`, `${a + b + 1}/${d}`, `${a + b - 1}/${d}`], `The parts are the same size, so add the tops: ${a} + ${b} = ${a + b}.`], 10);
  fill("4", "fracadd", 1, "MA.4.FR.2", tops.filter(([a, b, d]) => a > b && a < d), (a, b, d) => [`${a}/${d} - ${b}/${d} = ?`, `${a - b}/${d}`, [`${a + b}/${d}`, `${a - b + 1}/${d}`, `${a - b}/${2 * d}`], `The parts are the same size, so subtract the tops: ${a} - ${b} = ${a - b}.`], 10);
  fill("4", "fracadd", 2, "MA.4.FR.2", tops.filter(([a, b, d]) => a < d && b < d && a + b > d), (a, b, d) => [`${a}/${d} + ${b}/${d} is more than 1. What is it as a mixed number?`, `1 ${a + b - d}/${d}`, [`1 ${a + b}/${d}`, `2 ${a + b - d}/${d}`, `1 ${a + b - d}/${2 * d}`], `${a + b}/${d} is ${d}/${d} and ${a + b - d}/${d} more, or 1 ${a + b - d}/${d}.`]);
  fill("4", "fracadd", 3, "MA.4.FR.2", tops.filter(([a, b, d]) => a + b < d - 1).flatMap(([a, b, d]) => [[2, 3], [1, 4], [3, 5]].map(([w, x]) => [w, a, x, b, d])), (w, a, x, b, d) => [`You walk ${w} ${a}/${d} miles, then ${x} ${b}/${d} miles. How far is that in all?`, `${w + x} ${a + b}/${d} miles`, unit([`${w + x} ${a + b}/${2 * d}`, `${w + x + 1} ${a + b}/${d}`, `${w + x} ${a + b + 1}/${d}`], "miles"), `Add the wholes: ${w + x}. Add the parts: ${a + b}/${d}.`]);
  fill("4", "div", 3, "MA.4.NSO.2", pairs(range(22, 90), range(4, 9)).filter(([n, k]) => n % k), (n, k) => [`${n} students ride in vans. Each van holds ${k}. How many vans are needed for everyone?`, Math.ceil(n / k), [Math.floor(n / k), Math.ceil(n / k) + 1, n - k, Math.ceil(n / k) + 2], `${n} ÷ ${k} is ${Math.floor(n / k)} with ${n % k} left. The extra students need one more van.`]);
  const measures = [["feet", 12, "inches"], ["meters", 100, "centimeters"], ["hours", 60, "minutes"], ["pounds", 16, "ounces"], ["yards", 3, "feet"], ["kilograms", 1000, "grams"]];
  fill("4", "convert", 1, "MA.4.M.1", measures.flatMap((m) => range(2, 9).map((n) => [n, ...m])), (n, a, k, b) => [`How many ${b} are in ${n} ${a}?`, n * k, [n + k, n * k + k, n * k * 10, n * k - k], `Each of the ${n} ${a} is ${k} ${b}. ${n} × ${k} = ${n * k}.`]);
  fill("4", "convert", 2, "MA.4.M.1", measures.flatMap((m) => pairs(range(2, 7), range(2, 11)).filter(([, b]) => b < m[1]).map(([a, b]) => [a, b, ...m])), (a, b, u, k, v) => [`How many ${v} are in ${a} ${u} and ${b} ${v}?`, a * k + b, [a * k, a + b, a * k + b + k, a * k + b + 1], `${a} × ${k} = ${a * k}. Then add ${b} to get ${a * k + b}.`]);
  fill("4", "convert", 3, "MA.4.M.1", [["liters", 1000, "milliliters"], ["meters", 100, "centimeters"], ["feet", 12, "inches"]].flatMap((m) => pairs(range(2, 6), range(3, 10)).filter(([l, n]) => (l * m[1]) % n === 0 && l * m[1] / n > 3).map(([l, n]) => [l, n, ...m])), (l, n, u, k, v) => [`You split ${l} ${u} into ${n} equal parts. How many ${v} are in each part?`, l * k / n, [l * k, l * k / n * 2, l * n, l * k / n + 10, l * k / n + 1], `${l} ${u} is ${l * k} ${v}. ${l * k} ÷ ${n} = ${l * k / n}.`]);

  // ---- Grade 5 ----
  fill("5", "fracmul", 1, "MA.5.FR.2", pairs(range(3, 9), range(3, 12)), (d, q) => [`What is 1/${d} of ${d * q}?`, q, [d * q - d, q + 1, d * d * q, q + 2], `${d * q} ÷ ${d} = ${q}.`]);
  fill("5", "fracmul", 2, "MA.5.FR.2", triples(range(2, 7), range(3, 9), range(3, 9)).filter(([a, d]) => a < d && gcd(a, d) === 1), (a, d, q) => [`What is ${a}/${d} of ${d * q}?`, a * q, [q, a * q + a, a * q - 1, a * q + 2, d * q], `1/${d} of ${d * q} is ${q}. Then ${a} × ${q} = ${a * q}.`]);
  fill("5", "decmul", 1, "MA.5.NSO.2", pairs(range(2, 9), range(3, 29)).filter(([, b]) => b % 10), (a, t) => { const b = t / 10, v = a * t / 10; return [`What is ${a} times ${dec(b)}?`, dec(v), [dec(v * 10), dec(a + b), dec(v + 1), dec(v / 10)], `Multiply as whole numbers, then place the point. The answer is ${dec(v)}.`]; });
  fill("5", "decmul", 2, "MA.5.NSO.2", pairs(range(2, 26), range(2, 9)).filter(([a]) => a % 10), (s, t) => { const v = s * t / 100; return [`What is ${dec(s / 10)} times ${dec(t / 10)}?`, dec(v), [dec(v * 10), dec(v / 10), dec((s + t) / 10), dec(v + 1)], `Multiply as whole numbers, then place the point. The answer is ${dec(v)}.`]; });
  fill("5", "decmul", 3, "MA.5.NSO.2", pairs(range(3, 9), range(4, 14)).filter(([n, e]) => (n * e) % 10 && e !== 10 && !/^(8|11)/.test(String(n * e / 10))), (n, e) => { const v = e / 10, t = n * e / 10; return [`A ${dec(t)} meter rope is cut into ${n} equal pieces. How long is each piece?`, `${dec(v)} meters`, unit([dec(v * 10), dec(v / 10), dec(v + 0.2)], "meters"), `Think ${n * e} tenths shared by ${n}. Each piece is ${dec(v)} meters.`]; }, 12);
  fill("5", "decmul", 3, "MA.5.NSO.2", pairs(range(3, 8), range(85, 245, 15)), (q, c) => [`One juice costs ${cents(c)}. How much do ${q} juices cost?`, cents(q * c), [cents(q * c + 100), cents(q * c - 50), cents(q * c + 25)], `${q} groups of ${cents(c)} is ${cents(q * c)}.`], 8);
  fill("5", "coord", 1, "MA.5.GR.4", pairs(range(0, 9), range(0, 9)).filter(([x, y]) => x !== y), (x, y) => [`Start at (0, 0). Go right ${x} and up ${y}. Where are you?`, `(${x}, ${y})`, [`(${y}, ${x})`, `(${x + 1}, ${y})`, `(${x}, ${y + 1})`], "The first number is how far right. The second is how far up."]);
  fill("5", "coord", 2, "MA.5.GR.4", triples(range(1, 6), range(1, 6), [1, 2, 3, 4]).flatMap(([x, y, dx]) => [2, 3, 5].filter((dy) => dy !== dx && x + dx < 10 && y + dy < 11).map((dy) => [x, y, dx, dy])), (x, y, dx, dy) => [`A robot is at (${x}, ${y}). It moves right ${dx} and up ${dy}. Where is it now?`, `(${x + dx}, ${y + dy})`, [`(${x + dy}, ${y + dx})`, `(${x + dx}, ${y})`, `(${x + dx + 1}, ${y + dy})`], `Add ${dx} to the first number and ${dy} to the second.`]);
  fill("5", "coord", 3, "MA.5.GR.4", triples(range(1, 9), range(1, 6), range(4, 12)).filter(([, a, b]) => b - a > 2), (x, a, b) => [`How far is it from (${x}, ${a}) to (${x}, ${b})?`, `${b - a} units`, unit([b + a, b, b - a + 1, b - a - 1], "units"), `The first numbers match, so subtract the second numbers: ${b} - ${a} = ${b - a}.`]);
  // Four scores with exactly one repeat and a whole-number mean.
  const scores = triples(range(3, 14), range(2, 15), range(4, 16)).filter(([m, p, q]) => new Set([m, p, q]).size === 3 && (2 * m + p + q) % 4 === 0).map(([m, p, q]) => [m, p, m, q]);
  const list = (s) => `Scores: ${s.join(", ")}.`;
  fill("5", "data", 1, "MA.5.DP.1", scores, (...s) => { const hi = Math.max(...s), lo = Math.min(...s); return [`${list(s)} What is the range?`, hi - lo, near(hi - lo, hi, lo), `Take the smallest from the largest: ${hi} - ${lo} = ${hi - lo}.`]; }, 12);
  fill("5", "data", 2, "MA.5.DP.1", scores.slice().reverse(), (...s) => { const sum = s.reduce((a, b) => a + b); return [`${list(s)} What is the mean?`, sum / 4, near(sum / 4, sum, Math.max(...s)), `Add them to get ${sum}, then divide by 4.`]; });
  fill("5", "data", 3, "MA.5.DP.1", triples(range(5, 14), range(3, 16), range(4, 17)).filter(([m, a, b]) => 3 * m - a - b > 1 && 3 * m - a - b < 20 && a !== b), (m, a, b) => [`The mean of three scores is ${m}. Two scores are ${a} and ${b}. What is the third?`, 3 * m - a - b, near(3 * m - a - b, 3 * m), `All three add to 3 × ${m} = ${3 * m}. Then ${3 * m} - ${a} - ${b} = ${3 * m - a - b}.`]);
  fill("5", "fracmul", 3, "MA.5.FR.2", triples([1, 2, 3], [2, 3, 4, 5], [1, 2, 3]).flatMap(([a, b, c]) => [3, 4, 5, 8].map((d) => [a, b, c, d])).filter(([a, b, c, d]) => a < b && c < d && gcd(a, b) === 1 && gcd(c, d) === 1), (a, b, c, d) => {
    const v = (a * c) / (b * d);
    const wrong = [[a + c, b + d], [a * c, b + d], [a * c + 1, b * d], [a, b * d + 1]].filter(([x, y]) => Math.abs(x / y - v) > 1e-9).map(([x, y]) => simplify(x, y));
    return [`A recipe needs ${c}/${d} cup of oats. You make ${a}/${b} of it. What amount of oats do you need?`, `${simplify(a * c, b * d)} cup`, unit(wrong, "cup"), `Multiply the tops and the bottoms: ${a} × ${c} = ${a * c} and ${b} × ${d} = ${b * d}.`];
  });

  // ---- Number line rescue, grades 1 and 2: as many adding as taking away ----
  const old = new Set(numberLineQuestions().map((q) => `${q.grade}|${q.prompt}`));
  const LINES = {
    1: [[range(1, 20), (d) => d >= 3 && d <= 9, 20], [range(1, 99), (d) => d === 10, 100], [range(1, 99), (d) => d >= 20 && d <= 50 && d % 10 === 0, 100]],
    2: [[range(1, 99), (d) => d >= 10 && d <= 60 && d % 10 === 0, 100], [range(11, 99), (d) => d > 11 && d < 30 && d % 10 > 0 && d % 10 < 6, 100], [range(11, 99), (d) => d > 24 && d < 50 && d % 10 > 4, 100]],
  };
  for (const [grade, levels] of Object.entries(LINES)) levels.forEach(([spots, fits], i) => {
    for (const way of [1, -1]) {
      const all = mixed(pairs(spots, spots).filter(([s, t]) => Math.sign(t - s) === way && fits(Math.abs(t - s)) && !old.has(`${grade}|${numberLineRow(grade, i + 1, s, t).prompt}`)), 11 + i);
      const starts = new Set();
      // Different starting places where possible, so the games do not look alike.
      const picked = [...all.filter(([s]) => !starts.has(s) && starts.add(s)), ...all].filter((p, n, whole) => whole.indexOf(p) === n).slice(0, NUMBER_LINES / 2);
      for (const [s, t] of picked) rows.push(numberLineRow(grade, i + 1, s, t));
    }
  });
  return rows;
}
