/* Tandläkaren — spelets tillstånd, kamera, pekstyrning och gränssnitt. */
import * as THREE from "three";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";
import * as D from "./data.js";
import { createClinic, VIEWS } from "./clinic.js";
import { createHead, HAIR_STYLES } from "./head.js";
import { createMouth } from "./mouth.js";
import { createTool } from "./tools.js";
import { sfx, unlock, setSound, setQuiet, loop, music, speak, yelp } from "./sound.js";

const $ = id => document.getElementById(id);
const { kr, pick, JOBS, STEPS, TOOLS, LINES, UPGRADES } = D;
const clamp = THREE.MathUtils.clamp, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const btn = (text, cls, fn) => { const b = el("button", cls, text); b.type = "button"; b.onclick = fn; return b; };
const breathe = () => new Promise(r => setTimeout(r, 0));

/* ── Tillstånd ────────────────────────────────────────────────────── */
const KEY = "tandlakaren.v1";
const fresh = () => ({ money: 0, up: {}, queue: [], cur: null, no: 47, done: 0, stars: 0, pulled: 0, sound: true, music: true });
const num = (v, d) => Number.isFinite(v) && v >= 0 ? v : d;
const okCase = c => c && D.byId(c.p) && Array.isArray(c.jobs) && c.jobs.length > 0 && c.jobs.every(j => j && Object.hasOwn(JOBS, j.type) && Array.isArray(j.teeth) && j.teeth.length > 0 && j.teeth.every(t => /^[1-4][1-7]$/.test(t)));
function load() {
  const f = fresh(); let o;
  try { o = JSON.parse(localStorage.getItem(KEY)); } catch { return f; }
  if (!o || typeof o !== "object") return f;
  for (const k of ["money", "no", "done", "stars", "pulled"]) f[k] = num(o[k], f[k]);
  for (const u of UPGRADES) if (o.up?.[u.id] === true) f.up[u.id] = true;
  f.sound = o.sound !== false; f.music = o.music !== false;
  if (Array.isArray(o.queue)) f.queue = o.queue.filter(okCase).slice(0, 3);
  const c = o.cur;
  if (okCase(c) && ["talk", "exam", "plan", "treat"].includes(c.phase)) {
    const ji = Math.min(num(c.ji, 0), c.jobs.length - 1);
    f.cur = { ...newCase(c), phase: c.phase, ji, si: Math.min(num(c.si, 0), JOBS[c.jobs[ji].type].steps.length - 1), nerve: clamp(num(c.nerve, 20), 0, 85),
      clean: Array.isArray(c.clean) ? c.clean : [], numb: { left: !!c.numb?.left, right: !!c.numb?.right }, sticker: !!c.sticker };
    for (const k of ["mist", "wrong", "panics", "helps", "jokes"]) f.cur[k] = num(c[k], 0);
    f.cur.jobs.forEach((j, i) => { j.found = !!c.jobs[i].found; j.ok = !!c.jobs[i].ok; j.mat = Object.hasOwn(D.CROWNS, c.jobs[i].mat) ? c.jobs[i].mat : undefined; });
    if (f.cur.phase === "treat") f.cur.jobs.forEach(j => { j.found = j.ok = true; });
  }
  return f;
}
function newCase(c) { return { p: c.p, jobs: c.jobs.map(j => ({ type: j.type, teeth: j.teeth })), phase: "talk", ji: 0, si: 0, nerve: 0, clean: [], numb: { left: false, right: false }, mist: 0, wrong: 0, panics: 0, helps: 0, jokes: 0, sticker: false }; }
let S = load(), C = S.cur; // C = pågående besök
const save = () => { S.cur = C; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* privat läge: spelet går ändå */ } };
const has = id => !!S.up[id];
const P = () => D.byId(C.p);
const sideOf = id => id[0] === "2" || id[0] === "3" ? "left" : "right";

/* ── Rendering ────────────────────────────────────────────────────── */
const canvas = $("view");
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); }
catch (e) { const b = $("boot"); b.dataset.msg = 1; b.innerHTML = "<p>Spelet behöver 3D-grafik (WebGL),<br>som är avstängt i den här webbläsaren.</p>"; throw e; }
let ratio = Math.min(devicePixelRatio, 2);
renderer.setPixelRatio(ratio);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); save(); const b = $("boot"); b.classList.remove("gone"); b.hidden = false; b.replaceChildren(el("p", "", "Lampan slocknade. Spelet är sparat."), btn("Tänd igen", "primary", () => location.reload())); });

const progress = v => { const b = $("boot").querySelector("b"); if (b) b.style.transform = `scaleX(${v})`; };
progress(.15); await breathe();
const pmrem = new THREE.PMREMGenerator(renderer), env = pmrem.fromScene(new RoomEnvironment(renderer), .04).texture;
progress(.3); await breathe();
const clinic = createClinic(), { scene, headAnchor } = clinic; scene.environment = env;
progress(.6); await breathe();
const mouth = createMouth(); mouth.setOpen(0);
progress(.8); await breathe();
const tools = {};
const toolOf = n => { if (!tools[n]) { tools[n] = createTool(n); tools[n].group.visible = false; headAnchor.add(tools[n].group); } return tools[n]; };
const camera = new THREE.PerspectiveCamera(40, 1, 1, 3000);

/* Prickar som visar var det finns arbete kvar. */
const ringTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); g.lineWidth = 9; g.strokeStyle = "#1f2559"; g.beginPath(); g.arc(32, 32, 22, 0, 7); g.stroke(); g.lineWidth = 5; g.strokeStyle = "#ffd34e"; g.beginPath(); g.arc(32, 32, 22, 0, 7); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const hints = Array.from({ length: 4 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, depthTest: false, transparent: true, toneMapped: false })); s.renderOrder = 20; s.visible = false; scene.add(s); return s; });

/* Stänk, damm och skum: en enda punktmängd. */
const dotTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.beginPath(); g.arc(16, 16, 14, 0, 7); g.fill(); return new THREE.CanvasTexture(c); })();
const N = 90, pPos = new Float32Array(N * 3), pCol = new Float32Array(N * 3), pVel = Array.from({ length: N }, () => V3(0, 0, 0)), pLife = new Float32Array(N);
const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3)); pPos.fill(1e5);
const dots = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: .16, map: dotTex, alphaTest: .05, vertexColors: true, transparent: true, opacity: .85, depthWrite: false, toneMapped: false })); dots.frustumCulled = false; headAnchor.add(dots);
let pi = 0;
const DUST = { borr: "#e6f4ff", skrapa: "#e6cf8a", puts: "#bff3ea", luft: "#ffffff", fyllning: "#ffffff" };
function puff(p, color, n = 1, v = 5) {
  const c = new THREE.Color(color), q = headAnchor.worldToLocal(p.clone());
  for (let i = 0; i < n; i++) { pi = (pi + 1) % N; q.toArray(pPos, pi * 3); c.toArray(pCol, pi * 3); pVel[pi].set(Math.random() - .5, Math.random() - .3, Math.random() * .9).multiplyScalar(v); pLife[pi] = .35 + Math.random() * .3; }
}
function puffs(dt) {
  for (let i = 0; i < N; i++) if (pLife[i] > 0) {
    pLife[i] -= dt; const v = pVel[i]; v.z -= 9 * dt;
    if (pLife[i] <= 0) pPos[i * 3] = 1e5; else { pPos[i * 3] += v.x * dt; pPos[i * 3 + 1] += v.y * dt; pPos[i * 3 + 2] += v.z * dt; }
  }
  pGeo.attributes.position.needsUpdate = pGeo.attributes.color.needsUpdate = true;
}

