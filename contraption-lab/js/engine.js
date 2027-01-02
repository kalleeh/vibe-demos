// Core simulation: build/run/reset state machine, player part placement, dwell win.

import { buildWorld } from "./level.js";
import { makePart, conveyorDir, PULLEY, FLIPS, SOLAR_MS } from "./parts.js";
import { tickGadgets } from "./gadgets.js";
import { cordsOf, isLive } from "./power.js";
import { aabbOverlap, reflect, raySegmentIntersect, rayCircleIntersect, pointInCone, pickPart } from "./geom.js";

// Types the saw is allowed to destroy — an explicit allow-list, never the ball
// (or weight/gear/pinwheel/etc.), so it's a puzzle tool, not a hazard.
const SAW_CUTTABLE = new Set(["rope", "domino", "crate", "bowlingpin", "tnt"]);
const isAnimal = (b) => ["mouse", "cat", "dog"].includes(b.plugin?.partType);
// What a magnet pulls: things made of iron or steel.
const isMetal = (b) => !!b.plugin && (b.plugin.steel || ["gear", "weight", "bucket"].includes(b.plugin.partType));

// Parts that do their job just by being touched.
const TOUCHED = new Set(["ramp", "wall", "platform", "pipe", "ice", "sticky", "wedge", "spring", "trampoline", "bumper", "seesaw", "pinwheel", "domino", "bucket", "weight", "crate", "gear", "gears", "bowlingpin", "balloon"]);

// AABB (top-left form) of a body's current bounds — used by the mouse's manual
// ground/blocked-ahead probes, which need plain rect overlap checks rather than
// real collision response (a walker's turn-around must anticipate contact, not
// react to it after the fact).
const rectOf = (b) => ({ x: b.bounds.min.x, y: b.bounds.min.y, w: b.bounds.max.x - b.bounds.min.x, h: b.bounds.max.y - b.bounds.min.y });

// The only two part types whose build() returns more than one body (rope's
// segment chain, gears' driver+follower pair) — everything else is exactly
// one body, so a single Body.setAngle unambiguously rotates "the part". The
// rotation UI is scoped to single-body parts only: rotating a
// multi-body part risks misaligning geometry computed for a fixed relative
// offset (e.g. gears' driver/follower gap), and neither is tray-placeable in
// a way where rotation is meaningful (rope is a fixed-only fixture; gears'
// two discs already auto-spin, angle doesn't change the mechanic).
const MULTI_BODY_TYPES = new Set(["rope", "gears", "pulley"]);
// Where parts may share a spot (blockedBy): things hang in front of these, planks join, and these lie in a floor.
const SEE_THROUGH = new Set(["rope", "goal", "portal", "vortex"]);
const PLANKS = new Set(["wall", "ramp", "platform", "ice", "sticky", "pipe", "conveyor"]);
const INLAID = new Set(["conveyor", "accelerator", "fan", "oneway"]);
// Round parts, animals and the like look and work the same whichever way they are turned.
const NO_TURN = new Set(["solar", "cat", "mouse", "dog", "bone", "candle", "switch", "lamp", "lens", "mousewheel", "umbrella", "clock", "tap", "outlet", "cheese", "balloon", "bumper", "vortex", "saw", "gear"]);
export function isRotatable(type) { return !MULTI_BODY_TYPES.has(type) && !NO_TURN.has(type) && !FLIPS.has(type); }

export function portalExit(toPortal) {
  // exit just outside the destination portal along its exit angle
  const r = (toPortal.plugin.r || 28) + 24;
  return { x: toPortal.position.x + Math.cos(toPortal.plugin.angle) * r, y: toPortal.position.y + Math.sin(toPortal.plugin.angle) * r };
}

export function gateOpen(buttonBody, bodies) {
  const z = { x: buttonBody.position.x - 45, y: buttonBody.position.y - 20, w: 90, h: 40 };
  for (const b of bodies) {
    if (b.isStatic || b.plugin?.partType === "button" || b.plugin?.partType === "gate") continue;
    if (b.position.x > z.x && b.position.x < z.x + z.w && b.position.y > z.y && b.position.y < z.y + z.h) return true;
  }
  return false;
}

const FLAME = 46; // how far from the middle of a flame things catch fire
export const MAX_RUN_MS = 30000; // unless the level sets its own `limit`
// Fixed physics timestep. The sim ALWAYS steps at exactly this dt (see Sim.advance);
// rendering may run at any frame rate, but the physics result must not depend on it.
export const STEP_MS = 1000 / 60;
const MAX_STEPS_PER_FRAME = 4; // after a long stall, drop the remainder instead of spiralling
// A run ends early once the ball has stayed within STUCK_R for this long while nothing
// else that could still free it is going on.
const STUCK_MS = 2500, STUCK_R = 3;
const STUCK_MS_MOUSE = 8000; // a pacing mouse may still come round to a button
// Portal re-entry cooldown in ms (was a tick count; ms keeps it frame-rate independent).
const PORTAL_COOL_MS = 500;
const M = () => Matter;

// Shared per-tick helper: a spinning disc (gears driver/follower, powered motor)
// drags any contacting dynamic body along its rim's tangent. `sense` is +1/-1 for
// the rotation direction; imparted speed is bounded by `cap`.
function tangentialDrag(m, disc, bodies, r, surf, sense, cap = 8) {
  const sp = Math.min(surf, cap);
  for (const b of bodies) {
    if (b.isStatic || b === disc) continue;
    const dx = b.position.x - disc.position.x, dy = b.position.y - disc.position.y;
    const dist = Math.hypot(dx, dy);
    if (dist < r + 26 && dist > 1) {
      const tx = (-dy / dist) * sense, ty = (dx / dist) * sense;
      m.Body.setVelocity(b, { x: tx * sp, y: b.velocity.y + ty * sp * 0.5 });
    }
  }
}

// Shared capture-band test (accelerator pad, cannon barrel): project `b` into the
// pad's local frame and accept anything within ±halfLen along the pad and within
// a generous band above/just below its surface, so a slow/resting ball still fires.
function inCaptureBand(pad, ca, sa, b, halfLen, both = false) {
  const dx = b.position.x - pad.position.x, dy = b.position.y - pad.position.y;
  const along = dx * ca + dy * sa;        // distance along the pad
  const perp = -dx * sa + dy * ca;         // distance off the pad surface
  return Math.abs(along) < halfLen && perp > -40 && perp < (both ? 40 : 16); // `both`: works from either side
}

// Do two bodies' bounding boxes come within `gap` of each other?
function nearBox(a, b, gap) {
  return a.bounds.min.x < b.bounds.max.x + gap && a.bounds.max.x > b.bounds.min.x - gap && a.bounds.min.y < b.bounds.max.y + gap && a.bounds.max.y > b.bounds.min.y - gap;
}

export class Sim {
  constructor(level) {
    this.level = level;
    // Rules 2: everything has a visible cause (scissors need a push, magnets pull only metal,
    // light stops at walls, …). Levels without the number were made for the older rules and
    // keep them, so published levels still work.
    this.strict = (level.rules || 1) >= 2;
    this.placed = [];  // player-added specs {type,x,y,angle}
    this._specBodies = new Map();  // spec -> spawned bodies, kept in sync by _spawn/_build (rotate gesture support)
    this.onEvent = null;  // optional callback for sound/render events
    this._collisionHandler = null;  // stable listener ref (installed/removed across rebuilds)
    this._build();
  }

  // `live`: build for a run — placed parts get their real behaviour (crates fall, a
  // seesaw turns on its pivot). Otherwise everything placed is frozen for editing.
  _build(live = false) {
    const m = M();
    // Detach the collision listener from the engine we're about to replace, so old
    // engines (and their listener) don't accumulate across reset()/rebuild calls.
    if (this.engine && this._collisionHandler && m.Events) {
      try { m.Events.off(this.engine, "collisionStart", this._collisionHandler); } catch {}
    }
    const w = buildWorld(this.level, m);
    this.engine = w.engine;
    this.world = w.world;
    this.bodies = w.bodies;
    this.goalZone = w.goalZone;

    // Re-add any placed parts (frozen during build phase). Old bodies are gone
    // with the previous world, so the spec->bodies map is rebuilt from scratch.
    this._specBodies.clear();
    for (const spec of this.placed) {
      this._spawn(spec, !live);
    }

    // Install collision listener for bounce events
    this._installCollisionListener(m);

    this.state = "build";
    this.elapsed = 0;
    this.dwell = 0;
    this.stageDone = (this.level.stages || []).map(() => false);
    this._told = new Set();
    this._plugIn();
  }

  // Put every cord into its outlet. Machines and outlets stay where they are during a run.
  _plugIn() {
    for (const c of cordsOf(this.bodies, !this.strict)) { c.machine.plugin._powered = isLive(c.outlet); c.machine.plugin._outlet = c.outlet; }
  }

