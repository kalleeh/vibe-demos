// Building blocks for the big machines (levels/machines.js). Every stage is a small
// self-contained contraption with one or more parts missing. Coordinates are local (the
// stage's own top left is about 0,0); machines.js moves and mirrors them.
//
// A stage starts when the gate `i` opens and ends when its button opens the gate `o`.
// `solve` holds the missing parts at a placement that works (on the 20 px / 15° grid).
export const D = Math.PI / 12;
export const wall = (x, y, w, h = 20, angle = 0, more) => ({ type: "wall", x, y, w, h, ...(angle ? { angle } : {}), ...more });
export const gate = (id, x, y, w = 12, h = 70) => ({ type: "gate", id, x, y, w, h });
export const button = (o, x, y, w = 60) => ({ type: "button", gate: o, x, y, w });
const roller = (x, y) => ({ type: "gear", x, y });
const ball = (x, y) => ({ type: "ball", x, y });
// A roller held on a short slope, ending at x = 210 on a floor whose top is y = 140.
const launch = (i) => ({ fixed: [wall(110, 120, 200, 20, 0.2), wall(4, 60, 12, 100), gate(i, 92, 72)], start: [roller(50, 66)] });
const launchBall = (i) => ({ fixed: [wall(110, 120, 200, 20, 0.2), wall(4, 60, 12, 100), gate(i, 92, 78)], start: [ball(60, 80)] });
const mix = (a, fixed, start = []) => ({ fixed: [...a.fixed, ...fixed], start: [...a.start, ...start] });

