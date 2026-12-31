/* Flygverkstan — fri flygning: flygmodell, telefonen som ratt, kamera och instrument. */
import * as THREE from "three";
import { GEO, buildPart, applyPaint } from "./models.js";
import { AIRPORTS, KM, heightAt, onRunway, hits, buildLand } from "./land.js";
import { SLOTS, stats, kr } from "./data.js";
import { sfx, engine, engineLevel, stopEngine } from "./sound.js";

const $ = id => document.getElementById(id), clamp = THREE.MathUtils.clamp, ss = THREE.MathUtils.smoothstep;
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const f = new THREE.Vector3(), r = new THREE.Vector3(), u = new THREE.Vector3(), t1 = new THREE.Vector3(), q1 = new THREE.Quaternion();

/* ── Telefonen som ratt ───────────────────────────────────────────── */
// Räknar med tyngdkraftens riktning i skärmens axlar, så att det fungerar lika i stående och liggande läge.
const tilt = { on: false, seen: 0, bank: 0, pitch: 0, zero: null, zeroBank: 0 };
function onTilt(e) {
  if (e.beta == null || e.gamma == null) return;
  const b = e.beta * Math.PI / 180, g = e.gamma * Math.PI / 180, a = (screen.orientation?.angle ?? window.orientation ?? 0) * Math.PI / 180;
  const ux = -Math.cos(b) * Math.sin(g), uy = Math.sin(b), uz = Math.cos(b) * Math.cos(g), c = Math.cos(a), s = Math.sin(a);
  const sx = ux * c - uy * s, sy = ux * s + uy * c;
  tilt.bank = Math.asin(clamp(-sx, -1, 1)); tilt.pitch = Math.atan2(uz, sy); tilt.seen++;
}
export async function askTilt() { // måste anropas direkt från en tryckning (krav i iOS)
  if (!window.isSecureContext) return "Rörelsesensorn fungerar bara på den publicerade sidan (https).";
  if (!("DeviceOrientationEvent" in window)) return "Den här enheten har ingen rörelsesensor.";
  try { if (DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== "granted") return "Du behöver tillåta rörelse för att styra med telefonen."; }
  catch { return "Du behöver tillåta rörelse för att styra med telefonen."; }
  if (!tilt.on) { addEventListener("deviceorientation", onTilt); tilt.on = true; }
  tilt.seen = 0; return "";
}
const turn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const curve = (v, dead) => { const m = Math.max(0, Math.abs(v) - dead) / (1 - dead); return Math.sign(v) * Math.min(1, Math.pow(m, 1.25)); };

