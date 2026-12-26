// Tap, sort, order, and match questions, plus the single demo questions that now
// belong to a real skill. Items are written in their correct order or pairing;
// generate-question-upgrade.mjs mixes them.
const row = (kind, subject, grade, topic, difficulty, prompt, content, explanation) =>
  ({ kind, subject, grade, skill: `${grade}.${topic}`, difficulty, prompt, content, explanation });
const tap = (subject, grade, topic, d, prompt, words, target, explanation) => row("tapword", subject, grade, topic, d, prompt, { words: words.split(" "), target }, explanation);
const order = (subject, grade, topic, d, prompt, label, items, explanation) => row("order", subject, grade, topic, d, prompt, { label, items }, explanation);
const sort = (subject, grade, topic, d, prompt, buckets, explanation) => row("categorize", subject, grade, topic, d, prompt, { buckets }, explanation);
const match = (subject, grade, topic, d, prompt, pairs, explanation) => row("match", subject, grade, topic, d, prompt, { pairs }, explanation);

export const INTERACTIVE = [
  // Grade 1
  tap("reading", "1", "grammar", 1, "Tap the noun. A noun names a person, place, or thing.", "The kite went up", "kite", "A kite is a thing, so kite is the noun."),
  tap("reading", "1", "grammar", 2, "Tap the verb. A verb is an action.", "Our dog digs holes", "digs", "Digs tells what the dog does."),
  tap("reading", "1", "grammar", 2, "Tap the word that tells what the bear is like.", "A sleepy bear sat", "sleepy", "Sleepy describes the bear."),
  match("reading", "1", "phon", 2, "Match the words that rhyme.", [["cake", "lake"], ["bug", "rug"], ["ship", "clip"]], "Cake and lake, bug and rug, ship and clip end with the same sounds."),
  match("reading", "1", "phon", 2, "Match each word to one that begins with the same sound.", [["shell", "shoe"], ["chin", "cheese"], ["thumb", "thorn"]], "Look at the first two letters: sh, ch, th."),
  order("math", "1", "compare", 2, "Put the numbers in order from smallest to biggest.", "smallest to biggest", ["13", "31", "38", "83"], "Look at the tens first, then the ones."),
  order("math", "1", "compare", 3, "Put these in order from least to most.", "least to most", ["4 + 3", "5 + 4", "6 + 6", "9 + 8"], "They make 7, 9, 12, and 17."),
  sort("science", "1", "living", 1, "Sort each one: living or not living.", { Living: ["🐝 Bee", "🌻 Sunflower"], "Not living": ["🚲 Bike", "🪨 Stone"] }, "Bees and sunflowers grow and need food or water. Bikes and stones do not."),
  sort("science", "1", "living", 2, "Sort each one: living or not living.", { Living: ["🍄 Mushroom", "🐌 Snail"], "Not living": ["🤖 Robot", "🔥 Fire"] }, "Mushrooms and snails are alive. A robot and a fire are not, even though they can move."),
  // Grade 2
  tap("reading", "2", "grammar", 1, "Tap the adjective. It tells what something is like.", "We saw a tiny crab", "tiny", "Tiny describes the crab."),
  tap("reading", "2", "grammar", 2, "Tap the word that tells how.", "Rosa hugged Gran tightly", "tightly", "Tightly tells how Rosa hugged Gran."),
  tap("reading", "2", "grammar", 2, "Tap the pronoun. It takes the place of a name.", "Can he play today", "he", "He takes the place of a name."),
  match("reading", "2", "foundation", 2, "Match the two words that make a compound word.", [["sun", "flower"], ["rain", "bow"], ["cup", "cake"]], "Sunflower, rainbow, and cupcake."),
  match("reading", "2", "foundation", 2, "Match each contraction to its two words.", [["don't", "do not"], ["we're", "we are"], ["I'll", "I will"]], "The apostrophe stands for the missing letters."),
  sort("math", "2", "place", 2, "Sort each number: even or odd.", { Even: ["12", "30"], Odd: ["17", "25"] }, "Look at the ones digit. 0, 2, 4, 6, and 8 are even."),
  order("math", "2", "place", 2, "Put the numbers in order from smallest to biggest.", "smallest to biggest", ["207", "270", "702", "720"], "Compare the hundreds, then the tens, then the ones."),
  match("math", "2", "addsub", 2, "Match each doubles fact to its total.", [["6 + 6", "12"], ["8 + 8", "16"], ["9 + 9", "18"]], "6 + 6 = 12, 8 + 8 = 16, and 9 + 9 = 18."),
  order("science", "2", "lifecycle", 2, "Put the frog life cycle in order.", "first to last", ["Egg", "Tadpole", "Froglet", "Adult frog"], "A frog goes from egg to tadpole to froglet to adult."),
  order("science", "2", "lifecycle", 2, "Put the bean plant life cycle in order.", "first to last", ["Seed", "Sprout", "Plant with leaves", "Plant with beans"], "A seed sprouts, grows leaves, and then makes beans."),
  // Grade 3
  tap("reading", "3", "grammar", 2, "Tap the adverb. It tells how something is done.", "The snail moved slowly today", "slowly", "Slowly tells how the snail moved."),
  order("reading", "3", "vocab", 3, "Put these words in order from weakest to strongest.", "weakest to strongest", ["warm", "hot", "boiling"], "Boiling is hotter than hot, and hot is hotter than warm."),
  order("math", "3", "frac", 3, "Put the fractions in order from least to greatest.", "least to greatest", ["1/8", "1/4", "1/3", "1/2"], "With 1 part each, more parts in the whole means smaller parts."),
  // Grade 4
  sort("reading", "4", "purpose", 2, "Sort each sentence: fact or opinion.", { Fact: ["Ice melts when it warms.", "A week has 7 days."], Opinion: ["Winter is the best season.", "Snow days are fun."] }, "A fact can be checked. An opinion tells what someone thinks."),
  match("reading", "4", "vocab", 2, "Match each word part to its meaning.", [["un-", "not"], ["re-", "again"], ["-less", "without"]], "Unkind means not kind, redo means do again, and hopeless means without hope."),
  order("math", "4", "dec", 3, "Put the decimals in order from least to greatest.", "least to greatest", ["0.08", "0.35", "0.5", "0.62"], "Compare the tenths first, then the hundredths."),
  // Grade 5
  match("reading", "5", "fig", 2, "Match each kind of language to an example.", [["simile", "quiet as snow"], ["hyperbole", "a million chores"], ["alliteration", "big blue boat"]], "A simile uses as or like, hyperbole stretches the truth, and alliteration repeats a first sound."),
  order("math", "5", "frac", 3, "Put the fractions in order from least to greatest.", "least to greatest", ["1/6", "1/2", "2/3", "3/4"], "In twelfths they are 2, 6, 8, and 9."),
  order("science", "5", "foodweb", 3, "Put the food chain in order. Start with the producer.", "producer first", ["Grass", "Grasshopper", "Frog", "Snake"], "Grasshoppers eat grass, frogs eat grasshoppers, and snakes eat frogs."),
];

