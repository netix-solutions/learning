// Turns a stored question into what a child who can't read yet sees and hears.
//
// Questions are plain rows: a prompt, choices, and an answer. For Pre-K the pictures
// inside the words are pulled out and drawn large, and the words are only for hearing
// (and for the grown-up nearby). Extra drawings that no emoji covers, such as a cat
// under a table, come from payload.prek and are described by the choice's own words.
import type { PracticeQuestion } from "./types";

export type PreKPayload = { show?: string[]; pictures?: string[] };
export type PreKChoice = {
  /** Emoji to draw, each on its own. */
  pictures: string[];
  /** A drawing from payload.prek, used instead of emoji. */
  scene?: string;
  /** A numeral or a letter, drawn very large. */
  symbol?: string;
  /** The word the picture stands for, when the sound of the word is the point. */
  caption?: string;
  /** What this answer is called. */
  name: string;
};
export type PreKQuestion = { words: string; spoken: string; show: string[]; scenes: string[]; choices: PreKChoice[] };

// What each question picture is called. Pre-K children can't read, so these names
// are what they hear, and what a screen reader says for a picture answer.
// "name" or "name|plural" when the plural is not name + s. A leading "~" marks a
// name that takes no "the" (rain, pajamas...).
const TABLE = `
🐶 dog;🐕 dog;🐩 poodle;🐱 cat;🐈 cat;🐭 mouse|mice;🐁 mouse|mice;🐀 rat;🐹 hamster;🐰 bunny|bunnies;🐇 bunny|bunnies;🦊 fox|foxes;🐻 bear;🐼 panda;🐨 koala;🐯 tiger;🐅 tiger;🦁 lion;🐮 cow;🐄 cow;🐷 pig;🐖 pig;🐸 frog;🐵 monkey;🐒 monkey;🐔 hen;🐓 rooster;🐣 chick;🐤 chick;🐥 chick;🐦 bird;🐧 penguin;🦆 duck;🦅 eagle;🦉 owl;🦇 bat;🐺 wolf|wolves;🐴 horse;🐎 horse;🦄 unicorn;🐝 bee;🐛 caterpillar;🦋 butterfly|butterflies;🐌 snail;🐞 ladybug;🐜 ant;🦗 cricket;🕷️ spider;🕸️ spider web;🐢 turtle;🐍 snake;🦎 lizard;🦖 dinosaur;🦕 dinosaur;🐙 octopus|octopuses;🦑 squid;🦐 shrimp|shrimp;🦀 crab;🐡 fish|fish;🐠 fish|fish;🐟 fish|fish;🐬 dolphin;🐳 whale;🐋 whale;🦈 shark;🐊 crocodile;🦓 zebra;🦍 gorilla;🐘 elephant;🦛 hippo;🦏 rhino;🐪 camel;🐫 camel;🦒 giraffe;🦘 kangaroo;🐑 sheep|sheep;🐐 goat;🦌 deer|deer;🦃 turkey;🦚 peacock;🦜 parrot;🦢 swan;🦩 flamingo;🐿️ squirrel;🦔 hedgehog;🐾 paw prints|paw prints;🦭 seal;🐚 shell;🪶 feather;🪺 nest;🪹 nest;🥚 egg;
🌵 cactus;🎄 Christmas tree;🌲 tree;🌳 tree;🌴 palm tree;🌱 little plant;🌿 leafy plant;☘️ clover;🍀 clover;🍃 ~leaves|leaves;🍂 ~leaves|leaves;🍁 leaf|leaves;🍄 mushroom;💐 bunch of flowers;🌷 flower;🌹 rose;🌻 sunflower;🌸 flower;🌼 flower;
🍎 apple;🍏 green apple;🍐 pear;🍊 orange;🍋 lemon;🍌 banana;🍉 watermelon;🍇 ~grapes|grapes;🍓 strawberry|strawberries;🫐 ~blueberries|blueberries;🍒 ~cherries|cherries;🍑 peach|peaches;🥭 mango;🍍 pineapple;🥥 coconut;🥝 kiwi;🍅 tomato|tomatoes;🍆 eggplant;🥑 avocado;🥦 ~broccoli|broccoli;🥬 ~lettuce|lettuce;🥒 cucumber;🌽 ~corn|corn;🥕 carrot;🥔 potato|potatoes;🧅 onion;🍞 ~bread|bread;🥐 croissant;🥨 pretzel;🧀 ~cheese|cheese;🥞 ~pancakes|pancakes;🧇 waffle;🍗 chicken leg;🍔 hamburger;🍟 ~french fries|french fries;🍕 pizza;🌭 hot dog;🥪 sandwich|sandwiches;🌮 taco;🥗 salad;🍝 ~spaghetti|spaghetti;🍜 ~noodles|noodles;🍲 ~soup|soup;🥣 bowl;🍿 ~popcorn|popcorn;🍦 ice cream cone;🍨 ~ice cream|ice cream;🍩 donut;🍪 cookie;🎂 cake;🍰 slice of cake|slices of cake;🧁 cupcake;🥧 pie;🍫 chocolate bar;🍬 candy|candies;🍭 lollipop;🍯 pot of honey|pots of honey;🍼 baby bottle;🥛 ~milk|milk;🧃 juice box|juice boxes;🧊 ice cube;🍳 egg in a pan;
⚽ ball;🏀 basketball;🏈 football;⚾ baseball;🎾 tennis ball;🪁 kite;🎈 balloon;🎁 gift;🧸 teddy bear;🪀 yo-yo;🧩 puzzle piece;🎨 ~paints|paints;🖍️ crayon;✏️ pencil;🖌️ paintbrush|paintbrushes;✂️ ~scissors|scissors;📚 ~books|books;📖 book;📕 book;📄 piece of paper|pieces of paper;🎒 backpack;🥁 drum;🎸 guitar;🎹 piano;🎺 trumpet;🎻 violin;🔔 bell;🎵 music note;📣 megaphone;🎤 microphone;
🚗 car;🚙 jeep;🚕 taxi;🚌 bus|buses;🚓 police car;🚑 ambulance;🚒 fire truck;🚚 truck;🚜 tractor;🚲 bike;🛴 scooter;🛵 motor scooter;🚂 train;🚆 train;✈️ airplane;🚁 helicopter;🚀 rocket;⛵ boat;🚤 speedboat;🚢 ship;🛶 canoe;🛸 spaceship;🛞 wheel;🚦 traffic light;🛑 stop sign;🛹 skateboard;
🏠 house;🏡 house;🏰 castle;🏫 school;🏥 hospital;⛺ tent;🏖️ beach|beaches;🏝️ island;⛰️ mountain;🛝 slide;🌉 bridge;🧱 brick;🚪 door;🪟 window;🛏️ bed;🛋️ couch;🪑 chair;🚽 toilet;🚿 shower;🛁 bathtub;🪞 mirror;🧼 ~soap|soap;🪥 toothbrush|toothbrushes;🧴 bottle of lotion;🧻 ~toilet paper|toilet paper;🧽 sponge;🧹 broom;🪣 bucket;🧺 basket;🗑️ trash can;🔑 key;🔒 lock;🔨 hammer;🔧 wrench;🪚 saw;🪛 screwdriver;🪜 ladder;💡 light bulb;🔦 flashlight;🕯️ candle;⏰ alarm clock;🕒 clock;⌚ watch|watches;☎️ telephone;📱 phone;📷 camera;📺 TV;💻 computer;🖼️ picture frame;🥄 spoon;🍴 fork and knife|forks and knives;🍽️ plate;🥤 cup;☕ hot drink;🫖 teapot;🍵 cup of tea;📦 box|boxes;🛒 shopping cart;💰 bag of money|bags of money;🪙 coin;🎡 Ferris wheel;🪨 rock;🪵 log;🩹 bandage;🩺 stethoscope;💊 ~medicine|medicine;🌡️ thermometer;🦴 bone;🧲 magnet;🔭 telescope;🔍 magnifying glass;
👕 shirt;👚 blouse;👖 ~pants|pants;🩳 ~shorts|shorts;👗 dress|dresses;🧥 coat;🧦 sock;👟 shoe;👢 boot;🥾 boot;🩴 flip-flop;🧤 mitten;🧣 scarf|scarves;🎩 hat;👒 hat;🧢 cap;👑 crown;🕶️ ~sunglasses|sunglasses;👓 ~glasses|glasses;☂️ umbrella;🌂 umbrella;⛑️ helmet;🦺 safety vest;🩱 swimsuit;👙 swimsuit;💍 ring;
👁️ eye;👀 ~eyes|eyes;👂 ear;👃 nose;👅 tongue;👄 mouth;🦷 tooth|teeth;🦶 foot|feet;🦵 leg;👋 waving hand;👏 ~clapping hands|clapping hands;✋ hand;🖐️ hand;💪 arm;👆 finger;🧠 brain;
👶 baby|babies;👦 boy;👧 girl;👩 mom;👨 dad;👵 grandma;👴 grandpa;👩‍🚒 firefighter;👨‍🚒 firefighter;👮 police officer;👩‍⚕️ doctor;👨‍⚕️ doctor;👩‍🏫 teacher;👨‍🏫 teacher;👩‍🌾 farmer;👨‍🌾 farmer;👩‍🍳 cook;👨‍🍳 cook;👷 builder;👩‍🚀 astronaut;👨‍🚀 astronaut;👩‍🎨 artist;👩‍✈️ pilot;🧑‍🚒 firefighter;🤖 robot;👻 ghost;⛄ snowman|snowmen;👪 family|families;
😊 happy face;😀 happy face;😄 happy face;😢 sad face;😭 crying face;😡 mad face;😠 mad face;😨 scared face;😱 scared face;😴 sleepy face;😮 surprised face;😲 surprised face;🤒 sick face;😋 hungry face;🥶 cold face;🥵 hot face;😂 laughing face;🤢 sick face;🤗 hugging face;🥱 yawning face;
☀️ sun;🌞 sun;🌙 moon;⭐ star;🌟 star;🌈 rainbow;☁️ cloud;🌧️ ~rain|rain;❄️ ~snow|snow;⚡ ~lightning|lightning;🌩️ ~lightning|lightning;🌬️ ~wind|wind;💨 ~wind|wind;🌪️ tornado|tornadoes;🌊 wave;💧 drop of water|drops of water;💦 ~water|water;🔥 fire;🌍 Earth;🌋 volcano|volcanoes;🌅 sunrise;🌃 ~night|nights;
🔴 ~red;🟠 ~orange;🟡 ~yellow;🟢 ~green;🔵 ~blue;🟣 ~purple;🟤 ~brown;⚫ ~black;⚪ circle;⬛ square;⬜ square;🟦 square;🔺 triangle;🔶 diamond;🔷 diamond;❤️ heart;💛 heart;💚 heart;💙 heart;💜 heart;
🌰 nut;🤴 king;🐉 dragon;📯 horn;🧶 ball of yarn|balls of yarn;🏊 swimming;🏃 running;🚶 walking;💃 dancing;🧗 climbing;🍽 plate;🎉 party|parties;🎪 circus tent;🧪 test tube;🚰 drinking water;🧘 sitting still;🤸 cartwheel;🥳 party face;🤝 ~shaking hands|shaking hands;🙌 ~hands up|hands up;🙋 raising a hand;📭 mailbox|mailboxes;📬 mailbox|mailboxes;✉️ letter;👩‍🔧 mechanic;👨‍🔧 mechanic;👩‍🎤 singer;🧑‍🍳 cook;🧑‍🌾 farmer;🧑‍🏫 teacher;🧑‍⚕️ doctor;🧑‍🚀 astronaut;🧑‍✈️ pilot;🧑‍🎨 artist
`;

