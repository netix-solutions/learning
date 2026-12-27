// Pre-K letters, sounds, words and stories. Nothing has to be read: words under a
// picture are spoken by the app, and are there so a child sees print next to its picture.
import { row, many } from "./row.mjs";

const out = [];
const add = (skill, level, ...rest) => out.push(row("reading", skill, level, ...rest));

// ----- Letters: matching, then capitals, then look-alikes, then small letters -----
const LETTERS = [
  ["A", "apple", "TO", "HV"], ["B", "bear", "SX", "DP"], ["C", "cat", "MT", "GO"], ["D", "dog", "WK", "BO"], ["E", "elephant", "OS", "FL"], ["F", "fish", "OC", "EP"], ["G", "goat", "TX", "CQ"],
  ["H", "hat", "OS", "NK"], ["I", "igloo", "OW", "LT"], ["J", "jacket", "XB", "UL"], ["K", "key", "OG", "XY"], ["L", "lion", "SO", "IT"], ["M", "moon", "OC", "NW"], ["N", "nose", "OS", "MZ"],
  ["O", "octopus", "TX", "QC"], ["P", "pig", "WX", "BR"], ["Q", "queen", "TX", "OG"], ["R", "rabbit", "OT", "PB"], ["S", "sun", "TH", "ZC"], ["T", "turtle", "OS", "IF"], ["U", "umbrella", "XE", "VJ"],
  ["V", "violin", "OB", "UW"], ["W", "wagon", "OS", "MV"], ["X", "", "OD", "KY"], ["Y", "yo-yo", "OB", "VX"], ["Z", "zebra", "OC", "NS"],
];
const EASY_FIRST = "ABCDMOSTPE";
LETTERS.forEach(([letter, word, far, close], i) => {
  const small = letter.toLowerCase();
  const why = word ? `That is the letter ${letter}. ${letter} is for ${word}.` : `That is the letter ${letter}.`;
  const early = EASY_FIRST.includes(letter);
  add("PK.letters", 1, "Find the letter that is just like this one.", [letter, ...far], `They match. Both are the letter ${letter}.`, { show: [`sign:${letter}`] });
  add("PK.letters", early ? 1 : 2, `${["Tap", "Where is"][i % 2]} the letter ${letter}${i % 2 ? "?" : "."}`, [letter, ...far], why);
  add("PK.letters", early ? 2 : 3, `Can you find the letter ${letter}?`, [letter, ...close], why);
  // Small b, d, p, q and g, l, i are easily mixed up, so they are never set against each other.
  const pool = "aemortsbk".split("").filter((x) => x !== small && !("bdpq".includes(small) && x === "b") && !("lith".includes(small) && "kt".includes(x)));
  add("PK.letters", 3, `This is big ${letter}. Can you find little ${letter}?`, [small, pool[i % pool.length], pool[(i + 3) % pool.length]], `Big ${letter} and little ${letter} go together.`, { show: [`sign:${letter}`] });
});

