import { OFFICIAL_LEVELS, PRACTICE_LEVELS } from "./levels/official.js";
import { LAB_LEVELS } from "./levels/lab.js";
import { Sim, isRotatable, MAX_RUN_MS } from "./engine.js";
import { Camera, stageRect } from "./camera.js";
import { drawWorld, resizeCanvas } from "./render.js";
import { worldToScreen, fitTransform } from "./geom.js";
import { tokens, applyTheme, pickTheme, loadTheme, THEMES } from "./theme.js";
import { clearWorkshopPictures } from "./workshop-art.js";
import { PARTS, FLIPS, makePart } from "./parts.js";
import { PlacementController, trayAngle } from "./input.js";
import { holdButton } from "./turn.js";
import { recordSolve, isSolved, isOpen, seenParts, markSeen, getProgress } from "./progress.js";
import { init as cloudInit, cloud, user as cloudUser, pushProgress, pullProgress, leaderboard } from "./cloud.js";
import { mountAccountUI, setIndicator } from "./auth-ui.js";
import { preloadSprites, resolveSprite } from "./sprites.js";
import { fillIcon } from "./part-icons.js";
import { sfx, setMuted, isMuted } from "./sound.js";
import { Fx, impactIntensity } from "./fx.js";
import { hasShow, showOf, askOf, didOf, stageStep } from "./learn.js";
import { cordsOf } from "./power.js";
import { oneHand } from "./touch.js";

// optional self-test
if (new URLSearchParams(location.search).has("test")) {
  import("./level.test.js").then(async m => {
    const cloudMod = await import("./cloud.test.js");
    const spriteMod = await import("./sprites.test.js");
    const editorMod = await import("./editor.test.js");
    const soundMod = await import("./sound.test.js");
    const fxMod = await import("./fx.test.js");
    m.runTests([ ...(await m.levelCases()), ...(await m.officialCases()), ...(await m.progressCases()),
                 ...(await m.progressShapeCases()), ...(await cloudMod.cloudCases()), ...(await spriteMod.spriteCases()),
                 ...(await m.trackCCases()), ...(await m.trackCEngineCases()), ...(await editorMod.editorCases()),
                 ...(await soundMod.soundCases()), ...(await fxMod.fxCases()), ...(await m.newPartsCases()), ...(await m.newPartsDCases()),
                 ...(await m.newPartsECases()),
                 ...(await m.geomRayCases()), ...(await m.buttonGateCases()), ...(await m.portalCases()), ...(await m.playCases()), ...(await m.causeCases()) ]);
  });
}

// Practice levels: the one-part puzzles of the first edition.
// Lab levels: one small puzzle per special mechanic (
// saw, one-way, zipline, laser+mirror, cheese+mouse, outlet+motor, cannon, vacuum,
// scissors). Playable from the "Lab" band of the level menu; deliberately NOT part
// of the 20-level official arc (no "Next" chaining, no level number).
const ALL_LEVELS = [...OFFICIAL_LEVELS, ...PRACTICE_LEVELS, ...LAB_LEVELS];

const $ = (id) => document.getElementById(id);
const canvas = $("stage");
const ctx = canvas.getContext("2d");
let blocked = [], notice = null;           // placed parts that are stuck in something; a line that is shown for a moment
let transform, sim, controller, selected = null, remaining = {}, current = null;
let mode = "official";        // "official" | "lab" | "community" | "test" (a draft from the editor)
let trail = [], lastTrail = null; // ball path of the running try / of the last failed one
let fails = 0;                // failed tries since the level was opened
let hintStep = 0;             // 0 = none, 1 = a question, 2 = the answer, 3 = the answer + outline
let chain = [];               // what caused what in this run: [{type, what}], for the win card
let plugged = -1;             // cords that are in an outlet (-1: not counted yet), for the click
// Levels made of stages (the big machines): which stage is looked at (-1 = all of them), where
// the last try stopped, whether the view follows the chain, and a second look at a win.
let viewStage = -1, stoppedAt = -1, follow = true, replaying = false, lastWin = null, timers = [];
const camera = new Camera();
let undoClear = null;         // parts taken away by Clear, until the next change
const fx = new Fx({ reducedMotion: false }); // reducedMotion synced below

let editorInstance = null;
const screens = { editor: $("editorScreen"), browse: $("browseScreen") };
const playParts = [document.querySelector(".stagewrap"), document.querySelector(".dock"), document.querySelector(".objective")];
const onPlayScreen = () => document.body.dataset.screen === "play";
const say = (text) => { $("sayer").textContent = text; };
const labelOf = (type) => (PARTS[type] ? PARTS[type].label : type);

function fillThemeSelect() {
  const sel = $("themeSel");
  sel.innerHTML = THEMES.map(t=>`<option value="${t.id}">${t.label}</option>`).join("");
  sel.value = loadTheme();
  sel.onchange = () => pickTheme(sel.value);
}

