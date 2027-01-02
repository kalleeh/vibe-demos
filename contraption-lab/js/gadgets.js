// The parts that need more than a line or two of behaviour: water, heat, clocks, the mouse
// wheel, the umbrella and the vehicles. tickGadgets runs once per physics step (rules 2 only,
// like everything in here). `sim` is the Sim; `_tell` adds a link to the chain of causes,
// `_emit` drives sound and effects, and `plugin._moving` keeps a run from counting as stuck.
import { raySegmentIntersect } from "./geom.js";

export const TAP = { reach: 520, fillMs: 3500, full: 30 };  // `full`: how many times heavier a full bucket is
export const TOAST_MS = 1500, CLOCK_MS = 3000, RING_MS = 1400;
export const LENS = { r: 30, focus: 80, reach: 30 };       // the hot spot lies `focus` beyond the glass
export const MOUSEWHEEL = { r: 42 };
export const TRAIN = { track: 320, loco: 46, wagon: 70, speed: 3 };
export const TRUCK = { w: 108, h: 48 };
export const FIRE = { see: 560, near: 118, sprayMs: 900 };
const CAR_MS = 5000, CAR_SPEED = 5, FALL = 1.5;

const kind = (b) => b.plugin?.partType;
const loose = (b) => !b.isStatic && kind(b) !== "rope";
const near = (a, b, gap) => a.bounds.min.x < b.bounds.max.x + gap && a.bounds.max.x > b.bounds.min.x - gap && a.bounds.min.y < b.bounds.max.y + gap && a.bounds.max.y > b.bounds.min.y - gap;
const flameOf = (c) => ({ x: c.position.x, y: c.position.y - 36 });

export function tickGadgets(sim, dt) {
  for (const f of [...sim.bodies]) { const tick = TICKS[kind(f)]; if (tick) tick(sim, f, f.plugin, dt); }
}