/* ── Kamera ───────────────────────────────────────────────────────── */
let W = 1, H = 1, free = { w: 1, h: 1, x: 0, y: 0 };
const cam = { pos: V3(0, 0, 60), target: V3(0, 0, 0), up: V3(0, 1, 0) }, goal = { dir: V3(0, 0, 1), target: V3(0, 0, 0), up: V3(0, 1, 0), hw: 9, hh: 12, base: 0 };
const orbit = { yaw: 0, pitch: 0, zoom: 1 };
let viewName = "", snap = true, T = 0;
function layout() {
  W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); camera.aspect = W / H;
  const r = $("panel").getBoundingClientRect(), land = W > H, top = 58, sw = land ? W - r.left : 0, sh = land ? 0 : r.height;
  document.documentElement.style.setProperty("--ph", (land ? 0 : r.height) + "px");
  free = { w: Math.max(80, W - sw), h: Math.max(80, H - sh - top), x: 0, y: top };
  camera.setViewOffset(W, H, sw / 2, (sh - top) / 2, W, H);
}
const fit = (hw, hh) => { const t = Math.tan(camera.fov * Math.PI / 360); return Math.max(hw / (t * free.w / H), hh / (t * free.h / H)); };
const dirOf = v => V3(...v.pos).sub(V3(...v.target));
const YUP = V3(0, 1, 0), quat = new THREE.Quaternion();
function look(name) {
  viewName = name; const v = VIEWS[name], d = dirOf(v), dist = d.length(); orbit.yaw = orbit.pitch = 0; orbit.zoom = 1;
  goal.dir.copy(d).normalize(); goal.target.set(...v.target);
  if (name === "room") { goal.up.copy(YUP).applyQuaternion(quat.copy(headAnchor.getWorldQuaternion(quat)).invert()); goal.hh = dist * .3; goal.hw = v.width / 2; }
  else { goal.up.copy(YUP); [goal.hw, goal.hh] = name === "face" ? [10.5, 14.5] : [3.3, 3.1]; }
  views();
}
/* Bästa vinkeln för en grupp tänder: prova några och räkna hur många ställen som syns. */
function focus(ids, points) {
  scene.updateMatrixWorld(true);
  const upper = ids[0][0] < "3", names = [upper ? "upper" : "lower", "mouth"], c = V3(0, 0, 0);
  points.forEach(p => c.add(headAnchor.worldToLocal(p.clone()))); c.divideScalar(points.length);
  let best = null; const sample = points.filter((_, i) => i % Math.ceil(points.length / 8) === 0);
  // Kindtänder syns bäst snett från andra sidan av munnen, framtänder rakt framifrån.
  const back = c.z < -1.6, first = back ? V3(-Math.sign(c.x) * 1.2, upper ? -5 : 4, 8) : V3(0, upper ? -.5 : .5, 11);
  const list = [first.normalize()]; names.forEach(n => { for (const yaw of [0, .4, -.4, .75, -.75]) list.push(dirOf(VIEWS[n]).normalize().applyAxisAngle(YUP, yaw)); });
  list.forEach((dir, i) => {
    const eye = headAnchor.localToWorld(c.clone().addScaledVector(dir, 11));
    let seen = 0;
    for (const p of sample) { ray.set(eye, p.clone().sub(eye).normalize()); ray.far = eye.distanceTo(p) + .5; const h = mouth.pick(ray); if (h && h.point.distanceTo(p) < .3 && !blocked(ray, h.point.distanceTo(eye))) seen++; }
    const score = seen / sample.length - (i ? .1 + i * .012 : 0);
    if (!best || score > best.score) best = { score, dir };
  });
  ray.far = Infinity; viewName = "tand"; orbit.yaw = orbit.pitch = 0; orbit.zoom = 1;
  goal.dir.copy(best.dir); goal.target.copy(c).multiplyScalar(.85); goal.up.copy(YUP);
  let w = 1.7; points.forEach(p => { w = Math.max(w, Math.abs(headAnchor.worldToLocal(p.clone()).x - goal.target.x) + .7); });
  goal.hw = goal.hh = w; views();
}
const blocked = (r, d) => R.head?.group.children.some(o => o !== mouth.group && r.intersectObject(o, true).some(h => h.distance < d - .4 && h.object.visible)) || false;
const tmp = V3(0, 0, 0), tmp2 = V3(0, 0, 0), side = V3(0, 0, 0);
function moveCamera(dt) {
  const k = snap ? 1 : 1 - Math.exp(-dt * 5), dist = fit(goal.hw, goal.hh) * orbit.zoom; snap = false;
  tmp.copy(goal.dir).applyAxisAngle(YUP, orbit.yaw); side.crossVectors(YUP, tmp).normalize(); tmp.applyAxisAngle(side, -orbit.pitch);
  tmp.multiplyScalar(dist).add(goal.target);
  cam.pos.lerp(tmp, k); cam.target.lerp(goal.target, k); cam.up.lerp(goal.up, k).normalize();
  camera.position.copy(headAnchor.localToWorld(tmp.copy(cam.pos)));
  camera.up.copy(cam.up).transformDirection(headAnchor.matrixWorld); camera.lookAt(headAnchor.localToWorld(tmp2.copy(cam.target)));
  camera.near = clamp(camera.position.distanceTo(tmp2) * .06, .3, 8); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}
const toScreen = p => { const q = p.clone().project(camera); return { x: (q.x + 1) / 2 * W, y: (1 - q.y) / 2 * H }; };

/* ── Patienten i stolen ───────────────────────────────────────────── */
// R = sådant som inte sparas.
const R = { head: null, open: 0, openGoal: 0, mood: "", moodT: 0, moodTmp: null, tool: null, step: null, chat: 8, cool: { talk: 0, rest: 0 }, rest: 0, panic: false, lock: 0, slow: 0, seen: {}, idle: 0 };
function seat() {
  const p = P(); R.head = createHead(lookOf(p)); headAnchor.add(R.head.group); R.head.group.add(mouth.group); mouth.group.visible = true;
  R.open = 0; R.openGoal = 0; R.mood = ""; R.seen = {}; R.chat = 9; R.cool.talk = R.cool.rest = 0; R.panic = false; R.rest = 0; R.lock = 0; R.step = null; // låset från förra patientens sista steg får inte följa med
  restoreMouth(); applyNumb(); clinic.lamp.setOn(true); clinic.lamp.aim(V3(0, -.5, -1));
}
function unseat() {
  clinic.lamp.setOn(false);
  setTool(null); R.step = null; R.panic = false; R.rest = 0;
  mouth.group.removeFromParent(); mouth.group.visible = false; mouth.clearAll(); mouth.mark(null); mouth.setNumb(null);
  if (R.head) { R.head.dispose(); R.head = null; }
}
const BAD = { tandsten: { tartar: 1, plaque: .3 }, puts: { plaque: 1 }, hål: { caries: .75 }, dra: { loose: .6, crack: .35 }, krona: { crack: 1, caries: .7 } };
const CLEAN = { tandsten: { tartar: 0, plaque: 0 }, puts: { plaque: 0 } };
function restoreMouth() {
  mouth.clearAll(); const g = P().gold; if (g) mouth.placeCrown(g, "guld");
  C.jobs.forEach((j, i) => {
    j.teeth.forEach(t => mouth.setCondition(t, BAD[j.type]));
    const steps = JOBS[j.type].steps, n = C.phase !== "treat" ? 0 : i < C.ji ? steps.length : i === C.ji ? C.si : 0;
    if (i === C.ji && n === 0 && CLEAN[j.type]) j.teeth.filter(t => C.clean.includes(t)).forEach(t => mouth.setCondition(t, CLEAN[j.type]));
    steps.slice(0, n).forEach(s => fastForward(j, s));
  });
}
/* Gör klart ett steg utan händer: vid omladdning och när Maj-Lis hjälper till. */
function fastForward(j, s) {
  if (s === "scrape" || s === "plaque") return j.teeth.forEach(t => mouth.setCondition(t, CLEAN[j.type]));
  if (s === "pull") return mouth.setCondition(j.teeth[0], { missing: true });
  if (s === "crown") return mouth.placeCrown(j.teeth[0], j.mat || "porslin");
  const act = STEPS[s].action; if (!["drill", "fill", "cure", "polish"].includes(s) || (s === "cure" && j.type === "krona")) return;
  scene.updateMatrixWorld(true); const id = j.teeth[0];
  for (let i = 0; i < 80; i++) { const sp = mouth.spots(id, act); if (!sp.length) return; for (const p of sp) if (mouth.work(id, p, act, .5).done) return; }
}
function applyNumb() { mouth.setNumb(C.numb.left ? "left" : C.numb.right ? "right" : null); }
const isNumb = id => C.numb[sideOf(id)];
function moodNow() {
  if (R.moodT > 0) return R.moodTmp;
  if (C.nerve > 72) return "scared"; if (C.nerve > 42) return "nervous";
  if (C.numb.left || C.numb.right) return "numb"; return P().sleepy ? "sleepy" : "calm";
}
function feel(m, s = 1.3) { R.moodTmp = m; R.moodT = s; }

/* ── Repliker ─────────────────────────────────────────────────────── */
let bubbleT;
function say(text, o = {}) {
  const b = $("bubble"), p = C && P(), open = o.gape ?? R.open > .5, numb = C && (C.numb.left || C.numb.right);
  const big = open ? D.gape(text) : numb && !o.plain ? D.slur(text) : text;
  b.children[1].textContent = big; b.children[2].textContent = big !== text ? `(${text})` : "";
  b.classList.add("on"); clearTimeout(bubbleT); const ms = o.ms || 1700 + text.length * 48;
  bubbleT = setTimeout(() => b.classList.remove("on"), ms);
  if (p) { const n = Math.min(2.2, text.length / 26); R.head?.speak(n); speak(text.length, p.kid ? 1.9 : /Gun|Pia|Tindra/.test(p.name) ? 1.35 : p.id === "sten" || p.id === "torgny" ? .72 : p.id === "basso" ? .85 : 1, open); }
  R.chat = 7 + Math.random() * 5 + text.length / 30;
}
const hush = () => { clearTimeout(bubbleT); $("bubble").classList.remove("on"); };
let toastT;
function toast(t, ms = 2300) { const e = $("toast"); e.textContent = t; e.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove("show"), ms); }