  _spawn(spec, staticDuringBuild) {
    const m = M();
    const { bodies, constraints } = makePart(spec.type, spec, this.level.rules || 1);

    // Mark these as player-placed
    bodies.forEach(b => {
      b.plugin.placed = true;
      if (spec.angle && !FLIPS.has(spec.type)) m.Body.setAngle(b, spec.angle);
      if (staticDuringBuild) m.Body.setStatic(b, true);
    });

    m.Composite.add(this.world, bodies);
    if (constraints && constraints.length) m.Composite.add(this.world, constraints);
    this.bodies.push(...bodies);
    this._specBodies.set(spec, bodies);  // rotate gesture needs to find these later

    return bodies;
  }

  // The ONLY way a player adds a part: type, grid position, angle. Every other
  // property comes from the part's defaults in parts.js — nothing else is settable
  // from the UI, so the solvability verifier (tools/solve-verify.mjs) must place its
  // solutions through this exact call.
  addPlayerPart(type, x, y, angle = 0) {
    const spec = { type, x, y, angle };
    this.placed.push(spec);
    const bodies = this._spawn(spec, true);
    this._plugIn();
    return bodies;
  }

  // Bodies currently spawned for a placed spec (selection highlight), or [].
  bodiesOf(spec) { return this._specBodies.get(spec) || []; }

  // What these bodies would be stuck in (a body), or null. Two parts may touch, and a plank may
  // sink into a plank or a wall; nothing may sit inside something else. `spec` is the placed
  // part they belong to, if any.
  blockedBy(bodies, spec = null) {
    const own = spec ? this.bodiesOf(spec) : [], col = M().Collision, convex = (b) => b.parts.length > 1 ? b.parts.slice(1) : [b];
    for (const a of bodies) for (const b of this.bodies) {
      const s = a.plugin?.partType, t = b.plugin?.partType;
      if (own.includes(b) || t === "boundary" || a.isSensor || b.isSensor || SEE_THROUGH.has(s) || SEE_THROUGH.has(t)) continue;
      if (a.bounds.max.x < b.bounds.min.x || b.bounds.max.x < a.bounds.min.x || a.bounds.max.y < b.bounds.min.y || b.bounds.max.y < a.bounds.min.y) continue;
      if ((INLAID.has(s) && PLANKS.has(t)) || (INLAID.has(t) && PLANKS.has(s))) continue;
      const most = PLANKS.has(s) && PLANKS.has(t) ? 18.5 : 10;
      for (const x of convex(a)) for (const y of convex(b)) { const c = col.collides(x, y); if (c?.collided && c.depth > most) return b; }
    }
    return null;
  }
  // Could a part go here, if it may still be turned?
  fits(type, x, y, angle = 0, spec = null) {
    const turns = FLIPS.has(type) ? [0, Math.PI] : isRotatable(type) ? [angle, ...Array.from({ length: 24 }, (_, i) => i * Math.PI / 12)] : [angle];
    return turns.some(a => !this.blockedBy(makePart(type, { x, y, angle: a }, this.level.rules || 1).bodies, spec));
  }

  // Index of the placed part at (wx,wy), or the nearest one within `slop` of its real
  // outline, or -1.
  placedAt(wx, wy, slop = 12) {
    return pickPart(wx, wy, this.placed.map(s => this.bodiesOf(s)), slop);
  }

  // Move a placed part. Rebuilds, so multi-body parts and their pins move as one.
  movePlacedAt(idx, x, y) {
    const spec = this.placed[idx];
    if (!spec) return false;
    spec.x = x; spec.y = y;
    this._build();
    return true;
  }

  // Live-rotates the placed part at `idx` to `angle` (radians). Mutates the
  // stored spec directly so the new angle survives _build()/reset() (both
  // already read spec.angle fresh), and sets the angle on its already-spawned
  // bodies for immediate visual feedback without a full world rebuild (which
  // would be wasteful mid-gesture, called every pointermove frame).
  rotatePlacedAt(idx, angle) {
    const spec = this.placed[idx];
    if (!spec) return false;
    spec.angle = angle;
    if (FLIPS.has(spec.type)) { this._build(); return true; }
    const bodies = this._specBodies.get(spec);
    if (bodies) { const m = M(); for (const b of bodies) m.Body.setAngle(b, angle); }
    return true;
  }

  // Remove the placed part at index `idx` (rebuilds the world without it).
  removePlacedAt(idx) {
    if (idx < 0 || idx >= this.placed.length) return false;
    this.placed.splice(idx, 1);
    this._build();
    return true;
  }

  run() {
    // Clean rebuild from level + placed snapshot
    this._build(true);

    this.state = "running";
    this.elapsed = 0;
    this.dwell = 0;
    this._acc = 0;
    this.lostReason = null;   // "fell" | "stuck" | "time" once state is "lost"
    this._still = null;
  }

  // Frame-rate independent driver: accumulate wall-clock dt and run whole fixed
  // STEP_MS steps (at most MAX_STEPS_PER_FRAME per call; any excess is dropped so a
  // tab stall can't fast-forward the world). Every caller with a variable dt (rAF
  // loops, the verifier's dt-variant pass) must go through here, never step().
  advance(dtMs) {
    if (this.state !== "running") return this.state;
    this._acc = (this._acc || 0) + Math.max(0, dtMs);
    let n = 0;
    while (this._acc >= STEP_MS && n < MAX_STEPS_PER_FRAME && this.state === "running") {
      this.step(STEP_MS); this._acc -= STEP_MS; n++;
    }
    if (this._acc >= STEP_MS) this._acc = 0;
    return this.state;
  }

  step(dtMs) {
    if (this.state !== "running") return this.state;

    const m = M();

    this._applyForces(dtMs);
    this._tickTNT(dtMs);
    this._tickSaw();
    this._tickCannon(dtMs);
    if (this.strict) { this._tickSnips(); this._tickCandles(dtMs); this._tickBoxes(dtMs); tickGadgets(this, dtMs); } else this._tickScissors();
    m.Engine.update(this.engine, Math.min(dtMs, 1000 / 30));
    this.elapsed += dtMs;
    this._tickStages();

    // Out-of-bounds: the world has no floor (a missed shot falls out and the level
    // is lost — matches the original design, not a safety net that catches every
    // miss). The tagged goal object falling past the bottom ends the run immediately;
    // any other dynamic body that wanders out is just culled (removed) so it can't
    // linger below the world and confuse later checks.
    const OOB_MARGIN = 200;
    for (let i = this.bodies.length - 1; i >= 0; i--) {
      const b = this.bodies[i];
      if (b.isStatic || (b.plugin && b.plugin.partType === "boundary")) continue;
      const p = b.position;
      const out = p.y > this.level.world.h + OOB_MARGIN || p.x < -OOB_MARGIN || p.x > this.level.world.w + OOB_MARGIN;
      if (!out) continue;
      if (b.plugin && b.plugin.tag === this.level.goal.object) { this.state = "lost"; this.lostReason = "fell"; break; }
      try { m.Composite.remove(this.world, b); } catch {}
      this.bodies.splice(i, 1);
    }
    if (this.state !== "running") return this.state;

    // Dwell win check
    const obj = this.bodies.find(b => b.plugin && b.plugin.tag === this.level.goal.object);
    if (obj) {
      const r = {
        x: obj.bounds.min.x,
        y: obj.bounds.min.y,
        w: obj.bounds.max.x - obj.bounds.min.x,
        h: obj.bounds.max.y - obj.bounds.min.y,
      };

      if (aabbOverlap(r, this.goalZone) && this.goalAwake()) {
        this.dwell += dtMs;
      } else {
        this.dwell = 0;
      }

      if (this.dwell >= (this.level.goal.ms || 500)) {
        this.state = "won";
      }
    }

    // 30s max-run timeout
    if (this.state === "running" && this.elapsed > (this.level.limit || MAX_RUN_MS)) {
      this.state = "lost"; this.lostReason = "time";
    }
    if (this.state === "running" && obj && this._isStuck(obj)) { this.state = "lost"; this.lostReason = "stuck"; }

    return this.state;
  }

  // A big machine is a list of stages (`level.stages`). Each is done for good once its
  // `when` has happened: { gate } opened, { event: "explode" | "cut" } near the stage, or
  // { tag, zone } — the body with that tag came through the zone (center x/y, w, h).
  _tickStages() {
    const stages = this.level.stages; if (!stages) return;
    stages.forEach((s, i) => {
      if (this.stageDone[i]) return;
      const w = s.when || {};
      let done = false;
      if (w.gate) done = this.bodies.some(b => b.plugin?.partType === "gate" && b.plugin.id === w.gate && b.plugin._retracted);
      else if (w.zone) done = this.bodies.some(b => b.plugin?.tag === w.tag && Math.abs(b.position.x - w.zone.x) < w.zone.w / 2 && Math.abs(b.position.y - w.zone.y) < w.zone.h / 2);
      if (done) { this.stageDone[i] = true; this._emit("stage", { index: i, x: s.x, y: s.y }); }
    });
  }
  // Stages wake up in order: a button or beam does nothing until the stage before it is
  // done, and the target only counts once the whole machine has run.
  // Branches that run side by side share the same `after`: how many stages come first.
  _awake(gateId) {
    const st = this.level.stages || [], i = st.findIndex(s => s.when?.gate === gateId);
    return i < 1 || this.stageDone.slice(0, st[i].after ?? i).every(Boolean);
  }
  // A fork: in a patient level one button can open several gates.
  _gatesOf(id) {
    const all = this.bodies.filter(o => o.plugin && o.plugin.partType === "gate" && o.plugin.id === id);
    return this.level.patient ? all : all.slice(0, 1);
  }
  goalAwake() { const st = this.level.stages || []; return st.every((s, i) => s.when?.goal || this.stageDone[i]); }
  // The stage the machine is at: the first one not done yet (or the last).
  stageIndex() { const i = this.stageDone.indexOf(false); return i < 0 ? this.stageDone.length - 1 : i; }

