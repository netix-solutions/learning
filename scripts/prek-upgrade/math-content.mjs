// Pre-K math (ages 3 to 5). Every question is heard, not read, and answered by
// touching one of three pictures. Rows: see row() in ./row.mjs. The answer comes first.
import { row, NUMBER, many, a } from "./row.mjs";

const out = [];
const add = (skill, level, ...rest) => out.push(row("math", skill, level, ...rest));
const near = (n, i, max = 10) => {
  const options = [[n - 1, n + 1], [n + 1, n + 2], [n - 2, n - 1], [n - 1, n + 2]];
  for (let k = 0; k < options.length; k++) {
    const pick = options[(i + k) % options.length];
    if (pick.every((x) => x >= 1 && x <= max)) return pick;
  }
  throw new Error(`No wrong answers near ${n}`);
};
const countUp = (n) => Array.from({ length: n }, (_, i) => i + 1).join(", ");

// ----- Counting: 1 to 5, then 6 and 7, then 8 to 10 -----
const COUNTABLE = ["🐥", "🦆", "🐸", "🍓", "🚗", "🐢", "🧁", "🌻", "🐞", "🍌", "🎈", "🦋", "🐟", "🍪", "🥕", "🧸", "🚂", "🍎", "🐰", "⚽", "🐚", "🧦", "🐧", "🍐"];
[1, 2, 3, 4, 5, 2, 3, 4, 5, 3, 1, 4, 2, 5, 3, 4, 5, 2, 3, 4, 6, 7, 6, 7, 6, 7, 6, 7, 6, 7, 8, 9, 10, 8, 9, 10, 8, 9, 10, 8].forEach((n, i) => {
  const e = COUNTABLE[(i * 5 + (i >> 3)) % COUNTABLE.length];
  const ask = [`How many ${many(e)}?`, `Touch and count the ${many(e)}. How many?`][i % 2];
  add("PK.count", n <= 5 ? 1 : n <= 7 ? 2 : 3, `${ask} ${e.repeat(n)}`, [n, ...near(n, i)], n === 1 ? `There is just one ${many(e, 1)}.` : `${countUp(n)}. There are ${n} ${many(e)}.`);
});
[1, 2, 3, 4, 5, 6].forEach((n, i) => add("PK.count", n <= 3 ? 1 : 2, "How many dots do you see?", [n, ...near(n, i, 6)], n === 1 ? "There is just one dot." : `${countUp(n)}. There are ${n} dots.`, { show: [`dots:${n}`] }));

// ----- Numbers -----
const LOOKALIKE = { 0: [8, 6], 1: [7, 4], 2: [5, 3], 3: [8, 2], 4: [9, 1], 5: [2, 6], 6: [9, 8], 7: [1, 4], 8: [3, 0], 9: [6, 4], 10: [1, 0] };
for (let n = 0; n <= 10; n++) {
  add("PK.numbers", 1, `Which number is just like this one?`, [n, (n + 3) % 10, (n + 5) % 10], `They match. Both are the number ${n}.`, { show: [`sign:${n}`] });
  add("PK.numbers", n <= 5 ? 1 : 2, `Tap the number ${n}.`, [n, (n + 4) % 10, (n + 7) % 10], `That is the number ${n}.`);
  add("PK.numbers", n <= 5 ? 2 : 3, `Can you find the number ${n}?`, [n, ...LOOKALIKE[n]], `That is the number ${n}.`);
}
for (let n = 1; n <= 9; n++) add("PK.numbers", 3, `Let's count. ${countUp(n)}. What number comes next?`, [n + 1, n === 9 ? 6 : n + 2 > 9 ? 4 : n + 2, n === 1 ? 5 : n - 1], `${countUp(n + 1)}. Next comes ${n + 1}.`);