export const STAGES = {
  dominoes: (i, o) => ({ name: "Dominoes", w: 620, h: 210,
    ...mix({ fixed: [wall(4, 60, 12, 100)], start: [] }, [wall(130, 120, 190, 20, 0.2), wall(410, 182, 400, 20), gate(i, 112, 72), button(o, 556, 165), wall(604, 150, 12, 84)],
      [roller(66, 64), ...[240, 285, 330, 420, 465, 510].map(x => ({ type: "domino", x, y: 136 }))]),
    solve: [{ type: "domino", x: 360, y: 140 }], hint: "One domino is missing from the row. Keep the distance the others have." }),
  mouse: (i, o) => ({ name: "Mouse", w: 440, h: 160,
    fixed: [wall(220, 150, 420), wall(20, 100, 20, 120), wall(430, 100, 20, 120), gate(i, 130, 115, 12, 50), button(o, 385, 133)],
    start: [{ type: "mouse", x: 80, y: 128 }, { type: "crate", x: 240, y: 122, w: 36, h: 36 }],
    solve: [{ type: "cheese", x: 380, y: 80 }], hint: "The mouse only runs for cheese. Hang it behind the crate, so the crate is pushed onto the button." }),
  rope: (i, o) => ({ name: "Rope", w: 200, h: 290,
    fixed: [{ type: "rope", x: 100, y: 70, x2: 100, y2: 190, segments: 6 }, button(o, 100, 253), wall(100, 270, 140), wall(36, 225, 12, 90), wall(164, 225, 12, 90), wall(56, 190, 50, 12), wall(144, 190, 50, 12), gate(i, 56, 60, 64, 12)],
    start: [{ type: "weight", x: 56, y: 28 }], solve: [{ type: "scissors", x: 80, y: 120 }], hint: "The weight has to fall on the red handles, and the rope has to hang between the blades." }),
  cat: (i, o) => ({ name: "Cat", w: 640, h: 200,
    ...mix(launch(i), [wall(415, 150, 420), wall(306, 60, 12, 70), gate(i, 345, 105, 12, 70), button(o, 575, 133), wall(618, 100, 12, 110)], [{ type: "mouse", x: 400, y: 128 }, { type: "crate", x: 475, y: 120, w: 36, h: 36 }]),
    solve: [{ type: "cat", x: 280, y: 120 }], hint: "Put the sleeping cat in front of the little door. The wheel wakes it, and the mouse runs away with the crate." }),
  candle: (i, o) => ({ name: "Candle", w: 200, h: 290,
    fixed: [{ type: "rope", x: 104, y: 50, x2: 104, y2: 190, segments: 7 }, button(o, 104, 253), wall(104, 270, 140), wall(40, 225, 12, 90), wall(168, 225, 12, 90), wall(60, 190, 50, 12), wall(148, 190, 50, 12), gate(i, 84, 90, 12, 110)],
    start: [], solve: [{ type: "candle", x: 60, y: 140 }], hint: "A flame burns through a rope. Put the candle next to it, behind the little door." }),
  pulley: (i, o) => ({ name: "Pulley", w: 620, h: 330,
    ...mix(launch(i), [gate(i, 384, 72, 60, 12), wall(524, 215, 180), button(o, 565, 198), wall(614, 140, 12, 160)], [ball(384, 47)]),
    solve: [{ type: "pulley", x: 320, y: 80 }], hint: "The heavy wheel pulls one tray down, and the ball on the other tray goes up." }),
  jack: (i, o) => { const s = STAGES.fan(i, o);
    return { ...s, name: "Jack-in-the-box", solve: [{ type: "jack", x: 260, y: 260, angle: D }], hint: "The box springs open when the ball lands on it. Tilt it a little towards the shelf." }; },
  switch: (i, o) => { const s = STAGES.fan(i, o);
    return { ...s, name: "Switch", fixed: [...s.fixed, { ...s.solve[0], cord: true }, gate(i, 90, 200, 64, 12)], start: [...s.start, { type: "weight", x: 90, y: 168 }],
      solve: [{ type: "switch", x: 100, y: 280 }], hint: "The fan needs power. Put the switch where the weight lands on it, close enough for the plug." }; },
  dog: (i, o) => ({ name: "Dog", w: 640, h: 200,
    ...mix(launch(i), [wall(415, 150, 420), wall(306, 60, 12, 70), gate(i, 345, 105, 12, 70), button(o, 575, 133), wall(618, 100, 12, 110)], [{ type: "cat", x: 400, y: 122 }, { type: "crate", x: 475, y: 120, w: 36, h: 36 }]),
    solve: [{ type: "dog", x: 280, y: 120 }], hint: "A cat runs away from a dog. Put the dog where the wheel bumps it awake." }),
  water: (i, o) => ({ name: "Water", w: 560, h: 380,
    fixed: [gate(i, 100, 50, 64, 12), { type: "pulley", x: 164, y: 120 }, wall(61, 186, 34, 12), wall(139, 186, 34, 12), wall(330, 265, 160, 20, 0.06), button(o, 370, 250), wall(414, 200, 12, 130)],
    start: [{ type: "crate", x: 100, y: 20, w: 66, h: 46 }, { type: "bucket", x: 100, y: 236, w: 60, h: 46 }, { type: "ball", x: 228, y: 250, r: 14, steel: true }],
    solve: [{ type: "tap", x: 100, y: 100 }], hint: "Water makes the bucket heavy. Put the tap above the gap, where the crate falls on the handle." }),
  toaster: (i, o) => { const s = STAGES.fan(i, o);
    return { ...s, name: "Toaster", fixed: [...s.fixed, { type: "outlet", x: 120, y: 240 }], solve: [{ type: "toaster", x: 260, y: 260, angle: D }], hint: "A toaster with power throws up what lies on it. Put it in the pit, tilted a little towards the shelf." }; },
  clock: (i, o) => ({ name: "Alarm clock", w: 640, h: 200,
    ...mix(launch(i), [wall(290, 150, 180), wall(374, 90, 12, 140), wall(490, 150, 250), { type: "bone", x: 590, y: 100 }, button(o, 575, 133), wall(618, 100, 12, 110)], [{ type: "dog", x: 425, y: 120 }, { type: "crate", x: 495, y: 120, w: 36, h: 36 }]),
    solve: [{ type: "clock", x: 280, y: 120 }], hint: "The dog cannot be reached, but it can hear. Put the clock where the wheel bumps it." }),
  lens: (i, o) => ({ name: "Magnifier", w: 320, h: 400,
    fixed: [{ type: "lamp", x: 160, y: 40 }, { type: "outlet", x: 60, y: 40 }, gate(i, 160, 90, 120, 12), { type: "rope", x: 166, y: 170, x2: 166, y2: 300, segments: 7 }, button(o, 166, 363), wall(166, 380, 140), wall(102, 335, 12, 90), wall(230, 335, 12, 90)],
    start: [], solve: [{ type: "lens", x: 160, y: 140 }], hint: "A magnifier gathers the light in one hot spot. Hold it between the lamp and the rope." }),
  mousewheel: (i, o) => { const s = STAGES.fan(i, o);
    return { ...s, name: "Mouse wheel", h: 470, fixed: [...s.fixed, { ...s.solve[0], cord: true }, wall(290, 450, 560), wall(20, 400, 20, 120), wall(560, 400, 20, 120), gate(i, 120, 415, 12, 50)], start: [...s.start, { type: "mouse", x: 70, y: 428 }],
      solve: [{ type: "mousewheel", x: 320, y: 400 }], hint: "The fan needs power, and the mouse loves to run. Stand the wheel on the floor where the mouse comes by." }; },
  umbrella: (i, o) => ({ name: "Umbrella", w: 700, h: 560,
    ...mix({ ...launch(i), start: [{ type: "gear", x: 50, y: 74, r: 22 }] }, [{ type: "fan", x: 130, y: 320, angle: 6 * D }, wall(570, 525, 250, 20, 0.2), button(o, 640, 522), wall(694, 440, 12, 200)]),
    solve: [{ type: "umbrella", x: 240, y: 220 }], hint: "The wheel falls past the wind too fast. Hang the umbrella where the wheel drops, so it floats across." }),
  train: (i, o) => ({ name: "Toy train", w: 760, h: 270,
    ...mix(launchBall(i), [wall(620, 245, 210), button(o, 670, 228), wall(719, 190, 12, 120)]),
    solve: [{ type: "train", x: 340, y: 220 }], hint: "The train leaves when something lies in its wagon. Put the wagon under the end of the slope." }),
  car: (i, o) => ({ name: "Wind-up car", w: 800, h: 240,
    ...mix(launch(i), [wall(300, 190, 200), wall(510, 157, 240, 20, -0.32), wall(710, 120, 180), button(o, 745, 103), wall(790, 60, 12, 120)]),
    solve: [{ type: "car", x: 280, y: 160 }], hint: "A bump lets the car go, and it drives up hills. Put it where the wheel hits it from behind." }),
  truck: (i, o) => ({ name: "Dump truck", w: 800, h: 290,
    ...mix(launch(i), [wall(330, 270, 320), wall(650, 270, 220), button(o, 690, 253), wall(764, 210, 12, 120)]),
    solve: [{ type: "truck", x: 280, y: 240 }], hint: "The truck drives off when its bed is loaded. Park it with the bed under the end of the slope." }),
  fire: (i, o) => ({ name: "Fire engine", w: 760, h: 220,
    fixed: [wall(380, 200, 740), { type: "candle", x: 690, y: 168 }, gate(i, 662, 120, 12, 120), { type: "candle", x: 645, y: 168, out: true }, wall(720, 60, 128, 12), wall(752, 130, 12, 130), button(o, 530, 183)],
    start: [], solve: [{ type: "firetruck", x: 240, y: 160 }], hint: "The fire engine drives to a fire as soon as it sees one. Park it on the road." }),
  // Nothing missing: just a ball that rolls to the target, for stages that end without one.
  exit: (i, o) => ({ name: "Way out", w: 480, h: 180, ...mix(launchBall(i), [wall(330, 150, 250), button(o, 405, 133), wall(456, 110, 12, 100)]), solve: [], hint: "The ball rolls by itself." }),
  laser: (i, o) => ({ name: "Laser", w: 480, h: 290,
    fixed: [{ type: "laser", x: 440, y: 250, angle: -Math.PI / 2 }, wall(440, 270, 80, 12), gate(i, 440, 206, 64, 12), { type: "solar", x: 54, y: 120, gate: o }, wall(24, 120, 12, 100)], start: [],
    solve: [{ type: "mirror", x: 440, y: 120 }], hint: "The solar panel opens the next gate when light shines on it. Hang a mirror above the laser to turn the beam." }),
  tnt: (i, o) => ({ name: "Dynamite", w: 520, h: 260,
    ...mix(launch(i), [wall(290, 152, 180, 20, 0.06), wall(380, 112, 12, 110), wall(450, 90, 120, 14, 0, { brittle: true }), wall(394, 200, 12, 90), wall(516, 130, 12, 220), button(o, 455, 223), wall(455, 240, 130)],
      [{ type: "weight", x: 455, y: 58 }]),
    solve: [{ type: "tnt", x: 320, y: 120 }], hint: "Dynamite goes off when something hits it, and it breaks cracked walls. Put it where the wheel stops." }),
  belt: (i, o) => ({ name: "Conveyor", w: 620, h: 210,
    ...mix(launchBall(i), [wall(500, 150, 200), button(o, 560, 133), wall(606, 110, 12, 100)]),
    solve: [{ type: "conveyor", x: 300, y: 140, angle: -D }], hint: "A conveyor belt carries the ball across the gap." }),
  booster: (i, o) => ({ name: "Booster", w: 620, h: 210,
    ...mix(launchBall(i), [wall(290, 190, 220), wall(520, 110, 200), button(o, 560, 93), wall(616, 40, 12, 120), wall(408, 155, 12, 90)]),
    solve: [{ type: "accelerator", x: 300, y: 180, angle: -4 * D }], hint: "A booster throws the ball the way it points. Tilt it up towards the shelf." }),
  motor: (i, o) => ({ name: "Motor", w: 880, h: 260,
    fixed: [wall(180, 150, 330, 24, 0.16), wall(8, 80, 12, 120), gate(i, 110, 98, 12, 90), wall(420, 177, 190, 24, 0.02), { type: "motor", x: 440, y: 95, spin: -5 }, wall(440, 42, 90, 16), wall(760, 240, 180), button(o, 780, 223), wall(856, 190, 12, 120)],
    start: [ball(66, 100)], solve: [{ type: "outlet", x: 560, y: 100 }], hint: "The motor only turns with power. Hang the outlet where its plug reaches." }),
  fan: (i, o) => ({ name: "Fan", w: 560, h: 330,
    ...mix(launchBall(i), [wall(290, 300, 200), wall(196, 220, 12, 160), wall(396, 230, 12, 140), wall(490, 230, 190, 20, 0.08), button(o, 530, 216), wall(580, 120, 12, 200)]),
    solve: [{ type: "fan", x: 300, y: 280 }], hint: "A fan only blows forwards. Put it in the pit, pointing up, where the ball falls into the wind." }),
  plug: (i, o) => { const s = STAGES.fan(i, o);
    return { ...s, fixed: [...s.fixed, { ...s.solve[0], cord: true }], solve: [{ type: "outlet", x: 120, y: 260 }], hint: "This fan has a cord. Hang an outlet where its plug reaches." }; },
  seesaw: (i, o) => ({ name: "Seesaw", w: 360, h: 480,
    fixed: [gate(i, 120, 50, 70, 12), wall(200, 460, 280), wall(66, 420, 12, 90), wall(326, 410, 12, 90), { type: "seesaw", x: 200, y: 400, w: 220 }, button(o, 300, 250), wall(300, 180, 90, 12)],
    start: [ball(296, 370)], solve: [{ type: "weight", x: 120, y: 0 }], hint: "The weight has to fall on the empty end. Stand it on the trapdoor." }),
  saw: (i, o) => ({ name: "Saw", w: 240, h: 410,
    fixed: [wall(44, 160, 12, 300), wall(196, 160, 12, 300), gate(i, 120, 116, 140, 12), wall(68, 316, 56, 12, 0.3), wall(172, 316, 56, 12, -0.3), wall(120, 396, 180), wall(36, 356, 12, 60), wall(204, 356, 12, 60), button(o, 120, 379)],
    start: [{ type: "crate", x: 120, y: 68, w: 84, h: 84 }, ball(109, 8)],
    solve: [{ type: "saw", x: 120, y: 220 }], hint: "The box drops and blocks the hole, and the ball is stuck behind it. Hang the saw in the shaft, so the box falls on the blade." }),
  trampoline: (i, o) => ({ name: "Trampoline", w: 620, h: 520,
    ...mix(launchBall(i), [wall(440, 420, 12, 100), wall(530, 460, 170), button(o, 560, 443), wall(620, 330, 12, 280)]),
    solve: [{ type: "trampoline", x: 240, y: 380, angle: D }], hint: "Bounce the falling ball over the wall." }),
  cannon: (i, o) => ({ name: "Cannon", w: 720, h: 760,
    fixed: [wall(110, 660, 200, 20, 0.2), wall(4, 600, 12, 100), gate(i, 92, 618), wall(280, 730, 160), wall(366, 690, 12, 100), wall(550, 240, 300, 20, 0.06), button(o, 640, 229), wall(690, 90, 12, 230)],
    start: [ball(60, 620)], solve: [{ type: "cannon", x: 240, y: 680, angle: -5 * D }], hint: "A cannon fires when something lies in its barrel. Put it in the pit and aim steeply up at the high shelf." }),
  zipline: (i, o) => ({ name: "Zipline", w: 800, h: 400,
    ...mix(launchBall(i), [{ type: "zipline", x: 396, y: 212, x2: 680, y2: 300, speed: 0.6, dump: true }, wall(690, 380, 220), button(o, 690, 363), wall(586, 340, 12, 80), wall(794, 340, 12, 80)]),
    solve: [{ type: "ramp", x: 280, y: 160, angle: D }], hint: "The basket leaves when the ball is in it. A ramp brings the ball there." }),
  magnet: (i, o) => ({ name: "Magnet", w: 560, h: 420,
    ...mix({ ...launchBall(i), start: [{ ...ball(60, 80), steel: true }] }, [wall(480, 330, 190), button(o, 500, 313), wall(570, 250, 12, 180)]),
    solve: [{ type: "magnet", x: 420, y: 180 }], hint: "The steel ball drops off the edge. A magnet pulls it across, but only when it is close enough." }),
  bumper: (i, o) => ({ name: "Bumper", w: 600, h: 420,
    ...mix(launchBall(i), [wall(480, 350, 220), button(o, 520, 333), wall(584, 250, 12, 220)]),
    solve: [{ type: "bumper", x: 240, y: 260 }], hint: "A bumper kicks the ball away from its own middle. Let the ball hit its right side." }),
  portals: (i, o) => ({ name: "Portals", w: 620, h: 220,
    ...mix(launchBall(i), [wall(290, 152, 180, 20, 0.06), wall(380, 90, 12, 150), wall(500, 20, 240, 12), wall(500, 190, 240), wall(614, 105, 12, 180), wall(400, 170, 40), button(o, 540, 173)]),
    solve: [{ type: "portal", x: 320, y: 120 }, { type: "portal", x: 480, y: 120 }], hint: "No way in. Put one portal where the ball stops and the other inside the closed room." }),
  balloon: (i, o) => ({ name: "Balloon", w: 360, h: 400,
    fixed: [wall(20, 330, 12, 120), wall(110, 330, 12, 120), wall(65, 392, 102, 12), gate(i, 65, 280, 76, 12), wall(150, 10, 300, 12), wall(4, 60, 12, 100), button(o, 235, 40), wall(296, 50, 12, 80)],
    start: [{ type: "balloon", x: 65, y: 350, lift: 0.0021 }], solve: [{ type: "ramp", x: 120, y: 140, angle: -D }], hint: "The balloon rises straight up. A tilted ramp makes it slide sideways to the bell." }),
};

