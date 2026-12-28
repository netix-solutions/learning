// More math for the skills and levels that still had only a few questions. The wording
// matches questions already in the bank, so lessons, pictures and tips recognize them.
// Every answer is computed here and solved again by validate-bigger-bank.mjs.

const PER_LEVEL = 14;
const range = (a, b, step = 1) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step);
const pairs = (as, bs) => as.flatMap((a) => bs.map((b) => [a, b]));
const triples = (as, bs, cs) => pairs(as, bs).flatMap(([a, b]) => cs.map((c) => [a, b, c]));
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const near = (n, ...first) => [...first, n + 1, n - 1, n + 2, n + 10, n + 3].filter((x) => x >= 0 && x !== n);
const unit = (list, u) => list.map((x) => `${x} ${u}`);
const dec = (x) => String(Math.round(x * 1000) / 1000);

/** The same well-mixed order every time, so the generated file never changes by itself. */
function mixed(list, seed = 19) {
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
export function mathRows(taken) {
  const rows = [], used = new Set(taken);
  /** `make` returns [prompt, answer, wrong, explanation]. */
  function fill(skill, level, standard, items, make, limit = PER_LEVEL) {
    const grade = skill[0];
    let added = 0;
    for (const item of mixed(items)) {
      if (added === limit) break;
      const [prompt, answer, wrong, why] = make(...[item].flat());
      if (used.has(`${grade}|${prompt}`)) continue;
      const others = [...new Set(wrong.map(String))].filter((w) => w !== String(answer)).slice(0, 3);
      if (others.length < 3) throw new Error(`Needs more wrong choices: ${prompt}`);
      used.add(`${grade}|${prompt}`);
      rows.push({ subject: "math", skill, level, standard, prompt, choices: [String(answer), ...others], why });
      added++;
    }
  }
  const by = (skill, level, standard, list) => fill(skill, level, standard, list.map((x) => [x]), ([p, a, w, y]) => [p, a, w, y], 99);

  // ---- Kindergarten ----
  const marks = { stars: "★", dots: "●" };
  fill("K.count", 1, "MA.K.NSO.1", pairs(["stars", "dots"], range(1, 10)), (what, n) => [`Count the ${what}: ${Array(n).fill(marks[what]).join(" ")}`, n, near(n, n + 1, n - 1), `Touch each ${what.slice(0, -1)} once. There ${n === 1 ? "is" : "are"} ${n}.`]);
  fill("K.count", 3, "MA.K.NSO.1", range(1, 17), (a) => [`A train visits stops ${a}, ${a + 1}, and ${a + 2}. Which stop comes next?`, a + 3, near(a + 3, a + 4, a + 2, a), `Count one more after ${a + 2}: ${a + 3}.`]);
  const which = (a, b) => [Math.max(a, b), [Math.min(a, b), Math.min(a, b) - 1, Math.max(a, b) + 1, Math.max(a, b) + 2].filter((x) => x >= 0), `${Math.max(a, b)} comes after ${Math.min(a, b)} when counting, so ${Math.max(a, b)} is greater.`];
  const greater = (a, b) => { const [n, w, y] = which(a, b); return [`Which is greater: ${a} or ${b}?`, n, w, y]; };
  const trains = (a, b) => { const [n, w, y] = which(a, b); return [`One train carries ${a} people. Another carries ${b} people. Which number is greater?`, n, w, y]; };
  const apart = (list) => list.filter(([a, b]) => a !== b);
  fill("K.compare", 1, "MA.K.NSO.2", apart(pairs(range(1, 10), range(1, 10))), greater);
  fill("K.compare", 3, "MA.K.NSO.2", apart(pairs(range(5, 20), range(5, 20))).filter(([a, b]) => Math.abs(a - b) < 4), trains);
  const cars = (a, b) => [`There ${a === 1 ? "is 1 train car" : `are ${a} train cars`}. Add ${b} more car${b === 1 ? "" : "s"}. How many cars now?`, a + b, near(a + b, a + b - 1, Math.max(a, b)), `${a} + ${b} = ${a + b}.`];
  const treats = (all, sold) => [`The bakery has ${all} treats. It sells ${sold} treat${sold === 1 ? "" : "s"}. How many are left?`, all - sold, near(all - sold, all - sold + 1, sold, all), `${all} - ${sold} = ${all - sold}.`];
  const missing = (a, b) => [`Find the missing number: ${a} + ? = ${a + b}.`, b, near(b, b + 1, b - 1, a + b), `${a + b} - ${a} = ${b}, so ${a} + ${b} = ${a + b}.`];
  fill("K.addsub", 1, "MA.K.AR.1", pairs(range(1, 8), range(1, 7)).filter(([a, b]) => a + b <= 10), cars);
  fill("K.addsub", 2, "MA.K.AR.1", pairs(range(1, 8), range(1, 7)).filter(([a, b]) => a + b <= 10), missing);
  fill("K.addsub", 3, "MA.K.AR.1", pairs(range(3, 10), range(1, 8)).filter(([a, b]) => a > b), treats);
  fill("K.tens", 1, "MA.K.NSO.2", range(10, 70, 10), (a) => [`Count by tens: ${a}, ${a + 10}, ${a + 20}, ?`, a + 30, [a + 21, a + 40, a + 25], `Each number is ten more. After ${a + 20} comes ${a + 30}.`]);
  fill("K.tens", 1, "MA.K.NSO.1", range(11, 28).filter((n) => n % 10 !== 9), (n) => [`What comes after ${n} when you count?`, n + 1, [n - 1, n + 10, n + 2], `Count on one more: ${n}, ${n + 1}.`], 10);
  fill("K.tens", 2, "MA.K.NSO.1", range(39, 89, 10), (n) => [`What comes after ${n} when you count?`, n + 1, [n - 9, n - 1, n + 10], `After ${n} comes the next ten, ${n + 1}.`]);
  fill("K.tens", 2, "MA.K.NSO.2", range(11, 19), (n) => [`${n} is 10 and how many more?`, n - 10, [n, 1, n - 9, 5, 10], `${n} is 10 and ${n - 10} more.`]);
  fill("K.tens", 3, "MA.K.NSO.2", range(1, 9), (n) => [`10 and ${n} more makes what number?`, 10 + n, [n * 10, n, 11 + n, 9 + n], `10 and ${n} make ${10 + n}.`]);
  fill("K.tens", 3, "MA.K.NSO.2", pairs(["bags of 10 blocks", "boxes of 10 crayons", "bags of 10 beads", "boxes of 10 toy cars"], range(2, 9)), (thing, n) => [`You have ${n} ${thing}. How many ${thing.replace(/.*of 10 /, "")}?`, 10 * n, [n, 10 + n, 10 * n + 10, 10 * n - 10], `Count by tens, ${n} times. That makes ${10 * n}.`], 10);

  by("K.measure", 1, "MA.K.M.1", [
    ["Which is the longest in real life?", "a train", ["a shoe", "a pencil", "a car"], "A train has many cars, so it is very long."],
    ["Which is the shortest in real life?", "an ant", ["a cat", "a horse", "a duck"], "An ant is tiny."],
    ["Which is the tallest in real life?", "a tree", ["a flower", "a dog", "a chair"], "A tree can be taller than a house."],
    ["Which is the heaviest?", "an elephant", ["a rabbit", "a hen", "a frog"], "An elephant weighs more than a car."],
    ["Which is the lightest?", "a leaf", ["a chair", "a book", "a bike"], "A leaf is so light that the wind can lift it."],
    ["Which holds the most water?", "a swimming pool", ["a bucket", "a cup", "a sink"], "It takes many, many buckets to fill a pool."],
    ["Which holds the least water?", "a spoon", ["a bucket", "a bathtub", "a pot"], "A spoon holds just a sip."],
    ["Which is heavier than a pillow?", "a big rock", ["a feather", "a sock", "a leaf"], "A rock is hard to lift, and a pillow is easy."],
    ["Which one is shorter than your arm?", "a crayon", ["a bed", "a car", "a door"], "A crayon fits in your hand."],
    ["Which one is wider than a book?", "a bed", ["a straw", "a spoon", "a pencil"], "You can lie down on a bed."],
  ].map((x) => x));
  const longer = pairs(range(2, 10), range(2, 10)).filter(([a, b]) => a !== b && Math.abs(a - b) < 6);
  fill("K.measure", 2, "MA.K.M.1", longer, (a, b) => [`A ribbon is ${a} blocks long. A string is ${b} blocks long. Which is longer?`, a > b ? "the ribbon" : "the string", ["the ribbon", "the string", "they match", "no way to know"], `${Math.max(a, b)} is more than ${Math.min(a, b)}, so the ${a > b ? "ribbon" : "string"} is longer.`], 7);
  fill("K.measure", 2, "MA.K.M.1", longer.slice().reverse(), (a, b) => [`Mo's tower is ${a} blocks. Kay's tower is ${b} blocks. Whose tower is taller?`, a > b ? "Mo's" : "Kay's", ["Mo's", "Kay's", "they match", "no way to know"], `${Math.max(a, b)} is more than ${Math.min(a, b)}, so ${a > b ? "Mo's" : "Kay's"} tower is taller.`], 7);
  fill("K.measure", 3, "MA.K.M.1", pairs(range(4, 10), range(1, 4)).filter(([a, b]) => a - b > 1), (a, b) => [`A stick is ${a} cubes long. A leaf is ${b} cube${b > 1 ? "s" : ""} shorter. How long is the leaf?`, `${a - b} cubes`, unit([a + b, a, a - b + 1, a - b + 2, a - b - 1], "cubes"), `Shorter means take away. ${a} - ${b} = ${a - b}.`], 7);
  by("K.measure", 3, "MA.K.M.1", [
    ["A dog is taller than a cat. A horse is taller than a dog. Which is tallest?", "the horse", ["the dog", "the cat", "they match"], "The horse is taller than the dog, and the dog is taller than the cat."],
    ["A cup holds less than a bowl. A bowl holds less than a pot. Which holds the least?", "the cup", ["the bowl", "the pot", "they match"], "The cup holds less than the bowl, and the bowl holds less than the pot."],
    ["A book is heavier than a pen. A chair is heavier than a book. Which is lightest?", "the pen", ["the book", "the chair", "they match"], "The pen weighs less than the book, and the book weighs less than the chair."],
    ["A big box has feathers in it. A small box has rocks in it. Which could be heavier?", "the small box", ["the big box", "they must match", "a box has no weight"], "Rocks are heavy and feathers are light. Bigger is not always heavier."],
    ["You use 6 paper clips to measure a book. You use 3 long sticks for the same book. Why are the numbers not the same?", "The sticks are longer.", ["The book grew.", "The book shrank.", "You can't measure a book."], "A longer stick covers more of the book, so you need fewer."],
  ]);
  by("K.shape", 3, "MA.K.GR.1", [
    ["You put 2 triangles that match together. Which shape could you make?", "square", ["circle", "sphere", "oval"], "Two matching triangles can fit together to make a square."],
    ["I have 4 sides. Two are long and two are short. What am I?", "rectangle", ["circle", "triangle", "sphere"], "A rectangle can have two long sides and two short sides."],
    ["I am round and flat. I have no sides. What am I?", "circle", ["square", "sphere", "cube"], "A circle is flat and round. A sphere is round like a ball."],
    ["Which solid shape can roll and also stand on its flat end?", "cylinder", ["sphere", "cube", "square"], "A can is a cylinder. It rolls on its side and stands on its end."],
    ["Which solid shape can roll but can NOT stack?", "sphere", ["cube", "cylinder", "square"], "A ball rolls away, so you can't stack on it."],
    ["You trace the bottom of a can. What shape do you draw?", "circle", ["square", "triangle", "rectangle"], "The flat end of a can is a circle."],
    ["You trace one side of a cube. What shape do you draw?", "square", ["circle", "triangle", "oval"], "Each side of a cube is a square."],
    ["A big square and a little square are on a rug. What is the same about them?", "They both have 4 sides.", ["They are the same size.", "They are both round.", "They both have 3 sides."], "Size does not change a shape's name."],
    ["You cut a square from corner to corner. What two shapes do you get?", "triangles", ["circles", "squares", "ovals"], "Each piece has 3 sides."],
    ["Which one has 3 sides and 3 corners?", "triangle", ["square", "circle", "rectangle"], "A triangle has 3 sides and 3 corners."],
  ]);

  // ---- Grade 1 ----
  fill("1.addsub", 1, "MA.1.NSO.2", pairs(range(2, 12), range(2, 9)).filter(([a, b]) => a + b <= 20 && a + b > 6), cars);
  fill("1.addsub", 3, "MA.1.NSO.2", pairs(range(11, 20), range(3, 9)).filter(([a, b]) => a - b > 1), treats);
  const digits = (n) => Math.floor(n / 10);
  fill("1.place", 1, "MA.1.NSO.1", range(12, 98).filter((n) => n % 10 && n % 10 !== digits(n)), (n) => [`In ${n}, what is the value of the tens digit?`, digits(n) * 10, [digits(n), digits(n) * 100, n], `The ${digits(n)} is in the tens place: ${digits(n)} × 10 = ${digits(n) * 10}.`]);
  fill("1.place", 3, "MA.1.NSO.1", range(12, 88).filter((n) => n % 10), (n) => [`A counter shows ${n}. Add 10 to it. What number will it show?`, n + 10, [n + 1, n + 11, n - 10, n + 20], `${n} + 10 = ${n + 10}. Only the tens digit changes.`]);
  fill("1.compare", 1, "MA.1.NSO.1", apart(pairs(range(11, 60), range(11, 60))).filter(([a, b]) => Math.abs(a - b) < 12), greater);
  fill("1.compare", 3, "MA.1.NSO.1", range(12, 98).filter((n) => n % 11 && n % 10 && n % 10 > digits(n)).map((n) => [n, (n % 10) * 10 + digits(n)]).flatMap(([a, b]) => [[a, b], [b, a]]), trains);
  const shapes = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6 };
  fill("1.shape", 1, "MA.1.GR.1", Object.keys(shapes), (s) => [`How many corners does a ${s} have in all?`, shapes[s], near(shapes[s], shapes[s] + 1, shapes[s] - 1), `Count each place where two sides meet. A ${s} has ${shapes[s]}.`]);
  by("1.shape", 1, "MA.1.GR.1", [
    ["Which shape has 3 straight sides?", "triangle", ["square", "circle", "hexagon"], "A triangle has 3 sides."],
    ["Which shape has no straight sides?", "circle", ["square", "triangle", "rectangle"], "A circle is one curved line."],
    ["Which shape has 6 straight sides?", "hexagon", ["square", "triangle", "pentagon"], "A hexagon has 6 sides."],
    ["Which solid shape looks like a ball?", "sphere", ["cube", "cone", "cylinder"], "A sphere is round all over."],
    ["Which solid shape looks like a soup can?", "cylinder", ["cube", "cone", "sphere"], "A can has two flat circles and a curved side."],
    ["Which solid shape looks like an ice cream cone?", "cone", ["cube", "sphere", "cylinder"], "A cone has a circle at one end and a point at the other."],
    ["Which real thing is shaped like a rectangle?", "a door", ["a ball", "a coin", "a plate"], "A door has 4 sides and 4 square corners."],
    ["Which real thing is shaped like a circle?", "a coin", ["a door", "a book", "a flag"], "The flat face of a coin is a circle."],
  ]);
  fill("1.shape", 2, "MA.1.FR.1", pairs(["sandwich", "pie", "pizza", "cake", "paper square", "garden"], [2, 4]), (thing, n) => [`A ${thing} is cut into ${n} equal parts. What is one part called?`, { 2: "a half", 4: "a fourth" }[n], ["a half", "a third", "a fourth", "a whole"], `${n} equal parts are ${{ 2: "halves", 4: "fourths" }[n]}. One part is ${{ 2: "a half", 4: "a fourth" }[n]}.`]);
  by("1.shape", 3, "MA.1.GR.1", [
    ["Two squares that match are joined side by side. What shape do they make?", "a rectangle", ["a circle", "a triangle", "a hexagon"], "The new shape has 4 sides. Two are long and two are short."],
    ["Six triangles that match are joined around a point. What shape could they make?", "a hexagon", ["a circle", "a square", "a cube"], "The outside edge has 6 sides."],
    ["A shape has 4 sides, but the sides are not all the same length. Which one could it be?", "a rectangle", ["a square", "a triangle", "a circle"], "A square must have 4 sides of the same length."],
    ["Which is always true about a triangle?", "It has 3 sides.", ["It is red.", "It is big.", "It points up."], "Color, size, and turning do not change what a shape is."],
    ["You turn a square so that it stands on a corner. What is it now?", "still a square", ["a triangle", "a circle", "a rectangle that is not a square"], "It still has 4 equal sides and 4 square corners."],
    ["Which solid shape has a point on top and a circle on the bottom?", "a cone", ["a cube", "a sphere", "a cylinder"], "A party hat is a cone."],
    ["Which solid shape has no flat faces?", "a sphere", ["a cube", "a cone", "a cylinder"], "A ball is curved all over."],
    ["A sandwich is cut into 2 parts. One part is big and one is small. Are they halves?", "No, halves must be equal.", ["Yes, there are 2 parts.", "Yes, it is a sandwich.", "No, halves are round."], "Halves are 2 parts that are the same size."],
    ["How many fourths make one whole pizza?", "4", ["1", "2", "3"], "Fourths means 4 equal parts."],
    ["How many halves make one whole apple?", "2", ["1", "3", "4"], "Halves means 2 equal parts."],
    ["You eat one half of a pie. How much is left?", "one half", ["one fourth", "none", "the whole pie"], "Two halves make the whole. One is gone, so one is left."],
    ["Two kids share a pizza equally. Four kids share the same size pizza equally. Who gets bigger pieces?", "the 2 kids", ["the 4 kids", "they are the same", "no way to know"], "When there are fewer equal parts, each part is bigger."],
  ]);

  // ---- Grade 2 ----
  fill("2.addsub", 1, "MA.2.NSO.2", pairs(range(21, 76), range(11, 24)).filter(([a, b]) => a % 10 + b % 10 < 10 && a + b < 100), cars);
  fill("2.addsub", 2, "MA.2.NSO.2", pairs(range(17, 68), range(13, 48)).filter(([a, b]) => a % 10 + b % 10 > 10 && a + b < 100), missing);
  fill("2.addsub", 3, "MA.2.NSO.2", pairs(range(210, 870, 7), range(46, 98)).filter(([a, b]) => a % 10 < b % 10 && a % 10), (a, b) => { const r = treats(a, b); r[2] = [a - b + 10, a - b + 100, a + b, a - b - 1]; return r; });
  fill("2.place", 1, "MA.2.NSO.1", range(213, 978, 13).filter((n) => n % 10 && Math.floor(n / 10) % 10), (n) => { const h = Math.floor(n / 100); return [`In ${n}, what is the value of the hundreds digit?`, h * 100, [h, h * 10, h * 1000], `The ${h} is in the hundreds place: ${h} × 100 = ${h * 100}.`]; });
  fill("2.place", 3, "MA.2.NSO.1", range(113, 880, 17), (n) => [`A counter shows ${n}. Add 100 to it. What number will it show?`, n + 100, [n + 10, n + 1, n + 110, n - 100], `${n} + 100 = ${n + 100}. Only the hundreds digit changes.`]);

  // ---- Grade 3 ----
  const times = pairs(range(2, 10), range(2, 10));
  fill("3.muldiv", 1, "MA.3.NSO.2", times.filter(([, b]) => [2, 5, 10, 3, 4].includes(b)), (a, b) => [`There are ${a} groups of ${b} shells. How many shells altogether?`, a * b, near(a * b, a + b, a * b + b, a * b - b), `${a} equal groups of ${b} make ${a * b}.`]);
  fill("3.muldiv", 3, "MA.3.NSO.2", pairs(range(3, 12), range(4, 9)), (a, b) => [`Share ${a * b} cupcakes equally among ${b} shelves. How many cupcakes go on each shelf?`, a, near(a, a + 1, a - 1, a * b - b), `${a * b} ÷ ${b} = ${a}.`]);
  fill("3.area", 1, "MA.3.GR.2", pairs(range(3, 9), range(2, 9)), (r, c) => [`A rectangle has ${r} rows of ${c} unit squares. How many unit squares cover it?`, r * c, near(r * c, r + c, r * c + c, r * c - 1), `${r} rows × ${c} squares per row = ${r * c} square units.`]);
  fill("3.area", 3, "MA.3.GR.2", pairs(range(3, 12), range(3, 9)).filter(([a, b]) => a > b), (a, b) => [`A rectangular garden is ${a} meters long and ${b} meters wide. What is its area in square meters?`, a * b, near(a * b, 2 * (a + b), a + b, a * b + a), `${a} × ${b} = ${a * b} square meters.`]);
  fill("3.perim", 1, "MA.3.GR.2", pairs(range(3, 12), range(2, 9)).filter(([a, b]) => a > b), (a, b) => [`A rectangle has sides ${a} cm, ${b} cm, ${a} cm, and ${b} cm. What is the total distance around it?`, 2 * (a + b), near(2 * (a + b), a + b, a * b, 2 * a + b), `Add all four sides: ${a} + ${b} + ${a} + ${b} = ${2 * (a + b)} cm.`]);
  fill("3.perim", 3, "MA.3.GR.2", pairs(range(5, 15), range(4, 12)).filter(([a, b]) => a > b), (a, b) => [`A rectangular garden is ${a} meters long and ${b} meters wide. A 2-meter gate needs no fence. How many meters of fence cover the rest?`, 2 * (a + b) - 2, near(2 * (a + b) - 2, 2 * (a + b), a + b - 2, a * b), `The perimeter is ${2 * (a + b)} meters. Subtract the 2-meter gate: ${2 * (a + b) - 2} meters of fence.`]);
  const rounded = (n, to) => { const v = Math.round(n / to) * to, other = v > n ? v - to : v + to; return [v, [other, n, v + 2 * to, v > n ? v + to : Math.max(0, v - to)], `${n} is between ${Math.min(v, other)} and ${Math.max(v, other)}. It is closer to ${v}.`]; };
  fill("3.round", 1, "MA.3.NSO.1", range(11, 98).filter((n) => [1, 2, 3, 8, 9].includes(n % 10)), (n) => [`Round ${n} to the nearest 10.`, ...rounded(n, 10)]);
  fill("3.round", 3, "MA.3.NSO.1", range(113, 987, 7).filter((n) => n % 100 && n % 100 !== 50 && Math.abs(n % 100 - 50) < 30), (n) => [`A library has ${n} books. Round this number to the nearest 100.`, ...rounded(n, 100)]);

  // ---- Grade 4 ----
  const big = (n) => String(n);
  fill("4.mul", 1, "MA.4.NSO.2", pairs(range(3, 12), range(3, 12)), (a, b) => [`${a} × ${b} = ?`, a * b, near(a * b, a * b + a, a * b - b, a + b), `${a} × ${b} = ${a * b}.`]);
  fill("4.mul", 3, "MA.4.NSO.2", pairs(range(3, 9), range(112, 468, 11)), (t, p) => [`${t} trains each carry ${p} passengers. How many passengers altogether?`, t * p, [t * p + 10, t * p - t, t * p + 100, t + p], `${p} × ${t} = ${t * p}.`]);
  fill("4.div", 1, "MA.4.NSO.2", pairs(range(3, 12), range(3, 9)), (a, b) => [`Share ${a * b} blocks into ${b} equal groups. How many blocks go in each group?`, a, near(a, a + 1, a - 1, a * b - b), `${a * b} ÷ ${b} = ${a} blocks in each group.`]);
  fill("4.place", 1, "MA.4.NSO.1", range(1357, 9860, 211).filter((n) => { const [a, ...r] = big(n); return a !== "1" && !r.includes(a) && !r.includes("0"); }), (n) => { const t = Math.floor(n / 1000); return [`In ${n}, what is the value of the thousands digit?`, t * 1000, [t, t * 100, t * 10000], `The ${t} is in the thousands place: ${t} × 1000 = ${t * 1000}.`]; });
  fill("4.place", 3, "MA.4.NSO.1", range(1318, 8990, 173), (n) => [`A counter shows ${n}. Add 1000 to it. What number will it show?`, n + 1000, [n + 100, n + 10, n + 1100, n + 10000], `${n} + 1000 = ${n + 1000}.`]);
  const factors = (n) => range(2, n - 1).filter((x) => n % x === 0);
  const factorItems = (values) => values.flatMap((n) => factors(n).filter((f) => f > 2 && f < 13).map((f) => [n, f]));
  const notFactors = (n, f) => { const near = range(2, 12).filter((x) => n % x); return [...near.filter((x) => x > f), ...near.filter((x) => x < f).reverse()]; };
  fill("4.factor", 1, "MA.4.AR.3", factorItems([12, 15, 16, 18, 20, 21, 24, 25, 27, 28, 30, 32]), (n, f) => [`A factor divides a number with none left over. Which number is a factor of ${n}?`, f, notFactors(n, f), `${f} × ${n / f} = ${n}, so ${f} divides ${n} with none left over.`]);
  fill("4.factor", 3, "MA.4.AR.3", factorItems([35, 36, 40, 42, 44, 45, 48, 49, 54, 56, 63, 64, 66, 70, 72, 81]), (n, f) => [`A shelf has ${n} treats. Which number of equal groups can hold them with none left over?`, f, notFactors(n, f), `${f} × ${n / f} = ${n}, so ${f} divides ${n} with none left over.`]);
  const lowest = triples(range(1, 7), range(2, 9), [2, 3, 4, 5]).filter(([a, b]) => a < b && gcd(a, b) === 1);
  const equal = (a, b, m) => [`${a * m}/${b * m}`, [`${a}/${b * m}`, `${a * m}/${b}`, `${a * m + 1}/${b * m}`], `Multiply top and bottom by ${m}: ${a}/${b} = ${a * m}/${b * m}.`];
  fill("4.frac", 1, "MA.4.FR.1", lowest.filter(([a, , m]) => a > 1 && a < 4 && m < 4), (a, b, m) => [`${["", "", "Two", "Three"][a]} of ${b} equal parts of a whole are shaded. Which fraction represents this amount?`, ...equal(a, b, m)]);
  fill("4.frac", 2, "MA.4.FR.1", lowest, (a, b, m) => [`Complete the equivalent fraction: ${a}/${b} = ?/${b * m}.`, a * m, near(a * m, a, a + m, a * m + 1), `Multiply the denominator by ${m}, so multiply the numerator by ${m} too: ${a * m}.`]);
  fill("4.frac", 3, "MA.4.FR.1", lowest.filter(([a, , m]) => a > 1 || m > 2), (a, b, m) => [`A garden uses ${a}/${b} of a plot. Which fraction describes the same amount?`, ...equal(a, b, m)]);
  const hundredths = (n) => (n / 100).toFixed(2);
  fill("4.dec", 1, "MA.4.FR.1", range(1, 99).filter((n) => n % 10 || n < 10), (n) => [`Write ${hundredths(n)} as a fraction with denominator 100.`, `${n}/100`, [`${n}/10`, `${n + 1}/100`, `100/${n}`], `${n} out of 100 equal parts is ${n}/100.`]);
  fill("4.dec", 3, "MA.4.FR.1", range(3, 97).filter((n) => n % 10), (n) => [`A design has 100 equal tiles. ${n} tiles are blue. What fraction of the tiles are blue?`, `${n}/100`, [`${n}/10`, `${100 - n}/100`, `100/${n}`, `${n + 1}/100`].filter((x) => x !== "50/100" || n !== 50), `${n} out of 100 equal parts is ${n}/100.`]);
  fill("4.angle", 3, "MA.4.GR.1", range(25, 165, 5).filter((a) => a !== 90), (a) => { const n = a < 90 ? "right" : "straight", w = a < 90 ? 90 : 180; return [`An angle of ${a} degrees and another angle make a ${n} angle. How big is the other angle?`, `${w - a} degrees`, unit([w - a + 10, w + a, a, w - a + 5, w - a + 1], "degrees"), `A ${n} angle is ${w} degrees. ${w} - ${a} = ${w - a}.`]; });
  by("4.angle", 3, "MA.4.GR.1", [
    ["What is the angle between the hands of a clock at 3:00?", "90 degrees", ["30 degrees", "180 degrees", "60 degrees"], "At 3:00 the hands make a square corner, which is a right angle."],
    ["What is the angle between the hands of a clock at 6:00?", "180 degrees", ["90 degrees", "60 degrees", "360 degrees"], "At 6:00 the hands make a straight line."],
  ]);

  // ---- Grade 5 ----
  const place = (list, digitsAfter) => (a, b) => { const v = Math.round((a + b) * 1000) / 1000; return [`${a.toFixed(digitsAfter)} + ${b.toFixed(digitsAfter)} = ?`, dec(v), [dec(v + 0.1), dec(v - 0.1), dec(v + 1), dec(v + 0.2)], `Line up the decimal points. ${dec(a)} + ${dec(b)} = ${dec(v)}.`]; };
  fill("5.dec", 1, "MA.5.NSO.2", pairs(range(13, 78), range(14, 59)).filter(([a, b]) => a % 10 && b % 10 && (a + b) % 10).map(([a, b]) => [a / 10, b / 10]), place(null, 1));
  fill("5.dec", 3, "MA.5.NSO.2", pairs(range(1125, 6400, 133), range(1056, 3900, 217)).filter(([a, b]) => a % 10 && b % 10).map(([a, b]) => [a / 1000, b / 1000]), (a, b) => { const v = dec(a + b); return [`A train travels ${a.toFixed(3)} kilometers, then ${b.toFixed(3)} kilometers. How many kilometers altogether?`, v, [dec(+v + 0.1), dec(+v - 0.1), dec(+v + 1), dec(+v - 0.01)], `Line up the decimal points. ${dec(a)} + ${dec(b)} = ${v}.`]; });
  fill("5.frac", 1, "MA.5.FR.2", triples(range(1, 7), range(1, 7), range(5, 12)).filter(([a, b, d]) => a + b < d && a !== b), (a, b, d) => [`${a}/${d} + ${b}/${d} = ?`, `${a + b}/${d}`, [`${a + b}/${2 * d}`, `${a + b + 1}/${d}`, `${Math.abs(a - b)}/${d}`], `The denominators match, so add the tops: ${a} + ${b} = ${a + b}.`]);
  // One bottom number is a multiple of the other, or they share no factor. Answers stay in the common size.
  const unlike = triples(range(1, 4), range(2, 6), range(1, 4)).flatMap(([a, b, c]) => range(3, 8).map((d) => [a, b, c, d])).filter(([a, b, c, d]) => b < d && a < b && c < d && gcd(a, b) === 1 && gcd(c, d) === 1 && (d % b === 0 || gcd(b, d) === 1) && a / b + c / d < 1);
  fill("5.frac", 3, "MA.5.FR.2", unlike.flatMap((x) => [[...x]]), (a, b, c, d) => {
    const m = d % b === 0 ? d : b * d, x = a * m / b, y = c * m / d, v = x + y;
    const others = [[a + c, b + d], [v + 1, m], [v, m * 2], [Math.max(1, v - 1), m]].filter(([p, q]) => Math.abs(p / q - v / m) > 1e-9);
    return [`${a}/${b} + ${c}/${d} = ?`, `${v}/${m}`, others.map(([p, q]) => `${p}/${q}`), `Use parts of the same size: ${a}/${b} = ${x}/${m} and ${c}/${d} = ${y}/${m}. Then add to get ${v}/${m}.`];
  });
  fill("5.order", 1, "MA.5.AR.2", triples(range(2, 12), range(2, 9), range(2, 9)), (a, b, c) => [`Multiply first. What is ${a} + ${b} × ${c}?`, a + b * c, near(a + b * c, (a + b) * c, a + b + c), `Multiply first: ${b} × ${c} = ${b * c}. Then ${a} + ${b * c} = ${a + b * c}.`]);
  fill("5.order", 3, "MA.5.AR.2", triples(range(2, 12), range(2, 9), range(3, 9)), (a, b, c) => [`What is (${a} + ${b}) × ${c}?`, (a + b) * c, near((a + b) * c, a + b * c, a + b + c), `Do parentheses first: ${a} + ${b} = ${a + b}. Then ${a + b} × ${c} = ${(a + b) * c}.`]);
  const boxes = triples(range(2, 9), range(2, 6), range(2, 7)).filter(([a, b, c]) => new Set([a, b, c]).size === 3);
  fill("5.volume", 1, "MA.5.GR.3", boxes, (r, k, l) => [`A box has ${l} layers. Each layer has ${r} rows of ${k} unit cubes. How many unit cubes fill the box?`, l * r * k, near(l * r * k, l + r + k, r * k, l * r * k + r), `${l} layers × ${r} rows × ${k} cubes = ${l * r * k} cubic units.`]);
  fill("5.volume", 3, "MA.5.GR.3", boxes.filter(([, , c]) => c > 2), (a, b, h) => [`A box has volume ${a * b * h} cubic centimeters, length ${a} cm, and width ${b} cm. What is its height in centimeters?`, h, near(h, h + 1, h - 1, a * b), `${a} × ${b} × ${h} = ${a * b * h}, so the height is ${h} centimeters.`]);
  const measures = [["meters", 100, "centimeters", [1.5, 2.5, 3.5, 4.2, 1.8, 6.5]], ["hours", 60, "minutes", [2.5, 3.5, 4.5, 5.5]], ["kilograms", 1000, "grams", [1.5, 2.4, 4.8, 5.5]], ["feet", 12, "inches", [2.5, 3.5, 5.5, 6.5, 7.5]], ["pounds", 16, "ounces", [1.5, 2.5, 3.5, 4.5]], ["liters", 1000, "milliliters", [1.2, 2.5, 3.6, 4.5]]];
  const sizes = measures.flatMap(([u, k, v, list]) => list.map((n) => [n, u, k, v]));
  fill("5.convert", 1, "MA.5.M.1", sizes, (n, u, k, v) => [`How many ${v} are in ${n} ${u}?`, dec(n * k), [dec(n * k * 10), dec(n * k + k), dec(n + k), dec(Math.floor(n) * k)], `Each one is ${k} ${v}. ${n} times ${k} is ${dec(n * k)}.`], 18);
  fill("5.convert", 2, "MA.5.M.1", sizes, (n, u, k, v) => [`How many ${u} are in ${dec(n * k)} ${v}?`, dec(n), [dec(n * 10), dec(n + 1), dec(n * k * k), dec(n / 10)], `Divide by ${k}, because ${k} ${v} are the same as 1 of the ${u}. ${dec(n * k)} ÷ ${k} = ${dec(n)}.`], 18);
  fill("5.convert", 3, "MA.5.M.1", [...triples([["liters", 1000, "milliliters"]], range(2, 5), range(3, 9)).flatMap(([m, l, n]) => [150, 200, 250, 300].map((p) => [l, ...m, n, p])), ...triples([["meters", 100, "centimeters"]], range(2, 6), range(3, 9)).flatMap(([m, l, n]) => [15, 20, 25, 40].map((p) => [l, ...m, n, p])), ...triples([["feet", 12, "inches"]], range(3, 8), range(3, 9)).flatMap(([m, l, n]) => [4, 5, 7, 8].map((p) => [l, ...m, n, p]))].filter(([l, , k, , n, p]) => l * k - n * p > 5), (l, u, k, v, n, p) => [`You have ${l} ${u}. You use ${n} parts of ${p} ${v} each. How many ${v} are left?`, l * k - n * p, [n * p, l * k - p, l * k, l * k - n * p + p], `${l} ${u} is ${l * k} ${v}. ${n} × ${p} = ${n * p}. Then ${l * k} - ${n * p} = ${l * k - n * p}.`], 18);
  return rows;
}