  // True once the ball has come to rest for good: it has not left a small circle for
  // STUCK_MS, and no fuse, zipline or other moving part could still change that.
  _isStuck(ball) {
    if (this.level.stages) return this._isStalled();
    const p = ball.position, st = this._still;
    const moved = !st || Math.hypot(p.x - st.x, p.y - st.y) > STUCK_R || this.dwell > 0;
    let mouse = false;
    const busy = moved || this.bodies.some(b => {
      const pl = b.plugin || {};
      if (b === ball || pl.partType === "gears" || pl.partType === "motor") return false; // turn in place for ever
      if (isAnimal(b)) { mouse = true; return false; }
      if (pl._moving) return true;
      if (pl.armed && pl.partType !== "scissors") return !this._waits(b) || !!pl._lit;
      if (pl.partType === "zipline") return pl.t < 1 && (!this._calm || !!pl._loaded);
      return !b.isStatic && Math.hypot(b.velocity.x, b.velocity.y) > 0.2;
    });
    if (busy) { this._still = { x: p.x, y: p.y, since: this.elapsed }; return false; }
    return this.elapsed - st.since > (mouse ? STUCK_MS_MOUSE : STUCK_MS);
  }

  // The stages the chain is at: the first one not done, and those that run beside it.
  activeStages() {
    const st = this.level.stages || []; if (!st.length) return [];
    const i = this.stageIndex();
    return st.map((_, k) => k).filter(k => k === i || (!this.stageDone[k] && st[k].after === st[i].after));
  }
  // A machine of stages has stalled when nothing in the stages it is at has got anywhere for
  // STUCK_MS: no body has left a small circle (trembling in place does not count) and no fuse
  // burns. What still wobbles in a finished stage, or paces in a later one, is no reason to
  // wait. A mouse walking up and down alone gets a little longer to reach something.
  _isStalled() {
    const n = this.stageDone.filter(Boolean).length, st = this._still, seen = st && st.n === n ? st : { n, since: this.elapsed, mouse: this.elapsed, at: new Map() };
    const here = this.activeStages().map(i => this.level.stages[i]);
    for (const b of this.bodies) {
      if (!here.some(s => Math.abs(b.position.x - s.x) < s.w / 2 + 40 && Math.abs(b.position.y - s.y) < s.h / 2 + 40)) continue;
      const pl = b.plugin || {}, p = b.position, q = seen.at.get(b.id);
      const moves = pl.partType === "zipline" ? pl.t < 1 && pl._loaded : !b.isStatic;
      if (pl._moving || pl._lit && pl.fuseMs > 0) seen.since = this.elapsed;
      if (!moves || (q && Math.hypot(p.x - q.x, p.y - q.y) <= STUCK_R)) continue;
      seen.at.set(b.id, { x: p.x, y: p.y });
      if (isAnimal(b)) seen.mouse = this.elapsed; else seen.since = this.elapsed;
    }
    if (this.dwell > 0) seen.since = this.elapsed;
    this._still = seen;
    const quiet = this.elapsed - seen.since;
    return quiet > STUCK_MS && (this.elapsed - seen.mouse > STUCK_MS || quiet > 6000);
  }

  // With rules 2, and in a `patient` level, nothing burns down on its own: a cannon fires a moment after
  // something lies in its barrel, TNT is lit by the first thing that hits it, and a zipline
  // basket leaves when it is loaded. Elsewhere every fuse starts with the run.
  get _calm() { return this.strict || !!this.level.patient; }
  _waits(b) { return this._calm && (b.plugin.partType === "cannon" || b.plugin.partType === "tnt"); }

  _emit(name, data) { try { if (this.onEvent) this.onEvent(name, data); } catch { /* sound/fx must not break physics */ } }

  // Part `b` did something for the first time in this run: one link in the chain of causes
  // that is shown after a win (main.js).
  _tell(b, what = "") {
    const key = b.id + what; if (this._told.has(key)) return;
    this._told.add(key);
    if (b.plugin._outlet && b.plugin._outlet.plugin.placed) this._tell(b.plugin._outlet);
    this._emit("cause", { type: b.plugin.partType, what, x: b.position.x, y: b.position.y, placed: !!b.plugin.placed });
  }
  // Nothing solid between two bodies?
  _sees(a, b) { return !M().Query.ray(this.bodies.filter(o => o.isStatic && !o.isSensor && !o.plugin?.glass), a.position, b.position).length; }
  _grounded(f, w) {
    const probe = { x: f.position.x - w / 2, y: f.bounds.max.y - 1, w, h: 6 };
    return this.bodies.some(b => b !== f && b.isStatic && !(this.strict && b.isSensor) && aabbOverlap(probe, rectOf(b)));
  }

