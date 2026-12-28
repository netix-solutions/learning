// Math for grades 3 to 5: many different everyday situations, three or so number sets each.
export const MATH_35 = String.raw`
# 3.muldiv
1 | A spider has 8 legs. How many legs do {a} spiders have? | {8*a} | {a+8} / {8*a+8} / {8*a-2} | {a} × 8 = {8*a}. | 4; 7; 9
1 | {a} players split into {b} equal teams. How many are on each team? | {a/b} | {a-b} / {a/b+1} / {b} | {a} ÷ {b} = {a/b}. | 24 4; 30 5; 42 6
2 | Which fact helps you solve {a*b} ÷ {a}? | {a} × {b} = {a*b} | {a} + {b} = {a+b} / {a*b} - {a} = {a*b-a} / {a*b} + {a} = {a*b+a} | Division undoes multiplication. {a*b} ÷ {a} = {b}. | 7 8; 6 9; 8 4
2 | A theater has {a} rows with {b} seats. {c} seats are taken. How many are empty? | {a*b-c} | {a*b} / {a*b+c} / {a+b+c} | {a} × {b} = {a*b}, and {a*b} - {c} = {a*b-c}. | 6 8 19; 7 9 25; 5 12 34
2 | What number is missing? ? × {a} = {a*b} | {b} | {a} / {b+1} / {a*b-a} | {a*b} ÷ {a} = {b}. | 6 7; 9 8; 7 5
2 | {a} × {b} is the same as {a} × {b-2} plus what? | {2*a} | {a} / 2 / {a+2} | You still need 2 more groups of {a}. {a} × 2 = {2*a}. | 7 7; 6 9; 8 6
3 | {a} apples go into bags of {b}. How many are left over? | {a%b} | {floor(a/b)} / {b-a%b} / 0 | {floor(a/b)} × {b} = {floor(a/b)*b}, and {a} - {floor(a/b)*b} = {a%b}. | 29 6; 38 5; 53 8
3 | {a} kids ride in vans that hold {b}. How many vans are needed? | {floor(a/b)+1} | {floor(a/b)} / {a%b} / {floor(a/b)+2} | {floor(a/b)} vans hold {floor(a/b)*b}. The other {a%b} still need a van, and {floor(a/b)} + 1 = {floor(a/b)+1}. | 31 7; 44 8; 26 6
3 | Sue has {a} stamps. Raj has {b} times as many. How many do they have together? | {a+a*b} | {a*b} / {a+b} / {a*b-a} | Raj has {a} × {b} = {a*b}. Together, {a} + {a*b} = {a+a*b}. | 6 4; 9 3; 8 5
3 | Which is true for every whole number times 0? | The answer is 0. | The answer is the number. / The answer is 1. / The answer is 10. | Any number of groups with 0 in each makes 0. | -

# 3.perim
1 | Each side of a {a} is {b} cm. What is its perimeter? | {b*c} cm | {b+c} cm / {b*c+b} cm / {b*b} cm | It has {c} equal sides. {c} × {b} = {b*c}. | square 7 4; pentagon 6 5; hexagon 4 6
1 | A triangle has sides of {a}, {b}, and {c} inches. What is its perimeter? | {a+b+c} inches | {a+b} inches / {b+c} inches / {a*b} inches | {a} + {b} + {c} = {a+b+c}. | 5 7 9; 6 8 10; 11 4 9
2 | You walk once around a {a} by {b} meter pool. How far do you walk? | {2*(a+b)} meters | {a+b} meters / {a*b} meters / {2*a+b} meters | {a} + {b} = {a+b}, and {a+b} × 2 = {2*(a+b)}. | 25 10; 12 8; 20 15
2 | A square has a perimeter of {4*a} feet. How long is one side? | {a} feet | {4*a-4} feet / {2*a} feet / {a+4} feet | {4*a} ÷ 4 = {a}. | 9; 7; 12
3 | A rectangle has a perimeter of {2*(a+b)} cm. It is {a} cm long. How wide is it? | {b} cm | {2*(a+b)-a} cm / {2*b} cm / {a+b} cm | {2*(a+b)} ÷ 2 = {a+b}, and {a+b} - {a} = {b}. | 9 5; 12 7; 10 4
3 | You have {a} feet of ribbon to go around a {b} by {c} foot sign. How much ribbon is left? | {a-2*(b+c)} feet | {a-b-c} feet / {2*(b+c)} feet / {a-b*c} feet | The sign needs {b+c} × 2 = {2*(b+c)} feet. {a} - {2*(b+c)} = {a-2*(b+c)}. | 30 6 4; 40 9 5; 25 7 3
3 | Two squares with {a}-inch sides are joined to make a rectangle. What is its perimeter? | {6*a} inches | {8*a} inches / {4*a} inches / {2*a*a} inches | The sides that touch are now inside. 6 sides are left on the edge. 6 × {a} = {6*a}. | 5; 3; 10

# 3.area
1 | Which one would you use area to find? | how much carpet covers a floor | how long a fence is / how heavy a dog is / how far it is to school | Area tells how much flat space is covered. | -
1 | A stamp is {a} cm by {b} cm. What is its area? | {a*b} square cm | {a+b} square cm / {2*(a+b)} square cm / {a*b+a} square cm | {a} × {b} = {a*b}. | 3 2; 4 3; 5 4
2 | A wall is {a} feet by {b} feet. A window in it covers {c} square feet. How much wall is there to paint? | {a*b-c} square feet | {a*b} square feet / {a*b+c} square feet / {a+b-c} square feet | {a} × {b} = {a*b}, and {a*b} - {c} = {a*b-c}. | 10 8 12; 9 7 15; 12 8 20
2 | A rectangle has an area of {a*b} square inches. One side is {a} inches. How long is the other side? | {b} inches | {a*b-a} inches / {b+1} inches / {a+b} inches | {a*b} ÷ {a} = {b}. | 6 9; 8 7; 5 12
3 | An L shape is made from a {a} by {b} rectangle and a {c} by {d} rectangle that do not overlap. What is the total area? | {a*b+c*d} square units | {a*b} square units / {a*b-c*d} square units / {a+b+c+d} square units | {a} × {b} = {a*b}, and {c} × {d} = {c*d}. {a*b} + {c*d} = {a*b+c*d}. | 6 3 4 2; 7 4 3 3; 8 2 5 3
3 | Which garden has the same area as one that is {a} by {b} feet? | {c} by {d} feet | {a+1} by {b+1} feet / {a} by {a} feet / {c} by {d+1} feet | {a} × {b} = {a*b}, and {c} × {d} = {c*d}. | 6 4 8 3; 9 4 12 3; 10 2 5 4
3 | Pens A and B both have a perimeter of 20 feet. A is 5 by 5. B is 8 by 2. Which has more room? | Pen A | Pen B / They have the same room. / You can't tell. | 5 × 5 = 25, but 8 × 2 = 16. The same perimeter can hold different areas. | -

# 3.round
1 | Which two tens is {a} between? | {floor(a/10)*10} and {floor(a/10)*10+10} | {floor(a/10)*10-10} and {floor(a/10)*10} / {floor(a/10)*10+10} and {floor(a/10)*10+20} / {a-1} and {a+1} | {a} is more than {floor(a/10)*10} and less than {floor(a/10)*10+10}. | 47; 83; 126
2 | A bike costs {"$"+a}. About how much is that to the nearest ten? | {"$"+floor((a+5)/10)*10} | {"$"+(a%10<5?floor(a/10)*10+10:floor(a/10)*10)} / {"$"+floor((a+50)/100)*100} / {"$"+(a+10)} | The ones digit is {a%10}, so round {a%10<5?"down":"up"}. | 128; 173; 236
2 | Round {a} and {b} to the nearest ten. About how much is {a} + {b}? | {floor((a+5)/10)*10+floor((b+5)/10)*10} | {floor(a/10)*10+floor(b/10)*10-10} / {floor((a+5)/10)*10+floor((b+5)/10)*10+10} / {floor((a+5)/10)*10+floor((b+5)/10)*10+100} | {floor((a+5)/10)*10} + {floor((b+5)/10)*10} = {floor((a+5)/10)*10+floor((b+5)/10)*10}. | 48 31; 67 22; 39 56
3 | A number rounds to {a} to the nearest ten. Which could it be? | {a-4} | {a+6} / {a-7} / {a+9} | {a-4} is only 4 away from {a}. | 70; 150; 240
3 | What is the smallest whole number that rounds to {a} to the nearest hundred? | {a-50} | {a-49} / {a-100} / {a-5} | From {a-50} on, a number is close enough to round up to {a}. | 300; 600; 900
3 | A stadium has {a} fans. The news says about {floor((a+500)/1000)*1000}. How did they round? | to the nearest thousand | to the nearest ten / to the nearest hundred / They did not round. | {floor((a+500)/1000)*1000} has zeros in the hundreds, tens, and ones places. | 6842; 3127; 8736

# 3.time
1 | How many minutes are in {a} hours? | {60*a} | {a+60} / {100*a} / {60*a+30} | {a} × 60 = {60*a}. | 2; 3; 4
1 | Practice runs from {T(a)} to {T(a+b)}. How long is it? | {b} minutes | {b+5} minutes / {b-10} minutes / {b+60} minutes | {(a+b)%60} - {a%60} = {b}. | 965 35; 850 40; 1035 25
2 | A movie starts at {T(a)} and lasts {floor(b/60)} hour {b%60} minutes. When does it end? | {T(a+b)} | {T(a+b-60)} / {T(a+60)} / {T(a+b+10)} | Add 1 hour to get {T(a+60)}. Then add {b%60} minutes to get {T(a+b)}. | 1090 95; 795 100; 870 105
2 | It takes {a} minutes to walk to school. School starts at {T(b)}. When should you leave to get there on time? | {T(b-a)} | {T(b+a)} / {T(b-a+15)} / {T(b-60)} | Count back {a} minutes from {T(b)}. You get {T(b-a)}. | 25 500; 35 510; 20 485
2 | Four songs are each {a} minutes long. How long do they last in all? | {4*a} minutes | {a+4} minutes / {3*a} minutes / {4*a+4} minutes | 4 × {a} = {4*a}. | 3; 5; 6
3 | Jo does chores for {a} minutes and homework for {b} minutes. She starts at {T(c)}. When is she done? | {T(c+a+b)} | {T(c+a)} / {T(c+b)} / {T(c+a+b+15)} | {a} + {b} = {a+b} minutes. {a+b} minutes after {T(c)} is {T(c+a+b)}. | 25 40 945; 15 50 970; 35 30 990
3 | A plane leaves at {T(a)} and lands at {T(a+b)}. How long is the flight? | {floor(b/60)} hours {b%60} minutes | {floor(b/60)+1} hours {b%60} minutes / {floor(b/60)} hours {60-b%60} minutes / {P(floor(b/60)-1,"hour")} {b%60} minutes | Count {floor(b/60)} full hours from {T(a)} to {T(a+floor(b/60)*60)}. Then count {b%60} more minutes. | 560 145; 635 190; 485 135
3 | A roast needs {a} minutes for each pound. It weighs {b} pounds. How long will it cook? | {floor(a*b/60)} hour {a*b%60} minutes | {a+b} minutes / {floor(a*b/60)+1} hours {a*b%60} minutes / {floor(a*b/60)} hour {a*b%60+5} minutes | {a} × {b} = {a*b} minutes. {a*b} - 60 = {a*b-60}. | 20 5; 25 3; 30 3

# 3.word
1 | A pack has {a} markers. You buy {b} packs. How many markers do you have? | {a*b} | {a+b} / {a*b+a} / {a*b-b} | {b} × {a} = {a*b}. | 8 6; 12 4; 7 9
1 | {a} photos fill pages of {b}. How many pages are full? | {a/b} | {a-b} / {a/b+1} / {b} | {a} ÷ {b} = {a/b}. | 36 4; 48 6; 56 7
1 | A school needs {a} plates. It has {b}. How many more does it need? | {a-b} | {a+b} / {a-b+10} / {b} | {a} - {b} = {a-b}. | 320 185; 450 268; 275 196
2 | You buy {a} notebooks at {"$"+b} each and a {"$"+c} bag. How much do you spend? | {"$"+(a*b+c)} | {"$"+(a*b)} / {"$"+(a+b+c)} / {"$"+(a*(b+c))} | {a} × {b} = {a*b}, and {a*b} + {c} = {a*b+c}. | 4 3 15; 6 2 18; 5 4 12
2 | {a} eggs are packed in cartons of {b}. {c} cartons are sold. How many cartons are left? | {a/b-c} | {a/b} / {a/b+c} / {a-c} | {a} ÷ {b} = {a/b}, and {a/b} - {c} = {a/b-c}. | 72 12 2; 60 6 4; 84 12 3
2 | A rope is {a} feet long. You cut {b} pieces of {c} feet. How much rope is left? | {a-b*c} feet | {b*c} feet / {a-b-c} feet / {a+b*c} feet | {b} × {c} = {b*c}, and {a} - {b*c} = {a-b*c}. | 50 6 7; 40 4 8; 65 9 5
3 | Ana has {a} stickers. Ben has twice as many. Cal has {b} fewer than Ben. How many does Cal have? | {2*a-b} | {2*a} / {a-b} / {2*a+b} | Ben has {a} × 2 = {2*a}. Then {2*a} - {b} = {2*a-b}. | 18 9; 24 15; 35 20
3 | {a} kids and {b} adults go to the zoo. Each table seats {c}. How many tables do they need? | {(a+b)/c} | {a/c>floor(a/c)?floor(a/c):a/c} / {a+b-c} / {(a+b)/c+1} | {a} + {b} = {a+b}, and {a+b} ÷ {c} = {(a+b)/c}. | 34 8 6; 50 6 8; 27 9 4
3 | A baker makes {a} rolls. She puts {b} in each of {c} bags. The rest go in a basket. How many are in the basket? | {a-b*c} | {b*c} / {a-b-c} / {a-b} | {b} × {c} = {b*c}, and {a} - {b*c} = {a-b*c}. | 60 6 8; 75 9 7; 50 5 9
3 | Tickets cost {"$"+a} for kids and {"$"+b} for adults. What do {c} kids and 2 adults pay? | {"$"+(a*c+2*b)} | {"$"+(a*c+b)} / {"$"+(a+b)} / {"$"+((a+b)*c)} | {a} × {c} = {a*c}, and 2 × {b} = {2*b}. {a*c} + {2*b} = {a*c+2*b}. | 5 9 4; 6 10 3; 4 7 5
3 | What do you NOT need to know? A {a}-year-old buys {b} bags of {c} oranges. How many oranges is that? | the age | the number of bags / the oranges in each bag / the question | You only need {b} × {c} = {b*c}. | 9 4 6; 8 5 7; 10 3 8

# 3.data
1 | On a graph, each {a} stands for {b} {c}. How many {c} do {d} of them stand for? | {b*d} | {b+d} / {d} / {b*d+b} | {d} × {b} = {b*d}. | sun 2 days 7; leaf 10 trees 4; ball 5 games 6
1 | A bar graph has a scale of 0, {a}, {2*a}, {3*a}. A bar stops at {2*a}. What does it show? | {2*a} | 2 / {a} / {3*a} | Read the number on the scale that lines up with the top of the bar. It is {2*a}. | 5; 10; 20
2 | On a graph, each cup stands for {a} drinks. A row has {b} full cups and half a cup. How many drinks is that? | {a*b+a/2} | {a*b} / {a*b+a} / {b+1} | {b} × {a} = {a*b}, and half a cup is {a/2}. {a*b} + {a/2} = {a*b+a/2}. | 4 5; 10 3; 6 4
2 | You want to show {a*b} votes. Each check mark stands for {a} votes. How many marks do you draw? | {b} | {a*b} / {b+1} / {a+b} | {a*b} ÷ {a} = {b}. | 5 9; 4 7; 10 6
2 | A line plot has {a} marks above 3 inches and {b} marks above 4 inches. How many things were measured? | {a+b} | 7 / {a*b} / {a+b+7} | Each mark is one thing. {a} + {b} = {a+b}. | 6 8; 5 9; 7 4
3 | Sales were {a} on Friday, {b} on Saturday, and {c} on Sunday. How many more were sold on Saturday than on the other two days together? | {b-a-c} | {b-a} / {b-c} / {a+b+c} | {a} + {c} = {a+c}, and {b} - {a+c} = {b-a-c}. | 20 75 30; 15 60 25; 35 98 40
3 | On a graph, each book stands for {a} books read. Ty has {b} pictures. He reads {a*c} more books. How many pictures should he have now? | {b+c} | {b+a*c} / {b} / {b+c+1} | {a*c} ÷ {a} = {c} more pictures, and {b} + {c} = {b+c}. | 5 4 3; 4 6 2; 10 3 5
3 | A table shows {a} cats, {b} dogs, and some birds. There are {c} pets in all. How many are birds? | {c-a-b} | {a+b} / {c-a} / {c-b} | {a} + {b} = {a+b}, and {c} - {a+b} = {c-a-b}. | 24 37 80; 16 29 60; 45 38 100

# 3.frac
1 | A bar is cut into {b} equal parts. {a} are shaded. What fraction is shaded? | {a}/{b} | {b-a}/{b} / {a}/{b-a} / {b}/{a} | The bottom number tells how many equal parts. The top tells how many are shaded. | 3 8; 2 5; 5 6
1 | In the fraction {a}/{b}, what does the {b} tell you? | The whole has {b} equal parts. | {b} parts are shaded. / There are {b} wholes. / Take away {b}. | The bottom number is the number of equal parts in the whole. | 3 4; 5 8; 2 3
2 | Which is greater: 1/{a} or 1/{b}? | 1/{min(a,b)} | 1/{max(a,b)} / They are equal. / You can't tell. | Fewer equal parts means that each part is bigger. | 3 6; 8 4; 5 10
2 | Point P is {a} jumps of 1/{b} from 0 on a number line. What number is at P? | {a}/{b} | {b}/{a} / 1/{b} / {a+1}/{b} | Each jump is 1/{b}, so {a} jumps is {a}/{b}. | 3 4; 5 6; 2 8
2 | How many {a} are in {b} whole pies? | {c} | {c+b} / {b} / {c-b} | Each pie has {c/b} {a}. {b} × {c/b} = {c}. | fourths 2 8; thirds 3 9; sixths 2 12
3 | Ira ate {a}/{b} of a pizza. Kim ate {c}/{b} of the same pizza. How much did they eat together? | {a+c}/{b} | {a+c}/{2*b} / {a}/{b} / {c}/{b} | The pieces are the same size. {a}/{b} + {c}/{b} = {a+c}/{b}. | 2 8 3; 1 6 4; 3 10 4
3 | Which fraction is the same as {a} wholes? | {a*b}/{b} | {a}/{b} / {b}/{a*b} / {a+b}/{b} | Each whole is {b}/{b}. {a} × {b} = {a*b}, so it is {a*b}/{b}. | 2 3; 3 4; 5 2
3 | Which list goes from least to greatest? | {a}/{d}, {b}/{d}, {c}/{d} | {c}/{d}, {b}/{d}, {a}/{d} / {b}/{d}, {a}/{d}, {c}/{d} / {a}/{d}, {c}/{d}, {b}/{d} | The parts are all the same size, so compare the top numbers: {a}, {b}, {c}. | 1 4 5 6; 2 3 7 8; 1 2 4 5
3 | Max ate 1/2 of a small cake. Ivy ate 1/2 of a big cake. Who ate more cake? | Ivy | Max / They ate the same. / No one ate cake. | Half of a bigger whole is bigger. | -

# 3.shape
1 | What do we call any flat shape with 4 straight sides? | a quadrilateral | a triangle / a pentagon / a circle | Quad means four. | -
1 | Which one is NOT a quadrilateral? | a {a} | a square / a rectangle / a rhombus | A {a} does not have 4 sides. | pentagon; triangle; hexagon
2 | Which one is true about every {a}? | {b} | {c} / {d} / {e} | That is part of what makes it a {a}. | square It_has_4_equal_sides_and_4_right_angles. It_has_5_corners. Its_sides_are_curved. It_has_only_1_right_angle.; rectangle It_has_4_right_angles. It_has_4_equal_sides. It_has_3_sides. It_has_no_right_angles.; rhombus It_has_4_equal_sides. It_has_4_right_angles. It_has_6_sides. It_has_no_equal_sides.
2 | How many lines of symmetry does a {a} have? | {b} | {c} / {d} / {e} | Count each fold that makes two matching halves. | square 4 1 2 0; rectangle_that_is_not_a_square 2 4 1 0
2 | Two lines on a page never meet, no matter how long they are. What are they? | parallel | perpendicular / curved / equal | Parallel lines stay the same distance apart, like train tracks. | -
3 | Is every square a rectangle? | Yes, it has 4 right angles. | No, its sides are equal. / No, a square is smaller. / Only if it is turned. | A rectangle is any 4-sided shape with 4 right angles. A square has those. | -
3 | I have 4 sides. Just one pair of my sides is parallel. What am I? | a trapezoid | a square / a rhombus / a triangle | A square and a rhombus each have two pairs of parallel sides. | -
3 | A shape has 4 equal sides but no right angles. What is it? | a rhombus | a square / a rectangle / a triangle | With right angles, it would be a square. | -
3 | You see half of a {a} on a fold line. The half has {P(b,"corner")} {b===1?"that is":"that are"} not on the fold. How many corners will the whole shape have off the fold? | {2*b} | {b} / {b+2} / {2*b+2} | The other half matches. {b} × 2 = {2*b}. | star 4; kite 1; hexagon 2

# 4.mul
1 | A bus holds {a} people. How many people fit on {b} buses? | {a*b} | {a+b} / {a*b-10} / {a*b+a} | {b} × {a} = {a*b}. | 48 6; 52 4; 36 7
2 | A school orders {a} boxes of {b} pencils. How many pencils is that? | {a*b} | {a*b-a} / {a*b+100} / {a+b} | {a} × {b} = {a*b}. Break it apart: {floor(a/10)*10} × {b} = {floor(a/10)*10*b}, and {a%10} × {b} = {a%10*b}. | 24 15; 32 24; 18 25
2 | Which shows a way to break apart {a} × {b}? | {floor(a/10)*10} × {b} + {a%10} × {b} | {floor(a/10)} × {b} + {a%10} × {b} / {floor(a/10)*10} × {b} + {a%10} / {floor(a/10)*10} + {a%10} × {b} | {a} is {floor(a/10)*10} + {a%10}. {floor(a/10)*10*b} + {a%10*b} = {a*b}. | 43 6; 58 7; 72 9
3 | A farmer plants {a} rows of {b} trees. {c} trees do not grow. How many trees grow? | {a*b-c} | {a*b} / {a*b+c} / {a+b-c} | {a} × {b} = {a*b}, and {a*b} - {c} = {a*b-c}. | 14 22 17; 25 16 38; 12 35 29
3 | About how many is {a} × {b}? Round each number to the nearest ten first. | {C(floor((a+5)/10)*10*floor((b+5)/10)*10)} | {C(floor((a+5)/10)*10*floor((b+5)/10))} / {C(floor((a+5)/10)*10*floor((b+5)/10)*100)} / {C(floor((a+5)/10)*10+floor((b+5)/10)*10)} | {floor((a+5)/10)*10} × {floor((b+5)/10)*10} = {C(floor((a+5)/10)*10*floor((b+5)/10)*10)}. | 38 21; 52 49; 67 33
3 | One week is 7 days. A shop sells {a} cups each day. How many cups does it sell in {b} weeks? | {C(7*a*b)} | {C(7*a)} / {C(a*b)} / {C(7*a*b+a)} | 7 × {b} = {7*b} days, and {7*b} × {a} = {C(7*a*b)}. | 125 2; 60 3; 85 4

# 4.div
1 | {a} cookies are packed {b} to a box. How many boxes are filled? | {a/b} | {a-b} / {a/b+1} / {a/b-1} | {a} ÷ {b} = {a/b}. | 96 8; 84 7; 108 9
2 | {a} ÷ {b} has a remainder. What is it? | {a%b} | {floor(a/b)} / {b-a%b} / 0 | {b} × {floor(a/b)} = {floor(a/b)*b}, and {a} - {floor(a/b)*b} = {a%b}. | 87 6; 95 4; 130 9
2 | A {a}-page book is read in {b} days, with the same number of pages each day. How many pages is that each day? | {a/b} | {a/b+2} / {a-b} / {a/b-3} | {a} ÷ {b} = {a/b}. | 156 6; 224 8; 189 7
3 | {a} people need rides. Each car holds {b}. How many cars are needed? | {floor(a/b)+1} | {floor(a/b)} / {a%b} / {floor(a/b)+2} | {a} ÷ {b} is {floor(a/b)} with {a%b} left over. Those people need one more car. {floor(a/b)} + 1 = {floor(a/b)+1}. | 62 5; 75 4; 100 6
3 | You have {a} inches of wire. Each hook takes {b} inches. How many whole hooks can you make? | {floor(a/b)} | {floor(a/b)+1} / {a%b} / {a-b} | {b} × {floor(a/b)} = {floor(a/b)*b}. The {a%b} inches left over are not enough for another hook. | 94 7; 125 8; 77 6
3 | {b} friends split a {"$"+a} bill and each add a {"$"+c} tip. How much does each pay? | {"$"+(a/b+c)} | {"$"+(a/b)} / {"$"+(a+c)} / {"$"+(a/b-c)} | {a} ÷ {b} = {a/b}, and {a/b} + {c} = {a/b+c}. | 92 4 3; 85 5 2; 114 6 4

# 4.place
1 | In {C(a)}, which digit is in the {b} place? | {c} | {d} / {e} / {f} | Count places from the right: ones, tens, hundreds, thousands. | 48215 thousands 8 4 2 1; 73902 hundreds 9 3 0 7; 156340 ten_thousands 5 1 6 3
2 | The 6 in 6,000 is how many times the value of the 6 in {a}? | {b} | {b*10} / {b/10} / 6 | 6,000 ÷ {a} = {b}. | 600 10; 60 100
2 | Which number is {C(a)} rounded to the nearest thousand? | {C(floor((a+500)/1000)*1000)} | {C(floor(a/1000)*1000+(a%1000<500?1000:0))} / {C(floor((a+50)/100)*100)} / {C(floor((a+5)/10)*10)} | The hundreds digit is {floor(a/100)%10}, so round {a%1000<500?"down":"up"}. | 26481; 53729; 84365
2 | How do you write {a} in digits? | {C(b)} | {C(c)} / {C(d)} / {C(e)} | Say the thousands first, and then the rest: {C(b)}. | twelve_thousand_forty 12040 12400 1240 120040; three_hundred_five_thousand_six 305006 35006 305600 300506; ninety_thousand_two_hundred 90200 9200 92000 90020
3 | Four towns count their people. Which number is the greatest? | {C(max(a,b,c,d))} | {C(a)} / {C(b)} / {C(c)} / {C(d)} | Compare the biggest places first. {C(max(a,b,c,d))} is the greatest. | 45908 45980 45098 44999; 120450 102540 120405 112999; 78123 87123 87132 78321
3 | A number has 4 ten thousands, {a} hundreds, and {b} ones. What is it? | {C(40000+a*100+b)} | {C(4000+a*100+b)} / {C(40000+a*10+b)} / {C(40000+a*1000+b)} | 40,000 + {a*100} + {b} = {C(40000+a*100+b)}. | 7 3; 2 9; 5 6

# 4.factor
1 | What are all the factors of {a}? | {b} | {c} / {d} / {e} | Find each pair of numbers that multiplies to {a}. | 6 1,_2,_3,_6 2,_3 1,_6 6,_12,_18; 10 1,_2,_5,_10 2,_5 1,_10 10,_20,_30; 15 1,_3,_5,_15 3,_5 1,_15 15,_30,_45
2 | Which number is prime? | {a} | {b} / {c} / {d} | {a} has only two factors: 1 and {a}. | 17 15 21 27; 23 25 33 39; 31 35 49 51
2 | Which number is a multiple of both {a} and {b}? | {a*b} | {a*b+a} / {a*b-1} / {a+b} | {a} × {b} = {a*b}. | 3 5; 4 7; 5 9
2 | Is {a} prime or composite? | composite, because {b} × {c} = {a} | prime, because it is odd / prime, because it is big / neither, because it is odd | A composite number has more than two factors. {b} × {c} = {a}. | 51 3 17; 57 3 19; 91 7 13
3 | Red lights blink every {a} seconds. Blue lights blink every {b} seconds. They blink together now. In how many seconds will they blink together again? | {a*b/G(a,b)} | {a+b} / {a*b/G(a,b)-a} / {2*a*b} | Find the first number that both count to: {a} × {b/G(a,b)} = {a*b/G(a,b)}, and {b} × {a/G(a,b)} = {a*b/G(a,b)}. | 4 6; 6 9; 5 8
3 | {a} girls and {b} boys make teams that match, with no one left over. What is the most teams they can make? | {G(a,b)} | {G(a,b)*2} / {a-b} / {G(a,b)-1} | {a} ÷ {G(a,b)} = {a/G(a,b)}, and {b} ÷ {G(a,b)} = {b/G(a,b)}. No bigger number divides both. | 24 18; 20 12; 30 25

# 4.frac
1 | You cut each {a} of a pan in half. How many {b} is 1 {a}? | 2 | 1 / 4 / 3 | Cutting each part in two gives twice as many parts, so 1 {a} is 2 {b}. | third sixths; fourth eighths; fifth tenths
2 | Which fraction is greater than 1/2? | {a}/{b} | {c}/{d} / {e}/{f} / {floor(b/2)-1}/{b} | Half of {b} is {b/2}, and {a} is more than that. | 5 8 2 6 4 8; 7 12 3 8 5 10; 4 6 3 10 2 4
2 | Write {a}/{b} as a mixed number. | {floor(a/b)} {a%b}/{b} | {floor(a/b)+1} {a%b}/{b} / {a%b} {floor(a/b)}/{b} / {floor(a/b)} {b}/{a%b} | {floor(a/b)} × {b} = {floor(a/b)*b}, and {a} - {floor(a/b)*b} = {a%b}. So {floor(a/b)} wholes and {a%b}/{b} are left. | 11 4; 17 5; 13 3
3 | Tia ran {a}/{b} mile. Omar ran {c}/{d} mile. Who ran farther? | {a*d>c*b?"Tia":"Omar"} | {a*d>c*b?"Omar":"Tia"} / They ran the same. / You can't tell. | Use the same bottom number: {a}/{b} = {a*d}/{b*d}, and {c}/{d} = {c*b}/{b*d}. | 2 3 3 5; 3 4 5 6; 5 8 2 3
3 | A cup is {a}/{b} full. Which mark is at the same height? | {a*2}/{b*2} | {a}/{b*2} / {a+2}/{b+2} / {a*2}/{b} | Multiply the top and bottom by 2. {a} × 2 = {a*2}, and {b} × 2 = {b*2}. | 3 5; 2 3; 5 6
3 | Which of these is closest to 1? | {b-1}/{b} | {a-1}/{a} / 1/{b} / 1/2 | It is just 1/{b} away from 1, and that is the smallest gap. | 4 10; 5 12; 3 8

# 4.dec
1 | Which decimal is the same as {a}/10? | 0.{a} | 0.0{a} / {a}.0 / {a}.10 | The first place after the point is tenths. | 3; 8; 6
2 | Which is greater: 0.{a} or 0.{b}? | 0.{a} | 0.{b} / They are equal. / You can't tell. | 0.{a} is the same as 0.{a}0, and {a}0 hundredths is more than {b} hundredths. | 5 38; 7 64; 4 19
2 | How much money is {a}/100 of a dollar? | {M(a)} | {M(a*10)} / {"$"+a+".00"} / {M(a+10)} | One hundredth of a dollar is 1 cent, so this is {a} cents. | 45; 8; 72
3 | {a} dimes and {b} pennies are what part of a dollar? | {D((a*10+b)/100)} | {D((a+b)/100)} / {D((b*10+a)/100)} / {D((a*10+b)/10)} | {a} dimes is {a*10} cents. {a*10} + {b} = {a*10+b} cents, or {D((a*10+b)/100)} of a dollar. | 3 7; 6 2; 8 5
3 | {a}/10 + {b}/100 = ? | {10*a+b}/100 | {a+b}/110 / {a+b}/100 / {a+b}/10 | {a}/10 is {10*a}/100. Then {10*a} + {b} = {10*a+b}. | 3 7; 5 21; 2 45
3 | Which snail went the farthest? | {D(max(a,b,c,d))} meters | {D(a)} meters / {D(b)} meters / {D(c)} meters / {D(d)} meters | Compare the tenths first, and then the hundredths. {D(max(a,b,c,d))} is the greatest. | 0.6 0.58 0.09 0.49; 0.71 0.8 0.79 0.08; 0.35 0.3 0.4 0.29

# 4.angle
1 | Which kind of angle is the corner of a {a}? | right | acute / obtuse / straight | A square corner is a right angle, 90 degrees. | book; door; sheet_of_paper
1 | A clock says {a}:00. What kind of angle do the hands make? | {b} | {c} / {d} / {e} | Each number on the clock is 30 degrees from the next. The angle is {f} degrees. | 3 right acute obtuse straight 90; 2 acute right obtuse straight 60; 4 obtuse right acute straight 120; 6 straight right acute obtuse 180
2 | A pizza slice has a {a}-degree angle. How many slices like it make a whole pizza? | {360/a} | {180/a} / {360/a+2} / {a} | A whole circle is 360 degrees. 360 ÷ {a} = {360/a}. | 45; 60; 30
2 | Two angles next to each other are {a} and {b} degrees. What angle do they make together? | {a+b} degrees | {max(a,b)-min(a,b)} degrees / {a+b+10} degrees / {180-a-b} degrees | {a} + {b} = {a+b}. | 35 40; 62 28; 85 45
2 | A gate opens {a} degrees. Then it opens {b} degrees more. Has it opened past a right angle? | {a+b>90?"Yes, it is at "+(a+b)+" degrees.":"No, it is at "+(a+b)+" degrees."} | {a+b>90?"No, ":"Yes, "}it is at {a+b} degrees. / No, it is at {a} degrees. / No, it is at {b} degrees. | {a} + {b} = {a+b}, and a right angle is 90 degrees. | 55 50; 40 35; 70 45
3 | Three angles make a straight line. Two are {a} and {b} degrees. What is the third? | {180-a-b} degrees | {a+b} degrees / {180-a} degrees / {190-a-b} degrees | {a} + {b} = {a+b}, and 180 - {a+b} = {180-a-b}. | 60 45; 85 30; 110 25
3 | Four equal angles fill a {a}-degree angle. How big is each one? | {a/4} degrees | {a/2} degrees / {a-4} degrees / {a/4+5} degrees | {a} ÷ 4 = {a/4}. | 180; 120; 100
3 | A skater spins around {a} full times. How many degrees is that? | {360*a} | {180*a} / {360*a+90} / {360+a} | One full turn is 360 degrees. {a} × 360 = {360*a}. | 2; 3
3 | You face north and turn {a} degrees to the right. Which way do you face? | {b} | {c} / {d} / {e} | Each 90 degrees is a quarter turn: east, then south, then west. | 90 east west south north; 180 south east west north; 270 west east south north

# 4.fracadd
1 | You drink {a}/{c} of a bottle and then {b}/{c} more. How much of the bottle did you drink? | {a+b}/{c} | {a+b}/{2*c} / {c-a-b}/{c} / {a*b}/{c} | {a}/{c} + {b}/{c} = {a+b}/{c}. | 2 3 8; 1 4 6; 3 4 10
2 | A trail is {a}/{c} mile. You have walked {b}/{c} mile. How far is left? | {a-b}/{c} mile | {a+b}/{c} mile / {a-b}/{2*c} mile / {b}/{c} mile | {a}/{c} - {b}/{c} = {a-b}/{c}. | 7 3 8; 9 2 10; 5 1 6
2 | You painted {a}/{b} of a fence. How much is left to paint? | {b-a}/{b} | {a}/{b} / {b-a}/{2*b} / {b}/{a} | The whole fence is {b}/{b}. {b}/{b} - {a}/{b} = {b-a}/{b}. | 5 12; 3 8; 7 10
2 | Which sum equals {a}/{b}? | 1/{b} + {a-1}/{b} | 1/{b} + {a}/{b} / 1/{a} + 1/{b} / {a}/{b} + 1/{a} | 1 + {a-1} = {a}, and the parts stay the same size. | 5 8; 4 6; 7 12
3 | {a} {b}/{d} + {c}/{d} = ? | {a+floor((b+c)/d)}{(b+c)%d?" "+(b+c)%d+"/"+d:""} | {a} {b+c}/{2*d} / {a+c} {b}/{d} / {a} {max(b,c)}/{d} | {b}/{d} + {c}/{d} = {b+c}/{d}. {b+c>=d?"That is more than or equal to 1 whole, so add it to "+a+".":"Keep the "+a+" whole."} | 2 3 4 5; 1 2 1 4; 3 5 3 8
3 | A recipe uses {a}/{c} cup of milk. You make it {b} times. How much milk do you need? | {a*b}/{c} cups | {a+b}/{c} cups / {a*b}/{b*c} cups / {a}/{b*c} cups | {b} × {a} = {a*b}, so it is {a*b}/{c}. | 2 4 3; 3 3 4; 1 5 2
3 | A plank is {a} feet. You cut off {b}/{c} foot. How long is it now? | {a-1} {c-b}/{c} feet | {a} {b}/{c} feet / {a-1} {b}/{c} feet / {a} {c-b}/{c} feet | Change 1 foot to {c}/{c}. {c}/{c} - {b}/{c} = {c-b}/{c}, and {a} - 1 = {a-1} whole feet are left. | 5 1 4; 3 2 3; 8 3 8

# 4.convert
1 | A fish weighs {a} pounds. How many ounces is that? (1 pound is 16 ounces.) | {16*a} | {a+16} / {16*a+16} / {12*a} | {a} × 16 = {16*a}. | 3; 5; 2
1 | How many days are in {a} weeks? | {7*a} | {a+7} / {5*a} / {7*a+7} | {a} × 7 = {7*a}. | 6; 8; 12
2 | A jug holds {a} gallons. How many quarts is that? (1 gallon is 4 quarts.) | {4*a} | {a+4} / {2*a} / {8*a} | {a} × 4 = {4*a}. | 3; 5; 9
2 | A baby is {P(a,"foot","feet")} {b} inches long. How many inches is that? | {12*a+b} | {a+b} / {12*a} / {10*a+b} | {a} × 12 = {12*a}, and {12*a} + {b} = {12*a+b}. | 1 9; 2 3; 2 11
2 | Which is longer: {a} feet or {b} yards? | {a>3*b?a+" feet":b+" yards"} | {a>3*b?b+" yards":a+" feet"} / They are the same. / You can't tell. | {b} yards is {b} × 3 = {3*b} feet. | 10 3; 14 5; 7 2
3 | A pitcher has {a} liters of juice. You fill {b} cups with {c} milliliters each. How many milliliters are left? | {1000*a-b*c} | {b*c} / {1000*a} / {1000*a-c} | {a} liters is {1000*a} milliliters. {b} × {c} = {b*c}, and {1000*a} - {b*c} = {1000*a-b*c}. | 2 6 250; 3 8 300; 4 9 200
3 | A race is {a} kilometers. You have run {b} meters. How many meters are left? | {1000*a-b} | {1000*a} / {100*a-b>0?100*a-b:1000*a+b} / {1000*a-b+100} | {a} × 1000 = {1000*a}, and {1000*a} - {b} = {1000*a-b}. | 5 3200; 3 1750; 10 6400
3 | A class is {a} minutes long. There are {b} classes each day. How long is that in hours? | {a*b/60} hours | {a*b} hours / {a*b/60+1} hours / {a*b/100} hours | {a} × {b} = {a*b} minutes, and {a*b} ÷ 60 = {a*b/60}. | 45 4; 40 6; 50 6

# 4.pattern
1 | A pattern starts at {a} and adds {b} each time. What is the 4th number? | {a+3*b} | {a+4*b} / {a+2*b} / {4*b} | {a}, {a+b}, {a+2*b}, {a+3*b}. | 5 6; 12 9; 7 11
1 | What is the rule? {a}, {a*b}, {a*b*b}, {a*b*b*b} | multiply by {b} | add {a*b-a} / add {b} / multiply by {b+1} | {a} × {b} = {a*b}, and {a*b} × {b} = {a*b*b}. | 2 3; 1 4; 3 2
2 | What number comes next? {a}, {a-b}, {a-2*b}, {a-3*b}, ? | {a-4*b} | {a-3*b+b} / {a-4*b+1} / {a-5*b} | It goes down by {b}. {a-3*b} - {b} = {a-4*b}. | 90 12; 200 25; 75 8
2 | Squares are made with toothpicks: 1 square takes 4, and each square after that takes 3 more. How many for {a} squares in a row? | {3*a+1} | {4*a} / {3*a} / {3*a+4} | The first takes 4, and {a-1} more take {a-1} × 3 = {3*a-3}. 4 + {3*a-3} = {3*a+1}. | 4; 6; 10
2 | Beads repeat: red, blue, blue, green. What color is bead {a}? | {b} | {c} / {d} / yellow | The pattern has 4 beads. {a%4 ? a+" is "+floor(a/4)+" full patterns and "+a%4+" more, so it matches bead "+a%4 : a+" is "+a/4+" full patterns, so it is the last bead"} in the pattern. | 13 red blue green; 18 blue red green; 24 green blue red
3 | An input of {a} gives {a*c+d}. An input of {b} gives {b*c+d}. What is the rule? | multiply by {c}, then add {d} | add {a*c+d-a} / multiply by {c} / multiply by {c+1}, then add {d} | {a} × {c} = {a*c}, and {a*c} + {d} = {a*c+d}. It works for {b}, too: {b} × {c} = {b*c}, and {b*c} + {d} = {b*c+d}. | 2 5 3 1; 3 6 4 2; 4 7 2 5
3 | A plant doubles its leaves each week. It has {a} leaves now. How many will it have in {b} weeks? | {a*2**b} | {a*2*b} / {a+2*b} / {a*2**(b-1)} | Double {a} again and again, {b} times, and you get {a*2**b}. | 3 4; 5 3; 2 5
3 | A pattern starts at 1 and adds {a} each time. All of its numbers are odd. Why? | You start odd and add an even number. | {a} is odd. / You add an odd number. / All patterns are odd. | An odd number plus an even number is always odd. | 4; 6; 10

# 5.dec
1 | A pen costs {M(a)}, and a pad costs {M(b)}. What do they cost together? | {M(a+b)} | {M(a+b-100)} / {M(a+b+10)} / {M(b-a)} | {M(a)} + {M(b)} = {M(a+b)}. | 125 340; 275 450; 189 265
2 | You pay for a {M(a)} lunch with a ten-dollar bill. How much do you get back? | {M(1000-a)} | {M(1100-a)} / {M(a)} / {M(1010-a)} | $10.00 - {M(a)} = {M(1000-a)}. | 635; 480; 725
2 | In {D(a)}, what is the value of the {b}? | {c} | {d} / {e} / {f} | Look at its place after the point. | 4.372 7 7_hundredths 7_tenths 7_thousandths 7_ones; 0.856 6 6_thousandths 6_hundredths 6_tenths 6_ones; 9.148 1 1_tenth 1_hundredth 1_thousandth 1_one
2 | Round {D(a)} to the nearest {b}. | {c} | {d} / {e} / {f} | Look at the next digit to the right. 5 or more rounds up. | 3.468 tenth 3.5 3.4 3.47 3; 7.243 hundredth 7.24 7.25 7.2 7; 12.86 whole_number 13 12 12.9 10
3 | A runner's times are {D(a)}, {D(b)}, and {D(c)} seconds. Which is the fastest? | {D(min(a,b,c))} seconds | {D(a)} seconds / {D(b)} seconds / {D(c)} seconds / They are the same. | The fastest time is the smallest number. {D(min(a,b,c))} is the smallest. | 12.4 12.38 12.09; 9.95 10.1 9.9; 15.07 15.7 15.17
3 | A trail is {D(a)} miles long. It has a sign at {D(b)} miles and another at {D(c)} miles. How far apart are the signs? | {D(c-b)} miles | {D(a-c)} miles / {D(b+c)} miles / {D(a-b)} miles | {D(c)} - {D(b)} = {D(c-b)}. You do not need the length of the trail. | 8.5 2.75 6.2; 5.4 1.6 4.25; 9 3.8 7.15
3 | A bag weighs {D(a)} kilograms. It loses {D(b)} kilograms and then gains {D(c)}. What does it weigh now? | {D(a-b+c)} kilograms | {D(a-b)} kilograms / {D(a+b+c)} kilograms / {D(a-b-c)} kilograms | {D(a)} - {D(b)} = {D(a-b)}, and {D(a-b)} + {D(c)} = {D(a-b+c)}. | 6.5 1.25 0.4; 10 3.6 1.15; 8.2 2.5 0.75

# 5.frac
1 | You walk {a}/{c} mile to the store and {b}/{c} mile to the park. How far do you walk? | {S(a+b,c)} mile | {a+b}/{2*c} mile / {a*b}/{c} mile / {S(a,c)} mile | {a}/{c} + {b}/{c} = {a+b}/{c}{S(a+b,c)!==(a+b)+"/"+c?", which is the same as "+S(a+b,c):""}. | 2 3 8; 1 5 12; 3 4 10
2 | You mix {a}/{b} cup of oats and {c}/{d} cup of nuts. How much is in the bowl? | {S(a*d+c*b,b*d)} cup | {a+c}/{b+d} cup / {a+c}/{b*d} cup / {S(a,b)} cup | Use the same bottom number: {a*d}/{b*d} + {c*b}/{b*d} = {a*d+c*b}/{b*d}{S(a*d+c*b,b*d)!==(a*d+c*b)+"/"+(b*d)?", or "+S(a*d+c*b,b*d):""}. | 1 2 1 3; 1 4 2 3; 2 5 1 2
2 | A tank is {a}/{b} full. You use {c}/{d} of a tank. How full is it now? | {S(a*d-c*b,b*d)} | {a+c}/{b+d} / {S(a*d+c*b,b*d)} / {S(c,d)} / {S(a,b)} | Use the same bottom number: {a*d}/{b*d} - {c*b}/{b*d} = {a*d-c*b}/{b*d}{S(a*d-c*b,b*d)!==(a*d-c*b)+"/"+(b*d)?", or "+S(a*d-c*b,b*d):""}. | 3 4 1 3; 5 6 1 2; 7 8 2 3
3 | About how much is {a}/{b} + {c}/{d}? | {e} | {f} / {g} / {h} | Each fraction is close to 0, 1/2, or 1. Add those easy numbers. | 9 10 1 12 about_1 about_2 about_0 about_10; 7 8 11 12 about_2 about_1 about_1/2 about_18; 5 9 6 11 about_1 about_2 about_0 about_11
3 | Three friends eat {a}/{d}, {b}/{d}, and {c}/{d} of a pie. How much is left? | {S(d-a-b-c,d)} | {S(a+b+c,d)} / {S(d-a-b,d)} / {S(d-c,d)} / {S(d-a,d)} / 1/2 | {a}/{d} + {b}/{d} + {c}/{d} = {a+b+c}/{d}. {d}/{d} - {a+b+c}/{d} = {d-a-b-c}/{d}{S(d-a-b-c,d)!==(d-a-b-c)+"/"+d?", or "+S(d-a-b-c,d):""}. | 1 2 3 8; 2 3 4 12; 1 3 2 10
3 | Ed says 1/2 + 1/3 = 2/5. Why can't that be right? | 2/5 is less than 1/2. | 2/5 is too big. / You can't add fractions. / It should be 1/6. | You add to 1/2, so the sum must be more than 1/2. The sum is 3/6 + 2/6 = 5/6. | -

# 5.order
1 | What do you do first in {a} + {b} × {c} - {d}? | {b} × {c} | {a} + {b} / {c} - {d} / {a} - {d} | Multiply before you add or subtract. {b} × {c} = {b*c}. | 20 4 6 5; 15 3 7 2; 9 8 5 4
2 | What is {a} - {b*c} ÷ {c}? | {a-b} | {a+b} / {b} / {a-b*c>0?a-b*c:a} | Divide first. {b*c} ÷ {c} = {b}, and {a} - {b} = {a-b}. | 20 4 3; 30 6 2; 18 5 3
2 | Which matches this? Add {a} and {b}, and then multiply by {c}. | ({a} + {b}) × {c} | {a} + {b} × {c} / {a} × {b} + {c} / {a} + {b} + {c} | The parentheses show what comes first. {a} + {b} = {a+b}, and {a+b} × {c} = {(a+b)*c}. | 6 4 3; 7 8 2; 5 9 4
2 | You buy {a} shirts at {"$"+b} each and use a {"$"+c} coupon. Which shows the cost? | {a} × {b} - {c} | {a} × ({b} - {c}) / {a} + {b} - {c} / {a} × {b} + {c} | The coupon comes off the total once. {a} × {b} = {a*b}, and {a*b} - {c} = {a*b-c}. | 3 12 5; 4 15 10; 2 25 8
3 | Where do parentheses go to make this true? {a} + {b} × {c} = {(a+b)*c} | ({a} + {b}) × {c} | {a} + ({b} × {c}) / ({a} + {b} × {c}) / No parentheses can work. | {a} + {b} = {a+b}, and {a+b} × {c} = {(a+b)*c}. | 3 5 4; 6 2 7; 4 8 3
3 | What is {a} × ({b} + {c}) - {d}? | {a*(b+c)-d} | {a*b+c-d} / {a*(b+c)} / {a*(b+c)+d} | {b} + {c} = {b+c}, then {a} × {b+c} = {a*(b+c)}, and {a*(b+c)} - {d} = {a*(b+c)-d}. | 4 3 6 8; 5 7 2 15; 3 9 4 10
3 | What number is n? {a} × n + {b} = {a*c+b} | {c} | {a*c} / {c+1} / {c+b} | {a*c+b} - {b} = {a*c}, and {a*c} ÷ {a} = {c}. | 4 7 6; 5 3 9; 6 10 8

# 5.volume
1 | A box is {a} by {b} by {c} feet. How many 1-foot cubes fill it? | {a*b*c} | {a+b+c} / {a*b} / {a*b*c+a*b} | {a} × {b} = {a*b}, and {a*b} × {c} = {a*b*c}. | 5 4 3; 6 2 7; 4 4 5
2 | The bottom of a fish tank covers {a} square inches. The water is {b} inches deep. What is the volume of the water? | {C(a*b)} cubic inches | {a+b} cubic inches / {C(a*b+a)} cubic inches / {C(a*b/2)} cubic inches | Volume is the area of the bottom times the height. {a} × {b} = {C(a*b)}. | 200 8; 150 10; 96 5
2 | Which one is measured in cubic units? | how much sand fills a box | how long a path is / how much paint covers a wall / how hot the soup is | Cubic units fill a space. | -
3 | A cube has edges of {a} cm. A bigger cube has edges of {2*a} cm. How many small cubes fill the big one? | 8 | 2 / 4 / 6 | It is 2 cubes long, 2 wide, and 2 high. 2 × 2 × 2 = 8. | 3; 5
3 | A step is made of two blocks: one is {a} by {b} by {c}, and one is {d} by {b} by {c}. What is the total volume in cubic units? | {a*b*c+d*b*c} | {a*b*c} / {a*b*c*d} / {(a+d)*b} | {a*b*c} + {d*b*c} = {a*b*c+d*b*c}. | 4 3 2 5; 6 2 3 4; 5 5 2 3
3 | A {a} by {b} by {c} foot truck carries boxes that are 2 feet on each side. How many boxes fit? | {a*b*c/8} | {a*b*c} / {a*b*c/2} / {a*b*c/4} | Along the edges, {a/2} × {b/2} × {c/2} = {a*b*c/8}. | 10 6 4; 12 8 6; 8 4 10

# 5.fracmul
1 | {a} friends each eat 1/{b} of a pizza. How much pizza is that? | {S(a,b)} | {a}/{a*b} / 1/{a*b} / {b}/{a} | {a} × 1/{b} = {a}/{b}{S(a,b)!==a+"/"+b?", or "+S(a,b):""}. | 3 8; 4 6; 5 12
2 | 1/{a} of a garden is beans. 1/{b} of the bean part is green beans. What part of the garden is green beans? | 1/{a*b} | 1/{a+b} / 2/{a+b} / 1/{b} | 1/{a} × 1/{b} = 1/{a*b}. | 2 4; 3 5; 4 3
2 | A {a}-mile path is {b}/{c} gravel. How many miles are gravel? | {a*b/c} | {a/c} / {a-b} / {a*b} | {a} ÷ {c} = {a/c}, and {a/c} × {b} = {a*b/c}. | 24 3 4; 20 2 5; 18 5 6
2 | How many 1/{a} cup scoops are in {b} cups? | {a*b} | {a+b} / {a*b-1} / {a} | Each cup has {a} scoops. {b} × {a} = {a*b}. | 3 5; 4 6; 2 9
3 | {a}/{b} of a class of {c} kids walk to school. {d} of the walkers wear a hat. How many walkers do not wear a hat? | {a*c/b-d} | {a*c/b} / {c-d} / {a*c/b+d} | {c} ÷ {b} = {c/b}, and {c/b} × {a} = {a*c/b} walkers. {a*c/b} - {d} = {a*c/b-d}. | 2 3 24 9; 3 5 30 7; 3 4 28 12
3 | You multiply {a} by {b}/{c}. Will the answer be more or less than {a}? | {b<c?"less":"more"} | {b<c?"more":"less"} / the same / You can't tell. | {b}/{c} is {b<c?"less":"more"} than 1. | 12 3 4; 20 5 4; 9 2 3; 15 7 5
3 | A {a}-foot board is cut into {b} equal pieces. How long is each one? | {S(a,b)} foot | {S(b,a)} feet / {a*b} feet / 1/{a*b} foot | {a} ÷ {b} = {a}/{b}{S(a,b)!==a+"/"+b?", or "+S(a,b):""}. | 3 4; 2 5; 5 8

# 5.decmul
1 | One apple weighs {D(a)} pound. How much do {b} apples weigh? | {D(a*b)} pounds | {D(a+b)} pounds / {D(a*b*10)} pounds / {D(a*b/10)} pounds | {b} × {D(a)} = {D(a*b)}. | 0.4 6; 0.3 9; 0.5 7
1 | What is {D(a)} × 100? | {D(a*100)} | {D(a*10)} / {D(a*1000)} / {D(a/100)} | Each 10 moves the digits one place to the left, so 100 moves them two. {D(a)} × 100 = {D(a*100)}. | 3.27; 0.6; 14.05
2 | Gas costs {M(a)} a gallon. How much do {b} gallons cost? | {M(a*b)} | {M(a*b/10)} / {M(a+b*100)} / {M(a*b+100)} | {b} × {M(a)} = {M(a*b)}. | 325 4; 410 6; 295 8
2 | {b} kids share {"$"+D(a)+(D(a).includes(".")?"0":"")} equally. How much does each one get? | {M(a*100/b)} | {M(a*1000/b)} / {M(a*100-b*100)} / {M(a*100/b+100)} | {D(a)} ÷ {b} = {D(a/b)}. | 7.5 3; 10.8 4; 13.5 5
3 | A rug is {D(a)} meters by {D(b)} meters. What is its area in square meters? | {D(a*b)} | {D(a+b)} / {D(a*b*10)} / {D(2*(a+b))} | {D(a)} × {D(b)} = {D(a*b)}. | 2.5 1.2; 3.4 2.5; 1.5 0.8
3 | How many {D(a)}-liter cups can you fill from {D(b)} liters? | {D(b/a)} | {D(b/a/10)} / {D(b/a*10)} / {D(b/a+1)} | {D(b)} ÷ {D(a)} = {D(b/a)}. | 0.2 3; 0.25 2; 0.3 4.5
3 | Which is the best guess for {D(a)} × {D(b)}? | about {floor(a+0.5)*floor(b+0.5)} | about {floor(a+0.5)*floor(b+0.5)*10} / about {floor(a+0.5)+floor(b+0.5)} / about {floor(a)*floor(b)-1} | {D(a)} is close to {floor(a+0.5)}, and {D(b)} is close to {floor(b+0.5)}. {floor(a+0.5)} × {floor(b+0.5)} = {floor(a+0.5)*floor(b+0.5)}. | 4.9 7.1; 9.8 3.2; 6.1 7.9

# 5.coord
1 | In the point ({a}, {b}), what does the {a} tell you? | Go right {a}. | Go up {a}. / Go left {a}. / Go down {a}. | The first number tells how far to go right. The second tells how far to go up. | 4 7; 6 2; 9 5
1 | Which point is on the up-and-down axis (the y-axis)? | (0, {a}) | ({a}, 0) / ({a}, {a}) / (1, {a}) | On the y-axis, you do not go right at all, so the first number is 0. | 3; 6; 8
2 | The library is at ({a}, {b}). The park is {c} blocks to the right and {d} blocks down. Where is the park? | ({a+c}, {b-d}) | ({a-c}, {b+d}) / ({a+c}, {b+d}) / ({a+c}, {b}) / ({a}, {b-d}) | {a} + {c} = {a+c}, and {b} - {d} = {b-d}. | 3 7 4 2; 2 9 5 3; 4 6 2 5
2 | How do you get from ({a}, {b}) to ({c}, {b})? | go right {c-a} | go up {c-a} / go right {c} / go left {c-a} | Only the first number changes. {c} - {a} = {c-a}. | 2 5 9; 1 4 6; 3 8 7
2 | Points follow the rule y = {a} × x. Which point fits? | ({b}, {a*b}) | ({a*b}, {b}) / ({b}, {a+b}) / ({b}, {b}) | {a} × {b} = {a*b}, so y is {a*b} when x is {b}. | 3 4; 2 7; 5 3
3 | Three corners of a rectangle are ({a}, {b}), ({c}, {b}), and ({c}, {d}). Where is the fourth? | ({a}, {d}) | ({d}, {a}) / ({a}, {b+1}) / ({c+1}, {d}) | It lines up with the first corner, so x is {a}. It lines up with the third, so y is {d}. | 1 2 6 5; 3 1 8 4; 2 3 7 9
3 | A rectangle has corners at (1, 1), ({a}, 1), ({a}, {b}), and (1, {b}). What is its area in square units? | {(a-1)*(b-1)} | {a*b} / {2*(a+b-2)} / {(a-1)*b} | The sides are {a} - 1 = {a-1} and {b} - 1 = {b-1}. {a-1} × {b-1} = {(a-1)*(b-1)}. | 5 4; 7 5; 9 3
3 | A graph shows hours and miles: (1, {a}), (2, {2*a}), (3, {3*a}). How many miles in {b} hours? | {a*b} | {a+b} / {3*a+b} / {a*b+a} | Each hour is {a} miles. {b} × {a} = {a*b}. | 4 6; 12 5; 9 8

# 5.data
1 | Put these in order: {a}, {b}, {c}, {d}, {e}. What is the median (the middle number)? | {[a,b,c,d,e].sort((x,y)=>x-y)[2]} | {c===[a,b,c,d,e].sort((x,y)=>x-y)[2]?b:c} / {max(a,b,c,d,e)} / {min(a,b,c,d,e)} | In order: {[a,b,c,d,e].sort((x,y)=>x-y).join(", ")}. The middle one is {[a,b,c,d,e].sort((x,y)=>x-y)[2]}. | 9 3 7 1 5; 12 4 15 8 6; 20 18 11 25 14
1 | Daily highs were {a}, {b}, {c}, and {d} degrees. What is the range? | {max(a,b,c,d)-min(a,b,c,d)} degrees | {max(a,b,c,d)} degrees / {min(a,b,c,d)} degrees / {max(a,b,c,d)-min(a,b,c,d)+1} degrees | {max(a,b,c,d)} - {min(a,b,c,d)} = {max(a,b,c,d)-min(a,b,c,d)}. | 71 84 78 69; 55 62 48 59; 90 88 97 93
2 | Three boxes weigh {a}, {b}, and {c} pounds. What is the mean weight? | {(a+b+c)/3} pounds | {a+b+c} pounds / {(a+b+c)/3+1} pounds / {max(a,b,c)-min(a,b,c)} pounds | {a} + {b} + {c} = {a+b+c}, and {a+b+c} ÷ 3 = {(a+b+c)/3}. | 6 9 12; 14 8 11; 20 15 25
2 | A line plot shows 3 leaves at 1/2 inch, 2 at 1 inch, and {a} at 2 inches. How many leaves are 1 inch or longer? | {a+2} | {a} / {a+5} / {a+3} | 2 + {a} = {a+2}. | 4; 6; 7
3 | Four games have a mean of {a} points. What is the total number of points? | {4*a} | {a} / {a+4} / {4*a+4} | {a} × 4 = {4*a}. | 12; 15; 21
3 | Mia's scores are {a}, {b}, and {c}. What must she score next to have a mean of {d}? | {4*d-a-b-c} | {d} / {4*d-a-b-c+4} / {4*d-a-b-c-3} | 4 × {d} = {4*d}. The three scores make {a} + {b} + {c} = {a+b+c}. {4*d} - {a+b+c} = {4*d-a-b-c}. | 7 9 8 9; 10 12 11 12; 6 5 9 7
3 | Five kids have {a}, {a}, {a+1}, {a+1}, and 40 cards. Why is the mean not a good way to tell what most of them have? | The 40 pulls the mean up. | The numbers are too small. / There are too many kids. / The mean is always wrong. | Four kids have {a} or {a+1} cards. One very big number changes the mean a lot. | 3; 5

# 5.convert
1 | How many pounds is {a} ounces? (1 pound is 16 ounces.) | {a/16} | {a*16} / {a-16} / {a/16+2} | {a} ÷ 16 = {a/16}. | 48; 80; 128
2 | A tree is {a} feet {b} inches tall. How many inches is that? | {12*a+b} | {12*a} / {10*a+b} / {a+b} | {a} × 12 = {12*a}, and {12*a} + {b} = {12*a+b}. | 6 8; 9 4; 11 5
2 | A snail goes {a} centimeters in a minute. How many meters does it go in {b} minutes? | {D(a*b/100)} | {a*b} / {D(a*b/10)} / {D(a*b/1000)} | {a} × {b} = {a*b} centimeters, and {a*b} ÷ 100 = {D(a*b/100)}. | 5 30; 8 40; 6 60
2 | Which is heavier: {a} grams or {D(b)} kilograms? | {a>b*1000?a+" grams":D(b)+" kilograms"} | {a>b*1000?D(b)+" kilograms":a+" grams"} / They are the same. / You can't tell. | {D(b)} kilograms is {D(b*1000)} grams. | 1250 1.5; 3400 3.2; 900 0.85
3 | A recipe needs {a} quarts of milk. You have {b} cups. How many more cups do you need? (1 quart is 4 cups.) | {4*a-b} | {4*a} / {a-b>0?a-b:4*a+b} / {4*a-b+2} | {a} × 4 = {4*a}, and {4*a} - {b} = {4*a-b}. | 3 5; 5 11; 4 9
3 | A {D(a)}-meter board is cut into {b} equal pieces. How many centimeters long is each piece? | {D(a*100/b)} | {D(a*100)} / {D(a*10/b)} / {D(a*100/b+5)} | {D(a)} meters is {D(a*100)} centimeters. {D(a*100)} ÷ {b} = {D(a*100/b)}. | 2.4 6; 3.5 5; 1.8 4
3 | A pump fills {a} liters each minute. How many milliliters does it fill in 10 seconds? | {D(a*1000/6)} | {a*1000} / {a*100} / {a*10} | {a} liters is {a*1000} milliliters. 10 seconds is one sixth of a minute, and {a*1000} ÷ 6 = {D(a*1000/6)}. | 3; 6; 12

# 5.shape
1 | A triangle has sides of {a}, {b}, and {c} cm. What kind is it? | {d} | {e} / {f} / a right angle | {g} | 5 5 5 equilateral isosceles_only scalene All_three_sides_are_the_same_length.; 4 6 6 isosceles scalene equilateral Two_sides_are_the_same_length.; 3 5 7 scalene isosceles equilateral No_sides_are_the_same_length.
1 | Which solid has {a} faces, all of them {b}? | {c} | {d} / {e} / {f} | A {c} has {a} faces that are {b}. | 6 squares cube square_pyramid cylinder sphere; 4 triangles triangular_pyramid cube cone triangular_prism
2 | A prism has two {a} for its ends and {b} rectangles around the sides. How many faces is that? | {b+2} | {b} / {b+1} / {2*b} | {b} + 2 = {b+2}. | triangles 3; pentagons 5; hexagons 6
2 | A triangle has angles of {a}, {b}, and {180-a-b} degrees. What kind is it? | {c} | {d} / {e} / equilateral | {f} | 90 35 right acute obtuse One_angle_is_90_degrees.; 110 40 obtuse right acute One_angle_is_more_than_90_degrees.; 70 60 acute right obtuse All_three_angles_are_less_than_90_degrees.
2 | Which shape is always a parallelogram? | a {a} | a trapezoid with one pair of parallel sides / a triangle / a pentagon | Both pairs of its opposite sides are parallel. | rectangle; rhombus; square
3 | The angles in a triangle add to 180 degrees. Two are {a} and {b}. What is the third? | {180-a-b} degrees | {a+b} degrees / {180-a} degrees / {190-a-b} degrees | {a} + {b} = {a+b}, and 180 - {a+b} = {180-a-b}. | 50 60; 35 90; 72 48
3 | Can a triangle have two obtuse angles? | No, they would add to more than 180 degrees. | Yes, if it is big enough. / Yes, if it is scalene. / No, a triangle has only acute angles. | Two angles over 90 degrees already pass 180. | -
3 | A solid has {a} flat faces, {b} corners, and {c} edges. Which one is it? | {d} | {e} / {f} / {g} | Picture a {d} and count: {a} faces, {b} corners, and {c} edges. | 5 5 8 square_pyramid cube triangular_prism cone; 5 6 9 triangular_prism square_pyramid cube cylinder; 6 8 12 rectangular_prism square_pyramid triangular_prism sphere
3 | Which statement is false? | Every rectangle is a square. | Every square is a rectangle. / Every square is a rhombus. / Every rhombus has 4 equal sides. | A rectangle may have two long and two short sides, so not all rectangles are squares. | -
`;