// ---------------------------------------------------------------- parts tray
// remaining[] is DERIVED from sim.placed — the sim is the single source of truth.
function recomputeRemaining() {
  remaining = {};
  current.inventory.forEach(i => remaining[i.type] = (remaining[i.type] || 0) + i.count);
  sim.placed.forEach(s => { if (s.type in remaining) remaining[s.type]--; });
}
// A part is only chosen when the player taps it in the tray, and only for one placement:
// a press on the field never brings up a part nobody asked for.
function dropSelection() { if (!(remaining[selected] > 0)) selected = null; }
function setSelected(type) {
  selected = type;
  for (const c of $("palette").children) { c.classList.toggle("sel", c.dataset.type === type); c.setAttribute("aria-pressed", c.dataset.type === type); }
}
function buildPalette() {
  recomputeRemaining(); dropSelection();
  const pal = $("palette");
  const focused = document.activeElement && pal.contains(document.activeElement) ? document.activeElement.dataset.type : null;
  pal.innerHTML = "";
  pal.classList.toggle("many", current.inventory.length > (stagesOf().length ? 6 : 9));
  for (const inv of current.inventory) {
    const left = remaining[inv.type];
    const b = document.createElement("button");
    b.type = "button"; b.className = "parttile"; b.dataset.type = inv.type;
    b.disabled = left <= 0;
    b.title = labelOf(inv.type);
    b.setAttribute("aria-label", `${labelOf(inv.type)}, ${left} left`);
    const thumb = document.createElement("span"); thumb.className = "ptthumb";
    if (!fillIcon(thumb, inv.type)) thumb.textContent = labelOf(inv.type).slice(0, 2);
    const name = document.createElement("span"); name.className = "ptname"; name.textContent = labelOf(inv.type);
    const badge = document.createElement("span"); badge.className = "ptbadge"; badge.textContent = `×${left}`;
    b.append(thumb, name, badge);
    if (hasShow(inv.type)) { const q = document.createElement("span"); q.className = "ptq"; q.textContent = "?"; q.title = "How does it work?"; b.append(q); }
    wireTile(b, inv.type);
    pal.appendChild(b);
  }
  setSelected(selected);
  if (focused) { const t = [...pal.children].find(c => c.dataset.type === focused && !c.disabled); (t || canvas).focus(); }
  syncButtons(); syncGuide();
}
// A swipe along the tray scrolls it, with a little run-out; anything steeper takes the part out.
function trayScroll(e) {
  const pal = $("palette"), across = pal.scrollWidth > pal.clientWidth + 1, prop = across ? "scrollLeft" : "scrollTop";
  return { pal, across, prop, last: across ? e.clientX : e.clientY, v: 0, t: e.timeStamp,
    move(ev) { const p = across ? ev.clientX : ev.clientY, d = this.last - p; pal[prop] += d; this.v = 0.6 * this.v + 0.4 * d / Math.max(1, ev.timeStamp - this.t); this.last = p; this.t = ev.timeStamp; },
    end() { let v = reducedMotion ? 0 : this.v, t = performance.now(); const go = (n) => { pal[prop] += v * (n - t); v *= Math.exp((t - n) / 180); t = n; if (Math.abs(v) > 0.03) requestAnimationFrame(go); }; requestAnimationFrame(go); } };
}
// A tile works both ways: click it and then the field, or drag it straight out.
let trayHold = null;                      // the finger that drags a part out of the tray
function wireTile(b, type) {
  let start = null, dragging = false, scroll = null, lastAt = null, asked = false; // asked: pressed on the "?"
  b.addEventListener("pointerdown", (e) => {
    if (b.disabled || sim.state !== "build" || (e.pointerType === "mouse" && e.button !== 0)) return;
    hideHand(); start = { x: e.clientX, y: e.clientY }; dragging = false; scroll = null; asked = !!e.target.closest(".ptq");
    try { b.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
  });
  b.addEventListener("pointermove", (e) => {
    if (!start) return;
    if (scroll) { scroll.move(e); return; }
    if (!dragging && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8) return;
    if (!dragging && e.pointerType === "touch") {
      const s = trayScroll(e), dx = Math.abs(e.clientX - start.x), dy = Math.abs(e.clientY - start.y);
      if ((s.across ? dx > 2 * dy : dy > 2 * dx) && (s.across || s.pal.scrollHeight > s.pal.clientHeight + 1)) { scroll = s; return; }
    }
    if (!dragging) { dragging = true; trayHold = e.pointerId; controller.letGo(); setSelected(type); controller.select(-1); }
    lastAt = { clientX: e.clientX, clientY: e.clientY, pointerType: e.pointerType }; controller.trayDrag(type, e);
  });
  b.addEventListener("pointerup", (e) => { trayHold = null; if (scroll) scroll.end(); else if (start && dragging) controller.trayDrop(type, e); start = null; });
  b.addEventListener("pointercancel", () => { // the system took the touch away: drop the part where it was held
    const held = dragging && lastAt; trayHold = null; start = null; dragging = false; if (held) controller.trayDrop(type, held);
  });
  b.addEventListener("click", (e) => {
    if (dragging || scroll) { dragging = false; scroll = null; return; }
    if (asked || e.target.closest(".ptq")) { asked = false; openTry(type); return; }
    setSelected(selected === type && e.detail ? null : type);
    if (controller) controller.select(-1);
    if (e.detail && selected) notify(`Now drag the ${labelOf(type).toLowerCase()} to where you want it, or tap the spot.`);
    if (e.detail === 0) { canvas.focus(); controller.nudge(0, 0); say(`${labelOf(type)} chosen. Arrow keys move it, Enter places it.`); } // chosen with the keyboard
  });
}

// A hand that shows how a part gets onto the field: from its tile to the middle of the field
// (or to the outline in the first lesson).
let hand = null;
function hideHand() { if (hand) { hand.remove(); hand = null; } }
function showHand(times = 2) {
  hideHand(); if (reducedMotion || !sim || sim.state !== "build" || !transform) return;
  const pal = $("palette").getBoundingClientRect(), seen = (r) => r.left >= pal.left - 4 && r.right <= pal.right + 4 && r.top >= pal.top - 4 && r.bottom <= pal.bottom + 4;
  const tile = [...$("palette").children].find(c => !c.disabled && seen(c.getBoundingClientRect())); if (!tile) return;
  const thumb = tile.querySelector(".ptthumb"), a = thumb.getBoundingClientRect(), f = canvas.getBoundingClientRect(), goal = hintGhosts()[0]?.bodies[0].position, css = canvas.clientWidth / canvas.width;
  const g = goal && worldToScreen(goal.x, goal.y, transform), to = g ? { x: f.left + g.x * css, y: f.top + g.y * css } : { x: f.left + f.width / 2, y: f.top + f.height / 2 };
  hand = document.createElement("div"); hand.className = "draghand"; hand.setAttribute("aria-hidden", "true"); hand.style.left = `${a.left + a.width / 2}px`; hand.style.top = `${a.top + a.height / 2}px`;
  const pic = thumb.cloneNode(true); hand.append(pic);
  hand.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" width="40" height="40"><path d="M9 11V4.5a1.6 1.6 0 0 1 3.2 0V10l5.6 1.1c1.2.3 1.9 1.2 1.7 2.5l-.8 4.6c-.3 1.9-1.6 2.8-3.4 2.8h-3c-1.2 0-2.2-.5-2.9-1.5L5.3 14.6c-.9-1.4.8-2.9 2.1-1.8z" fill="#fff" stroke="#3a2412" stroke-width="1.5" stroke-linejoin="round"/></svg>');
  document.body.append(hand);
  const move = `translate(${to.x - a.left - a.width / 2}px, ${to.y - a.top - a.height / 2}px)`, me = hand;
  hand.animate([{ transform: "none", opacity: 0 }, { transform: "none", opacity: 1, offset: 0.15 }, { transform: "scale(.92)", opacity: 1, offset: 0.25 }, { transform: move, opacity: 1, offset: 0.75 }, { transform: move, opacity: 1, offset: 0.88 }, { transform: move, opacity: 0 }],
    { duration: 2300, iterations: times, easing: "ease-in-out" }).finished.then(() => { if (hand === me) hideHand(); }, () => {});
}

// ---------------------------------------------------------------- goal line, hints, guide
const stagesOf = (level = current) => (level && level.stages) || [];
const sameTurn = (a, b, type) => { const c = Math.cos((a || 0) - (b || 0)); return (["platform", "mirror", "trampoline"].includes(type) ? Math.abs(c) : c) > 0.99; };
const isPlaced = (h) => sim.placed.some(p => p.type === h.type && Math.hypot(p.x - h.x, p.y - h.y) <= 45 && sameTurn(p.angle, h.angle ?? trayAngle(current, h.type), h.type));
// The stage a hint is about: the one looked at, else where the chain stopped, else the first
// one that still misses a part.
function hintStage() {
  const st = stagesOf(); if (!st.length) return -1;
  if (viewStage >= 0) return viewStage;
  if (stoppedAt >= 0) return stoppedAt;
  return Math.max(0, st.findIndex(s => !s.hint.parts.every(isPlaced)));
}
// {text, part, parts}: `part` is the single placement of an ordinary level.
function hintOf(level) {
  const st = stagesOf(level);
  if (st.length) return st[hintStage()].hint;
  return (level && level.hint) ? { ...level.hint, parts: level.hint.part ? [level.hint.part] : [] } : null;
}
const isFirstLesson = () => mode === "official" && current.id === OFFICIAL_LEVELS[0].id && !isSolved(current.id);
// Is the hinted part where the hint wants it (near enough to be obviously right)?
function hintPlaced() {
  const h = hintOf(current);
  return !!h && h.parts.length > 0 && h.parts.every(isPlaced);
}
function syncGuide() {
  if (!current || !sim) return;
  const text = $("objText"), lesson = isFirstLesson() && sim.state === "build", h = hintOf(current);
  let msg = current.goalText || (mode === "test" ? "Solve your level with the parts in its tray." : "Get the ball to the target."), tip = false, pulse = null;
  if (notice) { msg = notice; tip = true; }
  else if (lesson && h) {
    tip = true;
    if (!sim.placed.length) { msg = "Drag the ramp onto the glowing outline."; pulse = "tile"; }
    else if (!hintPlaced()) msg = "Almost: slide the ramp onto the outline. The round handle turns it.";
    else { msg = "Now press Run and watch the ball."; pulse = "run"; }
  } else if (sim.state === "running" && stagesOf().length) { const i = sim.stageIndex(); msg = `Stage ${i + 1} of ${stagesOf().length}: ${stagesOf()[i].name}`; }
  else if (hintStep && h) { const t = hintLine(h); msg = stagesOf().length ? `Stage ${hintStage() + 1}: ${t}` : t; tip = true; }
  else if (viewStage >= 0) msg = `Stage ${viewStage + 1} of ${stagesOf().length}: ${stagesOf()[viewStage].name}. ${stagesOf()[viewStage].hint.parts.every(isPlaced) ? "Ready." : "Something is missing here."}`;
  if (text.textContent !== msg) text.textContent = msg;
  text.classList.toggle("tip", tip);
  for (const c of $("palette").children) c.classList.toggle("pulse", pulse === "tile");
  $("runBtn").classList.toggle("pulse", pulse === "run");
  $("hintBtn").hidden = !h || lesson || (isFirstLesson() && !fails) || (sim.state !== "build" && stagesOf().length > 0);
  $("hintBtnLabel").textContent = ["Hint", "Tell me", "Show me", "Hide"][hintStep === 2 && !(h && h.parts.length) ? 3 : hintStep];
}
function hintGhosts() {
  const h = hintOf(current);
  if (!h || sim.state !== "build" || !(hintStep === 3 || isFirstLesson())) return [];
  return h.parts.filter(p => !isPlaced(p)).map(ghostOf).filter(Boolean);
}
// A hint starts with a question, so there is something to work out before the answer.
const hintLine = (h) => (hintStep === 1 && askOf(h)) || h.text;
const lastHint = (h) => (h && h.parts.length ? 3 : 2);
const moreHint = (h) => Math.min(lastHint(h), hintStep + (hintStep === 0 && !askOf(h) ? 2 : 1));
function nextHint(steps) {
  hintStep = steps;
  if (hintStep && stagesOf().length) showStage(hintStage(), true); // look at the stage the hint is about
  syncGuide();
}
$("hintBtn").onclick = () => { const h = hintOf(current); nextHint(hintStep >= lastHint(h) ? 0 : moreHint(h)); };

// ---------------------------------------------------------------- stages and the view
// On a small field a big machine is too small to work on, so each stage can be looked at on
// its own, and the view follows the chain while it runs.
const bigMachine = () => stagesOf().length > 0 && camera.overviewScale < 0.62;
function buildStageBar() {
  const bar = $("stageBar"), st = stagesOf();
  bar.hidden = !st.length; document.querySelector(".stagewrap").classList.toggle("staged", !!st.length);
  const chip = (i, text, label) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.dataset.stage = i; b.setAttribute("aria-label", label); b.title = label;
    b.onclick = () => { cancelTimers(); if (sim.state === "running") { follow = i >= 0; aim(); syncStageBar(); } else showStage(i); };
    return b;
  };
  bar.replaceChildren(...(st.length ? [chip(-1, "All", "The whole machine"), ...st.map((s, i) => chip(i, String(i + 1), `Stage ${i + 1}: ${s.name}`))] : []));
  syncStageBar();
}
function syncStageBar() {
  const running = sim.state === "running", ids = running ? sim.activeStages() : [viewStage];
  for (const b of $("stageBar").children) {
    const i = +b.dataset.stage, on = running && !follow ? i < 0 : ids.includes(i);
    b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
    b.classList.toggle("done", i >= 0 && !!sim.stageDone[i]); b.classList.toggle("stopped", i >= 0 && i === stoppedAt);
    if (on) { const bar = $("stageBar"); bar.scrollTo({ left: b.offsetLeft - bar.clientWidth / 2 + b.offsetWidth / 2, behavior: reducedMotion ? "auto" : "smooth" }); }
  }
}
function aim(jump = false) {
  const st = stagesOf();
  let ids = [];
  if (sim.state === "running") { if (follow && (bigMachine() || replaying)) ids = sim.activeStages(); }
  else if (viewStage >= 0) ids = [viewStage];
  camera.lookAt(ids.length ? stageRect(ids.map(i => st[i])) : null, jump || reducedMotion);
}
function showStage(i, keepHint = false) {
  if (viewStage !== i && !keepHint) hintStep = 0;
  viewStage = i; aim(); syncStageBar(); syncButtons(); syncGuide();
}
// Which stage a placed part belongs to, and which stages still miss a part. Whether the parts
// are right is for the player to find out.
const stageAt = (p) => { let best = -1, d = Infinity; stagesOf().forEach((s, i) => { const k = Math.max(Math.abs(p.x - s.x) / s.w, Math.abs(p.y - s.y) / s.h); if (k < d) { d = k; best = i; } }); return best; };
function emptyStages() {
  const st = stagesOf(); if (!st.length || !Object.values(remaining).some(n => n > 0)) return [];
  const n = st.map(() => 0); for (const p of sim.placed) n[stageAt(p)]++;
  return st.map((_, i) => i).filter(i => n[i] < st[i].hint.parts.length);
}
// Where the big button leads while building: a stage, "here" (only this one is left) or null (run).
function nextStop() {
  const left = emptyStages(); if (!left.length || sim.state !== "build") return null;
  const i = left.find(i => i > viewStage) ?? left[0];
  return i === viewStage ? "here" : i;
}
let noticeTimer = 0;
function notify(text) { notice = text; say(text); syncGuide(); clearTimeout(noticeTimer); noticeTimer = setTimeout(() => { notice = null; syncGuide(); }, 3500); }
const pulseTray = () => { const t = $("trayHint"); t.classList.remove("pulse"); void t.offsetWidth; t.classList.add("pulse"); };
function cancelTimers() { timers.forEach(clearTimeout); timers = []; }
const later = (ms, fn) => { timers.push(setTimeout(fn, ms)); };

