import { screenToWorld, snap, PLACE_GRID } from "./geom.js";
import { Turner, settle } from "./turn.js";
import { makePart, FLIPS } from "./parts.js";
import { isRotatable } from "./engine.js";

// Pointer + keyboard handling for the play field, only active in the "build" state.
//   • press a placed part → select it (⟲ ✕ ⟳ appear); keep holding and slide → move it
//   • slide a part off the field → take it back to the tray
//   • press an empty spot with a tray part chosen → place it where the finger lifts
//   • drag a tile out of the tray → place it where it is dropped (main.js calls trayDrag)
//   • drag the knob on the ring around the selected part → turn it (turn.js)
//   • two fingers → twist the selected (or nearest) part; the mouse wheel turns it too
//   • arrows / Enter / R / Delete → the same without a pointer
// Nothing is ever removed by a plain tap. Positions snap to PLACE_GRID and angles click
// into place near every ROTATE_STEP, so the verifier's documented solutions are reproducible by hand.
const DRAG_PX = 6;        // finger/mouse travel (CSS px) before a press becomes a drag
const KNOB_PX = { mouse: 20, touch: 30 };
const SLOP_PX = { mouse: 10, touch: 16, placing: 5 }; // how near to a part counts as on it
const LESSON_SNAP = 90;   // world units around the outline in the first lesson
const FINGER_LIFT = 46;   // a part dragged from the tray by touch floats this far above the finger

// Each part's own default angle (ramp tilts, mirror's 45°, …, see parts.js build()).
export function defaultAngleFor(type) {
  try { return makePart(type, { x: 0, y: 0 }).bodies[0].angle || 0; }
  catch { return 0; }
}
// The angle a tray part arrives at: the level may say (inventory entry `angle`),
// otherwise the part's default.
export function trayAngle(level, type) {
  const inv = (level.inventory || []).find(i => i.type === type);
  return inv && typeof inv.angle === "number" ? inv.angle : defaultAngleFor(type);
}

export class PlacementController {
  constructor(canvas, sim, opts) {
    this.canvas = canvas; this.sim = sim; this.opts = opts;
    this._on = { pointerdown: e => this._down(e), pointermove: e => this._move(e), pointerup: e => this._up(e),
      pointercancel: e => this._cancel(e), pointerleave: () => { if (!this.pointers.size && this.ghost && !this.keyGhost) { this.ghost = null; opts.onChange(); } } };
    for (const k in this._on) canvas.addEventListener(k, this._on[k]);
    this._wheel = (e) => { if (this.building && !e.ctrlKey && this.turner.wheel(e.deltaY * (e.deltaMode ? 30 : 1))) e.preventDefault(); };
    canvas.addEventListener("wheel", this._wheel, { passive: false });
    this.turner = new Turner({
      part: () => { const s = this.selectedSpec; return s && (isRotatable(s.type) || FLIPS.has(s.type)) ? { flip: FLIPS.has(s.type), angle: s.angle || 0, bodies: this.sim.bodiesOf(s) } : null; },
      apply: (a) => { this.sim.rotatePlacedAt(this.selectedIdx, a); this.opts.onSelect(this.selectedSpec); this.opts.onEdited(); this.opts.onChange(); },
      view: () => ({ transform: opts.getTransform(), css: canvas.clientWidth / canvas.width || 1 }),
      size: () => ({ w: canvas.clientWidth, h: canvas.clientHeight }),
      onTick: () => opts.onTurn?.(),
    });
    this._reset();
  }
  setSim(sim) { this.sim = sim; this._reset(); }
  _reset() {
    this.pointers = new Map();  // pointerId -> world {x,y}
    this.drag = null;           // {mode:"part"|"new", …} while one pointer is down
    this.twist = null;          // {idx, startAngle, startFinger} while two are
    this.ghost = null;          // {x, y, type, valid}
    this.keyGhost = false;      // the ghost is being steered with the arrow keys
    this.focus = null;          // {x, y, clientX} the spot a finger is working on (magnifier)
    this.selectedIdx = -1;
    this.turner.reset();
  }
  get selectedSpec() { return this.selectedIdx >= 0 ? (this.sim.placed[this.selectedIdx] || null) : null; }
  get building() { return this.sim.state === "build"; }

