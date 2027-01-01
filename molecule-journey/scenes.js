/* Scene models for "가스의 여정". Everything is generated in code.
   Each build*() returns { group, update(elapsed, dt), path } where path is the
   polyline the molecule follows through the scene (world units).
   Modelled after the real chain: Moss-type LNG carrier at a jetty → full-containment
   storage tank → open rack vaporizer (ORV) → buried transmission main → flat → burner. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const PI = Math.PI, TAU = PI * 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// Repeatable random numbers, so the scenes look the same on every visit.
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }

const std = (color, roughness = 0.5, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

/* Collects parts per material and merges them: many details, few draw calls. */
class Kit {
  constructor(group) { this.group = group; this.parts = new Map(); this.o = new THREE.Object3D(); }
  add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    this.o.position.set(x, y, z); this.o.rotation.set(rx, ry, rz); this.o.scale.set(sx, sy, sz);
    this.o.updateMatrix(); g.applyMatrix4(this.o.matrix);
    if (mat.userData.world) { // texture in world units, projected along the main axis of each face
      const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
      for (let i = 0; i < P.count; i++) { const a = Math.abs(N.getX(i)), b = Math.abs(N.getY(i)), c = Math.abs(N.getZ(i)); if (b > a && b > c) U.setXY(i, P.getX(i), P.getZ(i)); else if (a > c) U.setXY(i, P.getZ(i), P.getY(i)); else U.setXY(i, P.getX(i), P.getY(i)); }
    }
    if (!this.parts.has(mat)) this.parts.set(mat, []);
    this.parts.get(mat).push(g);
    return this;
  }
  box(mat, w, h, d, x, y, z, rx, ry, rz) { return this.add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz); }
  rbox(mat, w, h, d, r, x, y, z, rx, ry, rz) { return this.add(rboxGeo(w, h, d, r), mat, x, y, z, rx, ry, rz); }
  cyl(mat, r0, r1, h, x, y, z, rx = 0, rz = 0, seg = 32) { return this.add(new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z, rx, 0, rz); }
  /* straight bar between two points */
  bar(mat, a, b, r, seg = 10) {
    const d = b.clone().sub(a), len = d.length();
    const g = new THREE.CylinderGeometry(r, r, len, seg);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
    return this.add(g, mat, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  }
  pipe(mat, pts, r, bend = r * 3, seg = 20) { return this.add(pipeGeo(pts, r, bend, seg), mat); }
  flange(mat, x, y, z, r, axis = "x") {
    const rot = axis === "x" ? [0, 0, PI / 2] : axis === "z" ? [PI / 2, 0, 0] : [0, 0, 0];
    const u = axis === "x" ? V(1, 0, 0) : axis === "z" ? V(0, 0, 1) : V(0, 1, 0);
    for (const s of [-1, 1]) this.add(new THREE.CylinderGeometry(r * 1.65, r * 1.65, r * 0.35, 32), mat, x + u.x * s * r * 0.22, y + u.y * s * r * 0.22, z + u.z * s * r * 0.22, ...rot);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU, c = Math.cos(a) * r * 1.36, s = Math.sin(a) * r * 1.36;
      const p = axis === "x" ? [0, c, s] : axis === "z" ? [c, s, 0] : [c, 0, s];
      this.add(new THREE.CylinderGeometry(r * 0.11, r * 0.11, r * 1.15, 6), mat, x + p[0], y + p[1], z + p[2], ...rot);
    }
    return this;
  }
  done(shadow = true) {
    for (const [mat, list] of this.parts) {
      const m = new THREE.Mesh(mergeGeometries(list), mat);
      m.castShadow = m.receiveShadow = shadow;
      this.group.add(m);
      list.forEach(g => g.dispose());
    }
    this.parts.clear();
  }
}
function rrect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function rboxGeo(w, h, d, r) {
  const b = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
  const g = new THREE.ExtrudeGeometry(rrect(w - b * 2, h - b * 2, b * 0.6), { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 5 });
  g.translate(0, 0, -(d - b * 2) / 2);
  return g;
}
/* Pipe along a polyline with rounded elbows. */
function pipeGeo(pts, r, bend, seg = 20) {
  const path = new THREE.CurvePath();
  let prev = pts[0];
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], a = prev.clone().sub(p), b = pts[i + 1].clone().sub(p);
    const k = Math.min(bend, a.length() * 0.5, b.length() * 0.5);
    const s = p.clone().addScaledVector(a.normalize(), k), e = p.clone().addScaledVector(b.normalize(), k);
    path.add(new THREE.LineCurve3(prev, s)); path.add(new THREE.QuadraticBezierCurve3(s, p, e));
    prev = e;
  }
  path.add(new THREE.LineCurve3(prev, pts[pts.length - 1]));
  return new THREE.TubeGeometry(path, Math.max(8, pts.length * 22), r, seg, false);
}
/* Ring sector (or full ring) standing on y0, for cut-away walls. Angle 0 = +z. */
function ringGeo(r0, r1, y0, h, a0 = 0, a1 = TAU) {
  const s = new THREE.Shape(), full = a1 - a0 > TAU - 1e-4;
  if (full) { s.absarc(0, 0, r1, 0, TAU, false); const hole = new THREE.Path(); hole.absarc(0, 0, r0, 0, TAU, true); s.holes.push(hole); }
  else { s.absarc(0, 0, r1, a0 - PI / 2, a1 - PI / 2, false); s.absarc(0, 0, r0, a1 - PI / 2, a0 - PI / 2, true); s.closePath(); }
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 72 });
  g.rotateX(-PI / 2); g.translate(0, y0, 0);
  return g;
}

/* ── shared texture makers ── */
function makeTex(T) {
  const speck = (base, spots, n, size = 3, seed = 3) => (g, w, h) => {
    const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { g.fillStyle = spots[i % spots.length]; const s = 1 + r() * size; g.fillRect(r() * w, r() * h, s, s); }
  };
  const concrete = (rep, stains = 26) => T.canvasTexture(512, 512, (g, w, h) => {
    speck("#b9b5ac", ["rgba(255,255,255,.10)", "rgba(0,0,0,.08)", "rgba(90,80,66,.10)"], 5200, 5)(g, w, h);
    const r = rng(9);
    for (let i = 0; i < stains; i++) { const x = r() * w, grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, `rgba(60,54,46,${0.05 + r() * 0.12})`); grd.addColorStop(1, "rgba(60,54,46,0)"); g.fillStyle = grd; g.fillRect(x, 0, 3 + r() * 16, h); }
    g.strokeStyle = "rgba(40,36,30,.30)"; g.lineWidth = 2; for (let y = 0; y < 4; y++) { g.beginPath(); g.moveTo(0, y * h / 4 + 1); g.lineTo(w, y * h / 4 + 1); g.stroke(); }
  }, { repeat: rep });
  return { speck, concrete };
}

/* ════════════════════════════════════════════════════════════
   1 · LNG carrier alongside the jetty. 1 unit ≈ 20 m.
   ════════════════════════════════════════════════════════════ */