/* ── Tillstånd ────────────────────────────────────────────────────── */
let land = null, S = null;
const keys = new Set(), stick = { x: 0, y: 0 };
export const flying = () => S;
export async function start(o) { // { renderer, camera, pmrem, model, tiers, quality, color, from, target, set, progress, on }
  if (!land) land = await buildLand(o.progress);
  const st = stats(o.model, o.tiers), G = GEO[o.model], plane = new THREE.Group(), parts = {};
  for (const s of SLOTS) if (s !== "paint") { parts[s] = buildPart(s, o.model, o.tiers[s]); plane.add(parts[s]); }
  applyPaint(plane, { color: o.color, tier: o.tiers.paint });
  parts.prop.userData.rotors.forEach(x => { const b = x.getObjectByName("blur"); if (b) b.visible = true; });
  land.scene.add(plane);
  const vmax = 62 + (st.speed - 180) * .11;
  S = { ...o, st, G, plane, parts, vmax, vs: vmax * .4, acc: vmax / 15, p: new THREE.Vector3(), q: new THREE.Quaternion(), v: 0, w: 0, thr: 0, fuel: 1, flaps: 0, brake: false, gear: 1, gearUp: false, view: 0, ground: true, over: false, paused: false, t: 0, in: { x: 0, y: 0 }, away: 0, low: 0, still: 0, best: null, msgT: 0, hud: 0, cam: new THREE.Vector3(), shake: 0, retract: o.tiers.gear === 2, jet: o.tiers.engine === 3 };
  land.setSky(o.set.sky, o.set.cloudy, o.pmrem);
  S.rings = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(30 + i * 5, 1.5, 8, 40), new THREE.MeshBasicMaterial({ color: "#ffd21f", transparent: true, opacity: .85 })); m.visible = false; land.scene.add(m); return m; });
  o.camera.clearViewOffset(); o.camera.fov = 58; place(); hudInit(); resize(); engine(S.jet); engineLevel(0, S.jet);
  addEventListener("keydown", keyDown); addEventListener("keyup", keyUp);
  say(o.set.ctrl === "tilt" ? "Håll telefonen som en ratt, som det känns skönt …" : "Dra upp gasen och rulla ut på banan.", 3);
}
function place() { // ställ planet i början av banan
  const a = AIRPORTS[S.from]; S.p.set(a.x - a.dx * (a.half - 60), a.y - S.G.ground, a.z - a.dz * (a.half - 60));
  S.q.setFromAxisAngle(Y, Math.atan2(-a.dz, a.dx)); Object.assign(S, { v: 0, w: 0, thr: 0, fuel: 1, ground: true, over: false, gearUp: false, gear: 1, flaps: 0, still: 0, best: null, left: false, stall: false, side: 0 });
  S.cam.set(0, 0, 0); tilt.zero = null; S.calib = 1.6; tilt.seen = 0; if (S.ui) throttle(0);
}
export function retry() { place(); S.paused = false; engine(S.jet); hudState(); say("Nytt försök. Full gas!", 2); }
export function stop() {
  if (!S) return; stopEngine(); land.scene.remove(S.plane); S.rings.forEach(m => { land.scene.remove(m); m.geometry.dispose(); m.material.dispose(); });
  S.plane.traverse(m => m.isMesh && m.geometry.dispose()); removeEventListener("keydown", keyDown); removeEventListener("keyup", keyUp); keys.clear(); stick.x = stick.y = 0; S = null; $("pilot").hidden = true;
}
export function pause(v) { if (!S) return; S.paused = v; if (v) stopEngine(); else if (!S.over) engine(S.jet); }
export function setTarget(i) { S.target = i; S.side = 0; }
export function recalibrate() { tilt.zero = null; S.calib = .5; }
export function reset() { stick.x = stick.y = 0; S.t = 0; S.fell = false; recalibrate(); hudState(); }
export function nearest(x, y) { let b = 0, d = 9; AIRPORTS.forEach((a, i) => { const [mx, my] = land.toMap(a.x, a.z), e = Math.hypot(mx / land.map.width - x, (my / land.map.height - y) * 1.7); if (e < d) { d = e; b = i; } }); return b; }
export const setSky = () => land.setSky(S.set.sky, S.set.cloudy, S.pmrem);

