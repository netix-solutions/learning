import type { BarPart, Coin, MathVisual, VisualQuestion } from "./types";

const num = (text: string) => Number(text.replace(/,/g, ""));
const NAMES: Record<string, Coin> = { penny: "penny", pennies: "penny", nickel: "nickel", nickels: "nickel", dime: "dime", dimes: "dime", quarter: "quarter", quarters: "quarter" };
const part = (size: number, label: string | number, tone?: BarPart["tone"]): BarPart => ({ size, label: String(label), tone });
const repeat = (count: number, make: (i: number) => BarPart) => Array.from({ length: count }, (_, i) => make(i));

/** Joining, taking away or a missing part: counters while numbers are small, then a bar. */
function story(a: number, b: number, mode: "join" | "take" | "missing"): MathVisual | null {
  const total = mode === "join" ? a + b : mode === "take" ? a : b;
  if (total === 0) return null;
  if (total <= 20) return { kind: "counters", a, b, mode };
  if (mode === "join") return { kind: "bars", rows: [{ parts: [part(a, a), part(b, b, "b")], total: "?" }] };
  if (mode === "take") return { kind: "bars", rows: [{ parts: [part(b, b, "b"), part(a - b, "?", "ask")], total: String(a) }] };
  return { kind: "bars", rows: [{ parts: [part(a, a), part(b - a, "?", "ask")], total: String(b) }] };
}

/** Two amounts lined up from the same start, with the extra piece asked for. */
const difference = (nameA: string, a: number, nameB: string, b: number, unit = ""): MathVisual => ({
  kind: "bars",
  rows: [
    { name: nameA, parts: [part(a, `${a}${unit}`)] },
    { name: nameB, parts: [part(b, `${b}${unit}`, "b"), part(a - b, "?", "ask")] },
  ],
});

type Rule = [RegExp, (m: string[], q: VisualQuestion) => MathVisual | null];