/* ── Nervositet ───────────────────────────────────────────────────── */
function nerve(n) {
  if (!C || R.panic) return;
  C.nerve = clamp(C.nerve + n, 0, 100); if (C.nerve >= 100) panic();
}
const NW = [[28, "Lugn som en filbunke", "#1f8f8d"], [50, "Lite spänd", "#7aa52c"], [74, "Darrig", "#e79a18"], [101, "Redo att fly", "#ef4e45"]];
let nerveShown = "";
function drawNerve() {
  const i = $("nerveBar"); if (!i || !C) return; const w = NW.find(x => C.nerve < x[0]), k = Math.round(C.nerve) + w[1]; if (k === nerveShown) return; nerveShown = k;
  i.style.transform = `scaleX(${Math.max(.04, C.nerve / 100)})`; i.style.setProperty("--c", w[2]); $("nerveWord").textContent = w[1];
}
function shake() { const b = document.querySelector(".pbar"); if (b) { b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); } }
function hurt(amount, line) {
  R.head?.flinch(clamp(amount / 12, .25, 1)); feel("pain", 1.1); shake(); if (amount > 4) yelp(P().kid ? 1.7 : 1);
  if (line) say(line); nerve(amount * P().pain);
}
function panic() {
  if (R.panic) return; R.panic = true; C.panics++; C.nerve = 100; setTool(null); R.rest = 0; R.openGoal = 0; feel("scared", 99);
  const [cry, story] = P().panik; sfx.panic(); say(cry, { gape: false, ms: 3500 }); $("views").hidden = true; look("face"); save();
  coach("Paus i behandlingen", story); bar(null);
  const back = (n, line) => () => {
    R.panic = false; R.moodT = 0; C.nerve = n; sfx.door(); save(); resume(); say(line, { gape: false });
  };
  const list = [btn("Berätta en historia och be snällt", "primary", back(42, pick(LINES.back)))];
  if (has("klister") && !C.sticker) list.unshift(btn("Vifta med en klisterlapp", "primary", () => { C.sticker = true; back(24, pick(LINES.sticker))(); }));
  list.push(btn("Vänta ut det med en kopp kaffe", "quiet", back(50, "Jag kände lukten av kaffe. Okej. En minut till.")));
  body(...list);
}
/* Tillbaka till det steg vi var på, från paus eller flykt. */
function resume() { ({ talk: talkPhase, exam: examPhase, plan: planPhase, treat: enterStep })[C.phase](); }

