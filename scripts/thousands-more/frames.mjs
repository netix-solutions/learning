// Turns the math frames in this folder into questions. Every answer is worked out here.
//
//   # skill
//   level | question | right | wrong / wrong / wrong | why | a b c; a b c; a b c
//
// {…} holds a calculation with a, b, c… from each row of numbers at the end of the line.
// A row value may be a word (use _ for a space). Wrong choices are real mistakes a child
// could make. If two come out the same, close numbers fill the gap.
const helpers = {
  T: (m) => `${Math.floor((((m / 60) % 12) + 11) % 12) + 1}:${String(((m % 60) + 60) % 60).padStart(2, "0")}`,
  M: (cents) => `$${(cents / 100).toFixed(2)}`,
  D: (x) => String(Math.round(x * 1e6) / 1e6),
  G: (a, b) => (b ? helpers.G(b, a % b) : a),
  S: (n, d) => { const g = helpers.G(n, d); return d === g ? String(n / g) : `${n / g}/${d / g}`; },
  C: (n) => n.toLocaleString("en-US"),
  P: (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`,
  min: Math.min, max: Math.max, floor: Math.floor,
};

const start = (s) => s.replace(/^[a-z](?=[a-z]* )/, (x) => x.toUpperCase());

export function frames(source) {
  const out = [];
  let skill, frame = 0;
  for (const line of source.trim().split("\n")) {
    if (!line.trim() || line.startsWith("//")) continue;
    if (line.startsWith("# ")) { skill = line.slice(2).trim(); continue; }
    const p = line.split("|").map((x) => x.trim());
    if (p.length !== 6) throw new Error(`${skill}: needs 6 parts, has ${p.length}: ${line}`);
    frame++;
    const [level, ask, right, wrong, why, rows] = p;
    for (const row of rows.split(";").map((x) => x.trim()).filter(Boolean)) {
      const values = row === "-" ? [] : row.split(/\s+/).map((v) => (/^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v.replaceAll("_", " ")));
      const names = "abcdefgh".slice(0, values.length).split("");
      const say = (text) => text.replace(/\{([^}]+)\}/g, (_, code) => {
        const value = new Function(...names, ...Object.keys(helpers), `return (${code});`)(...values, ...Object.values(helpers));
        if (value === undefined || Number.isNaN(value) || value === Infinity) throw new Error(`${skill}: bad value for ${code} in "${ask}"`);
        return typeof value === "number" ? helpers.D(value) : String(value);
      }).replace(/\b([Aa]) (?=(8|11|18)\b|octagon|ice)/g, "$1n ");
      const answer = say(right), choices = [answer];
      const add = (x) => { if (choices.length < 4 && !choices.includes(x) && !/(^|[^\d.])-\d/.test(x)) choices.push(x); };
      wrong.split(" / ").filter((x) => x.trim() && x !== "~").forEach((x) => add(say(x.trim())));
      // Close numbers, only for answers that hold one whole number.
      const one = answer.match(/^([^\d]*)(\d+)([^\d]*)$/);
      if (one) for (const step of [1, -1, 2, 10, 3]) if (+one[2] + step >= 0) add(`${one[1]}${+one[2] + step}${one[3]}`);
      if (choices.length < 4) throw new Error(`${skill}: needs more wrong choices: ${say(ask)} => ${choices.join(" / ")}`);
      out.push({ skill, level: +level, passage: "", question: start(say(ask)), choices, why: start(say(why)), frame });
    }
  }
  return out;
}