// ----- Shapes, in many colors and turned every way -----
const PAINTS = ["red", "blue", "yellow", "green", "purple", "orange", "pink"];
const FACTS = {
  circle: "A circle is round all the way around.", square: "A square has 4 sides, all the same.", triangle: "A triangle has 3 sides and 3 points.", rectangle: "A rectangle has 2 long sides and 2 short sides.",
  oval: "An oval is a stretched-out circle, like an egg.", diamond: "A diamond stands on its point.", star: "A star has 5 points.", heart: "A heart is round on top with a point below.",
};
const shape = (name, paint, turn = 0) => `shape:${name}:${PAINTS[paint % PAINTS.length]}${turn ? `:${turn}` : ""}`;
const SHAPE_SETS = {
  circle: [["square", "triangle"], ["star", "rectangle"], ["oval", "diamond"], ["heart", "square"]],
  square: [["circle", "triangle"], ["star", "heart"], ["rectangle", "oval"], ["triangle", "rectangle"]],
  triangle: [["circle", "square"], ["heart", "rectangle"], ["diamond", "star"], ["square", "oval"]],
  star: [["circle", "square"], ["triangle", "heart"], ["diamond", "oval"]],
  heart: [["square", "star"], ["circle", "triangle"], ["oval", "diamond"]],
  rectangle: [["circle", "triangle"], ["oval", "star"], ["triangle", "diamond"], ["heart", "oval"]],
  oval: [["square", "triangle"], ["star", "rectangle"], ["circle", "diamond"]],
  diamond: [["circle", "triangle"], ["heart", "oval"], ["square", "star"]],
};
let paint = 0;
for (const [name, sets] of Object.entries(SHAPE_SETS)) sets.forEach((wrong, i) => {
  const names = [name, ...wrong];
  // The first sets are all one color, so only the shape can answer the question.
  paint += 1;
  const pictures = names.map((s, k) => shape(s, i === 0 ? paint : paint + k * 2, i === 3 && s === "triangle" ? 180 : i === 3 && s === "rectangle" ? 90 : 0));
  const level = i >= 2 ? 3 : ["rectangle", "oval", "diamond"].includes(name) || i === 1 ? 2 : 1;
  add("PK.shapes", level, `${["Tap", "Find", "Can you find", "Where is"][i]} the ${name}${i >= 2 ? "?" : "."}`, names, FACTS[name], { pictures });
});
["circle", "square", "triangle", "star", "heart", "rectangle"].forEach((name, i) => {
  const names = [name, ...[["triangle", "star"], ["circle", "heart"], ["star", "circle"], ["square", "oval"], ["diamond", "triangle"], ["heart", "oval"]][i]];
  add("PK.shapes", 2, "Find the shape that is the same as this one.", names, `Both are ${a(name)}. The color can be different.`, { show: [shape(name, i)], pictures: names.map((s, k) => shape(s, i + k + 1)) });
});
[["circle", "🍪", ["📕", "🥕"], "A cookie is round like a circle."], ["triangle", "🍕", ["🍩", "📺"], "A slice of pizza has 3 points, like a triangle."], ["rectangle", "🚪", ["⚽", "🍕"], "A door is a tall rectangle."], ["oval", "🥚", ["🚪", "⭐"], "An egg is shaped like an oval."], ["circle", "🍩", ["🚪", "🍕"], "A donut is round like a circle."], ["star", "⭐", ["🌙", "☁️"], "This one has 5 points."]]
  .forEach(([name, e, wrong, why]) => add("PK.shapes", 2, `Which one is shaped like ${a(name)}?`, [e, ...wrong], why));
add("PK.shapes", 3, "Which shape has 3 sides?", ["triangle", "square", "circle"], FACTS.triangle, { pictures: ["shape:triangle:green", "shape:square:green", "shape:circle:green"] });
add("PK.shapes", 3, "Which shape has no corners?", ["circle", "square", "triangle"], "A circle is smooth all around. It has no corners.", { pictures: ["shape:circle:orange", "shape:square:orange", "shape:triangle:orange"] });
add("PK.shapes", 3, "This triangle is upside down. Can you find it?", ["upside-down triangle", "heart", "square"], "It still has 3 sides, so it is still a triangle.", { pictures: ["shape:triangle:purple:180", "shape:heart:purple", "shape:square:purple"] });