// ----- Colors -----
const COLORS = ["red", "blue", "yellow", "green", "orange", "purple", "pink", "brown", "black", "white"];
// Wrong colors stay far from the right one: never red with pink, or blue with purple.
const APART = { red: ["blue", "green"], blue: ["yellow", "red"], yellow: ["purple", "green"], green: ["orange", "blue"], orange: ["blue", "green"], purple: ["yellow", "green"], pink: ["green", "black"], brown: ["blue", "yellow"], black: ["yellow", "pink"], white: ["red", "black"] };
COLORS.forEach((color, i) => {
  const set = [color, ...APART[color]];
  add("PK.colors", i < 4 ? 1 : 2, `Tap the ${color} paint.`, set.map((c) => `${c} paint`), `That paint is ${color}.`, { pictures: set.map((c) => `paint:${c}`) });
  add("PK.colors", i < 6 ? 1 : 2, `Find the ${color} crayon.`, set.map((c) => `${c} crayon`), `That crayon is ${color}.`, { pictures: set.map((c) => `bar:${c}:5`) });
});
[["green", "🐸", ["🐥", "🐷"], "A frog is green."], ["yellow", "🐥", ["🐸", "🐘"], "A chick is yellow."], ["pink", "🐷", ["🐸", "🐻"], "A pig is pink."], ["orange", "🥕", ["🥦", "🍇"], "A carrot is orange."], ["green", "🥦", ["🍌", "🍓"], "Broccoli is green."], ["purple", "🍇", ["🍋", "🍎"], "These grapes are purple."], ["red", "🍓", ["🍌", "🥒"], "A strawberry is red."], ["brown", "🐻", ["🐸", "🐥"], "A bear can be brown."], ["yellow", "🍋", ["🍓", "🍆"], "A lemon is yellow."], ["red", "🚒", ["🚙", "🥦"], "A fire truck is red."], ["orange", "🍊", ["🍏", "🍓"], "An orange is orange!"], ["blue", "💧", ["🔥", "🌻"], "Water is blue in pictures."]]
  .forEach(([color, e, wrong, why]) => add("PK.colors", 2, `Which one is ${color}?`, [e, ...wrong], why));
[["red and yellow", "orange", ["blue", "black"]], ["blue and yellow", "green", ["red", "pink"]], ["red and blue", "purple", ["yellow", "green"]], ["red and white", "pink", ["green", "blue"]]].forEach(([mix, made, wrong]) => {
  const set = [made, ...wrong];
  add("PK.colors", 3, `Mix ${mix} paint. What color do you make?`, set.map((c) => `${c} paint`), `${mix[0].toUpperCase() + mix.slice(1)} make ${made}.`, { show: mix.split(" and ").map((c) => `paint:${c}`), pictures: set.map((c) => `paint:${c}`) });
});

// ----- Listening: find what you hear -----
[["🐻", "🚗", "🍎"], ["🍌", "🐱", "👟"], ["🚌", "🐟", "🌳"], ["👟", "🍕", "🐦"], ["🏠", "🐸", "🍪"], ["🎈", "🐷", "🥄"], ["🥚", "🐘", "🚲"], ["🛏️", "🍓", "🦋"], ["🎩", "🐢", "🍞"], ["🔑", "🐰", "☁️"], ["🚂", "🧦", "🍇"], ["🐘", "🥕", "⚽"], ["🌙", "🐶", "🎂"], ["🥄", "🌸", "🚀"], ["🦋", "🚪", "🍩"], ["🪑", "🐝", "🍉"]]
  .forEach(([e, ...wrong]) => add("PK.listen", 1, `Tap the ${many(e, 1)}.`, [e, ...wrong], `That is the ${many(e, 1)}.`));
[["🦁", "🐯", "🐻"], ["🐴", "🐮", "🐑"], ["🍐", "🍎", "🍋"], ["🚁", "✈️", "🚀"], ["🧤", "🧦", "🧣"], ["🥕", "🌽", "🥦"], ["🦉", "🦆", "🐧"], ["🐢", "🐸", "🐍"], ["🍩", "🍪", "🧁"], ["🔨", "🔧", "✂️"], ["🎸", "🥁", "🎹"], ["👂", "👃", "👁️"], ["🚲", "🛴", "🚗"], ["🦓", "🦒", "🐘"], ["🍓", "🍒", "🍇"], ["🐙", "🦀", "🐬"], ["🪥", "🧼", "🧽"], ["🚜", "🚚", "🚒"]]
  .forEach(([e, ...wrong]) => add("PK.listen", 2, `Can you find the ${many(e, 1)}?`, [e, ...wrong], `That is the ${many(e, 1)}.`));