/* ── Styrning ─────────────────────────────────────────────────────── */
const KEYS = { ArrowLeft: "l", a: "l", ArrowRight: "r", d: "r", ArrowUp: "dn", w: "dn", ArrowDown: "up", s: "up", r: "t+", PageUp: "t+", f: "t-", PageDown: "t-", " ": "brake" };
function keyDown(e) {
  if (!S || S.paused || e.ctrlKey || e.metaKey) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEYS[k]) { keys.add(KEYS[k]); e.preventDefault(); } else if (e.repeat) return;
  if (k === "g") gear(); if (k === "v") flap(); if (k === "c") view(); if (k === "p" || k === "Escape") { e.preventDefault(); S.on.pause(); }
}
const keyUp = e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (KEYS[k]) keys.delete(KEYS[k]); };
function input(dt) {
  let x = 0, y = 0, rate = 9;
  const kx = keys.has("r") - keys.has("l"), ky = keys.has("up") - keys.has("dn");
  if (S.set.ctrl === "tilt" && tilt.seen > 0) {
    if (tilt.zero == null || S.calib > 0) { // vila i nolläget medan spelaren hittar sitt grepp
      S.calib -= dt; if (tilt.zero == null) { tilt.zero = tilt.pitch; tilt.zeroBank = clamp(tilt.bank, -.2, .2); }
      tilt.zero += turn(tilt.pitch, tilt.zero) * Math.min(1, dt * 5); tilt.zeroBank += (clamp(tilt.bank, -.2, .2) - tilt.zeroBank) * Math.min(1, dt * 5);
      if (S.calib <= 0) say(S.ground ? "Klart! Dra upp gasen." : "Ny mittpunkt.", 2.5);
    } else { x = curve((tilt.bank - tilt.zeroBank) / .55, .06); y = curve(turn(tilt.zero, tilt.pitch) / .42, .07); }
  } else if (S.set.ctrl === "tilt" && S.t > 2.5 && !S.fell) { S.fell = true; S.set.ctrl = "stick"; hudState(); say("Ingen signal från rörelsesensorn. Styrspaken används i stället.", 4); }
  if (S.set.ctrl === "stick") { x = curve(stick.x, .08); y = curve(stick.y, .08); }
  if (S.set.inv) y = -y;
  if (kx || ky) { x = kx || x; y = ky || y; rate = 4; }
  const k = Math.min(1, dt * rate); S.in.x += (x - S.in.x) * k; S.in.y += (y - S.in.y) * k;
  const tk = keys.has("t+") - keys.has("t-"); if (tk) throttle(clamp(S.thr + tk * dt * .6, 0, 1));
}
function throttle(v) { S.thr = v; S.ui.thrFill.style.height = v * 100 + "%"; S.ui.thr.setAttribute("aria-valuenow", Math.round(v * 100)); }
function gear() { if (S.retract && !S.ground) { S.gearUp = !S.gearUp; hudState(); say(S.gearUp ? "Hjulen fälls in" : "Hjulen fälls ut", 1.5); } }
function flap() { S.flaps = S.flaps ? 0 : 1; hudState(); say(S.flaps ? "Klaff ute: du kan flyga långsammare" : "Klaff inne", 1.8); }
function view() { S.view = (S.view + 1) % 3; S.cam.set(0, 0, 0); S.parts.cockpit.visible = S.view !== 1; }

