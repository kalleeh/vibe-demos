// contraption-lab/js/editor.js
// Level editor: put parts on the field, fill the player's tray, test by really playing
// (main.js runs the draft at #/test), publish.

import { validateLevel, serializeLevel, cloneLevel } from "./level.js";
import { screenToWorld, worldToScreen, snap, pickPart, pointInRect, PLACE_GRID } from "./geom.js";
import { Turner, holdButton } from "./turn.js";
import { sfx } from "./sound.js";
import { Sim, STEP_MS } from "./engine.js";
import { drawWorld, resizeCanvas } from "./render.js";
import { tokens } from "./theme.js";
import { PARTS, PALETTE_TYPES, FLIPS, makePart } from "./parts.js";
import { fillIcon } from "./part-icons.js";
import { publishLevel, user } from "./cloud.js";

const DRAFT_KEY = "cl.draft";
const UNDO_MAX = 40;
// Parts whose length can change: [spec field, default, smallest, largest].
const SIZES = {
  wall: ["w", 120], ramp: ["w", 160], conveyor: ["w", 160], seesaw: ["w", 180], trampoline: ["w", 120], pipe: ["w", 160],
  platform: ["w", 200], ice: ["w", 160], sticky: ["w", 120], accelerator: ["w", 90], mirror: ["w", 140], pinwheel: ["w", 110],
  oneway: ["w", 110], gate: ["h", 140], spring: ["h", 60],
};
const MIN_SIZE = 40, MAX_SIZE = 1280;
const HAS_END = { rope: [0, 160], zipline: [320, 160] }; // second end, relative to the first, for a new one
const labelOf = (type) => PARTS[type].label;

// Can this level be published?
export function canPublish(level, solvedInTest) {
  const val = validateLevel(level);
  return val.ok && solvedInTest === true && Array.isArray(level.inventory) && level.inventory.length > 0;
}

// A new level starts with the ball the goal refers to, so it can be solved in principle
// from the first part on.
export function emptyLevel() {
  return {
    schema: 1, rules: 2,
    world: { w: 1280, h: 720, gravity: 1 },
    goal: { type: "dwell", object: "ball", zone: { x: 1040, y: 560, w: 160, h: 140 }, ms: 500 },
    fixed: [],
    start: [{ type: "ball", x: 200, y: 160, tag: "ball" }],
    inventory: [],
  };
}

// Level without the editor's own notes.
export function stripLevel(level) {
  const c = cloneLevel(level);
  delete c._solvedInTest;
  return c;
}

// A saved draft as an editable level, or null if it cannot be drawn at all. Half-finished
// drafts (one portal, a button without a gate) are kept: that is work in progress.
export function openDraft(json) {
  try {
    const d = JSON.parse(json), e = emptyLevel();
    const ok = (s) => s && PARTS[s.type] && Number.isFinite(s.x) && Number.isFinite(s.y);
    const level = { ...e, ...d, fixed: (d.fixed || []).filter(ok), start: (d.start || []).filter(ok), inventory: (d.inventory || []).filter(i => i && PARTS[i.type] && i.count > 0) };
    if (!level.start.some(s => s.tag === "ball")) level.start.push(e.start[0]);
    new Sim(level);
    return level;
  } catch { return null; }
}

// What still stands between this level and being played by others, in plain words, or null.
export function nextStep(level) {
  const all = [...level.fixed, ...level.start], gates = all.filter(s => s.type === "gate").map(s => s.id);
  const portals = all.filter(s => s.type === "portal");
  if (portals.some(p => portals.filter(o => o.link === p.link).length !== 2)) return "Portals work in pairs. Add a second one.";
  const lonely = all.find(s => (s.type === "button" || s.type === "solar" || (s.type === "laser" && s.gate)) && !gates.includes(s.gate));
  if (lonely) return `The ${labelOf(lonely.type).toLowerCase()} needs a gate to open.`;
  if (!all.length || all.length === 1) return "Drag parts onto the field. The ball and the target can be moved too.";
  if (!level.inventory.length) return "Now open the Tray and choose the parts the player gets.";
  const v = validateLevel(level);
  return v.ok ? null : `This level cannot be used: ${v.reason}.`;
}

// Does the level win with no parts placed?
export function solvesItself(level) {
  const sim = new Sim(stripLevel(level)); sim.run();
  while (sim.state === "running") sim.step(STEP_MS);
  return sim.state === "won";
}

