// Documented winning placements per level id (used by solve-verify.mjs).
// Kept in sync as levels are added/redesigned.
//
// CONTRACT: each entry is exactly what a player can do in the UI — {type,x,y,angle}
// only. No per-part physics params (w/boost/strength/…): every part uses its parts.js
// defaults, and the verifier places each one through Sim.addPlayerPart just like
// input.js does. x/y sit on the 20px placement grid (geom.js PLACE_GRID) and every
// angle is a multiple of 15° (geom.js ROTATE_STEP) — the only positions/angles the
// tap-to-place + ⟲/⟳/R/twist controls can produce. Positions were chosen from grid
// sweeps that also win when nudged ±2px, so they're robust, not knife-edge.
import { LAB_LEVELS } from "../js/levels/lab.js";
const D = Math.PI / 12; // one rotate-step (15°)

export const SOLUTIONS = {
  "official-01":[{type:"ramp",x:520,y:400,angle:D}],  // bridges the gap between the two slopes
  "official-02":[{type:"bumper",x:480,y:540}],  // kicks the fall right onto the goal slope
  "official-03":[{type:"ramp",x:540,y:420,angle:D}],  // bridges the gap between the two ice slopes
  "official-04":[{type:"fan",x:240,y:600,angle:D}],  // blows the ball over the wall
  "official-05":[{type:"magnet",x:440,y:200}],
  "official-06":[{type:"conveyor",x:480,y:560,angle:0}],  // pipe chute (fixed), conveyor bridges the pit
  "official-07":[{type:"weight",x:440,y:80}],
  "official-08":[{type:"accelerator",x:40,y:600,angle:-2*D}],  // wedge (fixed) redirects to the corner; -30° pad launches onto the ledge
  "official-09":[{type:"portal",x:280,y:520,angle:0},{type:"portal",x:1000,y:340,angle:0}],
  "official-10":[{type:"ramp",x:200,y:300,angle:D}],  // feeds ice slope; spring+sticky are fixed
  "official-11":[{type:"domino",x:460,y:240},{type:"domino",x:500,y:240}],  // fills the hole in the row
  "official-12":[{type:"vortex",x:560,y:380}],  // beside the shaft: bends the fall into the alcove
  "official-13":[{type:"crate",x:200,y:300}],  // lands on the button ledge, opens the gate
  "official-14":[{type:"saw",x:420,y:200},{type:"platform",x:640,y:460,angle:D}],  // cuts the falling crate; bridges the gap
  "official-15":[{type:"trampoline",x:660,y:440}],
  "official-16":[{type:"outlet",x:540,y:160},{type:"trampoline",x:700,y:380}],  // powers the wheel; second bounce over the wall
  "official-17":[{type:"conveyor",x:200,y:580},{type:"accelerator",x:820,y:620,angle:-3*D}],
  "official-18":[{type:"cheese",x:380,y:180},{type:"mirror",x:560,y:220,angle:3*D}],  // mouse pushes the crate; the light powers the solar panel
  "official-19":[{type:"cannon",x:120,y:580,angle:-4*D},{type:"scissors",x:980,y:120,angle:-12*D},{type:"conveyor",x:700,y:640}],
  "official-20":[{type:"domino",x:380,y:140},{type:"outlet",x:560,y:280},{type:"trampoline",x:700,y:440},{type:"saw",x:1020,y:200}],
};

// Lab levels: one small puzzle per mechanic (js/levels/lab.js).
export const LAB_SOLUTIONS = {
  "demo-saw-01":[{type:"saw",x:600,y:300}],
  "demo-oneway-01":[{type:"oneway",x:740,y:500,angle:-6*D}],
  "demo-zipline-01":[{type:"fan",x:700,y:520,angle:2*D}],
  "demo-laser-01":[{type:"mirror",x:400,y:140,angle:3*D}],
  "demo-mouse-01":[{type:"cheese",x:380,y:180}],
  "demo-circuit-01":[{type:"outlet",x:540,y:260}],
  "demo-cannon-01":[{type:"cannon",x:380,y:580,angle:-3*D}],
  "demo-vacuum-01":[{type:"vacuum",x:340,y:220,angle:-6*D}],
  "demo-scissors-01":[{type:"scissors",x:380,y:140}],
  "demo-cat-01":[{type:"cat",x:80,y:200}],
  "demo-cat-02":[{type:"ramp",x:320,y:220,angle:D}],
  "demo-candle-01":[{type:"candle",x:380,y:180}],
  "demo-pulley-01":[], "demo-jack-01":[], "demo-switch-01":[], // one stage each: filled in below
  "demo-dog-01":[{type:"dog",x:80,y:200}],
  "demo-bone-01":[{type:"bone",x:380,y:180}],
  "demo-lamp-01":[{type:"switch",x:280,y:140}],
  "demo-tap-01":[], "demo-toaster-01":[], "demo-clock-01":[], "demo-lens-01":[], "demo-mousewheel-01":[], "demo-umbrella-01":[], "demo-car-01":[], "demo-truck-01":[], "demo-train-01":[], "demo-fire-01":[],
  "demo-power-01":[{type:"outlet",x:100,y:500}],
};
for (const l of LAB_LEVELS) if (LAB_SOLUTIONS[l.id]?.length === 0) LAB_SOLUTIONS[l.id] = [l.hint.part];
