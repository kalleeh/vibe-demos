/* Flygverkstan — spelets tillstånd, kamera, pekstyrning och gränssnitt. */
import * as THREE from "three";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";
import * as D from "./data.js";
import { GEO, buildPart, applyPaint, boltSpecs, boltCount, makeBolt, placeBolt } from "./models.js";
import { makeHangar, makeSky, BENCH_Y } from "./world.js";
import { sfx, unlock, setSound, engine, stopEngine } from "./sound.js";

const $ = id => document.getElementById(id);
const { kr, SLOTS, SLOT_NAME, PARTS, MODELS, TOOLS, COLORS } = D;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = THREE.MathUtils.clamp;

/* ── Tillstånd ────────────────────────────────────────────────────── */
const KEY = "flygverkstan.v1";
const fresh = () => ({ money: 5000, model: 0, mount: {}, inv: {}, color: "red", order: null, orders: [], sold: 0, models: [0], tool: 0, sound: true, intro: false, at: 0, set: null });
let S = fresh();
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && typeof o.money === "number") S = { ...S, ...o }; } catch { /* trasig sparfil: börja om */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* privat läge: spelet går ändå */ } };

const ik = (slot, tier, m = S.model) => `${m}:${slot}:${tier}`;
const own = (slot, tier) => S.inv[ik(slot, tier)] || 0;
const give = (slot, tier, n, m = S.model) => { const k = ik(slot, tier, m); S.inv[k] = (S.inv[k] || 0) + n; if (!S.inv[k]) delete S.inv[k]; };
const tiers = () => Object.fromEntries(Object.entries(S.mount).map(([s, v]) => [s, v.tier]));
const open = slot => S.mount[slot] ? S.mount[slot].bolts.filter(b => b == null).length : 0;
const complete = () => SLOTS.every(s => S.mount[s] && !open(s));
const quality = () => { const b = Object.values(S.mount).flatMap(v => v.bolts).filter(q => q != null); return b.length ? b.reduce((a, q) => a + q, 0) / b.length : 0; };
const result = () => ({ ...D.stats(S.model, tiers()), quality: quality(), color: S.mount.paint ? S.color : null });
const worth = () => S.money + D.buildCost(S.model, tiers()) + Object.entries(S.inv).reduce((n, [k, c]) => { const [m, s, t] = k.split(":"); return n + c * D.price(+m, s, +t); }, 0);