  _applyForces(dtMs) {
    const m = M();

    for (const f of this.bodies) {
      const pl = f.plugin || {};
      // Track-C per-tick effects must NEVER throw inside the rAF loop.
      try {

      if (pl.partType === "gears") {
        // Re-assert the driver/follower spin each tick (a pivot constraint holds the
        // center; this keeps it turning), then drag contacting dynamic bodies along
        // the disc's tangential surface direction — same idea as the conveyor.
        if (typeof pl.driven === "number") m.Body.setAngularVelocity(f, pl.driven);
        tangentialDrag(m, f, this.bodies, pl.radius || 34, pl.surface || 0, pl.driven >= 0 ? 1 : -1);
      }
      else if (pl.partType === "zipline") {
        // No slider constraint exists in this Matter.js build, so the basket's
        // position is set directly each tick from a stored 0..1 progress value —
        // the same "engine sets position" trick portal teleport already uses.
        // Progress advances faster on a steeper line (gravity's component along
        // the line's own slope), so a flatter zipline crawls and a steep one runs,
        // matching the "steepness should matter" fix applied to plain rolling.
        const x1 = pl.x1, y1 = pl.y1, x2 = pl.x2, y2 = pl.y2;
        const lineAngle = Math.atan2(y2 - y1, x2 - x1);
        const prevT = pl.t || 0;
        if (this._calm && !pl._loaded) {
          pl._loaded = this.bodies.some(b => !b.isStatic && Math.abs(b.position.x - f.position.x) < 30 && Math.abs(b.position.y - y1) < 17);
          if (!pl._loaded) continue;
          this._tell(f);
        }
        const advance = (dtMs / 1000) * (pl.speed || 0.15) * (0.3 + Math.abs(Math.sin(lineAngle)));
        pl.t = Math.min(1, prevT + advance);
        const prevPos = { x: x1 + (x2 - x1) * prevT, y: y1 + (y2 - y1) * prevT };
        const newPos = { x: x1 + (x2 - x1) * pl.t, y: y1 + (y2 - y1) * pl.t };
        const dx = newPos.x - prevPos.x, dy = newPos.y - prevPos.y;
        m.Body.setPosition(f, newPos);
        if (pl.dump && pl.t >= 1 && !pl._open) { pl._open = true; for (const part of f.parts) part.collisionFilter = { ...part.collisionFilter, mask: 0 }; } // the floor drops out at the end
        if (dx || dy) {
          const halfW = 35, halfH = 17; // half-extents of the basket footprint (parts.js zipline w/h)
          for (const b of this.bodies) {
            if (b.isStatic || b === f) continue;
            if (Math.abs(b.position.x - prevPos.x) < halfW && Math.abs(b.position.y - prevPos.y) < halfH) {
              m.Body.translate(b, { x: dx, y: dy });
            }
          }
        }
      }
      else if (pl.partType === "magnet" || pl.partType === "vortex") {
        const range = pl.range || 200, strength = pl.strength || 0.02, pol = pl.polarity || 1;
        for (const b of this.bodies) {
          if (b.isStatic || b === f) continue;
          if (this.strict && pl.partType === "magnet" && !isMetal(b)) continue;
          const dx = f.position.x - b.position.x, dy = f.position.y - b.position.y;
          const dist = Math.hypot(dx, dy);
          if (dist < range && dist > 1) {
            if (b.plugin?.tag && !pl._caught) { pl._caught = true; this._emit("pull", { x: f.position.x, y: f.position.y }); this._tell(f); }
            const falloff = 1 - dist / range;
            const mag = strength * falloff * pol;
            let fx = (dx / dist) * mag, fy = (dy / dist) * mag;
            if (pl.partType === "vortex") { fx += (-dy / dist) * mag * 0.4; fy += (dx / dist) * mag * 0.4; } // swirl
            m.Body.applyForce(b, b.position, { x: fx, y: fy });
          }
        }
      }
      else if (pl.partType === "accelerator") {
        // Capture any dynamic body near the pad (project into pad-local coords so it works
        // at an angle), then kick it along the pad's facing direction. Generous capture band
        // so a slow/resting ball still fires reliably.
        const ca = Math.cos(f.angle), sa = Math.sin(f.angle);
        const halfLen = (pl.w || 90) / 2 + 22;
        for (const b of this.bodies) {
          if (b.isStatic || b === f) continue;
          if (inCaptureBand(f, ca, sa, b, halfLen, this.level.patient)) {
            const boost = pl.boost || 9;
            // kick along the pad facing + a small lift, replacing current velocity
            m.Body.setVelocity(b, { x: ca * boost, y: sa * boost - 2 });
            if (!(this.elapsed - pl._boostAt < 400)) this._emit("boost", { x: b.position.x, y: b.position.y });
            pl._boostAt = this.elapsed; this._tell(f);
          }
        }
      }
      else if (pl.partType === "bumper" && this.level.patient) {
        // Same for a bumper: always a proper kick, straight away from its middle.
        for (const b of this.bodies) {
          if (b.isStatic) continue;
          const dx = b.position.x - f.position.x, dy = b.position.y - f.position.y, dist = Math.hypot(dx, dy) || 1;
          const into = -(b.velocity.x * dx + b.velocity.y * dy) / dist;
          if (into < 0.5 || dist > f.circleRadius + (b.circleRadius || 20) + 3 + into) continue;
          const up = into + Math.max(10, Math.min(14, into * 1.2));
          m.Body.setVelocity(b, { x: b.velocity.x + dx / dist * up, y: b.velocity.y + dy / dist * up });
          this._emit("bounce", { speed: into + 6, x: b.position.x, y: b.position.y, idA: f.id, idB: b.id }); this._tell(f);
        }
      }
      else if (pl.partType === "trampoline" && this.level.patient) {
        // The solver loses more than half of a bounce; in the big machines a trampoline
        // gives it all back, and always enough to be worth it.
        const nx = Math.sin(f.angle), ny = -Math.cos(f.angle); // out of the mat
        for (const b of this.bodies) {
          if (b.isStatic || b === f) continue;
          const dx = b.position.x - f.position.x, dy = b.position.y - f.position.y;
          const along = dx * -ny + dy * nx, off = dx * nx + dy * ny, into = -(b.velocity.x * nx + b.velocity.y * ny);
          const reach = 9 + (b.circleRadius || (b.bounds.max.y - b.bounds.min.y) / 2) + 3 + Math.max(0, into);
          if (Math.abs(along) > 62 || off < 0 || off > reach || into < 2) continue;
          const up = Math.max(8, Math.min(16, into)) + into;
          m.Body.setVelocity(b, { x: b.velocity.x + nx * up, y: b.velocity.y + ny * up });
          this._emit("bounce", { speed: into + 3, x: b.position.x, y: b.position.y, idA: f.id, idB: b.id }); this._tell(f);
        }
      }
      else if (pl.partType === "portal") {
        pl._cool = Math.max(0, (pl._cool || 0) - dtMs);
        if (pl._cool > 0) continue;
        const partner = this.bodies.find(o => o !== f && o.plugin && o.plugin.partType === "portal" && o.plugin.link === pl.link);
        if (!partner) continue;
        for (const b of this.bodies) {
          if (b.isStatic || b === f) continue;
          const dx = b.position.x - f.position.x, dy = b.position.y - f.position.y;
          if (Math.hypot(dx, dy) < (pl.r || 28)) {
            const exit = portalExit(partner);
            this._emit("portal", { x: f.position.x, y: f.position.y, x2: exit.x, y2: exit.y });
            m.Body.setPosition(b, exit); this._tell(f);
            partner.plugin._cool = PORTAL_COOL_MS;  // stop immediate re-entry on the other side
            pl._cool = PORTAL_COOL_MS;
            break;
          }
        }
      }
      else if (pl.partType === "button") {
        const open = this._awake(pl.gate) && gateOpen(f, this.bodies);
        if (open && !pl._pressed) { this._emit("button", { x: f.position.x, y: f.position.y }); const r = this.bodies.find(b => !b.isStatic && b.plugin?.partType === "rope" && nearBox(b, f, 30)); if (r) this._told.has("rope") || (this._told.add("rope"), this._tell(r)); this._tell(f); }
        pl._pressed = open;
        for (const gate of this._gatesOf(pl.gate)) {
          const gp = gate.plugin;
          // Toggle on an explicit flag (not on position thresholds) so a body nudging
          // the retracted gate near the threshold can't cause repeated setPosition/drift.
          if (open && !gp._retracted) { m.Body.setPosition(gate, { x: gp._solidX, y: gp._solidY - 10000 }); gp._retracted = true; }
          else if (!open && gp._retracted && !this.level.patient) { m.Body.setPosition(gate, { x: gp._solidX, y: gp._solidY }); gp._retracted = false; }
        }
      }
      else if (pl.partType === "fan") {
        // Push bodies in fan's facing direction
        if (pl.cord && !pl._powered) continue;
        const dir = {
          x: Math.cos(f.angle - Math.PI / 2),
          y: Math.sin(f.angle - Math.PI / 2),
        };

        for (const b of this.bodies) {
          if (b.isStatic) continue;
          const dx = b.position.x - f.position.x;
          const dy = b.position.y - f.position.y;
          const distSq = dx * dx + dy * dy;

          // The wind leaves the front and spreads a little; beside and behind it is still.
          const ahead = dx * dir.x + dy * dir.y, beside = Math.abs(dx * -dir.y + dy * dir.x);
          if (this.strict && (ahead < 0 || beside > 45 + ahead * 0.35)) continue;
          if (distSq < (pl.range || 220) ** 2) {
            if (b.plugin?.partType !== "rope") this._tell(f);
            m.Body.applyForce(b, b.position, {
              x: dir.x * pl.force,
              y: dir.y * pl.force,
            });
          }
        }
      } else if (pl.partType === "balloon" && !f.isStatic) {
        // Apply upward lift
        m.Body.applyForce(f, f.position, {
          x: 0,
          y: -(pl.lift || 0.0009),
        });
      } else if (pl.partType === "conveyor") {
        // Set surface velocity for bodies near the conveyor
        for (const b of this.bodies) {
          if (b.isStatic) continue;

          const nearY = Math.abs(b.position.y - f.position.y) < 40;
          const nearX = Math.abs(b.position.x - f.position.x) <
            (f.bounds.max.x - f.bounds.min.x) / 2 + 20;
          const above = b.position.y < f.position.y;

          if (nearY && nearX && above) {
            this._tell(f);
            m.Body.setVelocity(b, {
              x: conveyorDir(f) * Math.abs(pl.surfaceSpeed || 3),
              y: b.velocity.y,
            });
          }
        }
      }
      else if (pl.partType === "oneway") {
        // Pad-local frame (same trick as accelerator): `along` is the plate's own
        // length axis, `normal` is perpendicular — the axis bodies pass THROUGH.
        // Moving with +normal is the allowed direction (free pass, sensor never
        // blocks); moving with -normal gets that velocity component zeroed each
        // tick it's inside the band, a soft stop rather than a teleport-back.
        const angle = pl.angle || 0;
        const ca = Math.cos(angle), sa = Math.sin(angle);
        const halfLen = (pl.w || 110) / 2;
        const band = 28; // generous enough to catch a rolling ball's radius
        for (const b of this.bodies) {
          if (b.isStatic || b === f) continue;
          const dx = b.position.x - f.position.x, dy = b.position.y - f.position.y;
          const along = dx * ca + dy * sa;
          const perp = dx * -sa + dy * ca;
          if (Math.abs(along) > halfLen || Math.abs(perp) > band) continue;
          const velNormal = b.velocity.x * -sa + b.velocity.y * ca;
          if (velNormal < 0) {
            m.Body.setVelocity(b, {
              x: b.velocity.x - velNormal * -sa,
              y: b.velocity.y - velNormal * ca,
            });
          }
          // and hold it there: its weight must not push it through bit by bit
          const pull = this.engine.gravity.y * this.engine.gravity.scale * ca;
          if (this.strict && velNormal <= 0.01 && pull < 0) {
            m.Body.applyForce(b, b.position, { x: sa * pull * b.mass, y: -ca * pull * b.mass });
          }
        }
      }
      else if (pl.partType === "sticky" && this.strict) {
        // Honey holds on to whatever rolls over it.
        for (const b of this.bodies) {
          if (b.isStatic || !nearBox(b, f, 2) || !m.Query.collides(f, [b]).length) continue;
          m.Body.setVelocity(b, { x: b.velocity.x * 0.9, y: b.velocity.y });
          m.Body.setAngularVelocity(b, b.angularVelocity * 0.9); this._tell(f);
        }
      }
      else if (pl.partType === "laser") {
        const blocked = this._castLaser(f) && this._awake(pl.gate);
        for (const gate of this._gatesOf(pl.gate)) {
          const gp = gate.plugin;
          if (blocked && !gp._retracted) { this._emit("button", { x: f.position.x, y: f.position.y }); this._tell(f); m.Body.setPosition(gate, { x: gp._solidX, y: gp._solidY - 10000 }); gp._retracted = true; }
          else if (!blocked && gp._retracted && !this.level.patient) { m.Body.setPosition(gate, { x: gp._solidX, y: gp._solidY }); gp._retracted = false; }
        }
      }
      else if (pl.partType === "solar") {
        pl._lit = this.elapsed - (pl._litAt ?? -1e9) < 50; pl._seen = pl._lit ? pl._seen + dtMs : 0;
        const open = pl._seen >= SOLAR_MS && this._awake(pl.gate);
        for (const gate of this._gatesOf(pl.gate)) {
          const gp = gate.plugin;
          if (open && !gp._retracted) { this._emit("button", { x: f.position.x, y: f.position.y }); this._tell(f); m.Body.setPosition(gate, { x: gp._solidX, y: gp._solidY - 10000 }); gp._retracted = true; }
          else if (!open && gp._retracted && !this.level.patient) { m.Body.setPosition(gate, { x: gp._solidX, y: gp._solidY }); gp._retracted = false; }
        }
      }
      else if (pl.partType === "mouse" && this.strict) this._walkMouse(f, pl, dtMs);
      else if (pl.partType === "cat") this._walkCat(f, pl, dtMs);
      else if (pl.partType === "dog") this._walkDog(f, pl, dtMs);
      else if (pl.partType === "pulley") { if (pl.role === "wheel") this._tickPulley(f, pl); }
      else if (pl.partType === "lamp") { if (pl._powered) this._shine(f, pl); }
      else if (pl.partType === "mouse") {
        // Kinematic-feeling walker: grounded check via a probe rect just below its
        // feet (against STATIC bodies only — resting on a dynamic crate isn't
        // "ground" for pacing purposes), then either homes toward the nearest
        // cheese in range or paces, reversing off a probe box one step ahead.
        // Velocity (not position) is set each tick so Matter's own collision still
        // stops it at a wall — no tunneling risk from a teleport-style position set.
        const w = pl.w || 34, h = pl.h || 20;
        const groundProbe = { x: f.position.x - w / 2, y: f.bounds.max.y - 1, w, h: 6 };
        let grounded = false;
        for (const b of this.bodies) {
          if (b === f || !b.isStatic) continue;
          if (aabbOverlap(groundProbe, rectOf(b))) { grounded = true; break; }
        }
        if (grounded) {
          let dir = pl.dir || 1;
          let cheese = null, bestD = pl.attractRange || 260;
          for (const b of this.bodies) {
            if (!b.plugin || b.plugin.partType !== "cheese") continue;
            const d = Math.abs(b.position.x - f.position.x);
            if (d < bestD) { bestD = d; cheese = b; }
          }
          if (cheese) {
            dir = cheese.position.x >= f.position.x ? 1 : -1;
          } else {
            const probeDist = w / 2 + 8;
            const ahead = { x: f.position.x + dir * probeDist - w / 2, y: f.position.y - h / 2, w, h };
            for (const b of this.bodies) {
              if (b === f) continue;
              if (b.plugin && (b.plugin.partType === "cheese" || b.plugin.partType === "mouse")) continue;
              if (aabbOverlap(ahead, rectOf(b))) { dir = -dir; break; }
            }
          }
          pl.dir = dir;
          m.Body.setVelocity(f, { x: dir * (pl.speed || 2), y: f.velocity.y });
        }
      }
      else if (pl.partType === "motor") {
        // Dead until it is plugged in (_plugIn); once powered, reuses gears' exact
        // tangential-drag-on-contact math (shared tangentialDrag helper).
        if (pl._powered) {
          if (this.bodies.some(b => !b.isStatic && b !== f && nearBox(b, f, 4))) this._tell(f);
          if (typeof pl.spin === "number") m.Body.setAngularVelocity(f, pl.spin);
          tangentialDrag(m, f, this.bodies, pl.radius || 30, pl.surface || 0, pl.spin >= 0 ? 1 : -1);
        }
      }
      else if (pl.partType === "vacuum") {
        // Fan's inverse: same facing-direction convention (f.angle - PI/2) as fan,
        // but pulls bodies within a directional cone toward it instead of a plain
        // omnidirectional push-away.
        if (pl.cord && !pl._powered) continue;
        const faceAngle = f.angle - Math.PI / 2;
        const coneHalf = pl.coneAngle || Math.PI / 3;
        const range = pl.range || 220, mag = pl.force || 0.02;
        for (const b of this.bodies) {
          if (b.isStatic || b === f) continue;
          const dx = b.position.x - f.position.x, dy = b.position.y - f.position.y;
          const dist = Math.hypot(dx, dy);
          if (dist < range && dist > 1 && pointInCone(b.position.x, b.position.y, f.position.x, f.position.y, faceAngle, coneHalf)) {
            m.Body.applyForce(b, b.position, { x: -(dx / dist) * mag, y: -(dy / dist) * mag }); this._tell(f);
          }
        }
      }

      // Clamp any dynamic body to a sane max speed so a misconfigured magnet/vortex/
      // accelerator can't explode/NaN. 25 caught plain gravity roll on ordinary
      // slopes too (freefall alone reaches it in <2s), silently capping the ball
      // to a crawl before steepness could ever matter — 60 clears every real
      // accelerator boost (<=16) and TNT blast with headroom while still catching
      // runaway effects.
      if (!f.isStatic) {
        const sp = Math.hypot(f.velocity.x, f.velocity.y);
        if (sp > 60) m.Body.setVelocity(f, { x: f.velocity.x / sp * 60, y: f.velocity.y / sp * 60 });
      }

      } catch (_e) { /* a misfiring per-tick effect must not break the sim */ }
    }
  }