const RULES: Rule[] = [
  // Counting and small adding
  [/^What number comes right after (\d+)\?/, ([, n]) => ({ kind: "track", boxes: [...[+n - 2, +n - 1, +n].filter((v) => v >= 0).map(String), "?"] })],
  [/^What number comes right before (\d+)\?/, ([, n]) => ({ kind: "track", boxes: ["?", n, String(+n + 1), String(+n + 2)] })],
  [/^What comes after (\d+) when you count\?/, ([, n]) => ({ kind: "track", boxes: [String(+n - 2), String(+n - 1), n, "?"] })],
  [/visits stops (\d+), (\d+), and (\d+)\. Which stop comes next/, ([, a, b, c]) => ({ kind: "track", boxes: [a, b, c, "?"] })],
  [/^(?:Skip c|C)ount by (?:tens|\d+s):\s+([\d, ]+)(?:\?|…|\.)/, ([, list]) => {
    const seen = list.split(",").map((s) => s.trim()).filter(Boolean).map(num);
    const step = seen[1] - seen[0];
    const next = seen[seen.length - 1] + step;
    const all = [...seen, next];
    return { kind: "number-line", min: seen[0], max: next, step, labels: seen, marks: [{ at: next, label: "?" }], hops: all.slice(1).map((to, i) => ({ from: all[i], to, label: `+${step}` })) };
  }],
  [/^What is 1 more than (\d+)\?/, ([, n]) => ({ kind: "track", boxes: [...[+n - 2, +n - 1, +n].filter((v) => v >= 0).map(String), "?"] })],
  [/^What is 1 less than (\d+)\?/, ([, n]) => ({ kind: "track", boxes: ["?", n, String(+n + 1), String(+n + 2)] })],
  [/^(\d+) and (\d+) more makes what number/, ([, a, b]) => story(+a, +b, "join")],
  [/^(\d+) is (\d+) and how many more/, ([, total, a]) => story(+a, +total, "missing")],
  [/You have (\d+) (?:bags|boxes) of 10 (?:blocks|crayons)/, ([, n]) => ({ kind: "blocks", numbers: [{ value: +n * 10 }] })],
  [/^Find the missing number: (\d+) \+ \? = (\d+)/, ([, a, total]) => story(+a, +total, "missing")],
  [/has ([\d,]+) \w+\. It sells ([\d,]+) \w+\. How many are left/, ([, a, b]) => story(num(a), num(b), "take")],
  [/^There are ([\d,]+) .+?\. Add ([\d,]+) more/, ([, a, b]) => story(num(a), num(b), "join")],
  [/has (\d+) \w+\. (?:She|He|They|\w+) finds (\d+) more/, ([, a, b]) => story(+a, +b, "join")],
  [/has (\d+) \w+\. (?:She|He|They|\w+) (?:gives away|gives|loses|eats) (\d+)/, ([, a, b]) => story(+a, +b, "take")],
  [/^There are (\d+) \w+\. Then (\d+) \w+ away/, ([, a, b]) => story(+a, +b, "take")],
  [/has (\d+) \w+\. (?:He|She|They) wants? (\d+)\. How many more/, ([, a, b]) => story(+a, +b, "missing")],

  // Comparing
  [/^Which is greater: (\d+) or (\d+)\?/, ([, a, b]) => (+a <= 10 && +b <= 10 ? { kind: "dot-rows", rows: [{ label: a, n: +a }, { label: b, n: +b }] } : { kind: "blocks", numbers: [{ value: +a, label: a }, { value: +b, label: b }] })],
  [/train carries (\d+) people\. Another carries (\d+) people/, ([, a, b]) => (+a <= 10 && +b <= 10 ? { kind: "dot-rows", rows: [{ label: a, n: +a }, { label: b, n: +b }] } : { kind: "blocks", numbers: [{ value: +a, label: a }, { value: +b, label: b }] })],
  [/^Which sign makes it true\?\s+(\d+) ___ (\d+)/, ([, a, b]) => (+a < 100 && +b < 100 ? { kind: "blocks", numbers: [{ value: +a, label: a }, { value: +b, label: b }] } : null)],
  [/^Which number is the (?:biggest|smallest)\?/, (_, q) => {
    const values = (q.choices ?? []).map(Number);
    const top = Math.max(...values);
    if (!values.length || values.some((v) => !Number.isInteger(v)) || top > 20) return null;
    const max = top <= 10 ? 10 : 20;
    return { kind: "number-line", min: 0, max, step: 1, labels: Array.from({ length: max + 1 }, (_, i) => i) };
  }],

  // Place value
  [/^In the number (\d+), what is the (?:ones|tens) digit/, ([, n]) => ({ kind: "blocks", numbers: [{ value: +n }] })],
  [/^What is 10 (?:more|less) than (\d+)\?/, ([, n]) => (+n ? { kind: "blocks", numbers: [{ value: +n }] } : null)],
  [/^What is 100 (?:more|less) than (\d+)\?/, ([, n]) => ({ kind: "blocks", numbers: [{ value: +n }] })],
  [/^(\d) hundreds, (\d) tens, and (\d) ones make what number/, ([, a, b, c]) => ({ kind: "blocks", numbers: [{ value: +a * 100 + +b * 10 + +c }] })],
  [/^A counter shows (\d+)\. Add 10+ to it/, ([, n]) => (num(n) < 1000 ? { kind: "blocks", numbers: [{ value: num(n) }] } : { kind: "place-chart", value: num(n) })],
  [/^In (\d+), what is the value of the \w+ digit/, ([, n], q) => (q.grade === "1" ? { kind: "blocks", numbers: [{ value: +n }] } : { kind: "place-chart", value: num(n) })],
  [/^What is the value of the (?:\d|\w+ digit) in ([\d,]+)\?/, ([, n]) => ({ kind: "place-chart", value: num(n) })],
  [/^(\d+) socks are put in pairs/, ([, n]) => ({ kind: "pairs", n: +n })],

  // Measuring lengths
  [/^A (\w+) is (\d+) (?:cubes|blocks) long\. A (\w+) is (\d+) (?:cubes|blocks) long/, ([, a, n, b, m]) => ({ kind: "cube-trains", rows: [{ name: a, n: +n }, { name: b, n: +m }] })],
  [/^A stick is (\d+) cubes long\. A leaf is 2 cubes shorter/, ([, n]) => ({ kind: "cube-trains", rows: [{ name: "stick", n: +n }, { name: "leaf", n: null }] })],
  [/^(\w+)'s tower is (\d+) blocks\. (\w+)'s tower is (\d+) blocks/, ([, a, n, b, m]) => ({ kind: "cube-trains", rows: [{ name: a, n: +n }, { name: b, n: +m }] })],
  [/^A ribbon is (\d+) inches long\. A string is (\d+) inches long\. How much longer/, ([, a, b]) => difference("Ribbon", +a, "String", +b, " in")],
  [/^Red is (\d+) inches\. Blue is (\d+) inches\. Green is (\d+) inches/, ([, a, b, c]) => ({ kind: "bars", rows: [{ name: "Red", parts: [part(+a, a)] }, { name: "Blue", parts: [part(+b, b)] }, { name: "Green", parts: [part(+c, c)] }] })],
  [/rope is (\d+) feet long\. Another is (\d+) feet long\. How much longer/, ([, a, b]) => difference("First rope", +a, "Second rope", +b, " ft")],
  [/has (\d+) inches of tape\. \w+ buys (\d+) more inches, then uses (\d+) inches/, ([, a, b, used]) => ({ kind: "bars", rows: [{ parts: [part(+a, `${a} in`), part(+b, `${b} in`, "b")] }, { parts: [part(+used, `uses ${used} in`), part(+a + +b - +used, "?", "ask")] }] })],

  // Money
  [/^How much (?:are|is) (?:one|(\d+)) (penn(?:y|ies)|nickels?|dimes?|quarters?) worth/, ([, n, name]) => ({ kind: "coins", coins: Array<Coin>(n ? +n : 1).fill(NAMES[name]) })],
  [/(?:How much are|You have) (\d+) (\w+) and (\d+) (\w+?)(?: worth in all\?|\. How much money)/, ([, a, first, b, second]) => (NAMES[first] && NAMES[second] ? { kind: "coins", coins: [...Array<Coin>(+a).fill(NAMES[first]), ...Array<Coin>(+b).fill(NAMES[second])] } : null)],
  [/^Which coin is worth the (?:least|most)\?/, () => ({ kind: "coins", coins: ["penny", "nickel", "dime", "quarter"] })],
  [/^A snack costs (\d+) cents\. You pay with (one dollar|\d+ cents)/, ([, cost, paid]) => ({ kind: "price", costs: `${cost}¢`, pays: paid === "one dollar" ? "$1.00" : paid.replace(" cents", "¢") })],

  // Time
  [/^The short hand points to (\d+)\. The long hand points to 12\./, ([, h]) => ({ kind: "clocks", clocks: [{ h: +h, m: 0 }] })],
  [/^The short hand is between (\d+) and \d+\. The long hand points to 6\./, ([, h]) => ({ kind: "clocks", clocks: [{ h: +h, m: 30 }] })],
  [/^The short hand is (?:just|a little|halfway|\w+)? ?past (\d+)\. The long hand points to (\d+)\./, ([, h, m]) => ({ kind: "clocks", clocks: [{ h: +h, m: (+m % 12) * 5 }] })],
  [/^A party starts at (\d+):(\d+)\. It lasts (\d+) hours?/, ([, h, m, n]) => ({ kind: "clocks", clocks: [{ h: +h, m: +m, caption: "Party starts" }], between: `${n} hour${n === "1" ? "" : "s"} later` })],
  [/^It is (\d+):(\d+)\. What time will it be in (\d+) minutes/, ([, h, m, n]) => ({ kind: "clocks", clocks: [{ h: +h, m: +m, caption: "Now" }], between: `${n} minutes later` })],
  [/starts at (\d+):(\d+) and ends at (\d+):(\d+)/, ([, a, b, c, d]) => ({ kind: "clocks", clocks: [{ h: +a, m: +b, caption: "Starts" }, { h: +c, m: +d, caption: "Ends" }] })],
  [/^A cake bakes for (\d+) minutes\. It is done at (\d+):(\d+)/, ([, n, h, m]) => ({ kind: "clocks", clocks: [{ h: +h, m: +m, caption: "Done" }], between: `${n} minutes earlier` })],
  [/^When would you most likely/, () => ({ kind: "day-line" })],

  // Shapes and equal parts
  [/^How many (?:corners|sides) does an? (\w+) have/, ([, name]) => ({ kind: "shapes", shapes: [{ name }] })],
  [/^Which (?:solid )?shape .*(?:sides|corners|roll|flat|solid)/, (_, q) => ({ kind: "shapes", shapes: (q.choices ?? []).map((c) => c.replace(/^an? /, "")).map((name) => ({ name, label: name })) })],
  [/shape is like a (ball|can of soup|party hat|toy block)/, ([, thing]) => ({ kind: "shapes", shapes: [{ name: thing }] })],
  [/^I have 4 sides\. All my sides/, (_, q) => ({ kind: "shapes", shapes: (q.choices ?? []).map((name) => ({ name, label: name })) })],
  [/^A shape has 6 square faces and 8 corners/, (_, q) => ({ kind: "shapes", shapes: (q.choices ?? []).map((c) => c.replace(/^an? /, "")).map((name) => ({ name, label: name })) })],
  [/^You put 2 squares side by side/, () => ({ kind: "shapes", shapes: [{ name: "square" }, { name: "square" }] })],
  [/^Two triangles that match are joined/, () => ({ kind: "shapes", shapes: [{ name: "right triangle" }, { name: "right triangle flipped" }] })],
  [/^A shape is turned upside down\. It still has 3 sides/, () => ({ kind: "shapes", shapes: [{ name: "triangle" }, { name: "triangle flipped" }] })],
  [/^A (?:paper square|pie|sandwich) is cut into (\d) equal parts\. What is one part/, ([all, d]) => ({ kind: "fractions", whole: /pie/.test(all) ? "circle" : "bar", items: [{ n: 1, d: +d, label: " " }] })],
  [/^A (pizza|ribbon) is cut into (\d) equal parts\. You take (\d) part/, ([, thing, d, n]) => ({ kind: "fractions", whole: thing === "pizza" ? "circle" : "bar", items: [{ n: +n, d: +d, label: " " }] })],
  [/^You can cut a cake into (\d) equal parts or (\d) equal parts/, ([, a, b]) => ({ kind: "fractions", whole: "circle", items: [{ n: 1, d: +a, label: `${a} equal parts` }, { n: 1, d: +b, label: `${b} equal parts` }] })],
  [/^How many (halves|thirds|fourths) make one whole/, ([, name]) => ({ kind: "fractions", whole: "circle", items: [{ n: 1, d: name === "halves" ? 2 : name === "thirds" ? 3 : 4, label: `one of the ${name}` }] })],
  [/^Which is the biggest piece of the same pie/, () => ({ kind: "fractions", whole: "circle", items: [{ n: 1, d: 2, label: "one half" }, { n: 1, d: 3, label: "one third" }, { n: 1, d: 4, label: "one fourth" }] })],
  [/^You eat (\d) (thirds|fourths) of a pie/, ([, n, name]) => ({ kind: "fractions", whole: "circle", items: [{ n: +n, d: name === "thirds" ? 3 : 4, label: "eaten" }] })],

  // Groups, arrays and graphs
  [/^How many in (\d+) rows of (\d+)/, ([, r, c]) => ({ kind: "array", rows: +r, cols: +c })],
  [/^There are (\d+) (?:bicycles|tricycles|\w+)\. Each \w+ has (\d+) wheels/, ([, g, e]) => ({ kind: "groups", groups: +g, each: +e })],
  [/^There are (\d+) groups of (\d+) /, ([, g, e]) => (+g * +e <= 60 ? { kind: "groups", groups: +g, each: +e } : { kind: "bars", rows: [{ parts: repeat(+g, () => part(1, e)), total: "?" }] })],
  [/^There are (\d+) tables with (\d+) chairs/, ([, g, e]) => ({ kind: "groups", groups: +g, each: +e })],
  [/^Share (\d+) \w+ equally among (\d+)/, ([, n, g]) => ({ kind: "bars", rows: [{ parts: repeat(+g, () => part(1, "?", "ask")), total: n }] })],
  [/^Share (\d+) \w+ into (\d+) equal groups/, ([, n, g]) => ({ kind: "bars", rows: [{ parts: repeat(+g, () => part(1, "?", "ask")), total: n }] })],
  [/^(\d+) \w+ are shared equally by (\d+)/, ([, n, g]) => ({ kind: "bars", rows: [{ parts: repeat(+g, () => part(1, "?", "ask")), total: n }] })],
  [/^Put (\d+) books equally into (\d+) boxes/, ([, n, g]) => ({ kind: "bars", rows: [{ parts: repeat(+g, () => part(1, "?", "ask")), total: n }] })],
  [/has (\d+) bags of (\d+) beads and (\d+) loose beads/, ([, g, e, more]) => ({ kind: "bars", rows: [{ parts: [...repeat(+g, () => part(+e, e)), part(+more, more, "b")], total: "?" }] })],
  [/^A baker makes (\d+) trays of (\d+) rolls\. \w+ sells (\d+)/, ([, g, e, sold]) => ({ kind: "bars", rows: [{ parts: repeat(+g, () => part(+e, e)) }, { parts: [part(+sold, `sold ${sold}`, "b"), part(+g * +e - +sold, "?", "ask")] }] })],
  [/has (\d+) dollars\. \w+ buys (\d+) books for (\d+) dollars each/, ([, all, n, each]) => ({ kind: "bars", rows: [{ parts: [...repeat(+n, () => part(+each, `$${each}`, "b")), part(+all - +n * +each, "?", "ask")], total: `$${all}` }] })],
  [/^(\d+) trains each carry (\d+) passengers/, ([, g, e]) => ({ kind: "bars", rows: [{ parts: repeat(+g, () => part(1, e)), total: "?" }] })],
  [/^A cub weighs (\d+) pounds\. Its mother weighs (\d+) times as much/, ([, n, times]) => ({ kind: "bars", rows: [{ name: "Cub", parts: [part(1, `${n} lb`)] }, { name: "Mother", parts: repeat(+times, () => part(1, `${n} lb`)), total: "?" }] })],
  [/^A theater has (\d+) rows with (\d+) seats each/, ([, r, c]) => ({ kind: "rectangle", w: +c, h: +r, wLabel: `${c} seats`, hLabel: `${r} rows`, grid: true })],
  [/^Votes for a class pet: (\w+) (\d+), (\w+) (\d+), (\w+) (\d+)/, ([, a, x, b, y, c, z]) => ({ kind: "votes", bars: [{ label: a, n: +x }, { label: b, n: +y }, { label: c, n: +z }] })],
  [/each star stands for (\d+) books\. (\w+) has (\d+) stars and (\w+) has (\d+)/, ([, k, a, x, b, y]) => ({ kind: "pictograph", key: `${k} books`, rows: [{ label: a, n: +x }, { label: b, n: +y }] })],

  // Area and perimeter
  [/^A rectangle is (\d+) (\w+) by (\d+) \w+\. What is its (area|perimeter)/, ([, w, unit, h, what]) => ({ kind: "rectangle", w: +w, h: +h, wLabel: `${w} ${unit}`, hLabel: `${h} ${unit}`, grid: what === "area", edge: what === "perimeter" })],
  [/^A rectangle has (\d+) rows of (\d+) unit squares/, ([, r, c]) => ({ kind: "rectangle", w: +c, h: +r, wLabel: `${c} squares`, hLabel: `${r} rows`, grid: true })],
  [/^A rectangle has area (\d+) square centimeters and width (\d+) centimeters/, ([, area, w]) => ({ kind: "rectangle", w: +area / +w, h: +w, wLabel: "?", hLabel: `${w} cm`, inside: `${area} square cm` })],
  [/^A rectangular garden is (\d+) meters long and (\d+) meters wide\. (What is its area)?(?:A (\d+)-meter gate)?/, ([, l, w, area, gate]) => ({ kind: "rectangle", w: +l, h: +w, wLabel: `${l} m`, hLabel: `${w} m`, grid: Boolean(area), edge: !area, gap: gate ? `gate ${gate} m` : undefined })],
  [/^A rectangle has sides (\d+) cm, (\d+) cm, \d+ cm, and \d+ cm/, ([, a, b]) => ({ kind: "rectangle", w: +a, h: +b, wLabel: `${a} cm`, hLabel: `${b} cm`, edge: true })],
  [/^Walk around a rectangle (\d+) cm long and (\d+) cm wide/, ([, a, b]) => ({ kind: "rectangle", w: +a, h: +b, wLabel: `${a} cm`, hLabel: `${b} cm`, edge: true })],

  // Rounding: the ends and the halfway point, so the child places the number
  [/^Round (\d+) to the nearest (ten|hundred|10|100)\b/, ([, n, to]) => round(+n, /^(hundred|100)$/.test(to) ? 100 : 10)],
  [/has (\d+) books\. Round this number to the nearest (\d+)/, ([, n, to]) => round(+n, +to)],

  // Fractions
  [/^A bar has (\d+) equal parts\. (\d+) parts? (?:is|are) shaded/, ([, d, n]) => ({ kind: "fractions", whole: "bar", items: [{ n: +n, d: +d, label: " " }] })],
  [/Which (?:is|fraction is) greater[:?]? ?(\d+)\/(\d+) or (\d+)\/(\d+)/, ([, a, b, c, d]) => ({ kind: "fractions", whole: "bar", items: [{ n: +a, d: +b }, { n: +c, d: +d }] })],
  [/uses (\d+)\/(\d+) of a plot and another uses (\d+)\/(\d+)/, ([, a, b, c, d]) => ({ kind: "fractions", whole: "bar", items: [{ n: +a, d: +b }, { n: +c, d: +d }] })],
  [/^Which fraction is the largest\?/, (_, q) => {
    const items = (q.choices ?? []).map((c) => c.match(/^(\d+)\/(\d+)$/)).flatMap((m) => (m ? [{ n: +m[1], d: +m[2] }] : []));
    return items.length === 4 ? { kind: "fractions", whole: "bar", items } : null;
  }],
  [/^What whole number is equal to (\d+)\/(\d+)/, ([, n, d]) => ({ kind: "number-line", min: 0, max: Math.ceil(+n / +d) + 1, step: 1 / +d, labels: [0, 1], marks: [{ at: +n / +d, label: `${n}/${d}` }] })],
  [/^(?:Which fraction (?:is equal to|names the same amount as)|A garden uses) (\d+)\/(\d+)/, ([, n, d]) => ({ kind: "fractions", whole: "bar", items: [{ n: +n, d: +d }] })],
  [/^Complete the equivalent fraction: (\d+)\/(\d+) = \?\/(\d+)/, ([, n, d, e]) => ({ kind: "fractions", whole: "bar", items: [{ n: +n, d: +d }, { n: 0, d: +e, label: `?/${e}` }] })],
  [/^One of (\d+) equal parts of a whole is shaded/, ([, d]) => ({ kind: "fractions", whole: "bar", items: [{ n: 1, d: +d, label: " " }] })],
  [/^(\d+)\/(\d+) ([+-]) (\d+)\/(\d+)/, ([, a, b, op, c, d]) => ({ kind: "fractions", whole: "bar", items: [{ n: +a, d: +b }, { n: +c, d: +d }], op: op === "+" ? "+" : "−", ask: true })],
  [/^A train travels (\d+)\/(\d+) kilometer, then (\d+)\/(\d+) kilometer/, ([, a, b, c, d]) => ({ kind: "fractions", whole: "bar", items: [{ n: +a, d: +b }, { n: +c, d: +d }], op: "+", ask: true })],
  [/^You walk (\d+) (\d+)\/(\d+) miles, then (\d+) (\d+)\/(\d+) miles/, ([, a, n, d, b, m, e]) => ({ kind: "bars", rows: [{ parts: [part(+a + +n / +d, `${a} ${n}/${d} mi`), part(+b + +m / +e, `${b} ${m}/${e} mi`, "b")], total: "?" }] })],
  [/^What is (\d+)\/(\d+) of (\d+)\?/, ([, n, d, whole]) => ({ kind: "bars", rows: [{ parts: repeat(+d, (i) => part(1, i < +n ? "?" : "", i < +n ? "ask" : "a")), total: whole }] })],
  [/^A recipe needs (\d+)\/(\d+) cup of oats\. You make (\d+)\/(\d+) of it/, ([, a, b]) => ({ kind: "fractions", whole: "bar", items: [{ n: +a, d: +b, label: `${a}/${b} cup` }] })],
  [/^You have (\d+) pounds of nuts\. Each bag holds 1\/(\d+) pound/, ([, n, d]) => ({ kind: "bars", rows: [{ parts: repeat(+n, () => part(1, "1 pound")) }, { parts: [part(1 / +d, "", "b"), part(+n - 1 / +d, "each small piece is 1 bag", "ask")] }] })],

  // Angles
  [/^What kind of angle measures (\d+) degrees/, ([, d]) => ({ kind: "angle", mode: "plain", degrees: +d })],
  [/^You turn (\d+)\/(\d+) of the way around a circle/, ([, n, d]) => ({ kind: "angle", mode: "turn", degrees: (360 * +n) / +d })],
  [/^A (right|straight) angle is split into two parts\. One part is (\d+) degrees/, ([, kind, d]) => ({ kind: "angle", mode: "split", degrees: +d, whole: kind === "right" ? 90 : 180 })],

  // Decimals
  [/^(?:Write )?(0\.\d{1,2}) (?:written )?as a fraction/, ([, v]) => ({ kind: "hundredths", items: [tenths(v)] })],
  [/^A design has 100 equal tiles\. (\d+) tiles are blue/, ([, n]) => ({ kind: "hundredths", items: [{ n: +n, d: 100, label: " " }] })],
  [/^Which is greater: (0\.\d{1,2}) or (0\.\d{1,2})\?/, ([, a, b]) => ({ kind: "hundredths", items: [{ ...tenths(a), label: a }, { ...tenths(b), label: b }] })],
  [/^What is 0\.(\d) times 0\.(\d)/, ([, a, b]) => ({ kind: "overlap", a: +a, b: +b })],
  [/^A train travels ([\d.]+) kilometers, then ([\d.]+) kilometers/, ([, a, b]) => ({ kind: "bars", rows: [{ parts: [part(+a, `${a} km`), part(+b, `${b} km`, "b")], total: "?" }] })],
  [/^A ([\d.]+) meter rope is cut into (\d+) equal pieces/, ([, n, g]) => ({ kind: "bars", rows: [{ parts: repeat(+g, () => part(1, "?", "ask")), total: `${n} m` }] })],
  [/^One juice costs (\$[\d.]+|\d+ cents)\. How much do (\d+) juices cost/, ([, each, n]) => ({ kind: "bars", rows: [{ parts: repeat(+n, () => part(1, each.replace(" cents", "¢"))), total: "?" }] })],

  // Units: how many of the big unit there are, never what one is worth
  [/^How many (\w+) are in (\d+) (feet|yards|meters|kilograms|hours|pounds)(?: and (\d+) (\w+))?\?/, ([, small, n, big, more, other]) => ({ kind: "bars", rows: [{ parts: [...repeat(+n, () => part(4, `1 ${ONE[big]}`)), ...(more ? [part(1.6, `${more} ${SHORT[other] ?? other}`, "b" as const)] : [])], total: `? ${small}` }] })],
  [/^You split (\d+) (feet|meters|liters) into (\d+) equal parts\. How many (\w+)/, ([, n, big, g, small]) => ({ kind: "bars", rows: [{ parts: repeat(+n, () => part(1, `1 ${ONE[big]}`)) }, { parts: [part(+n / +g, "?", "ask"), ...repeat(+g - 1, () => part(+n / +g, "", "b"))], total: `? = ${small} in each part` }] })],
  [/^You have (\d+) (feet|meters|liters)\. You use (\d+) parts of (\d+) (\w+) each/, ([, n, big, g, each, small]) => {
    const size = { inches: 1 / 12, centimeters: 1 / 100, milliliters: 1 / 1000 }[small];
    return size ? { kind: "bars", rows: [{ parts: repeat(+n, () => part(1, `1 ${ONE[big]}`)) }, { parts: [...repeat(+g, () => part(+each * size, each, "b")), part(+n - +g * +each * size, "?", "ask")] }] } : null;
  }],

  // Coordinates, data and volume
  [/^Start at \((\d+), (\d+)\)\. Go right/, ([, x, y]) => ({ kind: "coordinates", start: [+x, +y], max: 10 })],
  [/^A robot is at \((\d+), (\d+)\)/, ([, x, y]) => ({ kind: "coordinates", start: [+x, +y], max: 10 })],
  [/^How far is it from \((\d+), (\d+)\) to \((\d+), (\d+)\)/, ([, a, b, c, d]) => ({ kind: "coordinates", start: [+a, +b], end: [+c, +d], max: Math.max(10, +a, +b, +c, +d) })],
  [/^Scores: ([\d, ]+)\. What is the (mean|mode|range)/, ([, list, what]) => {
    const values = list.split(",").map(Number);
    return what === "mean" ? { kind: "columns", values } : { kind: "dot-plot", values };
  }],
  [/^The mean of three scores is (\d+)\. Two scores are (\d+) and (\d+)/, ([, mean, a, b]) => ({ kind: "columns", values: [+a, +b, null], mean: +mean })],
  [/^A box is (\d+) × (\d+) × (\d+)( cm)?\. What is its volume/, ([, l, w, h, cm]) => ({ kind: "box", l: +l, w: +w, h: +h, labels: [l, w, h].map((v) => v + (cm ?? "")) as [string, string, string], cubes: true })],
  [/^A box has (\d+) layers\. Each layer has (\d+) rows of (\d+) unit cubes/, ([, h, w, l]) => ({ kind: "box", l: +l, w: +w, h: +h, labels: [l, w, h], cubes: true })],
  [/^A box has volume (\d+) cubic centimeters, length (\d+) cm, and width (\d+) cm/, ([, v, l, w]) => ({ kind: "box", l: +l, w: +w, h: +v / (+l * +w), labels: [`${l} cm`, `${w} cm`, "?"] })],
  [/^A box is (\d+) cm long, (\d+) cm wide, and (\d+) cm tall\. What is the volume of (\d)/, ([, l, w, h, n]) => ({ kind: "box", l: +l, w: +w, h: +h, labels: [`${l} cm`, `${w} cm`, `${h} cm`], count: +n })],
];