/* ── Rendering ────────────────────────────────────────────────────── */
// ACES bleker starka färger. Khronos PBR Neutral behåller dem och rundar bara av högdagrarna.
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color; }", `
vec3 CustomToneMapping( vec3 color ) {
  color *= toneMappingExposure;
  float x = min( color.r, min( color.g, color.b ) );
  color -= x < 0.08 ? x - 6.25 * x * x : 0.04;
  float peak = max( color.r, max( color.g, color.b ) );
  if ( peak < 0.76 ) return color;
  float d = 0.24, p = 1.0 - d * d / ( peak + d - 0.76 );
  color *= p / peak;
  return mix( color, vec3( p ), 1.0 - 1.0 / ( 0.15 * ( peak - p ) + 1.0 ) );
}`);
const canvas = $("view");
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
catch (e) { $("boot").innerHTML = "<p>Spelet behöver 3D-grafik (WebGL),<br>som är avstängt i den här webbläsaren.</p>"; throw e; }
let ratio = Math.min(devicePixelRatio, 2);
renderer.setPixelRatio(ratio);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.CustomToneMapping;
renderer.toneMappingExposure = .72;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const pmrem = new THREE.PMREMGenerator(renderer), env = pmrem.fromScene(new RoomEnvironment(renderer), .04).texture;

const hangar = makeHangar(); hangar.environment = env;
let sky = null;
const plane = new THREE.Group(), benchPos = new THREE.Vector3(0, BENCH_Y, 0);
plane.position.copy(benchPos); hangar.add(plane);
const camera = new THREE.PerspectiveCamera(40, 1, .1, 1500);
const cam = { yaw: .75, pitch: .3, dist: 10, target: benchPos.clone() }, goal = { yaw: .75, pitch: .3, dist: 10, target: benchPos.clone() };
let W = 1, H = 1, free = { w: 1, h: 1 }, busyUntil = 0, mode = "build";
const wake = (ms = 900) => { busyUntil = Math.max(busyUntil, performance.now() + ms); };

function layout() {
  W = innerWidth; H = innerHeight;
  renderer.setSize(W, H, false); camera.aspect = W / H;
  const land = W > H, r = $("sheet").getBoundingClientRect(), away = mode !== "build" && mode !== "bolt";
  const sw = !away && land ? r.width : 0, sh = !away && !land ? r.height : 0, top = away ? 0 : 56;
  free = { w: W - sw, h: H - sh - top };
  if (mode === "pilot") return;
  camera.setViewOffset(W, H, sw / 2, (sh - top) / 2, W, H);
  camera.updateProjectionMatrix(); wake();
}
const fitDist = (hw, hh) => { const t = Math.tan(camera.fov * Math.PI / 360); return Math.max(hw / (t * free.w / H), hh / (t * free.h / H)); };
function overview() { const f = GEO[S.model].fit; goal.target.copy(benchPos).add(new THREE.Vector3(-.1, -.1, 0)); goal.dist = fitDist(f, 1.75) + 1; goal.pitch = clamp(goal.pitch, .15, .5); wake(1600); }
const shortest = (from, to) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from));

/* ── Planet i verkstan ────────────────────────────────────────────── */
const parts = {}; // slot → { group, bolts: [Group] }
function attach(slot) {
  const { tier, bolts } = S.mount[slot];
  if (slot === "paint") return paintAll();
  const group = buildPart(slot, S.model, tier);
  const list = boltSpecs(slot, S.model).map((sp, i) => { const b = makeBolt(); placeBolt(b, sp, group); setBolt(b, bolts[i] == null ? 0 : 1); return b; });
  list.forEach(b => group.add(b)); plane.add(group);
  parts[slot] = { group, bolts: list };
}
function setBolt(b, v) { const h = b.getObjectByName("head"); h.position.y = .035 + (1 - v) * .07; h.rotation.y = v * 14; }
function detach(slot) { const p = parts[slot]; if (p) { plane.remove(p.group); dispose(p.group); delete parts[slot]; } }
function dispose(g) { g.traverse(o => { if (o.isMesh && !o.parent?.getObjectByName?.("head")) o.geometry.dispose(); }); }
function paintAll() { applyPaint(plane, S.mount.paint ? { color: S.color, tier: S.mount.paint.tier } : null); wake(); }
function rebuild() { Object.keys(parts).forEach(detach); SLOTS.forEach(s => S.mount[s] && attach(s)); paintAll(); }

/* ── Småbilder av delarna ─────────────────────────────────────────── */
const thumbScene = new THREE.Scene(), thumbCam = new THREE.PerspectiveCamera(28, 1.9, .1, 60), thumbs = new Map();
thumbScene.environment = env; { const l = new THREE.DirectionalLight("#fff", 2); l.position.set(3, 5, 4); thumbScene.add(l); }
function thumb(slot, tier) {
  const key = [slot, tier, S.model, slot === "paint" ? S.color : ""].join();
  if (!thumbs.has(key)) {
    const g = buildPart(slot, S.model, tier); if (slot === "paint") applyPaint(g, { color: S.color, tier });
    thumbScene.add(g);
    const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    const wide = slot === "wing" || slot === "tail", dir = (wide ? new THREE.Vector3(1, .8, .45) : new THREE.Vector3(.75, .4, 1)).normalize();
    thumbCam.position.copy(c).addScaledVector(dir, Math.max(s.length() * (wide ? 1.15 : 1.5), .8)); thumbCam.lookAt(c);
    const w = 228, h = 120, r = renderer.getPixelRatio();
    renderer.setViewport(0, 0, w / r, h / r); renderer.setScissor(0, 0, w / r, h / r); renderer.setScissorTest(true);
    renderer.setClearColor(0, 0); renderer.clear(); renderer.render(thumbScene, thumbCam);
    const out = document.createElement("canvas"); out.width = w; out.height = h;
    out.getContext("2d").drawImage(renderer.domElement, 0, renderer.domElement.height - h, w, h, 0, 0, w, h);
    renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); thumbScene.remove(g); thumbs.set(key, out); draw();
  }
  const src = thumbs.get(key), c = document.createElement("canvas"); c.width = src.width; c.height = src.height; c.getContext("2d").drawImage(src, 0, 0); return c;
}

/* ── Gränssnitt: byggpanelen ──────────────────────────────────────── */
let slot = "body", shown = S.money, toastT;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const btn = (text, cls, fn) => { const b = el("button", cls, text); b.onclick = fn; return b; };
function toast(t) { const e = $("toast"); e.textContent = t; e.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove("show"), 1900); }
function effect(p) {
  const pc = v => (v > 0 ? "+" : "−") + Math.round(Math.abs(v) * 100) + " %";
  const a = []; if (p.s) a.push("Fart " + pc(p.s)); if (p.r) a.push("Räckvidd " + pc(p.r)); if (p.c) a.push("Komfort +" + p.c);
  return a.join(", ") || "Billig och enkel";
}
const paintHint = () => { const w = S.order?.wishes.find(x => x.type === "color"); return w && w.value !== S.color ? `Kunden vill ha ${COLORS.find(c => c.id === w.value).adj}. Välj färg först.` : "Välj färg och måla planet."; };
const missing = s => D.needs(S.model, s).find(n => !S.mount[n] || open(n));
function hintText() {
  if (complete()) return "Alla delar sitter. Dags att provflyga!";
  const loose = SLOTS.find(s => open(s));
  if (loose) return `${SLOT_NAME[loose]}: ${open(loose)} bultar kvar att dra åt.`;
  const m = missing(slot); if (m) return `Montera ${SLOT_NAME[m].toLowerCase()} först.`;
  if (!S.mount[slot]) return PARTS[slot].some((_, t) => own(slot, t)) ? (slot === "paint" ? paintHint() : "Dra delen till planet eller tryck Montera.") : `Köp ${slot === "paint" ? "lack" : "en del"} för att fortsätta.`;
  return "Välj nästa del.";
}
function refresh(keep) {
  const r = result();
  $("stats").replaceChildren(...[["Fart", r.speed + " km/h"], ["Räckvidd", kr(r.range) + " km"], ["Komfort", r.comfort], ["Kvalitet", quality() ? Math.round(quality() * 100) + " %" : "–"]].map(([a, b]) => { const d = el("div"); d.append(el("dt", "", a), el("dd", "", b)); return d; }));
  $("hint").textContent = hintText(); $("flyRow").hidden = !complete(); $("hint").hidden = complete();
  $("chips").replaceChildren(...SLOTS.map(s => {
    const b = btn("", "chip" + (S.mount[s] ? (open(s) ? " loose" : " done") : ""), () => { slot = s; refresh(); });
    b.append(el("i"), SLOT_NAME[s]); b.setAttribute("aria-pressed", s === slot); b.dataset.slot = s;
    b.setAttribute("aria-label", SLOT_NAME[s] + (S.mount[s] ? (open(s) ? ", lösa bultar" : ", klar") : "")); return b;
  }));
  const box = $("cards"), at = keep ? [box.scrollLeft, box.scrollTop] : [0, 0];
  const list = PARTS[slot].map((p, t) => card(p, t));
  if (slot === "paint") list.unshift(swatches());
  box.replaceChildren(...list); [box.scrollLeft, box.scrollTop] = at;
  const c = $("chips"), on = c.querySelector('[aria-pressed="true"]'); c.scrollLeft = on.offsetLeft - c.clientWidth / 2 + on.offsetWidth / 2;
  $("wishes").replaceChildren(...(S.order ? S.order.wishes : []).map(w => { const ok = D.wishMet(w, r); return el("span", ok ? "ok" : "", (ok ? "✓ " : "") + D.wishText(w)); }));
  layout(); save();
}
function card(p, t) {
  const c = el("article", "card"), m = S.mount[slot], here = m && m.tier === t, cost = D.price(S.model, slot, t), n = own(slot, t);
  c.append(thumb(slot, t), el("h3", "", p.name), el("p", "", effect(p)));
  if (here) {
    if (open(slot)) c.append(btn("Dra åt bultar", "go", () => startBolts(slot)));
    else c.append(btn("Ta bort", "take", () => { unmount(slot); refresh(true); }));
  } else if (n) {
    const w = el("div", "two"), go = btn(slot === "paint" ? "Måla" : "Montera", "go", () => tryMount(slot, t)), back = btn("Ångra", "back", () => { give(slot, t, -1); pay(cost); refresh(true); toast(`Tillbaka: ${kr(cost)} kr`); });
    back.setAttribute("aria-label", `Lämna tillbaka för ${kr(cost)} kr`); w.append(go); if (!S.order?.advance) w.append(back); c.append(w);
    if (slot !== "paint") { c.classList.add("owned"); dragFrom(c, slot, t); }
  } else {
    const b = btn(`Köp ${kr(cost)} kr`, S.money < cost ? "off" : "", () => {
      if (S.money < cost) return toast(`Det fattas ${kr(cost - S.money)} kr`);
      pay(-cost); give(slot, t, 1); sfx.buy(); refresh(true);
    }); c.append(b);
  }
  return c;
}
function swatches() {
  const w = el("div", "swatches");
  for (const c of COLORS) { const b = btn("", "", () => { S.color = c.id; if (S.mount.paint) paintAll(); refresh(true); }); b.style.backgroundColor = c.hex; b.setAttribute("aria-label", c.name); b.setAttribute("aria-pressed", S.color === c.id); w.append(b); }
  return w;
}
function pay(n) { S.money += n; wake(1200); }

/* ── Montera och ta bort ──────────────────────────────────────────── */
function canMount(s, t) {
  const loose = SLOTS.find(x => open(x)), m = missing(s);
  if (loose && loose !== s) return `Dra åt bultarna på ${SLOT_NAME[loose].toLowerCase()} först`;
  if (m) return `Montera ${SLOT_NAME[m].toLowerCase()} först`;
  if (!D.fits(s, t, S.mount.engine?.tier)) return t === 3 ? "Turbofläkten passar bara jetmotorn" : "Jetmotorn behöver turbofläkten";
}
let fly = null; // del på väg in: { group, from, t }
function tryMount(s, t, from) {
  const no = canMount(s, t); if (no) { sfx.bad(); return toast(no); }
  if (S.mount[s]) unmount(s);
  give(s, t, -1); S.mount[s] = { tier: t, bolts: s === "paint" ? [] : Array(boltCount(s, S.model)).fill(null) };
  attach(s); save();
  if (s === "paint") { sfx.spray(); overview(); nextSlot(); refresh(); return; }
  const g = parts[s].group; paintAll();
  fly = { group: g, from: from || new THREE.Vector3(1.2, -.3, 2.4), t: 0, slot: s }; g.position.copy(fly.from); wake(1500);
}
function unmount(s) {
  for (const x of SLOTS) if (x !== s && S.mount[x] && D.needs(S.model, x).includes(s)) unmount(x);
  give(s, S.mount[s].tier, 1); delete S.mount[s]; detach(s); paintAll(); sfx.mount();
}
function nextSlot() { slot = SLOTS.find(s => !S.mount[s] || open(s)) || slot; }

// Dra en del från kortet. Webbläsaren behåller rullning i listans riktning.
let drag = null;
function dragFrom(c, s, t) {
  c.addEventListener("pointerdown", e => {
    if (e.button || drag || fly) return;
    const x = e.clientX, y = e.clientY, id = e.pointerId, touch = e.pointerType !== "mouse";
    let moved = false;
    const move = ev => {
      if (ev.pointerId !== id) return;
      if (!drag) {
        const dx = ev.clientX - x, dy = ev.clientY - y;
        if (touch ? (W > H ? dx > -12 : dy > -12) : Math.hypot(dx, dy) < 10) return;
        const no = canMount(s, t); if (no) { stop(); return toast(no); }
        moved = true; startDrag(s, t, touch);
      }
      moveDrag(ev.clientX, ev.clientY);
    };
    const stop = ev => {
      if (ev && ev.pointerId !== id) return;
      removeEventListener("pointermove", move); removeEventListener("pointerup", stop); removeEventListener("pointercancel", stop);
      if (moved) { addEventListener("click", swallow, { capture: true, once: true }); setTimeout(() => removeEventListener("click", swallow, true), 60); endDrag(ev?.type === "pointerup"); }
    };
    addEventListener("pointermove", move); addEventListener("pointerup", stop); addEventListener("pointercancel", stop);
  });
}
const swallow = e => { e.stopPropagation(); e.preventDefault(); };
const ghostMat = new THREE.MeshBasicMaterial({ color: "#ffd257", transparent: true, opacity: .35, depthWrite: false });
function startDrag(s, t, touch) {
  const group = buildPart(s, S.model, t), ghost = buildPart(s, S.model, t);
  ghost.traverse(o => { if (o.isMesh) { o.material = ghostMat; o.castShadow = false; } });
  const center = new THREE.Box3().setFromObject(group).getCenter(new THREE.Vector3());
  plane.add(group, ghost); drag = { group, ghost, center, s, t, lift: touch ? 70 : 0, near: false };
}
const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), v3 = new THREE.Vector3(), flat = new THREE.Plane();
function moveDrag(x, y) {
  y -= drag.lift; const c = drag.center.clone().add(plane.position), p = toScreen(c);
  drag.near = Math.hypot(p.x - x, p.y - y) < Math.min(130, W * .3);
  v2.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(v2, camera);
  flat.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()), c);
  if (ray.ray.intersectPlane(flat, v3)) drag.group.position.copy(v3.sub(c)).multiplyScalar(drag.near ? .25 : 1);
  ghostMat.opacity = drag.near ? .6 : .3; wake();
}
function endDrag(ok) {
  if (!drag) return; const { group, ghost, s, t, near } = drag; drag = null;
  plane.remove(group, ghost); const from = group.position.clone(); dispose(group); dispose(ghost); wake();
  if (ok && near) tryMount(s, t, from); else toast("Släpp delen på den gula markeringen");
}
const toScreen = p => { const q = p.clone().project(camera); return { x: (q.x + 1) / 2 * W, y: (1 - q.y) / 2 * H, front: q.z < 1 }; };

/* ── Bultar ───────────────────────────────────────────────────────── */
let B = null; // { slot, i, v, hold, tick }
function startBolts(s) {
  mode = "bolt"; $("panelBuild").hidden = true; $("panelBolt").hidden = false; $("gauge").hidden = false;
  $("boltTitle").textContent = SLOT_NAME[s]; B = { slot: s, i: -1, v: 0, hold: false, tick: 0 }; nextBolt("Släpp när den vita linjen är i det gröna fältet.");
}
function nextBolt(msg) {
  const bs = S.mount[B.slot].bolts; B.i = bs.findIndex(q => q == null); B.v = 0; B.hold = false; B.lock = false;
  if (B.i < 0) return endBolts(true);
  if (msg) $("boltMsg").textContent = msg;
  $("btnBoltSkip").style.visibility = "hidden"; dots(); layout();
  const sp = boltSpecs(B.slot, S.model)[B.i];
  goal.target.copy(parts[B.slot].bolts[B.i].position).add(benchPos);
  goal.yaw = shortest(cam.yaw, Math.atan2(sp.d.z, sp.d.x)); goal.pitch = Math.asin(sp.d.y); goal.dist = 2.9; wake(1600); gauge();
}
function dots() { $("boltDots").replaceChildren(...S.mount[B.slot].bolts.map((q, i) => el("i", q == null ? (i === B.i ? "now" : "") : q >= .9 ? "g" : "b"))); }
function gauge() {
  const T = TOOLS[S.tool], g = $("gauge"), arc = (c, a, b) => { const e = g.querySelector(c); e.style.strokeDasharray = `0 ${a * 100} ${(b - a) * 100} 200`; e.style.visibility = b > a ? "" : "hidden"; };
  arc(".zone", T.lo, T.hi); arc(".value", 0, Math.min(1, B.v)); g.classList.toggle("over", B.v > T.hi);
  $("btnHold").dataset.v = B.v.toFixed(3);
}
function press(e) { e?.preventDefault(); unlock(); if (B && !B.lock && !fly) { B.hold = true; wake(); } }
function release() {
  if (!B || !B.hold) return; B.hold = false; const T = TOOLS[S.tool], v = B.v;
  if (v < .06) return;
  if (v < T.lo) { $("boltMsg").textContent = "För löst. Håll in igen för att dra åt mer."; $("btnBoltSkip").style.visibility = ""; return; }
  const mid = (T.lo + T.hi) / 2, perfect = Math.abs(v - mid) < (T.hi - T.lo) * .28;
  if (v <= T.hi) { finish(perfect ? 1 : .92, perfect ? "Perfekt åtdragen!" : "Bra åtdragen."); sfx.good(); navigator.vibrate?.(25); }
  else { finish(.8 - .4 * (Math.min(1, v) - T.hi) / (1 - T.hi), "För hårt! Gängan tog skada."); sfx.bad(); navigator.vibrate?.([40, 40, 40]); }
}
function finish(q, msg) {
  const b = B; b.lock = true; S.mount[b.slot].bolts[b.i] = q; setBolt(parts[b.slot].bolts[b.i], 1); save(); dots(); $("boltMsg").textContent = msg;
  setTimeout(() => { if (B === b) nextBolt(); }, 480);
}
function endBolts(done) {
  const s = B?.slot; B = null; mode = "build"; $("panelBolt").hidden = true; $("panelBuild").hidden = false; $("gauge").hidden = true;
  if (done) { nextSlot(); toast(`${SLOT_NAME[s]} på plats`); } else slot = s;
  refresh(); overview(); if (done) goal.pitch = .3;
}
for (const id of ["btnHold", "gauge"]) {
  $(id).addEventListener("pointerdown", e => { if (e.button) return; press(e); try { $(id).setPointerCapture(e.pointerId); } catch { /* pekaren hann släppas */ } });
  for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) $(id).addEventListener(t, release);
}
$("btnHold").addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) press(e); });
$("btnHold").addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") release(); });
$("btnHold").addEventListener("blur", release);
$("btnBoltBack").onclick = () => { if (!fly) endBolts(false); };
$("btnBoltSkip").onclick = () => { if (B && !B.lock && B.v > .05) finish(.35 + .5 * B.v / TOOLS[S.tool].lo, "Lös bult. Det kommer att skaka."); };

/* ── Kamera med fingrar och mus ───────────────────────────────────── */
const ptr = new Map(); let pinch = 0;
canvas.addEventListener("pointerdown", e => { unlock(); ptr.set(e.pointerId, [e.clientX, e.clientY]); try { canvas.setPointerCapture(e.pointerId); } catch { /* redan släppt */ } pinch = 0; });
canvas.addEventListener("pointermove", e => {
  const p = ptr.get(e.pointerId); if (!p || mode === "flight") return;
  if (ptr.size === 1) { goal.yaw += (e.clientX - p[0]) * .0085; goal.pitch = clamp(goal.pitch + (e.clientY - p[1]) * .006, -.12, 1.35); }
  p[0] = e.clientX; p[1] = e.clientY;
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; }
  wake();
});
for (const t of ["pointerup", "pointercancel"]) canvas.addEventListener(t, e => { ptr.delete(e.pointerId); pinch = 0; });
const zoom = k => { goal.dist = clamp(goal.dist * k, 1.8, 26); wake(); };
canvas.addEventListener("wheel", e => { e.preventDefault(); if (mode !== "flight") zoom(Math.exp(e.deltaY * .0012)); }, { passive: false });
for (const t of ["contextmenu", "gesturestart", "dblclick"]) document.addEventListener(t, e => e.preventDefault());

/* ── Rutor: order, uppgraderingar, meny ───────────────────────────── */
const modal = $("modal"); let locked = false;
function show(...nodes) { $("modalBody").replaceChildren(...nodes); if (!modal.open) modal.showModal(); modal.scrollTop = 0; }
const hide = () => { locked = false; if (modal.open) modal.close(); };
modal.addEventListener("cancel", e => { if (locked) e.preventDefault(); });
modal.addEventListener("click", e => { if (e.target === modal && !locked) hide(); });

function intro() {
  locked = true; const ol = el("ol");
  for (const t of ["Välj en kund och läs vad planet ska klara.", "Köp delar och dra dem till planet.", "Håll in på bultarna och släpp i det gröna fältet.", "Provflyg, sälj och köp bättre delar för vinsten."]) ol.append(el("li", "", t));
  show(el("h1", "", "Flygverkstan"), el("p", "", "Du har en hangar, en handnyckel och 5 000 kr. Bygg flygplan som folk vill köpa."), ol, btn("Öppna verkstan", "act go", () => { unlock(); S.intro = true; hide(); orders(); }));
}
function orders() {
  if (!S.orders.length) { S.orders = D.makeOrders(S.models, worth()); save(); }
  locked = !S.order;
  const out = [el("h2", "", S.order ? "Order" : "Vem vill du bygga för?")];
  if (S.order) { const n = el("div", "item"); n.append(el("h3", "", "Pågår: " + S.order.who), describe(S.order)); out.push(n); }
  if (S.order?.advance) out.push(el("p", "", "Bygg klart klubbens plan innan du tar en ny order."));
  else {
    if (S.order) out.push(el("p", "", "Du kan byta kund utan kostnad."));
    for (const o of S.orders) { const i = el("div", "item"); i.append(el("h3", "", o.who), describe(o), btn("Ta ordern", "act go", () => accept(o))); out.push(i); }
    if (!S.orders[0].advance || worth() >= D.minCost(0)) out.push(btn("Visa andra kunder", "act plain", () => { S.orders = []; orders(); }));
  }
  if (S.order) out.push(btn("Stäng", "act", hide));
  show(...out);
}
function describe(o) {
  const d = el("div"); d.append(el("p", "", o.advance ? "Klubben står för alla delar till en Mygga och betalar dig för jobbet." : `${MODELS[o.model].name}, ${MODELS[o.model].desc.toLowerCase()}. Går att bygga för ungefär ${kr(o.ref)} kr.`));
  const ul = el("ul"); for (const w of o.wishes) { const li = el("li"); li.append(el("span", "", D.wishText(w)), el("b", "", `+${kr(w.bonus)} kr`)); ul.append(li); } d.append(ul); return d;
}
function accept(o) {
  if (o.model !== S.model) { SLOTS.slice().reverse().forEach(s => S.mount[s] && unmount(s)); S.model = o.model; }
  if (o.advance) for (const s of SLOTS) if (!S.mount[s] && !PARTS[s].some((_, t) => own(s, t) && D.fits(s, t, 0))) give(s, 0, 1);
  S.order = o; S.orders = S.orders.filter(x => x !== o); if (S.orders.length < 2) S.orders = [];
  hide(); nextSlot(); rebuild(); refresh(); overview();
}
function upgrades() {
  const out = [el("h2", "", "Uppgradera verkstan")], sec = (h, p, b) => { const d = el("div", "item"); d.append(el("h3", "", h), el("p", "", p), b); out.push(d); };
  const offer = (cost, fn) => { const b = btn(S.money < cost ? `${kr(cost)} kr, det fattas ${kr(cost - S.money)} kr` : `Köp för ${kr(cost)} kr`, "act go", () => { pay(-cost); fn(); sfx.cash(); refresh(true); upgrades(); }); b.disabled = S.money < cost; return b; };
  const done = t => { const b = btn(t, "act"); b.disabled = true; return b; };
  const n = TOOLS[S.tool + 1];
  sec("Verktyg: " + TOOLS[S.tool].name, n ? `Nästa är ${n.name.toLowerCase()}. Den drar åt snabbare och har ett större grönt fält.` : "Du har det bästa verktyget.", n ? offer(n.price, () => { S.tool++; }) : done("Fullt uppgraderat"));
  MODELS.forEach((m, i) => { if (i) sec(m.name, `${m.desc}. Dyrare delar och större vinst. Ett enkelt bygge kostar ${kr(D.minCost(i))} kr.`, S.models.includes(i) ? done("Du har ritningen") : offer(m.license, () => { S.models.push(i); S.orders = []; })); });
  out.push(btn("Stäng", "act", hide)); locked = false; show(...out);
}
function menu() {
  locked = false;
  show(el("h2", "", "Flygverkstan"), el("p", "", `Sålda flygplan: ${S.sold}. Spelet sparas i den här webbläsaren.`),
    btn(S.sound ? "Stäng av ljudet" : "Slå på ljudet", "act plain", () => { S.sound = !S.sound; setSound(S.sound); save(); menu(); }),
    btn("Flyg ett lånat plan", "act", () => hub({ ...D.LOANER, loan: true })),
    btn("Börja om från början", "act plain", () => show(el("h2", "", "Börja om?"), el("p", "", "Pengar, delar och ritningar försvinner. Det går inte att ångra."), btn("Ja, börja om", "act", () => { const snd = S.sound; S = { ...fresh(), sound: snd }; shown = S.money; slot = "body"; rebuild(); refresh(); overview(); intro(); }), btn("Avbryt", "act go", menu))),
    btn("Fortsätt bygga", "act go", hide));
}
const idle = f => () => { unlock(); if (fly || drag) return; if (B) endBolts(false); f(); };
$("btnOrders").onclick = idle(orders); $("btnUpgrades").onclick = idle(upgrades); $("btnMenu").onclick = idle(menu); $("btnFly").onclick = () => { unlock(); startFlight(); };
$("btnPilot").onclick = () => { unlock(); hub({ model: S.model, tiers: tiers(), quality: quality(), color: S.color }); };

/* ── Provflygning ─────────────────────────────────────────────────── */
let F = null;
function startFlight() {
  if (!sky) { sky = makeSky(); sky.scene.environment = env; }
  mode = "flight"; camera.near = .1; const q = quality(), sp = result().speed;
  document.querySelector(".hud").hidden = true; $("wishes").hidden = true; $("sheet").classList.add("away"); $("flight").hidden = false; $("btnSkip").hidden = false;
  sky.scene.add(plane); F = { t: 0, q, v: 17 + Math.min(16, sp / 45), x: -8, y: 0, done: false, jet: S.mount.engine.tier === 3, msg: -1 };
  sky.smoke.forEach(s => { s.visible = false; s.userData.life = 0; });
  parts.prop.group.userData.rotors.forEach(r => { const b = r.getObjectByName("blur"); if (b) b.visible = true; });
  engine(F.jet); layout();
}
function flightStep(dt) {
  F.t += dt; const t = F.t, ease = THREE.MathUtils.smoothstep, sh = (1 - F.q) * (calm ? .3 : 1), G = GEO[S.model];
  F.x += F.v * Math.min(1, t / 2.2) * dt; const climb = ease(t, 2.3, 7), h = climb * 26;
  const roll = Math.sin(clamp(t - 3.6, 0, 4) / 4 * Math.PI * 2) * -.42, wob = Math.sin(t * 23) * .06 * sh + Math.sin(t * 9.1) * .16 * sh;
  plane.position.set(F.x, -G.ground + h + Math.sin(t * 17) * .16 * sh * ease(t, 1, 3), Math.sin(clamp(t - 3.6, 0, 5) / 5 * Math.PI) * 7);
  plane.rotation.set(roll + wob, 0, ease(t, 1.9, 3) * .24 * (1 - ease(t, 5.6, 7.4)) + Math.sin(t * 13) * .05 * sh);
  parts.prop.group.userData.rotors.forEach(r => { r.rotation.x += dt * 34; });
  if (S.mount.gear.tier === 2) { const k = 1 - ease(t, 3, 4.4); parts.gear.group.scale.y = Math.max(.02, k); parts.gear.group.position.y = -(1 - k) * .25; parts.gear.group.visible = k > .03; }
  sky.light.position.copy(plane.position).add(v3.set(8, 16, 9)); sky.light.target.position.copy(plane.position); sky.dome.position.x = F.x;
  if (F.q < .72) { F.s = (F.s || 0) + dt; if (F.s > .13) { F.s = 0; const s = sky.smoke.find(x => !x.userData.life); if (s) { s.userData.life = 1; const e = G.engines[0]; s.position.copy(plane.position).add(v3.set(e[0], e[1] + .3, e[2])); s.visible = true; } } }
  for (const s of sky.smoke) if (s.userData.life) { s.userData.life = Math.max(0, s.userData.life - dt * .7); s.position.y += dt * 1.4; s.scale.setScalar(.6 + (1 - s.userData.life) * 3); s.material.opacity = s.userData.life * .6; s.visible = s.userData.life > 0; }
  const far = fitDist(G.fit * 1.25, 2.3), a = -.55 + Math.min(t, 9) * .2;
  camera.position.set(plane.position.x + Math.cos(a) * far * .75, Math.max(1.2, plane.position.y + far * (.1 + .12 * ease(t, 3, 7))), plane.position.z + Math.sin(a + 1.3) * far * .85);
  camera.up.set(0, 1, 0); camera.lookAt(plane.position.x, plane.position.y + .3, plane.position.z);
  const lines = ["Full gas på banan …", F.q > .9 ? "Den lyfter lätt som en fjäder!" : F.q > .72 ? "Uppe! Något skramlar lite." : "Uppe! Men hela planet skakar.", F.q > .9 ? "Inte ett enda skrammel. Fint skruvat." : F.q > .72 ? "Flyger bra, men några bultar kunde sitta bättre." : "Det ryker om motorn. Bultarna behöver ses över."];
  const n = t < 2.4 ? 0 : t < 5.6 ? 1 : 2; if (n !== F.msg) { F.msg = n; $("flightMsg").textContent = lines[n]; }
  if (t > 9 && !F.done) landing();
}
function landing() {
  F.done = true; stopEngine(); $("flight").hidden = true;
  const r = result(), p = D.payout(S.order, S.model, tiers(), r, S.money), tb = el("table", "bill"), row = (a, b, c) => { const tr = el("tr", c); tr.append(el("td", "", a), el("td", "", b)); tb.append(tr); };
  row(S.order.advance ? "Lön för bygget" : `Planet, kvalitet ${Math.round(r.quality * 100)} %`, kr(p.base) + " kr");
  for (const { w, ok } of p.wishes) row((ok ? "✓ " : "Missat: ") + D.wishText(w), ok ? `+${kr(w.bonus)} kr` : "0 kr", ok ? "" : "miss");
  row("Kunden betalar", kr(p.total) + " kr", "sum");
  const diff = p.total - p.cost; locked = true;
  show(el("h2", "", r.quality > .9 ? "Klockren provflygning" : r.quality > .72 ? "Godkänd provflygning" : "En skakig provflygning"),
    el("p", "", `${S.order.who} väntar på besked.`), tb,
    el("p", "", S.order.advance ? "Klubben stod för delarna, så allt är ditt." : diff >= 0 ? `Delarna kostade ${kr(p.cost)} kr. Vinst: ${kr(diff)} kr.` : `Delarna kostade ${kr(p.cost)} kr. Förlust: ${kr(-diff)} kr.`),
    btn(`Sälj för ${kr(p.total)} kr`, "act go", () => sell(p.total)), btn("Tillbaka och förbättra", "act plain", () => { leaveFlight(); hide(); refresh(); overview(); }));
}
function leaveFlight() {
  F = null; stopEngine(); mode = "build"; hangar.add(plane); plane.position.copy(benchPos); plane.rotation.set(0, 0, 0);
  parts.prop.group.userData.rotors.forEach(r => { r.rotation.x = 0; const b = r.getObjectByName("blur"); if (b) b.visible = false; });
  const g = parts.gear.group; g.scale.y = 1; g.position.y = 0; g.visible = true;
  document.querySelector(".hud").hidden = false; $("wishes").hidden = false; $("sheet").classList.remove("away"); $("flight").hidden = true;
}
function sell(total) {
  leaveFlight(); S.mount = {}; S.order = null; S.orders = []; S.sold++; pay(total); slot = "body"; sfx.cash(); rebuild(); refresh(); overview(); hide(); orders();
}
$("btnSkip").onclick = () => { if (F && !F.done) landing(); };

/* ── Fri flygning ─────────────────────────────────────────────────── */
let P = null, trip = null, jobs = null; // P = flygmodulen, laddas först när den behövs
const touch = matchMedia("(pointer: coarse)").matches;
const conf = () => (S.set ||= { ctrl: touch ? "tilt" : "keys", assist: true, inv: false, sky: "day", cloudy: false });
const NAMES = ["Stockholm", "Göteborg", "Malmö", "Visby", "Sundsvall", "Kiruna"];
function seg(label, key, opts, done) {
  const w = el("div"), s = el("div", "seg"); w.append(el("div", "lab", label), s);
  for (const [v, t] of opts) { const b = btn(t, "", () => { conf()[key] = v; save(); for (const x of s.children) x.setAttribute("aria-pressed", x === b); done?.(); }); b.setAttribute("aria-pressed", conf()[key] === v); s.append(b); }
  return w;
}
const ctrlSeg = done => seg("Styr med", "ctrl", touch ? [["tilt", "Telefonen som ratt"], ["stick", "Styrspak"]] : [["keys", "Tangentbord"], ["stick", "Styrspak"]], done);
const helpSeg = () => seg("Hjälp att hålla planet rätt", "assist", [[true, "På"], [false, "Av (svårare)"]]);
async function hub(craft) {
  locked = false; show(el("h2", "", "Flyg själv"), el("p", "", "Hämtar kartan …")); 
  let L; try { [P, L] = await Promise.all([import("./fly.js"), import("./land.js")]); } catch { return show(el("h2", "", "Kartan gick inte att hämta"), el("p", "", "Kontrollera nätet och försök igen."), btn("Stäng", "act", hide)); }
  if (!modal.open) return;
  const st = D.stats(craft.model, craft.tiers), key = [S.at, craft.model, craft.loan].join(); if (!jobs || jobs.key !== key) jobs = { key, list: craft.loan ? [] : D.makeJobs(S.at, craft.model, st, NAMES, L.distKm) };
  const out = [el("h2", "", "Flyg från " + NAMES[S.at]), el("p", "", craft.loan ? "Ett snällt skolplan att öva med. Bygg ett eget för att få betalda uppdrag." : `${MODELS[craft.model].name}: ${kr(st.speed)} km/h, räckvidd ${kr(st.range)} km.`), ctrlSeg(() => hub(craft))];
  if (conf().ctrl === "tilt") out.push(el("p", "", "Vrid telefonen som en ratt för att svänga. Luta den mot dig för att stiga och ifrån dig för att sjunka."));
  for (const j of jobs.list) { const i = el("div", "item"); i.append(el("h3", "", `${NAMES[j.to]}, ${j.km} km`), el("p", "", `${j.text}. ${j.guests ? "Passagerarna vill ha en mjuk landning." : ""}`), btn(`Flyg för ${kr(j.pay)} kr`, "act go", () => takeoff(craft, j))); out.push(i); }
  const fr = el("div", "item"); fr.append(el("h3", "", "Fri tur"), el("p", "", "Flyg vart du vill och landa på valfri flygplats."), btn("Flyg fritt", craft.loan ? "act go" : "act plain", () => takeoff(craft, null))); out.push(fr);
  out.push(seg("Tid på dygnet", "sky", [["day", "Dag"], ["evening", "Kväll"], ["night", "Natt"]]), seg("Väder", "cloudy", [[false, "Klart"], [true, "Molnigt"]]), helpSeg(), btn("Till verkstan", "act", hide)); show(...out);
}
// Under flygningen: håll skärmen tänd, och lås rotationen där det går (Android) så att bilden inte vänder sig när man rattar.
let awake = null;
async function holdScreen() {
  try { awake = await navigator.wakeLock?.request("screen"); } catch { /* strömsparläge */ }
  if (conf().ctrl === "tilt" && screen.orientation?.lock) try { await document.documentElement.requestFullscreen(); await screen.orientation.lock(screen.orientation.type); } catch { /* stöds inte */ }
}
function freeScreen() { awake?.release().catch(() => {}); awake = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
async function takeoff(craft, job) {
  unlock(); const c = conf(); let note = ""; if (c.ctrl === "tilt") { note = await P.askTilt(); if (note) c.ctrl = "stick"; } save(); holdScreen();
  locked = true; const bar = el("div", "load"), fill = el("i"); bar.append(fill); show(el("h2", "", "Gör klart för start"), el("p", "", note || "Ritar upp städer, skogar och fjäll."), bar); await new Promise(r => setTimeout(r, note ? 1800 : 60));
  mode = "pilot"; trip = { craft, job }; document.querySelector(".hud").hidden = true; $("wishes").hidden = true; $("sheet").classList.add("away"); layout();
  await P.start({ renderer, camera, pmrem, ...craft, from: S.at, target: job ? job.to : undefined, set: c, calm, progress: v => { fill.style.width = v * 100 + "%"; }, on: { pause: pauseTrip, map: mapTrip, crash: crashTrip, land: landTrip } });
  hide(); last = performance.now();
}
function leaveTrip() {
  P.stop(); freeScreen(); trip = null; mode = "build"; camera.fov = 40; camera.near = .1; camera.far = 1500; camera.up.set(0, 1, 0); document.querySelector(".hud").hidden = false; $("wishes").hidden = false; $("sheet").classList.remove("away"); hide(); refresh(); overview();
}
const resume = () => { hide(); P.pause(false); last = performance.now(); };
function pauseTrip() {
  P.pause(true); locked = true; const c = conf();
  show(el("h2", "", "Paus"), btn("Fortsätt flyga", "act go", resume), ctrlSeg(async () => { if (c.ctrl === "tilt") { const n = await P.askTilt(); if (n) { c.ctrl = "stick"; toast(n); } } P.reset(); pauseTrip(); }), helpSeg(), seg("Nosen", "inv", [[false, "Mot dig: upp"], [true, "Mot dig: ner"]]),
    seg("Tid på dygnet", "sky", [["day", "Dag"], ["evening", "Kväll"], ["night", "Natt"]], () => P.setSky()), seg("Väder", "cloudy", [[false, "Klart"], [true, "Molnigt"]], () => P.setSky()), btn("Börja om på banan", "act plain", () => { hide(); P.retry(); }), btn("Avbryt flygningen", "act plain", leaveTrip));
}
function mapTrip() {
  P.pause(true); locked = true; const c = el("canvas"); c.width = 640; show(el("h2", "", "Karta"), el("p", "", trip.job ? `Du är på väg till ${NAMES[trip.job.to]}.` : "Tryck på en stad för att få visning dit."), c, btn("Fortsätt flyga", "act go", resume)); P.drawMap(c);
  c.onclick = e => { if (trip.job) return; const b = c.getBoundingClientRect(), i = P.nearest((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); P.setTarget(i); P.drawMap(c); };
}
function crashTrip(text) { locked = true; show(el("h2", "", "Det där gick inte"), el("p", "", text + " Alla mår bra och planet är helt igen."), btn("Försök igen", "act go", () => { hide(); P.retry(); last = performance.now(); }), btn("Till verkstan", "act plain", leaveTrip)); }
function landTrip(at, best) {
  const j = trip.job, soft = best.sink < 2 ? "Fjäderlätt" : best.sink < 4.5 ? "Fin" : "Hård", hit = j && at === j.to; S.at = at; jobs = null; locked = true; const out = [el("h2", "", "Välkommen till " + NAMES[at])];
  if (hit) {
    const k = best.sink < 2 ? .4 : best.sink < 4.5 ? .15 : j.guests ? -.25 : 0, extra = Math.round(j.pay * k / 10) * 10, tb = el("table", "bill");
    for (const [a, b, c] of [["Uppdraget", kr(j.pay) + " kr"], [soft + " landning", (extra < 0 ? "−" : "+") + kr(Math.abs(extra)) + " kr"], ["Du får", kr(j.pay + extra) + " kr", "sum"]]) { const tr = el("tr", c || ""); tr.append(el("td", "", a), el("td", "", b)); tb.append(tr); }
    out.push(tb); pay(j.pay + extra); sfx.cash();
  } else out.push(el("p", "", j ? `${soft} landning, men lasten skulle till ${NAMES[j.to]}. Du får inget betalt den här gången.` : `${soft} landning!`));
  save(); const craft = trip.craft; out.push(btn("Flyg vidare härifrån", "act go", () => { leaveTrip(); hub(craft); }), btn("Till verkstan", "act plain", leaveTrip)); show(...out);
}

/* ── Bildslinga: ritar bara när något händer (sparar batteri) ─────── */
function draw() { renderer.render(mode === "flight" ? sky.scene : hangar, camera); }
let last = performance.now(), slow = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000, dt = Math.min(raw, .1); last = now;
  if (shown !== S.money) { const d = S.money - shown; shown = Math.abs(d) < 2 ? S.money : shown + d * Math.min(1, dt * 9); $("money").textContent = kr(shown); }
  if (mode === "pilot") { if (trip && P.flying()) { P.frame(dt); pace(raw); } return; }
  if (mode !== "flight" && !B?.hold && !fly && !drag && now > busyUntil) return;
  if (F) flightStep(dt);
  else {
    if (fly) {
      fly.t = Math.min(1, fly.t + dt * 2.4); const k = 1 - (1 - fly.t) ** 3; fly.group.position.copy(fly.from).multiplyScalar(1 - k);
      if (fly.t === 1) { const s = fly.slot; fly = null; sfx.mount(); navigator.vibrate?.(15); startBolts(s); }
    }
    if (B?.hold) {
      B.v += dt / TOOLS[S.tool].time; if ((B.tick += dt) > .07) { B.tick = 0; sfx.click(B.v); }
      setBolt(parts[B.slot].bolts[B.i], Math.min(1, B.v)); gauge(); if (B.v >= 1) release();
    }
    const k = calm ? 1 : 1 - Math.exp(-dt * 7);
    cam.yaw += (goal.yaw - cam.yaw) * k; cam.pitch += (goal.pitch - cam.pitch) * k; cam.dist += (goal.dist - cam.dist) * k; cam.target.lerp(goal.target, k);
    camera.position.set(Math.cos(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.sin(cam.yaw) * Math.cos(cam.pitch)).multiplyScalar(cam.dist).add(cam.target);
    camera.position.y = Math.max(.25, camera.position.y); camera.lookAt(cam.target); camera.updateMatrixWorld();
    // På höga skärmar står kameran utanför hangaren: klipp bort vägg och inredning framför planet.
    const near = Math.max(.1, cam.dist - 8); if (near !== camera.near) { camera.near = near; camera.updateProjectionMatrix(); }
    if (B) { const p = toScreen(parts[B.slot].bolts[B.i < 0 ? 0 : B.i].getWorldPosition(v3)); $("gauge").style.transform = `translate(${p.x}px,${p.y}px)`; }
  }
  draw(); pace(raw);
}
function pace(raw) { // Sänk upplösningen om telefonen inte hinner med.
  slow = raw > .03 && raw < .3 ? slow + 1 : Math.max(0, slow - 2);
  if (slow > 45 && ratio > 1) { slow = 0; ratio = Math.max(1, ratio - .35); renderer.setPixelRatio(ratio); layout(); }
}
addEventListener("resize", () => { layout(); if (mode === "pilot") P.resize(); if (mode === "build") overview(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) { release(); save(); if (F && !F.done) stopEngine(); if (mode === "pilot" && !modal.open) pauseTrip(); } else { last = performance.now(); wake(); } });
canvas.addEventListener("webglcontextrestored", () => wake());

/* ── Start ────────────────────────────────────────────────────────── */
setSound(S.sound); $("money").textContent = kr(S.money);
nextSlot(); rebuild(); refresh(); overview(); Object.assign(cam, { yaw: goal.yaw, pitch: goal.pitch, dist: goal.dist }); cam.target.copy(goal.target);
requestAnimationFrame(t => { last = t; frame(t); $("boot").style.opacity = 0; setTimeout(() => $("boot").remove(), 450); if (!S.intro) intro(); else if (!S.order) orders(); });