[["You sleep in this.", "🛏️", ["🚲", "🥄"], "You sleep in a bed."], ["You wear this on your head.", "🧢", ["🧦", "👖"], "A cap goes on your head."], ["You use this to cut paper.", "✂️", ["🥄", "🧸"], "Scissors cut paper."], ["This tells you it is time to wake up.", "⏰", ["🧦", "🍎"], "An alarm clock rings to wake you up."], ["You eat soup with this.", "🥄", ["🖍️", "🧤"], "You eat soup with a spoon."], ["You draw with this.", "🖍️", ["🥕", "🔑"], "A crayon makes colors on paper."], ["You kick this.", "⚽", ["🥚", "📚"], "You kick a ball."], ["You wash your hands with this.", "🧼", ["🍪", "🧸"], "Soap makes your hands clean."], ["You open the door with this.", "🔑", ["🍌", "🧦"], "A key opens a lock on a door."], ["You keep dry with this.", "☂️", ["🎈", "🕶️"], "An umbrella keeps the rain off."], ["You look out of this.", "🪟", ["🛏️", "🥣"], "You look out of a window."], ["You sweep the floor with this.", "🧹", ["🥄", "🖌️"], "A broom sweeps the floor."], ["You sit on this.", "🪑", ["🌵", "🔔"], "You sit on a chair."], ["You read this at bedtime.", "📖", ["🍕", "🥁"], "You can read a book at bedtime."]]
  .forEach(([ask, e, wrong, why], i) => add("PK.listen", i < 8 ? 2 : 3, `${ask} What is it?`, [e, ...wrong], why));
[["an animal", "that is gray, and has a long trunk", "🐘", ["🦒", "🐰"], "An elephant has a long trunk."], ["a fruit", "that is yellow, and you peel it", "🍌", ["🍓", "🍎"], "You peel a yellow banana."], ["an animal", "that has black and white stripes", "🦓", ["🐘", "🦁"], "A zebra has black and white stripes."], ["something you ride", "that has two wheels", "🚲", ["🚌", "⛵"], "A bike has two wheels."], ["an animal", "that has a hard shell and walks slowly", "🐢", ["🐇", "🐥"], "A turtle has a hard shell."], ["something you wear", "that keeps your hands warm", "🧤", ["👟", "👑"], "Mittens keep your hands warm."], ["something", "that is cold and sweet, and comes in a cone", "🍦", ["☕", "🍞"], "Ice cream comes in a cone."], ["an animal", "that has no legs and slides on the ground", "🐍", ["🐴", "🐥"], "A snake has no legs."]]
  .forEach(([kind, clue, e, wrong, why]) => add("PK.listen", 3, `I am thinking of ${kind} ${clue}. What is it?`, [e, ...wrong], why));