// ----- Size: the same thing, bigger and smaller -----
["🐘", "⚽", "🌳", "🐻", "🍎", "🏠", "🐟", "🎁", "⭐", "🧸"].forEach((e, i) => {
  const word = many(e, 1);
  const sizes = [1.1, 0.68, 0.38];
  const names = [`big ${word}`, `middle-sized ${word}`, `little ${word}`];
  const pictures = sizes.map((s) => `size:${e}:${s}`);
  add("PK.size", 1, `Tap the biggest ${word}.`, names, `That ${word} is the biggest.`, { pictures });
  add("PK.size", 1, `Tap the smallest ${word}.`, [names[2], names[0], names[1]], `That ${word} is the smallest.`, { pictures: [pictures[2], pictures[0], pictures[1]] });
  if (i < 4) add("PK.size", 2, `Which ${word} is not the biggest and not the smallest?`, [names[1], names[0], names[2]], "That one is in the middle.", { pictures: [pictures[1], pictures[0], pictures[2]] });
});
["red", "green", "purple"].forEach((color) => {
  const bar = (n) => `bar:${color}:${n}`;
  add("PK.size", 2, `Which ${color} crayon is the longest?`, ["long crayon", "middle-sized crayon", "short crayon"], "It reaches the farthest, so it is the longest.", { pictures: [bar(5), bar(3), bar(1)] });
  add("PK.size", 2, `Which ${color} crayon is the shortest?`, ["short crayon", "long crayon", "middle-sized crayon"], "It is the shortest crayon.", { pictures: [bar(1), bar(5), bar(3)] });
});
["blue", "orange", "yellow"].forEach((color, i) => {
  const tower = (n) => `tower:${color}:${n}`;
  add("PK.size", 2, `Which ${color} tower is the tallest?`, ["tall tower", "middle-sized tower", "short tower"], "It goes up the highest, so it is the tallest.", { pictures: [tower(5), tower(3), tower(1 + (i % 2))] });
  add("PK.size", 2, `Which ${color} tower is the shortest?`, ["short tower", "tall tower", "middle-sized tower"], "It has the fewest blocks, so it is the shortest.", { pictures: [tower(1), tower(5), tower(3)] });
});
add("PK.size", 1, "Which cup is full?", ["full cup", "empty cup", "cup with a little water"], "The water goes all the way up. It is full.", { pictures: ["cup:1", "cup:0", "cup:0.25"] });
add("PK.size", 1, "Which cup is empty?", ["empty cup", "full cup", "half-full cup"], "There is nothing in it. It is empty.", { pictures: ["cup:0", "cup:1", "cup:0.5"] });
add("PK.size", 2, "Which cup has the most water?", ["very full cup", "half-full cup", "cup with a little water"], "The water is highest in that cup.", { pictures: ["cup:0.9", "cup:0.5", "cup:0.2"] });
[["Which one is heavy?", "🚗", ["🪶", "🎈"], "A car is very heavy. You can't pick it up."], ["Which one is light?", "🪶", ["🚌", "🐘"], "A feather is very light."], ["Which one is bigger than you?", "🏠", ["🐞", "🥄"], "A house is much bigger than you."], ["Which one fits in your hand?", "🍓", ["🚂", "🐘"], "A strawberry is small enough to hold."], ["Which animal is very tiny?", "🐜", ["🐴", "🐻"], "An ant is very tiny."], ["Which animal is very tall?", "🦒", ["🐰", "🐸"], "A giraffe has a very long neck."], ["Which one is heavier than a chair?", "🚚", ["🧦", "🍎"], "A truck is much heavier than a chair."], ["Which one is lighter than a book?", "🍃", ["🛋️", "🚪"], "Leaves are lighter than a book."]]
  .forEach(([ask, e, wrong, why], i) => add("PK.size", i < 6 ? 1 : 3, ask, [e, ...wrong], why));