// Stars are awarded against `par.parts`: ≤par = ★★★, ≤par+2 = ★★☆, solved = ★☆☆.
// Community levels (no par) always read as 1 star.
function starsForParts(level, parts) {
  const par = level.par && typeof level.par.parts === "number" ? level.par.parts : null;
  if (par == null) return 1;
  return parts <= par ? 3 : parts <= par + 2 ? 2 : 1;
}
const starGlyphs = (stars) => "★★★☆☆".slice(3 - stars, 6 - stars);

function updateHeader() {
  const i = OFFICIAL_LEVELS.findIndex(l => l.id === current.id), li = LAB_LEVELS.findIndex(l => l.id === current.id), pi = PRACTICE_LEVELS.findIndex(l => l.id === current.id);
  $("levelTitle").textContent = (current.title || "Your level") + (isSolved(current.id) ? " ✓" : "");
  $("objNum").textContent = i >= 0 ? String(i + 1).padStart(2, "0") : li >= 0 ? `L${li + 1}` : pi >= 0 ? `P${pi + 1}` : "★";
  const rec = getProgress()[current.id], solved = rec && rec.solved && mode !== "test";
  $("bestStat").textContent = solved ? `Best: ${rec.bestParts} part${rec.bestParts === 1 ? "" : "s"}, ${(rec.bestMs / 1000).toFixed(1)} s` : mode === "test" ? "Test" : "Not solved yet";
  $("starRating").textContent = solved ? starGlyphs(starsForParts(current, rec.bestParts)) : "";
}