// Give a new spec the ids that tie gates to buttons and solar panels, and portals to each other.
export function linkUp(level, spec) {
  const all = [...level.fixed, ...level.start], free = (p, used) => { let n = 1; while (used.includes(p + n)) n++; return p + n; };
  if (spec.type === "portal") {
    const half = all.find(s => s.type === "portal" && all.filter(o => o.type === "portal" && o.link === s.link).length === 1);
    spec.link = half ? half.link : free("p", all.filter(s => s.type === "portal").map(s => s.link));
  }
  const gates = all.filter(s => s.type === "gate"), switches = all.filter(s => s.type === "button" || s.type === "solar" || (s.type === "laser" && s.gate));
  if (spec.type === "gate") {
    const waiting = switches.find(s => !gates.some(g => g.id === s.gate));
    spec.id = free("g", gates.map(g => g.id).concat(waiting ? [] : switches.map(s => s.gate)));
    if (waiting) waiting.gate = spec.id;
  }
  if (spec.type === "button" || spec.type === "solar") {
    const gate = gates.find(g => !switches.some(s => s.gate === g.id)) || gates[gates.length - 1];
    spec.gate = gate ? gate.id : free("g", gates.map(g => g.id));
  }
  return spec;
}

const canTurn = (type) => { try { return Math.abs(makePart(type, { x: 0, y: 0, angle: 0.5 }).bodies[0].angle - 0.5) < 1e-6; } catch { return false; } };
const $ = (id) => document.getElementById(id);

export class Editor {
  constructor(canvas, { onPublished, onTest }) {
    this.canvas = canvas; this.onPublished = onPublished; this.onTest = onTest;
    this.level = null; this.sim = null;
    this.tab = "build";        // "build" | "tray"
    this.sel = null;           // the selected spec, or "goal"
    this.drag = null;          // {what, dx, dy, moved, end}
    this.undoStack = [];
    this.note = null;          // one-off message in the status line, until the next change
    this.mounted = false;
    this.turner = new Turner({
      part: () => { const s = this.sel; return s && s !== "goal" && canTurn(s.type) ? { flip: FLIPS.has(s.type), angle: s.angle || 0, bodies: this.parts[this._specs().indexOf(s)] || [] } : null; },
      apply: (a) => { if (this.sel.angle === a) return; if (!this._turning) { this._turning = true; this._before(); } this.sel.angle = a; this._changed(); },
      view: () => ({ transform: this.transform, css: canvas.clientWidth / canvas.width || 1 }),
      size: () => ({ w: canvas.clientWidth, h: canvas.clientHeight }),
      onTick: () => sfx("turn"),
    });
  }

  mount() {
    this.level = this.level || openDraft(localStorage.getItem(DRAFT_KEY)) || emptyLevel();
    this.mounted = true; this.sel = null; this.drag = null; this.note = null;
    if (!this._wired) { this._wired = true; this._wire(); }
    this._changed(false);
    let last = 0;
    const loop = (now) => {
      if (!this.mounted) return;
      const t = this.turner; t.update(last && now ? now - last : 16, window.matchMedia("(prefers-reduced-motion: reduce)").matches); last = now;
      if (this._turning && !t.turning && !t.held && t.goal == null) this._turning = false; // one turn, one Undo
      this._draw(); this._raf = requestAnimationFrame(loop); };
    this._raf = requestAnimationFrame(loop);
  }
  unmount() { this.mounted = false; cancelAnimationFrame(this._raf); this._save(); }

  // ---- used by main.js ----
  draft() { return stripLevel(this.level); }
  // Called when the draft has been won in the test. Returns what is wrong with it, or null.
  markSolved(used) {
    if (!used || solvesItself(this.level)) return "It also works with no parts, so there is nothing to solve. Change it and test again.";
    this.level._solvedInTest = true;
    return null;
  }