// ----- Patterns: AB, then AAB and ABB, then ABC -----
const PATTERNS = [
  [1, "🔵🟡🔵🟡", "🔵", "🟡", "🔴"], [1, "🐥🐸🐥🐸", "🐥", "🐸", "🐷"], [1, "🍓🍌🍓🍌", "🍓", "🍌", "🍇"], [1, "🚗🚂🚗🚂", "🚗", "🚂", "✈️"], [1, "☀️🌙☀️🌙", "☀️", "🌙", "⭐"], [1, "🟣🟠🟣🟠", "🟣", "🟠", "🟢"], [1, "🧦👟🧦👟", "🧦", "👟", "🎩"], [1, "🐱🐟🐱🐟", "🐱", "🐟", "🐰"],
  [2, "🔴🔴🔵🔴🔴", "🔵", "🔴", "🟡"], [2, "🐶🐶🐱🐶🐶", "🐱", "🐶", "🐭"], [2, "🍎🍎🍐🍎🍎", "🍐", "🍎", "🍇"], [2, "⭐🌙🌙⭐🌙", "🌙", "⭐", "☀️"], [2, "🐸🦆🦆🐸🦆", "🦆", "🐸", "🐝"], [2, "🟢🟡🟡🟢🟡", "🟡", "🟢", "🔴"], [2, "🌸🌸🌳🌸🌸", "🌳", "🌸", "🍄"], [2, "🚌🚌🚲🚌🚌", "🚲", "🚌", "🚀"],
  [3, "🔴🟡🔵🔴🟡", "🔵", "🔴", "🟡"], [3, "🐶🐱🐰🐶🐱", "🐰", "🐶", "🐱"], [3, "🍎🍌🍇🍎🍌", "🍇", "🍎", "🍌"], [3, "☀️☁️🌈☀️☁️", "🌈", "☀️", "☁️"], [3, "🚗🚌🚂🚗🚌", "🚂", "🚗", "🚌"], [3, "🟢🟣🟠🟢🟣", "🟠", "🟢", "🟣"],
];
for (const [level, line, ...choices] of PATTERNS) add("PK.patterns", level, `What comes next? ${line}❓`, choices, "Say it from the start and listen. That one comes next.");