  select(idx) {
    const was = this.selectedSpec;
    this.turner.finish();
    this.selectedIdx = idx >= 0 && idx < this.sim.placed.length ? idx : -1;
    if (this.selectedIdx >= 0) { this.ghost = null; this.keyGhost = false; }
    this.turner.placeKnob(this.selectedSpec !== was);
    this.opts.onSelect(this.selectedSpec);
    this.opts.onChange();
  }
  // One step; `hold` keeps turning until turner.release().
  rotateSelected(dir, hold = false) { return this.building && (hold ? this.turner.hold(dir) : this.turner.step(dir)); }
  // The ring to draw, or null while the part itself is being moved.
  get ring() { return this.building && !(this.drag && this.drag.moved) ? this.turner.ring() : null; }
  deleteSelected() {
    if (this.selectedIdx < 0 || !this.building) return false;
    this.turner.reset();
    const ok = this.sim.removePlacedAt(this.selectedIdx);
    this.select(-1);
    if (ok) this.opts.onRemoved();
    return ok;
  }
  place(type, x, y) {
    if (!this.building || !type || this.opts.remaining(type) <= 0) return false;
    const p = this._inWorld(x, y);
    if (!this._free(type, p)) { this.ghost = null; this.keyGhost = false; this.opts.onBlocked(); this.opts.onChange(); return null; }
    this.sim.addPlayerPart(type, p.x, p.y, this.opts.trayAngle(type));
    this.ghost = null; this.keyGhost = false;
    this.opts.onPlaced(type);
    this.select(this.sim.placed.length - 1);
    return true;
  }

  // ---- keyboard ----
  nudge(dx, dy) {
    if (!this.building) return false;
    const spec = this.selectedSpec;
    if (spec) {
      const p = this._inWorld(spec.x + dx * PLACE_GRID, spec.y + dy * PLACE_GRID);
      this.sim.movePlacedAt(this.selectedIdx, p.x, p.y);
      this.opts.onSelect(spec); this.opts.onEdited(); this.opts.onChange();
      return true;
    }
    const type = this.opts.getSelectedType();
    if (!type || this.opts.remaining(type) <= 0) return false;
    const g = this.ghost || { x: this.sim.level.world.w / 2, y: this.sim.level.world.h / 2 };
    const p = this._inWorld(g.x + dx * PLACE_GRID, g.y + dy * PLACE_GRID);
    this.ghost = { ...p, type, valid: this._free(type, p) }; this.keyGhost = true;
    this.opts.onChange();
    return true;
  }
  placeGhost() { return !!(this.keyGhost && this.ghost) && this.place(this.ghost.type, this.ghost.x, this.ghost.y); }

  // ---- dragging a tile out of the tray ----
  trayDrag(type, e) {
    const y = e.clientY - (e.pointerType === "touch" ? FINGER_LIFT : 0);
    if (!this._overCanvas(e.clientX, y)) { this.ghost = null; this.focus = null; this.opts.onChange(); return null; }
    const w = this._toWorld(e.clientX, y), finger = this._toWorld(e.clientX, e.clientY), m = this.opts.magnet?.(type);
    // In the first lesson the part clicks into the outline, whether the player aims with the part or the finger.
    const near = m && [w, finger].some((q) => Math.hypot(q.x - m.x, q.y - m.y) < LESSON_SNAP);
    const p = near ? { x: m.x, y: m.y } : this._inWorld(w.x, w.y);
    this.ghost = { ...p, type, valid: this._free(type, p) };
    this.focus = e.pointerType === "touch" ? { ...p, clientX: e.clientX } : null;
    this.opts.onChange();
    return p;
  }
  trayDrop(type, e) { const p = this.trayDrag(type, e); this.ghost = null; this.focus = null; this.opts.onChange(); const done = p ? this.place(type, p.x, p.y) : false; this.opts.onDropped(); return done; }

