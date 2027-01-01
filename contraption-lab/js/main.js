import { OFFICIAL_LEVELS } from "./levels/official.js";
import { DEMO_TRACK_D_LEVELS } from "./levels/demo-track-d.js";
import { DEMO_TRACK_E_LEVELS } from "./levels/demo-track-e.js";
import { Sim, isRotatable } from "./engine.js";
import { drawWorld, resizeCanvas } from "./render.js";
import { worldToScreen, fitTransform } from "./geom.js";
import { tokens, applyTheme, loadTheme, THEMES } from "./theme.js";
import { PARTS, makePart } from "./parts.js";
import { PlacementController, trayAngle } from "./input.js";
import { recordSolve, isSolved, getProgress } from "./progress.js";
import { init as cloudInit, cloud, user as cloudUser, pushProgress, pullProgress, leaderboard } from "./cloud.js";
import { mountAccountUI, setIndicator } from "./auth-ui.js";
import { preloadSprites, resolveSprite } from "./sprites.js";
import { iconSVG, hasIcon } from "./part-icons.js";
import { sfx, setMuted, isMuted } from "./sound.js";
import { Fx, impactIntensity } from "./fx.js";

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
                 ...(await m.geomRayCases()), ...(await m.buttonGateCases()), ...(await m.portalCases()), ...(await m.playCases()) ]);
  });
}

// Lab levels: one small proof-of-mechanic level per experimental part (Track D/E:
// saw, one-way, zipline, laser+mirror, cheese+mouse, outlet+motor, cannon, vacuum,
// scissors). Playable from the "Lab" band of the level menu; deliberately NOT part
// of the 20-level official arc (no "Next" chaining, no level number).
const LAB_LEVELS = [...DEMO_TRACK_D_LEVELS, ...DEMO_TRACK_E_LEVELS];
const ALL_LEVELS = [...OFFICIAL_LEVELS, ...LAB_LEVELS];

const $ = (id) => document.getElementById(id);
const canvas = $("stage");
const ctx = canvas.getContext("2d");
let transform, sim, controller, selected = null, remaining = {}, current = null;
let mode = "official";        // "official" | "lab" | "community" | "test" (a draft from the editor)
let trail = [], lastTrail = null; // ball path of the running try / of the last failed one
let fails = 0;                // failed tries since the level was opened
let hintStep = 0;             // 0 = none, 1 = the sentence, 2 = sentence + outline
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
  sel.onchange = () => applyTheme(sel.value);
}