  // ---- state ----
  _specs() { return [...this.level.fixed, ...this.level.start]; }
  _save() { clearTimeout(this._saveTimer); try { localStorage.setItem(DRAFT_KEY, serializeLevel(this.level)); } catch { /* storage full or blocked */ } }
  // Remember the level as it is now, before changing it. A level that has been edited has
  // to be solved again before it can be published.
  _before() {
    this.undoStack.push(JSON.stringify(stripLevel(this.level))); if (this.undoStack.length > UNDO_MAX) this.undoStack.shift();
    delete this.level._solvedInTest; this.note = null;
  }
  _changed(save = true) {
    this.sim = new Sim(this.level); this.sim.aimLasers();
    this.parts = this._specs().map(s => makePart(s.type, s, this.level.rules || 1).bodies);
    if (save) { clearTimeout(this._saveTimer); this._saveTimer = setTimeout(() => this._save(), 400); }
    this._syncUI();
  }
  undo() {
    this.turner.reset(); this._turning = false;
    const prev = this.undoStack.pop(); if (!prev) return;
    this.level = JSON.parse(prev); this.sel = null; this.note = null; this._changed();
  }
  clear() { this._before(); this.level = emptyLevel(); this.sel = null; this.note = "Cleared. Undo brings it back."; this._changed(); }
  select(what) { const was = this.sel; this.turner.finish(); this._turning = false; this.sel = what; if (this.transform) this.turner.placeKnob(what !== was); this._syncUI(); }

  add(type, x, y) {
    this._before();
    const spec = linkUp(this.level, { type, ...this._inWorld(x, y) });
    if (type === "conveyor") spec.follow = true; // turned right round, it pushes the other way
    if (HAS_END[type]) { const [dx, dy] = HAS_END[type]; spec.x2 = spec.x + dx; spec.y2 = spec.y + dy; }
    const own = makePart(type, { x: 0, y: 0 }).bodies[0].angle; if (own) spec.angle = own;
    (PARTS[type].fixedByDefault ? this.level.fixed : this.level.start).push(spec);
    this.sel = spec; this._changed();
  }
  // A clicked tile lands in the middle of the field, or next to what is already there.
  addInMiddle(type) {
    let x = 640, y = 320;
    while (y < 640 && this._specs().some(s => Math.hypot(s.x - x, s.y - y) < 40)) { x += 40; y += 40; }
    this.add(type, x, y);
  }
  move(what, x, y) {
    const t = what === "goal" ? this.level.goal.zone : what, p = this._inWorld(x, y);
    if (p.x === t.x && p.y === t.y) return false;
    if (t.x2 != null) { t.x2 += p.x - t.x; t.y2 += p.y - t.y; }
    t.x = p.x; t.y = p.y;
    return true;
  }
  turn(dir, hold = false) { return hold ? this.turner.hold(dir) : this.turner.step(dir); }
  // The goal ball is rubber or steel; only steel is pulled by magnets.
  steel() { const s = this.sel; if (!s || s.type !== "ball") return; this._before(); if (s.steel) delete s.steel; else s.steel = true; this._changed(); }
  resize(steps) {
    const s = this.sel; if (!s) return;
    if (s === "goal") { this._before(); const z = this.level.goal.zone; for (const k of ["w", "h"]) z[k] = Math.max(80, Math.min(400, z[k] + steps * 20)); this._changed(); return; }
    const size = SIZES[s.type]; if (!size) return;
    this._before(); s[size[0]] = Math.max(MIN_SIZE, Math.min(MAX_SIZE, (s[size[0]] || size[1]) + steps * 20)); this._changed();
  }
  remove() {
    this.turner.reset();
    const s = this.sel; if (!s || s === "goal" || s.tag === "ball") return;
    this._before();
    for (const list of [this.level.fixed, this.level.start]) { const i = list.indexOf(s); if (i >= 0) list.splice(i, 1); }
    this.sel = null; this._changed();
  }
  // A switch with several gates around: step through which one it opens.
  relink() {
    const s = this.sel, gates = this._specs().filter(g => g.type === "gate"); if (!s || !s.gate || gates.length < 2) return;
    this._before(); s.gate = gates[(gates.findIndex(g => g.id === s.gate) + 1) % gates.length].id; this._changed();
  }
  give(type, n) {
    this._before();
    const inv = this.level.inventory, e = inv.find(i => i.type === type);
    if (!e) inv.push({ type, count: 1 });
    else if (e.count + n <= 0) inv.splice(inv.indexOf(e), 1);
    else e.count = Math.min(9, e.count + n);
    this._changed();
  }