const ONE: Record<string, string> = { feet: "foot", yards: "yard", meters: "meter", kilograms: "kg", hours: "hour", pounds: "pound", liters: "liter" };
const SHORT: Record<string, string> = { inches: "in", feet: "ft", minutes: "min", ounces: "oz" };

function round(n: number, to: number): MathVisual {
  const low = Math.floor(n / to) * to;
  return { kind: "number-line", min: low, max: low + to, step: to / 10, labels: [low, low + to / 2, low + to] };
}

function tenths(value: string): { n: number; d: 10 | 100 } {
  const digits = value.slice(2);
  return digits.length === 1 ? { n: +digits, d: 10 } : { n: +digits, d: 100 };
}

export function mathVisual(q: VisualQuestion): MathVisual | null {
  if (q.subject_id !== "math" || (q.kind && q.kind !== "mcq") || q.grade === "PK") return null;
  const prompt = q.prompt.trim();
  // Counters go with sums only in kindergarten. Later grades have the stacked
  // layout and the animated "Teach me how".
  const sum = q.grade === "K" && prompt.match(/^(\d+) ([+-]) (\d+) = \?$/);
  if (sum) return story(+sum[1], +sum[3], sum[2] === "+" ? "join" : "take");
  for (const [pattern, make] of RULES) {
    const match = prompt.match(pattern);
    if (match) return make(match, q);
  }
  return null;
}