export type PictureName = { one: string; many: string; bare: boolean };
const plain = (emoji: string) => emoji.replaceAll("\uFE0F", "");
const NAMES = new Map<string, PictureName>(
  TABLE.split(/[;\n]/).map((entry) => entry.trim()).filter(Boolean).map((entry) => {
    const at = entry.indexOf(" ");
    const raw = entry.slice(at + 1);
    const bare = raw.startsWith("~");
    const [one, many] = (bare ? raw.slice(1) : raw).split("|");
    return [plain(entry.slice(0, at)), { one, many: many ?? `${one}s`, bare }];
  }),
);

export function pictureName(emoji: string): PictureName | undefined {
  return NAMES.get(plain(emoji));
}

const EMOJI = /\p{Extended_Pictographic}/u;
const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
const COUNT = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const isEmoji = (g: string) => EMOJI.test(g) && !/^[\d#*]/.test(g);

/** Splits text into runs of words and runs of pictures. */
function runs(text: string): ({ words: string } | { pictures: string[] })[] {
  const out: ({ words: string } | { pictures: string[] })[] = [];
  for (const { segment } of segmenter.segment(text)) {
    const last = out.at(-1);
    if (isEmoji(segment)) {
      if (last && "pictures" in last) last.pictures.push(segment);
      else out.push({ pictures: [segment] });
    } else if (last && "pictures" in last && !segment.trim()) continue;
    else if (last && "words" in last) last.words += segment;
    else out.push({ words: segment });
  }
  return out;
}

/** "the shoe", "two balloons", or "red, blue, red" for a mixed row. */
export function sayPictures(pictures: string[], article = true): string {
  const names = pictures.map((p) => pictureName(p));
  if (names.some((n) => !n)) return "";
  const [first] = names;
  if (pictures.length > 1 && pictures.every((p) => p === pictures[0])) return `${COUNT[pictures.length] ?? pictures.length} ${first!.many}`;
  return names.map((n) => (article && !n!.bare ? `the ${n!.one}` : n!.one)).join(", ");
}

// Capitals shout on screen, and a voice may spell them out. Single letters stay.
const calm = (text: string) => text.replace(/\b[A-Z]{2,}\b/g, (w) => (w === "TV" ? w : w.toLowerCase()));
const sentence = (text: string) => text.replace(/\s+([.,!?])/g, "$1").replace(/\s+/g, " ").trim();
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function preKSpeech(text: string): string {
  const parts = runs(text);
  return sentence(calm(parts.map((p, i) => {
    if ("words" in p) return p.words;
    // Pictures after the end of a sentence decorate it. Inside one, they are a word.
    const before = parts[i - 1];
    const mid = before && "words" in before && !/[.!?…]\s*$/.test(before.words);
    const after = parts[i + 1];
    return mid && after ? ` ${sayPictures(p.pictures)} ` : " ";
  }).join("")));
}

export function choice(text: string, scene?: string): PreKChoice {
  if (scene) return { pictures: [], scene, name: text };
  const parts = runs(text.trim());
  const pictures = parts.flatMap((p) => ("pictures" in p ? p.pictures : []));
  const words = parts.map((p) => ("words" in p ? p.words : "")).join(" ").trim();
  if (pictures.length && words) return { pictures, caption: words, name: words };
  if (pictures.length) return { pictures, name: sayPictures(pictures, false) || text };
  return text.trim().length <= 2 ? { pictures: [], symbol: text.trim(), name: text.trim() } : { pictures: [], caption: text, name: text };
}

export function preKQuestion(q: Pick<PracticeQuestion, "prompt" | "choices" | "payload">): PreKQuestion {
  const extra = (q.payload as { prek?: PreKPayload } | null | undefined)?.prek;
  const parts = runs(q.prompt);
  const last = parts.at(-1);
  const beforeLast = parts.at(-2);
  const tail = last && "pictures" in last && beforeLast && "words" in beforeLast && /[.!?…:]\s*$/.test(beforeLast.words) ? last.pictures : [];
  const pattern = tail.includes("❓");
  const mixed = parts.flatMap((p) => ("pictures" in p ? p.pictures : []));
  // Pictures in the middle of a sentence are worth seeing too: "Which one goes with 👟?"
  const show = tail.length ? tail : mixed;
  const words = sentence(calm(tail.length ? parts.slice(0, -1).map((p) => ("words" in p ? p.words : ` ${sayPictures(p.pictures)} `)).join("") : preKSpeech(q.prompt)));
  // A pattern is learned by hearing it, so the row is read out with a pause for the gap.
  const row = pattern ? ` ${capital(tail.filter((p) => p !== "❓").map((p) => pictureName(p)?.one ?? "").join(", "))}. And then?` : "";
  const choices = q.choices.map((c, i) => choice(c, extra?.pictures?.[i]));
  return { words, spoken: `${words}${row}`, show, scenes: extra?.show ?? [], choices };
}

/** What to say, in order. Named answers follow the question so each can light up as it is heard. */
export function preKParts(q: PreKQuestion): string[] {
  const named = q.choices.every((c) => c.caption);
  return named ? [q.spoken, ...q.choices.map((c) => `${capital(calm(c.caption!))}.`)] : [q.spoken];
}