// ---------------------------------------------------------------- parts tray
// remaining[] is DERIVED from sim.placed — the sim is the single source of truth.
function recomputeRemaining() {
  remaining = {};
  current.inventory.forEach(i => remaining[i.type] = (remaining[i.type] || 0) + i.count);
  sim.placed.forEach(s => { if (s.type in remaining) remaining[s.type]--; });
}
// Keep a usable part chosen: the current one while any are left, else the next type.
function autoSelect() {
  if (selected && remaining[selected] > 0) return;
  const next = current.inventory.find(i => remaining[i.type] > 0);
  selected = next ? next.type : null;
}
function setSelected(type) {
  selected = type;
  for (const c of $("palette").children) { c.classList.toggle("sel", c.dataset.type === type); c.setAttribute("aria-pressed", c.dataset.type === type); }
}
function buildPalette() {
  recomputeRemaining(); autoSelect();
  const pal = $("palette");
  const focused = document.activeElement && pal.contains(document.activeElement) ? document.activeElement.dataset.type : null;
  pal.innerHTML = "";
  pal.classList.toggle("many", current.inventory.length > 9);
  for (const inv of current.inventory) {
    const left = remaining[inv.type];
    const b = document.createElement("button");
    b.type = "button"; b.className = "parttile"; b.dataset.type = inv.type;
    b.disabled = left <= 0;
    b.title = labelOf(inv.type);
    b.setAttribute("aria-label", `${labelOf(inv.type)}, ${left} left`);
    const thumb = document.createElement("span"); thumb.className = "ptthumb";
    if (hasIcon(inv.type)) thumb.innerHTML = iconSVG(inv.type); else thumb.textContent = labelOf(inv.type).slice(0, 2);
    const name = document.createElement("span"); name.className = "ptname"; name.textContent = labelOf(inv.type);
    const badge = document.createElement("span"); badge.className = "ptbadge"; badge.textContent = `×${left}`;
    b.append(thumb, name, badge);
    wireTile(b, inv.type);
    pal.appendChild(b);
  }
  setSelected(selected);
  if (focused) { const t = [...pal.children].find(c => c.dataset.type === focused && !c.disabled); (t || canvas).focus(); }
  syncButtons(); syncGuide();
}
// A tile works both ways: click it and then the field, or drag it straight out.
function wireTile(b, type) {
  let start = null, dragging = false;
  b.addEventListener("pointerdown", (e) => {
    if (b.disabled || sim.state !== "build" || (e.pointerType === "mouse" && e.button !== 0)) return;
    start = { x: e.clientX, y: e.clientY }; dragging = false;
    try { b.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
  });
  b.addEventListener("pointermove", (e) => {
    if (!start) return;
    if (!dragging && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8) return;
    if (!dragging) { dragging = true; setSelected(type); controller.select(-1); }
    controller.trayDrag(type, e);
  });
  b.addEventListener("pointerup", (e) => { if (start && dragging) controller.trayDrop(type, e); start = null; });
  b.addEventListener("pointercancel", () => { start = null; if (dragging) { controller.ghost = null; controller.focus = null; } dragging = false; });
  b.addEventListener("click", (e) => {
    if (dragging) { dragging = false; return; }
    setSelected(type);
    if (controller) controller.select(-1);
    if (e.detail === 0) { canvas.focus(); controller.nudge(0, 0); say(`${labelOf(type)} chosen. Arrow keys move it, Enter places it.`); } // chosen with the keyboard
  });
}

// ---------------------------------------------------------------- goal line, hints, guide
const hintOf = (level) => (level && level.hint) || null;
const isFirstLesson = () => mode === "official" && current.id === OFFICIAL_LEVELS[0].id && !isSolved(current.id);
// Is the hinted part where the hint wants it (near enough to be obviously right)?
function hintPlaced() {
  const h = hintOf(current); if (!h || !h.part) return false;
  return sim.placed.some(p => p.type === h.part.type && Math.hypot(p.x - h.part.x, p.y - h.part.y) <= 45 && Math.abs((p.angle || 0) - (h.part.angle || 0)) < 0.01);
}
function syncGuide() {
  if (!current || !sim) return;
  const text = $("objText"), lesson = isFirstLesson() && sim.state === "build", h = hintOf(current);
  let msg = current.goalText || (mode === "test" ? "Solve your level with the parts in its tray." : "Get the ball to the target."), tip = false, pulse = null;
  if (lesson && h) {
    tip = true;
    if (!sim.placed.length) { msg = "Drag the ramp onto the glowing outline."; pulse = "tile"; }
    else if (!hintPlaced()) msg = "Almost: slide the ramp onto the outline. The round arrows turn it.";
    else { msg = "Now press Run and watch the ball."; pulse = "run"; }
  } else if (hintStep && h) { msg = h.text; tip = true; }
  if (text.textContent !== msg) text.textContent = msg;
  text.classList.toggle("tip", tip);
  for (const c of $("palette").children) c.classList.toggle("pulse", pulse === "tile");
  $("runBtn").classList.toggle("pulse", pulse === "run");
  $("hintBtn").hidden = !h || lesson || (isFirstLesson() && !fails);
  $("hintBtnLabel").textContent = hintStep === 0 ? "Hint" : hintStep === 1 && h && h.part ? "Show me" : "Hide";
}
function hintGhost() {
  const h = hintOf(current);
  if (!h || !h.part || sim.state !== "build" || hintPlaced()) return null;
  return hintStep === 2 || isFirstLesson() ? ghostOf(h.part) : null;
}
$("hintBtn").onclick = () => { const h = hintOf(current); hintStep = (hintStep + 1) % (h && h.part ? 3 : 2); syncGuide(); };

// Stars are awarded against `par.parts`: ≤par = ★★★, ≤par+2 = ★★☆, solved = ★☆☆.
// Community levels (no par) always read as 1 star.
function starsForParts(level, parts) {
  const par = level.par && typeof level.par.parts === "number" ? level.par.parts : null;
  if (par == null) return 1;
  return parts <= par ? 3 : parts <= par + 2 ? 2 : 1;
}
const starGlyphs = (stars) => "★★★☆☆".slice(3 - stars, 6 - stars);

function updateHeader() {
  const i = OFFICIAL_LEVELS.findIndex(l => l.id === current.id), li = LAB_LEVELS.findIndex(l => l.id === current.id);
  $("levelTitle").textContent = (current.title || "Your level") + (isSolved(current.id) ? " ✓" : "");
  $("objNum").textContent = i >= 0 ? String(i + 1).padStart(2, "0") : li >= 0 ? `L${li + 1}` : "★";
  const rec = getProgress()[current.id], solved = rec && rec.solved && mode !== "test";
  $("bestStat").textContent = solved ? `Best: ${rec.bestParts} part${rec.bestParts === 1 ? "" : "s"}, ${(rec.bestMs / 1000).toFixed(1)} s` : mode === "test" ? "Test" : "Not solved yet";
  $("starRating").textContent = solved ? starGlyphs(starsForParts(current, rec.bestParts)) : "";
}

// ---------------------------------------------------------------- level life cycle
function loadLevel(level, asMode) {
  current = level; mode = asMode;
  selected = null; trail = []; lastTrail = null; fails = 0; hintStep = 0; undoClear = null;
  sim = new Sim(level);
  sim.onEvent = handleSimEvent; // drives both sound and visual fx
  fx.clear();
  if (controller) controller.setSim(sim); else controller = makeController();
  $("backToEditorBtn").hidden = mode !== "test";
  $("lbBtn").hidden = mode === "community" || mode === "test"; // leaderboards are per built-in level
  hideBanner();
  updateHeader();
  buildPalette();
  syncPartCtl();
  resize();
}
// ⟲ ✕ ⟳: pinned under the selected part, or above it when there is no room below, and
// always fully inside the field.
function syncPartCtl(spec = controller && controller.selectedSpec, leaving = false) {
  const ctl = $("partCtl");
  ctl.hidden = !spec || !sim || sim.state !== "build" || leaving;
  $("palette").parentElement.classList.toggle("dropzone", !!leaving);
  if (ctl.hidden || !transform) return;
  const rotatable = isRotatable(spec.type);
  $("rotL").disabled = $("rotR").disabled = !rotatable;
  const css = canvas.clientWidth / canvas.width || 1;
  let lo = Infinity, hi = -Infinity, x = 0, n = 0;
  for (const b of sim.bodiesOf(spec)) { lo = Math.min(lo, b.bounds.min.y); hi = Math.max(hi, b.bounds.max.y); x += b.position.x; n++; }
  const toCss = (wy) => worldToScreen(0, wy, transform).y * css;
  const H = 44, W = 76, gap = 14;
  let top = toCss(hi) + gap;
  if (top + H > canvas.clientHeight - 4) top = toCss(lo) - gap - H;
  ctl.style.top = `${Math.max(4, Math.min(canvas.clientHeight - H - 4, top))}px`;
  ctl.style.left = `${Math.max(W, Math.min(canvas.clientWidth - W, worldToScreen(x / (n || 1), 0, transform).x * css))}px`;
}
const RUN_ICON = '<path d="M7 5v14l12-7z"/>', STOP_ICON = '<path d="M6 6h12v12H6z"/>';
function syncButtons() {
  const running = sim.state === "running", ended = sim.state === "won" || sim.state === "lost";
  $("runBtn").classList.toggle("running", running);
  $("runBtnIcon").innerHTML = running ? STOP_ICON : RUN_ICON;
  $("runBtnLabel").textContent = running ? "STOP" : ended ? "AGAIN" : "RUN";
  const undo = !!undoClear && !sim.placed.length;
  $("resetBtn").textContent = undo ? "Undo" : "Clear";
  $("resetBtn").title = undo ? "Put the parts back" : "Take every part back to the tray";
  $("resetBtn").disabled = running || (!undo && !sim.placed.length);
}
function startRun() {
  controller.select(-1); hideBanner();
  trail = []; sim.run(); sfx("run");
  syncButtons(); syncPartCtl(); syncGuide();
}
// Back to building, with every part where the player left it.
function backToBuild() {
  sim.reset(); hideBanner(); buildPalette(); syncPartCtl();
}
function clearParts() {
  if (undoClear && !sim.placed.length) { for (const s of undoClear) sim.addPlayerPart(s.type, s.x, s.y, s.angle); undoClear = null; }
  else { undoClear = sim.placed.map(s => ({ ...s })); sim.placed.length = 0; }
  controller.select(-1); backToBuild();
}
$("runBtn").onclick = () => { if (sim.state === "build") startRun(); else backToBuild(); };
$("resetBtn").onclick = clearParts;

// Every physics event drives sound AND visuals. fx is render-only.
function handleSimEvent(name, data = {}) {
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
  } else if (name === "cut") {
    fx.addTrauma(0.18); spark(data.x, data.y, { count: 10, color: "#eef3f7", speed: 220, size: 1.8, life: 260, gravity: 300 });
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
  }
}

