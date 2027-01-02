// What the parts teach: a small running demo per part (the "?"), the question a hint starts
// with, and the words for the chain of causes shown after a win.
const D = Math.PI / 12;
const wall = (x, y, w, h = 16, angle = 0, more) => ({ type: "wall", x, y, w, h, angle, ...more });
const p = (type, x, y, more) => ({ type, x, y, ...more });
const ball = (x, y, more) => p("ball", x, y, more);
const gateAndButton = (bx, by, gx, gy, h = 90) => [p("button", bx, by, { gate: "g", w: 60 }), p("gate", gx, gy, { id: "g", w: 14, h })];

// [cause, effect, fixed parts, moving parts, seconds]. The field is 480 × 270.
const SHOWS = {
  ramp: ["The ball lands on a slope", "it rolls down", [p("ramp", 170, 130, { angle: D }), wall(330, 220, 280)], [ball(120, 40)], 4],
  wall: ["The ball meets a wall", "it stops", [wall(200, 210, 400, 16, 0.08), p("wall", 380, 170, { w: 120, h: 24, angle: Math.PI / 2 })], [ball(60, 150)], 4],
  platform: ["The gap gets a bridge", "the ball can cross", [wall(70, 150, 140, 16, 0.08), p("platform", 240, 165, { w: 200 }), wall(410, 180, 140)], [ball(40, 100)], 4],
  pipe: ["The ball lands on the pipe", "it slides along it", [p("pipe", 190, 130), wall(370, 220, 200)], [ball(140, 30)], 4],
  wedge: ["The ball drops on a wedge", "it is pushed to the side", [p("wedge", 260, 190, { w: 120, h: 80 }), wall(200, 240, 400)], [ball(285, 40)], 4],
  ice: ["Ice is very slippery", "the ball hardly slows down", [p("ice", 240, 170, { w: 420, angle: 0.06 })], [ball(60, 120)], 5],
  sticky: ["The ball rolls onto honey", "it gets stuck", [wall(110, 130, 220, 16, 0.25), p("sticky", 330, 166, { w: 240 })], [ball(40, 70)], 4],
  trampoline: ["The ball falls on the mat", "it bounces up again", [p("trampoline", 240, 220)], [ball(240, 40)], 5],
  bumper: ["The ball hits the bumper", "it is kicked away", [p("bumper", 220, 190), wall(360, 250, 220)], [ball(232, 30)], 4],
  spring: ["The ball lands on the spring", "it is thrown back", [p("spring", 240, 220)], [ball(240, 40)], 4],
  seesaw: ["A weight drops on one end", "the other end flies up", [p("seesaw", 240, 190, { w: 220 }), wall(240, 250, 420)], [p("weight", 150, 30), ball(330, 160)], 4],
  pinwheel: ["The ball hits one blade", "the wheel turns", [p("pinwheel", 240, 150), wall(240, 250, 440)], [ball(280, 30)], 4],
  gear: ["A wheel stands on a slope", "it rolls down and pushes", [wall(160, 160, 320, 16, 0.25), wall(400, 206, 170)], [p("gear", 40, 90), p("domino", 370, 160)], 4],
  gears: ["One wheel turns", "the other turns the opposite way", [wall(240, 250, 440)], [p("gears", 200, 150), ball(205, 40)], 4],
  domino: ["The first one is pushed", "they all fall", [wall(75, 148, 150, 16, 0.25), wall(315, 174, 340)], [p("gear", 30, 90, { r: 24 }), ...[215, 260, 305, 350, 395].map(x => p("domino", x, 130))], 4],
  bowlingpin: ["A rolling ball hits the pin", "the pin falls over", [wall(100, 130, 220, 16, 0.55), wall(345, 194, 310)], [ball(30, 40), p("bowlingpin", 290, 152)], 3.5],
  crate: ["A crate is heavy", "it pushes the button down", [wall(140, 220, 180), wall(380, 220, 180), ...gateAndButton(140, 205, 330, 165)], [p("crate", 140, 60)], 4],
  weight: ["A weight is very heavy", "it knocks the others over", [wall(240, 220, 440), p("ramp", 130, 110, { w: 120, angle: 3 * D })], [p("weight", 110, 20), ...[240, 285, 330].map(x => p("domino", x, 176))], 4],
  bucket: ["The ball drops in the bucket", "it stays there", [wall(240, 240, 440)], [p("bucket", 240, 190), ball(240, 40)], 4],
  balloon: ["A balloon is lighter than air", "it floats up", [wall(240, 250, 440)], [p("balloon", 240, 200)], 5],
  rope: ["A rope holds on to its hook", "the weight swings", [p("rope", 200, 30, { x2: 320, y2: 120 })], [], 5],
  fan: ["The fan blows forwards", "the ball flies with the wind", [p("fan", 90, 165, { angle: 6 * D }), wall(240, 210, 440)], [ball(170, 180)], 4],
  vacuum: ["The vacuum sucks in air", "the crate comes closer", [p("vacuum", 90, 175, { angle: 6 * D }), wall(240, 210, 440)], [p("crate", 260, 186, { w: 30, h: 30 })], 4],
  conveyor: ["The belt moves", "it carries the ball along", [p("conveyor", 200, 170, { w: 260 }), wall(400, 230, 150)], [ball(100, 130)], 4],
  accelerator: ["The ball touches the booster", "it shoots off", [wall(90, 170, 180, 16, 0.25), p("accelerator", 230, 205, { angle: -D }), wall(400, 240, 150)], [ball(40, 120)], 4],
  cannon: ["A ball falls into the barrel", "the cannon fires it", [p("cannon", 90, 205, { angle: -2 * D }), wall(70, 240, 130), wall(370, 240, 200)], [ball(122, 50)], 4],
  magnet: ["A magnet pulls steel", "a rubber ball just falls", [p("magnet", 240, 60), wall(240, 240, 440)], [ball(150, 120, { steel: true }), ball(330, 120)], 4],
  vortex: ["The vortex swirls", "everything near it is pulled in", [p("vortex", 240, 120), wall(240, 250, 440)], [ball(120, 60)], 4],
  portal: ["The ball goes in here", "it comes out there", [p("portal", 110, 180, { link: "p" }), p("portal", 350, 70, { link: "p" }), wall(240, 240, 440)], [ball(110, 50)], 4],
  button: ["Something presses the button", "the gate opens", [wall(160, 110, 150), ...gateAndButton(160, 95, 330, 175, 120), wall(240, 230, 470, 16, 0.14)], [p("weight", 160, 20), ball(210, 190)], 4],
  gate: ["Its button is pressed", "the gate opens", [wall(160, 110, 150), ...gateAndButton(160, 95, 330, 175, 120), wall(240, 230, 470, 16, 0.14)], [p("weight", 160, 20), ball(210, 190)], 4],
  laser: ["The laser shines on the solar panel", "the gate opens", [p("laser", 50, 80), p("solar", 330, 80, { gate: "g" }), p("gate", 300, 180, { id: "g", w: 14, h: 90 }), wall(240, 232, 440, 16, 0.12)], [ball(70, 160)], 4],
  solar: ["Light shines on the solar panel", "the gate opens", [p("laser", 50, 80), p("button", 110, 207, { gate: "h", w: 60 }), p("gate", 190, 80, { id: "h", w: 14, h: 60 }), p("solar", 330, 80, { gate: "g" }), p("gate", 300, 180, { id: "g", w: 14, h: 90 }), wall(125, 222, 200), wall(350, 232, 250, 16, 0.12)], [p("weight", 110, 130), ball(262, 180)], 5],
  mirror: ["Light hits the mirror", "it turns the corner", [p("laser", 50, 60), p("mirror", 300, 60), p("solar", 300, 170, { gate: "g" }), p("gate", 200, 190, { id: "g", w: 14, h: 70 }), wall(150, 232, 260, 16, 0.12)], [ball(60, 180)], 4],
  oneway: ["From above the ball gets through", "from below it cannot", [p("oneway", 150, 130), p("oneway", 330, 130, { angle: Math.PI }), wall(240, 240, 440)], [ball(150, 40), ball(330, 40)], 4],
  zipline: ["The ball drops in the basket", "the basket rides away", [p("zipline", 90, 110, { x2: 380, y2: 190, speed: 0.5 })], [ball(90, 20)], 4],
  saw: ["Something touches the blade", "the saw cuts it up", [p("saw", 240, 170), wall(240, 250, 440)], [p("crate", 240, 30)], 3],
  tnt: ["Something hits the dynamite", "it blows up", [wall(240, 230, 440)], [p("tnt", 240, 200), p("weight", 240, 30), p("crate", 330, 190), p("domino", 150, 180)], 3.5],
  scissors: ["Something lands on the handles", "the blades cut the rope", [p("scissors", 220, 130), p("rope", 245, 30, { x2: 245, y2: 190 }), wall(240, 250, 440)], [p("weight", 196, 20)], 3.5],
  cheese: ["The mouse smells cheese", "it runs there and eats it", [wall(240, 220, 440), p("cheese", 360, 200)], [p("mouse", 130, 200)], 6],
  mouse: ["The mouse smells cheese", "it pushes the crate along", [wall(240, 220, 440), p("cheese", 400, 165)], [p("mouse", 150, 200), p("crate", 260, 190, { w: 36, h: 36 })], 6],
  cat: ["The ball bumps the sleeping cat", "it wakes up and the mouse runs", [wall(240, 220, 480), wall(50, 130, 110, 12, 0.3)], [ball(20, 80), p("cat", 180, 195), p("mouse", 320, 202)], 5],
  dog: ["The ball wakes the dog", "it runs, and the cat runs away from it", [wall(240, 220, 480), wall(50, 120, 110, 12, 0.3)], [ball(20, 70), p("dog", 150, 195), p("cat", 300, 195)], 5],
  bone: ["The dog smells a bone", "it runs there and pushes the crate", [wall(240, 220, 480), wall(50, 120, 110, 12, 0.3), p("bone", 420, 160)], [ball(20, 70), p("dog", 150, 195), p("crate", 290, 190, { w: 36, h: 36 })], 5],
  candle: ["The flame touches the rope", "the rope burns through", [p("candle", 210, 128), p("rope", 245, 20, { x2: 245, y2: 190 }), wall(240, 250, 440)], [], 4],
  pulley: ["The heavy weight goes down", "the ball goes up", [p("pulley", 240, 40), wall(240, 262, 440, 12)], [p("weight", 176, 130), ball(304, 160)], 4],
  jack: ["Something bumps the box", "the lid springs open and throws it", [p("jack", 200, 205, { angle: D }), wall(240, 242, 440)], [ball(200, 30)], 4],
  switch: ["A weight lands on the switch", "the fan gets power", [p("fan", 90, 165, { angle: 6 * D, cord: true }), p("switch", 210, 120), wall(240, 210, 440)], [p("weight", 210, 25), ball(170, 180)], 4.5],
  lamp: ["The lamp gets power", "its light wakes the cat", [p("lamp", 120, 70), p("switch", 290, 140), wall(240, 220, 440)], [p("weight", 290, 25), p("cat", 120, 195)], 5],
  tap: ["Water fills the bucket", "it gets heavy and lifts the ball", [p("tap", 176, 52), p("pulley", 240, 40), wall(240, 264, 440, 10)], [p("ball", 176, 14, { r: 12 }), p("bucket", 176, 166, { w: 60, h: 46 }), ball(304, 172, { r: 14, steel: true })], 7],
  toaster: ["The toaster gets hot", "it throws up what lies on it", [p("toaster", 200, 205, { angle: D }), p("outlet", 90, 120), wall(240, 242, 440)], [ball(200, 130)], 4],
  clock: ["A bump starts the clock", "it rings and wakes the dog", [p("clock", 150, 187), wall(240, 220, 440)], [ball(150, 40), p("dog", 330, 198)], 6],
  lens: ["The light meets in one hot spot", "the rope burns through", [p("lamp", 240, 30), p("outlet", 150, 40), p("lens", 240, 92), p("rope", 244, 125, { x2: 244, y2: 220, segments: 5 }), wall(240, 258, 440)], [], 3.5],
  mousewheel: ["The mouse runs in the wheel", "the fan gets power", [p("mousewheel", 250, 166), p("fan", 90, 70, { angle: 6 * D, cord: true }), wall(240, 220, 440), wall(230, 106, 220, 12)], [p("mouse", 110, 200), ball(150, 80)], 5],
  umbrella: ["The umbrella opens", "the weight floats down with the wind", [p("umbrella", 130, 80), p("fan", 50, 140, { angle: 6 * D }), wall(240, 250, 440)], [p("weight", 130, 10)], 5],
  car: ["A bump starts the car", "it drives off and pushes what is in the way", [wall(130, 220, 260), wall(340, 192, 190, 16, -0.34)], [p("car", 90, 196), ball(85, 60), p("domino", 232, 176)], 4.5],
  truck: ["The bed is loaded", "the truck drives off and tips it out", [wall(240, 220, 480), wall(440, 170, 16, 90)], [p("truck", 130, 186), ball(112, 50)], 5.5],
  firetruck: ["Something is burning", "the fire engine puts it out", [wall(240, 220, 480), p("candle", 420, 190)], [p("firetruck", 80, 190)], 4],
  train: ["Something lands in the wagon", "the train takes it along", [p("train", 200, 190), wall(420, 218, 120)], [ball(122, 50)], 5],
  outlet: ["The plug is in the outlet", "the fan turns", [p("fan", 90, 165, { angle: 6 * D, cord: true }), p("outlet", 180, 70), wall(240, 210, 440)], [ball(170, 180)], 4],
  motor: ["The wheel has power", "it shoots the ball away", [p("motor", 130, 120, { spin: -5 }), p("outlet", 240, 60), wall(110, 190, 200, 16, 0.12), wall(390, 240, 180)], [ball(50, 150)], 4],
};
export const hasShow = (type) => !!SHOWS[type];
export function showOf(type) {
  const [cause, effect, fixed, start, seconds] = SHOWS[type];
  return { cause, effect, seconds, level: { schema: 1, rules: 2, world: { w: 480, h: 270, gravity: 1 }, goal: { type: "dwell", object: "none", zone: { x: -999, y: -999, w: 1, h: 1 }, ms: 1e9 }, limit: 1e9, fixed, start, inventory: [] } };
}

