// Contraption Lab — official levels (DATA).
// Every level is validated structurally (validateLevel) AND verified solvable by a
// headless Matter.js sweep (a known winning placement of the inventory exists for
// each). World is fixed 1280×720, gravity 1; coordinates are
// center-based. Levels build a gentle sloped floor toward a goal pocket so a
// gravity-fed roll is the core mechanic; later levels add parts and steeper paths.

import { MACHINES } from "./machines.js";

// `text`: { goal: the one-line aim, hint: { text, part } } — the hint first shows its
// sentence, then outlines `part` (one placement of the documented solution).
export const lvl = (id, title, goal, fixed, start, inventory, par, text = {}) =>
  ({ schema:1, rules:2, id, title, author:"official", world:{w:1280,h:720,gravity:1}, goal, fixed, start, inventory, par, goalText: text.goal, hint: text.hint });
export const D = Math.PI / 12; // one rotate step (15°)

export const goalAt = (x, y, w=180, h=150) => ({ type:"dwell", object:"ball", zone:{x,y,w,h}, ms:400 });

// Hand-made levels. Which of them are in the arc, and which are practice, is decided below.
const HAND_MADE = [
  // 01 — First Drop: teach ramp. The ball drops off the first slope's edge into a
  // gap it can't cross alone; the ramp bridges the drop onto the goal slope.
  lvl("official-01","First Drop", goalAt(1040,560),
    [ {type:"wall",x:300,y:300,w:300,h:28,angle:0.18},
      {type:"wall",x:900,y:560,w:540,h:28,angle:0.18},
      {type:"wall",x:1200,y:520,w:24,h:260},
      {type:"goal",x:1040,y:560} ],
    [ {type:"ball",x:170,y:220,tag:"ball"} ],
    [ {type:"ramp",count:1,angle:D} ], {parts:1},
    { goal:"Bridge the gap so the ball rolls to the target.", hint:{ text:"The ramp belongs between the two slopes.", part:{type:"ramp",x:520,y:400,angle:D} } }),

  // 02 — Bounce: teach bumper. The post turns the roll into a straight drop, so the
  // bumper works at any height along the fall, as long as the ball meets its right side.
  lvl("official-02","Bounce", goalAt(1000,630,260,200),
    [ {type:"wall",x:280,y:300,w:360,h:28,angle:0.17},
      {type:"wall",x:520,y:330,w:20,h:160},
      {type:"wall",x:880,y:660,w:640,h:28,angle:0.1},
      {type:"wall",x:1190,y:540,w:24,h:300},
      {type:"goal",x:1000,y:630} ],
    [ {type:"ball",x:150,y:220,tag:"ball"} ],
    [ {type:"bumper",count:1} ], {parts:1},
    { goal:"Kick the falling ball across to the target.", hint:{ text:"The ball falls straight down past the post. Put the bumper under it, a little to the left, so the ball hits its right side.", part:{type:"bumper",x:480,y:540} } }),

  // 03 — Slippery: teach ice. Two ice slopes with a gap between them; the ramp
  // bridges the gap so the ice can carry the ball on to the goal.
  lvl("official-03","Slippery", goalAt(1040,590,260,200),
    [ {type:"ice",x:340,y:320,w:380,angle:0.22},
      {type:"ice",x:920,y:580,w:540,angle:0.14},
      {type:"wall",x:1200,y:520,w:24,h:260},
      {type:"goal",x:1040,y:590} ],
    [ {type:"ball",x:200,y:230,tag:"ball"} ],
    [ {type:"ramp",count:1,angle:D} ], {parts:1},
    { goal:"Carry the ball from one ice slope to the next.", hint:{ text:"Close the gap with the ramp, tilted the same way as the ice.", part:{type:"ramp",x:540,y:420,angle:D} } }),

  // 04 — Fan Lift: teach fan and turning. A fan under the ball, turned to the right,
  // blows it over the wall.
  lvl("official-04","Fan Lift", goalAt(900,580,300,200),
    [ {type:"wall",x:240,y:600,w:360,h:28},
      {type:"wall",x:520,y:420,w:28,h:360},
      {type:"wall",x:880,y:580,w:560,h:28,angle:0.13},
      {type:"wall",x:1180,y:540,w:24,h:280},
      {type:"goal",x:900,y:580} ],
    [ {type:"ball",x:240,y:540,tag:"ball"} ],
    [ {type:"fan",count:1} ], {parts:1},
    { goal:"Blow the ball over the wall.", hint:{ text:"Put the fan under the ball and turn it one step to the right.", part:{type:"fan",x:240,y:600,angle:D} } }),

  // 05 — Magnet: teach magnet. Ball drops, magnet pulls it sideways onto goal slope.
  lvl("official-05","Magnet", goalAt(960,560),
    [ {type:"wall",x:880,y:560,w:680,h:28,angle:0.15},
      {type:"wall",x:1180,y:520,w:24,h:280},
      {type:"goal",x:960,y:560} ],
    [ {type:"ball",x:280,y:120,tag:"ball",steel:true} ],
    [ {type:"magnet",count:1} ], {parts:1},
    { goal:"Pull the falling steel ball over to the slope.", hint:{ text:"Magnets pull steel. Hang the magnet to the right of the ball, a little below where it starts.", part:{type:"magnet",x:440,y:200} } }),

  // 06 — Conveyor Run: ball drops through a pipe chute into a pit it can't cross;
  // the (standard 160-wide) conveyor bridges the pit and carries it onto the goal ledge.
  lvl("official-06","Conveyor Run", goalAt(1040,560,280,200),
    [ {type:"pipe",x:150,y:300,w:220,angle:0.35},
      {type:"wall",x:240,y:600,w:340,h:28},
      {type:"wall",x:900,y:600,w:680,h:28,angle:0.06},
      {type:"wall",x:1200,y:500,w:24,h:300},
      {type:"goal",x:1040,y:560} ],
    [ {type:"ball",x:60,y:160,tag:"ball"} ],
    [ {type:"conveyor",count:1} ], {parts:1},
    { goal:"Get the ball across the pit.", hint:{ text:"The belt fits between the two floors and pushes to the right.", part:{type:"conveyor",x:480,y:560} } }),

  // 07 — Seesaw Launch: a weight drops onto one end of a seesaw, flinging the ball horizontally across a pit.
  // Layout: seesaw suspended over a pit, ball on right end, weight drops on left, goal on far platform.
  lvl("official-07","Seesaw Launch", goalAt(1000,560),
    [ {type:"wall",x:320,y:560,w:400,h:28},
      {type:"seesaw",x:520,y:480,w:220,fixedByDefault:true},
      {type:"wall",x:1000,y:560,w:480,h:28,angle:0.14},
      {type:"wall",x:1200,y:520,w:28,h:280},
      {type:"goal",x:1000,y:560} ],
    [ {type:"ball",x:610,y:440,tag:"ball"} ],
    [ {type:"weight",count:1} ], {parts:1},
    { goal:"Launch the ball off the seesaw.", hint:{ text:"Drop the weight on the empty end, from high up.", part:{type:"weight",x:440,y:80} } }),

  // 08 — Accelerator Gap: a wedge redirects the ball down into the bottom-left corner;
  // an angled accelerator pad there launches it up onto the goal ledge across the pit.
  lvl("official-08","Accelerator Gap", goalAt(960,600,220,180),
    [ {type:"wedge",x:280,y:180,w:180,h:120,angle:-0.35},
      {type:"wall",x:780,y:600,w:920,h:28},
      {type:"wall",x:1220,y:520,w:28,h:400},
      {type:"goal",x:960,y:600} ],
    [ {type:"ball",x:260,y:80,tag:"ball"} ],
    [ {type:"accelerator",count:1} ], {parts:1},
    { goal:"Shoot the ball from the corner up onto the floor.", hint:{ text:"The ball ends up at the bottom left. Put the booster there and turn it two steps to the left.", part:{type:"accelerator",x:40,y:600,angle:-2*D} } }),

  // 09 — Portal Hop: a portal pair routes the ball through/over a tall wall to the goal.
  // Layout: DIVIDER WALL — a tall vertical wall splits the space; portals teleport left→right.
  lvl("official-09","Portal Hop", goalAt(1000,560),
    [ {type:"wall",x:640,y:360,w:28,h:720},
      {type:"wall",x:280,y:600,w:480,h:28},
      {type:"wall",x:1000,y:560,w:480,h:28,angle:0.13},
      {type:"wall",x:1200,y:520,w:24,h:280},
      {type:"goal",x:1000,y:560} ],
    [ {type:"ball",x:280,y:520,tag:"ball"} ],
    [ {type:"portal",count:2} ], {parts:2},
    { goal:"Get the ball past a wall with no opening.", hint:{ text:"One portal goes on the ball, the other above the target.", part:{type:"portal",x:280,y:520} } }),

  // 10 — Sticky Stop: ball slides down an ice slope, bounces off a spring mid-run,
  // then must stop on a sticky pad inside the goal zone.
  lvl("official-10","Sticky Stop", goalAt(1000,600),
    [ {type:"ice",x:420,y:380,w:600,h:28,angle:0.24,fixedByDefault:true},
      {type:"spring",x:760,y:600,h:80,fixedByDefault:true},
      {type:"sticky",x:1000,y:600,w:400,h:24,fixedByDefault:true},
      {type:"wall",x:1220,y:560,w:28,h:320},
      {type:"goal",x:1000,y:600} ],
    [ {type:"ball",x:130,y:230,tag:"ball"} ],
    [ {type:"ramp",count:1} ], {parts:1},
    { goal:"Keep the ball on the ice and let it stop on the sticky pad.", hint:{ text:"Catch the ball at the start with the ramp, tilted down to the right.", part:{type:"ramp",x:200,y:300,angle:D} } }),

  // === Chains (levels 11-17): one thing sets off the next ===

  // 11 — Domino Cascade: a gear rolls into a row of dominoes with a hole in it. Once the
  // player has filled the hole, the last one falls on the button and the gate opens.
  lvl("official-11","Domino Cascade", goalAt(1060,600),
    [ {type:"wall",x:150,y:214,w:220,h:24,angle:0.22},
      {type:"wall",x:480,y:282,w:500,h:24},
      {type:"button",x:690,y:263,w:60,gate:"g1"},
      {type:"wall",x:736,y:240,w:16,h:108},
      {type:"wall",x:560,y:500,w:460,h:28,angle:0.2},
      {type:"gate",x:700,y:450,w:24,h:150,id:"g1"},
      {type:"wall",x:980,y:630,w:520,h:28,angle:0.1},
      {type:"wall",x:1220,y:570,w:24,h:240},
      {type:"goal",x:1060,y:600} ],
    [ {type:"gear",x:80,y:160},
      ...[300,350,400,550,600].map(x => ({type:"domino",x,y:234})),
      {type:"ball",x:420,y:430,tag:"ball"} ],
    [ {type:"domino",count:2} ], {parts:2},
    { goal:"Fill the hole in the domino row to open the gate.", hint:{ text:"Two dominoes fit in the hole. Keep the same distance as the others.", part:{type:"domino",x:460,y:240} } }),

  // 12 — Vortex: the ball drops down an open shaft; a vortex beside it bends the fall
  // into the alcove on the left.
  lvl("official-12","Vortex", goalAt(380,560),
    [ {type:"wall",x:380,y:560,w:600,h:28},
      {type:"wall",x:80,y:420,w:28,h:440},
      {type:"wall",x:640,y:680,w:28,h:80},
      {type:"wall",x:720,y:220,w:28,h:440},
      {type:"gear",x:500,y:350,r:30},
      {type:"goal",x:380,y:560} ],
    [ {type:"ball",x:640,y:80,tag:"ball"} ],
    [ {type:"vortex",count:1} ], {parts:1},
    { goal:"Bend the fall into the room on the left.", hint:{ text:"Put the vortex in the open shaft, to the left of the falling ball.", part:{type:"vortex",x:560,y:380} } }),

  // 13 — Button & Gate: a crate dropped on a side ledge presses the button, retracting
  // the gate so the ball (which starts left of the gate) can roll through to goal.
  lvl("official-13","Button & Gate", goalAt(960,560),
    [ {type:"wall",x:200,y:420,w:140,h:24,fixedByDefault:true},
      {type:"button",x:200,y:394,w:80,gate:"g1",fixedByDefault:true},
      {type:"wall",x:420,y:460,w:400,h:28,angle:0.16,fixedByDefault:true},
      {type:"gate",x:540,y:420,w:24,h:360,id:"g1",fixedByDefault:true},
      {type:"wall",x:880,y:560,w:680,h:28,angle:0.15},
      {type:"wall",x:1180,y:520,w:28,h:280},
      {type:"goal",x:960,y:560} ],
    [ {type:"ball",x:300,y:380,tag:"ball"} ],
    [ {type:"crate",count:1} ], {parts:1},
    { goal:"Press the button to open the gate.", hint:{ text:"Something heavy has to lie on the button. Hold the crate above it and let it drop.", part:{type:"crate",x:200,y:300} } }),

  // 14 — Clear the Way: a crate drops into the doorway before the ball gets there (the post
  // holds it, the ball fits underneath). It has to fall on the saw; the platform spans the gap after it.
  lvl("official-14","Clear the Way", goalAt(1080,560),
    [ {type:"wall",x:300,y:330,w:520,h:28,angle:0.14},
      {type:"wall",x:485,y:150,w:24,h:260},
      {type:"wall",x:980,y:590,w:480,h:28,angle:0.1},
      {type:"wall",x:1230,y:540,w:24,h:260},
      {type:"goal",x:1080,y:560} ],
    [ {type:"ball",x:90,y:240,tag:"ball"},
      {type:"crate",x:420,y:64,w:84,h:84} ],
    [ {type:"saw",count:1}, {type:"platform",count:1,angle:D} ], {parts:2},
    { goal:"Keep the falling box out of the doorway, then bridge the gap.", hint:{ text:"The box drops in front of the door. Hang the saw under it, high enough for the ball to roll through.", part:{type:"saw",x:420,y:200} } }),

  // 15 — Trampoline Bounce: the ball rolls off a high platform; a trampoline below
  // throws it over the wall.
  lvl("official-15","Trampoline Bounce", goalAt(1000,600,260,200),
    [ {type:"platform",x:330,y:220,w:420,angle:0.3},
      {type:"wall",x:800,y:650,w:24,h:220},
      {type:"wall",x:1020,y:690,w:460,h:28},
      {type:"wall",x:1240,y:560,w:24,h:260},
      {type:"goal",x:1000,y:600} ],
    [ {type:"ball",x:160,y:100,tag:"ball"} ],
    [ {type:"trampoline",count:1} ], {parts:1},
    { goal:"Bounce the ball over the wall.", hint:{ text:"Put the trampoline in the middle of the pit, higher than the top of the wall.", part:{type:"trampoline",x:660,y:440} } }),

  // 16 — Plugged In: a motor wheel hangs over the track. With power it shoots the ball
  // across the pit; the trampoline carries it the rest of the way over the wall.
  lvl("official-16","Plugged In", goalAt(1080,560,220,180),
    [ {type:"wall",x:150,y:230,w:260,h:24,angle:0.16},
      {type:"wall",x:380,y:264,w:220,h:24,angle:0.03},
      {type:"motor",x:400,y:181,spin:-5},
      {type:"wall",x:400,y:110,w:110,h:20},
      {type:"wall",x:880,y:560,w:28,h:300},
      {type:"wall",x:1080,y:640,w:380,h:28,angle:0.04},
      {type:"wall",x:1240,y:540,w:24,h:280},
      {type:"goal",x:1080,y:560} ],
    [ {type:"ball",x:60,y:170,tag:"ball"} ],
    [ {type:"outlet",count:1}, {type:"trampoline",count:1} ], {parts:2},
    { goal:"Power the wheel, then bounce the ball over the wall.", hint:{ text:"Put the outlet where the plug of the wheel reaches it. Then look where the ball falls.", part:{type:"outlet",x:540,y:160} } }),

  // 17 — Portal Maze: the ball lies still on the left. The conveyor takes it into the
  // portal, and the booster throws it from the far side up onto the ledge.
  lvl("official-17","Portal Maze", goalAt(1090,450,240,160),
    [ {type:"wall",x:640,y:360,w:28,h:720},
      {type:"wall",x:260,y:600,w:440,h:28},
      {type:"wall",x:54,y:540,w:28,h:148},
      {type:"portal",x:440,y:560},
      {type:"portal",x:740,y:560},
      {type:"wall",x:820,y:620,w:300,h:28},
      {type:"wall",x:1095,y:520,w:290,h:28},
      {type:"wall",x:1242,y:430,w:24,h:220},
      {type:"goal",x:1090,y:450} ],
    [ {type:"ball",x:160,y:520,tag:"ball"} ],
    [ {type:"conveyor",count:1}, {type:"accelerator",count:1} ], {parts:2},
    { goal:"Get the ball through the portal and up onto the ledge.", hint:{ text:"The conveyor pushes the ball into the portal. On the far side the booster, turned three steps to the left, throws it up.", part:{type:"conveyor",x:200,y:580} } }),

  // === Finale (levels 18-20) ===

  // 18 — Mouse Trap: cheese makes the mouse push its crate onto the button (gate one);
  // a mirror turns the beam onto the other crate (gate two).
  lvl("official-18","Mouse Trap", goalAt(1100,590),
    [ {type:"wall",x:230,y:240,w:420,h:20},
      {type:"wall",x:30,y:200,w:20,h:100},
      {type:"wall",x:430,y:200,w:20,h:100},
      {type:"button",x:400,y:223,w:60,gate:"g1"},
      {type:"wall",x:420,y:480,w:800,h:28,angle:0.17},
      {type:"gate",x:420,y:395,w:24,h:150,id:"g1"},
      {type:"laser",x:560,y:60,angle:Math.PI/2,gate:"g2"},
      {type:"wall",x:900,y:250,w:120,h:20},
      {type:"gate",x:760,y:455,w:24,h:150,id:"g2"},
      {type:"wall",x:1040,y:630,w:440,h:28,angle:0.08},
      {type:"wall",x:1240,y:560,w:24,h:260},
      {type:"goal",x:1100,y:590} ],
    [ {type:"ball",x:160,y:390,tag:"ball"},
      {type:"mouse",x:100,y:220},
      {type:"crate",x:260,y:210,w:36,h:36},
      {type:"crate",x:900,y:210,w:60,h:60} ],
    [ {type:"cheese",count:1}, {type:"mirror",count:1} ], {parts:2},
    { goal:"Open both gates.", hint:{ text:"The mouse runs to cheese and pushes its crate along. The beam must hit the crate on the shelf.", part:{type:"cheese",x:380,y:180} } }),

  // 19 — The Gauntlet: the cannon throws the ball over the void onto the slope, the cut
  // rope falls through its slot onto the button and opens the gate, and the conveyor
  // takes the ball uphill into the portal.
  lvl("official-19","The Gauntlet", goalAt(1090,420,220,160),
    [ {type:"wall",x:150,y:620,w:260,h:28},
      {type:"wall",x:56,y:540,w:28,h:180},
      {type:"wall",x:618,y:165,w:28,h:330},
      {type:"wall",x:480,y:385,w:260,h:28,angle:0.2},
      {type:"wall",x:356,y:330,w:14,h:60},
      {type:"gate",x:520,y:325,w:24,h:130,id:"g1"},
      {type:"wall",x:594,y:540,w:24,h:230},
      {type:"wall",x:725,y:640,w:270,h:24,angle:-0.1},
      {type:"wall",x:708,y:440,w:20,h:280},
      {type:"wall",x:850,y:450,w:24,h:330},
      {type:"portal",x:810,y:585},
      {type:"portal",x:940,y:380},
      {type:"rope",x:950,y:40,x2:950,y2:160,segments:6},
      {type:"button",x:950,y:213,w:60,gate:"g1"},
      {type:"wall",x:950,y:230,w:130,h:20},
      {type:"wall",x:891,y:190,w:12,h:70},
      {type:"wall",x:1009,y:190,w:12,h:70},
      {type:"wall",x:908,y:150,w:46,h:14},
      {type:"wall",x:992,y:150,w:46,h:14},
      {type:"wall",x:1140,y:70,w:200,h:16,angle:-0.2},
      {type:"wall",x:1060,y:500,w:360,h:28,angle:0.05},
      {type:"wall",x:1240,y:430,w:24,h:220},
      {type:"goal",x:1090,y:420} ],
    [ {type:"ball",x:130,y:440,tag:"ball"}, {type:"gear",x:1200,y:36,r:20} ],
    [ {type:"cannon",count:1,angle:-2*D}, {type:"scissors",count:1,angle:-12*D}, {type:"conveyor",count:1} ], {parts:3},
    { goal:"Across the void, through the gate and up to the portal.", hint:{ text:"Put the cannon under the ball and aim steeply up. The rolling wheel has to land on the handle of the scissors, with the rope between the blades.", part:{type:"cannon",x:120,y:580,angle:-4*D} } }),

  // 20 — Grand Contraption: gear, dominoes, button and gate, motor wheel, trampoline and
  // a falling crate, each with one piece missing.
  lvl("official-20","The Missing Four", goalAt(1120,610,200,140),
    [ {type:"wall",x:130,y:120,w:190,h:20,angle:0.2},
      {type:"wall",x:400,y:182,w:380,h:20},
      {type:"button",x:556,y:165,w:60,gate:"g1"},
      {type:"wall",x:598,y:150,w:12,h:84},
      {type:"wall",x:180,y:330,w:330,h:24,angle:0.16},
      {type:"gate",x:250,y:275,w:20,h:120,id:"g1"},
      {type:"wall",x:420,y:357,w:190,h:24,angle:0.02},
      {type:"motor",x:440,y:275,spin:-5},
      {type:"wall",x:440,y:222,w:90,h:16},
      {type:"wall",x:900,y:560,w:24,h:200},
      {type:"wall",x:1010,y:490,w:220,h:24,angle:0.12},
      {type:"wall",x:1085,y:240,w:20,h:380},
      {type:"wall",x:1130,y:680,w:280,h:24},
      {type:"wall",x:1250,y:560,w:24,h:240},
      {type:"goal",x:1120,y:610} ],
    [ {type:"gear",x:70,y:70},
      ...[240,285,330,420,465,510].map(x => ({type:"domino",x,y:136})),
      {type:"ball",x:90,y:280,tag:"ball"},
      {type:"crate",x:1030,y:64,w:84,h:84} ],
    [ {type:"domino",count:1}, {type:"outlet",count:1}, {type:"trampoline",count:1}, {type:"saw",count:1} ], {parts:4},
    { goal:"Four pieces are missing. Follow the machine from the top left.", hint:{ text:"Start with the hole in the domino row, then power the wheel.", part:{type:"domino",x:380,y:140} } }),
];

const byId = Object.fromEntries([...HAND_MADE, ...MACHINES].map(l => [l.id, l]));
const pick = (ids) => ids.map(id => byId[id]);

// The arc: one part to place at first, thirteen in the last machine. Ids are keys in saved
// progress and on the leaderboards, so a level that changes gets a new id.
export const OFFICIAL_LEVELS = pick(["official-01", "official-02", "official-11", "official-14", "official-16",
  "machine-06", "official-19", "machine-08", "machine-09", "official-20",
  "machine-11", "machine-12", "machine-13", "machine-14", "machine-15", "machine-16",
  "machine-17", "machine-18", "machine-19", "machine-20"]);

// Small one-idea levels: practice for the parts the machines are made of.
export const PRACTICE_LEVELS = HAND_MADE.filter(l => !OFFICIAL_LEVELS.includes(l));