// ----- More, fewer, the same, one more, one less -----
["🐥", "🍪", "🚗", "🌸", "🐟", "🍓"].forEach((e, i) => {
  const set = [[5, 1, 2], [4, 1, 2], [5, 2, 1], [4, 2, 1], [5, 3, 2], [4, 3, 1]][i];
  add("PK.more", i < 4 ? 1 : 2, `Tap the group with the most ${many(e)}.`, set.map((n) => e.repeat(n)), `That group has ${set[0]}. That is the most.`);
});
["🍎", "🦆", "🎈", "🐞", "🧁", "⚽"].forEach((e, i) => {
  const set = [[1, 5, 3], [1, 4, 3], [2, 5, 4], [1, 3, 5], [2, 4, 3], [3, 5, 4]][i];
  add("PK.more", i < 4 ? 2 : 3, `Tap the group with the fewest ${many(e)}.`, set.map((n) => e.repeat(n)), `That group has just ${set[0]}. That is the fewest.`);
});
[["🐸", 1], ["🍌", 2], ["🐢", 3], ["🦋", 4], ["🍐", 2], ["🐧", 5], ["🥕", 4], ["🐰", 3]].forEach(([e, n], i) => add("PK.more", n <= 3 ? 1 : 2, `Tap the group that has ${n} ${many(e, n)}.`, [n, ...near(n, i, 5)].map((x) => e.repeat(x)), n === 1 ? `Just one ${many(e, 1)}.` : `${countUp(n)}. That group has ${n}.`));
[["🐶", "🦴", 2], ["🐰", "🥕", 3], ["🐵", "🍌", 2], ["🐱", "🐟", 3], ["🐝", "🌻", 4], ["🐻", "🍯", 1]].forEach(([who, what, n], i) => add("PK.more", 2, `Give every ${many(who, 1)} one ${many(what, 1).replace(/^pot/, "pot")}. Tap the group that is just enough. ${who.repeat(n)}`, [n, ...near(n, i, 5)].map((x) => what.repeat(x)), `${NUMBER(n, true)} ${many(who, n)}, ${NUMBER(n)} ${many(what, n)}. Just enough!`));
[["🐥", 1, "is in the grass", "are in the grass", "comes"], ["🐸", 2, "", "are on a log", "hops on"], ["🐟", 3, "", "are swimming", "swims up"], ["🚗", 2, "", "are on the road", "drives up"], ["🐦", 4, "", "are in a tree", "flies in"], ["🐰", 3, "", "are playing", "hops over"]].forEach(([e, n, one, more, verb], i) => add("PK.more", 3, `${NUMBER(n, true)} ${many(e, n)} ${n === 1 ? one : more}. One more ${verb}. How many now? ${e.repeat(n + 1)}`, [n + 1, ...near(n + 1, i, 6)], `${NUMBER(n, true)} and one more makes ${NUMBER(n + 1)}.`));
[["🎈", 3, "One pops."], ["🍪", 4, "You eat one."], ["🦆", 2, "One flies away."], ["🍓", 5, "You eat one."], ["🐸", 3, "One hops away."], ["🚗", 4, "One drives away."]].forEach(([e, n, gone], i) => add("PK.more", 3, `There are ${NUMBER(n)} ${many(e)}. ${gone} How many are left?`, [n - 1, ...near(n - 1, i, 5)], `${NUMBER(n, true)} take away one leaves ${NUMBER(n - 1)}.`, { show: [...Array(n - 1).fill(`one:${e}`), `gone:${e}`] }));

// ----- Finding the same, and shadows -----
[["🐶", "🐱", "🐰"], ["🍎", "🍌", "🍇"], ["🚗", "🚲", "✈️"], ["🌻", "🌳", "🍄"], ["🐘", "🦒", "🦁"], ["👟", "🎩", "👕"], ["🐸", "🐢", "🐍"], ["🏠", "⛺", "🏰"], ["🥕", "🌽", "🥦"], ["🐝", "🦋", "🐞"]]
  .forEach(([e, ...wrong]) => add("PK.match", 1, `Find the one that is the same as this. ${e}`, [e, ...wrong], "Those two are the same. They match!"));
[["🐘", "🐭", "🐢"], ["🦒", "🐷", "🐸"], ["✈️", "🚗", "⛵"], ["🐰", "🐟", "🐍"], ["☂️", "⚽", "🔑"], ["🦋", "🐌", "🐜"], ["🚲", "🏠", "🚀"], ["✂️", "🥄", "🔔"], ["🍌", "🍎", "🍇"], ["🦆", "🐙", "🐴"], ["🌵", "🍄", "🌙"], ["🎸", "🥁", "🎺"]]
  .forEach(([e, ...wrong]) => add("PK.match", 2, "Look at the shadow. What made it?", [e, ...wrong], `It is the shadow of ${a(many(e, 1))}.`, { show: [`shadow:${e}`] }));

// ----- Sorting -----
[["🐟", ["🍎", "🍌"], "a fruit", "A fish is an animal. The others are fruit."], ["🍕", ["🐶", "🐱"], "an animal", "Pizza is food. The others are animals."], ["🐰", ["🚗", "🚌"], "something you ride in", "You ride in a car or a bus. A bunny is an animal."], ["🥄", ["👕", "👖"], "something you wear", "You eat with a spoon. The others are clothes."], ["🌳", ["⚽", "🧸"], "a toy", "A tree is a plant. The others are toys."], ["🪑", ["🍪", "🥕"], "something to eat", "You sit on a chair. You eat the others."], ["🚂", ["🌻", "🌹"], "a flower", "A train is not a flower."], ["🐻", ["🔵", "🔴"], "a circle", "A bear is an animal. The others are circles."]]
  .forEach(([e, others, group, why], i) => add("PK.sort", i < 6 ? 1 : 2, `Which one is not ${group}?`, [e, ...others], why));