export function buildTanker(T, sky) {
  const group = new THREE.Group(), { concrete } = makeTex(T);
  group.add(sky.sky, sky.ocean);

  const ship = new THREE.Group(); ship.position.set(0.5, -1.55, -2); group.add(ship);
  const k = new Kit(ship);
  const paintTex = T.canvasTexture(1024, 256, (g, w, h) => {
    const r = rng(5); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) { g.fillStyle = "rgba(0,0,0,.05)"; g.fillRect(i * w / 24, 0, 1.5, h); }
    for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(120,70,40,${r() * 0.10})`; g.fillRect(r() * w, r() * h * 0.6, 1 + r() * 3, 20 + r() * 110); }
  }, { repeat: [0.12, 0.45] });
  const navy = std(0x1f4672, 0.42, 0.1, { map: paintTex }), red = std(0x8c2f26, 0.7, 0, { map: paintTex }),
    deckM = std(0x7a3f33, 0.85), white = std(0xc9c5bc, 0.42, 0.05), steel = std(0xaab2b8, 0.35, 0.75),
    dark = std(0x1d232b, 0.5, 0.3), orange = std(0xe2632a, 0.45), line = std(0xe9e5da, 0.5), yellow = std(0xd9a62e, 0.5);

  const halfBeam = (x, y) => {            // y: 0 deck … −2.2 keel
    const d = -y / 2.2, bowIn = Math.max(0, (x - 3.2 + d * 0.5) / 4.0), sternIn = Math.max(0, (-5.0 - x + d * 0.9) / 2.3);
    return 1.32 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(1, bowIn), 2.2))) * Math.sqrt(Math.max(0, 1 - 0.55 * Math.pow(Math.min(1, sternIn), 2))) * (1 - 0.06 * d);
  };
  // Hull skin from cross-sections: raked, flared bow and a tapered stern.
  function hull(y0, y1, mat) {
    const NX = 120, NY = 6, pos = [], uv = [], idx = [];
    for (const side of [1, -1]) {
      const base = pos.length / 3;
      for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
        const y = y0 + (y1 - y0) * j / NY, d = -y / 2.2;
        const xa = -7.0 + 0.5 * d, xb = 7.2 - 0.5 * d, x = xa + (xb - xa) * (1 - Math.cos(PI * i / NX)) / 2;
        pos.push(x, y, side * halfBeam(x, y)); uv.push(x, y);
      }
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const a = base + j * (NX + 1) + i, b = a + 1, c = a + NX + 1, e = c + 1;
        side > 0 ? idx.push(a, b, e, a, e, c) : idx.push(a, e, b, a, c, e);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals(); k.add(g, mat);
  }
  hull(-2.2, -1.36, red); hull(-1.36, -1.29, line); hull(-1.29, 0.1, navy);
  { // deck plate and transom
    const s = new THREE.Shape(); s.moveTo(-7.0, 0);
    for (let i = 0; i <= 80; i++) { const x = -7 + 14.2 * i / 80; s.lineTo(x, halfBeam(x, 0) - 0.01); }
    for (let i = 80; i >= 0; i--) { const x = -7 + 14.2 * i / 80; s.lineTo(x, -halfBeam(x, 0) + 0.01); }
    const g = new THREE.ShapeGeometry(s); g.rotateX(-PI / 2); k.add(g, deckM, 0, 0.0, 0);
    k.box(navy, 0.04, 1.42, halfBeam(-6.9, -0.6) * 1.97, -6.84, -0.6, 0, 0, 0, 0.222);
  }
  k.add(new THREE.SphereGeometry(0.34, 24, 16), red, 6.75, -1.95, 0, 0, 0, 0, 1.9, 0.9, 0.9); // bulbous bow
  // hull lettering, as real carriers wear it
  const letters = T.canvasTexture(1024, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#f4f1e8"; g.font = "700 220px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("L N G", w / 2, h / 2 + 8); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.85), std(0xffffff, 0.5, 0, { map: letters, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
  sign.position.set(0.6, -0.62, 1.318); ship.add(sign);

  // Railing around the deck
  const rail = []; for (let i = 0; i <= 56; i++) { const x = -6.9 + 13.7 * i / 56; rail.push(V(x, 0.1, halfBeam(x, 0) - 0.05)); }
  for (const s of [1, -1]) {
    const pts = rail.map(p => V(p.x, 0, p.z * s));
    for (const y of [0.16, 0.24]) k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(p.x, y, p.z))), 120, 0.008, 5), white);
    pts.forEach(p => k.box(white, 0.012, 0.26, 0.012, p.x, 0.12, p.z));
  }
  const tankX = [-2.75, -0.5, 1.75, 4.0].map(x => x - 0.25);
  for (const x of tankX) {
    k.cyl(white, 1.05, 1.12, 0.5, x, 0.25, 0, 0, 0, 72);
    k.add(new THREE.SphereGeometry(1.0, 72, 40, 0, TAU, 0, PI / 2), white, x, 0.5, 0);
    k.add(new THREE.TorusGeometry(1.03, 0.025, 8, 80), steel, x, 0.5, 0, PI / 2);
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; k.box(white, 0.03, 0.44, 0.07, x + Math.cos(a) * 1.1, 0.24, Math.sin(a) * 1.1, 0, -a + PI / 2); }
    for (const y of [0.35, 0.62]) { const r = Math.sqrt(1 - y * y); k.add(new THREE.TorusGeometry(r + 0.002, 0.005, 4, 72), steel, x, 0.5 + y, 0, PI / 2); }
    k.cyl(white, 0.2, 0.26, 0.22, x, 1.56, 0); k.cyl(steel, 0.07, 0.07, 0.3, x + 0.1, 1.72, 0.05); k.cyl(steel, 0.05, 0.05, 0.36, x - 0.1, 1.75, -0.04);
    // ladder up the sphere
    for (let i = 2; i < 13; i++) { const a = i / 13 * PI / 2; k.box(steel, 0.13, 0.012, 0.03, x + 0.3, 0.5 + Math.sin(a) * 0.975, Math.cos(a) * 0.975); }
  }
  // Catwalk and cargo / vapour headers across the tank tops
  k.box(steel, 7.5, 0.025, 0.34, 0.25, 1.68, 0.02);
  for (const [z, r] of [[-0.2, 0.045], [-0.1, 0.035], [0.24, 0.045]]) k.pipe(steel, [V(-3.9, 0.12, z), V(-3.9, 1.76, z), V(4.4, 1.76, z), V(4.4, 0.12, z)], r, 0.2, 12);
  for (let i = 0; i <= 30; i++) k.box(steel, 0.01, 0.17, 0.01, -3.5 + i * 0.25, 1.77, 0.19);
  k.box(steel, 7.5, 0.012, 0.012, 0.25, 1.86, 0.19);
  for (const x of [-1.87, 0.38, 2.63]) for (const s of [-1, 1]) { k.bar(steel, V(x, 0, 0.55 * s), V(x, 1.68, 0.14 * s), 0.025); }
  // Manifold amidships, both sides (same valves are used to load and discharge)
  const mx = 0.38;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = mx - 0.24 + i * 0.12;
      k.pipe(steel, [V(x, 1.7, 0), V(x, 0.36, 0), V(x, 0.36, s * 1.22)], 0.032, 0.12, 12);
      k.flange(steel, x, 0.36, s * 1.2, 0.03, "z"); k.cyl(dark, 0.05, 0.05, 0.1, x, 0.43, s * 0.95, 0, 0, 12);
    }
    k.box(steel, 0.8, 0.02, 0.5, mx, 0.2, s * 1.0);
  }
  // Accommodation, bridge wings, funnel, lifeboats
  const winTex = T.canvasTexture(512, 256, (g, w, h) => {
    const r = rng(21); g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 16; x++) { const on = r(); g.fillStyle = on > 0.35 ? (on > 0.7 ? "#ffd9a0" : "#f2b56b") : "#15181c"; g.fillRect(9 + x * 31.5, 14 + y * 49, 15, 20); }
  });
  const wallTex = T.canvasTexture(512, 256, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#1a1410"; for (let y = 0; y < 5; y++) for (let x = 0; x < 16; x++) g.fillRect(8 + x * 31.5, 13 + y * 49, 17, 22); });
  const block = std(0xc9c5bc, 0.45, 0, { map: wallTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.8 });
  k.box(block, 1.15, 1.75, 2.1, -5.0, 0.9, 0);
  for (let i = 0; i < 5; i++) k.box(white, 1.32, 0.025, 2.3, -5.0, 0.35 + i * 0.35, 0);
  k.rbox(white, 1.0, 0.4, 2.0, 0.05, -4.98, 2.0, 0); k.box(white, 0.34, 0.04, 2.9, -4.66, 1.84, 0);
  for (const s of [-1, 1]) k.box(white, 0.34, 0.2, 0.03, -4.66, 1.94, s * 1.44);
  k.box(std(0x0d1319, 0.1, 0.5, { emissive: 0xffb870, emissiveIntensity: 0.3 }), 1.02, 0.15, 1.9, -4.97, 2.05, 0);
  k.rbox(navy, 0.55, 1.3, 0.75, 0.08, -6.15, 1.0, 0); k.box(orange, 0.57, 0.2, 0.77, -6.15, 1.3, 0);
  for (let i = 0; i < 4; i++) k.cyl(dark, 0.05, 0.05, 0.25, -6.3 + (i % 2) * 0.25, 1.72, -0.12 + (i >> 1) * 0.24, 0, 0, 12);
  for (const s of [-1, 1]) { k.add(new THREE.CapsuleGeometry(0.11, 0.42, 6, 14), orange, -5.55, 0.78, s * 1.22, 0, 0, PI / 2); for (const x of [-5.75, -5.35]) k.bar(white, V(x, 0.5, s * 1.1), V(x, 1.05, s * 1.24), 0.015); }
  k.cyl(white, 0.02, 0.035, 0.9, -4.9, 2.6, 0, 0, 0, 10); for (const y of [2.5, 2.75]) k.box(white, 0.03, 0.03, 0.55, -4.9, y, 0); k.box(white, 0.04, 0.03, 0.4, -4.85, 2.95, 0, 0, 0.5);
  k.cyl(white, 0.02, 0.04, 1.0, 6.15, 0.5, 0, 0, 0, 10);
  for (const s of [-1, 1]) { k.cyl(dark, 0.1, 0.1, 0.22, 5.35, 0.14, s * 0.35, PI / 2); k.box(dark, 0.4, 0.1, 0.12, 5.35, 0.06, s * 0.35); k.box(dark, 0.12, 0.26, 0.04, 6.05, -0.45, s * halfBeam(6.05, -0.45)); }
  for (const x of [-6.6, -6.3, 4.9, 5.7]) for (const s of [-1, 1]) k.cyl(dark, 0.035, 0.035, 0.12, x, 0.06, s * (halfBeam(x, 0) - 0.16), 0, 0, 10);
  k.done();

  // ── Jetty on the far side: platform, unloading arms, dolphins, trestle to shore
  const jetty = new THREE.Group(); group.add(jetty); const j = new Kit(jetty);
  const conc = std(0xc9c3b8, 0.9, 0, { map: concrete([0.4, 0.4]), userData: { world: true } }), pile = std(0x5d625f, 0.8, 0.2), armM = std(0xe8e6df, 0.4, 0.25);
  const Z = -5.0, top = -1.5, X = 0.88;
  j.box(conc, 4.6, 0.3, 1.9, X, top - 0.15, Z);
  for (let x = -2; x <= 2; x += 1) for (const z of [-0.75, 0.75]) j.cyl(pile, 0.09, 0.09, 1.9, X + x, -2.5, Z + z, 0, 0, 14);
  for (let i = 0; i < 4; i++) {           // unloading arms: riser, inboard leg, outboard leg, counterweight
    const x = X - 0.66 + i * 0.44, vap = i === 3, base = V(x, top, Z + 0.45), el = V(x, top + 1.75, Z + 0.45),
      apex = V(x, top + 3.5, Z + 1.15), end = V(x, -1.19, -3.22);
    const m = vap ? yellow : armM;
    j.cyl(m, 0.085, 0.1, 1.75, base.x, base.y + 0.87, base.z); j.bar(m, el, apex, 0.06, 16); j.bar(m, apex, V(x, -0.7, -3.5), 0.05, 16); j.pipe(m, [V(x, -0.72, -3.49), V(x, -1.15, -3.42), end], 0.045, 0.12, 12);
    j.add(new THREE.SphereGeometry(0.12, 18, 14), steel, el.x, el.y, el.z); j.cyl(steel, 0.16, 0.16, 0.08, apex.x + 0.07, apex.y, apex.z, 0, PI / 2); j.cyl(steel, 0.2, 0.2, 0.06, el.x + 0.1, el.y, el.z, 0, PI / 2);
    const back = el.clone().add(el.clone().sub(apex).multiplyScalar(0.34)); j.bar(m, el, back, 0.05, 12); j.rbox(dark, 0.18, 0.34, 0.34, 0.04, back.x, back.y, back.z, 0.3);
    j.pipe(steel, [V(x, top + 0.25, Z + 0.45), V(x, top + 0.25, Z - 0.5), V(X + 2.2, top + 0.25, Z - 0.5 - i * 0.07)], 0.05, 0.15, 12);
  }
  j.rbox(white, 0.8, 0.5, 0.6, 0.04, X - 1.75, top + 0.25, Z - 0.3); j.box(block, 0.82, 0.2, 0.62, X - 1.75, top + 0.3, Z - 0.3);
  for (const s of [0, 1]) for (const c of [[-0.18, -0.18], [0.18, -0.18], [0.18, 0.18], [-0.18, 0.18]]) j.bar(steel, V(X + 1.7 + c[0], top, Z + 0.4 + c[1]), V(X + 1.7 + c[0], top + 2.4, Z + 0.4 + c[1]), 0.02);
  for (let i = 0; i < 6; i++) { const y = top + i * 0.4; j.box(steel, 0.38, 0.015, 0.38, X + 1.7, y + 0.4, Z + 0.4); j.bar(steel, V(X + 1.52, y, Z + 0.58), V(X + 1.88, y + 0.4, Z + 0.58), 0.012); }
  j.bar(steel, V(X + 1.7, top + 2.0, Z + 0.4), V(X + 1.5, -1.3, -3.2), 0.03);
  const dolphins = [-7.0, -3.6, 5.4, 8.6];
  for (const x of dolphins) {
    j.box(conc, 1.0, 0.3, 1.0, x, top - 0.15, Z); for (const c of [[-.3, -.3], [.3, -.3], [.3, .3], [-.3, .3]]) j.cyl(pile, 0.08, 0.08, 1.9, x + c[0], -2.5, Z + c[1], 0, 0, 12);
    j.cyl(dark, 0.08, 0.11, 0.22, x, top + 0.11, Z + 0.2); j.cyl(dark, 0.14, 0.1, 0.06, x, top + 0.24, Z + 0.2);
    if (x > -4 && x < 6) j.box(dark, 0.7, 0.9, 0.18, x, -2.05, Z + 0.62); // fenders
  }
  for (const [a, b] of [[-7, -3.6], [-3.6, X - 2.2], [X + 2.2, 5.4], [5.4, 8.6]]) { j.box(steel, b - a, 0.05, 0.22, (a + b) / 2, top - 0.02, Z - 0.2); for (const z of [-0.3, -0.1]) j.box(steel, b - a, 0.012, 0.012, (a + b) / 2, top + 0.18, Z + z); }
  for (const [a, b] of [[V(-6.1, -1.5, -2.9), -7], [V(-5.8, -1.5, -2.9), -3.6], [V(5.4, -1.5, -2.5), 5.4], [V(6.2, -1.5, -2.3), 8.6]]) {
    const e = V(b, top + 0.2, Z + 0.2), m = a.clone().lerp(e, 0.5); m.y -= 0.12;
    j.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, e), 20, 0.014, 5), line);
  }
  // Trestle with the LNG line, running back to the terminal
  const t0 = V(X + 2.1, top, Z - 0.4), t1 = V(20, top, -40);
  const dir = t1.clone().sub(t0), L = dir.length(), ang = Math.atan2(dir.x, dir.z); dir.normalize();
  const mid = t0.clone().lerp(t1, 0.5), side = V(Math.cos(ang), 0, -Math.sin(ang));
  j.box(conc, 1.0, 0.12, L, mid.x, top - 0.08, mid.z, 0, ang);
  for (let i = 0; i < 5; i++) j.bar(i ? steel : white, t0.clone().addScaledVector(side, -0.35 + i * 0.16).setY(top + 0.16), t1.clone().addScaledVector(side, -0.35 + i * 0.16).setY(top + 0.16), i ? 0.045 : 0.07, 10);
  for (let d = 1; d < L; d += 2.2) for (const s of [-0.4, 0.4]) { const p = t0.clone().addScaledVector(dir, d).addScaledVector(side, s); j.cyl(pile, 0.08, 0.08, 1.9, p.x, -2.5, p.z, 0, 0, 10); }
  // Terminal shore: full-containment storage tanks with domed roofs
  j.box(std(0x3c3a38, 1), 130, 0.7, 26, 10, -3.0, -56);
  for (const [x, z, s] of [[3, -50, 1], [9.4, -51, 1], [15.8, -52, 1], [26, -50, 1], [33, -51, 1], [-5, -56, 0.9]]) {
    j.cyl(conc, 2.3 * s, 2.3 * s, 2.2 * s, x, -2.65 + 1.1 * s, z, 0, 0, 64);
    j.add(new THREE.SphereGeometry(3.6 * s, 64, 12, 0, TAU, 0, 0.69), conc, x, -2.65 + 2.2 * s - 3.6 * s * Math.cos(0.69), z);
    j.cyl(conc, 2.38 * s, 2.38 * s, 0.16, x, -2.65 + 2.2 * s, z, 0, 0, 64);
    j.box(steel, 0.9, 0.35, 0.6, x + 0.4, -2.65 + 3.1 * s, z); j.bar(steel, V(x + 2.5 * s, -2.65, z + 0.6), V(x + 2.5 * s, 0.3 * s, z + 0.6), 0.1);
  }
  j.bar(steel, V(21.5, -2.7, -50), V(21.5, 3.6, -50), 0.07); // vent stack
  j.done();

  // City on the horizon, hazed by distance
  const cityM = new THREE.MeshBasicMaterial({ color: 0x9a6461, fog: false }), ck = new Kit(group), r = rng(77);
  for (let i = 0; i < 46; i++) { const h = 2 + r() * r() * 11; ck.box(cityM, 1.4 + r() * 2.2, h, 1, -78 + i * 1.9 + r(), -3 + h / 2, -120); }
  ck.done(false);

  // Two tugs holding her alongside
  const tugs = [];
  for (const [x, z, ry] of [[-4.6, 1.5, -1.35], [4.6, 1.7, -1.75]]) {
    const g = new THREE.Group(); g.position.set(x, -3.1, z); g.rotation.y = -ry; group.add(g); const q = new Kit(g);
    q.add(new THREE.CapsuleGeometry(0.26, 0.8, 6, 18), dark, 0, 0.1, 0, 0, 0, PI / 2, 1, 1, 0.9); q.box(deckM, 1.05, 0.02, 0.42, 0, 0.35, 0);
    q.rbox(white, 0.36, 0.3, 0.32, 0.03, 0.08, 0.5, 0); q.rbox(white, 0.26, 0.2, 0.28, 0.03, 0.1, 0.73, 0); q.box(block, 0.27, 0.09, 0.29, 0.1, 0.76, 0); q.cyl(orange, 0.05, 0.05, 0.3, -0.18, 0.62, 0.08); q.cyl(white, 0.012, 0.015, 0.4, 0.1, 1.0, 0);
    q.done(); tugs.push(g);
  }
  const lamps = [];
  const lamp = (c, s, o, x, y, z) => { const l = T.glowSprite(c, s, o); l.position.set(x, y, z); group.add(l); lamps.push(l); };
  lamp(0xffe2b0, 0.55, 0.9, -4.4, 1.5, -2); lamp(0xff5a3c, 0.35, 0.9, 6.65, -0.5, -2);
  for (const x of dolphins) lamp(0xffd08a, 0.5, 0.8, x, top + 0.5, Z);
  for (let i = 0; i < 4; i++) lamp(0xffd08a, 0.6, 0.8, X - 1.8 + i * 1.2, top + 0.9, Z - 0.6);
  for (let i = 1; i < 9; i++) { const p = t0.clone().lerp(t1, i / 9); lamp(0xffd08a, 0.5, 0.7, p.x, top + 0.6, p.z); }
  lamp(0xffb15c, 0.7, 0.9, -4.5, -2.0, 1.5); lamp(0xffb15c, 0.7, 0.9, 4.7, -2.0, 1.7);

  return {
    group,
    update(e) {
      sky.oceanMat.uniforms.time.value = e;
      ship.position.y = -1.55 + Math.sin(e * 0.5) * 0.012; ship.rotation.x = Math.sin(e * 0.37) * 0.003;
      tugs.forEach((t, i) => { t.position.y = -3.1 + Math.sin(e * 1.3 + i * 2) * 0.03; t.rotation.z = Math.sin(e * 1.1 + i) * 0.03; });
    },
    // tank → manifold → arm → jetty → trestle
    path: [V(-0.25, -0.9, -2), V(-0.25, 0.25, -2), V(0.88, 0.2, -2), V(0.88, -1.15, -2.3), V(0.88, -1.15, -3.3), V(0.66, 2.0, -3.85), V(0.66, 0.25, -4.55), V(0.66, -1.2, -4.6), V(3.0, -1.2, -5.6), V(5.4, -1.2, -10.5)]
  };
}

/* ════════════════════════════════════════════════════════════
   2 · Full-containment LNG tank, cut open. 1 unit ≈ 6 m.
   Inner 9 % nickel steel, perlite insulation, prestressed concrete.
   ════════════════════════════════════════════════════════════ */
export function buildCryo(T) {
  const group = new THREE.Group(), { concrete } = makeTex(T), k = new Kit(group);
  const R = 6.2, H = 6.2, y0 = -3.4, cut = 0.98, a0 = cut, a1 = TAU - cut, level = y0 + 4.2;
  const conc = std(0xaaa59b, 0.9, 0, { map: concrete([0.16, 0.16]) }), steelTex = T.canvasTexture(512, 512, (g, w, h) => {
    const r = rng(4); g.fillStyle = "#c3c9cf"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${i % 2 ? "255,255,255" : "40,50,60"},${0.02 + r() * 0.05})`; g.fillRect(r() * w, r() * h, 30 + r() * 180, 1); }
    g.strokeStyle = "rgba(60,72,84,.75)"; g.lineWidth = 2.5; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, h); g.stroke();
  }, { repeat: [0.5, 0.8] });
  const nickel = std(0xb9c6d2, 0.38, 0.7, { map: steelTex }), perlite = std(0xe9dfc6, 1, 0, { map: T.canvasTexture(256, 256, makeTex(T).speck("#efe6cf", ["rgba(255,255,255,.8)", "rgba(150,130,95,.35)", "rgba(205,190,155,.6)"], 5200, 4), { repeat: [0.9, 0.9] }) }),
    liner = std(0x56606a, 0.5, 0.6), steel = std(0xb4bcc4, 0.3, 0.8), foam = std(0x6f6a5c, 1), alu = std(0xd5dade, 0.35, 0.8, { side: THREE.DoubleSide }), pipeW = std(0xf0eee8, 0.5), yellow = std(0xd9a62e, 0.5);
  // walls, from inside out
  k.add(ringGeo(R, R + 0.07, y0, H, a0, a1), nickel); k.add(ringGeo(R + 0.07, R + 0.62, y0, H, a0, a1), perlite);
  k.add(ringGeo(R + 0.62, R + 0.67, y0, H + 0.5, a0, a1), liner); k.add(ringGeo(R + 0.67, R + 1.15, y0 - 0.7, H + 1.2, a0, a1), conc);
  k.add(ringGeo(R + 0.6, R + 1.32, y0 + H + 0.35, 0.32, a0, a1), conc);
  for (let i = 0; i < 4; i++) { const a = a0 + 0.12 + (a1 - a0 - 0.24) * i / 3; k.box(conc, 1.0, H + 1.2, 0.5, Math.sin(a) * (R + 1.2), y0 - 0.1 + H / 2, Math.cos(a) * (R + 1.2), 0, a); } // buttresses
  // floor layers
  k.add(ringGeo(0, R + 1.5, y0 - 1.15, 0.5), conc); k.add(ringGeo(0, R + 0.64, y0 - 0.65, 0.5), foam); k.add(ringGeo(0, R + 0.05, y0 - 0.14, 0.14), nickel);
  // domed roof with ribs
  const dr = 11.2, dphi = Math.asin((R + 1.0) / dr), dy = y0 + H + 0.6 - dr * Math.cos(dphi), ry = (r) => dy + Math.sqrt(dr * dr - r * r);
  const domeM = std(0xaaa59b, 0.9, 0, { map: conc.map, side: THREE.DoubleSide });
  // phi offset so the gap faces +z like the walls
  for (const [rad, m] of [[dr, domeM], [dr + 0.3, domeM]]) { const g = new THREE.SphereGeometry(rad, 96, 20, PI / 2 + a0, a1 - a0, 0, dphi); k.add(g, m, 0, dy, 0); }
  { // cut edge of the roof
    for (const a of [a0, a1]) { const s = new THREE.Shape(); for (let i = 0; i <= 24; i++) { const p = dphi * i / 24; i ? s.lineTo(Math.sin(p) * dr, Math.cos(p) * dr) : s.moveTo(0, dr); } for (let i = 24; i >= 0; i--) { const p = dphi * i / 24; s.lineTo(Math.sin(p) * (dr + 0.3), Math.cos(p) * (dr + 0.3)); } k.add(new THREE.ShapeGeometry(s), domeM, 0, dy, 0, 0, a - PI / 2); }
    for (let i = 0; i < 22; i++) { const a = a0 + (a1 - a0) * i / 21, pts = []; for (let n = 1; n <= 10; n++) { const r = (R + 0.5) * n / 10; pts.push(V(Math.sin(a) * r, ry(r) - 0.1, Math.cos(a) * r)); } k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.045, 5), liner); }
  }
  // Suspended aluminium deck: keeps the cold in the vapour space, hung from the roof
  const deckY = y0 + H - 0.55;
  k.add(ringGeo(0.01, R - 0.12, deckY, 0.05, a0, a1), alu); k.add(ringGeo(0.01, R - 0.2, deckY + 0.05, 0.22, a0, a1), perlite);
  for (const r of [1.6, 3.3, 5.0]) for (let i = 0, n = Math.round(r * 5); i < n; i++) { const a = a0 + 0.06 + (a1 - a0 - 0.12) * i / (n - 1), x = Math.sin(a) * r, z = Math.cos(a) * r; k.bar(steel, V(x, deckY, z), V(x, ry(r), z), 0.018, 6); }
  // Pump columns with the in-tank pumps at the foot, fill line, level gauge, ladder
  const roofTop = ry(0) + 0.3;
  const cols = [[-1.5, -1.9], [0, -2.3], [1.5, -1.9]];
  for (const [x, z] of cols) {
    k.cyl(steel, 0.17, 0.17, roofTop + 0.7 - y0 - 0.5, x, (roofTop + 0.7 + y0 + 0.5) / 2, z); for (let y = y0 + 1.2; y < deckY; y += 1.1) k.cyl(steel, 0.2, 0.2, 0.06, x, y, z);
    k.cyl(liner, 0.24, 0.24, 0.55, x, y0 + 0.42, z); k.cyl(steel, 0.28, 0.3, 0.1, x, y0 + 0.1, z);
    k.flange(steel, x, roofTop + 0.55, z, 0.17, "y"); k.pipe(pipeW, [V(x, roofTop + 0.6, z), V(x, roofTop + 1.0, z), V(x, roofTop + 1.0, -3.6), V(7.4, roofTop + 1.0, -3.6)], 0.1, 0.3, 14);
  }
  k.pipe(pipeW, [V(-9.2, y0 - 0.6, -3.6), V(-9.2, roofTop + 1.3, -3.6), V(-2.9, roofTop + 1.3, -3.0), V(-2.9, deckY - 0.4, -3.0)], 0.13, 0.5, 16);
  k.cyl(steel, 0.05, 0.05, roofTop - y0, 2.9, (roofTop + y0) / 2, -3.2); k.cyl(yellow, 0.1, 0.1, 0.3, 2.9, roofTop + 0.3, -3.2);
  for (const s of [-0.16, 0.16]) k.bar(steel, V(3.9 + s, y0, -4.2), V(3.9 + s, roofTop - 0.6, -4.2), 0.02, 6);
  for (let y = y0 + 0.2; y < roofTop - 0.6; y += 0.22) k.box(steel, 0.32, 0.02, 0.02, 3.9, y, -4.2);
  // Roof platform, railings, relief valves
  k.box(steel, 5.4, 0.06, 2.4, 0, roofTop + 0.3, -3.2); for (const z of [-2.0, -4.4]) { k.box(yellow, 5.4, 0.03, 0.03, 0, roofTop + 0.85, z); k.box(yellow, 5.4, 0.02, 0.02, 0, roofTop + 0.6, z); for (let x = -2.7; x <= 2.7; x += 0.54) k.box(yellow, 0.03, 0.55, 0.03, x, roofTop + 0.58, z); }
  for (let i = 0; i < 3; i++) { k.cyl(steel, 0.1, 0.1, 0.9, 4.0 + i * 0.5, ry(4.6) + 0.65, -3.4, 0, 0, 14); k.cyl(steel, 0.17, 0.12, 0.12, 4.0 + i * 0.5, ry(4.6) + 1.1, -3.4, 0, 0, 14); }
  // stair tower outside
  for (const c of [[0, 0], [0.9, 0], [0.9, 0.9], [0, 0.9]]) k.bar(steel, V(9.0 + c[0], y0 - 1.1, -2.4 + c[1]), V(9.0 + c[0], roofTop + 0.9, -2.4 + c[1]), 0.045, 6);
  for (let i = 0; i < 9; i++) { const y = y0 - 0.9 + i * 1.05; k.box(steel, 0.95, 0.03, 0.95, 9.45, y + 1, -1.95); k.bar(steel, V(9.0, y, -1.5), V(9.9, y + 1, -1.5), 0.03, 6); }
  // ground and neighbouring tanks
  const ground = std(0x2a2e33, 1, 0, { map: T.canvasTexture(256, 256, makeTex(T).speck("#8d8d8d", ["rgba(255,255,255,.16)", "rgba(0,0,0,.25)"], 4200, 3), { repeat: [40, 40] }) });
  const gp = new THREE.PlaneGeometry(160, 160); gp.rotateX(-PI / 2); k.add(gp, ground, 0, y0 - 1.15, 0);
  for (const [x, z] of [[-24, -26], [-4, -34], [18, -30], [40, -36]]) { k.cyl(conc, 7.3, 7.3, 7.6, x, y0 + 2.6, z, 0, 0, 64); k.add(new THREE.SphereGeometry(11.5, 64, 12, 0, TAU, 0, 0.69), conc, x, y0 + 6.4 - 11.5 * Math.cos(0.69), z); }
  k.done();

  // LNG: a clear, faintly blue liquid. Surface + the two cut faces.
  const liq = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { time: { value: 0 }, uOpacity: { value: 1 } },
    vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vE; void main(){ vP = position; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vE = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vP, vN, vE; uniform float time, uOpacity;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
      void main(){
        float top = step(0.5, abs(vN.y));
        vec2 q = vP.xz * 1.1; 
        float a = abs(noise(q + time * 0.14) - 0.5), b = abs(noise(q * 1.7 - time * 0.11 + 7.0) - 0.5);
        float web = pow(1.0 - min(1.0, (a + b) * 2.3), 6.0);
        float depth = clamp((${level.toFixed(2)} - vP.y) / 4.2, 0.0, 1.0);
        vec3 face = mix(vec3(0.26,0.58,0.80), vec3(0.05,0.18,0.34), depth);
        face += vec3(0.5,0.8,1.0) * smoothstep(0.05, 0.0, ${level.toFixed(2)} - vP.y) * 0.6;
        float F = pow(1.0 - abs(dot(normalize(vE), vN)), 3.0);
        vec3 surf = mix(vec3(0.14,0.36,0.54), vec3(0.66,0.84,0.95), F * 0.8) + vec3(0.5,0.75,0.9) * web * 0.35;
        gl_FragColor = vec4(mix(face, surf, top), mix(0.58, 0.72, top) * uOpacity);
      }`
  });
  const sector = new THREE.CircleGeometry(R - 0.01, 96, a0 - PI / 2, a1 - a0); sector.rotateX(-PI / 2); sector.translate(0, level, 0);
  const surface = new THREE.Mesh(sector, liq); surface.renderOrder = 2; group.add(surface);
  for (const a of [a0, a1]) { const g = new THREE.PlaneGeometry(R, level - y0); g.translate(R / 2, (level + y0) / 2, 0); g.rotateY(a - PI / 2); const m = new THREE.Mesh(g, liq); m.renderOrder = 3; group.add(m); }

  // Molecules: packed and jostling in the liquid, far apart and fast in the vapour.
  const N = 1500, NG = 90, r = rng(11), base = new Float32Array((N + NG) * 3), pos = new Float32Array((N + NG) * 3);
  for (let i = 0; i < N + NG; i++) {
    const a = a0 + 0.02 + r() * (a1 - a0 - 0.04), rad = (R - 0.2) * Math.sqrt(r()), face = i < N * 0.55;
    const aa = face ? (r() < 0.5 ? a0 + r() * 0.03 : a1 - r() * 0.03) : a, rr = face ? 0.1 + r() * (R - 0.3) : rad;
    base[i * 3] = Math.sin(aa) * rr; base[i * 3 + 2] = Math.cos(aa) * rr; base[i * 3 + 1] = i < N ? y0 + 0.08 + r() * (level - y0 - 0.12) : level + 0.1 + r() * (deckY - level - 0.2);
  }
  pos.set(base);
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mol = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xd8f0ff, size: 0.1, transparent: true, opacity: 0.75, depthWrite: false })); mol.renderOrder = 4; group.add(mol);
  for (const [x, z] of [[-2.6, -2.0], [2.6, -2.0], [0, -4.4]]) { const s = T.glowSprite(0xffd9a0, 1.1, 0.8); s.position.set(x, roofTop + 1.1, z); group.add(s); }

  return {
    group,
    update(e) {
      liq.uniforms.time.value = e;
      for (let i = 0; i < N + NG; i++) {
        const gas = i >= N, amp = gas ? 0.34 : 0.045, w = gas ? 2.2 : 7;
        pos[i * 3] = base[i * 3] + Math.sin(e * w + i * 1.7) * amp; pos[i * 3 + 1] = base[i * 3 + 1] + Math.sin(e * w * 1.13 + i * 2.9) * amp * 0.6; pos[i * 3 + 2] = base[i * 3 + 2] + Math.cos(e * w * 0.91 + i * 0.8) * amp;
      }
      pg.attributes.position.needsUpdate = true;
    },
    // in through the roof fill line, down to the pump, up the column and away
    path: [V(-9.2, 1, -3.4), V(-9.2, roofTop + 1.3, -3.4), V(-2.9, roofTop + 1.3, -2.8), V(-2.9, level + 0.4, -2.6), V(-1.6, y0 + 1.6, 0.4), V(0, y0 + 0.5, -2.0), V(0, roofTop + 1.0, -2.0), V(7.4, roofTop + 1.0, -3.4)]
  };
}

/* ════════════════════════════════════════════════════════════
   3 · Open rack vaporizer: seawater films down the outside of
   finned aluminium tubes while LNG rises inside and turns to gas.
   ════════════════════════════════════════════════════════════ */
export function buildRegas(T) {
  const group = new THREE.Group(), { concrete } = makeTex(T), k = new Kit(group);
  const conc = std(0xa39e95, 0.9, 0, { map: concrete([0.3, 0.3], 0), userData: { world: true } }), alu = std(0xc9d1d6, 0.34, 0.75), steel = std(0x5d6873, 0.45, 0.7), galv = std(0x9aa4ab, 0.45, 0.75),
    white = std(0xf1f0ea, 0.5), yellow = std(0xe0a82a, 0.45), green = std(0x2f6f5e, 0.5, 0.1), red = std(0xb23a2b, 0.45), dark = std(0x20262c, 0.5, 0.4);
  const W = 7.2, yB = -2.9, yT = 2.7, rows = [1.5, 0, -1.5], n = 36;
  // Star-finned tube cross-section
  const star = new THREE.Shape(); for (let i = 0; i <= 32; i++) { const a = i / 32 * TAU, r = 0.062 + 0.03 * Math.pow(Math.abs(Math.cos(a * 4)), 3), x = Math.cos(a) * r, y = Math.sin(a) * r; i ? star.lineTo(x, y) : star.moveTo(x, y); }
  const fin = new THREE.ExtrudeGeometry(star, { depth: yT - yB, steps: 14, bevelEnabled: false, curveSegments: 1 }); fin.rotateX(-PI / 2); fin.translate(0, yB, 0);
  { // ice on the lower part, bare wet metal above
    const p = fin.attributes.position, c = new Float32Array(p.count * 3), ice = new THREE.Color(0xffffff), met = new THREE.Color(0x9fb0ba), t = new THREE.Color(), r = rng(8);
    for (let i = 0; i < p.count; i++) { const h = (p.getY(i) - yB) / (yT - yB), q = THREE.MathUtils.smoothstep(h + Math.sin(p.getX(i) * 90) * 0.02, 0.12, 0.42); t.lerpColors(ice, met, q).toArray(c, i * 3); if (q < 0.9) { const s = 1 + (1 - q) * 0.28; p.setX(i, p.getX(i) * s); p.setZ(i, p.getZ(i) * s); } }
    fin.setAttribute("color", new THREE.BufferAttribute(c, 3)); fin.computeVertexNormals();
  }
  const tubes = new THREE.InstancedMesh(fin, std(0xffffff, 0.36, 0.45, { vertexColors: true }), n * rows.length), M = new THREE.Matrix4();
  rows.forEach((z, j) => { for (let i = 0; i < n; i++) tubes.setMatrixAt(j * n + i, M.makeTranslation(-W / 2 + W * (i + 0.5) / n, 0, z)); });
  tubes.castShadow = tubes.receiveShadow = true; group.add(tubes);
  const iceM = std(0xeaf6fc, 0.85);
  for (const z of rows) {
    k.cyl(iceM, 0.17, 0.17, W + 0.5, 0, yB - 0.05, z, 0, PI / 2); k.cyl(alu, 0.15, 0.15, W + 0.5, 0, yT + 0.06, z, 0, PI / 2); // headers
    for (const s of [-1, 1]) k.add(new THREE.SphereGeometry(s < 0 ? 0.17 : 0.17, 20, 14), s < 0 ? iceM : iceM, s * (W / 2 + 0.25), yB - 0.05, z), k.add(new THREE.SphereGeometry(0.15, 20, 14), alu, s * (W / 2 + 0.25), yT + 0.06, z);
    for (const s of [-1, 1]) { k.box(galv, W + 0.3, 0.3, 0.04, 0, yT + 0.52, z + s * 0.36); } k.box(galv, W + 0.3, 0.04, 0.72, 0, yT + 0.38, z); // water trough
    k.cyl(green, 0.11, 0.11, 0.5, -W / 2 - 0.1, yT + 0.85, z);
  }
  // Collecting pipes: LNG in low (insulated), gas out high (yellow), seawater feed (green)
  k.pipe(white, [V(-8.5, yB - 0.05, 2.9), V(-W / 2 - 0.75, yB - 0.05, 2.9), V(-W / 2 - 0.75, yB - 0.05, -1.7)], 0.24, 0.5, 24);
  k.pipe(yellow, [V(W / 2 + 0.75, yT + 0.06, -1.7), V(W / 2 + 0.75, yT + 0.06, 2.3), V(W / 2 + 0.75, -1.7, 2.3), V(9.5, -1.7, 2.3)], 0.2, 0.5, 24);
  for (const z of rows) { k.cyl(white, 0.16, 0.16, 0.6, -W / 2 - 0.5, yB - 0.05, z, 0, PI / 2); k.cyl(yellow, 0.13, 0.13, 0.6, W / 2 + 0.5, yT + 0.06, z, 0, PI / 2); k.flange(galv, W / 2 + 0.42, yT + 0.06, z, 0.13); k.flange(galv, -W / 2 - 0.42, yB - 0.05, z, 0.15); }
  k.pipe(green, [V(-W / 2 - 1.5, -4.2, -2.9), V(-W / 2 - 1.5, yT + 1.15, -2.9), V(-W / 2 - 0.1, yT + 1.15, -2.9), V(-W / 2 - 0.1, yT + 1.15, 1.6)], 0.2, 0.4, 20);
  // Control valve + gauge on the outlet
  const vx = 6.3, vy = -1.7, vz = 2.3;
  k.flange(galv, vx - 0.55, vy, vz, 0.2); k.flange(galv, vx + 0.55, vy, vz, 0.2); k.add(new THREE.SphereGeometry(0.36, 28, 20), red, vx, vy, vz, 0, 0, 0, 1.15, 1, 1); k.cyl(steel, 0.08, 0.1, 0.6, vx, vy + 0.55, vz); k.cyl(red, 0.34, 0.34, 0.12, vx, vy + 0.95, vz); k.add(new THREE.SphereGeometry(0.34, 24, 10, 0, TAU, 0, PI / 2), red, vx, vy + 1.0, vz, 0, 0, 0, 1, 0.5, 1);
  k.cyl(galv, 0.03, 0.03, 0.5, vx - 1.1, vy + 0.4, vz); k.cyl(dark, 0.17, 0.17, 0.08, vx - 1.1, vy + 0.72, vz, PI / 2); k.cyl(white, 0.145, 0.145, 0.09, vx - 1.1, vy + 0.72, vz + 0.002, PI / 2); k.box(red, 0.015, 0.12, 0.01, vx - 1.08, vy + 0.76, vz + 0.055, 0, 0, -0.6);
  // Steel frame, walkway, stairs
  for (const x of [-W / 2 - 0.35, W / 2 + 0.35]) for (const z of [-2.3, 2.3]) { k.box(steel, 0.16, 8.2, 0.05, x, 0.05, z + 0.07); k.box(steel, 0.16, 8.2, 0.05, x, 0.05, z - 0.07); k.box(steel, 0.04, 8.2, 0.14, x, 0.05, z); }
  for (const y of [yT + 1.4, yB - 0.55]) { for (const z of [-2.3, 2.3]) k.box(steel, W + 0.9, 0.18, 0.12, 0, y, z); for (const x of [-W / 2 - 0.35, W / 2 + 0.35]) k.box(steel, 0.12, 0.18, 4.6, x, y, 0); }
  k.bar(steel, V(-W / 2 - 0.35, yB, -2.3), V(-W / 2 - 0.35, yT, 2.3), 0.035); k.bar(steel, V(W / 2 + 0.35, yB, 2.3), V(W / 2 + 0.35, yT, -2.3), 0.035);
  const wy = yT + 0.25; for (let i = 0; i < 64; i++) k.box(galv, 0.02, 0.05, 0.85, -W / 2 - 0.3 + i * (W + 0.6) / 63, wy, -2.9); for (const z of [-2.48, -3.32]) k.box(galv, W + 0.7, 0.07, 0.03, 0, wy, z);
  for (const y of [0.55, 1.0]) k.box(yellow, W + 0.7, 0.035, 0.035, 0, wy + y, -3.32); for (let i = 0; i <= 9; i++) k.box(yellow, 0.035, 1.0, 0.035, -W / 2 - 0.35 + i * (W + 0.7) / 9, wy + 0.5, -3.32);
  // Concrete basin collecting the seawater, and the slab
  k.box(conc, W + 2.2, 0.9, 0.25, 0, -3.95, 2.75); k.box(conc, W + 2.2, 0.9, 0.25, 0, -3.95, -2.75); for (const s of [-1, 1]) k.box(conc, 0.25, 0.9, 5.7, s * (W / 2 + 1.0), -3.95, 0);
  const gp = new THREE.PlaneGeometry(90, 90); gp.rotateX(-PI / 2); k.add(gp, std(0x5b5f62, 0.95, 0, { map: concrete([0.16, 0.16], 0), userData: { world: true } }), 0, -4.4, 0);
  // A second unit and pipe rack behind
  for (const x of [-13, 0, 13]) { k.box(steel, 8.2, 0.2, 0.2, x, 4.1, -13); k.box(conc, 9, 0.9, 5, x, -3.95, -15); for (const dx of [-4, 4]) k.box(steel, 0.2, 8.4, 0.2, x + dx, 0, -13); k.box(alu, 7.2, 5.8, 0.15, x, 0, -14); for (let i = 0; i < 24; i++) k.cyl(alu, 0.09, 0.09, 5.8, x - 3.5 + i * 0.3, 0, -13.85, 0, 0, 6); }
  for (let i = 0; i < 4; i++) k.cyl([yellow, white, green, galv][i], 0.26, 0.26, 70, 0, 4.9, -12.4 - i * 0.7, 0, PI / 2, 18);
  k.done();

  // Falling seawater: thin sheets hugging both faces of every panel
  const water = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { time: { value: 0 }, uOpacity: { value: 1 } },
    vertexShader: `varying vec2 vUv; varying float vS; void main(){ vUv = uv; vS = position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 vUv; varying float vS; uniform float time, uOpacity;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
      void main(){
        float y = vUv.y, x = vUv.x * 7.2;
        float s = noise(vec2(x * 9.0 + vS * 5.0, y * 3.0 + time * 1.9)) * 0.55 + noise(vec2(x * 26.0, y * 7.0 + time * 3.1)) * 0.45;
        float rib = 0.5 + 0.5 * cos(x / 7.2 * 36.0 * 6.2832);
        float foam = smoothstep(0.60, 0.86, s) + smoothstep(0.965, 1.0, y) * 0.8 + smoothstep(0.05, 0.0, y) * 0.9;
        vec3 c = mix(vec3(0.28,0.55,0.62), vec3(0.93,0.98,1.0), clamp(foam, 0.0, 1.0));
        gl_FragColor = vec4(c, (0.07 + 0.13 * rib + 0.55 * clamp(foam, 0.0, 1.0)) * uOpacity);
      }`
  });
  for (const z of rows) for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(W, yT - yB + 1.3, 1, 1); g.translate(0, (yT + yB) / 2 - 0.35, z + s * 0.17); const m = new THREE.Mesh(g, water); m.renderOrder = 2; group.add(m); }
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.9, 5.4).rotateX(-PI / 2), new THREE.ShaderMaterial({
    transparent: true, uniforms: { time: water.uniforms.time, uOpacity: water.uniforms.uOpacity },
    vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vP; uniform float time, uOpacity;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
      void main(){ float d = min(abs(vP.z), min(abs(vP.z - 1.5), abs(vP.z + 1.5))); float f = noise(vP.xz * 4.0 + vec2(time * 0.6, -time)) * 0.45 + noise(vP.xz * 11.0 - time) * 0.33 + noise(vP.xz * 29.0 + time * 1.7) * 0.22; f = smoothstep(0.38, 1.05, f + smoothstep(0.7, 0.1, d) * 0.45);
        gl_FragColor = vec4(mix(vec3(0.12,0.30,0.35), vec3(0.85,0.94,0.96), f), uOpacity); }`
  })); pool.position.y = -3.72; group.add(pool);

  // The gas inside: tight and slow at the bottom, spreading and quick at the top.
  const N = 900, r = rng(31), pos = new Float32Array(N * 3), seed = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { seed[i * 2] = Math.floor(r() * n); seed[i * 2 + 1] = r(); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mol = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x9fe0ff, size: 0.12, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending })); mol.renderOrder = 4; mol.frustumCulled = false; group.add(mol);
  // cold mist rolling off the icy headers (moisture in the air, not the gas)
  const mist = []; for (let i = 0; i < 16; i++) { const s = T.glowSprite(0xd5e8f2, 2.0 + r() * 1.6, 0.07); s.material.blending = THREE.NormalBlending; s.userData = { x: -4.5 + r() * 9, p: r() }; group.add(s); mist.push(s); }

  return {
    group,
    update(e) {
      water.uniforms.time.value = e;
      for (let i = 0; i < N; i++) {
        const t = (seed[i * 2 + 1] + e * 0.11) % 1, h = t < 0.6 ? t / 0.6 * 0.33 : 0.33 + Math.pow((t - 0.6) / 0.4, 1.15) * 0.67, sp = 0.02 + h * 0.06;
        pos[i * 3] = -W / 2 + W * (seed[i * 2] + 0.5) / n + Math.sin(e * 5 + i) * sp; pos[i * 3 + 1] = yB + h * (yT - yB); pos[i * 3 + 2] = 1.5 + 0.13;
      }
      pg.attributes.position.needsUpdate = true;
      for (const s of mist) { const p = (s.userData.p + e * 0.05) % 1; s.position.set(s.userData.x + p * 0.8, -3.2 - p * 0.5, 2.4 + p * 1.3); }
    },
    path: [V(-8.5, yB - 0.05, 3.2), V(-W / 2 - 0.75, yB - 0.05, 3.2), V(-1.6, yB - 0.05, 1.95), V(-1.6, yT, 1.95), V(W / 2 + 0.75, yT + 0.06, 2.0), V(W / 2 + 0.75, -1.7, 2.7), V(9.5, -1.7, 2.7)]
  };
}

