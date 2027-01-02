// What part of the world the field shows. Ordinary levels always show all of it; the big
// machines look at one stage at a time, and follow the chain while it runs. Render-only.
const EASE_MS = 260;      // how quickly the view glides to a new place
const MAX_ZOOM = 1.15;    // CSS px per world unit at the closest

// The rect around some stages (x, y = their centres, like every part), with room for what stands just outside them.
export function stageRect(stages, pad = 46) {
  const x = Math.min(...stages.map(s => s.x - s.w / 2)) - pad, y = Math.min(...stages.map(s => s.y - s.h / 2)) - pad;
  return { x, y, w: Math.max(...stages.map(s => s.x + s.w / 2)) + pad - x, h: Math.max(...stages.map(s => s.y + s.h / 2)) + pad - y };
}

export class Camera {
  constructor() { this.world = { w: 1280, h: 720 }; this.size = { w: 1, h: 1, dpr: 1 }; this.rect = null; this.cur = null; }
  setWorld(world) { this.world = world; this.rect = null; this.cur = null; }
  setSize(w, h, dpr) { this.size = { w, h, dpr }; this.cur = null; }
  // `rect` = null shows the whole world. Returns true if that is a new place to look at.
  lookAt(rect, jump = false) {
    const same = JSON.stringify(rect) === JSON.stringify(this.rect);
    this.rect = rect; if (jump) this.cur = null;
    return !same;
  }
  // CSS px per world unit when the whole world is in view.
  get overviewScale() { return Math.min(this.size.w / this.world.w, this.size.h / this.world.h) / this.size.dpr; }
  _goal() {
    const { w: W, h: H } = this.world, { w, h, dpr } = this.size, r = this.rect || { x: 0, y: 0, w: W, h: H };
    const all = Math.min(w / W, h / H), scale = Math.max(all, Math.min(w / r.w, h / r.h, this.rect ? MAX_ZOOM * dpr : Infinity));
    const inside = (c, view, size) => view >= size ? size / 2 : Math.max(view / 2, Math.min(size - view / 2, c));
    return { scale, x: inside(r.x + r.w / 2, w / scale, W), y: inside(r.y + r.h / 2, h / scale, H) };
  }
  // Move towards the goal; returns true while the picture is still changing.
  update(dt, jump = false) {
    const g = this._goal(), c = this.cur;
    if (!c || jump) { const moved = !c || c.x !== g.x || c.y !== g.y || c.scale !== g.scale; this.cur = g; return moved; }
    if (c.x === g.x && c.y === g.y && c.scale === g.scale) return false;
    const k = 1 - Math.exp(-dt / EASE_MS);
    const near = Math.abs(g.x - c.x) + Math.abs(g.y - c.y) < 0.6 && Math.abs(g.scale / c.scale - 1) < 0.002;
    this.cur = near ? g : { x: c.x + (g.x - c.x) * k, y: c.y + (g.y - c.y) * k, scale: c.scale * Math.pow(g.scale / c.scale, k) };
    return true;
  }
  get transform() { const c = this.cur || this._goal(); return { scale: c.scale, ox: this.size.w / 2 - c.x * c.scale, oy: this.size.h / 2 - c.y * c.scale }; }
}
