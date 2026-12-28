// Math for kindergarten to grade 2: many different everyday situations, three or so number sets each.
export const MATH_K2 = String.raw`
# K.count
1 | How many legs does {a} have? Count them. | {b} | {b+1} / {b+2} / {b-1} | Count each leg once. There are {b}. | a_dog 4; a_bird 2; a_bug 6
2 | You count your toys: {a}, {a+1}, {a+2}. One more toy is under the bed. How many toys in all? | {a+3} | {a+2} / {a+4} / {a} | The next number after {a+2} is {a+3}. | 3; 6; 11
2 | Count back like a rocket: {a}, {a-1}, {a-2}, ? | {a-3} | {a-1} / {a+1} / {a-4} | Going back from {a-2}, the next number is {a-3}. | 10; 8; 6
2 | A row of {a} ducks swims by. The last duck is number {a}. How many ducks are there? | {a} | {a-1} / {a+1} / 1 | The last number you count tells how many. There are {a}. | 7; 9; 12
2 | Which number comes just before {a}? | {a-1} | {a+1} / {a+2} / {a-2} | Count up: {a-2}, {a-1}, {a}. So {a-1} is just before {a}. | 5; 13; 16
3 | You count {a} blocks. Then you mix them up. How many blocks now? | {a} | {a+1} / {a-1} / 0 | No blocks came or went. There are still {a}. | 6; 9; 14
3 | Sam counts {a}, {a+1}, {a+3}. What number did Sam skip? | {a+2} | {a+1} / {a+4} / {a} | After {a+1} comes {a+2}, and then {a+3}. | 4; 9; 13
3 | You clap {a} times. Your friend claps one more time than you. How many claps did your friend do? | {a+1} | {a} / {a-1} / {a+2} | {a} + 1 = {a+1}. | 5; 8; 12

# K.compare
1 | Mom has {a} keys. Dad has {b} keys. Who has more keys? | {a>b?"Mom":"Dad"} | {a>b?"Dad":"Mom"} / They have the same. / No one has keys. | {max(a,b)} is more than {min(a,b)}. | 5 3; 2 6; 8 7
2 | One bowl has {a} grapes. One bowl has {b} grapes. Which bowl has fewer? | the bowl with {min(a,b)} | the bowl with {max(a,b)} / They are the same. / the bowl with {max(a,b)+1} | {min(a,b)} is less than {max(a,b)}. | 4 9; 7 5; 10 8
2 | There are {a} kids and {a} hats. Does every kid get a hat? | Yes, there are just enough. | No, there are too few hats. / No, there are no hats. / Yes, and {a} hats are left. | {a} kids and {a} hats match one to one. | 5; 7; 9
2 | Which number is less than {a}? | {a-2} | {a+1} / {a+3} / {a} | When you count, {a-2} comes before {a}. | 6; 9; 14
3 | There are {a} dogs and {b} bones. How many dogs do not get a bone? | {a-b} | {a} / {b} / {a+b} | {a} - {b} = {a-b}. | 6 4; 8 5; 7 6
3 | Which number is between {a} and {a+2}? | {a+1} | {a+3} / {a-1} / {a+4} | Count: {a}, {a+1}, {a+2}. | 5; 11; 17
3 | Put these in order from smallest to biggest: {b}, {a}, {c}. Which comes first? | {a} | {b} / {c} / {b+c} | {a} is the smallest number. | 3 7 9; 6 8 15; 10 12 19

# K.addsub
1 | {a} frogs sit on a log. {b} more hop on. How many frogs are on the log? | {a+b} | {a+b+1} / {a} / {a+b-1} | {a} + {b} = {a+b}. | 3 2; 5 1; 4 4
1 | You have {a} balloons. {b} pop. How many are left? | {a-b} | {a} / {a+b} / {a-b+1} | {a} - {b} = {a-b}. | 5 2; 7 1; 8 4
2 | You hold up {a} fingers on one hand and {b} on the other. How many fingers is that? | {a+b} | {a+b-1} / {a} / {a+b+1} | {a} + {b} = {a+b}. | 5 3; 4 5; 2 4
2 | A bus has {a} kids. {b} get off. How many kids are still on the bus? | {a-b} | {a+b} / {b} / {a-b-1} | {a} - {b} = {a-b}. | 9 3; 6 5; 10 4
2 | {a} red apples and {b} green apples are in a bag. How many apples are in the bag? | {a+b} | {a} / {b} / {a+b+2} | {a} + {b} = {a+b}. | 6 2; 3 4; 5 5
2 | You have {a} crackers. You eat them all. How many are left? | 0 | {a} / 1 / {a-1} | {a} - {a} = 0. | 4; 7; 9
3 | Ben has {a} shells. He wants {b}. How many more does he need? | {b-a} | {b} / {a+b} / {b-a+1} | {a} + {b-a} = {b}. | 6 10; 3 8; 7 9
3 | There were some birds. {b} flew away, and {a} stayed. How many birds were there at first? | {a+b} | {a} / {b} / {a+b-1} | {a} + {b} = {a+b}. | 5 2; 3 3; 6 4
3 | {a} kids play. {b} are girls. How many are boys? | {a-b} | {a} / {a+b} / {b} | {a} - {b} = {a-b}. | 9 4; 7 5; 10 7
3 | Which two numbers make {a}? | {b} and {a-b} | {b} and {a-b+1} / {a} and 1 / {b-1} and {a-b} | {b} + {a-b} = {a}. | 5 2; 8 5; 10 6

# K.tens
1 | Count by tens: 10, 20, 30, 40, ? | 50 | 41 / 60 / 45 | After 40 comes 50 when you count by tens. | -
1 | What number comes after {a} when you count? | {a+1} | {a-1} / {a+10} / {a+2} | Count on one more: {a}, {a+1}. | 14; 25; 47
2 | {b} kids each hold up {a} fingers. How many fingers is that? Count by tens. | {a*b} | {b} / {a+b} / {a*b+10} | Count one ten for each kid. That is {b} tens, or {a*b}. | 10 3; 10 5; 10 4
2 | You have 10 eggs in a box and {a} more on the table. How many eggs? | {10+a} | {a} / {a*10} / {11+a} | 10 + {a} = {10+a}. | 2; 5; 7
2 | Which one shows {10+a}? | 10 and {a} | 10 and {a+1} / {a} and {a} / 1 and {a} | 10 + {a} = {10+a}. | 3; 6; 9
3 | You have {10+a} beads. You put 10 on a string. How many beads are left? | {a} | {a+10} / 10 / {a+1} | {10+a} - 10 = {a}. | 4; 8; 1
3 | You count to {a}9. What number is next? | {(a+1)*10} | {a}10 / {(a+1)*10+1} / {a*10} | After {a}9 you start the next ten: {(a+1)*10}. | 2; 5; 8
3 | {a} dimes is the same as {a} tens. How many cents? | {a*10} | {a} / {a+10} / {a*10+1} | {a} tens is {a*10}. | 3; 5; 7

# K.measure
1 | Which one is taller in real life? | {a} | {b} / {c} / {d} | {a} is the tallest of the four. | a_house a_dog a_chair a_boot; a_tree a_bush a_cat a_cup; a_giraffe a_pig a_hen a_frog
1 | Which one is heavier in real life? | {a} | {b} / {c} / {d} | {a} weighs the most. | a_car a_bike a_shoe a_cup; a_cow a_cat a_bee a_duck; a_rock a_leaf a_feather a_sock
1 | Which one can hold the most water? | {a} | {b} / {c} / {d} | {a} is the biggest, so it holds the most. | a_bathtub a_cup a_spoon a_bowl; a_pool a_bucket a_mug a_pan; a_lake a_pond a_sink a_jar
2 | A {a} is {b} blocks tall. A {c} is {d} blocks tall. Which is shorter? | the {b<d?a:c} | the {b<d?c:a} / They are the same. / You can't tell. | {min(b,d)} blocks is less than {max(b,d)} blocks. | lamp 9 plant 5; doll 4 truck 6; box 3 jar 7
2 | You weigh a {a} and a {b}. The side with the {a} goes down. Which is heavier? | the {a} | the {b} / They weigh the same. / You can't tell. | The heavier side goes down. | book pencil; melon grape; brick sponge
2 | You want to know how long a {a} is. What can you do? | line up blocks next to it | smell it / weigh a rock / count to 10 | Blocks in a line show how long it is. | book; shoe; table
3 | A rope is {a} cubes long. A stick is {b} cubes longer. How long is the stick? | {a+b} cubes | {a} cubes / {a-b} cubes / {b} cubes | {a} + {b} = {a+b}. | 5 3; 7 2; 6 4
3 | Ann is taller than Bo. Bo is taller than Cy. Who is the {a}? | {b} | {c} / {d} / They are all the same. | Line them up. Ann is the tallest, then Bo, then Cy. | shortest Cy Ann Bo; tallest Ann Bo Cy
3 | The red jar holds {a} cups. The blue jar holds {b} cups. Which jar holds more? | the {a>b?"red":"blue"} jar | the {a>b?"blue":"red"} jar / They hold the same. / You can't tell. | {max(a,b)} cups is more than {min(a,b)} cups. | 4 6; 9 5; 7 8

# K.shape
1 | Which shape could roll like a wheel? | circle | square / triangle / rectangle | A circle is round, so it can roll. | -
1 | A {a} is shaped like which one? | {b} | {c} / {d} / {e} | A {a} looks like a {b}. | pancake circle square triangle rectangle; door rectangle circle triangle oval; slice_of_pizza triangle circle square oval; slice_of_bread square circle triangle oval
2 | A {a} is shaped like which solid? | {b} | {c} / {d} / {e} | A {a} has the shape of a {b}. | basketball sphere cube cone cylinder; party_hat cone sphere cube cylinder; can_of_beans cylinder cube cone sphere; ice_block cube cone sphere cylinder
2 | How many corners does a {a} have? | {b} | {b+1} / {b-1} / {b+2} | Touch each corner and count. There are {b}. | square 4; triangle 3; rectangle 4
2 | How are all squares the same? | They have 4 equal sides. | They are all red. / They are all big. / They are round. | Every square has 4 sides that match, even if it is tiny or blue. | -
2 | You turn a triangle upside down. What is it now? | still a triangle | a square / a circle / not a shape | Turning a shape does not change its sides or corners. | -
3 | You put 2 squares side by side. What shape do they make? | a rectangle | a circle / a triangle / a bigger square | The new shape has 2 long sides and 2 short sides. | -
3 | You cut a square from corner to corner. What two shapes do you get? | 2 triangles | 2 circles / 2 squares / 2 rectangles | Each part has 3 sides. | -
3 | I have {a} sides. {b} Which shape am I? | {c} | {d} / {e} / {f} | A {c} has {a} sides. | 3 Two_of_me_can_make_a_square. triangle square circle hexagon; 4 All_my_sides_match. square triangle rectangle hexagon; 6 Bees_make_me_in_a_hive. hexagon triangle square circle
3 | Which one can you stack to make a tall tower? | cubes | balls / eggs / marbles | Cubes have flat sides, so they do not roll off. | -

# 1.addsub
1 | {a} kids are on the slide, and {b} are on the swings. How many kids is that? | {a+b} | {a+b-1} / {a+b+1} / {a-b} | {a} + {b} = {a+b}. | 7 5; 8 6; 9 4
1 | Kim had {a} stickers and gave {b} to a friend. How many does Kim have now? | {a-b} | {a+b} / {a-b+1} / {b} | {a} - {b} = {a-b}. | 13 4; 15 6; 12 5
2 | Leo has {a} cards. Mia has {b} cards. How many more does Leo have? | {a-b} | {a+b} / {a} / {a-b+1} | {a} - {b} = {a-b}. | 14 8; 17 9; 11 6
2 | Which is the same as {a} + {b}? | {b} + {a} | {a} - {b} / {a} + {b+1} / {b} - 1 | You can add in any order. {b} + {a} = {a+b}. | 6 9; 8 3; 7 4
2 | A hen laid {a} eggs on Monday, {b} on Tuesday, and {c} on Wednesday. How many eggs in all? | {a+b+c} | {a+b} / {b+c} / {a+b+c+1} | {a} + {b} = {a+b}, and {a+b} + {c} = {a+b+c}. | 2 3 5; 4 1 6; 3 3 4
2 | {a} + {a} = {2*a}. What is {a} + {a+1}? | {2*a+1} | {2*a} / {2*a+2} / {2*a-1} | It is one more than the double. {a} + {a+1} = {2*a+1}. | 6; 7; 8
3 | Some fish were in a tank. Dad added {b}. Now there are {a}. How many were there at first? | {a-b} | {a+b} / {a} / {a-b+1} | {a} - {b} = {a-b}. | 15 7; 12 4; 18 9
3 | Is this true? {a} + {b} = {c} + {d} | Yes, both sides are equal. | No, {a} is not {c}. / No, you can't have two plus signs. / Yes, all four numbers match. | Work out each side. {a} + {b} = {a+b}, and {c} + {d} = {c+d}. | 6 4 7 3; 8 5 9 4; 7 7 8 6
3 | Jo has {a} pears. That is {b} fewer than Al has. How many pears does Al have? | {a+b} | {a-b} / {a} / {a+b-1} | Al has more. {a} + {b} = {a+b}. | 9 3; 8 5; 11 4
3 | You need {c} chairs. You have {a} in one room and {b} in another. How many more do you need? | {c-a-b} | {a+b} / {c-a} / {c-b} | {a} + {b} = {a+b}, and {c} - {a+b} = {c-a-b}. | 6 5 15; 7 3 18; 4 8 20
3 | What number makes this true? ? - {b} = {a} | {a+b} | {a-b} / {a} / {a+b+1} | {a+b} - {b} = {a}. | 8 5; 9 4; 7 7

# 1.place
1 | How many tens are in {a}? | {floor(a/10)} | {a%10} / {a} / {floor(a/10)+1} | {a} is {floor(a/10)} tens and {a%10} ones. | 53; 76; 28
1 | {a} tens and {b} ones make what number? | {a*10+b} | {b*10+a} / {a+b} / {a*10+b+1} | {a*10} + {b} = {a*10+b}. | 4 7; 6 2; 8 5
2 | There are {a} full boxes of 10 markers and {b} loose ones. How many markers? | {a*10+b} | {a+b} / {b*10+a} / {a*10} | {a*10} + {b} = {a*10+b}. | 3 6; 5 8; 7 1
2 | Which is another way to make {a}? | {floor(a/10)-1} tens and {a%10+10} ones | {floor(a/10)+1} tens and {a%10} ones / {a%10} tens and {floor(a/10)} ones / {floor(a/10)-1} tens and {a%10} ones | {(floor(a/10)-1)*10} + {a%10+10} = {a}. | 34; 52; 47
2 | What is 10 less than {a}? | {a-10} | {a-1} / {a+10} / {a-11} | {a} - 10 = {a-10}. Only the tens change. | 65; 42; 88
3 | I have {a} tens. My ones are {b} more than my tens. What number am I? | {a*10+a+b} | {(a+b)*10+a} / {a*10+b} / {a+a+b} | My ones are {a} + {b} = {a+b}. The number is {a*10+a+b}. | 3 2; 5 4; 6 1
3 | Pat has {a} beads. She makes strings of 10. How many full strings can she make? | {floor(a/10)} | {a%10} / {floor(a/10)+1} / {a-10} | {a} is {floor(a/10)} tens and {a%10} ones, so there are {floor(a/10)} full strings. | 46; 73; 58
3 | Use the digits {a} and {b} to make the biggest number you can. | {max(a,b)*10+min(a,b)} | {min(a,b)*10+max(a,b)} / {a+b} / {max(a,b)*10} | Put the bigger digit in the tens place. {max(a,b)*10} + {min(a,b)} = {max(a,b)*10+min(a,b)}. | 4 9; 7 2; 3 8

# 1.compare
1 | Which sign goes in the blank? {a} ___ {b} | {a>b?">":"<"} | {a>b?"<":">"} / = / + | {a} is {a>b?"greater":"less"} than {b}. The open side faces the bigger number. | 34 43; 71 68; 25 52
2 | Room A has {a} books. Room B has {b} books. Which room has fewer? | Room {a<b?"A":"B"} | Room {a<b?"B":"A"} / They have the same. / You can't tell. | {min(a,b)} is less than {max(a,b)}. | 58 61; 47 39; 80 78
2 | Which number is between {a} and {b}? | {floor((a+b)/2)} | {a-3} / {b+4} / {b+10} | {floor((a+b)/2)} is more than {a} and less than {b}. | 30 40; 56 64; 72 90
2 | Which list goes from smallest to biggest? | {a}, {b}, {c} | {c}, {b}, {a} / {b}, {a}, {c} / {a}, {c}, {b} | {a} is less than {b}, and {b} is less than {c}. | 19 45 54; 27 72 77; 38 60 83
3 | {a} tens or {b} ones: which is more? | {a} tens | {b} ones / They are the same. / You can't tell. | {a} tens is {a*10}, and {a*10} is more than {b}. | 5 9; 3 27; 6 52
3 | A mystery number is more than {a} and less than {a+2}. What is it? | {a+1} | {a} / {a+2} / {a-1} | Only {a+1} comes between {a} and {a+2}. | 49; 68; 89
3 | Ty says {a} is more than {b} because {a%10} is more than {b%10}. What did Ty forget? | to look at the tens first | to add the numbers / to count the digits / to round | {b} has more tens, so {b} is more than {a}. | 39 52; 28 71; 47 60

# 1.shape
1 | Which one is a flat shape? | {a} | {b} / {c} / {d} | A {a} is flat. The others are solid. | triangle cube cone sphere; circle cylinder cube cone; rectangle sphere cone cube
2 | A {a} is cut into {b} equal parts. {c} friends each get one part. How many parts are left? | {b-c} | {b} / {c} / {b+c} | {b} - {c} = {b-c}. | pie 4 3; cake 4 2; pizza 6 4
2 | Which one is cut into halves? | a sandwich cut into 2 equal parts | a sandwich cut into 2 parts, one big and one small / a sandwich cut into 4 equal parts / a sandwich with a bite gone | Halves are 2 parts that are the same size. | -
2 | Which solid shape can roll AND stack? | cylinder | sphere / cube / cone | A cylinder has a curved side that rolls and flat ends that stack. | -
3 | I am a flat shape with {a} sides and {a} corners. {b} What am I? | {c} | {d} / {e} / {f} | A {c} has {a} sides. | 3 Not_all_of_me_have_equal_sides. triangle square hexagon circle; 6 I_have_more_sides_than_a_square. hexagon triangle circle rectangle; 4 My_sides_are_all_the_same. square triangle hexagon circle
3 | Two triangles that match are joined along one side. Which shape could they make? | square | circle / sphere / cone | Put the long sides together, and you get 4 equal sides. | -
3 | Why is this shape NOT a triangle? It has 3 lines, but two of them do not touch. | It is not closed. | It has too many sides. / It is too small. / It is blue. | A triangle must be closed, with 3 corners where the lines meet. | -
3 | A cube has how many flat faces? | 6 | 4 / 8 / 12 | Count the top, the bottom, and 4 around the sides. 2 + 4 = 6. | -
3 | You share one waffle with 1 friend. Then you share one waffle with 3 friends. When is your piece bigger? | with 1 friend | with 3 friends / It is the same. / You can't tell. | Fewer people sharing means bigger parts. | -

# 1.time
1 | The long hand is on 12, and the short hand is on {a}. What time is it? | {a} o'clock | {a+1} o'clock / 12 o'clock / half past {a} | The short hand tells the hour. It is {a} o'clock. | 3; 8; 11
1 | Which clock time is the same as half past {a}? | {a}:30 | {a}:00 / {a+1}:30 / {a}:15 | Half past means 30 minutes after {a}. | 4; 9; 1
2 | Which hand moves faster on a clock? | the long minute hand | the short hour hand / They match. / They do not move. | The minute hand goes all the way around in one hour. | -
2 | School starts at {a}:00. You get there one hour early. What time do you get there? | {a-1}:00 | {a+1}:00 / {a}:00 / {a}:30 | One hour before {a}:00 is {a-1}:00. | 8; 9
2 | Where does the long hand point at {a}:30? | to the 6 | to the 12 / to the 3 / to the {a} | At half past, the long hand is halfway around, on the 6. | 2; 7; 10
2 | What do you most likely do at {a}? | {b} | {c} / {d} / {e} | {a} is a good time to {b}. | 7:00_in_the_morning eat_breakfast eat_dinner sleep watch_the_sunset; 12:00_noon eat_lunch go_to_bed wake_up look_at_stars; 8:30_at_night go_to_bed eat_lunch go_to_school play_at_recess
3 | Swim class starts at {a}:30 and lasts 1 hour. When does it end? | {a+1}:30 | {a+1}:00 / {a}:30 / {a+2}:30 | One hour after {a}:30 is {a+1}:30. | 3; 5; 10
3 | It is {a}:00. Lunch is at {b}:00. How many hours until lunch? | {b-a} | {b} / {a} / {b-a+1} | {b} - {a} = {b-a}. | 9 12; 10 12; 8 11
3 | A movie ends at {a}:00. It is 2 hours long. When did it start? | {a-2}:00 | {a+2}:00 / {a-1}:00 / {a}:00 | {a} - 2 = {a-2}, so it started at {a-2}:00. | 4; 7; 9
3 | The bus comes every 30 minutes. One came at {a}:00. When does the next one come? | {a}:30 | {a+1}:00 / {a}:03 / {a+1}:30 | 30 minutes after {a}:00 is {a}:30. | 2; 6; 8

# 1.measure
1 | A {a} is {b} paper clips long. A {c} is {d} paper clips long. Which one is longer? | the {b>d?a:c} | the {b>d?c:a} / They are the same. / You can't tell. | {max(b,d)} is more than {min(b,d)}. | marker 5 key 2; spoon 6 comb 7; card 4 brush 8
1 | What tool tells how long a desk is? | a ruler | a clock / a scale / a cup | A ruler measures length. | -
2 | A worm is {a} cm long. A snake is {b} cm long. How much longer is the snake? | {b-a} cm | {a+b} cm / {b} cm / {b-a+1} cm | {b} - {a} = {b-a}. | 6 18; 5 14; 9 20
2 | A plant was {a} inches tall. It grew {b} inches. How tall is it now? | {a+b} inches | {a-b} inches / {b} inches / {a+b+1} inches | {a} + {b} = {a+b}. | 7 4; 9 6; 12 3
2 | Two blocks end to end are {2*a} cubes long. The blocks match. How long is one block? | {a} cubes | {2*a} cubes / {a+1} cubes / {a+2} cubes | {a} + {a} = {2*a}. | 4; 6; 5
2 | You measure a crayon but start at the 1 on the ruler, not at the end. What is wrong? | You will get the wrong length. | Nothing is wrong. / The crayon will shrink. / Crayons can't be measured. | Line up one end with the start of the ruler. | -
3 | A string goes from {a} to {b} on a ruler. How many inches long is it? | {b-a} inches | {b} inches / {a+b} inches / {a} inches | {b} - {a} = {b-a}. | 2 9; 3 8; 4 10
3 | A red ribbon is {a} inches. A blue one is {b} inches shorter. How long are they together? | {a+a-b} inches | {a-b} inches / {a+b} inches / {a} inches | Blue is {a} - {b} = {a-b}. Together, {a} + {a-b} = {a+a-b}. | 8 2; 9 4; 7 3
3 | Ivy uses big blocks to measure a rug and gets {a}. Jon uses small blocks on the same rug. What will he get? | more than {a} | less than {a} / just {a} / 0 | Small blocks take up less room, so he needs more of them. | 6; 9; 12

# 1.money
1 | Which coin is worth {a}? | {b} | {c} / {d} / {e} | A {b} is worth {a}. | 5_cents nickel penny dime quarter; 10_cents dime nickel penny quarter; 1_cent penny nickel dime quarter
2 | You have {a} dimes and {b} pennies. How much money is that? | {a*10+b} cents | {a+b} cents / {b*10+a} cents / {a*10} cents | {a*10} + {b} = {a*10+b}. | 3 4; 5 2; 6 8
2 | A pencil costs {a} cents. You have a dime. How much do you get back? | {10-a} cents | {a} cents / {10+a} cents / {11-a} cents | 10 - {a} = {10-a}. | 7; 4; 6
2 | Which coins make 10 cents? | 2 nickels | 2 dimes / 5 pennies / 2 quarters | 5 + 5 = 10. | -
2 | Which is the same as {a} dollar bills? | {b} | {c} / {d} / {e} | {a} ones make {a} dollars. | 5 one_five-dollar_bill one_ten-dollar_bill 5_pennies 5_dimes; 10 one_ten-dollar_bill one_five-dollar_bill 10_pennies 10_nickels
3 | A sticker costs {a} cents, and a stamp costs {b} cents. How much for both? | {a+b} cents | {a-b} cents / {a+b+10} cents / {a} cents | {a} + {b} = {a+b}. | 25 10; 30 15; 40 20
3 | You have 1 quarter. A toy costs {a} cents. How much more do you need? | {a-25} cents | {a+25} cents / {a} cents / 25 cents | {a} - 25 = {a-25}. | 35; 30; 45
3 | Ed has {a} nickels. Flo has 1 dime. Who has more money? | {a*5>10?"Ed":"Flo"} | {a*5>10?"Flo":"Ed"} / They have the same. / You can't tell. | {a} nickels is {a*5} cents, and a dime is 10 cents. | 3; 5; 4

# 2.addsub
1 | A bus drives {a} miles in the morning and {b} miles after lunch. How many miles in all? | {a+b} | {a+b-10} / {a+b+10} / {a-b} | {a} + {b} = {a+b}. | 34 25; 51 38; 42 16
1 | There were {a} muffins. {b} were sold. How many are left? | {a-b} | {a+b} / {a-b+10} / {a-b-1} | {a} - {b} = {a-b}. | 48 23; 67 35; 86 54
2 | One shelf has {a} books, and another has {b}. How many books are there? | {a+b} | {a+b-10} / {a+b+1} / {a+b+10} | {a} + {b} = {a+b}. | 47 36; 58 27; 39 45
2 | Eva read {a} pages. Her book has {b} pages. How many pages are left? | {b-a} | {a+b} / {b-a+10} / {b-a-1} | {b} - {a} = {b-a}. | 38 92; 47 85; 56 74
2 | You have {a} beads and need {b}. How many more do you need? | {b-a} | {a+b} / {b-a+10} / {b} | {a} + {b-a} = {b}. | 29 64; 35 81; 48 90
2 | What is a fast way to add {a} + 99? | add 100, and take away 1 | add 100, and add 1 / add 9 two times / take away 99 | 99 is 1 less than 100. {a} + 100 - 1 = {a+99}. | 46; 137; 258
2 | Three teams have {a}, {b}, and {c} players. How many players are there? | {a+b+c} | {a+b} / {b+c} / {a+b+c+10} | {a} + {b} = {a+b}, and {a+b} + {c} = {a+b+c}. | 14 16 23; 25 15 18; 12 28 31
3 | A zoo has {a} birds. That is {b} more than the number of reptiles. How many reptiles are there? | {a-b} | {a+b} / {a} / {a-b+10} | There are fewer reptiles. {a} - {b} = {a-b}. | 83 27; 71 35; 92 48
3 | A farmer picked {a} pears and then {b} more. He gave away {c}. How many does he have? | {a+b-c} | {a+b+c} / {a+b} / {a-c} | {a} + {b} = {a+b}, and {a+b} - {c} = {a+b-c}. | 45 38 20; 56 27 31; 64 19 45
3 | A school has {a} second graders and {b} third graders. How many kids is that? | {a+b} | {a+b-100} / {a+b-10} / {a+b+10} | {a} + {b} = {a+b}. | 128 146; 157 165; 239 184
3 | On Friday, {a} people came to the show. On Saturday, {b} came. How many more came on Saturday? | {b-a} | {a+b} / {b-a+10} / {b-a+100} | {b} - {a} = {b-a}. | 175 342; 268 415; 186 503
3 | Which number makes both sides equal? {a} + {b} = {c} + ? | {a+b-c} | {a+b} / {b} / {a+b+c} | {a} + {b} = {a+b}, and {c} + {a+b-c} = {a+b}. | 30 25 40; 48 12 35; 26 34 50

# 2.place
1 | Which number has {a} hundreds, {b} tens, and {c} ones? | {a*100+b*10+c} | {c*100+b*10+a} / {a*100+c*10+b} / {a+b+c} | {a*100} + {b*10} + {c} = {a*100+b*10+c}. | 4 7 2; 6 2 8; 9 3 5
1 | How do you write {a} hundreds and {b} ones? | {a*100+b} | {a*10+b} / {a*100+b*10} / {a+b} | There are no tens, so put a 0 there. {a*100} + {b} = {a*100+b}. | 5 6; 3 9; 8 4
2 | In {a}, how many tens are there in the tens place? | {floor(a/10)%10} | {floor(a/100)} / {a%10} / {floor(a/10)%10*10} | {a} is {floor(a/100)} hundreds, {floor(a/10)%10} tens, and {a%10} ones. | 582; 374; 946
2 | Which shows {a} in expanded form? | {floor(a/100)*100} + {floor(a/10)%10*10} + {a%10} | {floor(a/100)} + {floor(a/10)%10} + {a%10} / {floor(a/100)*100} + {floor(a/10)%10} + {a%10} / {floor(a/100)*10} + {floor(a/10)%10*10} + {a%10} | Each digit is worth its place. {floor(a/100)*100} + {floor(a/10)%10*10} + {a%10} = {a}. | 463; 827; 591
2 | Which is greater? | {max(a,b)} | {min(a,b)} / They are equal. / You can't tell. | Look at the hundreds first, then the tens, then the ones. {max(a,b)} is greater. | 509 590; 718 781; 634 643
2 | What number is 1 hundred more than {a}? | {a+100} | {a+10} / {a+1} / {a-100} | {a} + 100 = {a+100}. | 356; 807; 642
3 | A shop packs {a} pens in boxes of 100. How many full boxes does it fill? | {floor(a/100)} | {floor(a/10)%10} / {floor(a/10)} / {floor(a/100)+1} | {a} has {floor(a/100)} hundreds, so there are {floor(a/100)} full boxes. | 638; 475; 912
3 | How many tens make {a}0? | {a} | {a}0 / {a%10} / {floor(a/10)} | {a} tens is {a}0. | 24; 37; 15
3 | I am a 3-digit number. My hundreds digit is {a}. My tens digit is {b} less. My ones digit is 0. What am I? | {a*100+(a-b)*10} | {a*100+b*10} / {a*100+(a-b)} / {(a-b)*100+a*10} | The tens digit is {a} - {b} = {a-b}. The number is {a*100+(a-b)*10}. | 7 3; 9 4; 5 2
3 | {a} + 10 = ? | {a+10} | {a+1} / {a+100} / {a-90} | {a} + 10 = {a+10}. The tens go past 9, so the hundreds change. | 495; 291; 798

# 2.numberline
1 | A bug is on {a} on a number line. It hops {b} to the right. Where does it land? | {a+b} | {a-b} / {b} / {a+b+1} | {a} + {b} = {a+b}. | 23 6; 41 7; 52 5
2 | You start at {a} and jump back {b}. Where are you? | {a-b} | {a+b} / {a-b+1} / {a-b-10} | {a} - {b} = {a-b}. | 60 20; 75 30; 48 15
2 | A number line shows {a}, ?, {a+2*b}. The spaces are equal. What number is missing? | {a+b} | {a+1} / {a+2*b+b} / {a+b+1} | Halfway is {b} more. {a} + {b} = {a+b}. | 20 5; 40 10; 36 2
3 | You start at {a} and end at {b}. How far did you jump? | {b-a} | {a+b} / {b-a+1} / {b-a+10} | {b} - {a} = {b-a}. | 37 62; 28 71; 46 90
3 | You jump +{a} and then +{b} and land on {c}. Where did you start? | {c-a-b} | {c-a} / {c+a+b} / {c-b} | {a} + {b} = {a+b}, and {c} - {a+b} = {c-a-b}. | 10 5 50; 20 7 61; 30 4 80

# 2.skip
1 | How many wheels are on {a} bikes? Count by 2s. | {2*a} | {a} / {a+2} / {2*a+2} | {a} × 2 = {2*a}. | 6; 8; 9
1 | Is {a} even or odd? | {a%2?"odd":"even"} | {a%2?"even":"odd"} / both / neither | {a%2?"When you make pairs, 1 is left over":"You can make pairs with none left over"}. | 14; 17; 20; 23
2 | Hands have 5 fingers each. How many fingers are on {a} hands? | {5*a} | {a+5} / {5*a+5} / {a} | {a} × 5 = {5*a}. | 7; 9; 6
2 | {a} kids line up in pairs. Does everyone have a partner? | {a%2?"No, 1 kid is left out.":"Yes, every kid has one."} | {a%2?"Yes, every kid has one.":"No, 1 kid is left out."} / No, 2 kids are left out. / You can't tell. | {a} is {a%2?"odd":"even"}. | 15; 18; 21
2 | A tray has {a} rows with {b} rolls in each row. Which one tells how many rolls? | {Array(a).fill(b).join(" + ")} | {a} + {b} / {Array(a+1).fill(b).join(" + ")} / {b} - {a} | Add {b} one time for each row. {a} × {b} = {a*b}. | 3 5; 4 2; 2 4
2 | What number is missing? {a}, {a-b}, ?, {a-3*b} | {a-2*b} | {a-b-1} / {a-2*b+1} / {a+b} | It goes down by {b}. {a-b} - {b} = {a-2*b}. | 50 5; 80 10; 24 2
3 | {a} coins, all nickels, are in a jar. You add {b} more nickels. How many cents is that? | {(a+b)*5} | {a+b} / {a*5} / {(a+b)*5+5} | {a} + {b} = {a+b}, and {a+b} × 5 = {(a+b)*5}. | 4 3; 6 2; 5 5
3 | You count by 5s from {a}. Which number will you say? | {a+15} | {a+7} / {a+12} / {a+18} | {a} + 5 + 5 + 5 = {a+15}. | 20; 35; 60
3 | Two odd numbers are added: {a} + {b}. Is the answer even or odd? | even | odd / both / You can't tell. | {a} + {b} = {a+b}. Each odd number has 1 left over, and the two leftovers make a pair. | 7 5; 9 3; 11 7
3 | There are {a} eggs in {b} equal rows. How many are in each row? | {a/b} | {a} / {b} / {a/b+1} | {a} ÷ {b} = {a/b}. | 12 3; 20 4; 15 5
3 | You count by 100s from {a}. What is the third number you say after {a}? | {a+300} | {a+3} / {a+30} / {a+200} | {a} + 100 + 100 + 100 = {a+300}. | 250; 410; 575

# 2.time
1 | How many minutes are in one hour? | 60 | 30 / 100 / 12 | The minute hand goes all the way around in 60 minutes. | -
1 | The long hand is on the {a}. How many minutes past the hour is it? | {a*5} | {a} / {a+5} / {a*5+5} | Count by 5s. {a} × 5 = {a*5}. | 4; 7; 10
2 | You eat {a}. Is that a.m. or p.m.? | {b} | {c} / both / neither | {d} | breakfast_at_7:15 a.m. p.m. Morning_times_are_a.m.; dinner_at_6:10 p.m. a.m. Evening_times_are_p.m.; an_after-school_snack_at_3:20 p.m. a.m. Afternoon_times_are_p.m.
2 | Recess starts at {T(a)} and lasts {b} minutes. When does it end? | {T(a+b)} | {T(a+b+5)} / {T(a-b)} / {T(a+60)} | {a%60} + {b} = {a%60+b}, so it ends at {T(a+b)}. | 610 20; 675 25; 780 15
2 | How many minutes are from {T(a)} to {T(a+b)}? | {b} | {b+5} / {b-5} / {(a+b)%60} | {(a+b)%60} - {a%60} = {b}. | 545 25; 490 35; 910 20
2 | What time is 5 minutes before {T(a)}? | {T(a-5)} | {T(a+5)} / {T(a-55)} / {T(a-15)} | Going back 5 minutes from {T(a)} brings you to {T(a-5)}. | 240; 480; 600
3 | It is {T(a)}. The train leaves at {T(a+b)}. How many minutes do you have? | {b} | {b+10} / {b-5} / {b+60} | Go to the next hour first: {60-a%60} minutes. Then {60-a%60} + {b-60+a%60} = {b}. | 465 30; 590 25; 705 35
3 | Mia reads for {a} minutes before dinner and {b} minutes after. Did she read for an hour? | {a+b>=60?"Yes, for "+(a+b)+" minutes":"No, only "+(a+b)+" minutes"} | {a+b>=60?"No, only ":"Yes, for "}{a+b-10} minutes / {a+b>=60?"No, only ":"Yes, for "}{a+b+10} minutes / No, only {a} minutes | {a} + {b} = {a+b}, and an hour is 60 minutes. | 35 25; 20 30; 40 25
3 | A cake goes in at {T(a)}. It bakes for {b} minutes and cools for {c}. When can you eat it? | {T(a+b+c)} | {T(a+b)} / {T(a+c)} / {T(a+b+c+10)} | {b} + {c} = {b+c} minutes. {b+c} minutes after {T(a)} is {T(a+b+c)}. | 840 30 15; 600 40 10; 965 25 20
3 | Which is the longest time? | {a} | {b} / {c} / {d} | Change them all to minutes. {a} is the longest. | 2_hours 90_minutes 1_hour half_an_hour; 75_minutes 1_hour 45_minutes half_an_hour; 1_day 20_hours 100_minutes 12_hours

# 2.money
1 | Which coins make 25 cents? | 2 dimes and 1 nickel | 2 nickels and 1 dime / 2 dimes and 1 penny / 5 pennies | 10 + 10 + 5 = 25. | -
1 | You have {a} one-dollar bills and 1 ten-dollar bill. How much is that? | {"$"+(10+a)} | {"$"+a} / {"$"+(a+1)} / {"$"+(a*10)} | 10 + {a} = {10+a}. | 4; 7; 3
2 | You have {P(a,"quarter")}, {P(b,"dime")}, and {c} pennies. How many cents is that? | {25*a+10*b+c} | {a+b+c} / {25*a+5*b+c} / {25*a+10*b} | {25*a} + {10*b} + {c} = {25*a+10*b+c}. | 2 1 3; 1 4 2; 3 1 4
2 | A snack costs {a} cents. You pay with 1 dollar. How much do you get back? | {100-a} cents | {a} cents / {110-a} cents / {100-a+1} cents | 1 dollar is 100 cents. 100 - {a} = {100-a}. | 65; 80; 45
2 | A hat costs {"$"+a} and gloves cost {"$"+b}. How much do both cost? | {"$"+(a+b)} | {"$"+(a-b)} / {"$"+(a+b-10)} / {"$"+(a+b+10)} | {a} + {b} = {a+b}. | 18 14; 27 15; 35 26
2 | You have quarters, dimes, and nickels. What is the fewest coins that make {a} cents? | {b} | {b+1} / {b+2} / {b+4} | {c} | 30 2 Use_1_quarter_and_1_nickel:_25_+_5_=_30.; 40 3 Use_1_quarter,_1_dime,_and_1_nickel:_25_+_10_+_5_=_40.; 60 3 Use_2_quarters_and_1_dime:_50_+_10_=_60.
3 | You have {"$"+a}. You buy a game for {"$"+b} and a ball for {"$"+c}. How much is left? | {"$"+(a-b-c)} | {"$"+(a-b)} / {"$"+(b+c)} / {"$"+(a-c)} | {b} + {c} = {b+c}, and {a} - {b+c} = {a-b-c}. | 50 23 12; 60 34 15; 80 46 19
3 | Jay saves {"$"+a} each week. How many weeks until he has {"$"+(a*b)}? | {b} | {a} / {b+1} / {a*b-a} | Count by {a}s to {a*b}. {b} × {a} = {a*b}. | 5 7; 10 6; 2 9
3 | {a} dimes or {b} quarters: which is worth more? | {a*10>b*25?a+" dimes":b+" quarters"} | {a*10>b*25?b+" quarters":a+" dimes"} / They are the same. / You can't tell. | {a} dimes is {a*10} cents. {b} quarters is {b*25} cents. | 6 2; 7 3; 4 2
3 | Lemonade is {a} cents a cup. Nell sells {b} cups. How many cents does she make? | {a*b} | {a+b} / {a*b+a} / {a} | Add {a} for each cup. {b} × {a} = {a*b}. | 25 3; 10 8; 20 4

# 2.measure
1 | How many inches are in 1 foot? | 12 | 10 / 3 / 100 | A foot is 12 inches, about the length of a big ruler. | -
1 | Which is about 1 {a} long? | {b} | {c} / {d} / {e} | {b} is about 1 {a} long. | inch a_paper_clip a_car a_door a_bed; foot a_ruler an_ant a_bus a_house; meter a_baseball_bat a_crayon a_coin a_street
2 | A table is {a} inches wide. A door is {b} inches wide. Will the table fit through? | {a<b?"Yes, "+a+" is less than "+b+".":"No, "+a+" is more than "+b+"."} | {a<b?"No, "+a+" is more than "+b+".":"Yes, "+a+" is less than "+b+"."} / Yes, every table fits. / No, doors are always too small. | Compare {a} and {b}. The table must be less wide than the door. | 28 32; 40 34; 30 36
2 | Dan threw a ball {a} feet. Kit threw it {b} feet farther. How far did Kit throw it? | {a+b} feet | {a-b} feet / {b} feet / {a+b-10} feet | {a} + {b} = {a+b}. | 37 15; 48 26; 59 13
2 | You measure a pen in inches and then in centimeters. Which number is bigger? | the number of centimeters | the number of inches / They are the same. / You can't tell. | A centimeter is shorter than an inch, so you need more of them. | -
2 | A fence has three parts: {a} feet, {b} feet, and {c} feet. How long is it? | {a+b+c} feet | {a+b} feet / {b+c} feet / {a+b+c+10} feet | {a} + {b} + {c} = {a+b+c}. | 12 15 20; 25 10 18; 14 16 21
3 | A ribbon is {a} inches. You cut off {b} inches and then {c} more. How long is it now? | {a-b-c} inches | {a-b} inches / {a+b+c} inches / {b+c} inches | {b} + {c} = {b+c}, and {a} - {b+c} = {a-b-c}. | 60 18 22; 75 30 16; 90 25 37
3 | A square has sides that are {a} inches. How far is it all the way around? | {4*a} inches | {a} inches / {2*a} inches / {a+4} inches | {a} + {a} + {a} + {a} = {4*a}. | 5; 10; 6
3 | A frog jumps {a} inches each time. How far does it go in {b} jumps? | {a*b} inches | {a+b} inches / {a*b+a} inches / {a} inches | Add {a} again and again. {b} × {a} = {a*b}. | 10 7; 5 6; 20 3

# 2.data
1 | {a} kids like red, {b} like blue, and {c} like green. Which color do the fewest kids like? | {a<b&&a<c?"red":b<c?"blue":"green"} | red / blue / green / They are the same. | {min(a,b,c)} is the smallest number. | 9 4 7; 12 15 8; 6 11 10
1 | Tally marks come in groups of 5. You see {a} full groups and {b} more marks. How many is that? | {a*5+b} | {a+b} / {a*5} / {a*5+b+5} | {a*5} + {b} = {a*5+b}. | 2 3; 3 1; 4 2
2 | A bar graph shows {a} sunny days and {b} rainy days. How many days is that? | {a+b} | {a-b} / {a} / {a+b+1} | {a} + {b} = {a+b}. | 18 12; 21 9; 16 14
2 | A picture graph shows 1 smile for each kid. The bus row has {a} smiles, and the walk row has {b}. How many more kids ride the bus? | {a-b} | {a+b} / {a} / {a-b+1} | {a} - {b} = {a-b}. | 14 6; 11 8; 17 9
2 | Five plants are {a}, {b}, {b}, {b}, and {c} inches tall. Which height do you see most? | {b} inches | {a} inches / {c} inches / {a+b} inches | Three of the plants are {b} inches tall. | 4 6 7; 3 5 9; 8 10 12
3 | {a} kids chose a snack. {b} chose fruit, {c} chose cheese, and the rest chose nuts. How many chose nuts? | {a-b-c} | {b+c} / {a-b} / {a-c} | {b} + {c} = {b+c}, and {a} - {b+c} = {a-b-c}. | 30 14 9; 25 11 6; 40 18 13
3 | Soccer has {a} votes and tennis has {b}. How many more votes does tennis need to tie? | {a-b} | {a+b} / {a-b+1} / {b} | {a} - {b} = {a-b}. | 23 15; 31 18; 27 9
3 | On Monday, {a} books were lent. On Tuesday, {b} more than that were lent. How many in both days? | {a+a+b} | {a+b} / {2*a} / {a+a+b+10} | Tuesday was {a} + {b} = {a+b}. Both days: {a} + {a+b} = {a+a+b}. | 20 5; 15 10; 32 6

# 2.frac
1 | A {a} is folded into {b} equal parts. What is each part called? | {c} | {d} / {e} / a whole | {b} equal parts are called {f}. | strip_of_paper 3 a_third a_half a_fourth thirds; map 2 a_half a_third a_fourth halves; towel 4 a_fourth a_half a_third fourths
1 | How many {a} make one whole? | {b} | {b+1} / {b-1} / {b+3} | A whole is made of {b} {a}. | thirds 3; halves 2; fourths 4
2 | Which is bigger: one {a} or one {b} of the same pie? | one {a} | one {b} / They are the same. / You can't tell. | Fewer parts means that each part is bigger. | half third; third fourth; half fourth
2 | A flag has 3 equal stripes. {a} {b} red. What part of the flag is red? | {c} | {d} / {e} / {f} | There are 3 equal parts, and {a} {b} red. | 2 are two_thirds one_third two_halves three_thirds; 1 is one_third two_thirds one_half one_fourth
2 | A sheet is cut into 4 parts, but one part is much bigger. Are they fourths? | No, the parts are not equal. | Yes, there are 4 parts. / Yes, all parts are fourths. / No, there are too many parts. | Fourths must all be the same size. | -
3 | Two halves, three thirds, and four fourths of a pie. What is the same about them? | Each one makes a whole pie. | Each has 2 parts. / Each is half a pie. / Each is a tiny slice. | When you have all of the equal parts, you have the whole. | -
3 | One half of a cake is the same as how many fourths? | 2 | 1 / 3 / 4 | Cut each half in two, and you get 4 fourths. One half is 2 of them. | -
3 | Ali cuts a square into 4 squares. Bea cuts the same size square into 4 triangles. Both cut equal parts. Whose part is bigger? | They are the same size. | Ali's / Bea's / You can't tell. | Each part is one fourth of the same size square, even if the shape is not the same. | -
3 | {a} friends share a pizza cut into {a} equal parts. Each eats 1 part. How much pizza is left? | none | one half / 1 part / all of it | {a} parts minus {a} parts leaves 0. | 3; 4; 2

# 2.shape
1 | How many angles does a {a} have? | {b} | {b+1} / {b-1} / {b+2} | An angle is where two sides meet. A {a} has {b}. | pentagon 5; hexagon 6; triangle 3
1 | Which shape has {a} sides? | {b} | {c} / {d} / {e} | A {b} has {a} sides. | 5 pentagon hexagon triangle square; 6 hexagon pentagon rectangle triangle; 8 octagon hexagon pentagon square
2 | You draw {a} triangles that do not touch. How many corners did you draw? | {3*a} | {a} / {a+3} / {3*a+3} | Each triangle has 3 corners. {a} × 3 = {3*a}. | 2; 4; 5
2 | How are a square and a rectangle alike? | Both have 4 square corners. | Both have 4 sides that must match. / Both are round. / Both have 3 sides. | A square has 4 equal sides, but a rectangle may have 2 long and 2 short sides. | -
2 | Which capital letter looks the same on both sides of a fold down the middle? | {a} | {b} / {c} / {d} | Fold the letter {a} down the middle, and the two sides match. | A F G R; M L P S; T J Q N
2 | How many faces does a {a} have? | {b} | {c} / {d} / {e} | Count the flat sides. There are {b}. | cube 6 4 8 12; shoe_box 6 4 5 8
3 | You put {a} square tiles in a row with no gaps. What shape do they make? | a long rectangle | a big square / a triangle / a hexagon | The row has 2 long sides and 2 short sides. | 3; 5
3 | A shape has {a} sides. You cut off one corner with a straight cut. How many sides does the new shape have? | {a+1} | {a} / {a-1} / {a+2} | The cut adds 1 new side. {a} + 1 = {a+1}. | 3; 4; 5
3 | A straight line cuts a hexagon in half from corner to corner. How many sides does each half have? | 4 | 3 / 6 / 5 | Each half has 3 of the old sides and the new cut. 3 + 1 = 4. | -
3 | Which shape has NO line that folds it into two matching halves? | the letter {a} | a circle / a square / a heart | No matter how you fold {a}, the two parts do not match. | F; J; R
3 | Lee says this must be a square because it has 4 equal sides. What else must Lee check? | that the corners are square | that it is big / that it is flat on the bottom / that it is blue | A leaning diamond can have 4 equal sides, but it does not have square corners. | -
`;