/* ── Flygmodell ───────────────────────────────────────────────────── */
const axes = () => { f.copy(X).applyQuaternion(S.q); u.copy(Y).applyQuaternion(S.q); r.copy(Z).applyQuaternion(S.q); };
const spin = (axis, a) => S.q.multiply(q1.setFromAxisAngle(axis, a));
function step(dt) {
  axes();
  const pitch = Math.asin(clamp(f.y, -1, 1)), bank = Math.atan2(-r.y, u.y), vs = S.vs * (S.flaps ? .8 : 1), L = Math.min(1, (S.v / vs) ** 2), wheel = -S.G.ground;
  const dragK = 1 + S.flaps * .35 + (S.retract && S.gear > .5 ? .2 : 0) + (S.brake && !S.ground ? 1.1 : 0), thr = S.fuel > 0 ? S.thr : 0;
  S.v += (S.acc * thr - S.acc * dragK * (S.v / S.vmax) ** 2 - 9 * f.y) * dt;
  S.fuel = Math.max(0, S.fuel - (thr * .85 + .1) * S.vmax / (S.st.range * 1.6 * KM) * dt * (S.ground ? .3 : 1));
  const loose = (1 - S.quality) * (.3 + S.v / S.vmax);
  if (S.ground) {
    S.v = Math.max(0, S.v - (S.brake ? 11 : .5) * dt - (S.rough ? S.v * .5 * dt : 0));
    S.q.premultiply(q1.setFromAxisAngle(Y, -S.in.x * .7 * Math.min(1, S.v / 5) / (1 + S.v / 40) * dt));
    spin(X, -bank * Math.min(1, dt * 6)); const want = S.v > vs * .7 ? Math.max(0, S.in.y) * .24 : 0; spin(Z, (want - pitch) * Math.min(1, dt * 3));
    axes(); S.w = 0; S.p.addScaledVector(t1.set(f.x, 0, f.z).normalize(), S.v * dt);
    const h = heightAt(S.p.x, S.p.z), air = AIRPORTS.findIndex(a => Math.hypot(S.p.x - a.x, S.p.z - a.z) < 1000 && h > 7 && h < 9.5); S.airport = air;
    S.rough = air < 0; S.p.y = h + wheel;
    if (h < .3) return crash("Plask! Planet hamnade i vattnet.");
    if (S.v > vs * 1.02 && pitch > .03) { S.ground = false; S.left = true; S.air = 0; S.p.y += .2; say(S.retract ? "Du flyger! Fäll in hjulen." : "Du flyger!", 2.5); }
    if (S.v < .8 && S.left && air >= 0) { S.still += dt; if (S.still > 1) arrive(air); } else S.still = 0;
  } else {
    S.air += dt;
    const eff = clamp(S.v / vs, .25, 1.2); let rr, pr;
    if (S.set.assist) {
      let goal = S.in.y * (S.in.y > 0 ? .5 : .55); const alt = S.p.y - wheel - Math.max(0, heightAt(S.p.x, S.p.z)); if (alt < 45) goal = Math.max(goal, -.03 - alt * .0065);
      if (S.v < vs * 1.12) goal = Math.min(goal, (S.v / vs - .95) * .8);
      rr = clamp((S.in.x * 1.05 - bank) * 2.6, -1.7, 1.7); pr = clamp((goal - pitch) * 2.3, -.9, .9);
    } else { rr = S.in.x * 1.9; pr = S.in.y * 1.05; }
    pr -= (1 - L) * .7; spin(X, (rr * eff + Math.sin(S.t * 21) * loose * .5) * dt); spin(Z, (pr * eff + Math.sin(S.t * 17) * loose * .3) * dt);
    S.q.premultiply(q1.setFromAxisAngle(Y, -.5 * Math.sin(bank) * (Math.abs(bank) < 1.5 ? Math.min(2, 1 / Math.max(.3, Math.cos(bank))) : 1) * Math.sqrt(60 / Math.max(60, S.v)) * L * dt));
    const c = t1.set(1300 - S.p.x, 0, -1190 - S.p.z), out = Math.max(Math.abs(c.x) - 7900, Math.abs(c.z) - 15400);
    if (out > 0) { axes(); S.q.premultiply(q1.setFromAxisAngle(Y, Math.sign(f.z * c.x - f.x * c.z || 1) * .7 * dt)); if (S.t > S.msgT) say("Kartan tar slut här. Planet vänder hemåt.", 3); }
    S.q.normalize(); axes(); S.v = Math.max(S.v, 4); S.w += ((1 - L) * 11 - S.w * .9) * dt;
    S.p.addScaledVector(f, S.v * dt); S.p.y -= S.w * dt; if (S.p.y > 2400) S.p.y = 2400;
    const stall = L < .97 && S.air > 1; if (stall && !S.stall) { sfx.bad(); navigator.vibrate?.(60); } S.stall = stall;
    if (hits(S.p.x, S.p.y, S.p.z, S.G.fit * .8)) return crash("Du flög in i ett hus. Där stod det ju redan!");
    const h = heightAt(S.p.x, S.p.z), g = Math.max(0, h) + (S.gear > .5 ? wheel : .5);
    if (S.p.y <= g) {
      const sink = S.w - f.y * S.v, strip = AIRPORTS.some(a => Math.hypot(S.p.x - a.x, S.p.z - a.z) < 1000 && h > 7 && h < 9.5), nx = heightAt(S.p.x + f.x * 30, S.p.z + f.z * 30) - h;
      if (h < .3) return crash("Plask! Planet är inget sjöflygplan.");
      if (S.gear < .9) return crash("Magplask! Hjulen var infällda.");
      if (sink > 8.5) return crash("Aj! Du kom ner för fort."); if (Math.abs(bank) > .5) return crash("Vingen tog i marken."); if (!strip && nx > 5) return crash("Där var det ett berg.");
      S.ground = true; S.stall = false; S.p.y = g; S.w = 0; S.best = { sink, bana: AIRPORTS.some(a => onRunway(a, S.p.x, S.p.z, 6)) }; S.shake = Math.min(1, sink / 7); sfx.mount(); navigator.vibrate?.(30);
      say(sink < 2 ? "Fjäderlätt landning!" : sink < 4.5 ? "Fin landning. Bromsa!" : "Hård landning, men den höll.", 2.5);
    }
  }
  S.gear = clamp(S.gear + (S.gearUp ? -1 : 1) * dt * .8, 0, 1);
}
function crash(text) { S.over = true; S.shake = 1; stopEngine(); sfx.bad(); navigator.vibrate?.([80, 40, 120]); const s = S; setTimeout(() => S === s && s.on.crash(text), 900); }
function arrive(i) { S.over = true; stopEngine(); S.on.land(i, S.best || { sink: 0, bana: true }); }