  // Refresh every laser's beam without running (the build view shows where it points).
  // While building: where the light goes, and (`_beamDim`) where it will go once the gates in its
  // way are open, so a mirror can be aimed. A solar panel on that line lights up to show it is hit.
  aimLasers() {
    const panels = this.bodies.filter(b => b.plugin?.partType === "solar"); for (const e of panels) e.plugin._litAt = null;
    for (const b of this.bodies) if (b.plugin?.partType === "laser") { b.plugin._beamDim = null; if (panels.length) { this._castLaser(b, true); b.plugin._beamDim = b.plugin._beamPoints; } }
    for (const e of panels) { e.plugin._lit = e.plugin._litAt != null; e.plugin._litAt = null; }
    for (const b of this.bodies) if (b.plugin?.partType === "laser") this._castLaser(b);
    for (const e of panels) e.plugin._litAt = null;
  }

  _castLaser(f, throughGates = false) {
    const pl = f.plugin;
    // Cast a beam from the emitter, reflecting off mirror-part edges, until it
    // either hits a non-mirror DYNAMIC body (a trip — the beam is "blocked" and
    // the linked gate opens) or exits the level bounds untouched. Static level
    // geometry (walls, ramps, platforms) is intentionally transparent to the
    // beam — only things the player can place/move can trip it. With rules 2 light
    // behaves like light: anything solid stops it, except glass.
    const angle = f.angle || pl.angle || 0;
    let origin = { x: f.position.x, y: f.position.y };
    let dir = { x: Math.cos(angle), y: Math.sin(angle) };
    const points = [origin];
    let blocked = false, panel = null;
    const maxBounces = pl.maxBounces || 6;
    const W = this.level.world.w, H = this.level.world.h;
    const boundsEdges = [
      [{ x: 0, y: 0 }, { x: W, y: 0 }], [{ x: W, y: 0 }, { x: W, y: H }],
      [{ x: W, y: H }, { x: 0, y: H }], [{ x: 0, y: H }, { x: 0, y: 0 }],
    ];
    for (let bounce = 0; bounce < maxBounces; bounce++) {
      let best = null, bestKind = null, bestBody = null;
      for (const b of this.bodies) {
        if (b === f || (throughGates && b.plugin?.partType === "gate")) continue;
        const isMirror = b.plugin && b.plugin.partType === "mirror";
        const solid = this.strict && b.isStatic && !b.isSensor && !b.plugin?.glass && b.plugin?.partType !== "boundary" && b.plugin?.partType !== "zipline";
        if (!isMirror && b.isStatic && !solid) continue;
        const kind = isMirror ? "mirror" : b.isStatic ? "wall" : "body";
        if (b.circleRadius) {
          const hit = rayCircleIntersect(origin, dir, b.position, b.circleRadius);
          if (hit && (!best || hit.t < best.t)) { best = hit; bestKind = kind; bestBody = b; }
        } else if (b.vertices) {
          const vs = b.vertices;
          for (let i = 0; i < vs.length; i++) {
            const hit = raySegmentIntersect(origin, dir, vs[i], vs[(i + 1) % vs.length]);
            if (hit && (!best || hit.t < best.t)) { best = hit; bestKind = kind; bestBody = b; }
          }
        }
      }
      for (const [a, c] of boundsEdges) {
        const hit = raySegmentIntersect(origin, dir, a, c);
        if (hit && (!best || hit.t < best.t)) { best = hit; bestKind = "bounds"; bestBody = null; }
      }
      if (!best) break; // shouldn't happen (bounds always eventually hit), but never hang
      points.push(best.point);
      if (bestKind === "mirror") { origin = best.point; dir = reflect(dir, best.normal); continue; }
      if (bestBody?.plugin?.partType === "solar") { panel = bestBody; panel.plugin._litAt = this.elapsed; }
      if (bestKind === "body") blocked = true;
      break; // body hit or bounds hit both terminate the beam
    }
    pl._blocked = blocked || !!panel;
    pl._beamPoints = points;
    return blocked;
  }