// ----- Rhymes. The app says each picture's word aloud. -----
const word = (w) => { const e = PICTURE[w]; if (!e) throw new Error(`No picture for ${w}`); return `${e} ${w}`; };
const PICTURE = {
  cat: "🐱", hat: "🎩", bat: "🦇", dog: "🐶", log: "🪵", frog: "🐸", bee: "🐝", tree: "🌳", key: "🔑", car: "🚗", star: "⭐", cake: "🎂", snake: "🐍", boat: "⛵", goat: "🐐", coat: "🧥", house: "🏠", mouse: "🐭", moon: "🌙", spoon: "🥄", box: "📦", fox: "🦊",
  bear: "🐻", chair: "🪑", pear: "🍐", sock: "🧦", clock: "🕒", rock: "🪨", lock: "🔒", train: "🚂", rain: "🌧️", bell: "🔔", shell: "🐚", bed: "🛏️", bread: "🍞", kite: "🪁", light: "💡", fish: "🐟", sun: "☀️", pig: "🐷", cow: "🐮", duck: "🦆", truck: "🚚", egg: "🥚", leg: "🦵", ring: "💍", king: "🤴",
  whale: "🐳", snail: "🐌", nose: "👃", rose: "🌹", hen: "🐔", ball: "⚽", door: "🚪", cheese: "🧀", ant: "🐜", bus: "🚌", bug: "🐛", corn: "🌽", horn: "📯", pie: "🥧", eye: "👁️",
  soap: "🧼", sandwich: "🥪", seal: "🦭", monkey: "🐵", mitten: "🧤", milk: "🥛", foot: "🦶", fire: "🔥", tiger: "🐯", turtle: "🐢", tent: "⛺", drum: "🥁", donut: "🍩", pizza: "🍕", pencil: "✏️", panda: "🐼", penguin: "🐧", hammer: "🔨", hand: "✋", lion: "🦁", lemon: "🍋", ladybug: "🐞", leaf: "🍁", rabbit: "🐰", robot: "🤖", rocket: "🚀", rainbow: "🌈", watermelon: "🍉", window: "🪟", nest: "🪺", nut: "🌰", gift: "🎁", guitar: "🎸", ghost: "👻", kangaroo: "🦘", koala: "🐨", yarn: "🧶", "yo-yo": "🪀", zebra: "🦓", balloon: "🎈", banana: "🍌", book: "📖", camel: "🐪", carrot: "🥕", cookie: "🍪", apple: "🍎", dinosaur: "🦖",
};
[["cat", "bat", "sun", "fish"], ["dog", "frog", "cake", "bell"], ["log", "frog", "bus", "pie"], ["key", "bee", "sock", "duck"], ["cake", "snake", "moon", "pig"], ["coat", "goat", "fish", "bee"], ["boat", "coat", "dog", "egg"], ["bear", "pear", "duck", "kite"], ["chair", "bear", "soap", "pig"], ["sock", "clock", "bee", "bear"], ["rock", "sock", "whale", "tree"], ["clock", "lock", "cat", "pie"], ["train", "rain", "dog", "hat"], ["bell", "shell", "bee", "truck"], ["bed", "bread", "moon", "fox"], ["kite", "light", "cow", "drum"], ["duck", "truck", "sun", "key"], ["ring", "king", "hat", "bus"], ["whale", "snail", "dog", "cake"], ["nose", "rose", "cat", "train"], ["pie", "eye", "ball", "sock"], ["corn", "horn", "cat", "bee"], ["spoon", "moon", "rock", "pig"], ["hat", "cat", "boat", "key"]]
  .forEach(([target, rhyme, ...wrong], i) => add("PK.rhyme", i % 3 === 2 ? 2 : 1, `What rhymes with ${target}? ${PICTURE[target]}`, [rhyme, ...wrong].map(word), `Listen. ${target[0].toUpperCase() + target.slice(1)}, ${rhyme}. They sound the same at the end.`));
[["cat", "hat", "bat"], ["dog", "log", "frog"], ["box", "fox"], ["bee", "tree", "key"], ["bear", "chair", "pear"], ["sock", "rock", "clock"]].forEach((set, i) => {
  const [x, y] = set;
  const odd = ["sun", "pie", "bus", "moon", "drum", "cake"][i];
  add("PK.rhyme", 3, `${x[0].toUpperCase() + x.slice(1)}, ${y}, ${odd}. Which one does not rhyme?`, [odd, x, y].map(word), `${x[0].toUpperCase() + x.slice(1)} and ${y} rhyme. ${odd[0].toUpperCase() + odd.slice(1)} does not.`);
});

// ----- First sounds: whole words only, because a voice cannot say one sound clearly -----
[["ball", "bus", "sun", "cat"], ["sun", "sock", "dog", "key"], ["moon", "monkey", "fish", "cat"], ["fish", "foot", "bear", "moon"], ["dog", "door", "hat", "fox"], ["pig", "pencil", "sun", "goat"], ["cat", "cake", "moon", "door"], ["tiger", "turtle", "bear", "sun"], ["hat", "horse", "fish", "ball"], ["lion", "leaf", "duck", "pig"], ["rabbit", "robot", "cat", "moon"], ["goat", "guitar", "sun", "lion"], ["nest", "nose", "tiger", "bus"], ["window", "watermelon", "cat", "dog"], ["king", "key", "sun", "ball"], ["bear", "book", "fish", "lion"], ["monkey", "milk", "tent", "dog"], ["penguin", "pizza", "zebra", "goat"], ["tent", "tiger", "moon", "sock"], ["seal", "sandwich", "bear", "fox"], ["dinosaur", "duck", "ball", "leaf"], ["fire", "fox", "goat", "hat"], ["hammer", "hand", "sun", "milk"], ["rainbow", "rocket", "fish", "bus"]]
  .forEach(([target, match, ...wrong], i) => {
    const pic = (w) => (w === "horse" ? "🐴 horse" : word(w));
    const Target = target[0].toUpperCase() + target.slice(1);
    add("PK.sounds", i < 10 ? 1 : 2, `Listen. ${Target}. What else starts like ${target}? ${pic(target).split(" ")[0]}`, [match, ...wrong].map(pic), `${Target}, ${match}. They start with the same sound.`);
  });