// ---------------------------------------------------------------- level life cycle
function loadLevel(level, asMode) {
  current = level; mode = asMode;
  selected = null; trail = []; lastTrail = null; fails = 0; hintStep = 0; undoClear = null;
  viewStage = -1; stoppedAt = -1; follow = true; replaying = false; lastWin = null; cancelTimers();
  sim = new Sim(level); plugged = -1;
  sim.onEvent = handleSimEvent; // drives both sound and visual fx
  fx.clear();
  if (controller) controller.setSim(sim); else controller = makeController();
  $("backToEditorBtn").hidden = mode !== "test";
  $("lbBtn").hidden = mode === "community" || mode === "test"; // leaderboards are per built-in level
  hideBanner();
  updateHeader();
  camera.setWorld(level.world);
  buildStageBar();
  buildPalette();
  syncPartCtl();
  resize();
  hideHand();
  const fresh = asMode === "test" ? [] : [...new Set([...level.fixed.filter(p => p.type === "solar"), ...level.inventory].map(i => i.type))].filter(t => hasShow(t) && !seenParts(ALL_LEVELS).has(t));
  if (fresh.length) introduce(fresh); else welcome();
  // Too small to work on: show the whole machine for a moment, then go to the first stage.
  if (bigMachine()) { if (reducedMotion) showStage(0); else later(1500, () => { if (sim.state === "build" && viewStage < 0) showStage(0); }); }
}
// ⟲ ✕ ⟳: pinned under the selected part, or above it when there is no room below, and
// always fully inside the field.
function syncPartCtl(spec = controller && controller.selectedSpec, leaving = false) {
  const ctl = $("partCtl");
  ctl.hidden = !spec || !sim || sim.state !== "build" || leaving;
  $("palette").parentElement.classList.toggle("dropzone", !!leaving);
  if (ctl.hidden || !transform) return;
  const rotatable = isRotatable(spec.type) || FLIPS.has(spec.type);
  $("rotL").hidden = $("rotR").hidden = !rotatable;
  $("partTry").hidden = !hasShow(spec.type);
  const css = canvas.clientWidth / canvas.width || 1;
  let lo = Infinity, hi = -Infinity, x = 0, n = 0;
  for (const b of sim.bodiesOf(spec)) { lo = Math.min(lo, b.bounds.min.y); hi = Math.max(hi, b.bounds.max.y); x += b.position.x; n++; }
  const toCss = (wy) => worldToScreen(0, wy, transform).y * css;
  const H = 44, W = ctl.offsetWidth / 2 + 4, gap = 14;
  let top = toCss(hi) + gap;
  if (top + H > canvas.clientHeight - 4) top = toCss(lo) - gap - H;
  const ring = controller.turner.ring();                 // keep clear of the turning ring, which never changes size
  if (ring) top = ring.below ? ring.cy + ring.R + gap : ring.cy - ring.R - gap - H;
  ctl.style.top = `${Math.max(4, Math.min(canvas.clientHeight - H - 4, top))}px`;
  ctl.style.left = `${Math.max(W, Math.min(canvas.clientWidth - W, worldToScreen(x / (n || 1), 0, transform).x * css))}px`;
}
const RUN_ICON = '<path d="M7 5v14l12-7z"/>', STOP_ICON = '<path d="M6 6h12v12H6z"/>';
function syncButtons() {
  const running = sim.state === "running", ended = sim.state === "won" || sim.state === "lost";
  blocked = sim.state === "build" && solid() ? sim.placed.filter(s => sim.blockedBy(sim.bodiesOf(s), s)) : [];
  const stop = nextStop(), go = stop === null;
  $("runBtn").classList.toggle("running", running); $("runBtn").classList.toggle("next", !go); $("runBtn").classList.toggle("wait", stop === "here");
  $("runBtnIcon").innerHTML = running ? STOP_ICON : RUN_ICON; $("runBtnIcon").style.display = go ? "" : "none";
  $("runBtnLabel").textContent = running ? "STOP" : ended ? "AGAIN" : go ? "RUN" : stop === "here" ? "ADD A PART" : `STAGE ${stop + 1} →`;
  $("testBtn").hidden = go;
  const undo = !!undoClear && !sim.placed.length;
  $("resetBtn").textContent = undo ? "Undo" : "Clear";
  $("resetBtn").title = undo ? "Put the parts back" : "Take every part back to the tray";
  $("resetBtn").disabled = running || (!undo && !sim.placed.length);
}
const solid = () => mode !== "community";   // published levels may have been solved with parts on top of each other
function startRun() {
  hideHand();
  if (blocked.length) { controller.select(sim.placed.indexOf(blocked[0])); const i = stageAt(blocked[0]); if (i >= 0 && bigMachine()) showStage(i); notify(`The ${labelOf(blocked[0].type).toLowerCase()} is stuck in something. Move it or turn it.`); return; }
  notice = null; controller.select(-1); hideBanner(); cancelTimers(); chain = [];
  trail = []; stoppedAt = -1; follow = true; sim.run(); sfx("run");
  aim(); syncStageBar(); syncButtons(); syncPartCtl(); syncGuide();
}
// A second look at a run that worked. The physics is exact, so the same run plays again.
function watchAgain() { sim.reset(); fx.clear(); replaying = true; startRun(); }
// Back to building, with every part where the player left it.
function backToBuild() {
  sim.reset(); hideBanner(); cancelTimers(); replaying = false; buildPalette(); syncPartCtl(); aim(); syncStageBar();
}
function clearParts() {
  if (undoClear && !sim.placed.length) { for (const s of undoClear) sim.addPlayerPart(s.type, s.x, s.y, s.angle); undoClear = null; }
  else { undoClear = sim.placed.map(s => ({ ...s })); sim.placed.length = 0; }
  controller.select(-1); backToBuild();
}
$("runBtn").onclick = () => { if (sim.state !== "build") { backToBuild(); return; }
  const stop = nextStop();
  if (stop === null) startRun(); else if (stop === "here") { pulseTray(); notify("This stage still needs a part. Drag one in, or press Test to try it as it is."); } else showStage(stop);
};
$("testBtn").onclick = startRun;
$("resetBtn").onclick = clearParts;

// Every physics event drives sound AND visuals. fx is render-only.
function handleSimEvent(name, data = {}) {
  if (name === "cause") {
    if (data.what === "flee") sfx(data.type === "cat" ? "wake" : "squeak");
    if (!chain.some(c => c.type === data.type && c.what === data.what)) chain.push({ type: data.type, what: data.what });
    return;
  }
  sfx(name);
  const tk = tokens(), accent = tk.accent || "#ffd166";
  const spark = (x, y, o) => { if (typeof x === "number") fx.burst(x, y, { color: accent, spread: Math.PI * 2, ...o }); };
  if (name === "bounce") {
    const i = impactIntensity(data.speed || 0);
    if (i <= 0) return;
    fx.addTrauma(0.12 + i * 0.22);
    spark(data.x, data.y, { count: 3 + Math.round(i * 9), speed: 120 + i * 260, size: 2 + i * 2, life: 320 + i * 200 });
    if (data.idA != null) fx.flash(data.idA, 90 + i * 80);
    if (data.idB != null) fx.flash(data.idB, 90 + i * 80);
  } else if (name === "explode") {
    fx.addTrauma(0.85);
    spark(data.x, data.y, { count: 36, speed: 460, size: 3.2, life: 620, gravity: 600 });
    spark(data.x, data.y, { count: 18, color: "#ffd166", speed: 300, size: 2.4, life: 460, gravity: 500 });
  } else if (name === "pop") {
    spark(data.x, data.y, { count: 16, color: "#ff6b5e", speed: 300, size: 3, life: 380, gravity: 500 });
  } else if (name === "eaten") {
    spark(data.x, data.y, { count: 8, color: "#ffd24d", speed: 90, size: 2.4, life: 420, gravity: 500 });
  } else if (name === "cut") {
    fx.addTrauma(0.18); spark(data.x, data.y, { count: 10, color: "#eef3f7", speed: 220, size: 1.8, life: 260, gravity: 300 });
  } else if (name === "load") {
    sfx("plug");
  } else if (name === "cannon-fire") {
    fx.addTrauma(0.35);
    const a = data.angle || 0;
    spark(data.x + Math.cos(a) * 34, data.y + Math.sin(a) * 34, { count: 16, speed: 260, size: 2.6, life: 320, spread: 0.6, dir: a, gravity: 250 });
  } else if (name === "portal") {
    for (const [x, y] of [[data.x, data.y], [data.x2, data.y2]]) spark(x, y, { count: 12, color: "#c48bff", speed: 200, size: 2.4, life: 380, gravity: 0 });
  } else if (name === "boost") {
    spark(data.x, data.y, { count: 8, color: "#ffd45a", speed: 220, size: 2.2, life: 260, gravity: 100 });
  } else if (name === "button") {
    spark(data.x, data.y, { count: 8, color: tk.goal, speed: 140, size: 2.2, life: 320, gravity: 200 });
  } else if (name === "fuse") {
    spark(data.x, data.y, { count: 14, color: "#ffd45a", speed: 160, size: 2, life: 600, gravity: -60 });
  } else if (name === "burn" || name === "light") {
    spark(data.x, data.y, { count: 14, color: "#ff9a3c", speed: 110, size: 2.4, life: 520, gravity: -120 });
  } else if (name === "puff") {
    spark(data.x, data.y, { count: 9, color: "#b8afa8", speed: 70, size: 3.2, life: 620, gravity: -140 });
  } else if (name === "switch") {
    spark(data.x, data.y, { count: 10, color: "#8ff08a", speed: 150, size: 2.2, life: 320, gravity: 200 });
  } else if (name === "water" || name === "hiss") {
    spark(data.x, data.y, { count: 12, color: name === "water" ? "#58b4ea" : "#cfe6f2", speed: 120, size: 2.8, life: 520, gravity: name === "water" ? 500 : -120 });
  } else if (name === "toastpop") {
    fx.addTrauma(0.15); spark(data.x, data.y, { count: 12, color: "#c98a45", speed: 200, size: 2.6, life: 520, gravity: 600 });
  } else if (name === "vroom" || name === "train") {
    spark(data.x, data.y + 14, { count: 10, color: "#d8cbb8", speed: 90, size: 3.4, life: 520, gravity: -40 });
  } else if (name === "boing") {
    fx.addTrauma(0.2); for (const color of ["#e0402c", "#2f86c9", "#f7bd2c"]) spark(data.x, data.y, { count: 7, color, speed: 260, size: 3, life: 620, gravity: 600 });
  } else if (name === "crumble") {
    spark(data.x, data.y, { count: 30, color: "#9aa7b8", speed: 260, size: 4, life: 800, gravity: 900 });
  } else if (name === "stage") {
    syncStageBar(); syncGuide();
    later(reducedMotion ? 0 : 350, () => { if (sim.state === "running") { aim(); syncStageBar(); } }); // let it be seen to happen first
  }
}