/* ── Bildruta ─────────────────────────────────────────────────────── */
export function frame(dt) {
  if (!S || S.paused) return; S.t += dt;
  if (!S.over) { input(dt); const n = Math.ceil(dt / .017); for (let i = 0; i < n && !S.over; i++) step(dt / n); engineLevel(S.fuel > 0 ? S.thr : 0, S.jet); }
  const { plane, parts, G, camera } = S; axes(); plane.position.copy(S.p); plane.quaternion.copy(S.q);
  parts.prop.userData.rotors.forEach(x => { x.rotation.x += dt * (S.fuel > 0 ? 6 + S.thr * 34 : 3); });
  if (S.retract) { parts.gear.scale.y = Math.max(.02, S.gear); parts.gear.position.y = -(1 - S.gear) * .25; parts.gear.visible = S.gear > .03; }
  S.shake = Math.max(0, S.shake - dt * 1.6); const sh = (S.shake * .5 + (S.ground ? Math.min(.05, S.v * .0012) * (S.rough ? 4 : 1) : 0) + (1 - S.quality) * .09 * S.v / S.vmax + (S.stall ? .12 : 0)) * (S.calm ? .3 : 1);
  const jx = Math.sin(S.t * 41) * sh, jy = Math.sin(S.t * 53) * sh;
  if (S.view === 1) { // cockpit
    camera.near = .12; camera.position.set(G.cx - (S.model ? -.35 : .05), G.open ? .75 : .92, 0).applyQuaternion(S.q).add(S.p); camera.up.copy(u); camera.lookAt(t1.copy(camera.position).addScaledVector(f, 10).addScaledVector(u, -.6 + jy * 2).addScaledVector(r, jx * 2));
  } else {
    const far = G.fit * (S.view === 2 ? 2.1 : innerHeight > innerWidth ? 5.2 : 3.7), side = S.view === 2 ? 1 : 0; camera.near = .8;
    t1.copy(f); t1.y *= .75; t1.normalize(); if (side) t1.multiplyScalar(-.25).addScaledVector(r, -.95).normalize();
    if (!S.cam.lengthSq()) S.cam.copy(t1); else S.cam.lerp(t1, 1 - Math.exp(-dt * 3.4)).normalize();
    camera.position.copy(S.p).addScaledVector(S.cam, -far); camera.position.y = Math.max(camera.position.y + far * (side ? .12 : .27), heightAt(camera.position.x, camera.position.z) + 1.2, 1.2);
    camera.up.copy(Y).lerp(u, side ? 0 : .22).normalize(); camera.lookAt(t1.copy(S.p).addScaledVector(f, side ? 0 : G.fit * 1.6).add(q1v(jx, G.fit * .22 + jy)));
  }
  camera.far = 9400; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  guide(); land.update(camera, S.p, S.t); S.renderer.render(land.scene, camera);
  if ((S.hud -= dt) <= 0) { S.hud = .1; hud(); } marker();
}
const v4 = new THREE.Vector3(), q1v = (x, y) => v4.set(0, y, 0).addScaledVector(r, x);
function guide() { // gyllene ringar visar inflygningen till målet
  const a = AIRPORTS[S.target], near = a && !S.ground && Math.hypot(S.p.x - a.x, S.p.z - a.z) < 7500 && S.air > 6;
  if (near && !S.side) S.side = Math.sign((S.p.x - a.x) * a.dx + (S.p.z - a.z) * a.dz) || 1; if (!near) S.side = 0;
  S.rings.forEach((m, i) => { m.visible = !!near; if (near) { const d = a.half + 120 + i * 430; m.position.set(a.x + a.dx * d * S.side, a.y + 14 + (d - a.half) * .075, a.z + a.dz * d * S.side); m.rotation.y = Math.atan2(a.dx, a.dz); } });
}

