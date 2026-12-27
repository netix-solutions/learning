// Pictures for the Pre-K lessons and books. Their words are fixed, because the
// lesson voice is recorded, so the pictures live here and are matched to the words.

/** What to show at each step of a Pre-K lesson: "🐱 cat" is a picture with its word. */
export const PREK_LESSON_ART: Record<string, { steps: string[][]; guided: { show: string[]; choices: string[] }; transfer: { show: string[]; choices: string[] } }> = {
  "PK-count": {
    steps: [["🔵", "🔵", "🔵"], ["🔵 1", "🔵 2", "🔵 3"], ["🔵", "🔵", "🔵", "3"]],
    guided: { show: ["🔴", "🔴", "🔴"], choices: ["2", "3", "4"] },
    transfer: { show: ["🟢", "🟢", "🟢", "🟢"], choices: ["4", "3", "5"] },
  },
  "PK-rhyme": {
    steps: [["🐱 cat", "🎩 hat"], ["🐱 cat", "🎩 hat"], ["🐱 cat", "☀️ sun"]],
    guided: { show: ["☀️"], choices: ["🐱 cat", "🏃 run", "🐶 dog"] },
    transfer: { show: ["🐶"], choices: ["🪵 log", "🎩 hat", "☀️ sun"] },
  },
  "PK-observe": {
    steps: [["👀 look"], ["🍁 leaf", "👀 look"], ["🍁 leaf", "💬 tell"]],
    guided: { show: ["🌿"], choices: ["🟢 It is green", "😊 It is happy", "🧸 It wants a friend"] },
    transfer: { show: ["⚽"], choices: ["🏆 It is the best ball", "⭕ It is round", "❤️ It likes to bounce"] },
  },
};

/** One picture for each answer in the Pre-K books. */
export const PREK_BOOK_ART: Record<string, string> = {
  Duck: "🦆", Cat: "🐱", Pup: "🐶", Mouse: "🐭", Bunny: "🐰", Bot: "🤖", Grandpa: "👴", "A rabbit": "🐰", "A cat": "🐱", "A fish": "🐟", "A bird": "🐦",
  None: "0", One: "1", Two: "2",
  "A box": "📦", "A bed": "🛏️", "A puddle": "💧", "A cake": "🎂", "A hat": "🎩", "A boat": "⛵", "A cup": "🥤", "A leaf": "🍁", "A map": "🗺️", "A ball": "⚽", "A book": "📕", "A bun": "🍞",
  "A shell": "🐚", "A train": "🚂", "A ship": "🚢", "A tree": "🌳", "The box": "📦", "The sun": "☀️", Water: "💧", Sandwiches: "🥪", Paint: "🎨",
  Bakes: "🧁", Splashes: "💦", Reads: "📖", Sings: "🎤", Naps: "😴", Runs: "🏃", "Plants it": "🌱", "Puts it on": "🎩", "Eats it": "😋",
  "A tail on the hat": "🐈", "Two ears": "👂👂", "Two wings": "🦋", Blue: "🔵", Green: "🟢", Red: "🔴",
  "By the bed": "🛏️", "In a pond": "🌊", "On the moon": "🌙", "On a train": "🚂", "In a shop": "🏪", "By a pond": "🦆", "In a cup of milk": "🥛", "In a pot": "🪴", "In a hat": "🎩",
  "To hide the shell": "🙈", "To take a nap": "😴", "So the fish can look": "🐟", "Inside a box": "📦", Up: "⬆️", "Under a bed": "🛏️",
};
export function bookAnswer(text: string) {
  const picture = PREK_BOOK_ART[text];
  // A number is its own picture.
  return !picture ? text : /^\d$/.test(picture) ? picture : `${picture} ${text}`;
}