function makeController() {
  const edited = () => { undoClear = null; lastTrail = null; syncButtons(); syncGuide(); };
  return new PlacementController(canvas, sim, {
    getTransform: () => transform,
    getSelectedType: () => selected,
    remaining: (t) => remaining[t] ?? 0,
    trayAngle: (t) => trayAngle(current, t),
    onTurn: () => sfx("turn"),
    magnet: (t) => { const h = isFirstLesson() && hintGhosts().length && hintOf(current); return h && h.part.type === t ? h.part : null; },
    onPlaced: (type) => {
      selected = null; notice = null; edited(); buildPalette(); sfx("place");
      if (blocked.length) notify("Turn it a little, so it is not stuck in anything.");
      const last = sim.placed[sim.placed.length - 1];
      fx.burst(last.x, last.y, { count: 7, color: tokens().accent || "#fff", speed: 130, size: 2, life: 300, gravity: 200 });
      say(`${labelOf(type)} placed at ${last.x}, ${last.y}.`);
    },
    onRemoved: () => { edited(); buildPalette(); sfx("remove"); say("Part back in the tray."); },
    onEdited: edited,
    solid,
    onBlocked: () => { sfx("remove"); notify("Something is already there. Find a free spot."); },
    onNothingToPlace: () => {
      if (!current.inventory.length || Object.values(remaining).every(n => n <= 0)) return; // all placed: a tap just deselects
      pulseTray(); showHand(1); notify("Drag a part from the list onto the field.");
    },
    onDropped: () => setSelected(null),
    onSelect: (spec, leaving) => syncPartCtl(spec, leaving),
    onChange: () => { /* the frame loop redraws */ },
  });
}