// The first step of a hint: a question to think about.
const ASKS = {
  ramp: "Where does the ball fall down? What could lead it on?", bumper: "Where will the ball come down? Which side of the bumper should it hit?", fan: "Which way should the wind blow?",
  magnet: "What is the ball made of? Who could pull it?", conveyor: "Who could carry the ball across?", weight: "What happens if something heavy lands on one end?",
  accelerator: "Where does the ball end up? Which way should it fly from there?", portal: "Where does the ball stop? Where would you like it to come out?", domino: "What stops the row from falling all the way?",
  vortex: "How could a falling ball be pulled to the side?", crate: "What could press the button and stay there?", saw: "What is in the way? Who could cut it up?",
  trampoline: "Where does the ball land? How could it get up again?", outlet: "What is missing for the machine to run? Look at its plug.", cheese: "What does a mouse like best?",
  cat: "Who is the mouse afraid of? Which way would it run?", cannon: "What makes a cannon fire? Where should it point?", mirror: "How can light go round a corner?",
  scissors: "What could press the handles? What should be between the blades?", tnt: "What could break the wall? What sets it off?", oneway: "How can the ball get in, but not out?",
  candle: "What holds the weight up? What can go through a rope without touching it?", pulley: "What goes up when something heavy goes down?", jack: "What jumps out when you bump it?",
  switch: "The machine has a plug but no power. What could turn it on, and who presses it?", lamp: "What wakes you up in the morning?", dog: "Who is the cat afraid of?", bone: "What does a dog like best?",
  tap: "How could the bucket get heavy enough?", toaster: "What throws up your bread in the morning?", clock: "Who can wake somebody without touching them?", lens: "How can light get hot enough to burn?", mousewheel: "Who could make power by running?", umbrella: "How could something fall slowly?",
  car: "Who could drive up the hill? What starts it?", truck: "Who carries heavy things? When does it leave?", firetruck: "Who do you call when something burns?", train: "Who takes passengers to the other side?",
  solar: "What does a solar panel need?", vacuum: "How could you pull the crate closer?", platform: "What could make a bridge?",
};
// A level can ask its own question (`hint.ask`).
export const askOf = (hint) => hint.ask || ASKS[(hint.parts?.[0] || hint.part || {}).type] || null;