  // One-shot TNT: decrement fuses, detonate at <=0 with a bounded radial impulse,
  // then remove the spent charge from the world. Fully wrapped so a misfire can
  // never throw inside step()/the rAF loop.
  _tickTNT(dtMs) {
    const m = M();
    try {
      const armed = this.bodies.filter(b => b.plugin && b.plugin.partType === "tnt" && b.plugin.armed);
      for (const t of armed) {
        try {
          if (this._waits(t) && !t.plugin._lit) {
            if (!this.bodies.some(b => b !== t && !b.isStatic && Math.hypot(b.velocity.x, b.velocity.y) > 0.15 && nearBox(b, t, 4))) continue;
            t.plugin._lit = true; t.plugin.fuseMs = Math.min(t.plugin.fuseMs, 700);
            this._emit("fuse", { x: t.position.x, y: t.position.y });
          }
          t.plugin.fuseMs -= dtMs;
          if (t.plugin.fuseMs > 0) continue;
          const radius = t.plugin.radius || 160;
          const blast = t.plugin.blast || 0.12;
          for (const b of this.bodies) {
            if (b.isStatic || b === t) continue;
            const dx = b.position.x - t.position.x;
            const dy = b.position.y - t.position.y;
            const dist = Math.hypot(dx, dy);
            if (dist < radius && dist > 0.001) {
              const falloff = 1 - dist / radius;       // strongest at the core
              const mag = blast * falloff;
              m.Body.applyForce(b, b.position, { x: (dx / dist) * mag, y: (dy / dist) * mag });
            }
          }
          for (let i = this.bodies.length - 1; i >= 0; i--) {     // cracked walls give way
            const b = this.bodies[i];
            if (!b.plugin?.brittle || !nearBox(b, t, 70)) continue;
            m.Composite.remove(this.world, b); this.bodies.splice(i, 1);
            this._emit("crumble", { x: b.position.x, y: b.position.y });
          }
          // Fire explode event (position+radius are render-only; physics ignores them)
          this._emit("explode", { x: t.position.x, y: t.position.y, radius }); this._tell(t);
          this._noise(t, 320, ["cat"]); this._noise(t, 500, ["dog"]);
          t.plugin.armed = false;
          t.plugin._spent = true;
          m.Composite.remove(this.world, t);
          // also drop it from the render/sim body list so the spent charge doesn't linger on screen
          const bi = this.bodies.indexOf(t);
          if (bi >= 0) this.bodies.splice(bi, 1);
        } catch (_inner) { /* one bad charge must not stop the others */ }
      }
    } catch (_e) { /* never throw into the loop */ }
  }

  // Saw blades cut anything on SAW_CUTTABLE's allow-list within range. Removing a
  // body via Composite.remove does NOT auto-clean constraints referencing it (a
  // severed rope's neighboring links would otherwise be pinned to a body that's no
  // longer meaningfully simulated and freeze in place instead of falling) — so any
  // constraint touching the cut body is found and removed first.
  _tickSaw() {
    const m = M();
    try {
      const saws = this.bodies.filter(b => b.plugin && b.plugin.partType === "saw");
      for (const s of saws) {
        try {
          if (s.plugin.cord && !s.plugin._powered) continue;
          const r = s.plugin.r || 24;
          for (let i = this.bodies.length - 1; i >= 0; i--) {
            const b = this.bodies[i];
            if (b === s || b.isStatic) continue;
            const pops = this.strict && b.plugin?.partType === "balloon";
            if (!pops && (!b.plugin || !SAW_CUTTABLE.has(b.plugin.partType))) continue;
            const dx = b.position.x - s.position.x, dy = b.position.y - s.position.y;
            const reach = r + (b.circleRadius || Math.max(b.bounds.max.x - b.bounds.min.x, b.bounds.max.y - b.bounds.min.y) / 2);
            const touches = this.strict && !pops && m.Collision.collides(b, s)?.collided; // a corner of a crate counts too
            if (!touches && Math.hypot(dx, dy) > reach + (pops ? 3 : 0)) continue; // a balloon only ever touches the rim
            this._cut(b, pops ? "pop" : "cut"); this._tell(s);
          }
        } catch (_inner) { /* one bad blade must not stop the others */ }
      }
    } catch (_e) { /* never throw into the loop */ }
  }

  // One-shot cannon: decrement fuses, and at <=0 kick the first dynamic body
  // resting in the barrel's capture band (shared inCaptureBand helper, same as
  // the accelerator) along the barrel's facing direction, then
  // spend the charge. If nothing sits in the band when the fuse expires, it
  // still spends itself with no shot — matches TNT's "always detonates on
  // schedule" behavior.
  _tickCannon(dtMs) {
    const m = M();
    try {
      const armed = this.bodies.filter(b => b.plugin && b.plugin.partType === "cannon" && b.plugin.armed);
      for (const c of armed) {
        try {
          const angle = c.angle || c.plugin.angle || 0;
          const ca = Math.cos(angle), sa = Math.sin(angle);
          const halfLen = 32 + 22;
          if (this.strict && this._loadCannon(c, ca, sa, dtMs)) continue;
          if (this._waits(c)) {
            if (!this.bodies.some(b => !b.isStatic && b !== c && !(this.strict && b.plugin?.partType === "ball") && inCaptureBand(c, ca, sa, b, halfLen, this.level.patient))) { c.plugin._lit = false; c.plugin.fuseMs = 500; continue; }
            c.plugin._lit = true;
          }
          c.plugin.fuseMs -= dtMs;
          if (c.plugin.fuseMs > 0) continue;
          for (const b of this.bodies) {
            if (b.isStatic || b === c || (this.strict && b.plugin?.partType === "ball")) continue;
            if (inCaptureBand(c, ca, sa, b, halfLen, this.level.patient)) {
              const boost = c.plugin.boost || 18;
              m.Body.setVelocity(b, { x: ca * boost, y: sa * boost - 2 }); this._tell(c);
              break; // one shot, one target
            }
          }
          this._emit("cannon-fire", { x: c.position.x, y: c.position.y, angle }); this._noise(c, 500, ["dog"]);
          c.plugin.armed = false;
          c.plugin._spent = true;
        } catch (_inner) { /* one bad cannon must not stop the others */ }
      }
    } catch (_e) { /* never throw into the loop */ }
  }

  // Rules 2: a ball that falls into a cannon or rolls against it goes down the barrel, and is
  // shot out of the muzzle a moment later. True while this cannon has (or has just had) a ball.
  _loadCannon(c, ca, sa, dtMs) {
    const m = M(), pl = c.plugin, at = (d) => ({ x: c.position.x + ca * d, y: c.position.y + sa * d });
    let b = pl._ball;
    if (!b) {
      b = this.bodies.find(b => {
        if (b.isStatic || b.plugin?.partType !== "ball" || b.plugin._held) return false;
        const dx = b.position.x - c.position.x, dy = b.position.y - c.position.y, x = dx * ca + dy * sa, y = -dx * sa + dy * ca;
        return Math.hypot(x - Math.max(-32, Math.min(32, x)), y - Math.max(-15, Math.min(15, y))) < b.circleRadius + 3;
      });
      if (!b) return false;
      pl._ball = b; pl._lit = true; pl.fuseMs = 700; pl._from = { ...b.position };
      b.plugin._held = true; pl._mask = b.collisionFilter.mask; b.collisionFilter.mask = 0;
      this._emit("load", { x: b.position.x, y: b.position.y });
    }
    pl.fuseMs -= dtMs;
    const t = 700 - pl.fuseMs, lip = at(40), deep = at(4), mix = (p, q, k) => ({ x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k });
    m.Body.setVelocity(b, { x: 0, y: 0 });
    m.Body.setPosition(b, t < 140 ? mix(pl._from, lip, t / 140) : mix(lip, deep, Math.min(1, (t - 140) / 120)));
    b.plugin._inside = t > 220;
    if (pl.fuseMs > 0) return true;
    b.collisionFilter.mask = pl._mask; b.plugin._held = b.plugin._inside = false; pl._ball = null;
    const v = pl.boost || 18;
    m.Body.setPosition(b, at(34 + b.circleRadius)); m.Body.setVelocity(b, { x: ca * v, y: sa * v - 2 }); this._tell(c);
    this._emit("cannon-fire", { x: c.position.x, y: c.position.y, angle: c.angle }); this._noise(c, 500, ["dog"]);
    pl.armed = false; pl._spent = true; pl._lit = false;
    return true;
  }

  // Take a body out of the world, with every joint that held it.
  _cut(b, how = "cut") {
    const m = M();
    for (const c of m.Composite.allConstraints(this.world).filter(c => c.bodyA === b || c.bodyB === b)) m.Composite.remove(this.world, c);
    m.Composite.remove(this.world, b);
    const i = this.bodies.indexOf(b); if (i >= 0) this.bodies.splice(i, 1);
    this._emit(how, { x: b.position.x, y: b.position.y });
  }

