// More Pre-K questions for the shortest topics. Three answers, all pictures, nothing to read.
import { many, row } from "../prek-upgrade/row.mjs";

const out = [];
const set = (subject, skill, rows) => rows.forEach(([level, ask, e, wrong, why]) => out.push(row(subject, skill, level, ask, [e, ...wrong], why)));

set("science", "PK.healthy", [
  [1, "Which one is a healthy snack?", "🍎", ["🍭", "🍩"], "An apple is good for your body."],
  [1, "What do you use to dry off or clean up a spill?", "🧻", ["🪥", "🍪"], "Paper soaks up the water."],
  [1, "Which one do you use to wash your hair?", "🚿", ["🛝", "📺"], "The water in the shower rinses your hair."],
  [2, "Which one is a drink that helps your bones grow strong?", "🥛", ["🍬", "🍟"], "Milk helps your bones and teeth."],
  [2, "What keeps the sun out of your eyes?", "🕶️", ["🧤", "🧦"], "Sunglasses keep bright light out of your eyes."],
  [2, "You are hungry. Which one is the best thing to eat?", "🥪", ["🖍️", "🧼"], "A sandwich is food. Crayons and soap are not food."],
  [2, "Where do you put your trash?", "🗑️", ["🛏️", "🎒"], "Trash goes in the trash can."],
  [2, "What do you do to get strong legs?", "🚶", ["😴", "📺"], "Walking helps your legs get strong."],
  [2, "Who checks your teeth and your body to keep you well?", "👩‍⚕️", ["👨‍🌾", "👩‍🚀"], "A doctor helps keep you well."],
  [3, "You have been running and you feel hot. What should you do?", "🚰", ["🧥", "🧣"], "Drink water and rest when you are hot."],
  [3, "Which one tells you if you have a fever?", "🌡️", ["🔭", "⏰"], "A thermometer tells how warm your body is."],
  [3, "You are going to cross the street. What do you hold?", "✋", ["🎈", "🍦"], "Hold a grown-up's hand to cross the street."],
]);
set("reading", "PK.feelings", [
  [1, "Tap the laughing face.", "😂", ["😢", "😡"], "That face is laughing."],
  [1, "Tap the face that is crying.", "😭", ["😊", "😮"], "That face is crying. It has big tears."],
  [2, "You hear a very loud thunder boom. How might you feel?", "😱", ["😴", "😋"], "Loud thunder can feel scary. Stay close to a grown-up."],
  [2, "Someone tells a funny joke. What do you do?", "😂", ["😭", "🤒"], "Funny jokes make you laugh."],
  [2, "You smell cookies, and it is time for a snack. How do you feel?", "😋", ["😱", "😡"], "You feel hungry for a snack."],
  [2, "You jump out from behind the door and say boo! How does your friend look?", "😮", ["😴", "🤒"], "Your friend is surprised!"],
  [2, "You can't find your teddy bear. How might you feel?", "😢", ["😂", "😋"], "You may feel sad. A grown-up can help you look."],
  [2, "It is snowing and you have no coat. Which face are you?", "🥶", ["🥵", "😋"], "Brr! You feel cold."],
  [2, "It is a very hot day in the sun. Which face are you?", "🥵", ["🥶", "😱"], "Whew! You feel hot."],
  [3, "You knock over your friend's blocks. How might your friend feel?", "😡", ["😊", "😋"], "Your friend may feel mad. Say sorry and help build it again."],
  [3, "A new friend is shy and stands alone. What can you do?", "👋", ["😡", "🚪"], "Wave and say hello."],
  [3, "Your friend shares a toy with you. How does that make you feel?", "😊", ["😡", "😱"], "Sharing makes friends feel happy."],
]);
set("science", "PK.touch", [
  [1, "Which one feels wet?", "💧", ["🧸", "📕"], "Water is wet."],
  [1, "Which one is hot to drink?", "☕", ["🥛", "🧃"], "A hot drink is hot. Let it cool."],
  [1, "Which one is cold to eat?", "🍦", ["🍞", "🥨"], "Ice cream is cold."],
  [2, "Which one is smooth and round?", "🥚", ["🌵", "🌲"], "An egg is smooth and round."],
  [2, "Which one is soft to sleep on?", "🛏️", ["🪨", "🧱"], "A bed is soft."],
  [2, "Which one makes a ding, dong sound?", "🔔", ["🧦", "🍎"], "A bell goes ding, dong."],
  [2, "Which one is sharp? Let a grown-up use it.", "✂️", ["🧸", "🎈"], "Scissors are sharp. Be careful."],
  [2, "Which one is light and floats in the air?", "🎈", ["🪨", "🔨"], "A balloon is very light."],
  [2, "Which one is heavy?", "🐘", ["🪶", "🍃"], "An elephant is very heavy."],
  [3, "Which one smells nice in the garden?", "🌹", ["🪨", "🪣"], "A rose smells nice."],
  [3, "Which one can you squeeze water out of?", "🧽", ["🔑", "🧱"], "A sponge soaks up water, and you can squeeze it out."],
  [3, "Which one is bumpy to walk on?", "🐚", ["🛏️", "🛋️"], "Shells are hard and bumpy under your feet."],
]);
set("science", "PK.nature", [
  [1, "Which one is a flower?", "🌷", ["🚗", "🧦"], "That is a flower."],
  [1, "Which one can you pick from a plant and eat?", "🍓", ["⚽", "🔑"], "Strawberries grow on plants."],
  [2, "Which one lives in a tree and says tweet, tweet?", "🐦", ["🐟", "🐄"], "Birds sit in trees and sing."],
  [2, "What falls from the trees in the fall?", "🍂", ["🧦", "⭐"], "Leaves fall from the trees."],
  [2, "Which one grows under the ground?", "🥕", ["🍎", "🍌"], "We eat the root of a carrot, and it grows in the ground."],
  [2, "What helps a plant grow big?", "☀️", ["🌃", "📺"], "Plants need light from the sun."],
  [2, "Which one lives in the garden and makes honey?", "🐝", ["🐘", "🐧"], "Bees visit flowers and make honey."],
  [2, "Where do you find sand and waves?", "🏖️", ["🏫", "🌳"], "There are sand and waves at the beach."],
  [3, "What did a bird build for its eggs?", "🪺", ["🏠", "🛏️"], "A nest keeps the eggs safe."],
  [3, "The sun comes out after the rain. What might you see?", "🌈", ["⛄", "🌙"], "Sun and rain can make a rainbow."],
  [3, "Which one grows in the hot, dry desert?", "🌵", ["🌷", "🍄"], "A cactus can live with very little water."],
  [3, "What will melt in the warm sun?", "⛄", ["🪨", "🌳"], "A snowman is made of snow, so it melts."],
]);
set("science", "PK.go", [
  [1, "Which one do you ride with your feet on the pedals?", "🚲", ["🚌", "✈️"], "You push the pedals with your feet."],
  [1, "Which one says beep, beep?", "🚗", ["⛵", "🐑"], "A car goes beep, beep."],
  [1, "Which one has a big blade on top that spins to fly?", "🚁", ["🚂", "🚗"], "A helicopter has a blade on top that spins."],
  [2, "Which one is a very big boat?", "🚢", ["🛴", "🚕"], "A ship is a very big boat."],
  [2, "Which one brings police officers to help?", "🚓", ["🚜", "🛶"], "Police officers ride in a police car."],
  [2, "What tells cars to stop and go?", "🚦", ["🌳", "🔔"], "Red means stop and green means go."],
  [2, "Who fixes cars?", "👩‍🔧", ["👩‍🍳", "👩‍🎨"], "A mechanic fixes cars."],
  [2, "Who flies the airplane?", "👩‍✈️", ["👨‍🌾", "👷"], "A pilot flies the airplane."],
  [2, "Who helps keep people safe and drives a police car?", "👮", ["👨‍🍳", "👩‍🎨"], "A police officer helps keep people safe."],
  [3, "Which one do you paddle?", "🛶", ["🚂", "🚕"], "You use a paddle to move a canoe."],
  [3, "What does a car roll on?", "🛞", ["🪑", "🥄"], "A car rolls on wheels."],
  [3, "Who paints pictures?", "👩‍🎨", ["👮", "👩‍🚒"], "An artist paints pictures."],
]);
set("science", "PK.body", [
  [1, "Tap the mouth.", "👄", ["👂", "🦶"], "That is a mouth."],
  [1, "Tap the leg.", "🦵", ["👃", "👂"], "That is a leg."],
  [2, "What do you use to kick a ball?", "🦶", ["👂", "👃"], "You kick with your foot."],
  [2, "Where do glasses go?", "👀", ["🦶", "✋"], "Glasses go over your eyes."],
  [2, "What do you clap with?", "🖐️", ["👅", "👂"], "You clap with your hands."],
  [3, "What do you point with?", "👆", ["👃", "🦵"], "You point with your finger."],
]);