/* ── Instrument ───────────────────────────────────────────────────── */
function say(text, s) { const e = $("pMsg"); e.textContent = text; e.classList.add("show"); S.msgT = S.t + s; }
function hudInit() {
  const el = $("pilot"); el.hidden = false; S.ui = { thr: $("pThr"), thrFill: $("pThrFill"), map: $("pMap").getContext("2d") };
  if (!el.dataset.ready) {
    el.dataset.ready = 1;
    const hold = (id, on, off) => { const e = $(id); e.addEventListener("pointerdown", ev => { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch { /* pekaren hann släppas */ } on(ev); }); for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) e.addEventListener(t, off); return e; };
    let drag = false; const set = ev => { const b = $("pThr").getBoundingClientRect(); throttle(clamp(1 - (ev.clientY - b.top - 14) / (b.height - 28), 0, 1)); };
    hold("pThr", ev => { drag = true; set(ev); }, () => { drag = false; }).addEventListener("pointermove", ev => drag && set(ev));
    $("pThr").addEventListener("keydown", ev => { const d = { ArrowUp: .1, ArrowDown: -.1 }[ev.key]; if (d) { ev.stopPropagation(); ev.preventDefault(); throttle(clamp(S.thr + d, 0, 1)); } });
    let grab = false; const mv = ev => { const b = $("pStick").getBoundingClientRect(), R = b.width / 2, x = (ev.clientX - b.left - R) / (R * .75), y = (ev.clientY - b.top - R) / (R * .75), l = Math.max(1, Math.hypot(x, y)); stick.x = x / l; stick.y = y / l; knob(); };
    const knob = () => { $("pKnob").style.transform = `translate(${stick.x * 42}px,${stick.y * 42}px)`; };
    hold("pStick", ev => { grab = true; mv(ev); }, () => { grab = false; stick.x = stick.y = 0; knob(); }).addEventListener("pointermove", ev => grab && mv(ev));
    hold("pBrake", () => { S.brake = true; $("pBrake").classList.add("on"); }, () => { if (S) S.brake = false; $("pBrake").classList.remove("on"); });
    $("pFlap").onclick = flap; $("pGear").onclick = gear; $("pView").onclick = view; $("pZero").onclick = recalibrate; $("pPause").onclick = () => S.on.pause(); $("pMap").onclick = () => S.on.map();
  }
  throttle(0); hudState();
}
function hudState() {
  $("pStick").hidden = S.set.ctrl !== "stick"; $("pZero").hidden = S.set.ctrl !== "tilt"; $("pGear").hidden = !S.retract; $("pKeys").hidden = S.set.ctrl !== "keys";
  $("pFlap").setAttribute("aria-pressed", !!S.flaps); $("pGear").setAttribute("aria-pressed", !S.gearUp);
}
function hud() {
  if (keys.has("brake") !== !!S.kb) { S.kb = keys.has("brake"); S.brake = S.kb; $("pBrake").classList.toggle("on", S.kb); }
  const deg = (Math.round(Math.atan2(f.x, -f.z) * 180 / Math.PI) + 360) % 360, bank = Math.atan2(-r.y, u.y) * 180 / Math.PI, pitch = Math.asin(clamp(f.y, -1, 1)) * 180 / Math.PI;
  $("pSpeed").textContent = kr(S.v / S.vmax * S.st.speed); $("pAlt").textContent = kr(Math.max(0, S.p.y + S.G.ground - 8) * 1.5); $("pDir").textContent = ["N", "NO", "O", "SO", "S", "SV", "V", "NV"][Math.round(deg / 45) % 8] + " " + deg + "°";
  $("pFuel").style.width = S.fuel * 100 + "%"; $("pFuel").classList.toggle("low", S.fuel < .2);
  $("pHor").style.transform = `rotate(${-bank}deg) translateY(${clamp(pitch, -30, 30) * .9}px)`;
  $("pilot").classList.toggle("stall", !!S.stall);
  const lift = S.vs * (S.flaps ? .8 : 1);
  if (S.t > S.msgT) {
    const alt = S.p.y - Math.max(0, heightAt(S.p.x, S.p.z)), a = AIRPORTS[S.target]; let m = "";
    if (S.stall) m = "För långsamt! Sänk nosen och ge gas."; else if (S.fuel === 0 && !S.ground) m = "Bränslet är slut. Glid ner till en öppen plats.";
    else if (S.ground && !S.left) m = S.v > lift ? ({ tilt: "Luta telefonen mot dig!", stick: "Dra spaken mot dig!", keys: "Håll S eller nedåtpil!" })[S.set.ctrl] : S.thr < .5 ? "Dra upp gasen till max." : "Håll planet mitt på banan …";
    else if (S.ground) m = S.airport >= 0 ? "Bromsa till stopp." : "Du står i terrängen. Gasa och lyft igen, eller pausa.";
    else if (S.retract && S.gearUp && alt < 160 && a && Math.hypot(S.p.x - a.x, S.p.z - a.z) < 3000) m = "Fäll ut hjulen!"; else if (S.rings[0].visible && Math.hypot(S.p.x - a.x, S.p.z - a.z) < 3200) m = "Följ ringarna, dra ner gasen och landa mjukt.";
    else if (S.fuel < .2) m = "Lite bränsle kvar. Landa snart.";
    const e = $("pMsg"); if (m) e.textContent = m; e.classList.toggle("show", !!m);
  }
  const g = S.ui.map, n = 120, [mx, my] = land.toMap(S.p.x, S.p.z), z = 1.25; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#347a96"; g.fillRect(0, 0, n, n); g.setTransform(z, 0, 0, z, n / 2 - mx * z, n / 2 - my * z); g.drawImage(land.map, 0, 0);
  AIRPORTS.forEach((a, i) => { const [x, y] = land.toMap(a.x, a.z); g.fillStyle = i === S.target ? "#ffd21f" : "#fff"; g.beginPath(); g.arc(x, y, i === S.target ? 4.5 : 3, 0, 7); g.fill(); g.strokeStyle = "#17302f"; g.lineWidth = 1; g.stroke(); });
  g.setTransform(1, 0, 0, 1, n / 2, n / 2); g.rotate(deg * Math.PI / 180); g.fillStyle = "#e3211c"; g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -10); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.fill(); g.stroke();
}
function marker() {
  const a = AIRPORTS[S.target], e = $("pMark"); if (!a || (S.ground && S.left)) { e.hidden = true; return; } e.hidden = false;
  v4.set(a.x, a.y + 60, a.z).project(S.camera); const back = v4.z > 1; let x = v4.x, y = v4.y; if (back) { x = -x * 9 || 1; y = -.2; } const W = innerWidth, H = innerHeight;
  const px = clamp((x + 1) / 2 * W, 70, W - 70), py = clamp((1 - y) / 2 * H, 118, H * .56); e.style.transform = `translate(${px}px,${py}px) translate(-50%,-100%)`;
  const km = Math.round(Math.hypot(S.p.x - a.x, S.p.z - a.z) / KM), text = (px <= 70 ? "◀ " : "") + `${a.name} ${km} km` + (px >= W - 70 ? " ▶" : ""); if (e.textContent !== text) e.textContent = text;
}
export function drawMap(canvas) { // stora kartan
  const g = canvas.getContext("2d"), k = canvas.width / land.map.width; canvas.height = Math.round(land.map.height * k); g.imageSmoothingEnabled = true; g.drawImage(land.map, 0, 0, canvas.width, canvas.height);
  g.font = `700 ${Math.round(canvas.width * .045)}px system-ui, sans-serif`; g.lineJoin = "round";
  AIRPORTS.forEach((a, i) => { const [x, y] = land.toMap(a.x, a.z).map(v => v * k); g.fillStyle = i === S.target ? "#ffd21f" : "#fff"; g.strokeStyle = "#17302f"; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.stroke(); g.lineWidth = 6; const w = g.measureText(a.name).width, tx = x + 16 + w > canvas.width ? x - 16 - w : x + 16; g.strokeText(a.name, tx, y + 8); g.fillText(a.name, tx, y + 8); });
  const [x, y] = land.toMap(S.p.x, S.p.z).map(v => v * k); axes(); g.save(); g.translate(x, y); g.rotate(Math.atan2(f.x, -f.z)); g.fillStyle = "#e3211c"; g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -18); g.lineTo(12, 14); g.lineTo(0, 7); g.lineTo(-12, 14); g.closePath(); g.stroke(); g.fill(); g.restore();
}
export function resize() { if (!S) return; S.camera.aspect = innerWidth / innerHeight; S.camera.fov = innerHeight > innerWidth ? 66 : 52; S.camera.updateProjectionMatrix(); }