// What a part did, in the chain shown after a win.
const DID = {
  ball: "The ball rolled", rope: "The rope fell",
  ramp: "The ramp led the way", wall: "The wall was in the way", platform: "The bridge held", pipe: "The pipe led the way", wedge: "The wedge turned it", ice: "It slid on the ice", sticky: "The honey stopped it",
  trampoline: "The trampoline bounced it", bumper: "The bumper kicked it", spring: "The spring threw it", seesaw: "The seesaw tipped", pinwheel: "The pinwheel spun", gear: "The wheel rolled", gears: "The gears turned",
  domino: "The dominoes fell", bowlingpin: "The pin fell over", crate: "The crate landed", weight: "The weight dropped", bucket: "The bucket caught it", balloon: "The balloon rose",
  fan: "The fan blew", vacuum: "The vacuum pulled", conveyor: "The belt carried it", accelerator: "The booster shot it", cannon: "The cannon fired", magnet: "The magnet pulled", vortex: "The vortex pulled",
  portal: "The portal moved it", button: "The button opened the gate", laser: "The light opened the gate", solar: "The light gave it power", mirror: "The mirror turned the light", zipline: "The basket rode off", saw: "The saw cut it", tnt: "The dynamite blew up", scissors: "The scissors snipped", "scissors:pop": "The blades popped the balloon",
  "mouse:flee": "The mouse ran away", "mouse:cheese": "The mouse smelled cheese", cat: "The cat woke up", "cat:flee": "The cat ran away", dog: "The dog woke up", "dog:bone": "The dog smelled the bone", candle: "The flame burned it", pulley: "The pulley lifted it", jack: "The jack-in-the-box jumped", switch: "The switch turned on the power", lamp: "The light came on",
  tap: "The water ran", toaster: "The toaster popped", clock: "The alarm clock rang", lens: "The hot spot burned it", mousewheel: "The mouse made power", "mouse:wheel": "The mouse ran in its wheel", umbrella: "The umbrella opened",
  car: "The car drove off", truck: "The truck took the load", "truck:tip": "The truck tipped it out", firetruck: "The fire engine put it out", train: "The train rode off",
  motor: "The motor turned the wheel", outlet: "The fan got power",
};
export const didOf = (type, what = "") => DID[what ? `${type}:${what}` : type] || null;
// The part that stands for each kind of stage of a big machine.
const STAGE_PART = { water: "tap", fire: "firetruck", dominoes: "domino", dominoes2: "domino", mouse: "mouse:cheese", mouse2: "mouse:cheese", cat: "cat", rope: "scissors", laser: "mirror", laser2: "mirror", tnt: "tnt", tnt2: "tnt", belt: "conveyor", belt2: "conveyor", booster: "accelerator", plug: "outlet", portals: "portal" };
export function stageStep(kind) { const [type, what] = (STAGE_PART[kind] || kind).split(":"); return { type, text: didOf(type, what) }; }