/* ── Gränssnitt ───────────────────────────────────────────────────── */
function coach(title, tip) { $("coach").hidden = false; $("title").textContent = title; $("tip").textContent = tip || ""; }
function bar(v) { const b = $("bar"); b.hidden = v == null; if (v != null) b.firstElementChild.style.transform = `scaleX(${clamp(v, 0, 1)})`; }
function body(...n) { $("body").replaceChildren(...n); $("body").scrollTop = 0; layout(); }
const MENU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
function hud() {
  const m = btn("", "icon", menu); m.innerHTML = MENU; m.setAttribute("aria-label", "Meny"); m.id = "btnMenu";
  if (!C) { const s = btn("Rusta upp", "", shop), mo = el("div", "money", kr(S.money) + " kr"); s.id = "btnShop"; mo.id = "money"; $("hud").replaceChildren(mo, s, m); return; }
  const b = el("div", "pbar"), d = el("div"), n = el("div", "nerve"), i = el("i"), w = el("span"); i.id = "nerveBar"; w.id = "nerveWord"; n.append(i); d.append(el("b", "", P().name), w); b.append(d, n);
  nerveShown = ""; $("hud").replaceChildren(b, m); drawNerve();
}
function views() {
  const v = $("views"), show = C && !R.panic && !R.rest && (C.phase === "exam" || (C.phase === "treat" && R.step?.def.tool)); v.hidden = !show; if (!show) return;
  const list = [["upper", "Uppe"], ["lower", "Nere"]]; list.push(C.phase === "exam" ? ["mouth", "Allt"] : ["tand", "Tanden"]);
  v.replaceChildren(...list.map(([n, t]) => { const b = btn(t, "", () => { sfx.tap(); n === "tand" ? focusStep() : look(n); }); b.setAttribute("aria-pressed", viewName === n); return b; }));
}
const ICON = {
  spegel: '<circle class="f" cx="12" cy="11" r="7.5"/><path d="M17 16 28 28M9 9l4-3"/>', sond: '<path d="M6 13c-2-7 6-9 7-3l3 6 12 12"/>', skrapa: '<path class="f" d="M5 5c7-1 10 3 9 8l-3 1C11 9 9 7 5 5Z"/><path d="m13 14 15 14"/>',
  borr: '<path class="f" d="m13 9 6 6 9 13-4 2-13-12Z"/><path d="M13 9 9 13M11 11 5 5"/>', sug: '<path d="M5 12V8c0-5 8-5 8 0v10c0 5 5 8 14 10"/><path d="M2 12h6"/>', spruta: '<path class="f" d="m12 9 11 11-4 4L8 13Z"/><path d="m10 11-7-7M21 22l6 6M24 30l6-6M14 15l3-3M17 18l3-3"/>',
  fyllning: '<path class="f" d="M12 14h9l3 14H12Z"/><path d="M14 14 9 5M11 18h11"/>', lampa: '<path class="f" style="--c:#7fc4ff" d="M4 6h8l3 5-6 5-5-5Z"/><path d="m13 14 6 5v10h7V17l-11-6"/>', puts: '<path class="f" style="--c:#8fe0d2" d="M4 8c0-4 10-4 10 0l-1 6H5Z"/><path d="M9 14v4c0 4 5 4 9 6l10 5"/>',
  "tång": '<path d="M11 4c-4 4-3 9 2 12l12 13M19 5c2 5 0 9-6 11L8 29"/>', luft: '<path d="M3 9h11c5 0 5-6 1-6M3 14h19c5 0 5 7 0 7M3 19h10c4 0 4 6 0 6"/>'
};
let trayTools = [];
function tray(list) {
  trayTools = list; const t = el("div", "tray"); t.style.setProperty("--n", list.length);
  list.forEach((n, i) => { const b = btn("", "tool", () => chooseTool(n)); b.dataset.tool = n; b.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">${ICON[n]}</svg>`; b.append(TOOLS[n]); b.title = `${TOOLS[n]} (${i + 1})`; t.append(b); });
  return t;
}
function markTools() {
  const want = C?.phase === "exam" ? "spegel" : R.step?.def.tool;
  document.querySelectorAll(".tool").forEach(b => { b.setAttribute("aria-pressed", b.dataset.tool === R.tool); b.classList.toggle("next", !R.tool ? b.dataset.tool === want : C?.phase === "treat" && R.tool !== want && b.dataset.tool === want); });
}
function setTool(n) {
  if (R.tool) { toolOf(R.tool).group.visible = false; toolOf(R.tool).setActive(false); }
  R.tool = n; loop(null); R.contact = false; if (n) { toolOf(n).group.visible = false; R.fresh = true; } $("ring").classList.remove("on"); markTools();
}
function chooseTool(n) {
  if (R.panic || R.rest) return; sfx.pick(); setTool(n);
  if (C.phase === "treat" && R.step?.def.tool && n !== R.step.def.tool) { toast(D.WRONG_TOOL[n]); if (n === "borr" || n === "tång") { feel("nervous", 1.5); nerve(3); } }
  else if (n === "spruta" && P().needle && !R.seen.needle) { R.seen.needle = 1; say("Är det där en NÅL? Jag är inte rädd. Jag frågar åt en vän."); nerve(has("bubbel") ? 8 : P().needle); }
}
function acts() {
  const d = el("div", "acts"), t = btn("Prata", "", talkBtn), r = btn("Skölj och vila", "", restBtn); t.id = "btnTalk"; r.id = "btnRest"; d.append(t, r);
  if (has("klister") && !C.sticker) { const k = btn("Klisterlapp", "", () => { C.sticker = true; k.remove(); sfx.found(); feel("happy", 2); say(pick(LINES.sticker)); nerve(-30); save(); }); d.append(k); }
  return d;
}
function talkBtn() {
  if (R.panic || R.rest) return; if (R.cool.talk > 0) return toast("Låt patienten smälta den förra först."); R.cool.talk = 9; setContact(false); sfx.tap();
  C.jokes++; const joke = C.jokes % 2 === 1;
  if (joke) {
    let j; do j = pick(D.JOKES); while (j === R.lastJoke); R.lastJoke = j; toast("Du: " + j, 4200); const fun = Math.random() < P().humor; R.chat = 12;
    later(2600, () => { if (fun) { feel("happy", 2.2); say(pick(LINES.laugh)); nerve(-15); } else { say(pick(LINES.bad)); nerve(-4); } });
  } else { const [q, a] = pick(D.TALK); toast("Du: " + q, 3200); R.chat = 12; later(1700, () => { say(a, { ms: 4200 }); nerve(-10); }); }
}
// Fördröjda händelser gäller bara om samma patient sitter kvar.
function later(ms, fn) { const c = C, ph = C?.phase; setTimeout(() => { if (C === c && C && C.phase === ph && !R.panic) fn(); }, ms); }
function restBtn() {
  if (R.panic || R.rest) return; if (R.cool.rest > 0) return toast("Munnen är redan rätt blöt. Vänta lite.");
  setTool(null); R.rest = 2.8; R.cool.rest = 16; R.openGoal = 0; look("face"); sfx.rinse(); hush(); views(); coach("Skölj och spotta", "Patienten andas, sköljer och siktar på skålen."); bar(0); body(el("div", "find", "Du sträcker på ryggen. Maj-Lis räcker fram en mugg med rosa vatten."));
}

/* ── Väntrummet ───────────────────────────────────────────────────── */
const lookOf = p => HAIR_STYLES.includes(p.look.hairStyle) ? p.look : { ...p.look, hairStyle: "short" };
const portraits = new Map();
// Duken lämnas direkt och målas när ansiktet är klart, eftersom fotohuden laddas in efteråt.
function portrait(p) {
  if (!portraits.has(p.id)) portraits.set(p.id, (async () => {
    const h = createHead(lookOf(p)); await h.ready;
    const s = new THREE.Scene(), v = VIEWS.face, k = new THREE.DirectionalLight("#fff4e6", 1.8), c2 = new THREE.PerspectiveCamera(30, 1, 1, 400), n = 176;
    s.environment = env; k.position.set(-20, 40, 50); s.add(h.group, k); h.setOpen(0); h.setMood(p.sleepy ? "sleepy" : p.nerve > 40 ? "nervous" : p.nerve < 25 ? "happy" : "calm"); for (let i = 0; i < 20; i++) h.update(.05, i * .05);
    const c = V3(0, 5, v.target[2]), hh = 12.5, d = dirOf(v).normalize().applyAxisAngle(YUP, .22);
    c2.position.copy(c).addScaledVector(d, hh * 1.03 / Math.tan(Math.PI / 12)); c2.lookAt(c);
    const rt = new THREE.WebGLRenderTarget(n, n, { samples: 4, colorSpace: THREE.SRGBColorSpace });
    const old = renderer.getClearAlpha(); renderer.setClearAlpha(0); renderer.setRenderTarget(rt);
    renderer.clear(); renderer.render(s, c2); const px = new Uint8Array(n * n * 4); renderer.readRenderTargetPixels(rt, 0, 0, n, n, px); renderer.setRenderTarget(null); renderer.setClearAlpha(old);
    const out = document.createElement("canvas"); out.width = out.height = n; const g = out.getContext("2d"), im = g.createImageData(n, n);
    for (let y = 0; y < n; y++) im.data.set(px.subarray((n - 1 - y) * n * 4, (n - y) * n * 4), y * n * 4);
    // Renderingen till textur är linjär: lägg på tonkurvan här så att ansiktet får samma ljus som i rummet.
    for (let i = 0; i < im.data.length; i += 4) for (let k = 0; k < 3; k++) { const a = im.data[i + k] / 255; im.data[i + k] = 255 * Math.pow(Math.min(1, a * .9), 1 / 2.2); }
    g.putImageData(im, 0, 0); rt.dispose(); h.dispose(); return out;
  })());
  const c = el("canvas"); c.width = c.height = 176; portraits.get(p.id).then(src => c.getContext("2d").drawImage(src, 0, 0)); return c;
}
function waiting() {
  if (C) unseat(); C = null; hush();
  while (S.queue.length < 3) { const q = D.makeQueue(S.done, S.queue.map(c => c.p).concat(R.last || [])); if (S.done < 1) { S.queue = q; break; } S.queue.push(q[0]); }
  save(); hud(); views(); look("room"); bar(null); $("hand").classList.remove("on");
  $("coach").hidden = S.done > 1; if (S.done < 2) coach(S.done ? "Nästa patient, tack!" : "Välkommen, doktorn!", S.done ? "Välj en nummerlapp." : "Jag är Maj-Lis, din tandsköterska. Välj en nummerlapp!");
  const led = el("div", "led", "Väntrummet"), o = el("output", "", "NR " + S.no); led.append(o);
  const list = el("div", "body"), slots = [];
  S.queue.forEach((c, i) => {
    const p = D.byId(c.p), b = btn("", "ticket", () => call(i)), t = el("div"), ph = el("canvas"); ph.width = ph.height = 176; slots.push([p, ph]);
    t.append(el("strong", "", p.name), el("span", "", p.who), el("span", "", c.jobs.map(j => JOBS[j.type].price).reduce((a, n) => a + n, 0) > 2500 ? "Större jobb" : c.jobs.length > 1 ? "Två besvär" : p.nerve > 40 ? "Mycket nervös" : "Vanligt besök")); b.append(ph, t, el("em", "", String(S.no + i))); b.dataset.p = p.id; list.append(b);
  });
  body(led, list); requestAnimationFrame(() => slots.forEach(([p, ph], i) => setTimeout(() => { if (ph.isConnected) ph.replaceWith(portrait(p)); }, 60 + i * 90)));
}
function call(i) {
  unlock(); C = newCase(S.queue[i]); S.queue.splice(i, 1); 
  const p = P(); C.nerve = clamp(p.nerve - (has("akvarium") ? 9 : 0) - (has("musik") && S.music ? 5 : 0), 0, 90); sfx.door(); music(has("musik") && S.music);
  seat(); hud(); talkPhase(); save();
}

/* ── Samtal och undersökning ──────────────────────────────────────── */
function talkPhase() {
  C.phase = "talk"; R.openGoal = 0; look("face"); bar(null); const p = P();
  coach(`${p.name}, ${p.who}`, "Lyssna först. Titta sedan i munnen.");
  say(p.says[C.jobs[0].type], { gape: false, ms: 9000 });
  body(btn("Gapa stort!", "primary", () => { C.phase = "exam"; sfx.tap(); save(); examPhase(); }));
}
function examPhase() {
  C.phase = "exam"; R.openGoal = 1; look("mouth"); setTool(null); hush(); R.exam = { t: 0, id: null, dwell: 0, looked: {} };
  body(tray(["spegel", "sond"]), acts()); examCoach(); setTool("spegel"); later(900, () => { if (S.done && Math.random() < .6) say(pick(P().prat)); });
}
function examCoach() { const n = C.jobs.filter(j => j.found).length; coach("Leta efter fel", S.done < 1 ? "Dra fingret över tänderna. Stanna på det som ser konstigt ut." : "Dra spegeln över tänderna och stanna på det konstiga."); bar(n / C.jobs.length); }
function found(j) {
  j.found = true; sfx.found(); puff(R.tip, "#ffd34e", 10, 7); toast(`${j.teeth[0]}: ${{ tandsten: "tandsten", puts: "beläggningar", hål: "ett hål", dra: "en lös tand", krona: "en spräckt tand" }[j.type]}!`); save(); examCoach();
  say(P().id === "alva" && j.teeth.length === 1 ? `Aha! Det är ${D.ALVA_NAMES[j.teeth[0]]}, eller hur?` : pick(["Hittade du något?", "Är det illa? Säg att det inte är illa.", "Varför sa du ”aha”?"]));
  if (C.jobs.every(x => x.found)) { R.lock = 9; later(1300, () => { R.lock = 0; C.phase = "plan"; save(); planPhase(); }); }
}
function planPhase() {
  C.phase = "plan"; setTool(null); R.openGoal = 1; bar(null); const j = C.jobs.find(x => !x.ok); if (!j) return startTreat();
  const id = j.teeth[0]; focusTeeth(j.teeth); mouth.mark(null); const f = el("div", "find"); f.append(el("b", "", j.teeth.length > 1 ? `Tänderna ${j.teeth.join(", ")}` : `${id} ${mouth.teeth.get(id).name}`), el("span", "", JOBS[j.type].find));
  coach("Vad gör vi åt det?", "Välj behandling. Patienten lyssnar noga.");
  body(f, ...D.options(j.type).map(o => { const b = btn(o.name, "opt", () => {
    if (o.t === j.type) { j.ok = true; sfx.good(); save(); planPhase(); return; }
    if (b.classList.contains("no")) return; b.classList.add("no"); sfx.bad(); C.wrong++; feel("nervous", 1.6); nerve(6);
    say(o.t ? pick(["Är du säker? Det lät som fel sida i boken.", "Jag är ingen expert, men nej."]) : pick(["Jag betalar inte för det där.", "Va? Får jag se din legitimation?"]));
    toast(o.t ? "Inte riktigt. Läs fyndet en gång till." : "Maj-Lis skakar på huvudet."); save();
  }); if (o.t) b.append(el("small", "", kr(JOBS[o.t].price * (has("neon") ? 1.15 : 1)) + " kr")); return b; }));
}
function startTreat() { C.phase = "treat"; C.ji = 0; C.si = 0; C.clean = []; save(); enterStep(); }

/* ── Behandling ───────────────────────────────────────────────────── */
const job = () => C.jobs[C.ji];
const many = j => j.type === "tandsten" || j.type === "puts";
const centre = id => { const g = mouth.teeth.get(id).group; g.updateWorldMatrix(true, true); return new THREE.Box3().setFromObject(g).getCenter(V3(0, 0, 0)); };
function focusTeeth(ids, byCentre) {
  const o = R.open; openTo(1); scene.updateMatrixWorld(true); focus(ids, ids.flatMap(t => { const s = byCentre ? [] : mouth.spots(t); return s.length ? s : [centre(t)]; })); openTo(o);
}
// update(0) formar om ansiktet direkt, annars skymmer de stängda läpparna sikten i beräkningen.
function openTo(v) { mouth.setOpen(v); R.head.setOpen(v); R.head.update(0, T); }
function focusStep() { focusTeeth(job().teeth, R.step.key === "numb"); if (R.step.key === "numb") R.step.gum = gumPoint(); }
/* En synlig punkt i tandköttet bredvid tanden, sett från kamerans nya vinkel. */
function gumPoint() {
  const id = job().teeth[0], o = R.open; openTo(1); scene.updateMatrixWorld(true);
  const c = headAnchor.worldToLocal(centre(id)), up = id[0] < "3" ? 1 : -1, eye = headAnchor.localToWorld(goal.target.clone().addScaledVector(goal.dir, 17)); let out = null;
  for (const dx of [0, .3, -.3]) for (let y = .35; y < 1.7 && !out; y += .12) {
    const p = headAnchor.localToWorld(V3(c.x + dx, c.y + up * y, c.z + .2)); ray.set(eye, p.sub(eye).normalize()); const h = mouth.pick(ray);
    if (h?.kind === "gum" && headAnchor.worldToLocal(h.point.clone()).distanceTo(c) < 1.9 && !blocked(ray, h.point.distanceTo(eye))) out = mouth.group.worldToLocal(h.point.clone());
  }
  out ||= mouth.group.worldToLocal(centre(id)); openTo(o); return out;
}
// Markeringen färgar tanden, så den används bara när färgen inte är ledtråden.
const MARKED = new Set(["scrape", "plaque", "numb", "pull"]);
function enterStep() {
  const j = job(), key = JOBS[j.type].steps[C.si], def = STEPS[key]; setTool(null); R.lock = 0;
  R.step = { key, def, t: 0, hold: 0, touched: 0, slip: 0, prog: 0, gum: null, near: def.near || 1.5 };
  const all = JOBS[j.type].steps.length, left = j.teeth.filter(t => !C.clean.includes(t));
  mouth.mark(MARKED.has(key) ? left[0] || j.teeth[0] : null); coach(`${C.si + 1}/${all} ${def.title}`, def.tip); bar(C.si / all);
  R.openGoal = def.mode === "tap" ? 0 : 1; const kit = [...new Set(JOBS[j.type].steps.map(s => STEPS[s].tool).filter(Boolean))]; if (kit.length < 4) for (const x of ["borr", "luft", "spegel"]) if (kit.length < 4 && !kit.includes(x)) kit.push(x);
  if (def.mode === "tap") { look("face"); body(btn("Bit ihop, försiktigt", "primary", () => { sfx.tick(); sfx.good(); feel("happy", 2); say(j.type === "dra" ? "Det smakar bomull. Och frihet." : "Klick. Den sitter!", { gape: false }); finishStep(); })); }
  else if (def.mode === "choice") {
    focusStep(); body(...Object.entries(D.CROWNS).map(([m, c]) => { const b = btn(c.name, "opt", () => { j.mat = m; mouth.placeCrown(j.teeth[0], m); sfx.pop(); puff(centre(j.teeth[0]), m === "guld" ? "#ffd34e" : "#fff", 14, 7); const p = P(); say(!p.crown ? "Oj. Den är finare än min bil." : p.crown === m ? "Ja! Precis den!" : "Jaha. Jag hade tänkt mig den andra, men visst."); finishStep(); }); b.append(el("small", "", c.note + (c.extra ? `, ${kr(c.extra)} kr extra` : ", ingår"))); return b; }));
  } else {
    focusStep(); const list = [tray(kit), acts()];
    if (key === "numb") list.push(btn("Hoppa över bedövningen", "quiet", () => { say(pick(LINES.nonumb)); nerve(P().needle ? -8 : 12); finishStep(true); }));
    body(...list);
  }
  views(); markTools(); save();
}
function finishStep(quietly) {
  const s = R.step; if (!s || s.over) return; s.over = true; setContact(false); R.lock = 9; $("hand").classList.remove("on"); $("ring").classList.remove("on");
  const j = job(), steps = JOBS[j.type].steps; if (!quietly) sfx.good();
  if (s.key === "numb" && !quietly) { C.numb[sideOf(j.teeth[0])] = true; applyNumb(); later(700, () => say(pick(LINES.numbed))); }
  else if (!quietly && s.def.tool && Math.random() < .35) { feel("happy", 1.2); say(pick(LINES.good)); }
  bar((C.si + 1) / steps.length); C.clean = []; const last = C.si + 1 >= steps.length && C.ji + 1 >= C.jobs.length;
  if (C.si + 1 < steps.length) C.si++; else if (!last) { C.ji++; C.si = 0; }
  save(); const c = C;
  setTimeout(() => { if (C !== c) return; if (last) return result(); if (!R.panic && !R.rest) enterStep(); }, quietly ? 350 : 950);
}
function help() {
  const s = R.step; if (!s || s.over || R.rest || R.panic) return; C.helps++; toast("Maj-Lis gör det åt dig medan du ser upptagen ut."); fastForward(job(), s.key); if (s.key === "pull") { S.pulled++; sfx.pop(); } finishStep();
}

const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), flat = new THREE.Plane();
const inp = { x: 0, y: 0, down: false, touch: false, lift: 0, inside: false, vx: 0, px: 0, gx: 0 };
R.tip = V3(0, 0, 0); R.want = V3(0, 0, 0); R.contact = false;
function setContact(v) { if (R.contact === v) return; R.contact = v; if (R.tool) toolOf(R.tool).setActive(v); if (!v) loop(null); }
const goalPoint = () => { const s = R.step, j = job(); if (s.key === "numb" && s.gum) return mouth.group.localToWorld(s.gum.clone()); const id = j.teeth.find(t => !C.clean.includes(t)) || j.teeth[0], sp = s.def.mode === "work" ? mouth.spots(id, s.def.action) : []; return sp[0] || centre(j.teeth[Math.floor(j.teeth.length / 2)]); };

/* Spegeln hålls bakom tanden (mot tungan) och vinklas så att kameran ser tandens baksida i glaset. */
const mir = { at: V3(0, 0, 0), n: V3(0, 0, 1), to: V3(0, 0, 0), back: V3(0, 0, 0), bite: V3(0, 0, 0), q: new THREE.Quaternion(), fresh: true };
function aimMirror(hit, dt) {
  if (hit) {
    const t = hit.kind === "tooth" ? mouth.teeth.get(hit.id) : null;
    if (t) {
      t.group.getWorldQuaternion(mir.q); mir.back.set(0, 0, -1).applyQuaternion(mir.q); mir.bite.set(0, 1, 0).applyQuaternion(mir.q);
      const c = centre(hit.id); mir.to.copy(c).addScaledVector(mir.back, .3); mir.at.copy(c).addScaledVector(mir.back, t.n < 4 ? 1.25 : 1.15).addScaledVector(mir.bite, t.up ? .95 : t.n < 4 ? .75 : .85);
    } else { // tunga, tandkött eller gom: titta på motsatta käken
      const up = headAnchor.worldToLocal(tmp.copy(hit.point)).y > 0 ? -1 : 1;
      mir.at.copy(hit.point).addScaledVector(hit.normal, .7); mir.to.copy(mir.at).add(tmp2.set(0, up * 3, -.8).applyQuaternion(headAnchor.getWorldQuaternion(quat)));
    }
    mir.to.sub(mir.at).normalize().add(tmp.copy(camera.position).sub(mir.at).normalize()).normalize(); // halva vinkeln mellan öga och tand
  }
  const k = mir.fresh ? 1 : 1 - Math.exp(-dt * 14); if (hit) mir.fresh = false;
  mir.n.lerp(mir.to, k).normalize(); R.tip.lerp(mir.at, k);
}

function aim(dt) {
  v2.set(inp.x / W * 2 - 1, 1 - (inp.y - inp.lift) / H * 2); ray.setFromCamera(v2, camera); const hit = mouth.pick(ray);
  if (hit) R.want.copy(hit.point); else { flat.setFromNormalAndCoplanarPoint(camera.getWorldDirection(tmp), headAnchor.localToWorld(tmp2.copy(goal.target))); ray.ray.intersectPlane(flat, R.want); }
  if (R.tool === "spegel") { if (R.fresh) mir.fresh = true; if (hit || !mir.fresh) { R.fresh = false; aimMirror(hit, dt); } return hit; }
  if (R.fresh) { R.tip.copy(R.want); R.fresh = false; } else R.tip.lerp(R.want, 1 - Math.exp(-dt * 26));
  return hit;
}
function treat(dt) {
  const p = P(), s = R.step, exam = C.phase === "exam";
  if (R.rest > 0) { R.rest -= dt; bar(1 - R.rest / 2.8); nerve(-dt * 11); if (R.rest <= 0) { R.rest = 0; say(pick(LINES.rinse), { gape: false }); resume(); } return; }
  if (R.panic) return;
  R.chat -= dt; if (R.chat <= 0 && R.lock <= 0 && C.phase !== "talk") say(pick(p.prat));
  if (C.phase !== "treat" && !exam) return;
  if (s && !exam) { s.t += dt; if ((s.t > 45 || s.touched > 30) && !s.help && s.def.tool && !s.over) { s.help = true; const b = btn("Be Maj-Lis om hjälp", "quiet", help); b.id = "btnHelp"; $("body").append(b); layout(); } }
  const time = p.time * (has("stol") ? .55 : 1) * (has("musik") && S.music ? .8 : 1); nerve(dt * time * (R.contact ? .55 : .1));
  if (!R.tool || R.lock > 0) { setContact(false); return; }
  const tool = toolOf(R.tool), hit = inp.inside || inp.down ? aim(dt) : null; tool.group.visible = R.tool === "spegel" ? !R.fresh : inp.inside || inp.down || !R.fresh;
  tool.group.position.copy(headAnchor.worldToLocal(tmp.copy(R.tip))); if (!inp.down && R.tool !== "spegel") tool.group.position.addScaledVector(goal.dir, .5);
  R.head?.lookAt(tool.group.position); setContact(inp.down && (!!hit || !!s?.grab));
  if (!inp.down) { if (s) { s.grab = null; s.slip = Math.max(0, s.slip - dt); } return; }
  if (hit?.kind === "tongue" && !R.seen.tongue) { R.seen.tongue = 1; say(LINES.tickle[1]); feel("happy", 1); }
  if (exam) return examine(hit, dt);
  if (!s.def.tool || s.over) return;
  if (R.tool !== s.def.tool) { loop(R.tool === "borr" || R.tool === "sug" || R.tool === "luft" || R.tool === "puts" ? R.tool : null); if (R.tool === "borr" && hit && (s.slip += dt) > .5) { s.slip = 0; mistake("Hallå! Fel verktyg, fel tillfälle!"); } return; }
  operate(hit, dt);
}
function examine(hit, dt) {
  const x = R.exam, id = hit?.kind === "tooth" ? hit.id : null; if (id !== x.id) { x.id = id; x.dwell = 0; if (id) sfx.tick(); } if (!id) return;
  x.dwell += dt; const j = C.jobs.find(k => k.teeth.includes(id));
  if (j && !j.found && x.dwell > (R.tool === "sond" ? .16 : .3)) { found(j); if (R.tool === "sond" && j.type === "hål") hurt(5, pick(P().aj)); }
  else if (!j && x.dwell > .7 && !x.looked[id]) { x.looked[id] = 1; if (P().id === "alva") say(`Det där är ${D.ALVA_NAMES[id]}.`); else if (id === P().gold) say("Den är av guld. Den stannar här."); else if (Object.keys(x.looked).length % 2) toast(pick(LINES.fine)); }
}
function mistake(line) { C.mist++; sfx.bad(); hurt(isNumb(job().teeth[0]) ? 5 : 10, line || pick(P().aj)); }
const LOOPS = { borr: 1, sug: 1, luft: 1, puts: 1, lampa: 1 };
let tickT = 0;
function operate(hit, dt) {
  const s = R.step, j = job(), def = s.def, p = P(), speed = Math.min(1, Math.abs(inp.vx) / 260); tickT -= dt;
  if (LOOPS[R.tool]) loop(R.tool, hit ? .6 : 0);
  if (def.mode === "pull") return pull(hit, dt);
  if (def.mode === "hold") {
    const g = goalPoint(), d = hit ? hit.point.distanceTo(g) : 99, onTooth = d < s.near;
    if (!onTooth) { if (s.key === "numb" && hit && (s.slip += dt) > .9) { s.slip = 0; toast("Närmare ringen."); } return; }
    if (s.key === "numb" && !s.ouch) { s.ouch = 1; if (!has("bubbel")) hurt(5, pick(["Bara ett litet stick, sa du.", ...p.aj])); else say("Det smakar bubbelgum!"); }
    if (s.key === "numb" && speed > .75 && !s.moved) { s.moved = 1; toast("Håll still. Det är en spruta, inte en visp."); }
    if (s.key === "suck" && Math.random() < dt * .25) say(pick(["Den fick tag i tungan!", "Slurp."]));
    if (s.key === "air" && !s.ouch) { s.ouch = 1; if (!isNumb(j.teeth[0])) hurt(3, "Iiih, det ilar!"); }
    s.touched += dt; s.hold += dt * (s.key === "numb" && speed > .75 ? .25 : 1); s.prog = s.hold / def.secs; if (DUST[R.tool] && Math.random() < dt * 22) puff(R.tip, DUST[R.tool]);
    if (s.prog >= 1) finishStep(); return;
  }
  // mode "work"
  let id = hit?.kind === "tooth" ? hit.id : null, pt = hit?.point; const left = j.teeth.filter(t => !C.clean.includes(t));
  if (s.key === "cure" && hit) { const g = centre(j.teeth[0]); if (hit.point.distanceTo(g) < s.near) { id = j.teeth[0]; pt = mouth.spots(id, "cure")[0] || pt; } }
  if (s.key === "drill") {
    nerve(dt * (2 * p.noise * (has("tyst") ? .35 : 1) + (id === j.teeth[0] && !isNumb(id) ? 7 * p.pain : 0)));
    if (!R.seen.noise) { R.seen.noise = 1; say(pick(p.buller)); feel("nervous", 2); }
    if (id === j.teeth[0] && !isNumb(id) && !s.ouch) { s.ouch = 1; hurt(8, "Oj oj oj! Finns det kvar av den där sprutan?"); }
  }
  if (!id || !left.includes(id)) { if (hit && s.key === "drill" && (s.slip += dt) > .45) { s.slip = -.6; mistake(); toast(hit.kind === "tongue" ? "Det där var tungan!" : hit.kind === "gum" ? "Det där var tandkött!" : "Den tanden var frisk!"); } else if (hit?.kind === "gum" && (s.key === "scrape" || s.key === "plaque") && (s.slip += dt) > 1.6) { s.slip = -1; hurt(3, pick(["Där är jag kittlig!", ...p.aj])); } return; }
  s.touched += dt; const k = (s.key === "scrape" ? .08 + 1.1 * speed : s.key === "plaque" ? .3 + .8 * speed : 1) * (s.key === "drill" && has("turbo") ? 2.2 : 1) * (s.key === "cure" && has("lampa") ? 2 : 1);
  const r = s.key === "cure" && j.type === "krona" ? { progress: s.prog + dt * def.rate * k * .8, done: s.prog >= 1 } : mouth.work(id, pt, def.action, dt * def.rate * k);
  if (r.mistake && s.key === "drill") { if ((s.slip += dt) > .8) { s.slip = -.8; mistake(); toast("Frisk emalj. Flytta till det mörka."); } } else if (s.slip > 0) s.slip = Math.max(0, s.slip - dt);
  s.prog = (j.teeth.length - left.length + clamp(r.progress || 0, 0, 1)) / j.teeth.length;
  if (DUST[R.tool] && Math.random() < dt * 26) puff(R.tip, DUST[R.tool]); if (s.key === "scrape" && tickT <= 0 && speed > .08) { sfx.scrape(); tickT = .09; }
  if (s.key === "cure" && tickT <= 0) { sfx.beep(); tickT = 1; }
  // Det sista kan sitta i en springa som inte syns: ju längre man kämpar, desto snällare blir kravet.
  const toil = (s.toil ||= {})[id] = (s.toil[id] || 0) + dt;
  if (r.done || r.progress >= Math.max(.6, .97 - Math.max(0, toil - 8) * .05)) {
    if (!r.done && !many(j)) fastForward(j, s.key);
    if (many(j)) {
      mouth.setCondition(id, CLEAN[j.type]); C.clean.push(id); save(); sfx.found(); puff(centre(id), "#fff", 10, 6); const rest = j.teeth.filter(t => !C.clean.includes(t));
      if (rest.length) { mouth.mark(rest[0]); if (rest.length === 1 || Math.random() < .5) say(pick(["En till? Den kändes ny!", "Jag känner tungan glida!", ...LINES.good])); return; }
    }
    if (s.key === "cure") { sfx.beep(); } finishStep();
  }
}
function pull(hit, dt) {
  const s = R.step, id = job().teeth[0];
  if (!s.grab) { if (hit && (hit.id === id || hit.point.distanceTo(centre(id)) < .9)) { s.grab = R.tip.clone(); inp.gx = inp.x; sfx.pick(); } else return; }
  const off = clamp((inp.x - inp.gx) / 70, -1, 1), f = clamp(Math.abs(inp.vx) / 420, 0, 1) * .9 + Math.abs(off) * .1; s.touched += dt;
  R.tip.copy(s.grab).addScaledVector(side.setFromMatrixColumn(camera.matrixWorld, 0), off * .22); toolOf("tång").group.position.copy(headAnchor.worldToLocal(tmp.copy(R.tip)));
  if (f > .25 && tickT <= 0) { sfx.creak(); tickT = .17; if (Math.random() < .12) say(pick(P().aj)); }
  if (!isNumb(id)) nerve(dt * 9 * P().pain * f);
  const r = mouth.pull(id, f, dt); s.prog = r.looseness;
  if (r.out) { s.grab = null; sfx.pop(); S.pulled++; puff(R.tip, "#fff", 16, 9); R.head?.flinch(.5); feel("happy", 2); later(350, () => say(P().kid ? "Den är ute! Ring tandfén!" : pick(["Var det DEN som bråkade?", "Den såg större ut inifrån.", "Hej då, gamle vän."]))); finishStep(); }
}

/* ── Resultat ─────────────────────────────────────────────────────── */
function score(c = C) {
  const pts = 100 - c.mist * 6 - c.wrong * 8 - c.panics * 15 - c.helps * 8 - Math.max(0, c.nerve - 55) * .4, stars = pts >= 88 ? 5 : pts >= 74 ? 4 : pts >= 56 ? 3 : pts >= 36 ? 2 : 1;
  const base = c.jobs.map(j => JOBS[j.type].price * (has("neon") ? 1.15 : 1)), extra = c.jobs.reduce((n, j) => n + (j.mat ? D.CROWNS[j.mat].extra : 0), 0), sum = base.reduce((a, b) => a + b, 0);
  const tip = stars > 2 ? Math.round(sum * (stars - 2) * .06 * (has("kaffe") ? 1.6 : 1) / 10) * 10 : 0, cut = stars < 3 ? Math.round(sum * (3 - stars) * .1 / 10) * 10 : 0;
  return { stars, base, extra, tip, cut, total: Math.round(sum + extra + tip - cut) };
}
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.600 7 .8-5.200 4.800 1.500 7.100L12 17.700l-6.300 3.600 1.500-7.100L2 9.400l7-.8Z"/></svg>'.replace(/(\.\d)00/g, "$1");
function result() {
  const c = C, p = P(), r = score(), stay = S.queue; R.last = c.p; const face = portrait(p); face.className = "who";
  S.money += r.total; S.done++; S.stars += r.stars; S.no++; if (S.done === 1) stay.length = 0;
  R.openGoal = 0; setTool(null); feel(r.stars > 2 ? "happy" : "nervous", 99); C = null; save(); C = c; // redan betalt: en omladdning nu hamnar i väntrummet
  look("face"); hush(); $("views").hidden = true; coach("Klart!", ""); bar(1); body();
  const box = el("div", "receipt"), st = el("div", "stars"); for (let i = 0; i < 5; i++) { st.insertAdjacentHTML("beforeend", STAR); const e = st.lastElementChild; if (i < r.stars) { e.classList.add("on"); e.style.animationDelay = .25 + i * .16 + "s"; setTimeout(() => sfx.star(i), 250 + i * 160); } }
  st.setAttribute("role", "img"); st.setAttribute("aria-label", `${r.stars} av 5 stjärnor`);
  const ln = (a, b, cls = "") => { const d = el("div", "ln " + cls); d.append(el("span", "", a), el("span", "", b)); return d; };
  box.append(face, st, el("blockquote", "", "”" + (r.stars > 2 ? pick(p.klar) : pick(["Jag lever. Det är det viktigaste.", "Det var ett minne för livet. Tyvärr."])) + "”"), el("h2", "", "KVITTO"), ...c.jobs.map((j, i) => ln(JOBS[j.type].name, kr(r.base[i]))));
  if (r.extra) box.append(ln("Riktigt guld", kr(r.extra))); if (c.jokes) box.append(ln(`${c.jokes} st småprat`, "0")); if (c.mist) box.append(ln(`${c.mist} st ”oj, förlåt”`, "0")); if (c.panics) box.append(ln("Uppsökande verksamhet", "0")); if (r.tip) box.append(ln("Dricks", kr(r.tip))); if (r.cut) box.append(ln("Avdrag för sveda", "−" + kr(r.cut)));
  box.append(ln("SUMMA", kr(r.total) + " kr", "sum")); const go = btn("Nästa patient", "primary", () => $("modal").close()); go.id = "btnNext"; box.append(go);
  sfx.printer(); setTimeout(() => sfx.cash(), 1100); openModal(box, "slip", () => waiting());
}

/* ── Dialoger ─────────────────────────────────────────────────────── */
let onClose = null;
function openModal(node, cls, close) { const m = $("modal"); if (m.open) { onClose = null; m.close(); } setContact(false); inp.down = false; m.className = cls || ""; $("modalBody").replaceChildren(...node.childNodes); $("modalBody").className = node.className; onClose = close || null; m.showModal(); m.scrollTop = 0; document.activeElement?.blur?.(); }
// ”close” kommer asynkront: kontrollera att dialogen inte redan har öppnats igen.
$("modal").addEventListener("close", () => { if ($("modal").open) return; const f = onClose; onClose = null; f?.(); });
$("modal").addEventListener("click", e => { if (e.target === $("modal")) $("modal").close(); });
function shop() {
  sfx.tap(); const d = el("div"); d.append(el("h2", "", "Rusta upp mottagningen"), el("p", "", `Du har ${kr(S.money)} kr.`));
  for (const u of UPGRADES) {
    const i = el("div", "item"), t = el("div"); t.append(el("b", "", u.name), el("p", "", u.text)); i.append(t);
    if (has(u.id)) i.append(el("span", "own", "Finns")); else { const b = btn(kr(u.cost) + " kr", "", () => { if (S.money < u.cost) { sfx.bad(); b.textContent = `${kr(u.cost - S.money)} kr kvar`; return; } S.money -= u.cost; S.up[u.id] = true; sfx.cash(); save(); hud(); setQuiet(has("tyst")); music(has("musik") && S.music); const y = $("modal").scrollTop; shop(); $("modal").scrollTop = y; }); b.dataset.up = u.id; b.setAttribute("aria-disabled", S.money < u.cost); i.append(b); } d.append(i);
  }
  d.append(btn("Stäng", "primary", () => $("modal").close())); openModal(d);
}
function menu() {
  sfx.tap(); const d = el("div"); d.append(el("h2", "", "Mottagningen")); d.append(el("p", "", S.done ? `${S.done} ${S.done === 1 ? "patient" : "patienter"}, ${(S.stars / S.done).toFixed(1).replace(".", ",")} stjärnor i snitt, ${S.pulled} utdragna ${S.pulled === 1 ? "tand" : "tänder"} i burken.` : "Inga patienter än. Burken för utdragna tänder är tom."));
  d.append(btn("Ljud: " + (S.sound ? "på" : "av"), "quiet", () => { S.sound = !S.sound; setSound(S.sound); save(); menu(); }));
  if (has("musik")) d.append(btn("Hissmusik: " + (S.music ? "på" : "av"), "quiet", () => { S.music = !S.music; music(S.music); save(); menu(); }));
  if (C) d.append(btn("Skicka hem patienten utan betalning", "quiet", () => { onClose = null; $("modal").close(); R.last = C.p; if (S.done < 1) S.queue = []; waiting(); }));
  let sure = false; const w = btn("Börja om från början", "quiet", () => { if (!sure) { sure = true; w.textContent = "Säkert? Allt försvinner. Tryck igen."; return; } onClose = null; $("modal").close(); if (C) unseat(); C = null; const f = fresh(); f.sound = S.sound; S = f; R.last = null; music(false); setQuiet(false); waiting(); });
  d.append(w, el("p", "", "Ett finger styr instrumentet, två vrider och zoomar. Med mus: dra med höger knapp för att vrida, rulla för att zooma. Siffrorna väljer instrument."), btn("Tillbaka", "primary", () => $("modal").close())); openModal(d);
}

/* ── Pekstyrning ──────────────────────────────────────────────────── */
const ptr = new Map(); let pinch = null;
const busy = () => C && !R.panic && !R.rest && (C.phase === "exam" || C.phase === "treat");
canvas.addEventListener("pointerdown", e => {
  unlock(); try { canvas.setPointerCapture(e.pointerId); } catch { /* pekaren hann försvinna */ } ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptr.size === 2) { inp.down = false; const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; return; }
  if (ptr.size > 2) return;
  if (e.pointerType === "mouse" && e.button) { pinch = { mouse: 1 }; return; }
  inp.touch = e.pointerType !== "mouse"; inp.lift = inp.touch ? 70 : 0; inp.x = inp.px = e.clientX; inp.y = e.clientY; inp.vx = 0;
  if (busy()) { inp.down = true; if (inp.touch) R.fresh = true; if (!R.tool) toast("Välj ett instrument på brickan."); }
});
const turn = (dx, dy) => { orbit.yaw = clamp(orbit.yaw - dx * .006, -1.1, 1.1); orbit.pitch = clamp(orbit.pitch + dy * .006, -.9, .9); };
canvas.addEventListener("pointermove", e => {
  const q = ptr.get(e.pointerId), dx = q ? e.clientX - q.x : 0, dy = q ? e.clientY - q.y : 0; if (q) { q.x = e.clientX; q.y = e.clientY; }
  if (pinch?.mouse) return turn(dx, dy);
  if (ptr.size >= 2 && pinch) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; orbit.zoom = clamp(orbit.zoom * pinch.d / Math.max(20, d), .55, 1.7); turn(x - pinch.x, y - pinch.y); pinch = { d, x, y }; return; }
  if (q && !inp.down && !busy()) return turn(dx, dy);
  if (e.pointerType === "mouse") { inp.inside = true; inp.lift = 0; inp.touch = false; } if (e.pointerType === "mouse" || inp.down) { inp.x = e.clientX; inp.y = e.clientY; }
});
const up = e => { ptr.delete(e.pointerId); unlock(); if (ptr.size < 2) pinch = null; if (!ptr.size) inp.down = false; };
canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); canvas.addEventListener("pointerleave", () => { inp.inside = false; });
addEventListener("blur", () => { ptr.clear(); inp.down = false; pinch = null; });
canvas.addEventListener("contextmenu", e => e.preventDefault());
canvas.addEventListener("wheel", e => { e.preventDefault(); orbit.zoom = clamp(orbit.zoom * Math.exp(e.deltaY * .0012), .55, 1.7); }, { passive: false });
canvas.addEventListener("touchmove", e => e.preventDefault(), { passive: false });
document.addEventListener("gesturestart", e => e.preventDefault());
document.addEventListener("click", unlock, true);
addEventListener("keydown", e => {
  if ($("modal").open || e.metaKey || e.ctrlKey || e.altKey) return;
  const n = +e.key; if (n && busy() && trayTools[n - 1] && document.querySelector(".tool")) return chooseTool(trayTools[n - 1]);
  const a = { ArrowLeft: [22, 0], ArrowRight: [-22, 0], ArrowUp: [0, 22], ArrowDown: [0, -22] }[e.key]; if (a) { e.preventDefault(); return turn(...a); }
  if (e.key === "+" || e.key === "-") orbit.zoom = clamp(orbit.zoom * (e.key === "+" ? .88 : 1.14), .55, 1.7);
  if (busy() && /^p$/i.test(e.key)) talkBtn(); if (busy() && /^v$/i.test(e.key)) restBtn();
});
addEventListener("resize", layout);

