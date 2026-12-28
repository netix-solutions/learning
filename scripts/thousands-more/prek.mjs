// More Pre-K questions for the topics with the fewest. Three answers, all pictures, nothing to read.
import { row } from "../prek-upgrade/row.mjs";

const out = [];
const set = (subject, skill, rows) => rows.forEach(([level, ask, e, wrong, why]) => out.push(row(subject, skill, level, ask, [e, ...wrong], why)));

set("science", "PK.weather", [
  [1, "Which one falls from a rain cloud?", "💧", ["🍎", "🧦"], "Drops of rain fall from clouds."],
  [1, "Tap the sun.", "☀️", ["🌙", "⛄"], "That is the sun. It is bright and warm."],
  [1, "Tap the cloud.", "☁️", ["🌳", "⭐"], "That is a cloud."],
  [2, "It is raining. What do you hold over your head?", "☂️", ["🪁", "🥄"], "An umbrella keeps you dry."],
  [2, "The wind is blowing. What can you fly?", "🪁", ["⛄", "🛁"], "Wind lifts a kite up high."],
  [2, "It is raining. What do you wear on your feet?", "🥾", ["🧤", "👒"], "Boots keep your feet dry."],
  [2, "It is cold outside. What do you wear around your neck?", "🧣", ["🩳", "🕶️"], "A scarf keeps your neck warm."],
  [2, "Lots of snow is on the ground. What can you make?", "⛄", ["🏖️", "🌻"], "You can make a snowman."],
  [3, "It is a very hot day. Which one helps you cool off?", "🍉", ["🧣", "🧥"], "Cold, juicy watermelon helps you cool off."],
  [3, "The puddle is hard and slippery. What did the cold make?", "🧊", ["🔥", "🌻"], "Cold weather turns water to ice."],
]);
set("reading", "PK.feelings", [
  [1, "Tap the mad face.", "😡", ["😂", "😴"], "That face is mad."],
  [1, "Tap the sleepy face.", "😴", ["😂", "😮"], "That face is asleep."],
  [2, "It is your birthday! How do you feel?", "😊", ["😡", "🤒"], "Birthdays make us happy."],
  [2, "Your tummy hurts. Which face are you?", "🤒", ["😂", "😋"], "You feel sick. Tell a grown-up."],
  [2, "You stayed up very late. Which face are you?", "😴", ["😡", "😮"], "You feel sleepy when you stay up late."],
  [2, "Someone took your toy. How might you feel?", "😡", ["😂", "😴"], "You may feel mad. Use your words and ask for it back."],
  [3, "Your friend fell down and is crying. What can you do?", "🤗", ["😂", "🚪"], "A hug can help. You can call a grown-up, too."],
  [3, "Your sister worked hard and won a prize. What can you do?", "👏", ["😭", "😡"], "Clap for her!"],
]);
set("science", "PK.healthy", [
  [1, "What do you use to brush your teeth?", "🪥", ["🥄", "🖍️"], "A toothbrush cleans your teeth."],
  [1, "What do you use to wash your hands?", "🧼", ["🍪", "🧸"], "Soap washes the germs away."],
  [2, "What do you wear on your head when you ride a bike?", "⛑️", ["🧦", "🎈"], "A helmet keeps your head safe."],
  [2, "Which one is good to eat for lunch?", "🥗", ["🍭", "🧽"], "A salad has lots of good vegetables."],
  [2, "What do you do when it is bedtime?", "😴", ["🏃", "🚲"], "Sleep helps you grow."],
  [2, "Which one is a vegetable?", "🥦", ["🍩", "🍬"], "Broccoli is a vegetable. It is good for you."],
  [3, "You have to sneeze. What do you use?", "🧻", ["🎩", "🥣"], "Sneeze into a tissue, and then wash your hands."],
  [3, "You see a hot stove. Who should touch it?", "👩‍🍳", ["👶", "🐱"], "Only a grown-up cook should touch a hot stove."],
]);
set("science", "PK.go", [
  [1, "Which one flies high in the sky?", "✈️", ["🚂", "🚲"], "An airplane flies in the sky."],
  [1, "Which one floats on the water?", "⛵", ["🚗", "🚜"], "A sailboat floats on the water."],
  [2, "Which one takes many kids to school?", "🚌", ["🚀", "🛶"], "A school bus takes kids to school."],
  [2, "There is a fire! Which one comes to help?", "🚒", ["🚜", "🚲"], "A fire truck comes to help put out the fire."],
  [2, "Someone is hurt. Which one comes to help?", "🚑", ["🚂", "⛵"], "An ambulance takes people to the hospital."],
  [2, "Which one goes to space?", "🚀", ["🚕", "🚢"], "A rocket goes up to space."],
  [2, "Who puts out fires?", "👩‍🚒", ["👩‍🍳", "👩‍🎨"], "A firefighter puts out fires."],
  [2, "Who helps you learn at school?", "👩‍🏫", ["👷", "👩‍✈️"], "A teacher helps you learn."],
  [2, "Who feeds the cows and pigs?", "👨‍🌾", ["👩‍🚀", "👮"], "A farmer feeds the animals on the farm."],
  [3, "Which one has just two wheels?", "🚲", ["🚗", "🚌"], "A bike has two wheels."],
  [3, "Which one needs wind to go?", "⛵", ["🚂", "🚕"], "Wind pushes the sail of a sailboat."],
  [3, "Who goes to space?", "👩‍🚀", ["👨‍🌾", "👨‍🍳"], "An astronaut goes to space."],
]);
set("science", "PK.nature", [
  [1, "Which one is a tree?", "🌳", ["🐟", "🚗"], "That is a tree."],
  [1, "Which one is alive and swims?", "🐟", ["🪨", "⛵"], "A fish is alive. It swims in the water."],
  [2, "Where does a fish live?", "🌊", ["🌳", "🛏️"], "Fish live in the water."],
  [2, "Which one grows on a tree?", "🍎", ["🥕", "🧦"], "Apples grow on trees."],
  [2, "Which one can turn into a butterfly?", "🐛", ["🐟", "🐸"], "A caterpillar grows up and turns into a butterfly."],
  [2, "What comes out of an egg?", "🐥", ["🐶", "🐮"], "A chick hatches from an egg."],
  [2, "Which one spins a web?", "🕷️", ["🐝", "🐸"], "A spider spins a web."],
  [2, "Which one has a shell on its back?", "🐢", ["🐰", "🐦"], "A turtle has a shell on its back."],
  [3, "What does a thirsty plant need?", "💧", ["🍕", "🧸"], "A plant needs water."],
  [3, "Which one is very, very slow?", "🐌", ["🐎", "🐰"], "A snail moves very slowly."],
]);
set("science", "PK.touch", [
  [1, "Which one is hot?", "🔥", ["🧊", "🥛"], "Fire is very hot. Never touch it."],
  [1, "Which one is wet?", "💧", ["🪨", "🧸"], "Water is wet."],
  [2, "Which one feels hard?", "🪨", ["🧸", "🧦"], "A rock is hard."],
  [2, "Which one is loud?", "🥁", ["🪶", "🧦"], "A drum is loud. Boom, boom!"],
  [2, "Which one is quiet?", "🐌", ["🎺", "🥁"], "A snail does not make a sound that you can hear."],
  [2, "Which one is sticky?", "🍯", ["🪨", "🔑"], "Honey is sticky."],
  [2, "Which one tastes sour?", "🍋", ["🍪", "🍞"], "A lemon is sour."],
  [2, "Which one smells sweet?", "🌹", ["🧦", "🪨"], "A rose smells sweet."],
  [3, "Which one keeps you warm and is soft?", "🧣", ["🧊", "🪨"], "A scarf is soft and warm."],
  [3, "Which one breaks if you drop it?", "🥚", ["🧸", "🧦"], "An egg can crack if you drop it."],
]);
set("science", "PK.body", [
  [1, "Tap the ear.", "👂", ["👃", "🦵"], "That is an ear."],
  [1, "Tap the nose.", "👃", ["👄", "🖐️"], "That is a nose."],
  [2, "What do you hear music with?", "👂", ["🦶", "👃"], "You hear with your ears."],
  [2, "What do you see a rainbow with?", "👁️", ["👂", "🦵"], "You see with your eyes."],
  [2, "What do you smell a flower with?", "👃", ["👂", "🦶"], "You smell with your nose."],
  [2, "Where does a shoe go?", "🦶", ["🖐️", "👂"], "A shoe goes on your foot."],
  [2, "Where does a glove go?", "🖐️", ["🦶", "👃"], "A glove goes on your hand."],
  [3, "What do you bite an apple with?", "🦷", ["👂", "🦵"], "You bite with your teeth."],
]);
set("reading", "PK.stories", [
  [1, "Lily has a red balloon. She lets go. Up, up, up! What went up?", "🎈", ["🐟", "👟"], "Lily let go of the balloon, and it went up."],
  [1, "Ben hugs his teddy bear and goes to sleep. What does Ben hug?", "🧸", ["🚗", "🍌"], "Ben hugs his teddy bear."],
  [1, "A cat sees a mouse. The mouse runs away. Who runs away?", "🐭", ["🐱", "🐶"], "The mouse runs away from the cat."],
  [2, "Ana puts on her boots and gets her umbrella. What is it like outside?", "🌧️", ["☀️", "🌙"], "Boots and an umbrella are for rain."],
  [2, "Dad mixes eggs and flour. He puts the pan in the oven. What is Dad making?", "🎂", ["🧦", "🚲"], "Dad is baking a cake."],
  [2, "Owl sleeps all day. She wakes up when the moon comes out. When does Owl wake up?", "🌙", ["☀️", "🌈"], "Owl wakes up at night."],
  [2, "Bear eats some honey. His paws get all sticky. What did Bear eat?", "🍯", ["🥕", "🍕"], "Bear ate honey."],
  [2, "First, Max puts on his socks. Next, he needs something else for his feet. What is next?", "👟", ["🎩", "🧤"], "Shoes go on after socks."],
  [2, "Bunny is hungry. She hops to the garden. Crunch! What does Bunny eat?", "🥕", ["🍕", "🧀"], "Bunny eats a crunchy carrot."],
  [3, "Sam built a tall tower. The dog wagged its tail. Crash! Who made it fall?", "🐶", ["🐟", "🐦"], "The dog's tail hit the tower."],
  [3, "Kim gave half of her cookie to Lee. Now Lee is smiling. How does Lee feel?", "😊", ["😡", "😱"], "Lee is happy because Kim shared."],
  [3, "Duck lost her egg. She looked in the grass. She looked by the pond. There it was, in the nest! Where was the egg?", "🪺", ["🌳", "🌊"], "The egg was in the nest."],
]);
set("math", "PK.sort", [
  [1, "Which one is a fruit?", "🍌", ["🚗", "🧦"], "A banana is a fruit."],
  [1, "Which one is a toy?", "🧸", ["🌳", "🥦"], "A teddy bear is a toy."],
  [2, "Which one is not food?", "🔑", ["🍞", "🍎"], "A key is not food."],
  [2, "Which one is not an animal?", "🚗", ["🐶", "🐱"], "A car is not an animal."],
  [2, "Which one do you wear?", "👕", ["🍕", "🪑"], "You wear a shirt."],
  [2, "Which one makes music?", "🎸", ["🥄", "🧦"], "A guitar makes music."],
  [2, "Which one goes in the kitchen?", "🥄", ["🌳", "🚌"], "A spoon goes in the kitchen."],
  [2, "Which one goes with rain?", "☂️", ["🕶️", "🏖️"], "You use an umbrella in the rain."],
  [3, "Dog, cat, and what else? Which one is a pet, too?", "🐹", ["🦁", "🐘"], "A hamster can be a pet, like a dog or a cat."],
  [3, "Which two go together?", "👟🧦", ["👟🍕", "🧦🚗"], "Shoes and socks go together on your feet."],
  [3, "Which one does not have legs?", "🐍", ["🐶", "🐄"], "A snake has no legs."],
]);
set("math", "PK.patterns", [
  ["🍎🍌", 1], ["🐶🐱", 1], ["⭐🌙", 1], ["🚗🚌", 2], ["🌸🌻", 2], ["🐟🐢", 2], ["🎈🎁", 2], ["🔴🔵", 2],
].flatMap(([pair, level]) => {
  const [x, y] = [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(pair)].map((s) => s.segment);
  return [[level + (level === 2 ? 1 : 0), `What comes next? ${level === 1 ? x + y + x : x + y + y + x + y}❓`, y, [x, "🧦"], level === 1 ? "The pictures take turns. Say them out loud to hear what is next." : "Say the pictures out loud. One, and then two that match."]];
}));
set("math", "PK.match", [
  ["🐘", "🐰", "🐢"], ["🌳", "🌵", "🌷"], ["🚲", "🚗", "🚌"], ["☂️", "🎈", "🪁"], ["🐟", "🐦", "🐝"], ["🍌", "🍎", "🍓"], ["👟", "🧦", "👕"], ["⭐", "🌙", "☀️"], ["🍕", "🍪", "🥕"], ["🦆", "🐥", "🐧"],
].map(([e, ...wrong], i) => [i < 5 ? 1 : 2, `Find the one that is the same as this. ${e}`, e, wrong, "Those two pictures are the same."]));

const twin = (e) => out.push(row("math", "PK.match", 3, "Look at the shadow. What made it?", e, "Look at the edges of the shadow. They match.", { show: [`shadow:${e[0]}`] }));
[["🐘", "🐰", "🐟"], ["🚲", "🚗", "⛵"], ["🌳", "⭐", "🍌"], ["🐢", "🐦", "🐍"], ["🔑", "🥄", "🎈"], ["🦒", "🐷", "🐢"]].forEach(twin);
export const PREK_MORE = out;