  // ---- pointer and keys ----
  _inWorld(x, y) { const { w, h } = this.level.world; return { x: snap(Math.max(0, Math.min(w, x)), PLACE_GRID), y: snap(Math.max(0, Math.min(h, y)), PLACE_GRID) }; }
  _toWorld(e) {
    const r = this.canvas.getBoundingClientRect();
    return screenToWorld((e.clientX - r.left) * this.canvas.width / r.width, (e.clientY - r.top) * this.canvas.height / r.height, this.transform);
  }
  _overCanvas(e) { const r = this.canvas.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }
  _down(e) {
    if (e.pointerType === "mouse" && e.button !== 0 || this.drag) return;
    try { this.canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    const w = this._toWorld(e), slop = (e.pointerType === "touch" ? 16 : 8) * (this.canvas.width / this.canvas.clientWidth) / this.transform.scale;
    const s = this.sel;
    if (this.turner.hit(w, e.pointerType === "touch" ? 30 : 20)) { this.turner.start(w); this.drag = { turn: true }; return; }
    if (s && s.x2 != null && Math.hypot(w.x - s.x2, w.y - s.y2) < 14 + slop) { this.drag = { what: s, end: true }; return; }
    const i = pickPart(w.x, w.y, this.parts, slop), z = this.level.goal.zone;
    const what = i >= 0 ? this._specs()[i] : pointInRect(w.x, w.y, { x: z.x - z.w / 2, y: z.y - z.h / 2, w: z.w, h: z.h }) ? "goal" : null;
    this.select(what);
    if (what) { const t = what === "goal" ? z : what; this.drag = { what, dx: t.x - w.x, dy: t.y - w.y, cx: e.clientX, cy: e.clientY }; }
  }
  _moveTo(e) {
    const d = this.drag; if (!d) return;
    if (d.turn) { this.turner.drag(this._toWorld(e)); return; }
    if (!d.moved && !d.end && Math.hypot(e.clientX - d.cx, e.clientY - d.cy) < 6) return;
    if (!d.moved) { d.moved = true; this._before(); }
    const w = this._toWorld(e);
    if (d.end) { const p = this._inWorld(w.x, w.y); d.what.x2 = p.x; d.what.y2 = p.y; }
    else this.move(d.what, w.x + d.dx, w.y + d.dy);
    this._changed();
  }
  _key(e) {
    if (!this.mounted || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]") || ["INPUT", "SELECT"].includes(e.target.tagName)) return;
    const arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], s = this.sel;
    if (e.key === "." || e.key === ",") {
      const all = [...this._specs(), "goal"]; this.select(all[(all.indexOf(s) + (e.key === "." ? 1 : all.length - 1) + all.length) % all.length]);
    }
    else if (!s) return;
    else if (arrow) { const t = s === "goal" ? this.level.goal.zone : s, k = PLACE_GRID * (e.shiftKey ? 5 : 1); this._before(); this.move(s, t.x + arrow[0] * k, t.y + arrow[1] * k); this._changed(); }
    else if (e.key === "r" || e.key === "]") { if (!e.repeat) this.turn(1, true); }
    else if (e.key === "R" || e.key === "[") { if (!e.repeat) this.turn(-1, true); }
    else if (e.key === "+" || e.key === "=") this.resize(1);
    else if (e.key === "-") this.resize(-1);
    else if (e.key === "Delete" || e.key === "Backspace") this.remove();
    else if (e.key === "Escape") this.select(null);
    else return;
    e.preventDefault();
  }