[["ball", "bear", "sun"], ["cat", "cake", "dog"], ["moon", "milk", "fish"], ["sock", "soap", "pig"], ["dog", "duck", "tent"], ["pig", "pizza", "lion"]].forEach(([x, y, odd]) => add("PK.sounds", 3, `${x[0].toUpperCase() + x.slice(1)}, ${y}, ${odd}. Which one starts with a different sound?`, [odd, x, y].map(word), `${x[0].toUpperCase() + x.slice(1)} and ${y} start the same. ${odd[0].toUpperCase() + odd.slice(1)} is different.`));

// ----- Tiny stories: who, where, what, then what happens next and why -----
[
  [1, "Tom has a red ball. He throws it to his dog. What does Tom throw?", ["⚽ a ball", "🍪 a cookie", "👟 a shoe"], "Tom throws his ball."],
  [1, "Little duck jumps in the pond. Splash! Who jumps in?", ["🦆 a duck", "🐱 a cat", "🐻 a bear"], "The little duck jumps in."],
  [1, "Mama bear finds some honey. Yum! What does she find?", ["🍯 honey", "🧦 a sock", "🎈 a balloon"], "Mama bear finds honey."],
  [1, "Ana puts on her boots. Then she goes out to play. What does Ana put on?", ["👢 boots", "🎩 a hat", "🧤 mittens"], "Ana puts on her boots."],
  [1, "The cat is up in the tree. Where is the cat?", ["🌳 in a tree", "🛏️ in a bed", "🚗 in a car"], "The cat is in the tree."],
  [1, "Grandpa and Leo go to the beach. Where do they go?", ["🏖️ the beach", "🏫 school", "🏥 the hospital"], "They go to the beach."],
  [1, "Pip the pig eats an apple. Crunch! What does Pip eat?", ["🍎 an apple", "🍕 pizza", "🍌 a banana"], "Pip eats an apple."],
  [1, "Max rides the big bus. Beep, beep! What does Max ride?", ["🚌 a bus", "🚲 a bike", "⛵ a boat"], "Max rides the bus."],
  [2, "Nia is hungry. Dad gives her something. What does Dad give her?", ["🥪 a sandwich", "🧢 a cap", "🔑 a key"], "When you are hungry, you need food."],
  [2, "It is dark outside. Sam brushes his teeth and puts on pajamas. What will Sam do next?", ["🛏️ go to bed", "🏫 go to school", "🏊 go swimming"], "At night we get ready for bed."],
  [2, "Lily feels cold. What can she put on?", ["🧥 a coat", "🕶️ sunglasses", "🩱 a swimsuit"], "A coat keeps you warm."],
  [2, "The puppy rolled in the mud. Now he is dirty. What does he need?", ["🛁 a bath", "🎂 a cake", "🎩 a hat"], "A bath gets the mud off."],
  [2, "Omar has a seed. He puts it in the dirt and gives it water. What will it be?", ["🌱 a plant", "🚗 a car", "🐟 a fish"], "A seed grows into a plant."],
  [2, "Boom goes the thunder. Mia hugs her mom. How does Mia feel?", ["😨 scared", "😴 sleepy", "😡 mad"], "Loud thunder can feel scary. A hug helps."],
  [2, "Ben built a tall tower. Oh no! It fell down. How does Ben feel?", ["😢 sad", "😋 hungry", "🥶 cold"], "Ben is sad that his tower fell."],
  [2, "Rosa hears the doorbell. Her best friend is here! How does Rosa feel?", ["😊 happy", "😢 sad", "🤒 sick"], "Rosa is happy to see her friend."],
  [2, "Jay spills his milk. What can he use to help clean up?", ["🧽 a sponge", "🥁 a drum", "🍪 a cookie"], "A sponge soaks up the milk."],
  [2, "First the egg cracks. Then a little beak peeks out. What is in the egg?", ["🐥 a chick", "🐶 a puppy", "🚂 a train"], "A baby chick comes out of the egg."],
  [3, "Kai wants to paint. He has paper and paint. What else does he need?", ["🖌️ a brush", "🥄 a spoon", "🧦 a sock"], "You paint with a brush."],
  [3, "Bunny lost her carrot. She looked under the bed. She looked in the box, and there it was! Where was the carrot?", ["📦 in the box", "🛏️ under the bed", "🌳 in a tree"], "Bunny found it in the box."],
  [3, "First Emma washed the apple. Then she ate it. What did Emma do first?", ["🚰 washed it", "😋 ate it", "🗑️ threw it away"], "First she washed it. Then she ate it."],
  [3, "Frog and Turtle had a race. Turtle did not stop. Turtle won! Who won the race?", ["🐢 Turtle", "🐸 Frog", "🐰 Bunny"], "Turtle won the race."],
  [3, "Zed packed a towel, a bucket, and a swimsuit. Where is he going?", ["🏖️ the beach", "🏫 school", "🛒 the store"], "You take those things to the beach."],
  [3, "The bear ate and ate. It got cold. He went into his cave. What will he do there?", ["😴 sleep", "🏊 swim", "🚲 ride a bike"], "Bears sleep when it is cold."],
  [3, "Ivy saw a boy with no one to play with. She gave him a turn on the slide. What kind of friend is Ivy?", ["🤗 kind", "😡 mad", "😴 sleepy"], "Ivy was kind. She shared."],
].forEach(([level, ...rest]) => add("PK.stories", level, ...rest));