// Harder versions, with two parts missing.
Object.assign(STAGES, {
  dominoes2: (i, o) => { const s = STAGES.dominoes(i, o);
    return { ...s, start: s.start.filter(p => p.x !== 285), solve: [{ type: "domino", x: 280, y: 140 }, ...s.solve], hint: "Two dominoes are missing. Keep the distance the others have." }; },
  mouse2: (i, o) => ({ name: "Mouse", w: 620, h: 180,
    fixed: [wall(105, 161, 190), wall(470, 181, 280), wall(20, 110, 20, 120), wall(610, 125, 20, 130), gate(i, 130, 126, 12, 50), button(o, 565, 164)],
    start: [{ type: "mouse", x: 80, y: 139 }, { type: "crate", x: 440, y: 153, w: 36, h: 36 }],
    solve: [{ type: "platform", x: 260, y: 160 }, { type: "cheese", x: 560, y: 100 }], hint: "First a flat bridge over the hole, then cheese behind the crate." }),
  laser2: (i, o) => ({ name: "Laser", w: 520, h: 300,
    fixed: [{ type: "laser", x: 90, y: 240, angle: 0 }, wall(66, 240, 12, 70), gate(i, 200, 240, 12, 64), { type: "solar", x: 54, y: 120, gate: o }, wall(24, 120, 12, 100)], start: [],
    solve: [{ type: "mirror", x: 440, y: 240, angle: -3 * D }, { type: "mirror", x: 440, y: 120 }], hint: "The light has to go round two corners to reach the solar panel. That takes two mirrors, tilted opposite ways." }),
  belt2: (i, o) => ({ name: "Conveyor", w: 780, h: 210,
    ...mix(launchBall(i), [wall(660, 160, 200), button(o, 720, 143), wall(766, 120, 12, 100)]),
    solve: [{ type: "conveyor", x: 300, y: 160 }, { type: "conveyor", x: 460, y: 160 }], hint: "The gap is as long as two belts. Hang them level, end to end." }),
  tnt2: (i, o) => { const s = STAGES.tnt(i, o), k = launch(i).fixed.length, far = (p) => ({ ...p, x: p.x + 160, y: p.y + 60 });
    return { ...s, w: 680, h: 320, fixed: [...s.fixed.slice(0, k), ...s.fixed.slice(k).map(far)], start: [s.start[0], far(s.start[1])],
      solve: [{ type: "ramp", x: 280, y: 160, angle: D }, { type: "tnt", x: 480, y: 180 }], hint: "Bridge the gap with the ramp, and put the dynamite where the wheel stops." }; },
});