  // ---- helpers ----
  _toWorld(cx, cy) {
    const r = this.canvas.getBoundingClientRect();
    return screenToWorld((cx - r.left) * this.canvas.width / r.width, (cy - r.top) * this.canvas.height / r.height, this.opts.getTransform());
  }
  _inWorld(x, y) {
    const { w, h } = this.sim.level.world;
    return { x: snap(Math.max(0, Math.min(w, x)), PLACE_GRID), y: snap(Math.max(0, Math.min(h, y)), PLACE_GRID) };
  }
  _overCanvas(cx, cy) { const r = this.canvas.getBoundingClientRect(); return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom; }
  _pxToWorld(px) { return px * (this.canvas.width / this.canvas.clientWidth) / this.opts.getTransform().scale; }
  // Is there room for a part here? `spec`: the placed part that is being moved.
  // "turn": only once it has been turned a little.
  _free(type, p, spec = null) {
    if (!this.opts.solid()) return true;
    const a = spec ? spec.angle || 0 : this.opts.trayAngle(type);
    return !this.sim.blockedBy(makePart(type, { ...p, angle: a }, this.sim.level.rules || 1).bodies, spec) || (this.sim.fits(type, p.x, p.y, a, spec) && "turn");
  }
  _canPlace() { const t = this.opts.getSelectedType(); return !!t && this.opts.remaining(t) > 0; }
  _hit(w, pointerType) {
    const slop = this._canPlace() ? SLOP_PX.placing : pointerType === "touch" ? SLOP_PX.touch : SLOP_PX.mouse;
    return this.sim.placedAt(w.x, w.y, this._pxToWorld(slop));
  }
  _fingerAngle() { const [a, b] = [...this.pointers.values()]; return Math.atan2(b.y - a.y, b.x - a.x); }

