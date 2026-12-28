// More picture records and result tables for science "observation" practice.
// Original classroom examples, not measurements from a real study. Evidence only: no answers in `observation`.
// Each activity: [grade, level, observation, [[question, [answer, ...wrong], why], ...]]
const ball = (label, color) => ({ label, values: [color], symbol: `${color.toLowerCase()}-ball` });
const day = (label, w) => ({ label, values: [w === "sun" ? "Sunny" : "Rainy"], symbol: w });
const table = (title, context, columns, rows) => ({ title, context, format: "table", columns, rows: rows.map(([label, ...values]) => ({ label, values })) });
const bars = (title, context, column, unit, scaleMax, rows) => ({ title, context, format: "bars", columns: [column], unit, scaleMax, rows: rows.map(([label, amount]) => ({ label, values: [`${amount} ${unit}`], amount })) });
const weather = (title, days) => ({ title, context: "A class looked outside at noon each day and made this picture record.", format: "weather", columns: ["Weather"], rows: days });
const objects = (title, balls) => ({ title, context: "Look closely at the color of each ball.", format: "objects", columns: ["Color"], rows: balls });

export const MORE_OBSERVATIONS = [
  ["K", 1, objects("Four balls on a rug", [ball("A", "Red"), ball("B", "Red"), ball("C", "Blue"), ball("D", "Red")]), [
    ["How many balls are red?", ["3", "1", "4"], "A, B, and D are red. That is 3."],
    ["Which ball is not like the others?", ["C", "A", "B"], "C is blue. The others are red."],
    ["How many balls are there in all?", ["4", "3", "5"], "Count them: A, B, C, D. That is 4."]]],
  ["K", 2, weather("A week in spring", [day("Monday", "rain"), day("Tuesday", "rain"), day("Wednesday", "sun"), day("Thursday", "rain"), day("Friday", "sun")]), [
    ["How many days were rainy?", ["3", "2", "5"], "It rained on Monday, Tuesday, and Thursday."],
    ["What was Friday like?", ["sunny", "rainy", "snowy"], "The picture for Friday shows the sun."],
    ["Which day was a good day for a picnic?", ["Wednesday", "Monday", "Thursday"], "It was sunny on Wednesday."]]],
  ["K", 2, table("What we saw at the pond", "A class sat by a pond and counted animals.", ["How many"], [["Ducks", "4"], ["Frogs", "2"], ["Turtles", "1"]]), [
    ["Which animal did they see the most?", ["ducks", "frogs", "turtles"], "4 is the biggest number."],
    ["How many frogs did they see?", ["2", "4", "1"], "The row for frogs says 2."],
    ["How many ducks and turtles did they see together?", ["5", "4", "3"], "4 and 1 make 5."]]],
  ["K", 3, table("Push the toy car", "Eli gave a toy car a push three times. He used blocks to see how far it went.", ["How far"], [["Small push", "2 blocks"], ["Big push", "8 blocks"], ["Medium push", "5 blocks"]]), [
    ["Which push made the car go farthest?", ["the big push", "the small push", "the medium push"], "The car went 8 blocks with the big push."],
    ["What can Eli say?", ["A bigger push moves it farther.", "A push stops the car.", "Every push is the same."], "The car went 2 blocks, then 5, then 8 as the push got bigger."]]],

  ["1", 2, table("Hot and cold spots", "A class held a hand over things in the sun and things in the shade at noon.", ["In the sun", "In the shade"], [["Slide", "Hot", "Cool"], ["Sand", "Hot", "Cool"], ["Bench", "Warm", "Cool"]]), [
    ["What was the slide like in the shade?", ["cool", "hot", "wet"], "Look across the row for the slide to the shade."],
    ["What do the results show?", ["The sun warms things.", "Shade makes things hot.", "Sand is always cool."], "Each thing was warmer in the sun than in the shade."],
    ["Which thing was warm, not hot, in the sun?", ["the bench", "the slide", "the sand"], "The table says that the bench was warm."]]],
  ["1", 2, table("Seeds in cups", "A class put three seeds on paper towels and looked after one week.", ["Water", "What happened"], [["Cup A", "Yes", "Sprouted"], ["Cup B", "No", "No change"], ["Cup C", "Yes", "Sprouted"]]), [
    ["Which seed did not sprout?", ["Cup B", "Cup A", "Cup C"], "There was no change in cup B."],
    ["What did the seeds need to sprout?", ["water", "a bigger cup", "a song"], "Only the seeds with water sprouted."],
    ["Cup D has no water. What will most likely happen?", ["no change", "It will sprout.", "It will turn to stone."], "The dry seed in cup B did not change, so this one most likely will not."]]],
  ["1", 3, table("Sun in the sky", "A class went out three times in one day and looked at the sun and at a pole.", ["Sun", "Shadow of the pole"], [["Morning", "Low", "Long"], ["Noon", "High", "Short"], ["Late afternoon", "Low", "Long"]]), [
    ["When was the shadow short?", ["noon", "morning", "late afternoon"], "The row for noon says short."],
    ["What was the sun like when the shadow was long?", ["low", "high", "gone"], "In the morning and late afternoon, the sun was low."],
    ["What pattern do you see?", ["High sun, short shadow", "High sun, long shadow", "The shadow never changes."], "The shadow was short when the sun was high."]]],
  ["1", 3, table("Sounds from rubber bands", "Ada plucked three rubber bands on a box.", ["How it looked", "Sound"], [["Thin band", "Shook very fast", "High"], ["Medium band", "Shook fast", "Middle"], ["Thick band", "Shook slowly", "Low"]]), [
    ["Which band made the low sound?", ["the thick band", "the thin band", "the medium band"], "The row for the thick band says low."],
    ["What did each band do when it made a sound?", ["It shook.", "It broke.", "It got wet."], "Each band shook back and forth."],
    ["Ada adds a band that is thicker than all of these. What sound will it most likely make?", ["a very low sound", "a very high sound", "no sound at all"], "The thicker the band, the lower the sound."]]],

  ["2", 2, table("Soil that holds water", "A class poured the same water on two kinds of soil and waited.", ["After 1 minute", "After 10 minutes"], [["Sand", "Damp", "Dry on top"], ["Clay", "Wet", "Wet"]]), [
    ["Which soil was still wet after 10 minutes?", ["clay", "sand", "both", "neither"], "The table says that the clay was still wet."],
    ["Which soil should you pick to stop water from soaking away?", ["clay", "sand", "It does not matter.", "Use no soil."], "Clay held the water the longest."],
    ["What did the class keep the same?", ["the amount of water", "the kind of soil", "how wet the soil stayed", "the color of the soil"], "They poured the same water on both."]]],
  ["2", 2, table("Animals in the schoolyard", "A class looked in three places for the same amount of time.", ["Ants", "Birds", "Worms"], [["Grass", "12", "3", "2"], ["Sidewalk", "8", "1", "0"], ["Under a log", "20", "0", "9"]]), [
    ["Where did the class find the most worms?", ["under a log", "in the grass", "on the sidewalk", "in a tree"], "They found 9 worms under a log."],
    ["How many ants were in the grass and on the sidewalk together?", ["20", "12", "8", "32"], "12 and 8 make 20."],
    ["Why might worms like it under a log?", ["It is dark and damp.", "It is hot and dry.", "It has birds.", "It is loud."], "Worms need to stay damp, and it is wet and dark under a log."]]],
  ["2", 3, bars("A rolling ball", "A class let the same ball go down the same ramp onto three floors.", "Distance", "cm", 200, [["Smooth tile", 180], ["Wood", 140], ["Thick rug", 40]]), [
    ["On which floor did the ball stop first?", ["the thick rug", "the smooth tile", "the wood", "It never stopped."], "The ball went only 40 cm on the rug."],
    ["How much farther did it roll on tile than on wood?", ["40 cm", "140 cm", "180 cm", "320 cm"], "180 take away 140 is 40."],
    ["Why did the rug slow the ball the most?", ["It is rough and rubs on the ball.", "It is a pretty color.", "It is colder.", "It pushes the ball."], "A rough floor rubs more, and that slows things down."]]],
  ["2", 3, table("A butterfly grows", "A class drew what they saw in a jar each week.", ["What we saw", "Did it eat?"], [["Week 1", "Tiny egg", "No"], ["Week 2", "Small caterpillar", "Yes"], ["Week 4", "Big caterpillar", "Yes"], ["Week 5", "Chrysalis", "No"], ["Week 7", "Butterfly", "Yes"]]), [
    ["What did the class see in week 5?", ["a chrysalis", "an egg", "a butterfly", "a big caterpillar"], "The row for week 5 says chrysalis."],
    ["In which weeks did it NOT eat?", ["weeks 1 and 5", "weeks 2 and 4", "weeks 4 and 7", "every week"], "It did not eat as an egg or as a chrysalis."],
    ["What did it do between week 2 and week 4?", ["It got bigger.", "It got wings.", "It went back in the egg.", "It stayed the same."], "It went from a small caterpillar to a big one."]]],
  ["2", 3, table("Mix and watch", "A class stirred four things into cups of water.", ["After stirring"], [["Salt", "Could not see it"], ["Sand", "Sank to the bottom"], ["Sugar", "Could not see it"], ["Oil", "Floated on top"]]), [
    ["Which two things dissolved in the water?", ["salt and sugar", "sand and oil", "salt and sand", "sugar and oil"], "When something dissolves, it spreads out so well that you can't see it."],
    ["Where did the oil go?", ["to the top", "to the bottom", "It dissolved.", "It turned to sand."], "The table says that the oil floated on top."],
    ["How could you tell that the salty water still has salt in it?", ["Let the water dry up and look.", "Stir it again.", "Add sand.", "Pour it in a tall cup."], "When the water goes away, the salt is left behind."]]],

  ["3", 2, table("Heat in the sun", "A class put four cloths in the sun for 30 minutes and measured each one.", ["Start", "End"], [["White", "70°F", "80°F"], ["Yellow", "70°F", "84°F"], ["Blue", "70°F", "95°F"], ["Black", "70°F", "104°F"]]), [
    ["Which cloth warmed up the most?", ["black", "white", "yellow", "blue"], "The black cloth went from 70°F to 104°F."],
    ["How many degrees did the white cloth warm up?", ["10", "70", "80", "34"], "80 take away 70 is 10."],
    ["What color hat would keep you coolest in the sun?", ["white", "black", "blue", "They are all the same."], "The white cloth warmed up the least."]]],
  ["3", 2, bars("Sugar and water", "A team timed how long one spoon of sugar took to dissolve.", "Time", "sec", 120, [["Cold water", 110], ["Warm water", 60], ["Hot water", 20]]), [
    ["In which water did sugar dissolve fastest?", ["hot", "warm", "cold", "all the same"], "It took only 20 seconds in hot water."],
    ["What was different in each test?", ["the temperature of the water", "the amount of sugar", "the kind of sugar", "the spoon"], "The team changed only how hot the water was."],
    ["What can the team say?", ["Hotter water dissolves sugar faster.", "Sugar will not dissolve in cold water.", "Sugar cools the water.", "Warm water works best."], "The time went down as the water got hotter."]]],
  ["3", 3, table("Four rocks", "A class tested four rocks from the creek.", ["Scratched by a nail?", "Grains", "Floats?"], [["Rock 1", "Yes", "Sandy", "No"], ["Rock 2", "No", "Shiny bits", "No"], ["Rock 3", "Yes", "Has a shell in it", "No"], ["Rock 4", "No", "Full of holes", "Yes"]]), [
    ["Which rock most likely began as mud or sand with a sea animal in it?", ["Rock 3", "Rock 1", "Rock 2", "Rock 4"], "A shell in the rock means that an animal was buried there."],
    ["Which rocks are softer than a nail?", ["Rocks 1 and 3", "Rocks 2 and 4", "Rocks 1 and 2", "Rocks 3 and 4"], "A nail can scratch rocks that are softer than it is."],
    ["Why might Rock 4 float?", ["Its holes hold air.", "It is the hardest.", "It is made of wood.", "It is wet."], "Air in the holes makes the rock light for its size."]]],
  ["3", 3, table("Plants in boxes", "A team put the same kind of plant in three boxes for a week.", ["Where the hole was", "What the plant did"], [["Box 1", "Left side", "Bent left"], ["Box 2", "Right side", "Bent right"], ["Box 3", "Top", "Grew straight up"]]), [
    ["Which way did the plant in Box 2 bend?", ["right", "left", "straight up", "down"], "The hole was on the right, and the plant bent right."],
    ["What do the results show?", ["Plants grow toward light.", "Plants grow away from light.", "Boxes push plants over.", "Plants do not need light."], "Each plant grew toward the hole, where the light came in."],
    ["The team makes a hole in the back of Box 4. What will the plant do?", ["bend to the back", "bend to the front", "grow straight up", "stop growing"], "The plants in the other boxes grew toward the hole."]]],

  ["4", 2, table("Where the ice melted", "A team put the same ice cube on four plates of the same size.", ["Time to melt"], [["Metal", "4 min"], ["Glass", "11 min"], ["Plastic", "18 min"], ["Wood", "22 min"]]), [
    ["Which plate moved heat into the ice the fastest?", ["metal", "glass", "plastic", "wood"], "The ice on metal melted in just 4 minutes."],
    ["Which plate is the best insulator?", ["wood", "metal", "glass", "plastic"], "An insulator slows down heat. The ice on wood lasted the longest."],
    ["How much longer did the ice last on plastic than on glass?", ["7 minutes", "18 minutes", "11 minutes", "29 minutes"], "18 take away 11 is 7."]]],
  ["4", 2, table("Moon journal", "A student looked at the moon every few nights.", ["What it looked like"], [["June 1", "Thin sliver on the right"], ["June 6", "Right half lit"], ["June 13", "Full circle"], ["June 20", "Left half lit"]]), [
    ["On which night was the moon full?", ["June 13", "June 1", "June 6", "June 20"], "The moon was a full circle on June 13."],
    ["What was the lit part doing from June 1 to June 13?", ["getting bigger", "getting smaller", "staying the same", "moving to the left only"], "It went from a sliver to half to full."],
    ["What would the student most likely see about June 27?", ["almost no moon", "a full moon", "the right half lit", "two moons"], "After the left half is lit, about a week goes by until the new moon."]]],
  ["4", 3, bars("Climbing the ramp", "A team pulled the same toy up ramps to the same shelf and measured the pull.", "Pull needed", "units", 60, [["Straight up", 50], ["Steep ramp", 35], ["Long ramp", 15]]), [
    ["Which way needed the least pull?", ["the long ramp", "the steep ramp", "straight up", "all the same"], "The long ramp needed only 15 units."],
    ["What is the trade-off of using the long ramp?", ["You must pull the toy farther.", "You must pull much harder.", "The toy gets heavier.", "The shelf gets higher."], "A long ramp takes less pull, but the toy travels a longer way."],
    ["How much less pull did the long ramp need than going straight up?", ["35 units", "15 units", "50 units", "65 units"], "50 take away 15 is 35."]]],
  ["4", 3, table("Beetles on two trees", "Scientists counted green and brown beetles on two kinds of trees.", ["Green beetles", "Brown beetles"], [["Trees with green leaves and stems", "45", "10"], ["Trees with brown bark", "8", "52"]]), [
    ["Where were most of the brown beetles?", ["on trees with brown bark", "on trees with green stems", "on the ground", "on both the same"], "52 brown beetles were on the brown bark."],
    ["Which idea best explains the results?", ["Beetles that blend in are eaten less.", "Birds can't see green.", "Brown beetles are bigger.", "Trees paint the beetles."], "It is hard for a bird to find a beetle that matches the tree."],
    ["A green tree loses its leaves and turns brown. What would most likely happen to its green beetles?", ["Birds would find them more easily.", "They would hide better.", "They would turn into leaves.", "Nothing would change."], "Green beetles stand out on a brown tree."]]],

  ["5", 2, table("Planets close to the sun", "A class looked up facts about the four planets nearest the sun.", ["One trip around the sun", "Moons"], [["Mercury", "88 days", "0"], ["Venus", "225 days", "0"], ["Earth", "365 days", "1"], ["Mars", "687 days", "2"]]), [
    ["Which planet takes the longest to go around the sun?", ["Mars", "Earth", "Venus", "Mercury"], "Mars takes 687 days."],
    ["What pattern does the table show?", ["Planets farther from the sun take longer to go around.", "Planets with moons go faster.", "All years are the same length.", "Planets near the sun have more moons."], "The time goes up from Mercury to Mars."],
    ["Jupiter is farther out than Mars. What can you predict about its year?", ["It is longer than 687 days.", "It is shorter than 88 days.", "It is the same as Earth's.", "It has no year."], "The pattern shows that years get longer as planets get farther from the sun."]]],
  ["5", 2, table("Four changes", "A team mixed or changed four things and wrote what they saw.", ["What happened"], [["Ice in a pan", "Became liquid water"], ["Vinegar and baking soda", "Made bubbles of gas"], ["Paper", "Cut into strips"], ["Steel wool in water", "Turned orange after 3 days"]]), [
    ["Which two made something new?", ["vinegar with baking soda, and steel wool", "ice and paper", "ice and steel wool", "paper and vinegar"], "New gas and orange rust are signs of a chemical change."],
    ["What kind of change was cutting the paper?", ["a physical change", "a chemical change", "a change of state", "not a change"], "The strips are still paper."],
    ["What is the clue that vinegar and baking soda made a new material?", ["bubbles of gas", "They were in a cup.", "The team stirred.", "The cup was clear."], "Gas that was not there before is a sign of a new material."]]],
  ["5", 3, bars("Speed of a cart", "A team pushed carts with the same force and measured the speed.", "Speed", "cm/s", 120, [["Empty cart", 100], ["1 brick", 60], ["2 bricks", 40]]), [
    ["What did the team change?", ["the mass of the cart", "the force of the push", "the floor", "the kind of cart"], "They added bricks but kept the push the same."],
    ["What do the results show?", ["More mass means less speed for the same push.", "More mass means more speed.", "Mass does not matter.", "Bricks push the cart."], "The speed went from 100 to 60 to 40 as bricks were added."],
    ["The team wants 2 bricks to go as fast as the empty cart. What should they do?", ["push harder", "push more softly", "add a brick", "use a rougher floor"], "A heavier cart needs more force to reach the same speed."]]],
  ["5", 3, table("Water in the air", "A class set out a dish with 100 mL of water in four places for one day.", ["Water left"], [["Sunny and windy", "40 mL"], ["Sunny and still", "65 mL"], ["Shady and windy", "75 mL"], ["Shady and still", "90 mL"]]), [
    ["Where did the most water evaporate?", ["sunny and windy", "sunny and still", "shady and windy", "shady and still"], "Only 40 mL was left, so 60 mL evaporated."],
    ["Which two dishes should you compare to see what wind does?", ["sunny and windy with sunny and still", "sunny and windy with shady and still", "sunny and still with shady and windy", "shady and still with itself"], "A fair test changes just one thing. Here, only the wind is different."],
    ["How much water evaporated in the shady, still place?", ["10 mL", "90 mL", "100 mL", "25 mL"], "100 take away 90 is 10."]]],
];