// ----- Feelings -----
[[1, "Tap the happy face.", "😊", ["😢", "😡"], "A happy face smiles."], [1, "Tap the sad face.", "😢", ["😊", "😴"], "A sad face can have tears."], [1, "Tap the mad face.", "😡", ["😊", "😴"], "A mad face frowns."], [1, "Tap the sleepy face.", "😴", ["😡", "😊"], "A sleepy face has closed eyes."], [2, "Tap the surprised face.", "😮", ["😴", "😢"], "A surprised face has a big open mouth."], [2, "Tap the scared face.", "😱", ["😊", "😴"], "A scared face has big, wide eyes."],
  [2, "Someone gives you a big hug. How do you feel?", "😊", ["😡", "🤒"], "A hug can make you feel happy."], [2, "Your ice cream falls on the ground. How do you feel?", "😢", ["😊", "😴"], "It is okay to feel sad."], [2, "Someone takes your toy. How might you feel?", "😡", ["😴", "😋"], "It is okay to feel mad. Use your words to ask for it back."], [2, "It is past your bedtime. How do you feel?", "😴", ["😱", "😡"], "At bedtime your body feels sleepy."], [2, "You open a gift, and it is just what you wanted. How do you feel?", "😊", ["😢", "🤒"], "That feels happy!"], [2, "Your tummy hurts. How do you feel?", "🤒", ["😊", "😮"], "You feel sick. Tell a grown-up."],
  [3, "Your friend is sad. What can you do?", "🤗", ["😡", "🏃"], "You can give a hug if your friend wants one."], [3, "You feel mad. What helps you calm down?", "🧘", ["📣", "🔨"], "Sit still and take a slow breath."]]
  .forEach(([level, ask, e, wrong, why]) => add("PK.feelings", level, ask, [e, ...wrong], why));

export const PREK_READING = out;