  // ---- interface ----
  _wire() {
    const c = this.canvas;
    c.addEventListener("pointerdown", e => this._down(e));
    c.addEventListener("pointermove", e => this._moveTo(e));
    for (const ev of ["pointerup", "pointercancel"]) c.addEventListener(ev, () => { if (this.drag && this.drag.turn) this.turner.end(); else if (this.drag && this.drag.moved) this.turner.placeKnob(); this.drag = null; });
    c.addEventListener("wheel", e => { if (!e.ctrlKey && this.turner.wheel(e.deltaY * (e.deltaMode ? 30 : 1))) e.preventDefault(); }, { passive: false });
    window.addEventListener("keyup", e => { if (["r", "R", "[", "]"].includes(e.key)) this.turner.release(); });
    window.addEventListener("blur", () => this.turner.release());
    window.addEventListener("keydown", e => this._key(e));
    const on = (id, fn) => { $(id).onclick = fn; };
    on("edTabBuild", () => { this.tab = "build"; this._syncUI(); });
    on("edTabTray", () => { this.tab = "tray"; this._syncUI(); });
    holdButton($("edRotL"), (hold) => this.turn(-1, hold), () => this.turner.release()); holdButton($("edRotR"), (hold) => this.turn(1, hold), () => this.turner.release());
    on("edSteel", () => this.steel());
    on("edShort", () => this.resize(-1)); on("edLong", () => this.resize(1));
    on("edDel", () => this.remove()); on("edLink", () => this.relink());
    on("edUndo", () => this.undo()); on("edClear", () => this.clear());
    on("testBtn", () => {
      const step = nextStep(this.level);
      if (step) { this.note = step; if (!this.level.inventory.length) this.tab = "tray"; this._syncUI(); return; }
      this.onTest();
    });
    on("publishBtn", () => {
      const why = nextStep(this.level) || (this.level._solvedInTest ? null : "Solve the level yourself first: press Test.");
      if (why) { this.note = why; this._syncUI(); return; }
      $("publishError").hidden = true; $("publishDlg").showModal();
    });
    $("publishDlg").querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); this._publish($("publishTitle").value.trim()); });
  }

  async _publish(title) {
    const err = (text) => { $("publishError").textContent = text; $("publishError").hidden = false; };
    if (!title) return err("Give the level a name.");
    if (!user()) return err("Sign in first, with the button at the top. Your level stays here.");
    if (!canPublish(this.level, this.level._solvedInTest)) return err("Test the level again before you publish it.");
    $("publishGo").disabled = true;
    let result;
    try { result = await publishLevel({ title, data: stripLevel(this.level) }); } catch (e) { result = { ok: false, error: e && e.message }; }
    $("publishGo").disabled = false;
    if (!result.ok) return err(`It was not published: ${result.error || "no connection"}. Your level is still here.`);
    $("publishDlg").close(); this.onPublished(result.id);
  }

  _tile(type, badge, label) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "parttile"; b.dataset.type = type; b.setAttribute("aria-label", label);
    const thumb = document.createElement("span"); thumb.className = "ptthumb";
    fillIcon(thumb, type);
    const name = document.createElement("span"); name.className = "ptname"; name.textContent = labelOf(type);
    b.append(thumb, name);
    if (badge) { const s = document.createElement("span"); s.className = "ptbadge"; s.textContent = badge; b.append(s); }
    return b;
  }
  _buildPalette() {
    const pal = $("editorPalette"); pal.innerHTML = ""; pal.classList.toggle("many", this.tab === "build");
    if (this.tab === "build") {
      for (const type of PALETTE_TYPES) {
        const b = this._tile(type, "", `Add to the field: ${labelOf(type)}`);
        let start = null, out = false;
        // Sideways out of the scrolling list, or any way with a mouse: drag onto the field.
        b.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse" && e.button !== 0) return; start = { x: e.clientX, y: e.clientY }; out = false; try { b.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } });
        b.addEventListener("pointermove", (e) => {
          if (!start || (!out && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8)) return;
          out = true;
          this.ghost = this._overCanvas(e) ? { type, ...this._inWorld(...Object.values(this._toWorld(e))) } : null;
        });
        b.addEventListener("pointerup", () => { if (start && out && this.ghost) this.add(type, this.ghost.x, this.ghost.y); start = null; this.ghost = null; });
        b.addEventListener("pointercancel", () => { start = null; this.ghost = null; });
        b.addEventListener("click", () => { if (out) { out = false; return; } this.addInMiddle(type); });
        pal.append(b);
      }
      return;
    }
    for (const { type, count } of this.level.inventory) {
      const row = document.createElement("div"); row.className = "trayrow";
      const icon = document.createElement("span"); icon.className = "ptthumb"; fillIcon(icon, type);
      const name = document.createElement("span"); name.className = "nm"; name.textContent = labelOf(type);
      const btn = (text, label, n) => { const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.setAttribute("aria-label", label); b.onclick = () => this.give(type, n); return b; };
      const num = document.createElement("b"); num.textContent = count;
      row.append(icon, name, btn("−", `One ${labelOf(type)} less`, -1), num, btn("+", `One ${labelOf(type)} more`, 1));
      pal.append(row);
    }
    const head = document.createElement("p"); head.className = "trayhint"; head.textContent = this.level.inventory.length ? "Add more" : "Choose the parts the player gets";
    pal.append(head);
    for (const type of PALETTE_TYPES.filter(t => PARTS[t].movable && !this.level.inventory.some(i => i.type === t))) {
      const b = this._tile(type, "", `Add to the tray: ${labelOf(type)}`); b.onclick = () => this.give(type, 1); pal.append(b);
    }
  }
  _syncUI() {
    const key = this.tab + (this.tab === "tray" ? JSON.stringify(this.level.inventory) : "") + document.documentElement.dataset.theme;
    if (this._palKey !== key) { const top = this._palKey && this._palKey.slice(0, 4) === key.slice(0, 4) ? $("editorPalette").scrollTop : 0; this._palKey = key; this._buildPalette(); $("editorPalette").scrollTop = top; }
    const n = this.level.inventory.reduce((a, i) => a + i.count, 0);
    for (const [id, tab] of [["edTabBuild", "build"], ["edTabTray", "tray"]]) { $(id).classList.toggle("active", this.tab === tab); $(id).setAttribute("aria-pressed", this.tab === tab); }
    $("edTabTray").textContent = `Tray${n ? ` (${n})` : ""}`;
    const step = nextStep(this.level);
    const text = this.note || step || (this.level._solvedInTest ? "Solved. You can publish it." : "Press Test and solve it yourself.");
    if ($("edStatus").textContent !== text) $("edStatus").textContent = text;
    $("edStatus").classList.toggle("tip", !!this.note);
    $("edUndo").disabled = !this.undoStack.length;
    $("publishBtn").classList.toggle("ready", !step && !!this.level._solvedInTest);
    const s = this.sel, goal = s === "goal", ctl = $("edCtl");
    ctl.hidden = !s;
    if (!s) return;
    $("edRotL").hidden = $("edRotR").hidden = goal || !canTurn(s.type);
    $("edShort").hidden = $("edLong").hidden = !goal && !SIZES[s.type];
    $("edDel").hidden = goal || s.tag === "ball";
    $("edLink").hidden = goal || !s.gate || this._specs().filter(g => g.type === "gate").length < 2;
    $("edSteel").hidden = s.type !== "ball"; $("edSteel").textContent = s.steel ? "Make it rubber" : "Make it steel";
    ctl.hidden = [...ctl.children].every(b => b.hidden);
    this._placeCtl();
  }
  _placeCtl() {
    const ctl = $("edCtl"); if (ctl.hidden || !this.transform || !this.sel) return;
    const css = this.canvas.clientWidth / this.canvas.width || 1, z = this.level.goal.zone;
    const bodies = this.sel === "goal" ? null : this.parts[this._specs().indexOf(this.sel)];
    const lo = bodies ? Math.min(...bodies.map(b => b.bounds.min.y)) : z.y - z.h / 2, hi = bodies ? Math.max(...bodies.map(b => b.bounds.max.y)) : z.y + z.h / 2;
    const y = (wy) => worldToScreen(0, wy, this.transform).y * css, H = 44, gap = 14, half = ctl.offsetWidth / 2;
    let top = y(hi) + gap; if (top + H > this.canvas.clientHeight - 4) top = y(lo) - gap - H;
    const ring = this.turner.ring(); if (ring) top = ring.below ? ring.cy + ring.R + gap : ring.cy - ring.R - gap - H;
    ctl.style.top = `${Math.max(4, Math.min(this.canvas.clientHeight - H - 4, top))}px`;
    ctl.style.left = `${Math.max(half + 4, Math.min(this.canvas.clientWidth - half - 4, worldToScreen(this.sel === "goal" ? z.x : this.sel.x, 0, this.transform).x * css))}px`;
  }

  _draw() {
    const c = this.canvas, size = c.clientWidth + "x" + c.clientHeight; if (!c.clientWidth) return;
    if (this._size !== size || !this.transform) { this._size = size; this.transform = resizeCanvas(c, this.level.world).transform; this._placeCtl(); }
    const ctx = c.getContext("2d"), theme = tokens(), t = this.transform, s = this.sel;
    const ghost = this.ghost && { bodies: makePart(this.ghost.type, { ...this.ghost }, this.level.rules || 1).bodies, valid: true };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    drawWorld(ctx, this.sim, t, theme, { themeId: document.documentElement.dataset.theme, now: performance.now(), running: false, reducedMotion: reduced, ghost, ring: this.drag && this.drag.moved ? null : this.turner.ring(),
      selectedBodies: s && s !== "goal" ? this.parts[this._specs().indexOf(s)] : null });
    ctx.strokeStyle = ctx.fillStyle = theme.accent; ctx.lineWidth = Math.max(2, 3 * t.scale);
    if (s === "goal") { const z = this.level.goal.zone, p = worldToScreen(z.x - z.w / 2, z.y - z.h / 2, t); ctx.strokeRect(p.x, p.y, z.w * t.scale, z.h * t.scale); }
    if (s && s.x2 != null) { const p = worldToScreen(s.x2, s.y2, t); ctx.beginPath(); ctx.arc(p.x, p.y, 12 * t.scale, 0, Math.PI * 2); ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke(); }
  }
}