const TICKS = {
  // Something on the handle turns the water on, and it stays on. The water falls straight down
  // onto the first thing below: it fills a bucket, puts out a candle, turns a pinwheel, wakes
  // a cat or a dog.
  tap(sim, f, pl, dt) {
    if (!pl._on) {
      const by = sim.bodies.find(b => loose(b) && near(b, f, 2) && b.position.y < f.bounds.min.y);
      if (!by) return;
      pl._on = true; pl._len = 0; sim._tell(by); sim._tell(f); sim._emit("water", { x: f.position.x, y: f.bounds.max.y });
    }
    const x = f.position.x, y = f.bounds.max.y + 2; let t = TAP.reach, hit = null, part = null;
    for (const b of sim.bodies) {
      if (b === f || kind(b) === "rope" || kind(b) === "boundary" || (b.isSensor && kind(b) !== "button") || b.bounds.min.x > x || b.bounds.max.x < x || b.bounds.max.y < y) continue;
      for (const p of b.parts.length > 1 ? b.parts.slice(1) : [b]) for (let i = 0; i < p.vertices.length; i++) {
        const h = raySegmentIntersect({ x, y }, { x: 0, y: 1 }, p.vertices[i], p.vertices[(i + 1) % p.vertices.length]);
        if (h && h.t < t) { t = h.t; hit = b; part = p; }
      }
    }
    pl._len = Math.min(t, pl._len + 12); pl._moving = pl._len < t;
    const full = hit && kind(hit) === "bucket" && part === hit.parts[1];
    for (const c of sim.bodies) if (kind(c) === "candle" && c.plugin._lit && Math.abs(c.position.x - x) < 16 && c.position.y > y && flameOf(c).y < y + pl._len) { c.plugin._lit = false; c.plugin._wet = true; sim._tell(f); sim._emit("hiss", flameOf(c)); }
    if (!hit || pl._len < t) return;
    if (full && (hit.plugin._water || 0) < 1) { pour(hit, dt / TAP.fillMs); pl._moving = true; sim._tell(hit); }
    else if (kind(hit) === "pinwheel") Matter.Body.setAngularVelocity(hit, Math.max(-0.14, Math.min(0.14, hit.angularVelocity + Math.sign(x - hit.position.x) * 0.012)));
    else if (["cat", "dog"].includes(kind(hit))) sim._wake(hit);
  },
  bucket(sim, f, pl, dt) { if (pl._water > 0 && Math.cos(f.angle) < 0.6) pour(f, -dt / 700); },

  // Needs power and something on top. The slots glow for a moment, then it all pops up.
  toaster(sim, f, pl, dt) {
    const ux = Math.sin(f.angle), uy = -Math.cos(f.angle);
    const top = sim.bodies.filter(b => { if (!loose(b)) return false; const dx = b.position.x - f.position.x, dy = b.position.y - f.position.y, out = dx * ux + dy * uy; return out > 20 && out < 90 && Math.abs(dx * -uy + dy * ux) < 42 && near(b, f, 6); });
    pl._pop = Math.max(0, (pl._pop || 0) - dt);
    if (!pl._powered || !top.length || pl._pop) { pl._heat = 0; pl._moving = false; return; }
    for (const b of top) Matter.Body.setVelocity(b, { x: b.velocity.x * 0.6, y: b.velocity.y }); // the slots hold it
    if (!pl._heat) sim._emit("toast", { x: f.position.x, y: f.position.y });
    pl._heat = (pl._heat || 0) + dt; pl._moving = true;
    if (pl._heat < TOAST_MS) return;
    for (const b of top) Matter.Body.setVelocity(b, { x: ux * 13, y: uy * 13 });
    pl._heat = 0; pl._pop = 900; sim._tell(f); sim._emit("toastpop", { x: f.position.x + ux * 30, y: f.position.y + uy * 30 });
  },

  // A bump winds it up; it ticks, then rings once and wakes whoever sleeps near it.
  clock(sim, f, pl, dt) {
    if (pl._left == null) { const by = sim._bumpedBy(f); if (by) { pl._left = CLOCK_MS; sim._tell(by); sim._emit("tick", f.position); } return; }
    const was = pl._left; pl._left -= dt; pl._moving = pl._left > -RING_MS;
    if (pl._left > 0 && Math.floor(pl._left / 500) !== Math.floor(was / 500)) sim._emit("tick", f.position);
    if (was > 0 && pl._left <= 0) { sim._tell(f); sim._emit("ring", f.position); sim._noise(f, 420, ["cat", "dog"]); }
  },

  // The light of a lamp goes through the glass and meets in one hot spot behind it.
  lens(sim, f, pl, dt) {
    pl._spot = null;
    for (const l of sim.bodies) {
      if (kind(l) !== "lamp" || !l.plugin._powered) continue;
      const from = { x: l.position.x, y: l.position.y + 18 }, dx = f.position.x - from.x, dy = f.position.y - from.y;
      if (dy < 20 || dy > l.plugin.range || Math.abs(dx) > 40 + dy * 0.5 || !sim._sees({ position: from }, f)) continue;
      pl._spot = { x: f.position.x + dx * 0.15, y: f.position.y + LENS.focus }; sim._tell(l); break;
    }
    if (pl._spot) sim._heat(f, pl._spot, LENS.reach, dt); else pl._heat = 0;
  },

  // A mouse that comes by climbs in and runs; while it runs, the wheel is an outlet with power.
  mousewheel(sim, f, pl) {
    const inside = { x: f.position.x, y: f.position.y + MOUSEWHEEL.r - 16 };
    if (!pl._mouse) {
      const m = sim.bodies.find(b => kind(b) === "mouse" && !b.plugin._wheel && Math.abs(b.position.x - inside.x) < 16 && Math.abs(b.position.y - inside.y) < 34);
      if (!m) return;
      pl._mouse = m; m.plugin._wheel = f; pl._on = true; sim._tell(m, "wheel"); sim._tell(f); sim._emit("wheel", f.position); sim._plugIn();
    }
    Matter.Body.setPosition(pl._mouse, inside); Matter.Body.setVelocity(pl._mouse, { x: 0, y: 0 });
  },

  // Hangs in the air until something falls on it, opens, and brings that down slowly. A fan
  // blows it along, however heavy the load is.
  umbrella(sim, f, pl) {
    const load = pl._load; pl._moving = !!load;
    if (!load) {
      if (pl._used) { // folded up again: it drops to the ground
        if (!pl._down && f.position.y < sim.level.world.h + 90) { Matter.Body.setPosition(f, { x: f.position.x, y: f.position.y + 5 }); pl._down = sim.bodies.some(b => b !== f && !b.isSensor && near(b, f, 0) && Matter.Query.collides(f, [b]).length); }
        return;
      }
      const b = sim.bodies.find(b => loose(b) && !b.plugin._chute && b.velocity.y > 1.2 && near(b, f, 4));
      if (b) { pl._load = b; b.plugin._chute = true; pl._used = true; pl._rest = 0; sim._tell(f); sim._emit("open", f.position); }
      return;
    }
    if (!sim.bodies.includes(load)) { pl._load = null; return; }
    let wind = null;
    for (const w of sim.bodies) {
      if (kind(w) !== "fan" || (w.plugin.cord && !w.plugin._powered)) continue;
      const a = w.angle - Math.PI / 2, dx = load.position.x - w.position.x, dy = load.position.y - w.position.y, ahead = dx * Math.cos(a) + dy * Math.sin(a);
      if (ahead > 0 && ahead < (w.plugin.range || 220) * 1.4 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < 60 + ahead * 0.35) { wind = { x: Math.cos(a) * 3.2, y: Math.sin(a) * 3.2 }; sim._tell(w); break; }
    }
    const v = load.velocity, k = wind ? 0.06 : 0.02;
    Matter.Body.setVelocity(load, { x: v.x + ((wind ? wind.x : 0) - v.x) * k, y: wind && wind.y < -1 ? v.y + (wind.y - v.y) * k : Math.min(v.y, FALL) });
    Matter.Body.setAngularVelocity(load, load.angularVelocity * 0.9);
    pl._rest = Math.abs(v.y) < 0.35 ? pl._rest + 1 : 0;
    if (pl._rest > 12) { pl._load = null; load.plugin._chute = false; sim._emit("close", f.position); return; } // landed: it folds up
    Matter.Body.setPosition(f, { x: load.position.x, y: load.bounds.min.y - 30 });
  },

  // The train waits until something lies in its wagon, rides to the end of its track, pushing
  // what is in the way, and lets the load roll out at the front.
  train(sim, f, pl, dt) {
    if (pl.role !== "train") return;
    const d = pl.dir, wx = f.position.x + pl._ox + d * TRAIN.loco / 2, by = f.bounds.max.y;
    const load = sim.bodies.filter(b => loose(b) && Math.abs(b.position.x - wx) < TRAIN.wagon / 2 && b.position.y < by && b.bounds.max.y > by - 30);
    if (!pl._go) {
      pl._wait = load.length ? (pl._wait || 0) + dt : 0; pl._moving = load.length > 0;
      if (pl._wait < 350) return;
      pl._go = true; pl._v = 0; sim._tell(load[0]); sim._tell(f); sim._emit("train", f.position);
    }
    if (pl._t >= 1) { pl._moving = false; return; }
    const all = TRAIN.track - TRAIN.loco - TRAIN.wagon; pl._moving = true;
    pl._v = Math.min(TRAIN.speed, pl._v + 0.06); const was = pl._t; pl._t = Math.min(1, was + pl._v / all);
    const step = (pl._t - was) * all * d; for (const q of [f, pl._flap]) Matter.Body.setPosition(q, { x: q.position.x + step, y: q.position.y });
    for (const b of load) { Matter.Body.translate(b, { x: step, y: 0 }); Matter.Body.setVelocity(b, { x: b.velocity.x * 0.8, y: b.velocity.y }); }
    const nose = d > 0 ? f.bounds.max.x : f.bounds.min.x;
    for (const b of sim.bodies) { // the bumper pushes
      if (!loose(b) || load.includes(b) || b.bounds.max.y < f.bounds.min.y + 14 || b.bounds.min.y > by + 4) continue;
      const over = d > 0 ? nose + 1 - b.bounds.min.x : b.bounds.max.x - nose + 1;
      if (over > 0 && over < 24) { Matter.Body.translate(b, { x: d * Math.min(over, 6), y: 0 }); Matter.Body.setVelocity(b, { x: d * pl._v, y: b.velocity.y }); }
    }
    if (pl._t >= 1) { // the front wall falls open
      Matter.Body.setPosition(pl._flap, { x: nose, y: -10000 }); pl._open = true; sim._emit("clank", { x: nose, y: by });
      for (const b of load) Matter.Body.setVelocity(b, { x: d * 5, y: -1 });
    }
  },

  // Wound up: the first bump lets it go, and it drives until the spring has run down.
  car(sim, f, pl, dt) {
    if (pl._left == null) { const by = sim._bumpedBy(f); if (!by) return; pl._left = CAR_MS; sim._tell(by); sim._tell(f); sim._emit("vroom", f.position); }
    if (pl._left <= 0) return;
    pl._left -= dt;
    if (Math.cos(f.angle) < 0.5 || !sim.bodies.some(b => b !== f && !b.isSensor && near(b, f, 2) && Matter.Query.collides(f, [b]).length)) return; // in the air or on its back
    const want = CAR_SPEED * Math.min(1, pl._left / 900) * pl.dir, cx = Math.cos(f.angle), cy = Math.sin(f.angle), along = f.velocity.x * cx + f.velocity.y * cy, add = Math.max(-0.35, Math.min(0.35, want - along));
    Matter.Body.setVelocity(f, { x: f.velocity.x + cx * add, y: f.velocity.y + cy * add });
  },

  // Leaves when it is loaded, drives until something stops it, then tips its bed backwards.
  truck(sim, f, pl, dt) {
    const d = pl.dir, bx = f.position.x + pl._ox - d * 18, load = sim.bodies.filter(b => loose(b) && b !== f && Math.abs(b.position.x - bx) < 36 && b.position.y < f.bounds.max.y && b.bounds.max.y > f.bounds.max.y - 34);
    if (pl._done) { pl._tip = Math.min(1, (pl._tip || 0) + dt / 500); pl._moving = pl._tip < 1; return; }
    if (!pl._go) {
      pl._wait = load.length ? (pl._wait || 0) + dt : 0; pl._moving = load.length > 0;
      if (pl._wait < 450) return;
      pl._go = true; pl._stop = 0; pl._x = f.position.x; sim._tell(load[0]); sim._tell(f); sim._emit("vroom", f.position);
    }
    pl._stop = Math.abs(f.position.x - pl._x) < 0.5 ? pl._stop + 1 : 0; pl._x = f.position.x;
    if (pl._stop < 30) { if (sim._grounded(f, TRUCK.w)) { Matter.Body.setVelocity(f, { x: d * 2.6, y: f.velocity.y }); for (const b of load) Matter.Body.setVelocity(b, { x: d * 2.6, y: b.velocity.y }); } return; }
    pl._done = true; pl._moving = true; Matter.Body.setVelocity(f, { x: 0, y: f.velocity.y });
    sim._tell(f, "tip"); sim._emit("clank", { x: bx, y: f.position.y });
    for (const b of load) { Matter.Body.setPosition(b, { x: b.position.x, y: b.position.y - 16 }); Matter.Body.setVelocity(b, { x: -d * 4, y: -4.6 }); }
  },

  // Stands still until something burns, then drives there and puts it out.
  firetruck(sim, f, pl, dt) {
    const fires = sim.bodies.filter(b => kind(b) === "candle" && b.plugin._lit && Math.abs(b.position.x - f.position.x) < FIRE.see && Math.abs(b.position.y - f.position.y) < 170 && sim._sees({ position: { x: f.position.x, y: f.position.y - 24 } }, { position: flameOf(b) })).sort((a, b) => Math.abs(a.position.x - f.position.x) - Math.abs(b.position.x - f.position.x));
    const fire = fires[0]; pl._aim = null;
    if (!fire || pl._lost) { if (pl._go) Matter.Body.setVelocity(f, { x: f.velocity.x * 0.8, y: f.velocity.y }); pl._go = false; pl._spray = 0; pl._moving = false; return; }
    if (!pl._go) { pl._go = true; pl._since = 0; sim._tell(fire); sim._emit("siren", f.position); }
    pl._since += dt; pl._moving = true;
    const gap = fire.position.x - f.position.x; pl.dir = gap >= 0 ? 1 : -1;
    if (pl._since < 500) return;
    if (Math.abs(gap) > FIRE.near) { pl._spray = 0; sim._run(f, pl.dir * 3.2); if (pl._stall > 200) pl._lost = true; return; }
    sim._run(f, 0); pl._aim = flameOf(fire); pl._spray = (pl._spray || 0) + dt; if (pl._spray <= dt) sim._emit("water", f.position);
    if (pl._spray >= FIRE.sprayMs) { fire.plugin._lit = false; fire.plugin._wet = true; sim._tell(f); sim._emit("hiss", flameOf(fire)); }
  },
};

// Water in a bucket: 0 (empty) to 1 (full), and the weight that goes with it.
function pour(b, part) {
  const pl = b.plugin; pl._dry ??= b.mass; pl._water = Math.max(0, Math.min(1, (pl._water || 0) + part));
  Matter.Body.setMass(b, pl._dry * (1 + (TAP.full - 1) * pl._water));
}
