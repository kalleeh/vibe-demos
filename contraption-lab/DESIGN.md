# Contraption Lab — design & maintenance contract

A modern *Incredible Machine*: place parts from a tray, press **Run**, and the Matter.js
physics (vendored, `vendor/matter.min.js`, no build step) decides whether the tagged ball
dwells in the goal zone long enough to win. This file is the maintenance contract for the
demo; **read it before touching levels, parts, or the engine.**

## Files

| Path | Role |
| --- | --- |
| `index.html`, `style.css` | Shell: top bar, goal line, playfield, tray, Run/Clear, editor + browse screens |
| `js/main.js` | Play screen: routing (`#/play/<id>`, `#/play/community/<id>`, `#/test`, `#/editor`, `#/browse`), tray, goal line + hints, result cards, trail, magnifier, keys, level menu, rAF loop (fixed-step via `Sim.advance`) |
| `js/engine.js` | `Sim`: build/run/reset state machine, `addPlayerPart`, `placedAt` (real outlines), `movePlacedAt`, per-tick part effects, dwell win, `lostReason`, `STEP_MS` |
| `js/parts.js` | `PARTS` registry (every part's `build()` + **defaults**), `PALETTE_TYPES` (the 60 tray-placeable types) |
| `js/level.js` | Schema v1, `validateLevel` (+ `LEVEL_LIMITS` payload caps), `buildWorld` |
| `js/levels/official.js` | The 20 official levels (`OFFICIAL_LEVELS`, asserted to be exactly 20) and the 13 short ones that left the arc (`PRACTICE_LEVELS`) |
| `js/levels/stages.js`, `js/levels/machines.js` | The stages (dominoes, mouse, rope, laser, …) and the 13 machines put together from them |
| `js/workshop-art.js` | All parts, ropes, shadows and tray pictures of the default theme, "Inventor's Workshop" (id `toy`). A new part needs a painter here (`ART` + `layersOf`) as well as the shared art |
| `js/motion.js` | Springs, leaning, landing and strides for those drawings. It only looks at the bodies (`motionOf`) and keeps its own notes, so it can never change a run. No image files: a pose is a picture `state` (`run0`-`run5`), the rest is `sx`/`sy`/`slide` on a layer. At rest under reduced motion; while building only the animals breathe and blink |
| `js/touch.js` | One hand at a time: while a finger holds something, all other touches (a resting palm) are ignored everywhere; very large contacts always are. Also blocks iOS text selection and its Copy menu |
| `js/theme.js` | Theme list (first = default). Only a theme the player picks is stored (`cl.look`) |
| `js/camera.js` | What part of the world the field shows: all of it, or one stage; glides, or cuts under reduced motion |
| `js/levels/lab.js` | 30 "Lab" levels (`LAB_LEVELS`), one small puzzle per special mechanic, and the vehicle machine "Rush Hour" |
| `js/gadgets.js` | Behaviour of water, heat, clock, mouse wheel, umbrella and vehicles (`tickGadgets`, rules 2), and their sizes and times |
| `js/input.js` | `PlacementController`: drag from the tray, place, move, rotate, take back; keyboard ghost |
| `js/power.js` | `cordsOf`: which machine is plugged into which outlet. Used by the engine and the drawing |
| `js/turn.js` | `Turner`: the ring and knob around a selected part, press-and-hold, wheel, smooth steps; used by the play field and the editor |
| `js/learn.js` | The "?" demo per part (`SHOWS`), the question a hint starts with (`ASKS`), the words for "What happened" (`DID`, `STAGE_PART`) |
| `js/render.js`, `js/part-art.js`, `js/backdrop.js`, `js/sprites.js`, `js/part-icons.js`, `js/fx.js`, `js/sound.js` | Render-only. Nothing here may affect physics. `part-art.js` paints every part whose look must match its collision shape |
| `js/editor.js`, `js/browse.js`, `js/cloud.js`, `js/auth-ui.js`, `js/progress.js` | Community editor, browse, optional PocketBase layer, local progress |
| `tools/solve-verify.mjs`, `tools/solutions.mjs` | **The solvability verifier** and the documented solution per level |
| `pb/pb_migrations/` | PocketBase schema (progress, level, rating, play). Deploy via root `sync-backends.sh` |
| `sw.js` | Offline shell service worker (bump `CACHE` on any shell change; add new modules to `SHELL`) |

## Parts (60 tray-placeable, `PALETTE_TYPES`)

`ball` (the goal object) and `goal` (visual marker; the win zone is `level.goal`) are in
`PARTS` but not placeable by players. The editor additionally exposes `ball`.

| Part | One line |
| --- | --- |
| ramp | Static tilted plank (default −15°); bridges gaps |
| wall | Static plank, friction 0.4; scenery/floors |
| fan | Blows forwards (angle − 90°), up to `range`; still beside and behind it. `cord`: needs an outlet |
| conveyor | Static belt; sets horizontal velocity of bodies on it (`surfaceSpeed` 3), to the right. Turned past 90° it pushes left if the player placed it or the level says `follow` (the editor does); older scenery belts always push right |
| seesaw | Plank pinned at its center; tips under load |
| balloon | Floats up; popped by the saw, the scissors and a flame |
| domino | Tall thin dynamic block; topples |
| bucket | U-shaped dynamic compound |
| trampoline | Static pad, restitution 0.95 |
| gear | Heavy dynamic disc (obstacle/weight) |
| crate | Dynamic box |
| pipe | Static low-friction chute (default 30°) |
| pinwheel | Light plank pinned at center; spins when struck |
| spring | Static pad, restitution 1.1 |
| wedge | Static right-triangle deflector |
| platform | Static plank, friction 0.6 (a ball stalls on a flat one — tilt it) |
| bowlingpin | Light dynamic pin |
| weight | Dense dynamic block (tips seesaws) |
| rope | Chain of linked segments from a static anchor; cut by saw/scissors, burned by a candle |
| gears | Driver + follower discs, pinned, auto-spin; drag contacting bodies along the rim (chaotic on a ball) |
| tnt | One-shot radial blast 0.7 s after something hits it; wakes cats, breaks `brittle` walls |
| ice | Static near-frictionless plank |
| sticky | Honey: slows whatever rolls over it until it stops |
| bumper | Static disc, restitution 1.4 (bounce angle is very sensitive to contact offset) |
| magnet | Pulls metal within `range` (`strength` 0.015): gear, weight, bucket, a ball with `steel` |
| accelerator ("Booster") | Static pad; anything in its capture band is kicked along its facing (`boost` 9) |
| vortex | Sensor; pulls + swirls bodies within `range` (`strength` 0.03) |
| portal | Sensor pair sharing `link`; teleports to the partner's exit point, 500 ms cooldown |
| button | Sensor pad; any dynamic body on it retracts the gate with matching `gate` id |
| gate | Static bar that retracts while its button/laser is triggered |
| saw | Static blade; destroys rope/domino/crate/bowlingpin/tnt within radius (never the ball) |
| oneway | Sensor plate; passes bodies one way, soft-stops them the other |
| zipline | Basket that rides a line between two anchors, carrying what's in it |
| laser | A light: its beam reflects off mirrors, passes `glass` walls and stops at anything else solid. With a `gate` of its own (older levels) a dynamic body in the beam opens that gate; built-in levels never use this, because nothing on screen explains it |
| solar ("Solar panel") | Makes power from light: when a laser has shone on it for `SOLAR_MS` (600) it opens its `gate`. While building, `aimLasers()` shows the beam through closed gates (`_beamDim`) so a mirror can be aimed |
| mirror | Static reflective plank (default 45°) |
| cheese | The mouse smells it within 260, runs to it and eats it |
| mouse | Walks up and down; runs to cheese, and away from a cat that is awake (that comes first). Pushes crates, presses buttons |
| cat | Sleeps until something bumps it, a blast, the light of a lamp, or a mouse runs past within 110; then follows the mouse and never catches it. Runs from a dog that is awake |
| dog | Sleeps until something bumps it, a loud noise (blast, cannon, jack-in-the-box) or the light of a lamp; then runs to a bone within 320, or else after a cat. Pushes crates, presses buttons |
| bone | Sensor; the dog smells it and stays with it |
| candle | Static; the flame (36 above the middle, reach 46) burns a rope in 0.8 s, pops balloons, lights TNT and other candles. A fan blows it out. `out`: not lit yet |
| pulley | Wheel (sensor) with two static trays moved by `_tickPulley`; the heavier tray sinks up to 70 and the other rises, then tips its load outwards. Sizes in `PULLEY` |
| jack ("Jack-in-box") | Static box; 0.15 s after something bumps it, throws what is on its lid along its facing (speed 12), once |
| switch | Outlet that is dead until something lands on its button; then stays on |
| lamp | Has a cord; when powered its light cone (230 down) wakes cats and dogs |
| tap ("Water tap") | Runs for good once something lands on its handle. The water falls onto the first thing below: fills a bucket in 3.5 s (empty 1.5, full 30 times that), puts out a candle, turns a pinwheel, wakes a cat or dog. A tipped bucket runs out |
| toaster | Has a cord; with power and something on top it glows 1.5 s, then throws it along its facing (speed 13) |
| clock ("Alarm clock") | Starts to tick when bumped, rings after 3 s: noise 420 for cats and dogs |
| lens ("Magnifier") | Sensor; in the light of a powered lamp it makes a hot spot 80 below it that burns like a flame (`Sim._heat`) |
| mousewheel | A mouse that comes by climbs in and stays; from then on it is an outlet with power |
| umbrella | Sensor; opens over the first thing that falls on it, limits its fall to 1.5, and lets a fan blow it along whatever it weighs. Folds on landing |
| car ("Toy car") | Drives 5 s after the first bump, also uphill |
| truck ("Dump truck") | Drives off when its bed is loaded; when something stops it, it tips the load out behind it |
| firetruck ("Fire engine") | Drives to the nearest burning candle it can see (560 across, 170 up or down) and puts it out from 118 away; a wet candle does not catch fire again |
| train ("Toy train") | Track of 320 with an engine and a wagon; rides when something lies in the wagon, pushes what is in the way, and its front flap opens at the end |

Vehicles (`FLIPS` in `parts.js`) are not turned but face left or right: any angle past 90° means left, and the turn buttons swap it.
| outlet | Takes one plug: that of the nearest machine with a cord within `range` |
| motor | Pinned disc with a cord; spins and drags like gears only when plugged in |
| cannon | One-shot: a ball that falls into it or rolls against it goes down the barrel and is shot out of the muzzle 0.7 s later (`_loadCannon`; a ball that is merely near does nothing). Older rules: fires what lies near the barrel |
| vacuum | Fan's inverse: pulls bodies inside a cone toward it |
| scissors | Fixed to the wall: something landing on the handle (left half, solid) snaps them shut and cuts the rope between the blades (right half, a sensor) |

## Rules 2: everything has a visible cause

The game is meant to teach cause and effect, so nothing happens by itself. Built-in levels and
new editor levels carry `rules: 2` (`Sim.strict`), which is what the table above describes.
**A level without `rules` was published before this and keeps the old behaviour**: loose scissors
that cut by themselves, magnets that pull everything, fans that blow all round, light through
walls, timers on TNT and cannons, one outlet for every motor. Never change what the old branch
does. `makePart(type, spec, rules)` builds the parts that differ (scissors, mouse, balloon).

Scenery flags: `steel` (ball), `glass` and `brittle` (wall), `cord` (fan, saw, vacuum: dead until
plugged in; without a cord they always run, so early levels stay simple).

* **Cords** hang loose, point at an outlet that is just too far, or sit in the outlet; they follow
  the part while it is dragged.
* **"?"** on a tray tile, on the selected part and on the `?` key runs a small looping demo with a
  cause → effect line. Every palette part needs one (`SHOWS`; tested).
* **Hints** go question → answer → outline. The question comes from the first hinted part, or
  `hint.ask`.
* **"What happened"** on the win card: the engine calls `_tell(body, what)` the first time a part
  does something (event `cause`); machines show one picture per stage.

## Levels

* **Official arc — exactly 20** (`OFFICIAL_LEVELS`), shown in the level menu as bands
  (`LEVEL_BANDS` in `main.js`): 1–2 parts, 3 parts, 4 parts, 6 parts with two things at once,
  7–9 parts, and the finale with 13. No level may need fewer parts than the one before it
  (the verifier checks). `level.test.js` asserts
  the count; the "Next" button chains only within this arc. The ids are keys in saved
  progress and on the leaderboards: never rename or reuse them.
* **Practice — 13** (`PRACTICE_LEVELS`), numbered P1–P13: the one-part puzzles of the first edition, under their old ids.
* **Lab — 12** (`LAB_LEVELS`), numbered L1–L12, one puzzle per special mechanic. Not part of the arc.
* World is 1280×720, except for the machines (16:9, up to 2880×1620). Never hardcode it.
* Each shipped level carries `goalText` (one line, always on screen) and `hint: { text, part }`:
  the Hint button first asks a question, then shows the sentence, then outlines `part`, which must be one placement
  of the documented solution. Community levels have neither and show a generic line.
* An `inventory` entry may carry `angle`: the angle the part arrives at from the tray.
* Building blocks that keep a level honest: a crate in a doorway with a post above it (the ball
  fits under, the crate does not, and cannot be pushed through); a button in a slot only a rope
  falls through; a mouse that turns round at its crate unless it smells cheese or flees a cat; portals as
  scenery rather than in the tray (a free pair can carry the ball past everything).

## The machines (levels with `stages`)

`machine(id, title, goalText, {order, rows, side, spares, limit})` lays stages out in rows and
links them: the button or lamp of stage n opens the gate of stage n+1. A nested list in `order`
runs side by side; the next stage waits for both. Each stage brings its own scenery, solution
and hint, and works in both directions (`flip`). `stage.x/y` is the centre, like every part.

* **`level.patient`** — nothing burns down before the chain gets there: a cannon fires after
  something lies in it, TNT is lit by the first thing that hits it, a zipline leaves when it is
  loaded (`dump` tips the load out), opened gates stay open, and trampolines and bumpers always
  bounce well. TNT breaks `brittle` walls.
* **Stages wake in order** — a button or beam does nothing until the stages before it are done,
  and the target counts only at the very end, so no part of the machine can be skipped.
* **Ending** — a run ends when nothing in the stages it is at has moved for 2.5 s
  (`Sim._isStalled`), and the result names that stage. `limit` replaces the 30 s run limit.
* **View** — the stage bar (All, 1, 2, …) looks at one stage; below 0.62 CSS px per world unit
  the view starts at stage 1 and follows the chain during a run.
* **Spares** — up to two parts are not needed; the goal line must say so ("left over").
* `stages`, `limit` and `patient` are ignored in community levels.

## The solvability contract

`node tools/solve-verify.mjs` must exit 0 **after ANY change to a level, a part default,
or the engine.** It loads the real engine in Node and, for every official, practice and
lab level, runs the documented solution (`tools/solutions.mjs`, or the stages' own hint parts for a
machine) through five passes:

1. **Player path** — each solution part is placed with `Sim.addPlayerPart(type, x, y,
   angle)`, the *only* call the UI makes. Solutions may contain nothing else (no
   `w`/`boost`/`strength`…), must respect the level's inventory types and counts, and
   must sit on the 20 px placement grid (`geom.js PLACE_GRID`). The level must reach
   `won` within its run limit. `node tools/solve-verify.mjs k/n` checks every n-th level: run
   the n parts side by side to save time.
2. **Reachable rotation** — every angle must equal the part's default angle plus a whole
   number of 15° steps (`geom.js ROTATE_STEP`); the angle is rebuilt by applying that many
   ⟲/⟳ steps with the UI's own `snapAngle`, and the level is re-verified.
3. **Fixed timestep** — the level is driven through `Sim.advance(frameDt)` at 120, 60 and
   30 fps frame times; all three must win (and, being fixed-step, in the same sim time).
4. **It is a puzzle** — it must not win with no parts, nor with any one solution part left
   out; the inventory and `par` hold exactly what the solution uses.
5. **It is playable** — no solution part would be grabbed instead of placed because it lands on
   an earlier one; with any single part one grid cell off it still wins in at least 4 of the 8
   directions; goal line and hint exist and the hint part is in the solution.

## The fixed-timestep rule

Physics always steps at `STEP_MS` (1000/60). Never call `sim.step()` with a frame dt:
the rAF loop (`main.js tick`) calls `sim.advance(dt)`, which
accumulates wall-clock time and runs whole `STEP_MS` steps (max 4 per frame; a longer
stall drops the remainder instead of fast-forwarding). All per-tick timers (elapsed,
dwell, TNT/cannon fuses, portal cooldown) are in milliseconds of *sim* time. This is what
makes the verifier's result the player's result on any display.

A run ends as `won` or `lost` with `lostReason` `"fell"`, `"stuck"` (the ball has stood still for
2.5 s, 8 s with a mouse about, and no fuse, zipline or moving part could still change that) or
`"time"` (30 s).

## Player input model (`js/input.js`)

Drag a tile onto the field, or click a tile and then the field. Press a placed part to select
it; keep holding and slide to move it; slide it off the field, press ✕ or `Delete` to take it
back. **A plain tap never removes anything.** Turn a part by dragging the knob on the ring around it,
with the mouse wheel, or ⟲/⟳ and `R`/`]`, `Shift+R`/`[` (one tap = 15°, hold = keep
turning). Round parts and animals do not turn (`NO_TURN`). Without a pointer: Enter on a tile, arrows, Enter; `,` and `.` step
through placed parts; Space runs. Positions snap to 20 px; angles are free in whole degrees but click
into place within 4° of every 15° (`turn.js settle`), so every documented solution is easy to hit; default angles in
`parts.js` must stay on that grid. A part dragged by touch floats above the finger, and a
magnifier appears when the field is small.

## Layout

One grid in `style.css`, shared by the play and editor screens: tray beside the field on wide
windows, below it on upright ones, and a single slim top row when the window is under 500 px
high (a phone held sideways). The field always keeps 16:9 and gets the space first.

## Editor (`js/editor.js`)

`Parts` puts things on the field (whether a part lands in `fixed` or `start` follows from its
type; the engine treats both alike), `Tray` chooses what the player gets. Gates and buttons, and
portal pairs, are linked as they are added (`linkUp`). `nextStep` says what is still missing; the
same check guards Test and Publish. **Test is real play**: main.js runs `draft()` at `#/test`, and
The goal ball can be made steel. `markSolved` refuses a level that also works with no parts. Any edit clears the solved mark.
Unfinished drafts are kept in `localStorage` (`cl.draft`).

## Adding a part — checklist

1. `js/parts.js` — add the `PARTS` entry (`label`, `movable`, `fixedByDefault`, `build()` with
   defaults; default `angle` must be a multiple of π/12) and append the type to `PALETTE_TYPES`.
2. `js/engine.js` — per-tick behaviour in `_applyForces` (or a `_tickX` like TNT); if it
   returns more than one body, add it to `MULTI_BODY_TYPES` (not rotatable).
3. `js/render.js` / `js/sprites.js` / `js/part-icons.js` — how it draws (bar style, sprite, or
   a routine in `js/part-art.js`, edge to edge with its body) and its tray icon.
4. `js/level.test.js` — a "builds" case (and an engine case if it has per-tick logic).
5. A Lab level in `js/levels/lab.js` (with goal line and hint) + its solution in `tools/solutions.mjs`.
6. `sw.js` — new asset paths in `SHELL`, bump `CACHE`.
7. `js/learn.js` — its "?" demo, hint question and "What happened" words.
8. This file's parts table, and root `CLAUDE.md`'s part count if it changed.
9. Run `node tools/solve-verify.mjs` and the Node/browser tests (below).

## Placing parts and running staged levels

- Nothing may be put on top of something else (`Sim.blockedBy` / `Sim.fits`): parts may touch, planks may join planks and walls, and belts, boosters, fans and one-way plates may lie in a floor. A drop on a taken spot goes back to where it came from; a part that was *turned* into something gets a red outline and Run points at it. Not enforced in community levels, which may have been solved with overlapping parts. The verifier rejects a solution that does not fit.
- In a level with stages the big button leads to the next stage that still misses a part (`nextStop()` in `main.js`; right or wrong does not matter) and becomes Run when every stage has its number of parts. "Test" runs the machine as it is.
- With rules 2 a saw also cuts what touches it with a corner. In the built-in levels the box always *falls* onto the saw: a part should never have to sit right next to the thing it works on.
- The twenty levels open one by one (`isOpen()` in `progress.js`); Practice, Lab and community levels are always open.
- A part the player has not met is introduced with its "?" demo before the level starts (`introduce()`), once per browser (`cl.seen`; parts of solved levels count as met).
- A part is chosen only by tapping its tile, for one placement. A press on the empty field places nothing; it shows the dragging hand (`showHand()`), which also runs until the first part is placed for a player who has not solved anything yet.
- A spot that is taken shows a red cross above the part (and above the finger); an orange turn sign means it fits once it is turned.

## Community level payload limits (`js/level.js LEVEL_LIMITS`)

`fixed` ≤ 200 · `start` ≤ 100 · `inventory` ≤ 60 entries, `count` 0–99 · `rope.segments`
≤ 60 · `world.w/h` 1–4000 · serialized JSON ≤ 64 KB. Every part needs numeric `x`/`y`.
`validateLevel` enforces these client-side (editor, browse, community play); PocketBase
enforces the 64 KB cap server-side via `pb_migrations/004_levels_data_maxsize.js`
(`level.data` JSON `maxSize`). Browse builds each card's thumbnail `Sim` lazily
(IntersectionObserver) so a page of levels doesn't simulate 24 worlds up front. The
"Most Played"/"Top Rated" tabs rank within the fetched page only (labelled as such).

## Tests

```
node tools/solve-verify.mjs         # solvability contract (must exit 0)
node js/run-editor-tests.js         # editor/browse pure helpers
node js/run-fx-tests.js             # fx math
node js/run-sound-tests.js          # sfx descriptors
# browser: open contraption-lab/?test and read the console (level.test.js: N passed, 0 failed)
```