/* ── Bildloopen ───────────────────────────────────────────────────── */
let last = performance.now(), slow = 0, warm = 0, acc = 0;
const ringEl = $("ring"), handEl = $("hand");
function overlays() {
  const s = R.step, live = busy() && C.phase === "treat" && s?.def.tool && !s.over && R.lock <= 0;
  hints.forEach(h => { h.visible = false; });
  let g = null;
  if (live && (R.idle > .5 || S.done < 1)) {
    g = goalPoint(); const pts = [g]; if (s.def.mode === "work" && s.key !== "cure") { const sp = job().teeth.filter(t => !C.clean.includes(t)).map(t => mouth.spots(t, s.def.action)[0]).filter(Boolean); pts.splice(0, 1, ...sp.slice(0, 4)); if (!pts.length) pts.push(g); }
    pts.forEach((p, i) => { const h = hints[i]; h.visible = true; h.position.copy(p); h.scale.setScalar((.62 + (calm ? 0 : Math.sin(T * 5 + i) * .09)) * goal.hw / 2); });
  } else if (busy() && C.phase === "exam" && R.exam.t > (S.done < 1 ? 1.5 : 14)) {
    const j = C.jobs.find(x => !x.found); if (j) { if (S.done && viewName === "mouth" && R.idle > 2 && !R.exam.turned) { R.exam.turned = 1; look(j.teeth[0][0] < "3" ? "upper" : "lower"); toast("Maj-Lis pekar diskret."); } g = centre(j.teeth[0]); hints[0].visible = true; hints[0].position.copy(g); hints[0].scale.setScalar(1 + (calm ? 0 : Math.sin(T * 5) * .12)); }
  }
  const showHand = S.done < 1 && g && !inp.down && R.idle > .8 && R.tool && (C.phase === "exam" || R.tool === s?.def.tool); handEl.classList.toggle("on", !!showHand);
  if (showHand) { const q = toScreen(g); handEl.style.transform = `translate(${q.x + (calm ? 0 : Math.sin(T * 3) * 26)}px, ${q.y + 70}px)`; }
  const on = live && R.contact && R.tool === s.def.tool; ringEl.classList.toggle("on", !!on);
  if (on) { const q = toScreen(R.tip); ringEl.style.transform = `translate(${q.x}px, ${q.y}px)`; ringEl.lastElementChild.style.strokeDasharray = `${clamp(s.prog, 0, 1) * 100} 100`; ringEl.classList.toggle("bad", s.slip > .1); }
  if (live) bar((C.si + clamp(s.prog, 0, 1)) / JOBS[job().type].steps.length);
}
function tick(dt) {
  T += dt; clinic.update(dt, T);
  R.moodT = Math.max(0, R.moodT - dt); R.idle = inp.down ? 0 : R.idle + dt; if (R.exam) R.exam.t += dt;
  inp.vx += ((dt ? (inp.x - inp.px) / dt : 0) - inp.vx) * Math.min(1, dt * 14); inp.px = inp.x;
  for (const k of ["talk", "rest"]) if (R.cool[k] > 0) { R.cool[k] = Math.max(0, R.cool[k] - dt); const b = $(k === "talk" ? "btnTalk" : "btnRest"); if (b) { b.style.setProperty("--cd", R.cool[k] / (k === "talk" ? 9 : 16)); b.toggleAttribute("data-off", R.cool[k] > 0); } }
  if (R.head) {
    const wob = R.openGoal > .5 ? 1 - .05 * (1 + Math.sin(T * 1.3)) * ((C && P().sleepy) ? 1.6 : 1) * .5 : 0; R.open += ((R.openGoal > .5 ? wob : 0) - R.open) * Math.min(1, dt * 6); R.head.setOpen(R.open);
    if (C) { if (R.tool == null) R.head.lookAt(null); const m = moodNow(); if (m !== R.mood) R.head.setMood(R.mood = m); }
    R.head.update(dt, T); mouth.setOpen(R.head.openness); mouth.update(dt, T); headAnchor.updateMatrixWorld(true);
  }
  moveCamera(dt); if (C && !$("modal").open) treat(dt);
  if (R.tool) { toolOf(R.tool).aim(camera, mir.n); toolOf(R.tool).update(dt, T); }
  puffs(dt); overlays(); drawNerve();
}
function frame(now) {
  requestAnimationFrame(frame); const real = (now - last) / 1000; last = now; if (document.hidden) return;
  acc += real; if (!C && acc < .03) return; const dt = Math.min(.05, acc); acc = 0; tick(dt);
  if (R.tool === "spegel" && toolOf("spegel").group.visible) { const shown = [dots, ...hints].filter(o => o.visible); shown.forEach(o => { o.visible = false; }); toolOf("spegel").reflect(renderer, scene, camera); shown.forEach(o => { o.visible = true; }); }
  renderer.render(scene, camera);
  // Långsam telefon: sänk upplösningen ett steg i taget.
  if (++warm > 60 && real < .3) { slow = slow * .95 + real * .05; if (slow > .03 && ratio > 1 && warm > 150) { ratio = Math.max(1, ratio - .35); renderer.setPixelRatio(ratio); layout(); warm = 61; slow = .016; } }
}

/* ── Start ────────────────────────────────────────────────────────── */
setSound(S.sound); setQuiet(has("tyst"));
if (new URLSearchParams(location.search).has("test")) window.tand = { get S() { return S; }, get C() { return C; }, R, inp, mouth, D, goal, toScreen, goalPoint, centre, nerve, save, scene, renderer, headAnchor, get camera() { return camera; }, get free() { return free; } };
if (C) { seat(); hud(); resume(); if (C.phase !== "talk") toast(`Välkommen tillbaka. ${P().name} har gapat hela tiden.`, 3200); if (R.openGoal) R.open = 1; }
else waiting();
new ResizeObserver(layout).observe($("panel")); layout();
if (has("musik") && S.music) document.addEventListener("click", () => music(S.music && has("musik")), { once: true });
progress(1); requestAnimationFrame(t => { last = t; frame(t); const b = $("boot"); b.dataset.ok = 1; b.classList.add("gone"); setTimeout(() => { if (b.classList.contains("gone")) b.hidden = true; }, 500); });