  // Scissors on the wall: whatever presses the handle snaps them shut, once per press, and
  // that cuts the rope between the blades. A balloon pops as soon as it touches the blades.
  _tickSnips() {
    const m = M();
    for (const s of this.bodies.filter(b => b.plugin?.partType === "scissors" && b.plugin.wall)) {
      const [, handle, blades] = s.parts, pl = s.plugin, loose = this.bodies.filter(b => !b.isStatic);
      const between = (type) => loose.filter(b => b.plugin?.partType === type && m.Query.collides(blades, [b]).length);
      for (const b of between("balloon")) { this._cut(b, "pop"); this._tell(s, "pop"); }
      const hand = loose.find(b => b.plugin?.partType !== "rope" && m.Query.collides(handle, [b]).length), pressed = !!hand;
      if (pressed && !pl._shut) {
        const ropes = between("rope").sort((a, b) => Math.hypot(a.position.x - blades.position.x, a.position.y - blades.position.y) - Math.hypot(b.position.x - blades.position.x, b.position.y - blades.position.y));
        this._emit("snip", { x: blades.position.x, y: blades.position.y });
        if (ropes.length) { this._cut(ropes[0]); this._tell(hand); this._tell(s); }
      }
      pl._shut = pressed;
    }
  }

  // ---- cat and mouse (rules 2) ----
  // The mouse runs from a cat that is awake, else to cheese it smells (after a sniff), and
  // eats it when it gets there; otherwise it walks up and down.
  _walkMouse(f, pl, dtMs) {
    const m = M(), w = pl.w || 34, h = pl.h || 20;
    if (pl._wheel || !this._grounded(f, w)) return;
    const go = (dir, speed) => { pl.dir = dir; this._run(f, dir * speed); };
    const level = (b, dx, dy) => Math.abs(b.position.x - f.position.x) < dx && Math.abs(b.position.y - f.position.y) < dy;
    const cat = this.bodies.find(b => b.plugin?.partType === "cat" && b.plugin._up > 0 && level(b, 320, 60) && this._sees(f, b));
    pl._scared = !!cat; pl._eating = false;
    if (cat) { this._tell(f, "flee"); go(f.position.x >= cat.position.x ? 1 : -1, (pl.speed || 2) * 1.7); return; }
    let cheese = null, best = pl.attractRange || 260;
    for (const b of this.bodies) {
      const d = Math.abs(b.position.x - f.position.x);
      if (b.plugin?.partType === "cheese" && d < best && Math.abs(b.position.y - f.position.y) < 160) { best = d; cheese = b; }
    }
    if (cheese) {
      const dir = cheese.position.x >= f.position.x ? 1 : -1;
      pl._nose = (pl._nose || 0) + dtMs;
      if (pl._nose < 450) { pl.dir = dir; m.Body.setVelocity(f, { x: 0, y: f.velocity.y }); return; } // sniff
      this._tell(f, "cheese");
      if (!level(cheese, 26, 60)) { go(dir, pl.speed || 2); return; }
      pl._eating = true; m.Body.setVelocity(f, { x: 0, y: f.velocity.y });
      cheese.plugin._eaten = (cheese.plugin._eaten || 0) + dtMs;
      if (cheese.plugin._eaten > 1500) { this._cut(cheese, "eaten"); pl._nose = 0; }
      return;
    }
    pl._nose = 0;
    let dir = pl.dir || 1;
    const ahead = { x: f.position.x + dir * (w / 2 + 8) - w / 2, y: f.position.y - h / 2, w, h: h - 3 }; // not the floor itself
    if (this.bodies.some(b => b !== f && !["cheese", "mouse"].includes(b.plugin?.partType) && !b.isSensor && aabbOverlap(ahead, rectOf(b)))) dir = -dir;
    go(dir, pl.speed || 2);
  }
  // An animal that gets nowhere takes breaks, or it would squeeze what it pushes into the wall.
  _run(f, vx) {
    const pl = f.plugin;
    pl._stall = vx && Math.abs(f.position.x - (pl._at ?? -1e9)) < 0.3 ? (pl._stall || 0) + 1 : 0; pl._at = f.position.x;
    M().Body.setVelocity(f, { x: pl._stall % 120 > 40 ? 0 : vx, y: f.velocity.y });
  }
  _wake(f) {
    if (f.plugin._up) return;
    f.plugin._up = 1; this._emit(f.plugin.partType === "dog" ? "bark" : "wake", { x: f.position.x, y: f.position.y }); this._tell(f);
  }
  // A loud noise at `from` wakes what sleeps within `reach`.
  _noise(from, reach, who) {
    for (const b of this.bodies) if (who.includes(b.plugin?.partType) && Math.hypot(b.position.x - from.position.x, b.position.y - from.position.y) < reach) this._wake(b);
  }
  _bumpedBy(f) { return this.bodies.find(b => !b.isStatic && b !== f && !["mouse", "rope"].includes(b.plugin?.partType) && Math.hypot(b.velocity.x, b.velocity.y) > 0.8 && nearBox(b, f, 3)); }
  // Like the cat, but after cats. A bone comes first: the dog lies down with it and is happy.
  _walkDog(f, pl, dtMs) {
    const m = M();
    if (!pl._up) { const by = this._bumpedBy(f); if (by) { this._tell(by); this._wake(f); } return; }
    pl._up += dtMs; pl._runs = false;
    if (pl._up < 350 || !this._grounded(f, pl.w)) return;
    const nearest = (type, dx, dy, see) => this.bodies.filter(b => b.plugin?.partType === type && Math.abs(b.position.y - f.position.y) < dy && Math.abs(b.position.x - f.position.x) < dx && (!see || this._sees(f, b)))
      .sort((a, b) => Math.abs(a.position.x - f.position.x) - Math.abs(b.position.x - f.position.x))[0];
    const bone = nearest("bone", 320, 120), prey = bone || nearest("cat", 420, 60, true);
    if (!prey) return;
    const gap = Math.abs(prey.position.x - f.position.x);
    pl.dir = prey.position.x >= f.position.x ? 1 : -1; pl._runs = gap > (bone ? 22 : 84);
    pl._happy = !!bone && !pl._runs; if (bone) this._tell(f, "bone");
    this._run(f, pl._runs ? pl.dir * pl.speed : 0);
  }
  _shine(f, pl) {
    for (const b of this.bodies) {
      if (!["cat", "dog"].includes(b.plugin?.partType) || b.plugin._up) continue;
      const dy = b.position.y - f.position.y;
      if (dy > 0 && dy < pl.range && Math.abs(b.position.x - f.position.x) < 40 + dy * 0.5 && this._sees({ position: { x: f.position.x, y: f.position.y + 20 } }, b)) { this._tell(f); this._wake(b); }
    }
  }