/** Demo skills that held one question each, and the real skill they join. */
export const SKILL_FOLDS = {
  "1.tf-compare": "1.compare", "1.order-numbers": "1.compare", "1.rhyme-match": "1.phon", "1.find-noun": "1.grammar",
  "1.living-sort": "1.living", "1.tf-living": "1.living", "2.tf-even": "2.place", "2.even-odd-sort": "2.place",
  "2.order-numbers": "2.place", "2.match-doubles": "2.addsub", "2.find-verb": "2.grammar", "2.tf-vowel": "2.foundation",
  "2.find-vowel": "2.foundation", "2.life-cycle": "2.lifecycle", "2.what-is-it": "geo.2.landforms",
};

/** Curated grade 2 questions that never had a skill, so progress could not count them. */
export const SKILL_TAGS = [
  ["math", "2", "45 + 38 = ?", "2.addsub"], ["math", "2", "90 - 47 = ?", "2.addsub"],
  ["math", "2", "What is the value of the 4 in 437?", "2.place"], ["math", "2", "Which is an even number?", "2.place"],
  ["math", "2", "Skip count by 5s: 5, 10, 15, ?", "2.skip"], ["math", "2", "How many minutes are in 1 hour?", "2.time"],
  ["reading", "2", 'A "rewrite" means to write again. What does the prefix "re-" mean?', "2.vocab"],
  ["reading", "2", 'Which word means almost the same as "happy"?', "2.vocab"],
  ["reading", "2", 'The word "unhappy" means:', "2.vocab"], ["reading", "2", 'The opposite (antonym) of "fast" is:', "2.vocab"],
  ["reading", "2", "What is the main idea of a story about a girl planting a garden?", "2.main"],
  ["reading", "2", "Which word has two syllables?", "2.foundation"],
];