// ---------------------------------------------------------------- drawing
function resize(){
  if (!current || !onPlayScreen() || !canvas.clientWidth) return;
  const { dpr } = resizeCanvas(canvas, current.world);
  camera.setSize(canvas.width, canvas.height, dpr); camera.update(0); transform = camera.transform;
  draw(); syncPartCtl();
}
let reducedMotion = (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) ?? false;
fx.setReducedMotion(reducedMotion);
if (window.matchMedia) {
  try { window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", e => { reducedMotion = e.matches; fx.setReducedMotion(reducedMotion); }); } catch {}
}
const ghostOf = (g) => { try { return { bodies: makePart(g.type, { x: g.x, y: g.y, angle: g.angle ?? trayAngle(current, g.type) }, current.rules || 1).bodies, valid: g.valid }; } catch { return null; } };
function viewOptions(nowTs) {
  const running = sim.state === "running";
  const selSpec = sim.state === "build" ? controller.selectedSpec : null;
  return {
    ghost: controller.ghost ? ghostOf(controller.ghost) : null,
    hints: hintGhosts(),
    dpr: camera.size.dpr,
    stageView: { active: running ? sim.activeStages() : viewStage >= 0 ? [viewStage] : [], stopped: stoppedAt },
    blocked: running ? [] : blocked.flatMap(s => sim.bodiesOf(s)), blockedParts: running ? [] : blocked.map(s => sim.bodiesOf(s)).filter(b => b.length),
    focus: controller.focus,
    trail: running ? null : lastTrail,
    ring: running ? null : controller.ring,
    selectedBodies: selSpec ? sim.bodiesOf(selSpec) : null,
    themeId: document.documentElement.dataset.theme,
    now: typeof nowTs === "number" ? nowTs : performance.now(),
    running, reducedMotion, fx,
    dwell: running && current.goal ? Math.min(1, (sim.dwell || 0) / (current.goal.ms || 500)) : 0, // 0..1 towards the win
  };
}
function draw(nowTs){
  if (!sim || !transform) return;
  if (sim.state === "build") sim.aimLasers();
  const opts = viewOptions(nowTs);
  if (sim.state === "build") listenForPlugs(opts.ghost);
  drawWorld(ctx, sim, transform, tokens(), opts);
  drawLoupe(opts);
}
// The click of a plug that finds its outlet while parts are moved about.
function listenForPlugs(ghost) {
  const n = cordsOf([...sim.bodies, ...(ghost ? ghost.bodies : [])], !sim.strict).filter(c => c.outlet).length;
  if (plugged >= 0 && n > plugged) sfx("plug");
  plugged = n;
}
// Magnifier for small screens: the spot under the finger, enlarged, in the far corner.
const loupe = $("loupe"), loupeCtx = loupe.getContext("2d");
const LOUPE_SCALE = 0.95;     // CSS px per world unit inside the magnifier
function drawLoupe(opts) {
  const f = controller.focus, css = canvas.clientWidth / canvas.width;
  const show = !!f && transform.scale * css < 0.6;
  loupe.hidden = !show;
  if (!show) return;
  const k = LOUPE_SCALE * (loupe.width / 140), r = canvas.getBoundingClientRect();
  loupe.style.left = f.clientX - r.left < r.width / 2 ? `${r.width - 146}px` : "6px";
  drawWorld(loupeCtx, sim, { scale: k, ox: loupe.width / 2 - f.x * k, oy: loupe.height / 2 - f.y * k }, tokens(), { ...opts, fx: null, ring: null, loupe: true });
}

let last = 0;
function tick(ts){
  const dt = last ? ts - last : 16; last = ts;
  requestAnimationFrame(tick);
  if (!sim || !onPlayScreen()) return; // editor/browse draw for themselves
  fx.update(dt);
  if (sim.state === "build") controller.turner.update(dt, reducedMotion);
  if (camera.update(dt, reducedMotion)) { transform = camera.transform; if (sim.state === "build") syncPartCtl(); }
  // Physics steps at a FIXED rate whatever the display does (see Sim.advance).
  if (sim.state === "running") {
    const s = sim.advance(dt);
    recordTrail();
    draw(ts);
    if (s === "won") onWin(); else if (s === "lost") onLost();
  } else draw(ts);
}
function recordTrail() {
  const b = sim.bodies.find(x => x.plugin && x.plugin.tag === current.goal.object); if (!b) return;
  const p = trail[trail.length - 1];
  if (!p || Math.hypot(b.position.x - p.x, b.position.y - p.y) > 16) trail.push({ x: b.position.x, y: b.position.y });
  if (trail.length > 400) trail.shift();
}

// ---------------------------------------------------------------- results
function hideBanner() { $("banner").hidden = true; }
// What caused what: one picture per link, in the order it happened.
function chainSteps() {
  const st = stagesOf();
  const steps = st.length ? st.map(s => stageStep(s.kind)) : chain.map(c => ({ type: c.type, text: didOf(c.type, c.what) })).filter(c => c.text).slice(0, 8);
  return steps.length ? [...steps, { type: null, text: "The ball is home" }] : [];
}
function chainList(steps) {
  const wrap = document.createElement("div"), h = document.createElement("div"), ol = document.createElement("ol");
  h.className = "chainttl"; h.textContent = "What happened"; ol.className = "chain"; ol.tabIndex = 0; ol.setAttribute("aria-label", "What happened");
  steps.forEach((s, i) => {
    const li = document.createElement("li"), pic = document.createElement("span"), t = document.createElement("span"); li.style.setProperty("--i", i); pic.className = "pic";
    if (s.type) fillIcon(pic, s.type); else { pic.classList.add("star"); pic.textContent = "★"; }
    pic.setAttribute("aria-hidden", "true"); t.textContent = s.text; li.append(pic, t); ol.append(li);
  });
  wrap.append(h, ol); return wrap;
}
// Result card. `lines` = [class, text] pairs or ready-made elements, `buttons` = [label, action, isMain].
function showCard(lines, buttons = []) {
  const card = document.createElement("div"); card.className = "bannercard";
  for (const l of lines) { if (l instanceof Node) { card.append(l); continue; } const [cls, text] = l, d = document.createElement("div"); d.className = cls; d.textContent = text; card.append(d); }
  if (buttons.length) {
    const row = document.createElement("div"); row.className = "bannerbtns";
    for (const [label, fn, main] of buttons) { const b = document.createElement("button"); b.type = "button"; b.textContent = label; if (main) b.className = "go"; b.onclick = fn; row.append(b); }
    card.append(row);
  }
  const banner = $("banner"); banner.replaceChildren(card); banner.hidden = false;
  const go = card.querySelector(".go"); if (go) go.focus({ preventScroll: true });
}
const showMessage = (text) => showCard([["small", text]], [["Levels", openMenu, true]]);
// The level after this one in its own list: the twenty, the practice levels or the Lab.
const nextLevel = (level) => { for (const list of [OFFICIAL_LEVELS, PRACTICE_LEVELS, LAB_LEVELS]) { const i = list.findIndex(l => l.id === level.id); if (i >= 0) return list[i + 1] || null; } return null; };
const firstUnsolved = () => OFFICIAL_LEVELS.find(l => !isSolved(l.id)) || null;
const openLevel = (l) => { location.hash = "#/play/" + l.id; };

function onWin(){
  const staged = stagesOf().length > 0, grand = stagesOf().length >= 10;
  sim.stageDone.fill(true); // the last stage is done when the target is reached
  viewStage = -1; aim(); syncStageBar(); syncGuide();
  const used = sim.partsUsed(), ms = Math.round(sim.elapsed), stars = starsForParts(current, used);
  lastTrail = null;
  const tk = tokens();
  if (current.goal && current.goal.zone) fx.confetti(current.goal.zone.x, current.goal.zone.y, [tk.goal || "#52e0a3", tk.accent || "#ffd166", tk.partFill || "#3a6bb8", "#ffffff"]);
  fx.addTrauma(0.4);
  flashScreen();
  sfx(grand ? "grand" : "win");
  syncButtons();
  if (grand) stagesOf().forEach((s, i) => later(350 + i * 170, () => { fx.confetti(s.x, s.y, [tk.goal, tk.accent, "#ff6b5e", "#4db8ff", "#b47cff", "#ffffff"]); }));
  if (replaying) { replaying = false; later(grand ? 2600 : 0, lastWin); return; } // already recorded
  const stats = `${used} part${used === 1 ? "" : "s"} · ${(ms / 1000).toFixed(1)} s`;
  if (mode === "test") {
    const problem = editorInstance ? editorInstance.markSolved(used) : null;
    showCard([["big", "Solved!"], ["small", problem || `${stats}. This level can be published.`]], [["Back to the editor", () => { location.hash = "#/editor"; }, true], ["Play again", backToBuild]]);
    return;
  }
  recordSolve(current.id, used, ms);
  updateHeader();
  const lines = [["big", grand ? "The machine works!" : "Solved!"]], again = ["Play again", backToBuild];
  const extra = staged ? [["Watch it again", watchAgain]] : [];
  if (mode !== "community") lines.push(["banner-stars", starGlyphs(stars)]);
  lines.push(["small", stats]);
  if (stars < 3 && current.par) lines.push(["small", `Use ${current.par.parts} part${current.par.parts === 1 ? "" : "s"} for three stars.`]);
  const steps = chainSteps(); if (steps.length) lines.push(chainList(steps));
  const next = nextLevel(current);
  if (next) lastWin = () => showCard(lines, [...extra, again, [`Next: ${next.title} →`, () => openLevel(next), true]]);
  else {
    const open = mode !== "community" ? firstUnsolved() : null;
    if (mode === "official" && !open) lines.push(["small", "You solved all twenty levels. Try the Lab, or build one of your own."]);
    lastWin = () => showCard(lines, [...extra, again, open ? [`Next: ${open.title} →`, () => openLevel(open), true] : ["More levels", openMenu, true]]);
  }
  if (grand) later(2600, lastWin); else lastWin();
  pushProgress(getProgress());
}
const LOST_TEXT = { fell: ["The ball fell out", "The dotted line shows where it went."], stuck: ["The ball got stuck", "The dotted line shows where it stopped."], time: ["Time's up", "The ball has SECONDS seconds to reach the target."] };
function onLost(){
  fails++; lastTrail = trail; fx.addTrauma(0.3); sfx("lost"); syncButtons();
  let [big, small] = LOST_TEXT[sim.lostReason] || LOST_TEXT.time;
  small = small.replace("SECONDS", Math.round((current.limit || MAX_RUN_MS) / 1000));
  const st = stagesOf();
  if (st.length) {                                             // point at the stage where the chain broke
    stoppedAt = sim.stageIndex(); if (viewStage !== stoppedAt) hintStep = 0;
    const worked = sim.stageDone.filter(Boolean).length;
    big = `Stopped at stage ${stoppedAt + 1}`;
    small = `${st[stoppedAt].name}. ${worked ? `${worked} of ${st.length} stages worked.` : "The first stage did not finish."}`;
    viewStage = bigMachine() ? stoppedAt : -1; aim(); syncStageBar();
  }
  const buttons = [["Try again", backToBuild, true]], h = hintOf(current);
  if (fails >= 2 && h && hintStep < lastHint(h) && !isFirstLesson()) buttons.unshift(["Give me a hint", () => { const n = moreHint(h); backToBuild(); nextHint(n); }]);
  showCard([["big lose", big], ["small", small]], buttons);
  syncGuide();
}

// Quick full-screen white flash (auto-removed). Skipped under reduced motion.
function flashScreen(){
  if (reducedMotion) return;
  const el = document.createElement("div");
  el.className = "screenflash";
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 600);
}