  // ---- pulley, candle, box, switch (rules 2) ----
  // The heavier tray sinks. A tray that has been lifted all the way tips outwards, so its load
  // rolls off.
  _tickPulley(f, pl) {
    const m = M(), pans = pl._pans;
    const loads = pans.map(p => this.bodies.filter(b => !b.isStatic && b.plugin?.partType !== "rope" && Math.abs(b.position.x - p.position.x) < PULLEY.pan / 2 + 6 && b.position.y < p.position.y && b.bounds.max.y - p.position.y + 5 > -6 && b.bounds.max.y - p.position.y + 5 < 20));
    const [l, q] = loads.map(a => a.reduce((t, b) => t + b.mass, 0)), diff = q - l, was = pl._off;
    const sticks = !pl._moving && Math.abs(diff) < 0.3 * (q + l); // a small difference does not get it going
    pl._v = Math.max(-2.4, Math.min(2.4, diff && !sticks ? pl._v + diff / (q + l) * 0.07 : pl._v * 0.8));
    pl._off = Math.max(-PULLEY.travel, Math.min(PULLEY.travel, was + pl._v));
    const step = pl._off - was; pl._moving = Math.abs(step) > 0.01;
    if (Math.abs(pl._off) === PULLEY.travel && !pl._moving) pl._v = 0;
    pans.forEach((p, i) => {
      const d = i ? 1 : -1, top = !pl._moving && diff && pl._off * d <= -PULLEY.travel; // all the way up
      if (pl._moving && loads[i].length && step * d < 0) { p.plugin._lifted = true; this._tell(f); }
      if (pl._moving && step * d > 0) p.plugin._lifted = false;
      const tip = top && p.plugin._lifted ? d * 0.3 : 0, angle = p.angle + Math.max(-0.02, Math.min(0.02, tip - p.angle));
      if (angle !== p.angle) m.Body.setAngle(p, angle);
      if (pl._moving) m.Body.setPosition(p, { x: p.position.x, y: p.position.y + step * d });
      for (const b of loads[i]) {
        if (pl._moving) m.Body.translate(b, { x: 0, y: step * d });
        if (!tip) { m.Body.setVelocity(b, { x: b.velocity.x * 0.8, y: b.velocity.y }); m.Body.setAngularVelocity(b, b.angularVelocity * 0.8); } // the tray holds it
      }
    });
  }
  // A flame burns through a rope, pops balloons, lights dynamite and other candles. Solid
  // things shield it, and the wind of a fan blows it out.
  _tickCandles(dtMs) {
    for (const c of this.bodies.filter(b => b.plugin?.partType === "candle" && b.plugin._lit)) {
      const flame = { position: { x: c.position.x, y: c.position.y - 36 } }, pl = c.plugin;
      const fan = this.bodies.find(f => {
        if (f.plugin?.partType !== "fan" || (f.plugin.cord && !f.plugin._powered)) return false;
        const a = f.angle - Math.PI / 2, dx = flame.position.x - f.position.x, dy = flame.position.y - f.position.y, ahead = dx * Math.cos(a) + dy * Math.sin(a);
        return ahead > 0 && Math.hypot(dx, dy) < (f.plugin.range || 220) && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < 45 + ahead * 0.35;
      });
      if (fan) { pl._lit = false; this._tell(fan); this._emit("puff", flame.position); continue; }
      this._heat(c, flame.position, FLAME, dtMs);
    }
  }
  // What a flame or a hot spot at `at` sets on fire.
  _heat(c, at, reach, dtMs) {
    const flame = { position: at }, pl = c.plugin; {
      const warm = this.bodies.filter(b => b !== c && ["rope", "balloon", "tnt", "candle"].includes(b.plugin?.partType) && !(b.plugin.partType === "rope" && b.isStatic)
        && Math.hypot(b.position.x - flame.position.x, (b.plugin.partType === "candle" ? b.position.y - 36 : b.position.y) - flame.position.y) < reach + (b.circleRadius > 5 ? b.circleRadius : b.plugin.partType === "tnt" ? 20 : 0)
        && (b.isStatic || this._sees(flame, b)));
      let rope = null;
      for (const b of warm) {
        const type = b.plugin.partType;
        if (type === "rope") { if (!rope || Math.abs(b.position.x - flame.position.x) + Math.abs(b.position.y - flame.position.y) < Math.abs(rope.position.x - flame.position.x) + Math.abs(rope.position.y - flame.position.y)) rope = b; }
        else if (type === "balloon") { this._tell(c); this._cut(b, "pop"); }
        else if (type === "tnt" && !b.plugin._lit) { this._tell(c); b.plugin._lit = true; b.plugin.fuseMs = Math.min(b.plugin.fuseMs, 900); this._emit("fuse", { x: b.position.x, y: b.position.y }); }
        else if (type === "candle" && !b.plugin._lit && !b.plugin._wet) { this._tell(c); b.plugin._lit = true; this._emit("light", b.position); }
      }
      pl._heat = rope ? (pl._heat || 0) + dtMs : 0;
      if (rope && pl._heat > 800) { this._tell(c); this._cut(rope, "burn"); pl._heat = 0; }
    }
  }
  _tickBoxes(dtMs) {
    const m = M();
    for (const f of this.bodies) {
      const pl = f.plugin || {};
      if (pl.partType === "switch" && !pl._on) {
        const by = this.bodies.find(b => !b.isStatic && b.plugin?.partType !== "rope" && nearBox(b, f, 2) && b.position.y < f.bounds.min.y);
        if (by) { pl._on = true; this._emit("switch", { x: f.position.x, y: f.bounds.min.y }); this._tell(by); this._tell(f); this._plugIn(); }
      } else if (pl.partType === "jack" && !pl._sprung) {
        if (pl._wait == null) { const by = this._bumpedBy(f); if (by) { pl._wait = 150; this._tell(by); } continue; }
        if ((pl._wait -= dtMs) > 0) continue;
        pl._sprung = true; const ux = Math.sin(f.angle), uy = -Math.cos(f.angle);
        for (const b of this.bodies) {
          if (b.isStatic) continue;
          const dx = b.position.x - f.position.x, dy = b.position.y - f.position.y, out = dx * ux + dy * uy, side = Math.abs(dx * -uy + dy * ux);
          if (out > 20 && out < 90 && side < 46) m.Body.setVelocity(b, { x: ux * 12, y: uy * 12 });
        }
        this._emit("boing", { x: f.position.x + ux * 40, y: f.position.y + uy * 40 }); this._tell(f); this._noise(f, 260, ["cat", "dog"]);
      }
    }
  }
  // `_up`: how long it has been awake (ms, 0 = asleep). It stretches first, then goes after the
  // nearest mouse it can see, and never quite catches it.
  _walkCat(f, pl, dtMs) {
    const m = M(), mice = this.bodies.filter(b => b.plugin?.partType === "mouse" && Math.abs(b.position.y - f.position.y) < 60);
    if (!pl._up) {
      const bumped = this._bumpedBy(f), dog = this.bodies.find(b => b.plugin?.partType === "dog" && b.plugin._up > 350 && Math.abs(b.position.y - f.position.y) < 60 && Math.abs(b.position.x - f.position.x) < 200 && this._sees(f, b));
      if (bumped) this._tell(bumped);
      if (bumped || dog || mice.some(b => Math.abs(b.velocity.x) > 0.5 && Math.abs(b.position.x - f.position.x) < 110 && this._sees(f, b))) this._wake(f);
      return;
    }
    pl._up += dtMs; pl._runs = false;
    if (pl._up < 350 || !this._grounded(f, pl.w)) return;
    const dog = this.bodies.find(b => b.plugin?.partType === "dog" && b.plugin._up > 0 && !b.plugin._happy && Math.abs(b.position.y - f.position.y) < 60 && Math.abs(b.position.x - f.position.x) < 320 && this._sees(f, b));
    pl._scared = !!dog;
    if (dog) { this._tell(f, "flee"); pl.dir = f.position.x >= dog.position.x ? 1 : -1; pl._runs = true; this._run(f, pl.dir * 3.5); return; }
    let mouse = null, best = 420;
    for (const b of mice) { const d = Math.abs(b.position.x - f.position.x); if (d < best && this._sees(f, b)) { best = d; mouse = b; } }
    if (!mouse) return;
    pl.dir = mouse.position.x >= f.position.x ? 1 : -1;
    pl._runs = best > 70;
    this._run(f, pl._runs ? pl.dir * pl.speed : 0);
  }

  // One-shot scissors (old rules): on first tick, look for the nearest `rope` body within
  // range and cut it exactly once (identical constraint-cleanup step to
  // _tickSaw), then spend itself — narrower scope than the saw's full
  // allow-list, matching "snip a rope" rather than "destroy anything".
  _tickScissors() {
    try {
      const armed = this.bodies.filter(b => b.plugin && b.plugin.partType === "scissors" && b.plugin.armed);
      for (const sc of armed) {
        try {
          const range = sc.plugin.range || 50;
          let target = null, bestD = range;
          for (const b of this.bodies) {
            if (b === sc || b.isStatic || !b.plugin || b.plugin.partType !== "rope") continue;
            const dx = b.position.x - sc.position.x, dy = b.position.y - sc.position.y;
            const d = Math.hypot(dx, dy);
            if (d < bestD) { bestD = d; target = b; }
          }
          if (!target) continue;
          this._cut(target);
          sc.plugin.armed = false;
          sc.plugin._spent = true;
        } catch (_inner) { /* one bad pair of scissors must not stop the others */ }
      }
    } catch (_e) { /* never throw into the loop */ }
  }

  reset() {
    this._build();
  }

  partsUsed() {
    return this.placed.length;
  }

  // Install Matter collision listener for bounce events. Try-wrapped so sound
  // errors never break physics.
  _installCollisionListener(m) {
    try {
      if (!m.Events) return;
      // Build the handler once (stable reference, so it can be Events.off'd on rebuild).
      if (!this._collisionHandler) {
        this._collisionHandler = (event) => {
          try {
            if (!this.onEvent || this.state !== "running") return;
            for (const { bodyA, bodyB } of event.pairs) {
              for (const [a, b] of [[bodyA, bodyB], [bodyB, bodyA]]) {
                const p = a.parent || a, type = p.plugin?.partType;
                if ((p.plugin?.placed || ["seesaw", "trampoline", "bumper", "spring", "domino"].includes(type)) && TOUCHED.has(type) && !b.isStatic && type !== (b.parent || b).plugin?.partType) this._tell(p);
              }
            }
            for (const pair of event.pairs) {
              const { bodyA, bodyB } = pair;
              if (!bodyA || !bodyB) continue;
              const dvx = (bodyA.velocity?.x || 0) - (bodyB.velocity?.x || 0);
              const dvy = (bodyA.velocity?.y || 0) - (bodyB.velocity?.y || 0);
              const speed = Math.sqrt(dvx * dvx + dvy * dvy);
              if (speed > 3.5) {
                // contact point + the body ids are render-only hints for fx (flash/particles).
                const cx = (bodyA.position.x + bodyB.position.x) / 2;
                const cy = (bodyA.position.y + bodyB.position.y) / 2;
                this.onEvent("bounce", { speed, x: cx, y: cy, idA: bodyA.id, idB: bodyB.id });
                break;
              }
            }
          } catch {}
        };
      }
      m.Events.on(this.engine, "collisionStart", this._collisionHandler);
    } catch {}
  }
}
