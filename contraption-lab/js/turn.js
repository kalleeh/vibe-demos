// Turning a part, for the play field and the editor: a ring with a knob to drag around the
// part, press-and-hold buttons or keys, and the mouse wheel. The part turns freely and clicks
// into place near every 15° (the steps all known solutions use).
import { ROTATE_STEP, snapAngle, worldToScreen } from "./geom.js";

const DEG = Math.PI / 180, MAGNET = 4 * DEG, HOLD_MS = 320, HOLD_SPEED = 110 * DEG / 1000;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// Where a part stops when it is turned to `raw`: the nearest 15° if that is close, else whole degrees.
export function settle(raw) {
  const near = snapAngle(raw);
  return Math.abs(raw - near) <= MAGNET ? near : Math.round(raw / DEG) * DEG;
}
const KNOBS = [-90, -45, -135, 0, 180, 45, 135].map(d => d * DEG);

export class Turner {
  // part(): { angle, bodies } of the selected part, or null if it cannot turn.
  // view(): { transform, css } (css = CSS pixels per canvas pixel), size(): canvas size in CSS pixels.
  constructor({ part, apply, view, size, onTick = () => {} }) {
    Object.assign(this, { part, apply, view, size, onTick });
    this.off = -Math.PI / 2; this.reset();
  }
  reset() { this.grab = null; this.goal = null; this.held = 0; this.heldMs = 0; this.raw = null; }
  get turning() { return !!this.grab; }

  // The ring in world units, and the knob on it. `below`: there is room for buttons under it.
  ring() {
    const p = this.part(); if (!p || p.flip || !p.bodies.length) return null;
    const { transform: t, css } = this.view(), px = 1 / (t.scale * css), c = p.bodies[0].position;
    let r = 0; for (const v of p.bodies[0].vertices) r = Math.max(r, Math.hypot(v.x - c.x, v.y - c.y));
    r = Math.max(r + 16 * px, 50 * px);
    const s = worldToScreen(c.x, c.y, t), y = s.y * css, R = r / px;
    return { x: c.x, y: c.y, r, px, knob: p.angle + this.off, angle: p.angle, active: this.turning || !!this.held, cx: s.x * css, cy: y, R, below: y + R + 58 < this.size().h };
  }
  // Put the knob where it can be reached: on the field, and not under the buttons.
  placeKnob(force = false) {
    const g = this.ring(); if (!g) return;
    const { w, h } = this.size(), ok = (a) => { const x = g.cx + Math.cos(a) * g.R, y = g.cy + Math.sin(a) * g.R; return x > 18 && x < w - 18 && y > 18 && y < h - 18 && !(Math.sin(a) > 0.9 && g.below) && !(Math.sin(a) < -0.9 && !g.below); };
    if (force || !ok(g.knob)) this.off = (KNOBS.find(ok) ?? KNOBS[0]) - g.angle;
  }
  hit(w, slopPx) {
    const g = this.ring(); if (!g) return false;
    return Math.hypot(w.x - g.x - Math.cos(g.knob) * g.r, w.y - g.y - Math.sin(g.knob) * g.r) < slopPx * g.px;
  }

  _set(angle) {
    const p = this.part(); if (!p || p.angle === angle) return;
    const clicked = Math.abs(angle - snapAngle(angle)) < 1e-6 || Math.round(angle / ROTATE_STEP - 0.5) !== Math.round(p.angle / ROTATE_STEP - 0.5);
    this.apply(angle); if (clicked) this.onTick();
  }
  _finger(w) { const g = this.ring(); return Math.atan2(w.y - g.y, w.x - g.x); }
  start(w) { this.finish(); this.grab = { raw: this.part().angle, last: this._finger(w) }; }
  drag(w) {
    const g = this.grab; if (!g || !this.part()) return;
    const a = this._finger(w); g.raw += wrap(a - g.last); g.last = a; this._set(settle(g.raw));
  }
  end() { this.grab = null; const p = this.part(); if (p) { this.apply(settle(wrap(p.angle))); this.placeKnob(); } }
  wheel(delta) {
    const p = this.part(); if (!p || p.flip) return false;
    this.finish();
    if (this.raw == null || Math.abs(settle(this.raw) - p.angle) > 1e-6) this.raw = p.angle;
    this.raw += Math.max(-60, Math.min(60, delta)) * 0.12 * DEG; this._set(settle(this.raw));
    return true;
  }
  // One step of 15°, shown as a short smooth turn.
  step(dir) {
    const p = this.part(); if (!p) return false;
    if (p.flip) { this.apply(Math.cos(p.angle) < 0 ? 0 : Math.PI); this.onTick(); return true; } // a vehicle turns round
    const a = (this.goal ?? p.angle) / ROTATE_STEP;
    this.goal = (dir > 0 ? Math.floor(a + 1e-4) + 1 : Math.ceil(a - 1e-4) - 1) * ROTATE_STEP;
    this.onTick();
    return true;
  }
  // Keep turning while a button or key is down.
  hold(dir) { if (!this.part()) return false; this.step(dir); if (this.part().flip) return true; this.held = dir; this.heldMs = 0; this.raw = null; return true; }
  release() { if (!this.held) return; this.held = 0; const p = this.part(); if (p && this.goal == null) this.end(); }
  // Jump to the end of a turn that is still being shown.
  finish() { if (this.goal != null) { const g = this.goal; this.goal = null; if (this.part()) this.apply(snapAngle(wrap(g))); } this.held = 0; }
  update(dt, still = false) {
    const p = this.part(); if (!p) { this.goal = null; this.held = 0; return; }
    if (this.held && (this.heldMs += dt) > HOLD_MS) {
      if (this.raw == null) { this.raw = this.goal ?? p.angle; this.goal = null; }
      this.raw += this.held * HOLD_SPEED * dt; this._set(this.raw);
    } else if (this.goal != null) {
      const left = this.goal - p.angle;
      if (still || Math.abs(left) < 0.006) { const g = this.goal; this.goal = null; this.apply(snapAngle(wrap(g))); this.placeKnob(); }
      else this.apply(p.angle + left * (1 - Math.exp(-dt / 55)));
    }
  }
}

// Press for one step, hold to keep turning. A click without a press comes from the keyboard.
export function holdButton(b, press, release) {
  b.addEventListener("pointerdown", (e) => { if (e.button || b.disabled) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } press(true); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(ev, release);
  b.addEventListener("click", (e) => { if (e.detail === 0) press(false); });
  b.addEventListener("contextmenu", (e) => e.preventDefault());
}
