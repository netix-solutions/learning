// Grade 1-5 math topics that had little or no practice: time, money, measuring,
// data, fractions beyond the first step, angles, coordinates, and word problems.
// Every answer is computed. validate-question-upgrade.mjs solves each prompt again
// from its words alone.
const rows = [];
const simplify = (n, d) => { const g = (a, b) => (b ? g(b, a % b) : a); const k = g(n, d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const cents = (c) => (c < 100 ? `${c} cents` : `$${Math.floor(c / 100)}.${String(c % 100).padStart(2, "0")}`);
const clock = (m) => { const t = ((m % 720) + 720) % 720; return `${Math.floor(t / 60) || 12}:${String(t % 60).padStart(2, "0")}`; };

/** Adds one row. The first three wrong choices that differ from the answer are kept. */
function add(grade, topic, difficulty, standard, prompt, answer, wrong, explanation) {
  const choices = [String(answer)];
  for (const w of wrong) if (choices.length < 4 && w !== null && !choices.includes(String(w))) choices.push(String(w));
  if (choices.length !== 4) throw new Error(`Needs more wrong choices: ${prompt}`);
  rows.push(["math", grade, `${grade}.${topic}`, difficulty, prompt, choices, explanation, standard]);
}
/** Wrong numbers close to n, never below zero. */
const near = (n, ...first) => [...first, n + 1, n - 1, n + 2, n + 10, n + 3].filter((x) => x >= 0 && x !== n);
const unit = (list, u) => list.map((x) => (x === null ? null : `${x} ${u}`));

function grade1() {
  const T = "MA.1.M.2", L = "MA.1.M.1", A = "MA.1.AR.1", S = "MA.1.GR.1", F = "MA.1.FR.1";
  for (const h of [2, 4, 5, 7, 8, 9, 10, 11])
    add("1", "time", 1, T, `The short hand points to ${h}. The long hand points to 12. What time is it?`, `${h}:00`, [`12:${5 * h}`, `${h}:30`, `${h + 1}:00`, `${h - 1}:00`], `When the long hand is on 12, it is ${h} o'clock.`);
  for (const h of [1, 3, 4, 6, 8, 9, 10, 11])
    add("1", "time", 2, T, `The short hand is between ${h} and ${h + 1}. The long hand points to 6. What time is it?`, `${h}:30`, [`${h + 1}:30`, `${h}:00`, `${h + 1}:00`], `The long hand on 6 means half past. The short hand has passed ${h}, so it is ${h}:30.`);
  for (const [h, n] of [[1, 1], [2, 2], [3, 1], [5, 3], [7, 2], [9, 2]])
    add("1", "time", 3, T, `A party starts at ${h}:00. It lasts ${n} hour${n > 1 ? "s" : ""}. When does it end?`, `${h + n}:00`, [`${h}:30`, `${h}:00`, `${h + n + 1}:00`, `${h + n}:30`], `Count on ${n} hour${n > 1 ? "s" : ""} from ${h}:00 to get ${h + n}:00.`);
  for (const [a, b] of [[7, 4], [9, 3], [8, 6], [10, 5], [6, 2], [12, 8]])
    add("1", "measure", 1, L, `A pencil is ${a} cubes long. A crayon is ${b} cubes long. Which is true?`, "The pencil is longer.", ["The crayon is longer.", "They are the same.", "You cannot tell."], `${a} is more than ${b}, so the pencil is longer.`);
  for (const [a, b] of [[7, 4], [9, 3], [8, 6], [10, 5], [12, 8], [15, 9]])
    add("1", "measure", 2, L, `A ribbon is ${a} inches long. A string is ${b} inches long. How much longer is the ribbon?`, `${a - b} inches`, unit([a + b, a, b, a - b + 1, a - b + 2], "inches"), `${a} - ${b} = ${a - b}.`);
  for (const [a, b, c] of [[5, 8, 3], [9, 4, 7], [6, 2, 10], [11, 7, 9]]) {
    const order = [["red", a], ["blue", b], ["green", c]].sort((x, y) => x[1] - y[1]).map((x) => x[0]);
    const [s, m, l] = order;
    add("1", "measure", 3, L, `Red is ${a} inches. Blue is ${b} inches. Green is ${c} inches. What is the order from shortest to longest?`, order.join(", "), [`${l}, ${m}, ${s}`, `${m}, ${s}, ${l}`, `${s}, ${l}, ${m}`], `Put the numbers in order: ${[a, b, c].sort((x, y) => x - y).join(", ")}.`);
  }
  for (const [c, v] of [["penny", 1], ["nickel", 5], ["dime", 10], ["quarter", 25]])
    add("1", "money", 1, T, `How much is one ${c} worth?`, v === 1 ? "1 cent" : `${v} cents`, ["1 cent", "5 cents", "10 cents", "25 cents"], `A ${c} is worth ${v} cent${v > 1 ? "s" : ""}.`);
  add("1", "money", 1, T, "Which coin is worth the most?", "quarter", ["dime", "nickel", "penny"], "A quarter is 25 cents. The others are worth less.");
  add("1", "money", 1, T, "Which coin is worth the least?", "penny", ["dime", "nickel", "quarter"], "A penny is only 1 cent.");
  for (const [n, c, v] of [[3, "dimes", 10], [4, "nickels", 5], [6, "pennies", 1], [5, "dimes", 10], [2, "nickels", 5], [7, "dimes", 10]])
    add("1", "money", 2, T, `How much are ${n} ${c} worth?`, `${n * v} cents`, unit([n, n * v + v, n * v - v || null, n * v + 5, n * v + 10], "cents"), `Count by ${v}s, ${n} times: ${n * v} cents.`);
  for (const [d, p] of [[1, 3], [2, 4], [3, 6], [4, 2], [1, 8], [5, 5]])
    add("1", "money", 3, T, `You have ${d} dime${d > 1 ? "s" : ""} and ${p} pennies. How much money is that?`, `${10 * d + p} cents`, unit([d + p, 10 * p + d, 10 * d + p + 10, 10 * d + p + 1], "cents"), `${d} ten${d > 1 ? "s" : ""} and ${p} ones make ${10 * d + p} cents.`);
  for (const [a, b] of [[8, 5], [7, 6], [9, 4], [6, 9], [5, 7], [8, 8]])
    add("1", "addsub", 2, A, `Ana has ${a} shells. She finds ${b} more. How many shells now?`, a + b, near(a + b, Math.abs(a - b), a + b - 2), `${a} + ${b} = ${a + b}.`);
  for (const [a, b] of [[13, 5], [15, 7], [12, 4], [16, 9], [14, 6], [11, 3]])
    add("1", "addsub", 2, A, `There are ${a} frogs. Then ${b} hop away. How many are left?`, a - b, near(a - b, a + b), `${a} - ${b} = ${a - b}.`);
  for (const [a, b] of [[14, 8], [12, 5], [17, 9], [13, 6], [15, 8], [16, 7]])
    add("1", "addsub", 3, A, `Max has ${b} cards. He wants ${a}. How many more does he need?`, a - b, near(a - b, a + b, a), `${b} + ${a - b} = ${a}, so he needs ${a - b} more.`);
  for (const [t, k, w] of [["rectangle", 4, "corners"], ["triangle", 3, "corners"], ["hexagon", 6, "corners"], ["square", 4, "corners"]])
    add("1", "shape", 2, S, `How many ${w} does a ${t} have?`, k, near(k), `A ${t} has ${k} sides and ${k} corners.`);
  for (const [n, name, wrong] of [[2, "a half", ["a third", "a fourth", "a whole"]], [4, "a fourth", ["a half", "a third", "a whole"]]])
    for (const thing of ["sandwich", "pie", "paper square"])
      add("1", "shape", 2, F, `A ${thing} is cut into ${n} equal parts. What is one part called?`, name, wrong, `${n} equal parts are called ${n === 2 ? "halves" : "fourths"}, so one part is ${name}.`);
  add("1", "shape", 3, F, "You can cut a cake into 2 equal parts or 4 equal parts. Which gives bigger parts?", "2 equal parts", ["4 equal parts", "both the same", "no way to know"], "Fewer equal parts means each part is bigger.");
  add("1", "shape", 3, S, "Two triangles that match are joined to make a shape with 4 equal sides. What could it be?", "a square", ["a circle", "a pentagon", "a hexagon"], "Cut a square from corner to corner and you get two matching triangles.");
  add("1", "shape", 3, S, "A shape has 6 square faces and 8 corners. What is it?", "a cube", ["a sphere", "a cone", "a cylinder"], "A cube has 6 square faces.");
  add("1", "shape", 3, S, "Which solid shape has two flat circles and one curved side?", "a cylinder", ["a cube", "a cone", "a sphere"], "A cylinder is shaped like a can.");
}

function grade2() {
  const T = "MA.2.M.2", L = "MA.2.M.1", D = "MA.2.DP.1", F = "MA.2.FR.1", N = "MA.2.NSO.1";
  for (const [h, k] of [[3, 1], [5, 2], [7, 4], [9, 5], [2, 7], [10, 8], [4, 10], [6, 11]])
    add("2", "time", 1, T, `The short hand is just past ${h}. The long hand points to ${k}. What time is it?`, `${h}:${String(5 * k).padStart(2, "0")}`,
      [`${h}:${String(k).padStart(2, "0")}`, `${h + 1}:${String(5 * k).padStart(2, "0")}`, `${h}:${String((5 * k + 5) % 60).padStart(2, "0")}`, `${h}:${String(10 * k % 60).padStart(2, "0")}`], `Count by 5s to the ${k}: ${5 * k} minutes. It is ${5 * k} minutes past ${h}.`);
  for (const [what, a, wrong] of [["eat breakfast", "7:30 a.m.", ["7:30 p.m.", "12:00 a.m.", "11:30 p.m."]], ["eat dinner", "6:00 p.m.", ["6:00 a.m.", "2:00 a.m.", "11:00 a.m."]], ["be in class", "10:15 a.m.", ["10:15 p.m.", "1:00 a.m.", "8:30 p.m."]], ["be asleep for the night", "11:00 p.m.", ["11:00 a.m.", "3:00 p.m.", "12:30 p.m."]]])
    add("2", "time", 2, T, `When would you most likely ${what}?`, a, wrong, "Use a.m. from midnight to noon and p.m. from noon to midnight.");
  for (const [p, a, w] of [["quarter past 4", "4:15", ["4:25", "3:45", "4:45"]], ["half past 8", "8:30", ["8:15", "7:30", "8:50"]], ["quarter to 6", "5:45", ["6:15", "6:45", "5:15"]], ["quarter to 10", "9:45", ["10:15", "10:45", "9:15"]]])
    add("2", "time", 2, T, `Which clock time means ${p}?`, a, w, `A quarter of an hour is 15 minutes, and half an hour is 30 minutes. That makes ${a}.`);
  for (const [s, n] of [[195, 30], [140, 20], [375, 15], [510, 25], [620, 10], [85, 35]])
    add("2", "time", 3, T, `It is ${clock(s)}. What time will it be in ${n} minutes?`, clock(s + n), [clock(s + n + 5), clock(s + n - 5), clock(s + 60), clock(s + n + 10)], `Count on ${n} minutes from ${clock(s)} to get ${clock(s + n)}.`);
  const coins = { quarter: 25, dime: 10, nickel: 5, penny: 1 };
  const names = { quarter: "quarters", dime: "dimes", nickel: "nickels", penny: "pennies" };
  const say = (list) => list.map(([n, c]) => `${n} ${n === 1 ? c : names[c]}`).join(" and ");
  for (const [level, list] of [[1, [[2, "quarter"]]], [1, [[3, "quarter"]]], [1, [[6, "dime"]]], [1, [[7, "nickel"]]], [1, [[9, "dime"]]], [1, [[5, "nickel"]]],
    [2, [[1, "quarter"], [2, "dime"]]], [2, [[2, "quarter"], [3, "nickel"]]], [2, [[4, "dime"], [3, "penny"]]], [2, [[3, "quarter"], [1, "dime"]]], [2, [[1, "quarter"], [4, "penny"]]], [2, [[5, "dime"], [2, "nickel"]]]]) {
    const v = list.reduce((s, [n, c]) => s + n * coins[c], 0);
    add("2", "money", level, T, `How much are ${say(list)} worth in all?`, `${v} cents`, unit([v + 5, v - 5, v + 10, v - 10, v + 1], "cents"), `Count the coins with the biggest value first. The total is ${v} cents.`);
  }
  for (const [p, c] of [[65, 100], [40, 100], [85, 100], [30, 50], [55, 75], [25, 100]])
    add("2", "money", 3, T, `A snack costs ${p} cents. You pay with ${c === 100 ? "one dollar" : `${c} cents`}. How much do you get back?`, `${c - p} cents`, unit([c - p + 10, c - p - 5, c - p + 5, p], "cents"), `${c} - ${p} = ${c - p}.`);
  for (const [w, a, wrong] of [["the length of a pencil", "inches", ["feet", "yards", "miles"]], ["the height of a room", "feet", ["inches", "miles", "pounds"]], ["the length of an ant", "centimeters", ["meters", "feet", "yards"]], ["the length of a football field", "yards", ["inches", "centimeters", "pounds"]]])
    add("2", "measure", 1, L, `Which unit is best for measuring ${w}?`, a, wrong, `Use ${a} so the number is easy to work with.`);
  for (const [a, b] of [[45, 28], [63, 37], [52, 19], [80, 46], [71, 55]])
    add("2", "measure", 2, L, `One rope is ${a} feet long. Another is ${b} feet long. How much longer is the first rope?`, `${a - b} feet`, unit([a + b, a - b + 10, a - b - 1, a - b + 1], "feet"), `${a} - ${b} = ${a - b}.`);
  for (const [a, b, c] of [[24, 18, 15], [35, 20, 12], [40, 25, 30], [16, 27, 14]])
    add("2", "measure", 3, L, `Kim has ${a} inches of tape. She buys ${b} more inches, then uses ${c} inches. How much is left?`, `${a + b - c} inches`, unit([a + b, a + b + c, a + b - c + 10, a + b - c - 1], "inches"), `${a} + ${b} = ${a + b}, and ${a + b} - ${c} = ${a + b - c}.`);
  for (const [a, b, c] of [[8, 12, 5], [9, 6, 14], [15, 7, 11], [10, 4, 13]]) {
    const v = [["cats", a], ["dogs", b], ["fish", c]].sort((x, y) => y[1] - x[1]);
    const lead = `Votes for a class pet: cats ${a}, dogs ${b}, fish ${c}.`;
    add("2", "data", 1, D, `${lead} Which got the most votes?`, v[0][0], [v[1][0], v[2][0], "a tie"], `${v[0][1]} is the biggest number.`);
    add("2", "data", 2, D, `${lead} How many more votes did ${v[0][0]} get than ${v[2][0]}?`, v[0][1] - v[2][1], near(v[0][1] - v[2][1], v[0][1] + v[2][1], v[0][1]), `${v[0][1]} - ${v[2][1]} = ${v[0][1] - v[2][1]}.`);
    add("2", "data", 3, D, `${lead} How many children voted in all?`, a + b + c, near(a + b + c, a + b, b + c), `${a} + ${b} + ${c} = ${a + b + c}.`);
  }
  for (const [n, one, many] of [[2, "one half", "halves"], [3, "one third", "thirds"], [4, "one fourth", "fourths"]]) {
    for (const thing of ["pizza", "ribbon"])
      add("2", "frac", 1, F, `A ${thing} is cut into ${n} equal parts. You take 1 part. How much did you take?`, one, ["one half", "one third", "one fourth", "all of it"], `${n} equal parts are ${many}. One part is ${one}.`);
    add("2", "frac", 2, F, `How many ${many} make one whole?`, n, near(n, n + 1), `A whole cut into ${many} has ${n} equal parts.`);
  }
  add("2", "frac", 2, F, "A cake is cut into 4 parts, but one part is much bigger. Are the parts fourths?", "No, fourths must be equal.", ["Yes, there are 4 parts.", "Yes, cakes are round.", "No, there are 3 parts."], "Fourths are 4 equal parts.");
  add("2", "frac", 3, F, "Which is the biggest piece of the same pie?", "one half", ["one third", "one fourth", "they are equal"], "Fewer equal parts means bigger parts.");
  add("2", "frac", 3, F, "You eat 2 fourths of a pie. How much is left?", "2 fourths", ["1 fourth", "3 fourths", "none"], "4 fourths make the whole pie. 4 - 2 = 2.");
  add("2", "frac", 3, F, "You eat 2 thirds of a pie. How much is left?", "1 third", ["2 thirds", "3 thirds", "none"], "3 thirds make the whole pie. 3 - 2 = 1.");
  for (const set of [[352, 325, 532, 523], [418, 481, 148, 184], [709, 790, 907, 970], [266, 626, 662, 226]])
    add("2", "place", 2, N, `Which number is the greatest: ${set.join(", ")}?`, Math.max(...set), set, "Compare the hundreds first, then the tens, then the ones.");
  for (const [h, t, o] of [[3, 0, 7], [5, 4, 0], [6, 2, 9], [8, 0, 1]])
    add("2", "place", 2, N, `${h} hundreds, ${t} tens, and ${o} ones make what number?`, 100 * h + 10 * t + o, [h * 100 + o * 10 + t, h * 10 + o, 100 * o + 10 * t + h, h * 100 + t * 10 + o + 10, h * 100 + t * 10 + o + 1].filter((x) => x >= 10), `${100 * h} + ${10 * t} + ${o} = ${100 * h + 10 * t + o}.`);
  for (const n of [14, 18, 12, 16])
    add("2", "place", 3, N, `${n} socks are put in pairs. How many are left over, and is ${n} even or odd?`, "0 left, even", ["1 left, odd", "1 left, even", "0 left, odd"], `${n} makes ${n / 2} pairs with none left, so it is even.`);
  for (const n of [13, 17, 15, 19])
    add("2", "place", 3, N, `${n} socks are put in pairs. How many are left over, and is ${n} even or odd?`, "1 left, odd", ["0 left, even", "1 left, even", "0 left, odd"], `${n} makes ${(n - 1) / 2} pairs with 1 left, so it is odd.`);
}

function grade3() {
  const T = "MA.3.M.2", F = "MA.3.FR.2", F1 = "MA.3.FR.1", A = "MA.3.AR.1", D = "MA.3.DP.1";
  const span = (g, topic, level, std, list) => { for (const [s, n] of list) add(g, topic, level, std, `Soccer starts at ${clock(s)} and ends at ${clock(s + n)}. How long is it?`, n < 60 ? `${n} minutes` : `${Math.floor(n / 60)} hour${n >= 120 ? "s" : ""} ${n % 60} minutes`,
    n < 60 ? unit([n + 10, n - 10, n + 5, n - 5], "minutes") : [`${Math.floor(n / 60)} hour${n >= 120 ? "s" : ""} ${(n + 10) % 60} minutes`, `${Math.floor(n / 60) + 1} hours ${n % 60} minutes`, `${n % 60} minutes`], `Count on from ${clock(s)} to ${clock(s + n)}.`); };
  span("3", "time", 1, T, [[180, 45], [250, 20], [555, 40], [605, 35], [130, 25]]);
  span("3", "time", 2, T, [[165, 50], [220, 45], [585, 40], [350, 25], [470, 30]]);
  span("3", "time", 3, T, [[195, 75], [260, 95], [550, 85], [410, 130]]);
  for (const [e, n] of [[480, 25], [315, 40], [610, 35]])
    add("3", "time", 3, T, `A cake bakes for ${n} minutes. It is done at ${clock(e)}. When did it go in?`, clock(e - n), [clock(e + n), clock(e - n + 10), clock(e - n - 10)], `Count back ${n} minutes from ${clock(e)}.`);
  for (const [n, d] of [[3, 4], [2, 3], [5, 6], [3, 8], [4, 5], [7, 8]])
    add("3", "frac", 1, F1, `A bar has ${d} equal parts. ${n} parts are shaded. What fraction is shaded?`, `${n}/${d}`, [`${d - n}/${d}`, `${d}/${n}`, `${n}/${d + n}`, `1/${d}`], `${n} out of ${d} equal parts is ${n}/${d}.`);
  for (const [a, b, d] of [[3, 5, 8], [1, 2, 3], [5, 7, 10], [2, 4, 5]])
    add("3", "frac", 2, F, `Which is greater: ${a}/${d} or ${b}/${d}?`, `${b}/${d}`, [`${a}/${d}`, "They are equal.", "You cannot tell."], `The parts are the same size, and ${b} parts is more than ${a}.`);
  for (const [n, a, b] of [[2, 3, 5], [3, 4, 8], [4, 5, 10], [5, 6, 12]])
    add("3", "frac", 3, F, `Which is greater: ${n}/${a} or ${n}/${b}?`, `${n}/${a}`, [`${n}/${b}`, "They are equal.", "You cannot tell."], `Both have ${n} parts. With ${a} in the whole, each part is bigger.`);
  for (const [n, d, k] of [[1, 2, 2], [1, 3, 2], [2, 3, 2], [3, 4, 2], [1, 4, 3], [2, 5, 2]])
    add("3", "frac", 3, F, `Which fraction names the same amount as ${n}/${d}?`, `${n * k}/${d * k}`, [`${n + 1}/${d * k + 1}`, `${n}/${d * k}`, `${n * k + 1}/${d * k}`, `${n * k}/${d * k + 2}`].filter((f) => { const [x, y] = f.split("/").map(Number); return x * d !== n * y; }), `Cut each part into ${k}. Then ${n}/${d} becomes ${n * k}/${d * k}.`);
  for (const [n, d] of [[4, 4], [6, 3], [8, 4], [10, 5]])
    add("3", "frac", 2, F1, `What whole number is equal to ${n}/${d}?`, n / d, [n, d, n + d, n / d + 1, n / d + 2].filter((x) => x !== n / d), `${d}/${d} makes 1 whole, so ${n}/${d} is ${n / d}.`);
  for (const [r, c] of [[6, 4], [7, 5], [8, 3], [9, 6]])
    add("3", "word", 1, A, `There are ${r} tables with ${c} chairs at each. How many chairs are there?`, r * c, near(r * c, r + c, r * c + c, r * c - c), `${r} × ${c} = ${r * c}.`);
  for (const [t, g] of [[42, 6], [56, 7], [36, 9], [32, 4]])
    add("3", "word", 1, A, `${t} stickers are shared equally by ${g} friends. How many does each friend get?`, t / g, near(t / g, t - g, t / g + 2), `${t} ÷ ${g} = ${t / g}.`);
  for (const [r, c, x] of [[5, 6, 8], [4, 9, 12], [7, 3, 10], [8, 5, 14], [6, 7, 9]])
    add("3", "word", 2, A, `Lia has ${r} bags of ${c} beads and ${x} loose beads. How many beads in all?`, r * c + x, near(r * c + x, r * c, r + c + x, r * c - x > 0 ? r * c - x : null).filter((v) => v !== null), `${r} × ${c} = ${r * c}. Then ${r * c} + ${x} = ${r * c + x}.`);
  for (const [r, c, x] of [[6, 5, 12], [4, 8, 9], [9, 3, 11], [7, 6, 20]])
    add("3", "word", 2, A, `A baker makes ${r} trays of ${c} rolls. She sells ${x}. How many are left?`, r * c - x, near(r * c - x, r * c, r * c + x, r + c), `${r} × ${c} = ${r * c}. Then ${r * c} - ${x} = ${r * c - x}.`);
  for (const [s, p, n] of [[50, 8, 4], [40, 6, 5], [60, 9, 3], [75, 7, 6]])
    add("3", "word", 3, A, `Joe has ${s} dollars. He buys ${n} books for ${p} dollars each. How much money is left?`, `${s - p * n} dollars`, unit([p * n, s - p, s - p * n + 10, s - p * n + 1], "dollars"), `${n} × ${p} = ${p * n}. Then ${s} - ${p * n} = ${s - p * n}.`);
  for (const [a, b, g] of [[18, 14, 4], [25, 20, 5], [27, 15, 6], [30, 26, 8]])
    add("3", "word", 3, A, `${a} girls and ${b} boys make teams of ${g}. How many teams are there?`, (a + b) / g, near((a + b) / g, a + b, a - b), `${a} + ${b} = ${a + b}. Then ${a + b} ÷ ${g} = ${(a + b) / g}.`);
  for (const [k, a, b] of [[5, 4, 7], [2, 9, 6], [10, 3, 8], [4, 6, 9]]) {
    const lead = `On a graph, each star stands for ${k} books. Ada has ${a} stars and Ben has ${b}.`;
    add("3", "data", 1, D, `${lead} How many books did Ada read?`, a * k, near(a * k, a, a + k, b * k), `${a} × ${k} = ${a * k}.`);
    add("3", "data", 2, D, `${lead} How many books did they read in all?`, (a + b) * k, near((a + b) * k, a + b, a * k, b * k), `${a} + ${b} = ${a + b} stars. Then ${a + b} × ${k} = ${(a + b) * k}.`);
    add("3", "data", 3, D, `${lead} What is the difference in books read?`, Math.abs(a - b) * k, near(Math.abs(a - b) * k, Math.abs(a - b), (a + b) * k), `The difference is ${Math.abs(a - b)} stars. Then ${Math.abs(a - b)} × ${k} = ${Math.abs(a - b) * k}.`);
  }
}

function grade4() {
  const G = "MA.4.GR.1", F2 = "MA.4.FR.2", F1 = "MA.4.FR.1", N = "MA.4.NSO.2", M = "MA.4.M.1", A = "MA.4.AR.1";
  const kinds = ["acute", "right", "obtuse", "straight"];
  for (const [d, k] of [[35, 0], [90, 1], [120, 2], [180, 3], [75, 0], [155, 2], [12, 0], [98, 2]])
    add("4", "angle", 1, G, `What kind of angle measures ${d} degrees?`, kinds[k], kinds.filter((_, i) => i !== k), ["An acute angle is less than 90 degrees.", "A right angle is exactly 90 degrees.", "An obtuse angle is between 90 and 180 degrees.", "A straight angle is exactly 180 degrees."][k]);
  for (const [w, a] of [[90, 35], [90, 52], [180, 110], [180, 65], [90, 18], [180, 137]])
    add("4", "angle", 2, G, `A ${w === 90 ? "right" : "straight"} angle is split into two parts. One part is ${a} degrees. What is the other?`, `${w - a} degrees`, unit([w - a + 10, w - a - 10, w + a, a, w - a + 5], "degrees"), `A ${w === 90 ? "right" : "straight"} angle is ${w} degrees. ${w} - ${a} = ${w - a}.`);
  for (const [n, d] of [[1, 4], [1, 2], [3, 4], [1, 3], [1, 6]])
    add("4", "angle", 3, G, `You turn ${n}/${d} of the way around a circle. How many degrees is that?`, `${360 * n / d} degrees`, unit([360 * n / d + 30, 360 * n / d - 15, 100 * n, 180 * n / d, 45], "degrees"), `A full turn is 360 degrees. ${n}/${d} of 360 is ${360 * n / d}.`);
  for (const [a, b, d] of [[1, 2, 5], [3, 2, 8], [2, 5, 9], [4, 3, 10], [1, 5, 7]])
    add("4", "fracadd", 1, F2, `${a}/${d} + ${b}/${d} = ?`, `${a + b}/${d}`, [`${a + b}/${2 * d}`, `${a + b + 1}/${d}`, `${Math.abs(a - b)}/${d}`], `The parts are the same size, so add the tops: ${a} + ${b} = ${a + b}.`);
  for (const [a, b, d] of [[4, 1, 5], [7, 2, 8], [8, 3, 9], [9, 2, 10], [5, 3, 7]])
    add("4", "fracadd", 1, F2, `${a}/${d} - ${b}/${d} = ?`, `${a - b}/${d}`, [`${a + b}/${d}`, `${a - b + 1}/${d}`, `${a - b}/${2 * d}`], `The parts are the same size, so subtract the tops: ${a} - ${b} = ${a - b}.`);
  for (const [a, b, d] of [[3, 4, 5], [5, 6, 8], [2, 2, 3], [7, 4, 10]])
    add("4", "fracadd", 2, F2, `${a}/${d} + ${b}/${d} is more than 1. What is it as a mixed number?`, `1 ${a + b - d}/${d}`, [`1 ${a + b}/${d}`, `2 ${a + b - d}/${d}`, `1 ${a + b - d}/${2 * d}`], `${a + b}/${d} is ${d}/${d} and ${a + b - d}/${d} more, or 1 ${a + b - d}/${d}.`);
  for (const [w, a, x, b, d] of [[2, 1, 1, 2, 4], [3, 2, 2, 1, 5], [1, 3, 4, 2, 8], [5, 1, 2, 1, 3]])
    add("4", "fracadd", 3, F2, `You walk ${w} ${a}/${d} miles, then ${x} ${b}/${d} miles. How far is that in all?`, `${w + x} ${a + b}/${d} miles`, unit([`${w + x} ${a + b}/${2 * d}`, `${w + x + 1} ${a + b}/${d}`, `${w + x} ${Math.abs(a - b) || a + b - 1}/${d}`, `${w + x - 1} ${a + b}/${d}`], "miles"), `Add the wholes: ${w + x}. Add the parts: ${a + b}/${d}.`);
  for (const [a, b] of [["0.7", "0.45"], ["0.3", "0.28"], ["0.09", "0.1"], ["0.6", "0.58"], ["0.5", "0.35"]]) {
    const [hi, lo] = Number(a) > Number(b) ? [a, b] : [b, a];
    add("4", "dec", 2, F1, `Which is greater: ${a} or ${b}?`, hi, [lo, "They are equal.", "You cannot tell."], `Compare the tenths first. ${hi} is greater than ${lo}.`);
  }
  for (const [d, r, g] of [[50, 7, 6], [38, 5, 5], [65, 8, 9], [47, 6, 4], [29, 4, 3], [80, 9, 7]].map(([n, k]) => [k, n % k, Math.floor(n / k)]))
    add("4", "div", 2, N, `What is ${d * g + r} divided by ${d}?`, `${g} remainder ${r}`, [`${g + 1} remainder ${r}`, `${g} remainder ${r + 1}`, `${g - 1} remainder ${r}`], `${d} × ${g} = ${d * g}, and ${r} is left over.`);
  for (const [n, k] of [[50, 8], [38, 5], [65, 9], [29, 4]])
    add("4", "div", 3, N, `${n} students ride in vans. Each van holds ${k}. How many vans are needed for everyone?`, Math.ceil(n / k), [Math.floor(n / k), Math.ceil(n / k) + 1, n - k, n % k], `${n} ÷ ${k} is ${Math.floor(n / k)} with ${n % k} left. The extra students need one more van.`);
  for (const [n, a, k, b] of [[3, "feet", 12, "inches"], [5, "meters", 100, "centimeters"], [4, "hours", 60, "minutes"], [2, "pounds", 16, "ounces"], [6, "yards", 3, "feet"], [7, "kilograms", 1000, "grams"]])
    add("4", "convert", 1, M, `How many ${b} are in ${n} ${a}?`, n * k, [n + k, n * k + k, n * k * 10, n * k - k].filter((x) => x > 0), `Each of the ${n} ${a} is ${k} ${b}. ${n} × ${k} = ${n * k}.`);
  for (const [a, b, k, u, v] of [[3, 5, 12, "feet", "inches"], [2, 9, 16, "pounds", "ounces"], [4, 15, 60, "hours", "minutes"], [6, 2, 3, "yards", "feet"]])
    add("4", "convert", 2, M, `How many ${v} are in ${a} ${u} and ${b} ${v}?`, a * k + b, [a * k, a + b, a * k + b + k, a * b, a * k + b + 1], `${a} × ${k} = ${a * k}. Then add ${b} to get ${a * k + b}.`);
  for (const [l, n, k, u, v] of [[2, 5, 1000, "liters", "milliliters"], [3, 6, 100, "meters", "centimeters"], [4, 8, 12, "feet", "inches"]])
    add("4", "convert", 3, M, `You split ${l} ${u} into ${n} equal parts. How many ${v} are in each part?`, l * k / n, [l * k, l * k / n * 2, l * n, l * k / n + 10], `${l} ${u} is ${l * k} ${v}. ${l * k} ÷ ${n} = ${l * k / n}.`);
  for (const [a, k] of [[8, 6], [12, 4], [15, 3], [25, 5]])
    add("4", "mul", 2, A, `A cub weighs ${a} pounds. Its mother weighs ${k} times as much. What does the mother weigh?`, `${a * k} pounds`, unit([a + k, a * k + a, a * k - a, a * k + 10], "pounds"), `${k} times as much means ${a} × ${k} = ${a * k}.`);
  for (const [r, c, x] of [[12, 15, 30], [24, 10, 45], [18, 12, 16], [32, 5, 28]])
    add("4", "mul", 3, A, `A theater has ${r} rows with ${c} seats each. ${x} seats are empty. How many are taken?`, r * c - x, [r * c, r * c + x, r * c - x + 10, r + c + x], `${r} × ${c} = ${r * c}. Then ${r * c} - ${x} = ${r * c - x}.`);
}

function grade5() {
  const F = "MA.5.FR.2", N = "MA.5.NSO.2", G = "MA.5.GR.4", D = "MA.5.DP.1", M = "MA.5.M.1", V = "MA.5.GR.3", A = "MA.5.AR.1";
  for (const [d, n] of [[3, 12], [4, 20], [5, 35], [6, 24], [8, 40]])
    add("5", "fracmul", 1, F, `What is 1/${d} of ${n}?`, n / d, [n - d, n / d + 1, n * d, n / d + 2], `${n} ÷ ${d} = ${n / d}.`);
  for (const [a, d, n] of [[2, 3, 12], [3, 4, 20], [2, 5, 35], [5, 6, 24], [3, 8, 40]])
    add("5", "fracmul", 2, F, `What is ${a}/${d} of ${n}?`, a * n / d, [n / d, a * n / d + a, n - a, a * n / d - 1], `1/${d} of ${n} is ${n / d}. Then ${a} × ${n / d} = ${a * n / d}.`);
  for (const [a, b, c, d] of [[1, 2, 1, 3], [1, 2, 3, 4], [2, 3, 1, 5], [3, 4, 1, 4], [2, 5, 2, 3]])
    add("5", "fracmul", 3, F, `A recipe needs ${c}/${d} cup of oats. You make ${a}/${b} of it. What amount of oats do you need?`, `${simplify(a * c, b * d)} cup`, unit([`${a + c}/${b + d}`, `${a * c}/${b + d}`, `${a * c + 1}/${b * d}`, `${a}/${b * d + 1}`], "cup"), `Multiply the tops and the bottoms: ${a} × ${c} = ${a * c} and ${b} × ${d} = ${b * d}.`);
  for (const [n, d] of [[3, 4], [2, 5], [4, 3], [6, 2]])
    add("5", "fracmul", 3, F, `You have ${n} pounds of nuts. Each bag holds 1/${d} pound. How many bags can you fill?`, n * d, [n + d, n * d + d, n * d - 1, n], `There are ${d} bags in each pound. ${n} × ${d} = ${n * d}.`);
  for (const [a, b, c, d] of [[3, 4, 1, 2], [5, 6, 1, 3], [7, 8, 1, 4], [2, 3, 1, 6], [9, 10, 2, 5]])
    add("5", "frac", 2, F, `${a}/${b} - ${c}/${d} = ?`, simplify(a * d - c * b, b * d), [`${a - c}/${Math.abs(b - d)}`, `${a - c}/${b}`, `${a + c}/${b + d}`, `${a - c}/${b * d}`].filter((f) => { const [x, y] = f.split("/").map(Number); return Math.abs(x / y - (a / b - c / d)) > 1e-9; }).concat([`1/${b * d + 1}`]), `Use parts of the same size, then subtract. The answer is ${simplify(a * d - c * b, b * d)}.`);
  for (const [a, b, c, d] of [[1, 3, 1, 4], [2, 5, 1, 2], [1, 6, 3, 4], [2, 3, 1, 5]])
    add("5", "frac", 3, F, `${a}/${b} + ${c}/${d} = ?`, simplify(a * d + c * b, b * d), [`${a + c}/${b + d}`, `${a + c}/${b * d}`, `${a * d + c * b + 1}/${b * d}`], `Use parts of the same size, then add. The answer is ${simplify(a * d + c * b, b * d)}.`);
  const dec = (x) => String(Math.round(x * 1000) / 1000);
  for (const [a, b] of [[0.4, 0.3], [0.6, 0.7], [1.2, 0.5], [0.9, 0.2], [2.5, 0.3]])
    add("5", "decmul", 2, N, `What is ${a} times ${b}?`, dec(a * b), [dec(a * b * 10), dec(a * b / 10), dec(a + b)], `Multiply as whole numbers, then place the point. The answer is ${dec(a * b)}.`);
  for (const [a, b] of [[4, 0.6], [3, 1.5], [7, 0.8], [5, 2.3]])
    add("5", "decmul", 1, N, `What is ${a} times ${b}?`, dec(a * b), [dec(a * b * 10), dec(a + b), dec(a * b + 1), dec(a * b / 10)], `Multiply as whole numbers, then place the point. The answer is ${dec(a * b)}.`);
  for (const [t, n] of [[2.4, 4], [3.5, 5], [7.2, 8], [0.9, 3]])
    add("5", "decmul", 3, N, `A ${t} meter rope is cut into ${n} equal pieces. How long is each piece?`, `${dec(t / n)} meters`, unit([dec(t / n * 10), dec(t / n / 10), dec(t / n + 0.2)], "meters"), `Think ${Math.round(t * 10)} tenths shared by ${n}. Each piece is ${dec(t / n)} meters.`);
  for (const [q, c] of [[3, 125], [4, 250], [6, 75], [5, 140]])
    add("5", "decmul", 3, N, `One juice costs ${cents(c)}. How much do ${q} juices cost?`, cents(q * c), [cents(q * c + 100), cents(q * c - 50), cents(c + q * 100), cents(q * c + 25)], `${q} groups of ${cents(c)} is ${cents(q * c)}.`);
  for (const [x, y] of [[3, 5], [6, 2], [4, 7], [1, 8], [7, 0]])
    add("5", "coord", 1, G, `Start at (0, 0). Go right ${x} and up ${y}. Where are you?`, `(${x}, ${y})`, [`(${y}, ${x})`, `(${x + 1}, ${y})`, `(${x}, ${y + 1})`], `The first number is how far right. The second is how far up.`);
  for (const [x, y, dx, dy] of [[2, 3, 4, 1], [5, 1, 2, 6], [1, 4, 3, 2], [6, 2, 1, 5]])
    add("5", "coord", 2, G, `A robot is at (${x}, ${y}). It moves right ${dx} and up ${dy}. Where is it now?`, `(${x + dx}, ${y + dy})`, [`(${x + dy}, ${y + dx})`, `(${dx}, ${dy})`, `(${x + dx}, ${y})`, `(${y + dy}, ${x + dx})`], `Add ${dx} to the first number and ${dy} to the second.`);
  for (const [x, a, b] of [[4, 2, 9], [7, 1, 6], [3, 5, 8], [2, 3, 10]])
    add("5", "coord", 3, G, `How far is it from (${x}, ${a}) to (${x}, ${b})?`, `${b - a} units`, unit([b + a, b, b - a + 1, x + b - a], "units"), `The first numbers match, so subtract the second numbers: ${b} - ${a} = ${b - a}.`);
  for (const s of [[4, 6, 8, 6], [10, 7, 4, 7], [3, 9, 5, 3], [12, 8, 8, 4]]) {
    const o = [...s].sort((p, q) => p - q), sum = s.reduce((p, q) => p + q, 0), range = o[3] - o[0], mean = sum / 4, mode = s.find((v, i) => s.indexOf(v) !== i);
    add("5", "data", 1, D, `Scores: ${s.join(", ")}. What is the range?`, range, near(range, o[3], o[0]), `Take the smallest from the largest: ${o[3]} - ${o[0]} = ${range}.`);
    add("5", "data", 1, D, `Scores: ${s.join(", ")}. What is the mode?`, mode, near(mode, o[3], o[0]), `The mode is the number that appears most often, ${mode}.`);
    add("5", "data", 2, D, `Scores: ${s.join(", ")}. What is the mean?`, mean, near(mean, sum, o[3]), `Add them to get ${sum}, then divide by 4.`);
  }
  for (const [m, a, b] of [[8, 6, 9], [10, 7, 12], [5, 4, 3], [12, 10, 15]])
    add("5", "data", 3, D, `The mean of three scores is ${m}. Two scores are ${a} and ${b}. What is the third?`, 3 * m - a - b, near(3 * m - a - b, m, 3 * m), `All three add to 3 × ${m} = ${3 * m}. Then ${3 * m} - ${a} - ${b} = ${3 * m - a - b}.`);
  for (const [n, a, k, b] of [[2.5, "meters", 100, "centimeters"], [1.5, "hours", 60, "minutes"], [3.2, "kilograms", 1000, "grams"], [4.5, "feet", 12, "inches"]])
    add("5", "convert", 1, M, `How many ${b} are in ${n} ${a}?`, Math.round(n * k), [Math.round(n * k * 10), Math.round(n * k) + k, Math.round(n * k) - k / 2, Math.round(n * k / 10)], `Each one is ${k} ${b}. ${n} times ${k} is ${Math.round(n * k)}.`);
  for (const [n, a, k, b] of [[42, "inches", 12, "feet"], [350, "centimeters", 100, "meters"], [90, "minutes", 60, "hours"], [40, "ounces", 16, "pounds"]])
    add("5", "convert", 2, M, `How many ${b} are in ${n} ${a}?`, n / k, [n * k, n / k + 1, n / k * 10, n / k + 0.5], `${k} ${a} make one of the ${b}. ${n} ÷ ${k} = ${n / k}.`);
  for (const [l, p, c, k, u, v] of [[2, 8, 200, 1000, "liters", "milliliters"], [3, 7, 30, 100, "meters", "centimeters"], [4, 5, 6, 12, "feet", "inches"]])
    add("5", "convert", 3, M, `You have ${l} ${u}. You use ${p} parts of ${c} ${v} each. How many ${v} are left?`, l * k - p * c, [p * c, l * k, l * k - c, l * k - p * c + c], `${l} ${u} is ${l * k} ${v}. ${p} × ${c} = ${p * c}. Then ${l * k} - ${p * c} = ${l * k - p * c}.`);
  for (const [a, b, h, x] of [[4, 3, 5, 2], [6, 2, 4, 3], [5, 5, 3, 2], [8, 4, 2, 3]])
    add("5", "volume", 3, V, `A box is ${a} cm long, ${b} cm wide, and ${h} cm tall. What is the volume of ${x} of these boxes?`, `${a * b * h * x} cubic cm`, unit([a * b * h, a * b * h + x, (a + b + h) * x, a * b * h * x + 10], "cubic cm"), `One box is ${a} × ${b} × ${h} = ${a * b * h}. Then ${x} × ${a * b * h} = ${a * b * h * x}.`);
  for (const [a, b, c] of [[5, 3, 4], [8, 2, 6], [10, 4, 3], [7, 5, 2]])
    add("5", "order", 2, A, `Which shows: add ${a} and ${b}, then multiply by ${c}?`, `(${a} + ${b}) × ${c}`, [`${a} + ${b} × ${c}`, `${a} × ${b} + ${c}`, `${a} + (${b} × ${c})`], `Parentheses show that the adding comes first.`);
}

export function mathUpgradeRows() {
  rows.length = 0;
  grade1(); grade2(); grade3(); grade4(); grade5();
  return rows.slice();
}
