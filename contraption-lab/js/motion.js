// Life for the drawings: springs, leaning, landing, strides. Only looks at the bodies and never
// changes them, so the physics (and every verified solution) stays exactly the same. Everything
// follows from the clock of the picture (`opts.now`) and from how a body has moved since the
// last picture; nothing is stored in the body itself.
const memory = new WeakMap();
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const toward = (from, to, dt, ms) => from + (to - from) * (1 - Math.exp(-dt / ms));

// From 0 to 1, overshooting a little and settling. `ms` since it started.
export const springy = (ms, period = 260, calm = 170) => ms >= calm * 7 ? 1 : 1 - Math.exp(-Math.max(0, ms) / calm) * Math.cos(Math.max(0, ms) / period * Math.PI * 2);
// A wobble around 0 that dies out.
export const wobble = (ms, period = 200, calm = 200) => ms >= calm * 7 ? 0 : Math.exp(-ms / calm) * Math.sin(ms / period * Math.PI * 2);

// What a drawing may use. `live`: the level runs and motion is welcome. `alive`: also while
// building (animals breathe and blink). Without either, everything is at rest.
export function motionOf(body, opts) {
  const now = opts.now || 0, alive = !!opts.now && !opts.reducedMotion, live = alive && !!opts.running, p = body.position;
  let m = memory.get(body);
  if (!m) memory.set(body, m = { now, x: p.x, y: p.y, vx: 0, vy: 0, sx: 0, sy: 0, walked: 0, land: -1e9, hit: 0, flags: {} });
  const dt = clamp(now - m.now, 0, 60);
  if (dt > 0) {
    const dx = p.x - m.x, dy = p.y - m.y, jump = Math.abs(dx) + Math.abs(dy) > 120; // a portal, or a gate that opened
    const px = jump ? 0 : dx / dt * 16.7, py = jump ? 0 : dy / dt * 16.7;
    m.vx = toward(m.vx, px, dt, 45); m.vy = toward(m.vy, py, dt, 18); m.sx = toward(m.sx, m.vx, dt, 260); m.sy = toward(m.sy, m.vy, dt, 110);
    m.walked += jump ? 0 : Math.abs(dx);
    const stop = m.sy - m.vy, ago = now - m.land; // falling a moment ago, and not any more
    if (stop > 1.6 && ago > 200) { m.land = now; m.hit = clamp(stop / 11, 0.15, 1); }
    else if (ago < 70) m.hit = clamp(Math.max(m.hit, stop / 11), 0, 1);
    else if (ago < 200) m.sy = m.vy; // one landing counts once
    m.x = p.x; m.y = p.y; m.now = now;
  }
  return {
    alive, live, now, walked: m.walked, speed: live ? m.vx : 0,
    lean: live ? clamp((m.sx - m.vx) * 0.045, -0.13, 0.13) : 0,            // back when it sets off, forward when it brakes
    squash: live ? m.hit * clamp(1 - (now - m.land) / 170, 0, 1) : 0,       // 1 right after a hard landing
    bounce: live ? m.hit * wobble(now - m.land, 230, 190) : 0,
    // ms since `value` last changed; Infinity when it was so from the start, or at rest.
    since(key, value) {
      const f = m.flags[key];
      if (!f) m.flags[key] = { value, at: -Infinity }; else if (f.value !== value) { f.value = value; f.at = now; }
      return live ? now - m.flags[key].at : Infinity;
    },
  };
}
