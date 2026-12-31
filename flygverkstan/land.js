/* Flygverkstan — det förminskade Sverige: terräng, städer, flygplatser, himmel. 1 km på kartan = 16 enheter. */
import * as THREE from "three";
import { merge } from "./models.js";

export const KM = 16;
const lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp, ss = THREE.MathUtils.smoothstep;
const geo = (lat, lon) => [(lon - 16) * 55 * KM, (61 - lat) * 111 * KM]; // → [x öster, z söder]

/* ── Orter ────────────────────────────────────────────────────────── */
// off = flygplatsens läge från centrum. water = kanaler genom staden [x1, z1, x2, z2, halv bredd].
const TOWNS = [
  { name: "Stockholm", at: [59.33, 18.07], R: 1150, off: [-1750, -900], tall: 24, towers: 9, wall: ["#e9b44c", "#d98841", "#f0d9a8", "#c9573c", "#efe6d2", "#e5a27a"], roof: ["#3c4246", "#7a3b2a", "#4f7a6a"], water: [[-2300, 260, -330, 90, 130], [330, 90, 2600, -60, 170], [-250, -190, 250, -190, 70], [-260, 200, 260, 200, 80], [-290, -190, -300, 200, 80], [290, -190, 300, 200, 80]] },
  { name: "Göteborg", at: [57.7, 12.2], R: 920, off: [1650, 260], tall: 22, towers: 7, wall: ["#c9694a", "#ead9b8", "#d9a066", "#f1eadb", "#b9553f"], roof: ["#8d3f2b", "#3d4448"], water: [[-2400, 330, 2200, -520, 95]] },
  { name: "Malmö", at: [55.62, 13.4], R: 820, off: [1450, 420], tall: 20, towers: 5, wall: ["#b9553f", "#d98055", "#f0e2c4", "#e9c37e", "#f6f1e6"], roof: ["#a5452f", "#3d4448"], water: [[-1500, -330, -260, -330, 60]] },
  { name: "Visby", at: [57.63, 18.35], R: 360, off: [560, 160], tall: 9, towers: 0, wall: ["#f4ead2", "#f0c987", "#e8a08a", "#ffffff", "#cfe0c4"], roof: ["#c4552f", "#a5452f"], water: [] },
  { name: "Sundsvall", at: [62.4, 17.15], R: 480, off: [-250, -1150], tall: 17, towers: 1, wall: ["#d98855", "#efdcb4", "#c96a4a", "#f3eee0"], roof: ["#3d4448", "#4f7a6a"], water: [[260, 120, 2600, 300, 150]] },
  { name: "Kiruna", at: [67.86, 20.23], R: 430, off: [1000, 620], tall: 11, towers: 1, wall: ["#b3372a", "#e3ae3c", "#3f79a8", "#efe9d8", "#5d8f5a"], roof: ["#dfe6ea", "#3d4448"], water: [] }
];
const HALF = 750, WIDE = 24, FIELD = 8; // banans halva längd, halva bredd och höjd
export const AIRPORTS = TOWNS.map(t => {
  const [x, z] = geo(...t.at), l = Math.hypot(...t.off); t.x = x; t.z = z;
  const dx = -t.off[1] / l, dz = t.off[0] / l, s = dx < 0 || (dx === 0 && dz < 0) ? -1 : 1;
  return { name: t.name, x: x + t.off[0], z: z + t.off[1], dx: dx * s, dz: dz * s, half: HALF, y: FIELD, side: Math.sign(-t.off[0] * dz * s + t.off[1] * dx * s) || 1 };
});
export const distKm = (a, b) => Math.round(Math.hypot(AIRPORTS[a].x - AIRPORTS[b].x, AIRPORTS[a].z - AIRPORTS[b].z) / KM / 10) * 10;

/* ── Kustlinjer (lat, lon) ────────────────────────────────────────── */
const COAST = [
  [65.8, 24.1, 65.6, 22.2, 65.3, 21.5, 64.7, 21.2, 63.8, 20.3, 63.2, 18.8, 62.6, 18, 62.3, 17.6, 61.7, 17.2, 60.7, 17.2, 60.3, 18.5, 59.8, 19, 59.3, 18.75, 58.9, 17.95, 58.7, 17.1, 58.55, 16.5, 58.2, 16.85, 57.75, 16.7, 57.25, 16.5, 56.65, 16.3, 56.15, 15.6, 56.15, 14.85, 55.9, 14.3, 55.55, 14.35, 55.4, 13.8, 55.33, 13.15, 55.4, 12.85, 55.6, 13, 56.05, 12.7, 56.3, 12.45, 56.25, 12.8, 56.65, 12.8, 57.1, 12.2, 57.65, 11.85, 58.3, 11.4, 58.95, 11.15, 59.3, 10.6, 58.9, 9.5, 58, 7, 61, 4.5, 64, 9.5, 67, 13, 69.5, 17, 71, 23, 71, 30, 66, 30],
  [56.05, 12.5, 55.65, 12.55, 55.3, 12.4, 54.9, 12, 55.3, 11.2, 55.95, 11.7],
  [57.3, 17.1, 56.8, 16.9, 56.2, 16.4, 56.6, 16.6, 57.1, 16.9],
  [58, 19.2, 57.6, 19, 57.2, 18.85, 56.85, 18.15, 57.3, 17.95, 57.7, 18.05],
  [60.4, 20.1, 60.1, 20.3, 60.05, 19.7, 60.3, 19.6],
  [65, 25.3, 63.8, 22.8, 63, 21.3, 62, 21.3, 60.8, 21.3, 60.1, 22.6, 60, 30, 65, 30]
].map(a => { const p = []; for (let i = 0; i < a.length; i += 2) p.push(geo(a[i], a[i + 1])); return p; });
const LAKES = [[58.9, 13.3, .85, .36], [58.3, 14.55, .17, .5], [59.42, 16.7, .75, .1], [60.9, 14.8, .25, .12], [63.2, 14.4, .35, .14], [67.1, 19.3, .5, .07], [66.6, 18.2, .45, .06]].map(([a, o, w, h]) => [...geo(a, o), w * 55 * KM, h * 111 * KM]);