// Mirror a part left-right inside a stage of width `w`.
const POINTS = new Set(["car", "truck", "firetruck", "train", "accelerator", "cannon", "laser", "conveyor", "portal", "scissors"]); // these look along their angle
const norm = (a) => { const k = Math.round(a / D); return ((k + 12 + 24) % 24 - 12) * D; };
function mirror(p, w) {
  const q = { ...p, x: w - p.x };
  if (p.x2 != null) q.x2 = w - p.x2;
  if (POINTS.has(p.type)) q.angle = p.type === "laser" ? Math.PI - (p.angle || 0) : norm(Math.PI - (p.angle || 0));
  else if (p.angle) q.angle = -p.angle;
  if (p.type === "mirror" && p.angle == null) q.angle = -3 * D;
  if (p.type === "ramp" && p.angle == null) q.angle = D;
  if (p.spin) q.spin = -p.spin;
  if (["mouse", "cat", "dog"].includes(p.type)) q.dir = -1;
  return q;
}
const move = (p, x, y) => ({ ...p, x: p.x + x, y: p.y + y, ...(p.x2 != null ? { x2: p.x2 + x, y2: p.y2 + y } : {}) });

// One stage at (x, y), mirrored when `flip`.
export function stage(name, i, o, x = 0, y = 0, flip = false) {
  const waits = Array.isArray(i) ? i : [i];            // after a fork the stage waits for both branches
  const s = STAGES[name](waits[0], o), f = (p) => move(flip ? mirror(p, s.w) : p, x, y);
  return { ...s, kind: name, fixed: [...s.fixed, ...waits.slice(1).flatMap(id => s.fixed.filter(p => p.type === "gate").map(p => p.w > p.h ? { ...p, id, y: p.y + 13 } : { ...p, id, x: p.x + 13 }))].map(f), start: s.start.map(f), solve: s.solve.map(f), x: x + s.w / 2, y: y + s.h / 2 };
}
