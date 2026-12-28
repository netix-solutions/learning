// Turns the compact content files in this folder into questions.
//
//   # skill                          starts a skill
//   ? level | question | x | why     asked once for every row below it. {a} {b} {c} are the
//                                    row's parts, {A} the same with a capital. The right
//                                    choice is part x, and the wrong ones are other rows' part x.
//   a | b | c | !p,q                 a row. Rows starting with p or q are never offered as a
//                                    wrong choice for it, because they could also be right.
//   = level | passage | question | right | wrong | wrong | wrong | why      one question
//   " text                           a passage for the - lines below it
//   - level | question | right | wrong | wrong | wrong | why
const capital = (s) => (s.startsWith("_") ? s : s.replace(/[a-z]/i, (x) => x.toUpperCase()));
const cells = (line) => line.split("|").map((x) => x.trim());

export function expand(source) {
  const out = [];
  let skill, passage, asks = [], rows = [];
  const flush = () => {
    asks.forEach(([level, ask, part, why], t) => rows.forEach((row, i) => {
      const at = "abcde".indexOf(part);
      const fill = (text) => text.replace(/\{([a-eA-E])\}/g, (_, k) => {
        const value = row.cells["abcde".indexOf(k.toLowerCase())];
        if (!value) throw new Error(`${skill}: no part ${k} in "${row.cells[0]}"`);
        return k < "a" ? capital(value) : value;
      });
      const right = row.cells[at], wrong = [];
      for (let k = 1; k < rows.length && wrong.length < 3; k++) {
        const other = rows[(i + k * (t + 1)) % rows.length], value = other.cells[at];
        const clash = row.not.some((n) => other.cells[0].startsWith(n)) || other === row;
        if (!clash && value !== right && !wrong.includes(value)) wrong.push(value);
      }
      for (let k = 1; k < rows.length && wrong.length < 3; k++) {
        const other = rows[(i + k) % rows.length], value = other.cells[at];
        if (!row.not.some((n) => other.cells[0].startsWith(n)) && value !== right && !wrong.includes(value)) wrong.push(value);
      }
      if (wrong.length < 3) throw new Error(`${skill}: too few wrong choices for "${row.cells[0]}"`);
      out.push({ skill, level: +level, passage: "", question: capital(fill(ask)), choices: [right, ...wrong], why: capital(fill(why)) });
    }));
    asks = []; rows = [];
  };
  for (const line of source.trim().split("\n")) {
    if (!line.trim()) continue;
    const mark = line[0], rest = line.slice(1).trim();
    if (mark === "#") { flush(); skill = rest; passage = ""; }
    else if (mark === "?") { if (rows.length) flush(); asks.push(cells(rest)); }
    else if (mark === "\"" && line[1] === " ") passage = rest;
    else if (mark === "=" || (mark === "-" && line[1] === " ")) {
      const p = cells(rest);
      if (mark === "-") p.splice(1, 0, passage);
      if (p.length !== 8) throw new Error(`${skill}: needs 8 parts, has ${p.length}: ${line}`);
      out.push({ skill, level: +p[0], passage: p[1], question: p[2], choices: p.slice(3, 7), why: p[7] });
    } else {
      const c = cells(line), not = c.at(-1).startsWith("!") ? c.pop().slice(1).split(",").map((x) => x.trim()) : [];
      rows.push({ cells: c, not });
    }
  }
  flush();
  return out;
}