[["🐶", "🦴", ["🥄", "🌂"], "Dogs love bones."], ["🐵", "🍌", ["🔑", "🧤"], "Monkeys eat bananas."], ["🐰", "🥕", ["🚗", "🎸"], "Bunnies eat carrots."], ["🔒", "🔑", ["🍩", "🐸"], "A key opens a lock."], ["🌧️", "☂️", ["🕶️", "🍦"], "An umbrella keeps you dry in the rain."], ["👶", "🍼", ["🔨", "🚲"], "A baby drinks from a bottle."], ["🐝", "🌸", ["🧦", "🚌"], "Bees visit flowers."], ["🥣", "🥄", ["🧦", "🔔"], "You use a spoon with a bowl."], ["🐦", "🪺", ["🛏️", "👟"], "A bird lives in a nest."], ["🖌️", "🎨", ["🍞", "🧢"], "You dip a brush in paint."], ["🦷", "🪥", ["🧹", "✂️"], "A toothbrush cleans your teeth."], ["⛄", "❄️", ["🌞", "🔥"], "A snowman is made of snow."], ["👩‍🚒", "🚒", ["🚜", "🛴"], "A firefighter rides in a fire truck."], ["👑", "🏰", ["🛝", "🚽"], "A king wears a crown and lives in a castle."]]
  .forEach(([e, match, wrong, why], i) => add("PK.sort", i < 9 ? 1 : 2, `What goes with this? ${e}`, [match, ...wrong], why));
[["🍎", "🍓", "red"], ["🐸", "🥦", "green"], ["🍌", "🐥", "yellow"], ["🥕", "🍊", "orange"]].forEach(([e, match, color], i) => add("PK.sort", 2, `Find another ${color} one. ${e}`, [match, ...[["🍋", "🫐"], ["🍓", "🍊"], ["🍇", "🥦"], ["🍆", "🥒"]][i]], `Both of them are ${color}.`));

// ----- Where is it? -----
const PLACE = { on: "on", under: "under", in: "in", beside: "next to", above: "above" };
[["🐱", "table", "on", ["under"]], ["🐶", "table", "under", ["on"]], ["🐰", "box", "in", ["beside"]], ["🐻", "box", "on", ["beside"]], ["🐸", "table", "under", ["on", "above"]], ["🐥", "box", "beside", ["on", "in"]], ["🐵", "box", "in", ["on", "beside"]], ["🐷", "table", "on", ["under", "above"]], ["🐼", "box", "on", ["in", "beside"]], ["🐭", "table", "above", ["on", "under"]], ["🐯", "box", "in", ["on", "beside"]], ["🦊", "table", "under", ["on", "above"]], ["⚽", "box", "in", ["on", "beside"]], ["🎁", "table", "on", ["under", "above"]], ["🧸", "box", "beside", ["in", "on"]], ["🐱", "box", "in", ["on", "beside"]], ["🐶", "box", "beside", ["on", "in"]], ["🐻", "table", "above", ["under", "on"]]]
  .forEach(([e, thing, where, wrong], i) => {
    const say = (w) => `${many(e, 1)} ${PLACE[w]} the ${thing}`;
    const all = [where, ...wrong];
    add("PK.where", wrong.length === 1 ? 1 : ["beside", "above"].includes(where) ? 3 : 2, `Where is the ${many(e, 1)}? Tap the ${say(where)}.`, all.map(say), `The ${many(e, 1)} is ${PLACE[where]} the ${thing}.`, { pictures: all.map((w) => `${w}:${e}:${thing}`) });
  });

export const PREK_MATH = out;