  // ---- pointers ----
  _down(e) {
    if (!this.building || (e.pointerType === "mouse" && e.button !== 0)) return;
    try { this.canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    const w = this._toWorld(e.clientX, e.clientY);
    this.pointers.set(e.pointerId, w);
    if (this.pointers.size === 2) { this._startTwist(); return; }
    if (this.pointers.size > 2) return;
    if (this.turner.hit(w, KNOB_PX[e.pointerType === "touch" ? "touch" : "mouse"])) { this.drag = { mode: "turn" }; this.turner.start(w); this.canvas.style.cursor = "grabbing"; return; }
    const hit = this._hit(w, e.pointerType);
    if (hit >= 0) {
      const s = this.sim.placed[hit];
      this.drag = { mode: "part", idx: hit, dx: s.x - w.x, dy: s.y - w.y, from: { x: s.x, y: s.y }, cx: e.clientX, cy: e.clientY, moved: false, out: false };
      this.select(hit);
    } else {
      this.drag = { mode: "new", quiet: !!this.selectedSpec }; // quiet: this press only lets go of a part
      this.select(-1);
      this._showGhost(w, e);
    }
  }
  _showGhost(w, e) {
    const type = this.opts.getSelectedType();
    const p = this._inWorld(w.x, w.y);
    this.ghost = this._canPlace() ? { ...p, type, valid: this._free(type, p) } : null;
    this.keyGhost = false;
    this.focus = this.ghost && e.pointerType === "touch" ? { x: this.ghost.x, y: this.ghost.y, clientX: e.clientX } : null;
    this.opts.onChange();
  }
  _startTwist() {
    this.turner.finish(); this.turner.grab = null;
    if (this.drag && this.drag.mode === "part" && this.drag.moved) this.sim.movePlacedAt(this.drag.idx, this.drag.from.x, this.drag.from.y);
    this.drag = null; this.ghost = null; this.focus = null;
    const [a, b] = [...this.pointers.values()];
    let idx = this.sim.placedAt((a.x + b.x) / 2, (a.y + b.y) / 2, this._pxToWorld(40));
    if (idx < 0) idx = this.selectedIdx;
    const spec = this.sim.placed[idx];
    if (!spec || !isRotatable(spec.type)) { this.opts.onChange(); return; }
    this.twist = { idx, startAngle: spec.angle || 0, startFinger: this._fingerAngle() };
    this.select(idx);
  }
  _move(e) {
    if (!this.building) return;
    const w = this._toWorld(e.clientX, e.clientY);
    if (!this.pointers.has(e.pointerId)) {               // mouse passing over, no button down
      if (e.pointerType !== "mouse") return;
      if (this.turner.hit(w, KNOB_PX.mouse)) { this.canvas.style.cursor = "grab"; if (this.ghost) { this.ghost = null; this.opts.onChange(); } return; }
      const hit = this._hit(w, "mouse");
      this.canvas.style.cursor = hit >= 0 ? "grab" : this._canPlace() ? "crosshair" : "default";
      if (hit < 0) this._showGhost(w, e); else if (this.ghost) { this.ghost = null; this.opts.onChange(); }
      return;
    }
    this.pointers.set(e.pointerId, w);
    if (this.twist) {
      if (this.pointers.size < 2) return;
      this.sim.rotatePlacedAt(this.twist.idx, settle(this.twist.startAngle + this._fingerAngle() - this.twist.startFinger));
      this.opts.onSelect(this.selectedSpec); this.opts.onEdited(); this.opts.onChange();
      return;
    }
    const d = this.drag; if (!d) return;
    if (d.mode === "turn") { this.turner.drag(w); return; }
    if (d.mode === "new") { this._showGhost(w, e); return; }
    if (!d.moved && Math.hypot(e.clientX - d.cx, e.clientY - d.cy) < DRAG_PX) return;
    d.moved = true;
    this.canvas.style.cursor = "grabbing";
    d.out = !this._overCanvas(e.clientX, e.clientY);
    const p = this._inWorld(w.x + d.dx, w.y + d.dy), s = this.sim.placed[d.idx];
    if (p.x !== s.x || p.y !== s.y) { this.sim.movePlacedAt(d.idx, p.x, p.y); this.opts.onEdited(); }
    this.focus = e.pointerType === "touch" ? { x: p.x, y: p.y, clientX: e.clientX } : null;
    this.opts.onSelect(this.selectedSpec, d.out); this.opts.onChange();
  }
  _up(e) {
    const known = this.pointers.delete(e.pointerId);
    this.canvas.style.cursor = "";
    if (this.twist) { if (!this.pointers.size) { this.twist = null; this.turner.placeKnob(); } return; } // both fingers must lift first
    const d = this.drag; this.drag = null; this.focus = null;
    if (d && d.mode === "turn") { this.turner.end(); return; }
    if (!known || !d || !this.building) { this.ghost = null; return; }
    if (d.mode === "part") {
      const s = this.sim.placed[d.idx];
      if (d.moved && d.out) { this.deleteSelected(); return; }
      if (d.moved && !this._free(s.type, s, s)) { this.sim.movePlacedAt(d.idx, d.from.x, d.from.y); this.opts.onEdited(); this.opts.onBlocked(); } // back where it came from
      this.turner.placeKnob(); this.opts.onSelect(this.selectedSpec); this.opts.onChange();
      return;
    }
    this.ghost = null;
    if (!this._overCanvas(e.clientX, e.clientY)) { this.opts.onChange(); return; }
    const w = this._toWorld(e.clientX, e.clientY);
    if (this.place(this.opts.getSelectedType(), w.x, w.y) === false) { this.opts.onChange(); if (!d.quiet) this.opts.onNothingToPlace(); }
  }
  _cancel(e) {
    this.pointers.delete(e.pointerId);
    if (this.drag && this.drag.mode === "part" && this.drag.moved && this.building) this.sim.movePlacedAt(this.drag.idx, this.drag.from.x, this.drag.from.y);
    if (this.drag && this.drag.mode === "turn") this.turner.end();
    this.drag = null; this.ghost = null; this.focus = null;
    if (!this.pointers.size) this.twist = null;
    this.opts.onSelect(this.selectedSpec); this.opts.onChange();
  }
  destroy() { for (const k in this._on) this.canvas.removeEventListener(k, this._on[k]); this.canvas.removeEventListener("wheel", this._wheel); }
}