/* ════════════════════════════════════════════════════════════
   4 · Transmission main under a Seoul street, in section.
   1 unit ≈ 0.6 m: 30-inch pipe, about 1.5 m of cover.
   ════════════════════════════════════════════════════════════ */
export function buildPipeline(T) {
  const group = new THREE.Group(), k = new Kit(group), { concrete } = makeTex(T), r = rng(51);
  const top = 2.5, PY = -0.65, PR = 0.63, LEN = 64, open = 5.2;
  // Soil face: asphalt, base course, compacted fill, sand bed around the pipe, natural ground
  const soil = T.canvasTexture(2048, 1024, (g, w, h) => {
    const rr = rng(6), y = (u) => (top - u) / 9 * h; // world y → canvas
    const band = (a, b, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, y(a)); for (let x = 0; x <= w; x += 16) g.lineTo(x, y(a) + Math.sin(x * 0.0123) * 3 + Math.sin(x * 0.0307) * 2 * (a < 1.5 ? 2 : 0.3)); g.lineTo(w, y(b) + 14); g.lineTo(0, y(b) + 14); g.fill(); };
    band(top, 2.2, "#2b2b2d"); band(2.2, 1.6, "#77716a"); band(1.6, 0.35, "#7a5b3f"); band(0.35, -1.7, "#b89a68"); band(-1.7, -3.4, "#64462f"); band(-3.4, -7, "#4a382b");
    const dots = (n, y0, y1, cols, s) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const q = 1 + rr() * s; g.beginPath(); g.ellipse(rr() * w, y(y0 + (y1 - y0) * rr()), q, q * (0.6 + rr() * 0.4), rr() * 3, 0, TAU); g.fill(); } };
    dots(2600, 2.2, top, ["rgba(120,120,122,.5)", "rgba(10,10,12,.6)"], 2); dots(2600, 1.62, 2.18, ["#9c968d", "#5e5953", "#b5aea3", "#6f6860"], 7);
    dots(5200, 0.4, 1.58, ["rgba(50,32,18,.5)", "rgba(160,124,86,.45)", "rgba(100,74,50,.6)"], 4); dots(7000, -1.7, 0.3, ["rgba(232,208,160,.5)", "rgba(120,94,58,.35)"], 1.6);
    dots(5200, -3.4, -1.75, ["rgba(40,26,16,.5)", "rgba(140,104,72,.4)"], 5); dots(4200, -6.5, -3.4, ["rgba(20,14,10,.5)", "rgba(120,98,80,.4)", "rgba(92,74,60,.7)"], 9);
  }, { repeat: [1 / 18, 1] });
  soil.wrapS = THREE.MirroredRepeatWrapping;
  const soilM = std(0xffffff, 1, 0, { map: soil });
  { // open slot where the pipe is cut away, so we look into its far wall
    const f = new THREE.Shape([[-LEN / 2, top - 9], [LEN / 2, top - 9], [LEN / 2, top], [-LEN / 2, top]].map(q => new THREE.Vector2(...q)));
    f.holes.push(new THREE.Path([[-open, PY - PR], [-open, PY + PR], [open, PY + PR], [open, PY - PR]].map(q => new THREE.Vector2(...q))));
    const g = new THREE.ShapeGeometry(f), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, P.getX(i), (P.getY(i) - top + 9) / 9); k.add(g, soilM);
  }
  // half-buried stones catch the light on the face
  const stone = [std(0x8b8378, 0.95), std(0x6a5c4e, 0.95), std(0xa3937c, 0.95)];
  for (let i = 0; i < 150; i++) { const y = -1.9 - r() * 4.2, s = 0.05 + r() * r() * 0.28; k.add(new THREE.IcosahedronGeometry(1, 1), stone[i % 3], -20 + r() * 40, y, -s * 0.3, r() * 3, r() * 3, r() * 3, s, s * 0.7, s * 0.6); }
  for (let i = 0; i < 120; i++) { const s = 0.04 + r() * 0.06; k.add(new THREE.IcosahedronGeometry(1, 0), stone[i % 3], -20 + r() * 40, 1.7 + r() * 0.42, 0, r() * 3, r() * 3, 0, s); }
  // Street surface
  const asphalt = std(0x3b3c40, 0.82, 0, { map: T.canvasTexture(512, 512, makeTex(T).speck("#a8a8aa", ["rgba(255,255,255,.18)", "rgba(0,0,0,.35)"], 9000, 2), { repeat: [16, 3] }) }), paint = std(0xe9e6dc, 0.7), yel = std(0xe0a92e, 0.7), curb = std(0xa9a69e, 0.85), walk = std(0x8a7f78, 0.85, 0, { map: T.canvasTexture(256, 256, (g, w, h) => { const q = rng(2); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(18,10%,${52 + q() * 14}%)`; g.fillRect(x * 64 + (y % 2) * 32 - 32, y * 32, 62, 30); g.fillRect(x * 64 + (y % 2) * 32 + 224 - (y % 2) * 32, y * 32, 62, 30); } }, { repeat: [30, 3] }) });
  { const g = new THREE.PlaneGeometry(LEN, 11.5); g.rotateX(-PI / 2); k.add(g, asphalt, 0, top, -5.75); const s = new THREE.PlaneGeometry(LEN, 6); s.rotateX(-PI / 2); k.add(s, walk, 0, top + 0.25, -14.8); }
  k.box(curb, LEN, 0.28, 0.3, 0, top + 0.13, -11.65);
  for (let x = -28; x < 30; x += 7) k.box(paint, 3.4, 0.012, 0.18, x, top + 0.008, -5.9); k.box(yel, LEN, 0.012, 0.14, 0, top + 0.008, -0.55); k.box(yel, LEN, 0.012, 0.14, 0, top + 0.008, -0.85); k.box(paint, LEN, 0.012, 0.14, 0, top + 0.008, -11.1);
  k.add(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 40), stone[1], -3.4, top + 0.012, -3.2);
  // Warning tape above the pipe, laid so the next digger hits it first
  const tape = new THREE.Mesh(new THREE.PlaneGeometry(LEN, 0.2), std(0xffffff, 0.6, 0, { map: T.canvasTexture(1024, 64, (g, w, h) => { g.fillStyle = "#c8321f"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff4e2"; g.font = "700 42px 'Noto Serif KR', sans-serif"; g.textBaseline = "middle"; g.fillText("위험 · 고압가스 배관", 40, 34); g.fillText("DANGER · GAS", 590, 34); }, { repeat: [LEN / 4.6, 1] }) }));
  tape.position.set(0, 0.62, 0.02); group.add(tape);
  // Neighbours in the trench: a water main and telecom ducts, running away from us
  k.cyl(std(0x2d6fa8, 0.5), 0.3, 0.3, 0.5, -8.6, 1.05, 0.05, PI / 2); k.cyl(std(0x10151a, 0.9), 0.22, 0.22, 0.02, -8.6, 1.05, 0.31, PI / 2);
  for (let i = 0; i < 4; i++) { const x = 8.4 + (i % 2) * 0.36, y = 1.0 + (i >> 1) * 0.34; k.cyl(std(0xc2703a, 0.6), 0.15, 0.15, 0.4, x, y, 0.05, PI / 2); k.cyl(std(0x10151a, 0.9), 0.11, 0.11, 0.02, x, y, 0.26, PI / 2); }
  // The main: PE-coated steel. Front half cut away over the middle, so the flow shows.
  const coat = std(0xe3b02c, 0.42, 0, { envMapIntensity: 0.9 }), steelC = std(0xb9c2ca, 0.28, 0.85), sleeve = std(0x1c1f22, 0.6), prime = std(0x2f7d4f, 0.5);
  for (const s of [-1, 1]) { const L = LEN / 2 - open; k.add(new THREE.CylinderGeometry(PR, PR, L, 64, 1, true).rotateZ(PI / 2), coat, s * (open + L / 2), PY, 0); }
  { // rear half-shell (z < 0): the epoxy-lined inner wall
    const mk = (rad, mat) => { const P = [], N = [], U = [], I = [], m = 48; for (let i = 0; i <= m; i++) { const a = PI / 2 + PI * i / m, y = Math.sin(a) * rad, z = Math.cos(a) * rad; for (const s of [-1, 1]) { P.push(s * open, y, z); N.push(0, -Math.sin(a), -Math.cos(a)); U.push(s * open, i / m); } } for (let i = 0; i < m; i++) { const q = i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); k.add(g, mat, 0, PY, 0); };
    const lining = std(0x46525c, 0.45, 0.4, { side: THREE.DoubleSide }); mk(PR - 0.06, lining);
  }
  for (const s of [-1, 1]) { // cut edges: coating, steel wall
    k.box(steelC, open * 2, 0.045, 0.05, 0, PY + s * (PR - 0.035), 0.01); k.box(coat, open * 2, 0.018, 0.05, 0, PY + s * (PR - 0.005), 0.012);
    k.add(new THREE.TorusGeometry(PR - 0.03, 0.033, 10, 64), steelC, s * open, PY, 0, 0, PI / 2); 
    k.add(new THREE.CylinderGeometry(PR + 0.012, PR + 0.012, 0.9, 64, 1, true).rotateZ(PI / 2), sleeve, s * 9.5, PY, 0); k.add(new THREE.CylinderGeometry(PR + 0.006, PR + 0.006, 0.22, 64, 1, true).rotateZ(PI / 2), prime, s * (open + 0.13), PY, 0);
  }
  { const g = new THREE.TorusGeometry(PR - 0.065, 0.014, 8, 48, PI); k.add(g, steelC, -1.6, PY, 0, 0, PI / 2, PI / 2); } // girth weld, flush inside: no flanges in a welded main
  // Buildings, lit windows, trees, street lamps
  const facade = (seed, cols, rows, base) => T.canvasTexture(512, 512, (g, w, h) => { const q = rng(seed); g.fillStyle = "#000"; g.fillRect(0, 0, w, h); for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const o = q(); g.fillStyle = o > 0.5 ? (o > 0.82 ? "#cfe3ff" : "#ffcf8f") : "#0c1016"; g.globalAlpha = o > 0.5 ? 0.5 + q() * 0.5 : 1; g.fillRect((x + 0.18) * w / cols, (y + 0.2) * h / rows, w / cols * 0.64, h / rows * 0.52); } g.globalAlpha = 1; });
  const bM = [0x55606c, 0x6b6258, 0x4b5160].map((c, i) => std(c, 0.85, 0, { emissive: 0xffffff, emissiveMap: facade(40 + i, 8, 9), emissiveIntensity: 0.9 }));
  const shop = [0, 1, 2].map(n => std(0x2a2622, 0.5, 0, { emissive: 0xffffff, emissiveIntensity: 0.9, emissiveMap: T.canvasTexture(512, 160, (g, w, h) => {
    const q = rng(90 + n); g.fillStyle = "#0b0c0e"; g.fillRect(0, 0, w, h); g.fillStyle = ["#a2402c", "#2d6a8a", "#3f7a52"][n]; g.fillRect(0, 0, w, 34);
    for (let i = 0; i < 5; i++) { const gr = g.createLinearGradient(0, 40, 0, h); gr.addColorStop(0, "#ffd59a"); gr.addColorStop(1, "#8a5a30"); g.fillStyle = gr; g.fillRect(8 + i * 101, 42, 92, h - 48); for (let m = 0; m < 7; m++) { g.fillStyle = `rgba(40,22,14,${0.3 + q() * 0.5})`; const a = 10 + q() * 26; g.fillRect(12 + i * 101 + q() * 62, h - 8 - a, 8 + q() * 18, a); } }
  }) }));
  let bx = -34; for (let i = 0; i < 9; i++) { const w = 6 + r() * 3.5, h = 9 + r() * 12; k.box(bM[i % 3], w, h, 6, bx + w / 2, top + h / 2, -21 - r() * 2); k.box(stone[1], w + 0.2, 0.3, 6.2, bx + w / 2, top + h, -21.5); k.box(shop[i % 3], w * 0.86, 2.0, 0.1, bx + w / 2, top + 1.3, -17.9); bx += w + 0.9; }
  const clump = new THREE.IcosahedronGeometry(1, 3); // leafy clump: ruffled sphere
  { const P = clump.attributes.position, q = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { q.fromBufferAttribute(P, i); q.multiplyScalar(1 + 0.16 * Math.sin(q.x * 9 + q.y * 5) * Math.sin(q.y * 11 + q.z * 4) + 0.10 * Math.sin(q.z * 17 + q.x * 13)); P.setXYZ(i, q.x, q.y, q.z); } clump.computeVertexNormals(); }
  const trunk = std(0x4a3829, 0.9), leaf = [std(0x5c6b2e, 0.9), std(0xa8832c, 0.9), std(0x7c7a2e, 0.9)], pole = std(0x30363d, 0.5, 0.6);
  for (let i = 0; i < 6; i++) { const x = -19 + i * 7.6; k.cyl(trunk, 0.1, 0.17, 2.4, x, top + 1.4, -13, 0, 0, 10); for (let n = 0; n < 34; n++) { const a = r() * TAU, u = r() * 2 - 1, q = Math.cbrt(r()), c = Math.sqrt(1 - u * u); k.add(clump, leaf[(i + n) % 3], x + Math.cos(a) * c * q * 1.35, top + 3.9 + u * q * 1.25, -13 + Math.sin(a) * c * q * 1.2, r() * 3, r() * 3, r() * 3, 0.34 + r() * 0.26); } }
  for (let i = 0; i < 4; i++) { const x = -15 + i * 10.5; k.cyl(pole, 0.06, 0.1, 6.4, x, top + 3.2, -12.1, 0, 0, 10); k.pipe(pole, [V(x, top + 6.2, -12.1), V(x, top + 6.5, -12.1), V(x, top + 6.5, -10.2)], 0.05, 0.3, 8); k.box(std(0xffe3b8, 0.4, 0, { emissive: 0xffdca6, emissiveIntensity: 2 }), 0.22, 0.05, 0.6, x, top + 6.44, -10.1); const l = T.glowSprite(0xffd08a, 2.8, 0.55); l.position.set(x, top + 6.3, -10.0); group.add(l); }
  k.done();

  // Cars. Built around a side profile, ~4.5 m long.
  const cars = []; const glass = std(0x0d1218, 0.08, 0.6), tyre = std(0x141517, 0.9), rim = std(0xb5bcc2, 0.3, 0.9), head = std(0xfff4dc, 0.3, 0, { emissive: 0xfff0d0, emissiveIntensity: 2.4 }), tail = std(0xff3a22, 0.4, 0, { emissive: 0xff2a14, emissiveIntensity: 1.8 });
  const car = (color, x, z, dirn, v) => {
    const g = new THREE.Group(), q = new Kit(g), body = std(color, 0.22, 0.45);
    const s = new THREE.Shape(); s.moveTo(-3.7, 0.42); s.lineTo(-3.75, 1.05); s.quadraticCurveTo(-3.7, 1.38, -3.2, 1.45); s.lineTo(-2.5, 1.5); s.quadraticCurveTo(-1.6, 2.3, -0.9, 2.34); s.lineTo(0.5, 2.3); s.quadraticCurveTo(1.2, 2.2, 1.9, 1.5); s.quadraticCurveTo(3.2, 1.38, 3.6, 1.1); s.quadraticCurveTo(3.8, 0.9, 3.72, 0.42); s.closePath();
    const bg = new THREE.ExtrudeGeometry(s, { depth: 2.5, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.2, bevelSegments: 4, curveSegments: 12 }); bg.translate(0, 0, -1.25); q.add(bg, body);
    const wsh = new THREE.Shape(); wsh.moveTo(-2.1, 1.55); wsh.quadraticCurveTo(-1.5, 2.18, -0.85, 2.2); wsh.lineTo(0.45, 2.17); wsh.quadraticCurveTo(1.0, 2.1, 1.55, 1.55); wsh.closePath();
    const wg = new THREE.ExtrudeGeometry(wsh, { depth: 2.94, bevelEnabled: false, curveSegments: 10 }); wg.translate(0, 0, -1.47); q.add(wg, glass); for (const px of [-0.35]) q.box(body, 0.12, 0.72, 2.97, px, 1.85, 0);
    for (const wx of [-2.35, 2.3]) for (const wz of [-1.25, 1.25]) { q.cyl(tyre, 0.56, 0.56, 0.42, wx, 0.56, wz, PI / 2); q.cyl(rim, 0.36, 0.36, 0.44, wx, 0.56, wz, PI / 2, 0, 20); }
    for (const wz of [-1.0, 1.0]) { q.rbox(head, 0.14, 0.2, 0.5, 0.05, 3.74, 1.0, wz); q.rbox(tail, 0.12, 0.2, 0.55, 0.05, -3.84, 1.15, wz); }
    q.done(); const beam = T.glowSprite(0xffeccc, 1.8, 0.6); beam.position.set(4.0, 1.0, 1.1); g.add(beam);
    g.position.set(x, top, z); g.rotation.y = dirn > 0 ? 0 : PI; group.add(g); cars.push({ g, v: v * dirn });
  };
  car(0xe8e6e0, 4, -3.3, 1, 2.6); car(0xb23a2b, -17, -3.3, 1, 2.6); car(0x2c4a66, 9, -8.6, -1, 3.2); car(0xe0812c, -13, -8.6, -1, 3.2);

  // Gas: individual molecules carried along, all the same way
  const N = 700, seed = new Float32Array(N * 4), pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = r() * TAU, rad = (PR - 0.13) * Math.sqrt(r()); seed.set([r() * open * 2, PY + Math.sin(a) * rad, Math.cos(a) * rad * 0.9, 1 - (rad / PR) * (rad / PR) * 0.35], i * 4); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const gas = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xa8e2ff, size: 0.085, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending })); gas.frustumCulled = false; group.add(gas);
  const inGlow = new THREE.Mesh(new THREE.PlaneGeometry(open * 2, PR * 1.8), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time: { value: 0 }, uOpacity: { value: 1 } }, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `varying vec2 vUv; uniform float time, uOpacity; void main(){ float y = abs(vUv.y - 0.5) * 2.0; float s = 0.75 + 0.25 * sin(vUv.x * 30.0 - time * 5.0 + sin(vUv.y * 9.0) * 1.5); gl_FragColor = vec4(vec3(0.10,0.34,0.60) * (1.0 - y * y) * s * 0.35 * uOpacity, 1.0); }` })); inGlow.position.set(0, PY, 0.02); group.add(inGlow);

  return {
    group,
    update(e, dt) {
      inGlow.material.uniforms.time.value = e;
      for (let i = 0; i < N; i++) { const s = seed[i * 4 + 3]; pos[i * 3] = -open + (seed[i * 4] + e * 2.4 * s) % (open * 2); pos[i * 3 + 1] = seed[i * 4 + 1] + Math.sin(e * 3 + i) * 0.03; pos[i * 3 + 2] = seed[i * 4 + 2]; }
      pg.attributes.position.needsUpdate = true;
      for (const c of cars) { c.g.position.x += c.v * dt; if (c.g.position.x > 26) c.g.position.x -= 52; if (c.g.position.x < -26) c.g.position.x += 52; }
    },
    path: [V(-11, PY, 0.1), V(11, PY, 0.1)]
  };
}

/* ════════════════════════════════════════════════════════════
   5/6 · Kitchen in a Seoul flat. 1 unit ≈ 0.25 m.
   Burner centre (0, ·, −4.5) is shared with the combustion scene.
   ════════════════════════════════════════════════════════════ */
export function buildKitchen(T) {
  const group = new THREE.Group(), k = new Kit(group), r = rng(61), { speck } = makeTex(T);
  const FL = -4.4, CT = -0.92, BX = 0, BZ = -4.5;
  const wall = std(0xd9cfbd, 0.95), wood = std(0xffffff, 0.5, 0, { map: T.canvasTexture(1024, 1024, (g, w, h) => {
    const q = rng(7), rows = 8, ph = h / rows;
    for (let y = 0; y < rows; y++) { let x = -q() * 300; while (x < w) { const l = 360 + q() * 300; g.fillStyle = `hsl(${28 + q() * 4},38%,${40 + q() * 12}%)`; g.fillRect(x, y * ph, l, ph); g.save(); g.beginPath(); g.rect(x, y * ph, l, ph); g.clip(); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(70,38,16,${0.05 + q() * 0.10})`; g.lineWidth = 1 + q() * 2; const yy = y * ph + q() * ph; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + l * .3, yy + q() * 14 - 7, x + l * .6, yy + q() * 14 - 7, x + l, yy); g.stroke(); } g.restore(); g.fillStyle = "rgba(40,22,10,.55)"; g.fillRect(x, y * ph, 2, ph); x += l; } g.fillRect(0, y * ph, w, 2); }
  }, { repeat: [2.2, 2.2] }) });
  const cab = std(0x5f7a6e, 0.48), cabIn = std(0x557064, 0.5), brass = std(0xcfa25e, 0.28, 0.9), ss = std(0xc2c8cc, 0.3, 0.9), black = std(0x15171a, 0.35, 0.2), whiteC = std(0xf3efe6, 0.3), gasY = std(0xdfae2f, 0.4);
  const stoneT = std(0xffffff, 0.25, 0, { map: T.canvasTexture(512, 512, speck("#dcd8ce", ["rgba(120,112,98,.35)", "rgba(255,255,255,.8)", "rgba(70,66,58,.30)"], 5200, 3), { repeat: [0.3, 0.3] }) });
  { const f = new THREE.PlaneGeometry(18, 18); f.rotateX(-PI / 2); k.add(f, wood, 0, FL, 2); k.add(new THREE.PlaneGeometry(18, 12), wall, 0, 1.4, -6); k.add(new THREE.PlaneGeometry(18, 12), wall, 8, 1.4, 2, 0, -PI / 2); k.add(new THREE.PlaneGeometry(18, 12), wall, -9, 1.4, 2, 0, PI / 2); }
  // Zellige-style tiles: each one a touch different in tone and tilt
  const tone = [0xe6e3d8, 0xdfe2d6, 0xeae5da, 0xd8dfd6].map(c => std(c, 0.3, 0));
  const tg = rboxGeo(0.56, 0.27, 0.05, 0.018); k.box(std(0xb7b1a4, 0.9), 17, 2.75, 0.02, -0.5, 0.45, -5.99);
  for (let y = 0; y < 9; y++) for (let x = 0; x < 28; x++) { const tx = -8.2 + x * 0.59 + (y % 2) * 0.295, ty = CT + 0.2 + y * 0.3; if (tx > -7.3 && tx < -2.55 && ty > 0.75) continue; k.add(tg, tone[Math.floor(r() * 4)], tx, ty, -5.96, (r() - 0.5) * 0.035, (r() - 0.5) * 0.035); }
  // Base cabinets, drawers, plinth, worktop
  k.box(cabIn, 17, 3.0, 2.3, -0.5, -2.6, -4.8); k.box(black, 17, 0.4, 2.0, -0.5, FL + 0.2, -4.85); k.rbox(stoneT, 17, 0.16, 2.62, 0.03, -0.5, CT - 0.08, -4.68);
  const front = (w, h, x, y, z, drawer, up) => {
    k.rbox(cab, w - 0.05, h - 0.05, 0.1, 0.02, x, y, z); for (const s of [-1, 1]) { k.box(cabIn, w - 0.5, 0.03, 0.02, x, y + s * (h / 2 - 0.25), z + 0.055); k.box(cabIn, 0.03, h - 0.5, 0.02, x + s * (w / 2 - 0.25), y, z + 0.055); }
    const hy = drawer ? y : up ? y - h / 2 + 0.3 : y + h / 2 - 0.3; k.cyl(brass, 0.025, 0.025, 0.6, x, hy, z + 0.17, 0, PI / 2, 14); for (const s of [-0.24, 0.24]) k.cyl(brass, 0.018, 0.018, 0.12, x + s, hy, z + 0.11, PI / 2, 0, 10);
  };
  for (let i = 0; i < 9; i++) { const x = -7.9 + i * 1.85; if (i === 4) { for (let d = 0; d < 3; d++) front(1.85, 0.98, x, CT - 0.68 - d * 1.0, -3.6, true); } else front(1.85, 2.95, x, -2.6, -3.6); }
  // Uppers to the right of the hood, and hood
  k.box(cabIn, 2.7, 2.9, 1.3, 6.1, 3.35, -5.35); front(1.34, 2.9, 5.43, 3.35, -4.65, false, true); front(1.34, 2.9, 6.78, 3.35, -4.65, false, true); k.box(std(0xfff1d8, 0.4, 0, { emissive: 0xffd9a0, emissiveIntensity: 1.6 }), 2.3, 0.03, 0.08, 6.1, 1.88, -5.2);
  { const s = new THREE.Shape(); s.moveTo(-1.55, 0); s.lineTo(1.55, 0); s.lineTo(1.55, 0.24); s.lineTo(0.62, 1.15); s.lineTo(-0.62, 1.15); s.lineTo(-1.55, 0.24); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); k.add(g, ss, BX, 2.0, -5.95); k.box(ss, 1.15, 3.2, 1.1, BX, 4.7, -5.4); k.box(black, 2.7, 0.02, 1.3, BX, 1.975, -5.1); for (let i = 0; i < 4; i++) k.cyl(black, 0.035, 0.035, 0.03, BX - 0.24 + i * 0.16, 2.12, -4.22, PI / 2, 0, 14); k.box(std(0xfff1d8, 0.4, 0, { emissive: 0xffe2b4, emissiveIntensity: 2 }), 0.5, 0.02, 0.18, BX + 0.8, 1.96, -4.6); }
  // Window over the sink: dusk over the city
  const wx = -4.9, wy = 2.55;
  const view = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.1), new THREE.ShaderMaterial({ uniforms: { uOpacity: { value: 1 } }, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `varying vec2 vUv; uniform float uOpacity; float h(float n){ return fract(sin(n*91.7)*4375.5); }
      void main(){ vec2 p = vUv; vec3 c = mix(vec3(0.98,0.62,0.36), vec3(0.30,0.28,0.50), smoothstep(0.12, 0.95, p.y));
        float m = 0.30 + 0.16*exp(-pow((p.x-0.62)*4.0,2.0)) + 0.05*sin(p.x*9.0)+0.02*sin(p.x*23.0); c = mix(c, vec3(0.38,0.25,0.36), smoothstep(m+0.006,m,p.y));
        float tw = step(abs(p.x-0.62),0.006+0.008*step(p.y,0.585)*step(0.545,p.y))*step(p.y,0.68)*step(0.3,p.y); c = mix(c, vec3(0.30,0.20,0.30), tw);
        for(int i=0;i<2;i++){ float s = 14.0+float(i)*7.0; float id = floor(p.x*s); float hh = 0.10+h(id+float(i)*50.0)*(0.26-float(i)*0.07); if(p.y<hh){ vec2 q = fract(vec2(p.x*s*4.0,p.y*(46.0+float(i)*14.0))); float on = step(0.55,h(floor(p.x*s*4.0)*3.1+floor(p.y*(46.0+float(i)*14.0))*7.7)); c = mix(vec3(0.17,0.14,0.24)*(1.0-float(i)*0.3), vec3(1.0,0.78,0.45), on*step(0.25,q.x)*step(0.35,q.y)*0.85); } }
        gl_FragColor = vec4(c, uOpacity); }` })); view.position.set(wx, wy, -5.975); group.add(view);
  for (const s of [-1, 1]) { k.rbox(whiteC, 0.16, 3.4, 0.2, 0.03, wx + s * 2.06, wy, -5.9); k.rbox(whiteC, 4.3, 0.16, 0.2, 0.03, wx, wy + s * 1.62, -5.9); } k.box(whiteC, 0.1, 3.1, 0.12, wx, wy, -5.9); k.rbox(whiteC, 4.6, 0.1, 0.5, 0.03, wx, wy - 1.7, -5.75);
  for (const [x, c] of [[-6.2, 0x4f7a3a], [-5.6, 0x6b8f3f]]) { k.cyl(std(0xb5623c, 0.8), 0.17, 0.12, 0.28, x, wy - 1.5, -5.7); for (let i = 0; i < 16; i++) k.add(new THREE.SphereGeometry(0.09, 8, 6), std(c, 0.8), x + (r() - .5) * .4, wy - 1.25 + r() * .3, -5.7 + (r() - .5) * .3, r(), r(), r(), 1, 0.5, 1); }
  // Sink and tap
  k.rbox(ss, 2.5, 0.05, 1.5, 0.02, wx, CT + 0.005, -4.75); k.rbox(std(0x6d7579, 0.35, 0.85), 2.2, 0.06, 1.2, 0.02, wx, CT + 0.008, -4.72); k.pipe(ss, [V(wx, CT, -5.55), V(wx, CT + 1.25, -5.55), V(wx, CT + 1.25, -4.85), V(wx, CT + 0.95, -4.85)], 0.05, 0.3, 16); k.cyl(ss, 0.09, 0.11, 0.14, wx, CT + 0.07, -5.55); k.bar(ss, V(wx + 0.1, CT + 0.15, -5.55), V(wx + 0.42, CT + 0.28, -5.5), 0.025);
  // Hob: black glass, three burners, knobs in front
  k.rbox(ss, 3.5, 0.07, 2.1, 0.03, 0, CT + 0.035, BZ); k.rbox(std(0x0b0d10, 0.06, 0.1), 3.4, 0.05, 2.0, 0.02, 0, CT + 0.08, BZ);
  const burner = (x, z, s) => {
    const y = CT + 0.105; k.cyl(ss, 0.62 * s, 0.66 * s, 0.03, x, y + 0.01, z, 0, 0, 64); k.cyl(std(0x9a9fa3, 0.4, 0.8), 0.4 * s, 0.46 * s, 0.1, x, y + 0.06, z, 0, 0, 64); k.cyl(brass, 0.43 * s, 0.43 * s, 0.05, x, y + 0.12, z, 0, 0, 64); k.add(new THREE.LatheGeometry([[0, 0.05], [0.2, 0.045], [0.38, 0.02], [0.41, 0]].map(p => new THREE.Vector2(p[0] * s, p[1] * s)), 64), black, x, y + 0.145, z); k.cyl(whiteC, 0.02, 0.02, 0.12, x + 0.5 * s, y + 0.08, z + 0.1, 0, 0, 8);
    for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; k.cyl(black, 0.012, 0.012, 0.02, x + Math.cos(a) * 0.43 * s, y + 0.12, z + Math.sin(a) * 0.43 * s, 0, PI / 2, 6); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3, c = Math.cos(a), q = Math.sin(a); k.box(black, 0.5 * s, 0.05, 0.06, x + c * 0.5 * s, y + 0.27, z + q * 0.5 * s, 0, -a); k.box(black, 0.05, 0.26, 0.06, x + c * 0.74 * s, y + 0.14, z + q * 0.74 * s, 0, -a); } k.add(new THREE.TorusGeometry(0.74 * s, 0.028, 8, 64), black, x, y + 0.04, z, PI / 2);
  };
  burner(0, BZ, 1); burner(-1.22, BZ - 0.3, 0.62); burner(1.22, BZ - 0.3, 0.62);
  for (const x of [-0.5, 0, 0.5]) { k.cyl(ss, 0.1, 0.11, 0.1, x, CT + 0.15, BZ + 0.88, 0, 0, 28); k.box(black, 0.025, 0.03, 0.16, x, CT + 0.21, BZ + 0.88); }
  // Gas meter (diaphragm type, litres ticking over) and the indoor pipe down to the hob
  const gx = 2.95, gy = 2.75, gz = -5.55, meter = std(0xd7dbdb, 0.4, 0.25);
  k.rbox(meter, 1.0, 1.05, 0.7, 0.12, gx, gy, gz); k.rbox(meter, 1.08, 0.12, 0.78, 0.05, gx, gy + 0.22, gz); k.rbox(black, 0.66, 0.26, 0.06, 0.03, gx, gy + 0.02, gz + 0.36); k.box(whiteC, 0.4, 0.09, 0.02, gx, gy - 0.32, gz + 0.36);
  for (const s of [-1, 1]) { k.cyl(gasY, 0.09, 0.09, 0.4, gx + s * 0.3, gy + 0.68, gz, 0, 0, 18); k.cyl(brass, 0.13, 0.13, 0.12, gx + s * 0.3, gy + 0.58, gz, 0, 0, 6); }
  k.cyl(gasY, 0.07, 0.07, 5, gx - 0.3, gy + 3.2, gz, 0, 0, 18);
  k.pipe(gasY, [V(gx + 0.3, gy + 0.7, gz), V(gx + 0.3, gy + 1.1, gz), V(4.0, gy + 1.1, gz), V(4.0, 0.15, -5.8), V(1.95, 0.15, -5.8), V(1.95, CT + 0.05, -5.8)], 0.06, 0.18, 14);
  k.cyl(brass, 0.1, 0.1, 0.26, 2.6, 0.15, -5.8, 0, PI / 2, 20); k.box(std(0xc4392a, 0.4), 0.4, 0.06, 0.09, 2.6, 0.3, -5.76); // shut-off cock: handle along the pipe = open
  for (const x of [2.2, 3.4]) k.box(ss, 0.05, 0.2, 0.22, x, 0.15, -5.86);
  // Worktop life: board, knife, rice cooker, jars, towel
  k.rbox(std(0xb98a55, 0.6), 1.7, 0.09, 1.05, 0.04, 3.1, CT + 0.05, -4.2, 0, 0.12); for (let i = 0; i < 6; i++) k.cyl(std(0x8db04f, 0.6), 0.17, 0.17, 0.05, 2.75 + i * 0.09, CT + 0.13, -4.25 + Math.sin(i) * 0.05, 0.3, 0.9, 20); k.cyl(std(0x6f9a3c, 0.55), 0.17, 0.17, 0.7, 3.5, CT + 0.26, -4.2, 0, PI / 2, 20);
  k.box(ss, 0.75, 0.012, 0.16, 3.1, CT + 0.11, -3.85, 0, 0.2); k.rbox(black, 0.42, 0.05, 0.08, 0.02, 3.67, CT + 0.12, -3.97, 0, 0.2);
  k.add(new THREE.LatheGeometry([[0, 0], [0.5, 0], [0.58, 0.08], [0.6, 0.5], [0.56, 0.72], [0.4, 0.86], [0, 0.9]].map(p => new THREE.Vector2(...p)), 48), whiteC, 5.2, CT, -4.75); k.add(new THREE.TorusGeometry(0.585, 0.02, 8, 48), ss, 5.2, CT + 0.6, -4.75, PI / 2); k.rbox(black, 0.4, 0.2, 0.05, 0.02, 5.2, CT + 0.34, -4.15);
  for (let i = 0; i < 3; i++) { const x = 6.3 + i * 0.5; k.cyl(std([0x8b4a24, 0xa8321f, 0x3f2a1c][i], 0.25), 0.19, 0.19, 0.5, x, CT + 0.25, -5.3); k.cyl(brass, 0.2, 0.2, 0.07, x, CT + 0.53, -5.3); }
  k.done();

  // Meter drum: last digits turning
  const digits = T.canvasTexture(64, 640, (g, w, h) => { g.fillStyle = "#14171a"; g.fillRect(0, 0, w, h); g.fillStyle = "#f5f2e8"; g.font = "600 50px 'JetBrains Mono', monospace"; g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 0; i < 10; i++) g.fillText(String(i), w / 2, i * 64 + 34); }, { repeat: [1, 0.1] });
  const wheels = []; [0, 4, 2, 7, 3].forEach((d, i) => { const t = digits.clone(); t.needsUpdate = true; t.offset.y = 0.9 - d * 0.1; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.16), new THREE.MeshBasicMaterial({ map: t, color: i === 4 ? 0xff8a70 : 0xffffff })); m.position.set(gx - 0.22 + i * 0.11, gy + 0.02, gz + 0.395); group.add(m); wheels.push(t); });

  // Ttukbaegi (earthenware pot) of doenjang-jjigae
  const pot = new THREE.Group(); pot.position.set(BX, CT + 0.4, BZ); group.add(pot); const p = new Kit(pot);
  const clay = std(0x1d1916, 0.3, 0.05, { envMapIntensity: 1.4 }), clayR = std(0x4a3022, 0.55);
  p.add(new THREE.LatheGeometry([[0, 0], [0.5, 0], [0.6, 0.05], [0.76, 0.32], [0.8, 0.58], [0.79, 0.64], [0.84, 0.67], [0.84, 0.74], [0.78, 0.76], [0.73, 0.73], [0.73, 0.5]].map(q => new THREE.Vector2(...q)), 72), clay); p.add(new THREE.TorusGeometry(0.785, 0.016, 8, 72), clayR, 0, 0.45, 0, PI / 2);
  for (const s of [-1, 1]) p.rbox(clay, 0.2, 0.1, 0.36, 0.04, s * 0.9, 0.62, 0);
  const tofu = std(0xf4ead2, 0.6), zuc = std(0xb9cf7a, 0.5), zucS = std(0x4e7a2c, 0.5), chili = std(0xc8281a, 0.3), onion = std(0x77a640, 0.5), mush = std(0xb08a62, 0.7), SY = 0.645;
  for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.14 + 0.44 * Math.sqrt(i / 9); p.rbox(tofu, 0.17, 0.12, 0.17, 0.02, Math.cos(a) * q, SY + 0.02 + (i % 3) * 0.015, Math.sin(a) * q, 0.1 * (i % 3 - 1), a); }
  for (let i = 0; i < 7; i++) { const a = i * 2.4 + 1.1, q = 0.2 + 0.4 * Math.sqrt(i / 7), x = Math.cos(a) * q, z = Math.sin(a) * q; p.cyl(zucS, 0.11, 0.11, 0.045, x, SY + 0.035, z, 0.25, 0.2, 20); p.cyl(zuc, 0.096, 0.096, 0.05, x, SY + 0.036, z, 0.25, 0.2, 20); }
  for (let i = 0; i < 8; i++) { const a = r() * TAU, q = r() * 0.55; p.add(new THREE.TorusGeometry(0.035, 0.014, 6, 14), i % 2 ? chili : onion, Math.cos(a) * q, SY + 0.085, Math.sin(a) * q, PI / 2 + (r() - .5)); } for (let i = 0; i < 4; i++) p.rbox(mush, 0.2, 0.05, 0.08, 0.02, Math.cos(i * 1.7) * 0.42, SY + 0.05, Math.sin(i * 1.7) * 0.42, 0, i);
  p.done();
  const stewMat = new THREE.ShaderMaterial({ uniforms: { time: { value: 0 }, uOpacity: { value: 1 } }, vertexShader: `varying vec2 vP; void main(){ vP=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `varying vec2 vP; uniform float time, uOpacity; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y); }
      void main(){ float a = n(vP*7.0+time*0.3)*0.6+n(vP*19.0-time*0.5)*0.4; vec3 c = mix(vec3(0.42,0.20,0.07), vec3(0.74,0.44,0.18), a); vec2 q = vP*9.0; vec2 id = floor(q); float t = fract(time*0.7+h(id)*9.0); float d = length(fract(q)-0.5-0.25*(vec2(h(id+3.0),h(id+7.0))-0.5)); float b = smoothstep(0.03,0.0,abs(d-t*0.34))*(1.0-t)*step(0.45,h(id+1.0)); c += b*vec3(0.5,0.38,0.22); gl_FragColor = vec4(c, uOpacity); }` });
  const stew = new THREE.Mesh(new THREE.CircleGeometry(0.74, 64).rotateX(-PI / 2), stewMat); stew.position.y = SY; pot.add(stew);
  const steam = []; for (let i = 0; i < 12; i++) { const s = T.glowSprite(0xf4ece0, 1, 0.1); s.material.blending = THREE.NormalBlending; s.userData.p = i / 12; pot.add(s); steam.push(s); }

  // Pendant lamp
  const pend = new Kit(group), lx = -2.5, lz = -3.0; pend.cyl(black, 0.012, 0.012, 4, lx, 5.0, lz); pend.add(new THREE.LatheGeometry([[0.06, 0.42], [0.1, 0.4], [0.2, 0.3], [0.48, 0.02], [0.5, 0]].map(q => new THREE.Vector2(...q)), 48), std(0xb04a2f, 0.4, 0.1, { side: THREE.DoubleSide }), lx, 2.7, lz); pend.add(new THREE.SphereGeometry(0.13, 20, 14), std(0xffe6bd, 0.5, 0, { emissive: 0xffdca6, emissiveIntensity: 3 }), lx, 2.78, lz); pend.done(false);
  const pg = T.glowSprite(0xffc27a, 2.4, 0.45); pg.position.set(lx, 2.72, lz); group.add(pg);

  // Flames: one blue cone per port, leaning outward under the pot
  const flameMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { time: { value: 0 }, opacity: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying float vP; void main(){ vUv=uv; vP=modelMatrix[3].x*7.0+modelMatrix[3].z*11.0; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `varying vec2 vUv; varying float vP; uniform float time, opacity;
      void main(){ float y = vUv.y / (0.84 + 0.07*sin(time*9.0+vP) + 0.05*sin(time*17.0+vP*2.3)); float x = abs(vUv.x-0.5+0.02*y*sin(time*7.0+vP));
        float w = 0.30*pow(max(1.0-y,0.0),0.65)*(0.55+0.7*smoothstep(0.0,0.2,y)); float body = smoothstep(w,w*0.3,x)*smoothstep(0.0,0.04,vUv.y);
        float yi = y/0.52, wi = 0.17*pow(max(1.0-yi,0.0),0.8); float cone = smoothstep(wi,wi*0.55,x)*smoothstep(0.0,0.05,vUv.y); float edge = cone*smoothstep(wi*0.25,wi*0.9,x+0.01);
        vec3 c = vec3(0.10,0.26,0.95)*body*(0.75-0.45*y) + vec3(0.18,0.62,0.95)*cone*0.6 + vec3(0.35,0.85,1.0)*edge*0.5; gl_FragColor = vec4(c*opacity, 1.0); }` });
  const flames = new THREE.Group(); flames.material = flameMat; const fg = new THREE.PlaneGeometry(0.17, 0.4); fg.translate(0, 0.2, 0);
  for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; for (const t of [0, PI / 2]) { const f = new THREE.Mesh(fg, flameMat), h = new THREE.Group(); h.position.set(BX + Math.cos(a) * 0.45, CT + 0.215, BZ + Math.sin(a) * 0.45); h.rotation.y = -a; f.rotation.set(0, t, 0); const tilt = new THREE.Group(); tilt.rotation.z = -0.5; tilt.add(f); h.add(tilt); flames.add(h); } }
  group.add(flames);

  return {
    group, pot, steam, flameMat,
    update(e) {
      stewMat.uniforms.time.value = e; flameMat.uniforms.time.value = e;
      for (const s of steam) { const q = (s.userData.p + e * 0.13) % 1; s.position.set(Math.sin(q * 5 + s.userData.p * 20) * 0.18, 0.75 + q * 1.5, Math.cos(q * 4 + s.userData.p * 30) * 0.12); s.scale.setScalar(0.4 + q * 1.1); s.userData.k = Math.sin(q * PI); }
      wheels[4].offset.y = 0.9 - (e * 0.06) % 1;
    },
    // riser → meter → along the splashback → cock → hob → burner
    path: [V(gx - 0.3, gy + 3.0, gz + 0.2), V(gx - 0.3, gy + 0.6, gz + 0.3), V(gx, gy - 0.1, gz + 0.6), V(gx + 0.3, gy + 0.6, gz + 0.3), V(gx + 0.3, gy + 1.1, gz + 0.2), V(4.0, gy + 1.1, gz + 0.2), V(4.0, 0.15, -5.6), V(1.95, 0.15, -5.6), V(1.95, CT + 0.25, -5.5), V(0.9, CT + 0.25, -4.9), V(0, CT + 0.3, BZ)]
  };
}

/* ════════════════════════════════════════════════════════════
   6 · CH₄ + 2 O₂ → CO₂ + 2 H₂O with exactly nine atoms.
   Standard colours: carbon dark grey, oxygen red, hydrogen white.
   ════════════════════════════════════════════════════════════ */
export const ATOM = { C: 0x34383e, O: 0xd8321f, H: 0xf4f6f8 };
export function buildCombustion(T, centre) {
  const group = new THREE.Group(), body = new THREE.Group(); group.add(body); body.position.copy(centre);
  const mat = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, emissive: c, emissiveIntensity: 0.3 });
  const M = { C: mat(ATOM.C), O: mat(ATOM.O), H: mat(ATOM.H) }, S = { C: 0.215, O: 0.2, H: 0.13 }, ball = new THREE.IcosahedronGeometry(1, 5);
  // Bond lengths to scale with each other: C–H 1.09, O=O 1.21, C=O 1.16, O–H 0.96 Å (1 Å = 0.5)
  const A = 0.52, t = 1.09 * A / Math.sqrt(3), o = 1.21 * A / 2, co = 1.16 * A, oh = 0.96 * A, w = 104.5 / 2 * PI / 180;
  const wl = V(-1.15, -0.25, 0), wr = V(1.15, -0.25, 0), up = V(0, 0.45, 0), h1 = (c, s) => V(c.x + s * Math.sin(w) * oh, c.y - Math.cos(w) * oh, 0);
  const O1 = V(-1.45, 0.3, 0.2), O2 = V(1.45, -0.15, -0.1);
  const atoms = [ // element, before, after
    ["C", V(0, 0, 0), up],
    ["H", V(-t, t, t), h1(wl, -1)], ["H", V(-t, -t, -t), h1(wl, 1)], ["H", V(t, t, -t), h1(wr, -1)], ["H", V(t, -t, t), h1(wr, 1)],
    ["O", O1.clone().add(V(0, -o, 0)), wl], ["O", O1.clone().add(V(0, o, 0)), V(-co, up.y, 0)], ["O", O2.clone().add(V(0, -o, 0)), wr], ["O", O2.clone().add(V(0, o, 0)), V(co, up.y, 0)]
  ].map(([e, a, b]) => { const m = new THREE.Mesh(ball, M[e]); m.scale.setScalar(S[e]); body.add(m); return { m, a, b, s: S[e] }; });
  const bondM = new THREE.MeshStandardMaterial({ color: 0xc9d2da, roughness: 0.35, metalness: 0.2 }), rod = new THREE.CylinderGeometry(1, 1, 1, 18), Y = V(0, 1, 0), d = V(0, 0, 0), q = new THREE.Quaternion();
  const bonds = [[0, 1, 0, 0], [0, 2, 0, 0], [0, 3, 0, 0], [0, 4, 0, 0], [5, 6, 0, 1], [7, 8, 0, 1], [0, 6, 1, 1], [0, 8, 1, 1], [5, 1, 1, 0], [5, 2, 1, 0], [7, 3, 1, 0], [7, 4, 1, 0]]
    .map(([a, b, late, dbl]) => ({ a: atoms[a], b: atoms[b], late, rods: (dbl ? [-1, 1] : [0]).map(off => { const m = new THREE.Mesh(rod, bondM); m.userData.off = off; body.add(m); return m; }) }));
  const flash = T.glowSprite(0x5aa8ff, 1, 0); group.add(flash); flash.position.copy(centre);
  const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  return {
    group, flash,
    /* loop: reactants drift in → bonds break → products form → hold */
    update(e, dt, still) {
      const T0 = 9, u = still ? 0.8 : (e % T0) / T0;
      const near = ease(u / 0.34), x = ease((u - 0.34) / 0.2), show = still ? 1 : Math.min(ease(u / 0.06), 1 - ease((u - 0.94) / 0.06));
      const kick = Math.sin(Math.min(1, Math.max(0, (u - 0.3) / 0.3)) * PI);
      atoms.forEach((n, i) => {
        d.copy(n.a); if (i > 4) d.x *= 1.12 - 0.52 * near; // oxygen approaches
        n.m.position.copy(d).lerp(n.b, x); n.m.position.z += kick * 0.35 * Math.sin(i * 2.1); n.m.position.y += kick * 0.22 * Math.cos(i * 1.7);
        if (!still) { n.m.position.x += Math.sin(e * 11 + i * 2) * 0.012; n.m.position.y += Math.cos(e * 9 + i) * 0.012; }
        n.m.scale.setScalar(n.s * show);
      });
      for (const b of bonds) {
        const on = show * (b.late ? ease((u - 0.48) / 0.08) : 1 - ease((u - 0.33) / 0.06)); d.copy(b.b.m.position).sub(b.a.m.position); const L = d.length(); q.setFromUnitVectors(Y, d.clone().normalize());
        for (const r of b.rods) { r.visible = on > 0.02; r.quaternion.copy(q); r.position.copy(b.a.m.position).lerp(b.b.m.position, 0.5); r.position.add(V(r.userData.off * 0.055, 0, 0).applyQuaternion(q)); r.scale.set((r.userData.off ? 0.028 : 0.042) * on, L, (r.userData.off ? 0.028 : 0.042) * on); }
      }
      body.rotation.y = still ? 0.2 : Math.sin(e * 0.5) * 0.32;
      flash.userData.k = still ? 0.15 : 0.12 + Math.pow(kick, 3) * 0.9; flash.scale.setScalar(2.2 + kick * 2.6);
    }
  };
}