/* ── Brus ─────────────────────────────────────────────────────────── */
const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise(x, y) { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return lerp(lerp(hash(a, b), hash(a + 1, b), p), lerp(hash(a, b + 1), hash(a + 1, b + 1), p), q) * 2 - 1; }
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 9, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 5) * .17;
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const segDist = (x, z, x1, z1, x2, z2) => { const dx = x2 - x1, dz = z2 - z1, t = clamp(((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - x1 - t * dx, z - z1 - t * dz); };

/* ── Höjdkarta ────────────────────────────────────────────────────── */
const CELL = 52, X0 = -7000, Z0 = -17000, NX = 320, NZ = 608, CH = 32;
const H = new Float32Array((NX + 1) * (NZ + 1)), URBAN = new Float32Array(H.length);
function rawHeight(x, z, out) {
  let d = -1e9;
  for (const p of COAST) { // avstånd till kusten, positivt på land
    let m = 1e9, inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [ax, az] = p[i], [bx, bz] = p[j];
      if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside;
      const s = segDist(x, z, ax, az, bx, bz); if (s < m) m = s;
    }
    d = Math.max(d, inside ? m : -m);
  }
  for (const [lx, lz, a, b] of LAKES) { const e = Math.hypot((x - lx) / a, (z - lz) / b); d = Math.min(d, (e - 1) * Math.min(a, b)); }
  d += fbm(x / 420, z / 420) * 170;
  for (const t of TOWNS.slice(0, 2)) if (d < 0) { const n = noise(x / 170, z / 170), f = 1 - ss(Math.hypot(x - t.x - (t.x > 0 ? 1500 : -900), z - t.z), 1200, 3400); d = Math.max(d, (n - .28) * 300 * f - 40 * (1 - f)); } // skärgård
  let h;
  if (d < 0) h = Math.max(-45, d * .35);
  else {
    const north = ss(-z, -7500, 4000), ridge = geo(0, 11.6)[0] + ss(-z, -2000, 15500) * 5600;
    const mt = ss(ridge + 1700 - x, 0, 2600), inland = ss(d, 0, 700);
    h = Math.min(9, d * .12) + inland * ((fbm(x / 900, z / 900) + .35) * lerp(14, 85, north)) + mt * inland * (120 + 760 * Math.pow(1 - Math.abs(fbm(x / 1050 + 40, z / 1050)) * 1.7, 2) * lerp(.5, 1, north));
    h = Math.max(h, Math.min(3, d * .12));
  }
  let u = 0;
  TOWNS.forEach((t, i) => {
    const lx = x - t.x, lz = z - t.z, r = Math.hypot(lx, lz);
    if (r < 6500) {
      const a = AIRPORTS[i], q = segDist(x, z, a.x - a.dx * HALF, a.z - a.dz * HALF, a.x + a.dx * HALF, a.z + a.dz * HALF);
      const q2 = segDist(x, z, a.x - a.dx * 4500, a.z - a.dz * 4500, a.x + a.dx * 4500, a.z + a.dz * 4500);
      h = Math.min(h, FIELD + Math.max(0, Math.min(q - 220, q2 - 220)) * .16);
      if (h > 0) h = lerp(h, 6, 1 - ss(r, t.R * 1.15, t.R * 1.9));
      for (const [x1, z1, x2, z2, w] of t.water) { const k = segDist(lx, lz, x1, z1, x2, z2) - w; if (k < 70) h = Math.min(h, lerp(-14, Math.max(h, 6), clamp(k / 70 + .35, 0, 1))); }
      h = lerp(FIELD, h, ss(q, 190, 520));
      if (q > 190) u = Math.max(u, 1 - ss(r + noise(x / 130, z / 130) * 130, t.R * .82, t.R * 1.06));
    }
  });
  out.u = u; return h;
}
const at = (i, j) => H[clamp(j, 0, NZ) * (NX + 1) + clamp(i, 0, NX)];
export function heightAt(x, z) {
  const u = (x - X0) / CELL, v = (z - Z0) / CELL, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const p = at(i, j), q = at(i + 1, j), r = at(i, j + 1), s = at(i + 1, j + 1); // samma trianglar som nätet
  return a + b < 1 ? p + (q - p) * a + (r - p) * b : s + (r - s) * (1 - a) + (q - s) * (1 - b);
}
export const onRunway = (a, x, z, m = 0) => Math.abs((x - a.x) * a.dx + (z - a.z) * a.dz) < HALF + m && Math.abs(-(x - a.x) * a.dz + (z - a.z) * a.dx) < WIDE + m;

/* ── Kollision mot hus och torn ───────────────────────────────────── */
const solids = new Map(), GR = 80;
function solid(x, z, r, top, bottom = -50) {
  for (let i = Math.floor((x - r) / GR); i <= Math.floor((x + r) / GR); i++) for (let j = Math.floor((z - r) / GR); j <= Math.floor((z + r) / GR); j++) { const k = i + "," + j; if (!solids.has(k)) solids.set(k, []); solids.get(k).push([x, z, r, top, bottom]); }
}
export const hits = (x, y, z, r) => (solids.get(Math.floor(x / GR) + "," + Math.floor(z / GR)) || []).some(s => y < s[3] + r * .3 && y > s[4] - r && Math.hypot(x - s[0], z - s[1]) < s[2] + r * .6);

/* ── Material ─────────────────────────────────────────────────────── */
const night = { value: 0 };
const std = (color, roughness = .8, metalness = 0, extra) => new THREE.MeshStandardMaterial({ color, roughness, metalness, envMapIntensity: .5, ...extra });
const glow = (color, power = 1) => { const m = std(color, .5); m.emissive.set(color); m.userData.glow = power; m.emissiveIntensity = 0; glows.push(m); return m; };
const glows = [];
function tex(w, h, draw, repeat, color = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// Fasader med fönster som tänds på kvällen, ritade i skuggaren så att alla hus delar ett enda ritanrop.
function facade() {
  const m = new THREE.MeshLambertMaterial({ color: "#fff" });
  m.onBeforeCompile = s => {
    s.uniforms.uNight = night;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vB; varying vec3 vN2; varying float vSeed;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vec3 sc = vec3( length( instanceMatrix[0].xyz ), length( instanceMatrix[1].xyz ), length( instanceMatrix[2].xyz ) );
        vB = position * sc; vN2 = normal; vSeed = fract( instanceMatrix[3].x * .137 + instanceMatrix[3].z * .311 );`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uNight; varying vec3 vB; varying vec3 vN2; varying float vSeed;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        float lit = 0.;
        if ( abs( vN2.y ) < .5 ) {
          vec2 g = vec2( abs( vN2.x ) > .5 ? vB.z : vB.x, vB.y ) / vec2( 4.6, 4.2 ), c = floor( g ), f = fract( g );
          float w = step( .24, f.x ) * step( f.x, .76 ) * step( .26, f.y ) * step( f.y, .8 );
          float far = clamp( 1.6 - fwidth( g.x ) * 1.6, 0., 1. );
          w = mix( .27, w, far );
          float r = fract( sin( dot( c + vSeed * 91., vec2( 12.99, 78.23 ) ) ) * 43758.5 );
          diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .1, .17, .23 ), w * .8 );
          lit = w * mix( .45, step( .5, r ), far );
        } else diffuseColor.rgb *= .55;`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3( 1., .68, .3 ) * lit * uNight * 1.15;");
  };
  return m;
}

/* ── Landmärken ───────────────────────────────────────────────────── */
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n);
const put = (g, geom, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geom, mat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
function spire(g, x, z, h, body, top, w = 14, y = 6) { put(g, box(w, h * .55, w), body, x, y + h * .275, z); put(g, box(w * .9, h * .22, w * 2.6), body, x, y + h * .11, z + w * 1.6); put(g, cyl(.2, w * .62, h * .5, 8), top, x, y + h * .8, z); }
function bridge(g, x1, z1, x2, z2, deck, mat, cable, pylons, ph) {
  const L = Math.hypot(x2 - x1, z2 - z1), a = Math.atan2(-(z2 - z1), x2 - x1), P = t => [lerp(x1, x2, t), lerp(z1, z2, t)];
  const [mx, mz] = P(.5); put(g, box(L, 2.4, 15), mat, mx, deck, mz, a);
  for (let t = .04; t < 1; t += 90 / L) { const [px, pz] = P(t); put(g, box(5, deck + 24, 9), mat, px, deck / 2 - 12, pz, a); }
  for (const t of pylons) {
    const [px, pz] = P(t); for (const s of [-1, 1]) { const m = put(g, box(5, ph + 20, 4), mat, px + Math.sin(a) * 9 * s, ph / 2 - 10, pz + Math.cos(a) * 9 * s, a); m.updateMatrix(); }
    for (let i = 1; i < 9; i++) for (const s of [-1, 1]) {
      const l = i * ph * .19, h = (ph - deck) * (.35 + i * .07), m = put(g, box(Math.hypot(l, h), .7, .7), cable, 0, 0, 0);
      m.position.set(px + Math.cos(a) * l / 2 * s, deck + h / 2, pz - Math.sin(a) * l / 2 * s); m.rotation.set(0, a, -s * Math.atan2(h, l), "YXZ");
    }
  }
}
function twist(g, x, z, w, h, n, turn, mat, dark) { for (let i = 0; i < n; i++) { put(g, box(w, h / n * .93, w), mat, x, 6 + (i + .5) * h / n, z, i / n * turn); put(g, box(w * .92, h / n * .1, w * .92), dark, x, 6 + (i + .97) * h / n, z, i / n * turn); } }
const LANDMARKS = [
  (g, M, T) => { // Stockholm
    put(g, new THREE.SphereGeometry(62, 40, 24), M.white, 380, 48, 640); put(g, cyl(66, 70, 14, 40), M.grey, 380, 11, 640); T(380, 640, 62, 108);
    put(g, box(110, 26, 70), M.brick, -430, 19, -60); put(g, box(24, 105, 24), M.brick, -385, 58, -28); put(g, cyl(7, 12, 14, 8), M.copper, -385, 117, -28); put(g, new THREE.SphereGeometry(4, 12, 8), M.gold, -385, 128, -28); T(-385, -28, 16, 130);
    put(g, box(20, 140, 20), M.concrete, 980, 76, -420); put(g, box(32, 22, 32), M.concrete, 980, 142, -420, .78); put(g, cyl(.6, 2, 40, 6), M.red, 980, 174, -420); T(980, -420, 18, 180);
    spire(g, 30, 20, 92, M.brick, M.dark); spire(g, -90, -30, 80, M.brick, M.copper); put(g, box(95, 22, 80), M.sand, 60, 17, -80); T(30, 20, 14, 98);
    const w = new THREE.Group(); // Gröna Lund
    put(w, cyl(3, 4, 95, 10), M.red, 560, 53, -80); put(w, new THREE.TorusGeometry(34, 2, 8, 40), M.gold, 640, 44, -110); g.add(w); T(560, -80, 6, 102);
  },
  (g, M, T) => { // Göteborg
    twist(g, -260, -160, 34, 215, 24, 1.1, M.glass, M.dark); T(-260, -160, 26, 224);
    put(g, box(34, 62, 24), M.white, 260, 37, 60); put(g, box(34.4, 20, 24.4), M.red, 260, 60, 60); put(g, box(34, 16, 24), M.red, 260, 76, 60); T(260, 60, 24, 86); // Läppstiftet
    const x = 420, z = 430; put(g, new THREE.TorusGeometry(42, 2, 8, 48), M.white, x, 52, z); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; put(g, box(84, .7, .7), M.white, x, 52, z).rotation.z = a; put(g, box(6, 6, 6), i % 2 ? M.red : M.gold, x + Math.cos(a) * 42, 52 + Math.sin(a) * 42, z); }
    for (const s of [1, -1]) put(g, box(4, 54, 4), M.white, x + s * 12, 28, z + 6).rotation.z = s * .4; T(x, z, 42, 98);
    bridge(g, -760, -60, -640, 560, 46, M.grey, M.grey, [.27, .73], 112); spire(g, 60, 330, 84, M.brick, M.copper);
  },
  (g, M, T) => { // Malmö
    twist(g, -480, -130, 32, 205, 9, 1.57, M.white, M.dark); T(-480, -130, 26, 214);
    const [dx, dz] = geo(55.6, 12.5), t = TOWNS[2]; bridge(g, -640, 260, dx - t.x + 120, dz - t.z + 150, 50, M.concrete, M.grey, [.42, .58], 170);
    spire(g, 40, 30, 88, M.brick, M.copper); put(g, box(100, 40, 60), M.glass, 130, 26, -160);
  },
  (g, M, T) => { // Visby: ringmur med torn, domkyrka
    for (let i = 0; i < 26; i++) { const a = -1.9 + i / 25 * 3.8, x = Math.cos(a) * 300, z = Math.sin(a) * 300; put(g, box(41, 9, 3), M.stone, x, 10, z, -a + Math.PI / 2); if (i % 2) put(g, box(8, 16, 8), M.stone, x, 13, z, -a); }
    for (const [x, z] of [[-20, 10], [-34, 34], [-6, 34]]) spire(g, x, z, 46, M.white, M.dark, 9);
  },
  (g, M) => { bridge(g, 420, -330, 760, 620, 34, M.white, M.white, [], 40); spire(g, -60, 0, 66, M.brick, M.dark); }, // Sundsvall
  (g, M, T) => { // Kiruna: röd träkyrka, stadshus, gruvberg
    put(g, box(40, 14, 40), M.falu, 60, 13, -60); put(g, cyl(.5, 32, 34, 4), M.falu, 60, 36, -60, .785); put(g, box(9, 30, 9), M.falu, 105, 21, -40);
    put(g, cyl(34, 34, 22, 32), M.gold, -60, 17, 40); put(g, box(9, 52, 9), M.dark, -60, 32, 40); T(-60, 40, 34, 58);
    for (let i = 0; i < 7; i++) put(g, cyl(150 - i * 19, 172 - i * 19, 17, 12), i % 2 ? M.dark : M.stone, -720, 14 + i * 16, 260); T(-720, 260, 120, 118);
  }
];

/* ── Bygg världen ─────────────────────────────────────────────────── */
const tick = () => new Promise(r => setTimeout(r));
export async function buildLand(progress) {
  const scene = new THREE.Scene(), out = {};
  for (let j = 0; j <= NZ; j++) {
    for (let i = 0; i <= NX; i++) { const k = j * (NX + 1) + i; H[k] = rawHeight(X0 + i * CELL, Z0 + j * CELL, out); URBAN[k] = out.u; }
    if (j % 24 === 0) { progress(j / NZ * .6); await tick(); }
  }

  /* terräng */
  const C = (s => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, new THREE.Color(v)])))({ sand: "#dccb92", field: "#9bbf4e", field2: "#d9c25a", grass: "#6fae45", forest: "#3f7d3c", forest2: "#2f6a3e", rock: "#8b8b86", snow: "#f4f8fb", moor: "#8f9a58", city: "#7f8380", sea: "#5f8f8a" });
  const col = new THREE.Color(), colors = new Float32Array(H.length * 3), norms = new Float32Array(H.length * 3), n = new THREE.Vector3();
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const k = j * (NX + 1) + i, h = H[k], x = X0 + i * CELL, z = Z0 + j * CELL;
    n.set(at(i - 1, j) - at(i + 1, j), CELL * 2, at(i, j - 1) - at(i, j + 1)).normalize(); norms.set([n.x, n.y, n.z], k * 3);
    const south = ss(z, -1500, 7000), farm = noise(x / 600 + 3, z / 600) + south * 1.1 - .35, r = hash(i, j);
    if (h < .5) col.copy(C.sea).lerp(C.sand, ss(h, -8, .5));
    else {
      col.copy(C.forest).lerp(C.forest2, r * .7);
      if (farm > 0) col.lerp(hash(i >> 1, j >> 1) < .4 ? C.field2 : hash(i >> 1, j) < .6 ? C.field : C.grass, ss(farm, 0, .25) * .9);
      const tree = 330 - ss(-z, 0, 14000) * 130; // trädgräns och snögräns sjunker norrut
      col.lerp(C.moor, ss(h, tree * .6, tree)); col.lerp(C.rock, Math.max(ss(h, tree, tree + 90), ss(1 - n.y, .16, .34))); col.lerp(C.snow, ss(h + r * 50, tree + 90, tree + 210) * ss(n.y, .55, .8));
      col.lerp(C.sand, 1 - ss(h, 1, 3)); col.lerp(C.city, URBAN[k] * .92);
    }
    colors.set([col.r, col.g, col.b], k * 3);
  }
  progress(.7); await tick();
  const detail = tex(256, 256, (g, w) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, w); for (let i = 0; i < 1500; i++) { const v = 140 + Math.random() * 115; g.fillStyle = `rgba(${v},${v},${v},.35)`; const s = 2 + Math.random() * 14; for (const ox of [0, -w]) for (const oy of [0, -w]) g.fillRect((i * 97 % w) + ox, (i * 57.3 % w) + oy, s, s); } }, true);
  const ground = new THREE.MeshLambertMaterial({ color: new THREE.Color().setScalar(1.45), vertexColors: true, map: detail });
  const idx = []; for (let j = 0; j < CH; j++) for (let i = 0; i < CH; i++) { const a = j * (CH + 1) + i, b = a + CH + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const index = new THREE.BufferAttribute(new Uint16Array(idx), 1), chunks = [];
  for (let cj = 0; cj < NZ / CH; cj++) for (let ci = 0; ci < NX / CH; ci++) {
    const c = (CH + 1) ** 2, p = new Float32Array(c * 3), nn = new Float32Array(c * 3), cc = new Float32Array(c * 3), uv = new Float32Array(c * 2); let q = 0, top = -99;
    for (let j = 0; j <= CH; j++) for (let i = 0; i <= CH; i++, q++) {
      const k = (cj * CH + j) * (NX + 1) + ci * CH + i, x = X0 + (ci * CH + i) * CELL, z = Z0 + (cj * CH + j) * CELL;
      p.set([x, H[k], z], q * 3); top = Math.max(top, H[k]); nn.set(norms.subarray(k * 3, k * 3 + 3), q * 3); cc.set(colors.subarray(k * 3, k * 3 + 3), q * 3); uv.set([x / 210, z / 210], q * 2);
    }
    if (top < -9) continue; // bara hav
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nn, 3)); g.setAttribute("color", new THREE.BufferAttribute(cc, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(index);
    const m = new THREE.Mesh(g, ground); m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); chunks.push(m);
  }

  /* hav */
  const WR = rng(11), sea = Array.from({ length: 34 }, () => { const m = 2 + Math.floor(WR() * WR() * 26), a = WR() * 6.283; return [Math.round(Math.cos(a) * m), Math.round(Math.sin(a) * m), WR() * 6.283, 1 / (m + 2)]; });
  const wave = tex(256, 256, (g, w, h) => { // många vågor i olika riktning, så att upprepningen inte syns
    const I = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let dx = 0, dy = 0; for (const [a, b, p, k] of sea) { const c = Math.cos((x * a + y * b) / w * 6.2832 + p) * k; dx += c * a; dy += c * b; } const q = (y * w + x) * 4; I.data[q] = 128 + dx * 13; I.data[q + 1] = 128 + dy * 13; I.data[q + 2] = 235; I.data[q + 3] = 255; }
    g.putImageData(I, 0, 0);
  }, true, false); wave.repeat.set(74, 74); wave.anisotropy = 8;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(22000, 22000).rotateX(-Math.PI / 2), std("#1f6f8f", .16, .1, { normalMap: wave, normalScale: new THREE.Vector2(.2, .2), envMapIntensity: .9 })); water.receiveShadow = true; scene.add(water);

  /* städer */
  const M = { white: glow("#f3f1ea", .22), grey: std("#8d979c", .5, .4), dark: std("#2d3538", .6), brick: std("#a5452f"), copper: std("#5fa890", .6), gold: glow("#f0b429", .7), red: glow("#d8321f", .6), concrete: std("#b5b1a6"), sand: std("#e2bd84"), glass: glow("#8fc3d6", .3), stone: std("#b3aa98"), falu: std("#9c2f22") };
  M.glass.roughness = .12; M.glass.metalness = .5;
  const wallMat = facade(), roofMat = new THREE.MeshLambertMaterial({ color: "#fff" });
  const unit = box(1, 1, 1).translate(0, .5, 0);
  const prism = new THREE.BufferGeometry(); prism.setAttribute("position", new THREE.Float32BufferAttribute([-.5, 0, .5, .5, 0, .5, .5, 1, 0, -.5, 0, .5, .5, 1, 0, -.5, 1, 0, .5, 0, -.5, -.5, 0, -.5, -.5, 1, 0, .5, 0, -.5, -.5, 1, 0, .5, 1, 0, .5, 0, .5, .5, 0, -.5, .5, 1, 0, -.5, 0, -.5, -.5, 0, .5, -.5, 1, 0], 3)); prism.computeVertexNormals();
  const cities = [], o = new THREE.Object3D(), lamps = [];
  for (const [ti, t] of TOWNS.entries()) {
    const R = rng(ti * 991 + 7), walls = [], roofs = [], rot = ti * .37 + .12, co = Math.cos(rot), si = Math.sin(rot), pick = a => a[Math.floor(R() * a.length)];
    const g = new THREE.Group(), marks = []; LANDMARKS[ti](g, M, (x, z, r, top) => { marks.push([x, z, r]); solid(t.x + x, t.z + z, r, top); });
    const house = (x, z, w, d, h, roof, wc, ry) => {
      const X = t.x + x, Z = t.z + z, y = heightAt(X, Z); if (y < 3.5 || marks.some(m => Math.hypot(x - m[0], z - m[1]) < m[2] + w)) return;
      if (segDist(X, Z, AIRPORTS[ti].x - AIRPORTS[ti].dx * 1100, AIRPORTS[ti].z - AIRPORTS[ti].dz * 1100, AIRPORTS[ti].x + AIRPORTS[ti].dx * 1100, AIRPORTS[ti].z + AIRPORTS[ti].dz * 1100) < 240) return;
      walls.push([X, y - 1.5, Z, w, h + 1.5, d, ry, wc]); if (roof) roofs.push([X, y + h, Z, w * 1.05, roof, d * 1.08, ry, pick(t.roof)]); solid(X, Z, Math.max(w, d) * .5, y + h + (roof || 0));
    };
    const S = 84, N = Math.ceil(t.R * 1.7 / S);
    for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
      const bx = i * S, bz = j * S, x = bx * co - bz * si, z = bx * si + bz * co, r = Math.hypot(x, z) / t.R;
      if (r > 1.65) continue;
      const loc = (a, b, ...rest) => house(x + a * co - b * si, z + a * si + b * co, ...rest, -rot);
      if (r < 1) {
        if (R() < .07) continue; // park eller torg
        const h = t.tall * (1.15 - r * .5) * (.75 + R() * .5);
        if (r > .3 && r < .75 && R() < .12) { loc(0, 0, 22, 50, h * 2.2, 0, "#dcd8cc"); continue; } // skivhus
        for (const [a, b, w, d] of [[0, -24, 66, 17], [0, 24, 66, 17], [-25, 0, 16, 30], [25, 0, 16, 30]]) if (R() < .93) { const hh = h * (.85 + R() * .3); loc(a, b, w > 20 ? w : d, w > 20 ? d : w, hh, hh < 34 ? 5.5 : 0, pick(t.wall)); }
        if ((i + j) % 2 === 0) lamps.push(t.x + x + 42 * co, 13, t.z + z + 42 * si);
      } else if (R() < .62 - (r - 1) * .55) for (let k = 0; k < 3; k++) loc(-26 + k * 26 + R() * 6, R() * 44 - 22, 11 + R() * 5, 9, 6 + R() * 2, 4.5, pick(["#a8321f", "#e8c05a", "#f3efe2", "#a8321f", "#7f9fb0"]));
    }
    for (let k = 0; k < t.towers; k++) { const a = R() * 6.28, r = t.R * (.2 + R() * .45); house(Math.cos(a) * r, Math.sin(a) * r, 26, 26, 70 + R() * 65, 0, pick(["#9fb8c4", "#c7d0d2", "#6f8796"]), rot); }
    const inst = (list, geom, mat) => { const m = new THREE.InstancedMesh(geom, mat, list.length); list.forEach(([x, y, z, w, h, d, ry, c], i) => { o.position.set(x - t.x, y, z - t.z); o.rotation.set(0, ry, 0); o.scale.set(w, h, d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.set(c)); }); m.computeBoundingSphere(); return m; };
    const all = merge(g); all.traverse(m => { m.castShadow = false; m.receiveShadow = false; }); all.add(inst(walls, unit, wallMat)); if (roofs.length) all.add(inst(roofs, prism, roofMat));
    all.position.set(t.x, 0, t.z); scene.add(all); cities.push(all); progress(.72 + ti * .035); await tick();
  }

  /* flygplatser */
  const strip = tex(128, 2048, (g, w, h) => {
    g.fillStyle = "#4b5053"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? "20,20,20" : "150,150,150"},.06)`; g.fillRect(Math.random() * w, Math.random() * h, 20, 60); }
    g.fillStyle = "#f4f4ee"; g.fillRect(4, 0, 3, h); g.fillRect(w - 7, 0, 3, h); for (let y = 190; y < h - 190; y += 62) g.fillRect(w / 2 - 2, y, 4, 36);
    for (const e of [0, 1]) for (let i = 0; i < 8; i++) { g.fillRect(14 + i * 13.4, e ? h - 66 : 14, 7, 52); } for (const y of [150, h - 190]) { g.fillRect(24, y, 16, 40); g.fillRect(w - 40, y, 16, 40); }
  });
  const runMat = std("#fff", .9, 0, { map: strip, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), apron = std("#6a7072", .9, 0, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
  const lights = { white: [], green: [], red: [] };
  for (const a of AIRPORTS) {
    const g = new THREE.Group(), s = a.side, ry = Math.atan2(-a.dz, a.dx);
    const flat = (w, d, x, z) => put(g, new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), apron, x, .16, z);
    flat(420, 90, 0, 128 * s); flat(16, 70, -190, 58 * s); flat(16, 70, 190, 58 * s);
    put(g, box(150, 15, 30), M.white, 0, 7.5, 186 * s); put(g, box(150, 7, 1), M.glass, 0, 8, (186 - 15.4) * s); put(g, cyl(4, 6, 36), M.concrete, 110, 18, 190 * s); put(g, cyl(10, 7, 9, 8), M.glass, 110, 39, 190 * s); put(g, cyl(.4, .4, 10, 6), M.red, 110, 48, 190 * s);
    for (const x of [-130, -180]) { const h = put(g, cyl(19, 19, 40, 28), x < -150 ? M.copper : M.red, x, 2, 188 * s); h.rotation.x = Math.PI / 2; put(g, box(36, 14, 1), M.dark, x, 7, (188 - 20.2) * s); }
    const m = merge(g); m.traverse(q => { q.castShadow = false; });
    const r = new THREE.Mesh(new THREE.PlaneGeometry(WIDE * 2, HALF * 2).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), runMat); r.position.y = .22; r.receiveShadow = true; m.add(r);
    m.position.set(a.x, a.y, a.z); m.rotation.y = ry; scene.add(m); a.mesh = m;
    const W2 = (u, v) => [a.x + a.dx * u - a.dz * v, a.y + 1.2, a.z + a.dz * u + a.dx * v];
    solid(...(p => [p[0], p[2]])(W2(110, 190 * s)), 12, 56);
    for (let u = -HALF; u <= HALF; u += 50) for (const v of [-WIDE - 2, WIDE + 2]) lights.white.push(...W2(u, v));
    for (const e of [-1, 1]) for (let v = -20; v <= 20; v += 8) { lights.green.push(...W2(e * (HALF + 6), v)); for (let k = 1; k < 6; k++) if (Math.abs(v) < 9) lights.red.push(...W2(e * (HALF + 40 * k), v)); }
  }
  const dot = tex(64, 64, g => { const a = g.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, "#fff"); a.addColorStop(.25, "rgba(255,255,255,.85)"); a.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = a; g.fillRect(0, 0, 64, 64); });
  const points = (arr, color, size, atten = true) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size, map: dot, transparent: true, depthWrite: false, sizeAttenuation: atten, blending: THREE.AdditiveBlending })); p.frustumCulled = false; scene.add(p); return p; };
  const lit = [points(lights.white, "#fff2c9", 9), points(lights.green, "#4dff9a", 12), points(lights.red, "#ff5a3c", 11), points(lamps, "#ffb45a", 15)];

  /* vägar mellan städerna */
  const rp = [], ri = [];
  for (const [a, b] of [[0, 1], [1, 2], [0, 2], [0, 4], [4, 5]]) {
    const A = TOWNS[a], B = TOWNS[b], L = Math.hypot(B.x - A.x, B.z - A.z), nx = -(B.z - A.z) / L, nz = (B.x - A.x) / L; let prev = false;
    for (let s = A.R * .9; s < L - B.R * .9; s += 26) {
      const w = Math.sin(s / L * Math.PI) * (fbm(s / 900, a * 7 + b) * 700), x = lerp(A.x, B.x, s / L) + nx * w, z = lerp(A.z, B.z, s / L) + nz * w, ok = heightAt(x, z) > 1 && !AIRPORTS.some(p => onRunway(p, x, z, 60));
      if (ok) { for (const e of [-6, 6]) rp.push(x + nx * e, heightAt(x + nx * e, z + nz * e) + 1.1, z + nz * e); const q = rp.length / 3; if (prev) ri.push(q - 4, q - 2, q - 3, q - 3, q - 2, q - 1); } prev = ok;
    }
  }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(rp, 3)); rg.setIndex(ri); rg.computeVertexNormals();
  const road = new THREE.Mesh(rg, new THREE.MeshLambertMaterial({ color: "#6d7173", side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })); road.frustumCulled = false; scene.add(road);

  /* skog och stugor följer kameran */
  const tg = new THREE.Group(); put(tg, cyl(.1, 4.2, 9, 6), std("#fff"), 0, 7.5, 0); put(tg, cyl(.1, 3.2, 7, 6), std("#fff"), 0, 12.5, 0);
  const treeGeo = merge(tg).children[0].geometry; { const a = merge(tg).children[1].geometry, b = treeGeo; const j = (x, y) => { const r = new Float32Array(x.length + y.length); r.set(x); r.set(y, x.length); return r; }; for (const k of ["position", "normal", "uv"]) b.setAttribute(k, new THREE.BufferAttribute(j(b.attributes[k].array, a.attributes[k].array), k === "uv" ? 2 : 3)); }
  const TREES = 3600, trees = new THREE.InstancedMesh(treeGeo, new THREE.MeshLambertMaterial({ color: "#fff" }), TREES), HUTS = 160, hutW = new THREE.InstancedMesh(unit, wallMat, HUTS), hutR = new THREE.InstancedMesh(prism, roofMat, HUTS);
  for (const m of [trees, hutW, hutR]) { m.frustumCulled = false; m.count = 0; scene.add(m); } trees.setColorAt(0, col); hutW.setColorAt(0, col); hutR.setColorAt(0, col);
  let cellX = 1e9, cellZ = 1e9;
  function scatter(px, pz) {
    const Q = 260, cx = Math.round(px / Q), cz = Math.round(pz / Q); if (cx === cellX && cz === cellZ) return; cellX = cx; cellZ = cz;
    let n = 0, h = 0;
    for (let ring = 0; ring <= 9; ring++) for (let i = -ring; i <= ring; i++) for (let j = -ring; j <= ring; j++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== ring) continue;
      const gx = cx + i, gz = cz + j, R = rng(gx * 7919 + gz * 104729), wood = ss(noise(gx * .33, gz * .33) - ss(gz * Q, -1500, 7000) * .35 + .6, 0, .7), cnt = Math.round((ring < 4 ? 30 : 11) * wood);
      for (let k = 0; k < cnt && n < TREES; k++) {
        const x = (gx + R() - .5) * Q, z = (gz + R() - .5) * Q, y = heightAt(x, z), s = .8 + R() * .9; const tint = R();
        if (y < 3 || y > 330 - ss(-z, 0, 14000) * 130 || TOWNS.some(t => Math.abs(x - t.x) < t.R * 1.05 && Math.abs(z - t.z) < t.R * 1.05) || AIRPORTS.some(a => segDist(x, z, a.x - a.dx * 1000, a.z - a.dz * 1000, a.x + a.dx * 1000, a.z + a.dz * 1000) < 235)) continue;
        o.position.set(x, y - 1.5, z); o.rotation.set(0, tint * 6, 0); o.scale.setScalar(s); o.updateMatrix(); trees.setMatrixAt(n, o.matrix); trees.setColorAt(n++, col.setHSL(.3 + tint * .07, .45, .2 + tint * .1));
      }
      if (h < HUTS && R() < .3) { const x = (gx + R() * .6 - .3) * Q, z = (gz + R() * .6 - .3) * Q, y = heightAt(x, z), a = R() * 3; if (y > 3 && y < 150 && !TOWNS.some(t => Math.hypot(x - t.x, z - t.z) < t.R * 1.7) && !AIRPORTS.some(p => onRunway(p, x, z, 260))) { o.rotation.set(0, a, 0); o.position.set(x, y - 1, z); o.scale.set(14, 7, 9); o.updateMatrix(); hutW.setMatrixAt(h, o.matrix); hutW.setColorAt(h, col.set(R() < .75 ? "#a8321f" : "#f1d27a")); o.position.y = y + 6; o.scale.set(15, 4.5, 10); o.updateMatrix(); hutR.setMatrixAt(h, o.matrix); hutR.setColorAt(h++, col.set("#3d4448")); } }
    }
    trees.count = n; hutW.count = hutR.count = h; for (const m of [trees, hutW, hutR]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  }

  /* moln */
  const puff = tex(128, 128, g => { for (const [x, y, r] of [[64, 70, 46], [36, 78, 30], [94, 78, 30], [54, 50, 30], [78, 54, 26]]) { const a = g.createRadialGradient(x, y, 0, x, y, r); a.addColorStop(0, "rgba(255,255,255,.75)"); a.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = a; g.fillRect(0, 0, 128, 128); } });
  const NC = 150, cloudMat = new THREE.MeshBasicMaterial({ map: puff, transparent: true, depthWrite: false }), clouds = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), cloudMat, NC), CR = rng(5), cd = []; clouds.frustumCulled = false; clouds.renderOrder = 3; scene.add(clouds);
  for (let i = 0; i < NC / 5; i++) { const x = CR() * 11000, z = CR() * 11000, y = 620 + CR() * 420, s = .7 + CR() * .9; for (let k = 0; k < 5; k++) cd.push([x + (CR() - .5) * 420 * s, y + (CR() - .5) * 60, z + (CR() - .5) * 420 * s, (230 + CR() * 230) * s]); }

  /* himmel och ljus */
  const dome = new THREE.Mesh(new THREE.SphereGeometry(8800, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sun: { value: new THREE.Vector3() }, glare: { value: new THREE.Color() }, stars: { value: 0 }, aurora: { value: 0 }, time: { value: 0 } },
    vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
    fragmentShader: `varying vec3 d; uniform vec3 top, low, sun, glare; uniform float stars, aurora, time;
      float h3( vec3 p ){ return fract( sin( dot( p, vec3( 12.9, 78.2, 37.7 ) ) ) * 43758.5 ); }
      void main(){ vec3 n = normalize( d ); float y = max( n.y, 0. ); vec3 c = mix( low, top, pow( smoothstep( 0., .62, y ), .6 ) );
        float s = max( dot( n, sun ), 0. ); c += glare * ( pow( s, 900. ) * 6. + pow( s, 24. ) * .35 + pow( s, 5. ) * .16 );
        if ( stars > 0. ) { vec3 q = floor( n * 170. ); c += step( .9965, h3( q ) ) * h3( q + 4. ) * stars * smoothstep( .02, .2, y ); }
        if ( aurora > 0. ) { float x = atan( n.x, -n.z ), w = sin( x * 5. + time * .12 + sin( x * 11. - time * .2 ) * .5 ) * .09 + .3, b = smoothstep( .0, .03, y - w ) * exp( -max( y - w, 0. ) * 7. ); c += mix( vec3( .1, 1., .5 ), vec3( .6, .2, 1. ), smoothstep( .0, .28, y - w ) ) * b * ( .6 + .4 * sin( x * 42. + time ) ) * aurora * smoothstep( -.3, .5, -n.z ) * .75; }
        gl_FragColor = vec4( c, 1. );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })); dome.renderOrder = -1; dome.frustumCulled = false; scene.add(dome);
  const light = new THREE.DirectionalLight("#fff", 3); light.castShadow = true; light.shadow.mapSize.set(1024, 1024); Object.assign(light.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 120 }); light.shadow.bias = -.0006; light.shadow.normalBias = .04; scene.add(light, light.target);
  const hemi = new THREE.HemisphereLight("#fff", "#6b7a48", 1); scene.add(hemi); scene.fog = new THREE.Fog("#fff", 2200, 8400);

  const SKY = {
    day: { top: "#1f78d1", low: "#c9e4f0", fog: "#bfdcea", sun: "#fff1d6", p: 2.7, dir: [.5, .75, .4], hemi: 2, glare: "#fff0c4", night: 0, water: "#17708f", cloud: "#ffffff", stars: 0 },
    evening: { top: "#3b56a6", low: "#ffae73", fog: "#e9ab86", sun: "#ffa05c", p: 2.6, dir: [-.86, .24, .35], hemi: 1.3, glare: "#ff9a4a", night: .55, water: "#3d5f86", cloud: "#ffc7a6", stars: .15 },
    night: { top: "#060d26", low: "#1d3158", fog: "#14223f", sun: "#a9c0ff", p: .75, dir: [.4, .7, -.5], hemi: .95, glare: "#51659a", night: 1, water: "#0c2440", cloud: "#3a4a6e", stars: 1 }
  };
  let sky = SKY.day, cloudOn = true;
  function setSky(name, cloudy, pmrem) {
    sky = SKY[name]; cloudOn = cloudy; const u = dome.material.uniforms, d = new THREE.Vector3(...sky.dir).normalize();
    u.top.value.set(sky.top); u.low.value.set(sky.low); u.sun.value.copy(d); u.glare.value.set(sky.glare); u.stars.value = sky.stars;
    light.color.set(sky.sun); light.intensity = sky.p; hemi.intensity = sky.hemi; hemi.color.set(sky.low); hemi.groundColor.set(sky.night === 1 ? "#1c2a3a" : "#7a8450"); scene.fog.color.set(sky.fog); scene.fog.near = cloudy ? 1500 : 2600; scene.fog.far = cloudy ? 7000 : 8600;
    water.material.color.set(sky.water); cloudMat.color.set(sky.cloud); night.value = sky.night; for (const m of glows) m.emissiveIntensity = sky.night * m.userData.glow; for (const p of lit) { p.visible = sky.night > 0; p.material.opacity = Math.min(1, sky.night + .2); }
    const es = new THREE.Scene(), dm = dome.clone(); dm.scale.setScalar(.01); dm.position.set(0, 0, 0); es.add(dm, new THREE.Mesh(new THREE.CircleGeometry(80, 32).rotateX(-Math.PI / 2).translate(0, -4, 0), new THREE.MeshBasicMaterial({ color: sky.water })));
    scene.environment?.dispose?.(); scene.environment = pmrem.fromScene(es, .02).texture;
  }
  function update(cam, focus, time) {
    scatter(focus.x, focus.z); dome.position.copy(cam.position); dome.material.uniforms.time.value = time; dome.material.uniforms.aurora.value = sky.night === 1 ? ss(-focus.z, 1500, 8000) : 0;
    water.position.set(Math.round(focus.x / (22000 / 74)) * (22000 / 74), 0, Math.round(focus.z / (22000 / 74)) * (22000 / 74)); wave.offset.set(time * .006, time * .009);
    light.target.position.copy(focus); light.position.copy(focus).addScaledVector(dome.material.uniforms.sun.value, 60);
    for (const c of chunks) { const b = c.geometry.boundingSphere; c.visible = !b || Math.hypot(b.center.x - cam.position.x, b.center.z - cam.position.z) < scene.fog.far + b.radius; }
    cities.forEach((c, i) => { c.visible = Math.hypot(TOWNS[i].x - cam.position.x, TOWNS[i].z - cam.position.z) < scene.fog.far + 1500; }); for (const a of AIRPORTS) a.mesh.visible = Math.hypot(a.x - cam.position.x, a.z - cam.position.z) < scene.fog.far + 800;
    clouds.visible = true; clouds.count = cloudOn ? NC : 40; o.quaternion.copy(cam.quaternion);
    for (let i = 0; i < clouds.count; i++) { const c = cd[i], w = v => ((v % 11000) + 16500) % 11000 - 5500; o.position.set(cam.position.x + w(c[0] + time * 6 - cam.position.x), c[1] + (cloudOn ? 0 : 250), cam.position.z + w(c[2] - cam.position.z)); o.scale.set(c[3], c[3] * .55, 1); o.updateMatrix(); clouds.setMatrixAt(i, o.matrix); } clouds.instanceMatrix.needsUpdate = true;
  }

  /* karta: en bild av hela landet */
  const map = document.createElement("canvas"); map.width = NX + 1; map.height = NZ + 1; { const g = map.getContext("2d"), I = g.createImageData(NX + 1, NZ + 1); for (let k = 0; k < H.length; k++) { const h = H[k], s = clamp(.86 + (H[k] - (H[k - NX - 2] || 0)) * .012, .6, 1.2), c = h < 0 ? [52, 122, 150] : URBAN[k] > .4 ? [214, 92, 60] : h > 330 ? [238 * s, 242 * s, 244 * s] : h > 170 ? [168 * s, 170 * s, 140 * s] : [122 * s, 170 * s, 92 * s]; I.data.set([...c, 255], k * 4); } g.putImageData(I, 0, 0); }
  const toMap = (x, z) => [(x - X0) / CELL, (z - Z0) / CELL];
  progress(1);
  return { scene, setSky, update, map, toMap, MAPCELL: CELL, treeCount: () => trees.count };
}