const PLACE = { on: "on", under: "under", in: "in", beside: "next to", above: "above" };
[["🐮", "box", "in", ["on", "beside"]], ["🐵", "table", "on", ["under", "above"]], ["🐰", "table", "under", ["on", "above"]], ["🦆", "box", "on", ["in", "beside"]], ["🐸", "box", "beside", ["in", "on"]], ["🎈", "table", "above", ["on", "under"]], ["🍎", "table", "on", ["under", "above"]], ["🐥", "box", "in", ["on", "beside"]], ["🐷", "box", "beside", ["on", "in"]], ["🦋", "table", "above", ["on", "under"]], ["⚽", "table", "under", ["on", "above"]], ["🐼", "table", "under", ["on", "above"]], ["🎁", "box", "beside", ["in", "on"]], ["🐭", "box", "on", ["in", "beside"]]]
  .forEach(([e, thing, where, wrong]) => {
    const say = (w) => `${many(e, 1)} ${PLACE[w]} the ${thing}`, all = [where, ...wrong];
    out.push(row("math", "PK.where", ["beside", "above"].includes(where) ? 3 : 2, `Where is the ${many(e, 1)}? Tap the ${say(where)}.`, all.map(say), `The ${many(e, 1)} is ${PLACE[where]} the ${thing}.`, { pictures: all.map((w) => `${w}:${e}:${thing}`) }));
  });

export const BIGGER_PREK = out;