// ---------------------------------------------------------------- buttons and keys
oneHand({ holder: () => trayHold ?? (controller && controller.holding), active: () => onPlayScreen() && !document.querySelector("dialog[open]") });
const letGo = () => controller && controller.turner.release();
holdButton($("rotL"), (hold) => controller.rotateSelected(-1, hold), letGo);
holdButton($("rotR"), (hold) => controller.rotateSelected(1, hold), letGo);
$("partTry").onclick = () => { const s = controller.selectedSpec; if (s) openTry(s.type); };
window.addEventListener("keyup", (e) => { if (["r", "R", "[", "]"].includes(e.key)) letGo(); });
window.addEventListener("blur", letGo);

// "?": a tiny field where the part does its thing, over and over.
let tryShow = null, intro = null;       // intro: {types, i} while new parts are introduced
// Before a level starts: what each part does that the player has not met yet.
function introduce(types) { intro = { types, i: 0 }; openTry(types[0]); }
// The hand, until somebody has solved something here.
function welcome() {
  if (mode !== "test" && !Object.values(getProgress()).some(r => r.solved)) later(bigMachine() ? 2600 : 700, () => { if (!sim.placed.length && !$("tryDlg").open) showHand(Infinity); });
}
function openTry(type) {
  const more = intro ? intro.types.length - intro.i - 1 : 0;
  $("tryNew").hidden = !intro; $("tryNew").textContent = intro && intro.types.length > 1 ? `New part ${intro.i + 1} of ${intro.types.length}` : "New part";
  $("tryBtn").textContent = !intro ? "Close" : more ? "Next part →" : "Let's play"; $("tryBtn").classList.toggle("go", !!intro);
  markSeen([type]);
  const s = showOf(type), dlg = $("tryDlg"), c = $("tryCanvas");
  $("tryTitle").textContent = labelOf(type); $("tryCause").textContent = s.cause; $("tryEffect").textContent = s.effect;
  c.setAttribute("aria-label", `${s.cause}, so ${s.effect}.`);
  const build = () => { const q = new Sim(s.level); q.goalZone = null; return q; };
  const show = tryShow = { sim: build(), hold: 700, last: 0 };
  if (!dlg.open) dlg.showModal();
  const { transform: t } = resizeCanvas(c, s.level.world), g = c.getContext("2d");
  const frame = (now) => {
    if (tryShow !== show || !dlg.open) return;
    const dt = show.last ? Math.min(50, now - show.last) : 16; show.last = now;
    if (show.sim.state === "build") { show.sim.aimLasers(); if ((show.hold -= dt) <= 0) show.sim.run(); } // a moment to look first
    else { show.sim.advance(dt); if (show.sim.elapsed > s.seconds * 1000) { show.sim = build(); show.hold = 900; } }
    drawWorld(g, show.sim, t, tokens(), { themeId: document.documentElement.dataset.theme, now, running: show.sim.state === "running", reducedMotion });
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
$("tryBtn").onclick = (e) => { if (intro && intro.i < intro.types.length - 1) { e.preventDefault(); intro.i++; openTry(intro.types[intro.i]); } };
$("tryDlg").addEventListener("close", () => { tryShow = null; if (intro) { markSeen(intro.types); intro = null; welcome(); } });
$("tryDlg").addEventListener("click", (e) => { if (e.target === $("tryDlg")) $("tryDlg").close(); });
$("delPart").onclick = () => controller.deleteSelected();
$("backToEditorBtn").onclick = () => { location.hash = "#/editor"; };
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
window.addEventListener("keydown", (e) => {
  if (!controller || !sim || !onPlayScreen() || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target;
  if (t && (["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.isContentEditable)) return;
  if (document.querySelector("dialog[open]")) return;
  const onButton = t && t.tagName === "BUTTON";           // Enter/Space belong to a focused button
  if (e.key === " " && !onButton) $("runBtn").click();
  else if (sim.state !== "build") return;
  else if (ARROWS[e.key]) {
    const k = e.shiftKey ? 5 : 1, [dx, dy] = ARROWS[e.key];
    if (!controller.nudge(dx * k, dy * k)) return;
    const s = controller.selectedSpec || controller.ghost; say(`${s.x}, ${s.y}`);
  }
  else if (e.key === "Enter" && !onButton) { if (!controller.placeGhost()) return; }
  else if (e.key === "r" || e.key === "]") { if (!e.repeat) controller.rotateSelected(1, true); }
  else if (e.key === "R" || e.key === "[") { if (!e.repeat) controller.rotateSelected(-1, true); }
  else if (e.key === "?") { const t = controller.selectedSpec?.type || selected; if (t && hasShow(t)) openTry(t); }
  else if (e.key === "." || e.key === ",") {
    const n = sim.placed.length; if (!n) return;
    controller.select((controller.selectedIdx + (e.key === "." ? 1 : -1) + n) % n);
    say(`${labelOf(controller.selectedSpec.type)} selected.`);
  }
  else if (e.key === "Delete" || e.key === "Backspace") controller.deleteSelected();
  else if (e.key === "Escape") controller.select(-1);
  else return;
  e.preventDefault();
});

// ---------------------------------------------------------------- level menu
const LEVEL_BANDS = [
  { name: "One or two parts", from: 1, to: 5 },
  { name: "Three parts", from: 6, to: 9 },
  { name: "Chain reactions", from: 10, to: 13 },
  { name: "Two things at once", from: 14, to: 16 },
  { name: "Big machines", from: 17, to: 19 },
  { name: "The finale", from: 20, to: 20 },
];
function buildMenu(){
  const dlg = $("levelMenu"), progress = getProgress();
  const starsOf = (l) => progress[l.id]?.solved ? starsForParts(l, progress[l.id].bestParts) : 0;
  const solved = OFFICIAL_LEVELS.filter(l => progress[l.id]?.solved).length, stars = OFFICIAL_LEVELS.reduce((n, l) => n + starsOf(l), 0);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const band = (name, levels) => {
    const grid = el("div", "lvlgrid");
    for (const [n, l] of levels) {
      const b = el("button", starsOf(l) ? "solved" : ""); b.type = "button"; b.dataset.id = l.id;
      if (current && l.id === current.id) b.classList.add("current");
      b.append(el("span", "n", n), el("span", "nm", l.title));
      const i = OFFICIAL_LEVELS.indexOf(l);
      if (!isOpen(OFFICIAL_LEVELS, i, progress)) { b.disabled = true; b.setAttribute("aria-label", `Level ${i + 1}, ${l.title}, locked. Solve level ${i} first.`); b.insertAdjacentHTML("beforeend", '<svg class="lock" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'); }
      if (starsOf(l)) { const s = el("span", "tick", starGlyphs(starsOf(l))); s.setAttribute("aria-label", `solved, ${starsOf(l)} of 3 stars`); b.append(s); }
      b.onclick = () => { dlg.close(); if (location.hash === "#/play/" + l.id) route(); else openLevel(l); };
      grid.append(b);
    }
    return [el("div", "lvlband", name), grid];
  };
  const head = el("h3", "", "Levels "); const sub = el("span", "lvlsum", `${solved}/${OFFICIAL_LEVELS.length} solved · ${stars}/${OFFICIAL_LEVELS.length * 3} ★`); head.append(sub);
  const order = solved < OFFICIAL_LEVELS.length ? [el("p", "hint", "Solve a level to open the next one. Practice and Lab are always open.")] : [];
  const note = PRACTICE_LEVELS.some(l => progress[l.id]?.solved) ? [el("p", "hint", "Thirteen levels are new and bigger. The ones they replaced are under Practice, with your stars.")] : [];
  const menu = el("menu"), close = el("button", "", "Close"); close.onclick = () => dlg.close(); menu.append(close);
  dlg.replaceChildren(head, ...order, ...note,
    ...LEVEL_BANDS.flatMap(b => band(b.name, OFFICIAL_LEVELS.slice(b.from - 1, b.to).map((l, i) => [String(b.from + i).padStart(2, "0"), l]))),
    ...band("Practice · short puzzles", PRACTICE_LEVELS.map((l, i) => [`P${i + 1}`, l])),
    ...band("Lab · one new part each", LAB_LEVELS.map((l, i) => [`L${i + 1}`, l])), menu);
}
function openMenu() { buildMenu(); const d = $("levelMenu"); d.showModal(); const c = d.querySelector(".current"); if (c) c.focus(); }
function refreshMenuMarks(){ if (current) updateHeader(); }
$("menuBtn").onclick = openMenu;

// ---------------------------------------------------------------- screens
function showScreen(name) {
  document.body.dataset.screen = name;
  screens.editor.hidden = name !== "editor";
  screens.browse.hidden = name !== "browse";
  for (const el of playParts) el.hidden = name !== "play";
  $("communityLikeBtn").hidden = true; // the community route shows it again
  if (name !== "play") $("levelTitle").textContent = name === "editor" ? "Level editor" : "Community levels";
  if (name !== "editor" && editorInstance && editorInstance.mounted) editorInstance.unmount();
}

async function route() {
  const hash = location.hash || "#/play";

  // #/editor — lazy-load is async; a load failure must not break navigation.
  if (hash === "#/editor") {
    showScreen("editor");
    try {
      if (!editorInstance) {
        const { Editor } = await import("./editor.js");
        editorInstance = new Editor($("editorCanvas"), {
          onPublished: (id) => { location.hash = `#/play/community/${id}`; },
          onTest: () => { location.hash = "#/test"; },
        });
      }
      if (!editorInstance.mounted && location.hash === "#/editor") editorInstance.mount();
    } catch { /* editor failed to load — stay on the editor screen, no crash */ }
    return;
  }

  // #/test — play the editor's draft with its own tray, exactly as visitors will.
  if (hash === "#/test") {
    if (!editorInstance) { location.replace("#/editor"); return; } // e.g. after a reload
    showScreen("play");
    loadLevel({ ...editorInstance.draft(), id: "draft", title: "Testing your level" }, "test");
    return;
  }

  // #/browse or #/browse/<tab> — renderBrowse fetches from PocketBase; guard it.
  const browseMatch = hash.match(/#\/browse(?:\/(.+))?/);
  if (browseMatch) {
    showScreen("browse");
    const tab = browseMatch[1] || "recent";
    try {
      const { renderBrowse } = await import("./browse.js");
      document.querySelectorAll("[data-tab]").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.tab === tab);
        btn.onclick = () => { location.hash = `#/browse/${btn.dataset.tab}`; };
      });
      await renderBrowse($("browseGrid"), tab);
    } catch { /* browse fetch failed (offline/timeout) — renderBrowse shows its own message */ }
    return;
  }

  // #/play/community/<id>
  const communityMatch = hash.match(/#\/play\/community\/(.+)/);
  if (communityMatch) {
    showScreen("play");
    const levelId = communityMatch[1];
    const { getLevel, recordPlay } = await import("./cloud.js");
    const { validateLevel } = await import("./level.js");

    try {
      const rec = await getLevel(levelId);
      if (!rec) {
        showMessage("Level not found"); return;
      }

      const validation = validateLevel(rec.data);
      if (!validation.ok) {
        showMessage("This level needs a newer version of the game"); return;
      }

      // Load the community level
      loadLevel({
        ...rec.data, stages: undefined, limit: undefined, patient: undefined, // only the built-in levels have these
        id: `community-${levelId}`,
        title: rec.title || "Community Level"
      }, "community");

      // Record play (best-effort, non-blocking)
      recordPlay(levelId).catch(() => {});

      // Show + wire the community Like button for this level
      try {
        const likeBtn = document.getElementById("communityLikeBtn");
        if (likeBtn) {
          likeBtn.hidden = false;
          const { mountLikeButton } = await import("./browse.js");
          mountLikeButton(likeBtn, levelId);
        }
      } catch { /* like is optional — never block play */ }

    } catch (err) {
      showMessage("The level could not be loaded");
    }
    return;
  }

  // #/play/<id>, or where the player left off: the first level not solved yet
  showScreen("play");
  const playMatch = hash.match(/#\/play\/(.+)/);
  let lvl = playMatch && ALL_LEVELS.find(l => l.id === playMatch[1]);
  const at = OFFICIAL_LEVELS.indexOf(lvl), locked = !isOpen(OFFICIAL_LEVELS, at);
  if (!lvl || locked) lvl = firstUnsolved() || OFFICIAL_LEVELS[0];
  loadLevel(lvl, OFFICIAL_LEVELS.includes(lvl) ? "official" : "lab");
  if (locked) { history.replaceState(null, "", "#/play/" + lvl.id); notify(`Level ${at + 1} opens when level ${at} is solved.`); }
}
window.addEventListener("hashchange", route);
if (typeof ResizeObserver === "function") new ResizeObserver(() => resize()).observe(canvas); else window.addEventListener("resize", resize);

applyTheme(loadTheme()); fillThemeSelect();
if (document.fonts) document.fonts.ready.then(clearWorkshopPictures); // letters on the parts use the web font

// Mute button — toggles a visual state class (keeps the SVG icon intact).
function updateMuteButton() {
  const btn = document.getElementById("muteBtn");
  const muted = isMuted();
  btn.classList.toggle("muted", muted);
  btn.title = muted ? "Sound off" : "Sound on";
  btn.setAttribute("aria-pressed", muted ? "true" : "false");
}
document.getElementById("muteBtn").onclick = () => {
  setMuted(!isMuted());
  updateMuteButton();
};
updateMuteButton();

new MutationObserver(()=>{ const newTheme = document.documentElement.dataset.theme; preloadSprites(newTheme).then(() => { if (sim) buildPalette(); draw(); }); }).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
preloadSprites(loadTheme()).then(() => {
  route();
  requestAnimationFrame(tick);
});

// register SW
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});

// --- Phase 2: optional cloud (never blocks the game) ---
// Every cloud touchpoint is wrapped so a backend failure can never break play.
mountAccountUI({ onAuthChange: async () => {
  try { await pullProgress(); } catch {}
  refreshMenuMarks(); setIndicator();
  // rebuild the level menu if it's open so ✓ marks reflect the new auth state
  if (document.getElementById("levelMenu").open) buildMenu();
} });
cloudInit().then(async () => {
  setIndicator();
  if (cloudUser()) { await pullProgress(); refreshMenuMarks(); }
}).catch(() => {});  // truly non-blocking — game already runs regardless
document.getElementById("lbBtn").onclick = async () => {
  const body = document.getElementById("lbBody");
  body.innerHTML = ""; // safe: we rebuild with textContent below
  const h = document.createElement("h3"); h.textContent = "Leaderboard — " + (current ? current.title : ""); body.appendChild(h);
  if (!cloud.available) { const p=document.createElement("p"); p.className="hint"; p.textContent="Offline — leaderboards need a connection."; body.appendChild(p); }
  else {
    const rows = await leaderboard(current.id);
    if (!rows.length) { const p=document.createElement("p"); p.className="hint"; p.textContent="No solves yet. Be the first!"; body.appendChild(p); }
    else {
      const ol = document.createElement("ol");
      rows.forEach(r => { const li=document.createElement("li");
        li.textContent = `${r.name} — ${r.parts} part${r.parts===1?"":"s"}, ${(r.ms/1000).toFixed(1)}s`;
        if (r.isMe) li.style.fontWeight = "700"; ol.appendChild(li); });
      body.appendChild(ol);
    }
  }
  document.getElementById("lbDlg").showModal();
};