function makeController() {
  const edited = () => { undoClear = null; lastTrail = null; syncButtons(); syncGuide(); };
  return new PlacementController(canvas, sim, {
    getTransform: () => transform,
    getSelectedType: () => selected,
    remaining: (t) => remaining[t] ?? 0,
    trayAngle: (t) => trayAngle(current, t),
    onPlaced: (type) => {
      edited(); buildPalette(); sfx("place");
      const last = sim.placed[sim.placed.length - 1];
      fx.burst(last.x, last.y, { count: 7, color: tokens().accent || "#fff", speed: 130, size: 2, life: 300, gravity: 200 });
      say(`${labelOf(type)} placed at ${last.x}, ${last.y}.`);
    },
    onRemoved: () => { edited(); buildPalette(); sfx("remove"); say("Part back in the tray."); },
    onEdited: edited,
    onNothingToPlace: () => {
      if (!current.inventory.length || Object.values(remaining).every(n => n <= 0)) return; // all placed: a tap just deselects
      $("trayHint").classList.remove("pulse"); void $("trayHint").offsetWidth; $("trayHint").classList.add("pulse");
    },
    onSelect: (spec, leaving) => syncPartCtl(spec, leaving),
    onChange: () => { /* the frame loop redraws */ },
  });
}

// ---------------------------------------------------------------- drawing
function resize(){ if (!current || !onPlayScreen() || !canvas.clientWidth) return; transform = resizeCanvas(canvas, current.world).transform; draw(); syncPartCtl(); }
let reducedMotion = (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) ?? false;
fx.setReducedMotion(reducedMotion);
if (window.matchMedia) {
  try { window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", e => { reducedMotion = e.matches; fx.setReducedMotion(reducedMotion); }); } catch {}
}
const ghostOf = (g) => { try { return { bodies: makePart(g.type, { x: g.x, y: g.y, angle: g.angle ?? trayAngle(current, g.type) }).bodies, valid: g.valid }; } catch { return null; } };
function viewOptions(nowTs) {
  const running = sim.state === "running";
  const selSpec = sim.state === "build" ? controller.selectedSpec : null;
  return {
    ghost: controller.ghost ? ghostOf(controller.ghost) : null,
    hint: hintGhost(),
    trail: running ? null : lastTrail,
    selectedBodies: selSpec ? sim.bodiesOf(selSpec) : null,
    themeId: document.documentElement.dataset.theme,
    now: typeof nowTs === "number" ? nowTs : performance.now(),
    running, reducedMotion, fx,
    dwell: running && current.goal ? Math.min(1, (sim.dwell || 0) / (current.goal.ms || 500)) : 0, // 0..1 towards the win
  };
}
function draw(nowTs){
  if (!sim || !transform) return;
  const opts = viewOptions(nowTs);
  drawWorld(ctx, sim, transform, tokens(), opts);
  drawLoupe(opts);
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
  drawWorld(loupeCtx, sim, { scale: k, ox: loupe.width / 2 - f.x * k, oy: loupe.height / 2 - f.y * k }, tokens(), { ...opts, fx: null, loupe: true });
}

let last = 0;
function tick(ts){
  const dt = last ? ts - last : 16; last = ts;
  requestAnimationFrame(tick);
  if (!sim || !onPlayScreen()) return; // editor/browse draw for themselves
  fx.update(dt);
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
// Result card. `lines` = [class, text] pairs, `buttons` = [label, action, isMain].
function showCard(lines, buttons = []) {
  const card = document.createElement("div"); card.className = "bannercard";
  for (const [cls, text] of lines) { const d = document.createElement("div"); d.className = cls; d.textContent = text; card.append(d); }
  if (buttons.length) {
    const row = document.createElement("div"); row.className = "bannerbtns";
    for (const [label, fn, main] of buttons) { const b = document.createElement("button"); b.type = "button"; b.textContent = label; if (main) b.className = "go"; b.onclick = fn; row.append(b); }
    card.append(row);
  }
  const banner = $("banner"); banner.replaceChildren(card); banner.hidden = false;
  const go = card.querySelector(".go"); if (go) go.focus({ preventScroll: true });
}
const showMessage = (text) => showCard([["small", text]], [["Levels", openMenu, true]]);
const nextOfficialLevel = (level) => OFFICIAL_LEVELS[OFFICIAL_LEVELS.findIndex(l => l.id === level.id) + 1] || null;
const firstUnsolved = () => OFFICIAL_LEVELS.find(l => !isSolved(l.id)) || null;
const openLevel = (l) => { location.hash = "#/play/" + l.id; };

function onWin(){
  const used = sim.partsUsed(), ms = Math.round(sim.elapsed), stars = starsForParts(current, used);
  lastTrail = null;
  const tk = tokens();
  if (current.goal && current.goal.zone) fx.confetti(current.goal.zone.x, current.goal.zone.y, [tk.goal || "#52e0a3", tk.accent || "#ffd166", tk.partFill || "#3a6bb8", "#ffffff"]);
  fx.addTrauma(0.4);
  flashScreen();
  sfx("win");
  syncButtons();
  const stats = `${used} part${used === 1 ? "" : "s"} · ${(ms / 1000).toFixed(1)} s`;
  if (mode === "test") {
    const problem = editorInstance ? editorInstance.markSolved(used) : null;
    showCard([["big", "Solved!"], ["small", problem || `${stats}. This level can be published.`]], [["Back to the editor", () => { location.hash = "#/editor"; }, true], ["Play again", backToBuild]]);
    return;
  }
  recordSolve(current.id, used, ms);
  updateHeader();
  const lines = [["big", "Solved!"]], again = ["Play again", backToBuild];
  if (mode !== "community") lines.push(["banner-stars", starGlyphs(stars)]);
  lines.push(["small", stats]);
  if (stars < 3 && current.par) lines.push(["small", `Use ${current.par.parts} part${current.par.parts === 1 ? "" : "s"} for three stars.`]);
  const next = mode === "official" ? nextOfficialLevel(current) : null;
  if (next) showCard(lines, [again, [`Next: ${next.title} →`, () => openLevel(next), true]]);
  else {
    const open = mode === "official" ? firstUnsolved() : null;
    if (mode === "official" && !open) lines.push(["small", "You solved all twenty levels. Try the Lab, or build one of your own."]);
    showCard(lines, [again, open ? [`Next: ${open.title} →`, () => openLevel(open), true] : ["More levels", openMenu, true]]);
  }
  pushProgress(getProgress());
}
const LOST_TEXT = { fell: ["The ball fell out", "The dotted line shows where it went."], stuck: ["The ball got stuck", "The dotted line shows where it stopped."], time: ["Time's up", "The ball has 30 seconds to reach the target."] };
function onLost(){
  fails++; lastTrail = trail; fx.addTrauma(0.3); sfx("lost"); syncButtons();
  const [big, small] = LOST_TEXT[sim.lostReason] || LOST_TEXT.time;
  const buttons = [["Try again", backToBuild, true]], h = hintOf(current);
  if (fails >= 2 && h && hintStep < 2 && !isFirstLesson()) buttons.unshift(["Give me a hint", () => { hintStep = Math.min(h.part ? 2 : 1, hintStep + 1); backToBuild(); }]);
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
$("rotL").onclick = () => { if (controller.rotateSelected(-1)) sfx("turn"); };
$("rotR").onclick = () => { if (controller.rotateSelected(1)) sfx("turn"); };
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
  else if (e.key === "r" || e.key === "]") { if (controller.rotateSelected(1)) sfx("turn"); }
  else if (e.key === "R" || e.key === "[") { if (controller.rotateSelected(-1)) sfx("turn"); }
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
  { name: "Basics", from: 1, to: 5 },
  { name: "Mechanics", from: 6, to: 10 },
  { name: "Chains", from: 11, to: 17 },
  { name: "Finale", from: 18, to: 20 },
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
      if (starsOf(l)) { const s = el("span", "tick", starGlyphs(starsOf(l))); s.setAttribute("aria-label", `solved, ${starsOf(l)} of 3 stars`); b.append(s); }
      b.onclick = () => { dlg.close(); if (location.hash === "#/play/" + l.id) route(); else openLevel(l); };
      grid.append(b);
    }
    return [el("div", "lvlband", name), grid];
  };
  const head = el("h3", "", "Levels "); const sub = el("span", "lvlsum", `${solved}/${OFFICIAL_LEVELS.length} solved · ${stars}/${OFFICIAL_LEVELS.length * 3} ★`); head.append(sub);
  const menu = el("menu"), close = el("button", "", "Close"); close.onclick = () => dlg.close(); menu.append(close);
  dlg.replaceChildren(head,
    ...LEVEL_BANDS.flatMap(b => band(b.name, OFFICIAL_LEVELS.slice(b.from - 1, b.to).map((l, i) => [String(b.from + i).padStart(2, "0"), l]))),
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
        ...rec.data,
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
  const lvl = (playMatch && ALL_LEVELS.find(l => l.id === playMatch[1])) || firstUnsolved() || OFFICIAL_LEVELS[0];
  loadLevel(lvl, LAB_LEVELS.includes(lvl) ? "lab" : "official");
}
window.addEventListener("hashchange", route);
if (typeof ResizeObserver === "function") new ResizeObserver(() => resize()).observe(canvas); else window.addEventListener("resize", resize);

applyTheme(loadTheme()); fillThemeSelect();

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

new MutationObserver(()=>{ const newTheme = document.documentElement.dataset.theme; preloadSprites(newTheme).then(draw); }).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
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
