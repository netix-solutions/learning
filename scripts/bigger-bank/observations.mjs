// More picture records and result tables for science "observation" practice.
// Original classroom examples, not measurements from a real study. Evidence only: no answers in `observation`.
// Each activity: [grade, level, observation, [[question, [answer, ...wrong], why], ...]]
const ball = (label, color) => ({ label, values: [color], symbol: `${color.toLowerCase()}-ball` });
const day = (label, w) => ({ label, values: [w === "sun" ? "Sunny" : "Rainy"], symbol: w });
const table = (title, context, columns, rows) => ({ title, context, format: "table", columns, rows: rows.map(([label, ...values]) => ({ label, values })) });
const bars = (title, context, column, unit, scaleMax, rows) => ({ title, context, format: "bars", columns: [column], unit, scaleMax, rows: rows.map(([label, amount]) => ({ label, values: [`${amount} ${unit}`], amount })) });
const weather = (title, days) => ({ title, context: "A class looked outside at noon each day and made this picture record.", format: "weather", columns: ["Weather"], rows: days });
const objects = (title, balls) => ({ title, context: "Look closely at the color of each ball.", format: "objects", columns: ["Color"], rows: balls });

export const OBSERVATIONS = [
  ["K", 1, objects("Balls in a row", [ball("A", "Blue"), ball("B", "Red"), ball("C", "Blue"), ball("D", "Blue")]), [
    ["How many balls are blue?", ["3", "1", "4"], "A, C, and D are blue. That is 3."],
    ["Which ball is red?", ["B", "A", "D"], "B is the only red ball."],
    ["Are there more red balls or more blue balls?", ["more blue", "more red", "the same"], "There are 3 blue balls and 1 red ball."]]],
  ["K", 1, objects("Red and blue balls", [ball("A", "Red"), ball("B", "Blue"), ball("C", "Red"), ball("D", "Blue")]), [
    ["The colors make a pattern. What color comes next?", ["red", "blue", "green"], "The pattern goes red, blue, red, blue. Red comes next."],
    ["How many balls are red?", ["2", "1", "4"], "A and C are red. That is 2."],
    ["Which ball looks just like A?", ["C", "B", "D"], "A and C are both red."]]],
  ["K", 1, weather("Three days of weather", [day("Monday", "sun"), day("Tuesday", "sun"), day("Wednesday", "rain")]), [
    ["Which day was rainy?", ["Wednesday", "Monday", "Tuesday"], "The rain picture is on Wednesday."],
    ["How many days were sunny?", ["2", "1", "3"], "Monday and Tuesday were sunny. That is 2."],
    ["On which day would you need an umbrella?", ["Wednesday", "Tuesday", "Monday"], "Wednesday was rainy."]]],
  ["K", 2, objects("Sort the balls", [ball("A", "Red"), ball("B", "Red"), ball("C", "Blue"), ball("D", "Red"), ball("E", "Blue")]), [
    ["You put the blue balls in a box. Which ones go in?", ["C and E", "A and B", "B and D"], "C and E are the blue balls."],
    ["How many balls are left if you take the blue ones away?", ["3", "2", "5"], "A, B, and D are left. That is 3."],
    ["How many more red balls than blue balls are there?", ["1", "2", "3"], "There are 3 red and 2 blue, so there is 1 more red."]]],
  ["1", 1, weather("Another weather week", [day("Monday", "rain"), day("Tuesday", "rain"), day("Wednesday", "sun"), day("Thursday", "sun"), day("Friday", "sun")]), [
    ["How many days were sunny at noon?", ["3", "2", "5"], "Wednesday, Thursday, and Friday were sunny. That is 3."],
    ["When did the weather change from rain to sun?", ["Wednesday", "Tuesday", "Friday"], "It was rainy on Tuesday and sunny on Wednesday."],
    ["Which day would be best to jump in puddles?", ["Tuesday", "Thursday", "Friday"], "It rained on Tuesday, so there would be puddles."]]],
  ["1", 2, table("Watching a bean grow", "A class planted a bean and used cubes to measure it once a week.", ["Height"], [["Week 1", "0 cubes"], ["Week 2", "2 cubes"], ["Week 3", "5 cubes"], ["Week 4", "9 cubes"]]), [
    ["When did the class first see the bean above the soil?", ["Week 2", "Week 1", "Week 4"], "It was 0 cubes tall in week 1 and 2 cubes tall in week 2."],
    ["How tall was the bean in week 3?", ["5 cubes", "2 cubes", "9 cubes"], "The row for week 3 says 5 cubes."],
    ["What happened to the bean over time?", ["It got taller.", "It got shorter.", "It stayed the same."], "The heights go up each week."]]],
  ["1", 2, table("Things in the water tub", "A class put each thing in a tub of water and watched.", ["What it did"], [["Cork", "Floated"], ["Rock", "Sank"], ["Leaf", "Floated"], ["Key", "Sank"]]), [
    ["Which two things sank?", ["rock and key", "cork and leaf", "leaf and key"], "The rock and the key went to the bottom."],
    ["What did the cork do?", ["It floated.", "It sank.", "It melted."], "The row for the cork says that it floated."],
    ["How did the class find out?", ["They tried it and watched.", "They guessed.", "They asked a friend."], "They put each thing in water and looked at what it did."]]],
  ["1", 2, table("Birds at the feeder", "A class counted the birds at the feeder each morning.", ["Birds"], [["Monday", "4"], ["Tuesday", "6"], ["Wednesday", "3"], ["Thursday", "8"]]), [
    ["Which day had the most birds?", ["Thursday", "Tuesday", "Monday"], "8 is the biggest number, and it is on Thursday."],
    ["How many more birds came on Tuesday than on Monday?", ["2", "4", "6"], "6 take away 4 is 2."],
    ["Which day had the fewest birds?", ["Wednesday", "Monday", "Thursday"], "3 is the smallest number, and it is on Wednesday."]]],
  ["2", 2, table("A magnet test", "A class held the same magnet near each thing.", ["What happened"], [["Steel clip", "Moved to the magnet"], ["Penny", "Did not move"], ["Iron nail", "Moved to the magnet"], ["Wood block", "Did not move"]]), [
    ["Which two things did the magnet pull?", ["steel clip and iron nail", "penny and wood block", "steel clip and penny", "iron nail and wood block"], "The clip and the nail moved to the magnet."],
    ["A penny is metal. What do the results show?", ["A magnet does not pull every metal.", "All metals stick to magnets.", "Wood is a metal.", "The magnet was broken."], "The penny is metal, but it did not move."],
    ["What was the same in each test?", ["the magnet", "the thing being tested", "what happened", "the kind of metal"], "The class used the same magnet each time."]]],
  ["2", 2, bars("Three cups of ice", "Each cup had the same ice. The class timed how long the ice took to melt.", "Time to melt", "min", 60, [["In the sun", 15], ["In the shade", 35], ["In a cooler", 55]]), [
    ["Where did the ice melt fastest?", ["in the sun", "in the shade", "in a cooler", "all the same"], "The ice in the sun took only 15 minutes."],
    ["Where should you keep ice if you want it to last?", ["in a cooler", "in the sun", "in the shade", "on a hot plate"], "The ice in the cooler lasted the longest."],
    ["How much longer did the ice last in the shade than in the sun?", ["20 minutes", "15 minutes", "35 minutes", "50 minutes"], "35 take away 15 is 20."]]],
  ["2", 2, table("Growing beans", "A class gave three plants the same soil and light. They gave each one a different amount of water for two weeks.", ["Water each day", "Height"], [["Plant A", "None", "1 inch"], ["Plant B", "1 spoon", "6 inches"], ["Plant C", "10 spoons", "2 inches"]]), [
    ["Which plant grew the tallest?", ["Plant B", "Plant A", "Plant C", "They were all the same."], "Plant B was 6 inches tall."],
    ["What do the results show about water?", ["Too little or too much can slow a plant.", "Plants do not need water.", "More water is always better.", "Water makes plants shrink."], "The plant with no water and the plant with a lot of water stayed small."],
    ["What did the class change on purpose?", ["the water", "the soil", "the light", "the number of weeks"], "Only the amount of water was different."]]],
  ["2", 3, bars("Rain in one town", "A class wrote down how much rain fell each month.", "Rain", "in", 10, [["May", 3], ["June", 7], ["July", 8], ["August", 6]]), [
    ["Which month had the most rain?", ["July", "May", "June", "August"], "8 inches fell in July."],
    ["How much rain fell in May and June together?", ["10 inches", "7 inches", "4 inches", "11 inches"], "3 and 7 make 10 inches."],
    ["Which month was the driest?", ["May", "June", "July", "August"], "May had only 3 inches."]]],
  ["3", 2, bars("Paper bridges", "A team put coins on paper bridges until each one bent. They used the same paper and the same gap.", "Coins held", "coins", 50, [["Flat", 5], ["Folded edges", 20], ["Pleated", 45]]), [
    ["Which bridge was the strongest?", ["Pleated", "Flat", "Folded edges", "All the same"], "It held 45 coins, more than the others."],
    ["What did the team change?", ["the shape of the paper", "the kind of paper", "the size of the gap", "the kind of coin"], "Only the shape was different."],
    ["What can the team say?", ["Shape can change how strong paper is.", "Paper is stronger than steel.", "Coins make paper stronger.", "Flat paper is best for bridges."], "The same paper held more coins when its shape changed."]]],
  ["3", 2, table("Soil and water", "A class poured one cup of water through three soils. They measured the water that came out after 5 minutes.", ["Water that came out"], [["Sand", "200 mL"], ["Garden soil", "120 mL"], ["Clay", "30 mL"]]), [
    ["Which soil let the most water through?", ["Sand", "Garden soil", "Clay", "They were all the same."], "200 mL came out of the sand."],
    ["Which soil held on to the most water?", ["Clay", "Sand", "Garden soil", "None of them"], "The least water came out of the clay."],
    ["Why did the class use one cup of water each time?", ["to make the test fair", "to make the soil heavy", "to save time", "to make mud"], "Using the same amount lets them compare the soils."]]],
  ["3", 3, table("Shadow lengths", "A class measured the shadow of the same pole at four times on one sunny day.", ["Shadow"], [["8:00", "300 cm"], ["10:00", "160 cm"], ["12:00", "60 cm"], ["2:00", "150 cm"]]), [
    ["When was the shadow the shortest?", ["12:00", "8:00", "10:00", "2:00"], "The shadow was 60 cm at 12:00."],
    ["What will the shadow most likely do after 2:00?", ["get longer", "get shorter", "stay the same", "go away at once"], "After noon the sun gets lower, so shadows get longer."],
    ["How much shorter was the shadow at 12:00 than at 10:00?", ["100 cm", "60 cm", "160 cm", "220 cm"], "160 take away 60 is 100."]]],
  ["3", 3, bars("Stretching a rubber band", "A team hung washers on a rubber band and measured how far it stretched.", "Stretch", "cm", 20, [["1 washer", 4], ["2 washers", 8], ["3 washers", 12]]), [
    ["What pattern do you see?", ["Each washer adds 4 cm.", "Each washer adds 8 cm.", "The stretch stays the same.", "More washers make it shorter."], "The stretch goes 4, 8, 12."],
    ["If the pattern goes on, how far would 4 washers stretch it?", ["16 cm", "12 cm", "14 cm", "20 cm"], "12 and 4 more is 16."],
    ["What pulls the washers down?", ["gravity", "friction", "light", "sound"], "Gravity pulls things toward the ground."]]],
  ["4", 2, table("A circuit test", "A team put each thing in the gap of a circuit and looked at the bulb. The battery, wires, and bulb stayed the same.", ["Bulb"], [["Copper wire", "Bright"], ["Plastic straw", "Off"], ["Steel key", "Bright"], ["Wood stick", "Off"]]), [
    ["Which two things are conductors?", ["copper wire and steel key", "plastic straw and wood stick", "copper wire and wood stick", "steel key and plastic straw"], "The bulb lit up with the wire and with the key."],
    ["What would most likely happen with a rubber band in the gap?", ["The bulb would stay off.", "The bulb would be bright.", "The battery would grow.", "The wire would melt."], "Rubber is an insulator, like plastic and wood."],
    ["Why did the team keep the same battery?", ["so only the thing in the gap was different", "so the bulb would never light", "so the test would take longer", "so the key would get hot"], "A fair test changes one thing at a time."]]],
  ["4", 2, bars("Moonrise times", "A student wrote down how many minutes after 6:00 p.m. the moon rose on four nights in a row.", "Minutes after 6:00", "min", 200, [["Night 1", 10], ["Night 2", 60], ["Night 3", 110], ["Night 4", 160]]), [
    ["What pattern do the results show?", ["The moon rose 50 minutes later each night.", "The moon rose at the same time.", "The moon rose earlier each night.", "The moon rose 10 minutes later each night."], "10, 60, 110 and 160 go up by 50 each time."],
    ["If the pattern goes on, when would the moon rise on night 5?", ["210 minutes after 6:00", "160 minutes after 6:00", "170 minutes after 6:00", "260 minutes after 6:00"], "160 and 50 more is 210."],
    ["At what time did the moon rise on night 2?", ["7:00 p.m.", "6:10 p.m.", "8:00 p.m.", "6:60 p.m."], "60 minutes after 6:00 is 7:00."]]],
  ["4", 3, table("Two cities", "A class looked up the usual weather in two cities for the same months.", ["January", "July", "Rain in a year"], [["City A", "75°F", "82°F", "60 in"], ["City B", "20°F", "80°F", "30 in"]]), [
    ["Which statement is supported by the table?", ["City B changes more between winter and summer.", "City A is colder in January.", "City B gets more rain.", "Both cities have the same winter."], "City B goes from 20°F to 80°F, and City A changes by only 7°F."],
    ["Does the table show weather or climate?", ["climate, because it is what is usual", "weather, because it has numbers", "weather, because it is about one day", "neither one"], "Climate is the usual weather over a long time."],
    ["How much more rain does City A get in a year?", ["30 inches", "60 inches", "90 inches", "7 inches"], "60 take away 30 is 30."]]],
  ["4", 3, bars("Beaks and seeds", "Students used tools as beaks. Each had one minute to pick up big, hard seeds from the same tray.", "Seeds picked up", "seeds", 40, [["Tweezers", 8], ["Spoon", 14], ["Pliers", 32]]), [
    ["Which tool worked best for big, hard seeds?", ["Pliers", "Tweezers", "Spoon", "All the same"], "The pliers picked up 32 seeds."],
    ["Which real beak is most like the pliers?", ["a thick, strong beak", "a long, thin beak", "a flat beak for scooping", "a very tiny beak"], "A thick, strong beak grips and cracks big seeds."],
    ["If the tray held tiny worms in sand, what should students do?", ["test the tools again", "use the same results", "pick pliers for sure", "skip the test"], "A tool that is best for one food may not be best for another."]]],
  ["5", 2, table("Mass before and after", "A team weighed a sealed bag before and after two things mixed inside it.", ["Before", "After"], [["Trial 1", "52 g", "52 g"], ["Trial 2", "48 g", "48 g"], ["Trial 3", "55 g", "55 g"]]), [
    ["What do the results show?", ["The mass did not change.", "Some mass was lost.", "New mass was made.", "The bag leaked."], "In each trial the mass was the same before and after."],
    ["Why was the bag sealed?", ["to keep any gas inside", "to keep it cold", "to make it heavier", "to stop the change"], "If gas got out, the mass would seem to go down."],
    ["In a new trial the bag is 60 g before. What should it be after?", ["60 g", "52 g", "0 g", "120 g"], "The pattern shows that the mass stays the same."]]],
  ["5", 2, bars("Heart rate and exercise", "One student counted heartbeats for one minute after each activity.", "Heartbeats in a minute", "beats", 200, [["Resting", 80], ["Walking", 100], ["Running", 150]]), [
    ["What pattern do the results show?", ["Harder exercise led to a faster heart rate.", "The heart beat slower with exercise.", "The heart rate never changed.", "Walking was harder than running."], "The numbers go up from 80 to 100 to 150."],
    ["Why did the heart beat faster while running?", ["Muscles needed more oxygen.", "The student was asleep.", "The heart got bigger.", "Blood stopped moving."], "The heart pumps faster to bring more oxygen to the muscles."],
    ["What would make the results more trustworthy?", ["testing more students, more times", "testing only one activity", "guessing the numbers", "leaving out the resting count"], "One student tested once may not show what is true for others."]]],
  ["5", 3, table("Hawks, snakes, and mice", "Scientists counted the animals in one field each year. Fewer snakes lived there after year 1.", ["Snakes", "Mice"], [["Year 1", "40", "100"], ["Year 2", "20", "180"], ["Year 3", "10", "260"]]), [
    ["What happened to the mice as the snakes went down?", ["The number of mice went up.", "The number of mice went down.", "The number of mice stayed the same.", "The mice left the field."], "There were 100 mice, then 180, and then 260."],
    ["Which idea best explains the change?", ["Fewer snakes ate mice.", "Mice ate the snakes.", "Snakes turned into mice.", "The field got smaller."], "Snakes eat mice, so fewer snakes means that more mice live."],
    ["What will most likely happen to the plants that mice eat?", ["There will be fewer of them.", "There will be more of them.", "They will eat the mice.", "Nothing will change."], "More mice will eat more plants."]]],
  ["5", 3, table("Hours of daylight", "A class looked up the hours of daylight in one Florida town.", ["Daylight"], [["March", "12 hours"], ["June", "14 hours"], ["September", "12 hours"], ["December", "10 hours"]]), [
    ["Which month had the most daylight?", ["June", "March", "September", "December"], "June had 14 hours."],
    ["What causes this pattern?", ["Earth is tilted as it orbits the Sun.", "The Sun gets bigger in June.", "The Moon blocks the Sun.", "Earth stops spinning in December."], "In June, this part of Earth is tilted toward the Sun."],
    ["How many hours of darkness are there on a December day?", ["14 hours", "10 hours", "12 hours", "24 hours"], "24 take away 10 is 14."]]],
];
