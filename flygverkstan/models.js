/* Flygverkstan — alla flygplansdelar byggs i kod. Nosen pekar mot +X, vingarna ligger längs Z. */
import * as THREE from "three";
import { COLORS } from "./data.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = THREE.MathUtils.lerp;

/* ── Modellernas mått ─────────────────────────────────────────────── */
export const GEO = [
  { // Myggan
    profile: [[-2.6, .05], [-2.45, .1], [-1.6, .25], [-.6, .42], [.3, .5], [1, .5], [1.36, .46]], open: true,
    up: .2, wing: { x: .4, y: -.2, root: 1.15, tip: .85, half: 2.6, sweep: .08, dih: .1 },
    tail: { x: -2.15, root: .75, tip: .5, half: .95, fin: .95 },
    engines: [[1.36, 0, 0]], es: 1, pr: .95, cx: -.12, gear: { x: .72, z: .72, third: -2.3 }, ground: -1.35, fit: 2.75
  },
  { // Albatrossen
    profile: [[-3.6, .07], [-3.4, .16], [-2.2, .4], [-.8, .6], [.4, .64], [1.5, .62], [2.2, .47], [2.6, .24], [2.74, .01]],
    up: .34, wing: { x: .3, y: .44, root: 1.35, tip: .8, half: 4, sweep: .2, dih: .12 },
    tail: { x: -3.05, root: 1.05, tip: .6, half: 1.5, fin: 1.35 },
    engines: [[.95, .42, 1.65], [.95, .42, -1.65]], es: .72, pr: .82, cx: 1.72, gear: { x: -.05, z: .85, third: 1.9 }, ground: -1.4, fit: 3.8
  },
  { // Stormfågeln
    profile: [[-3.9, .08], [-3.6, .18], [-2.6, .4], [-1, .58], [1.5, .58], [2.5, .43], [3.2, .17], [3.42, .01]],
    up: .3, wing: { x: .1, y: -.3, root: 1.8, tip: .65, half: 3.6, sweep: 1.35, dih: .3 },
    tail: { x: -3.35, root: 1.1, tip: .7, half: 1.3, fin: 1.35 },
    engines: [[-1.75, .34, 1.02], [-1.75, .34, -1.02]], es: .72, pr: .5, cx: 2.12, gear: { x: -.35, z: .85, third: 2.2 }, ground: -1.3, fit: 3.8
  }
];

const curves = GEO.map(g => new THREE.SplineCurve(g.profile.map(p => new THREE.Vector2(...p))));
const samples = curves.map(c => c.getPoints(48));
const radiusAt = (m, x) => {
  const p = samples[m];
  for (let i = 1; i < p.length; i++) if (p[i].x >= x) return lerp(p[i - 1].y, p[i].y, (x - p[i - 1].x) / (p[i].x - p[i - 1].x || 1));
  return p[p.length - 1].y;
};
const upAt = (m, x) => { const t = THREE.MathUtils.clamp((-x - .4) / 2.4, 0, 1); return GEO[m].up * t * t; };

/* ── Texturer och material ────────────────────────────────────────── */
function canvasTex(w, h, draw, color) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const bumps = [
  canvasTex(256, 512, (g, w, h) => { // duk spänd över spryglar
    for (let i = 0; i < 16; i++) {
      const y = i * h / 16, gr = g.createLinearGradient(0, y, 0, y + h / 16);
      gr.addColorStop(0, "#fff"); gr.addColorStop(.12, "#999"); gr.addColorStop(.5, "#777"); gr.addColorStop(.88, "#999"); gr.addColorStop(1, "#fff");
      g.fillStyle = gr; g.fillRect(0, y, w, h / 16);
    }
  }),
  canvasTex(512, 512, (g, w, h) => { // nitad plåt
    g.fillStyle = "#aaa"; g.fillRect(0, 0, w, h); g.strokeStyle = "#444"; g.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const y = i * h / 8 + 6; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
      const x = i * w / 8 + 6; if (i % 2) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      g.fillStyle = "#eee"; for (let j = 0; j < 40; j++) { g.beginPath(); g.arc(j * w / 40, y + 8, 1.7, 0, 7); g.fill(); }
    }
  }),
  null
];

const std = (color, roughness, metalness = 0, extra) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
export const M = {
  steel: std("#b9bec2", .28, .95), dark: std("#2b2f31", .5, .6), black: std("#0d0f10", .8),
  brass: std("#d3a24a", .28, .95), rubber: std("#1c1c1d", .85), wood: std("#8d5226", .42),
  leather: std("#6a3a20", .6), comp: std("#24282b", .32, .2), yellow: std("#f2b81b", .5), hot: std("#8b6a55", .35, .9),
  glass: new THREE.MeshPhysicalMaterial({ color: "#9cc4cf", roughness: .04, transparent: true, opacity: .42, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false }),
  pane: std("#132b36", .06, .3, { envMapIntensity: 1.6 }),
  blur: new THREE.MeshBasicMaterial({ color: "#d9dcd6", transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false })
};
// Omålade delar har glada färger, en per nivå, så att planet är ett lapptäcke tills det lackas.
const RAW = {
  body: ["#ffc21f", "#3fbf4a", "#ff4796"], wing: ["#12aec6", "#2b6be0", "#8a45d1"], fin: ["#ff7415", "#ff4796", "#16b89a"],
  cowl: ["#e62e2a", "#e62e2a", "#ff8a12"], plain: ["#ffd21f", "#ffd21f", "#ffd21f"], can: ["#ffc21f", "#ffc21f", "#ffc21f"]
};
const RAW_FINISH = [{ roughness: .75 }, { roughness: .34, metalness: .45 }, { roughness: .28, clearcoat: 1, clearcoatRoughness: .06 }];
const skins = new Map();
function skin(role, tier, paint) {
  const key = role + tier + (paint ? paint.color + paint.tier : "");
  if (skins.has(key)) return skins.get(key);
  const o = { envMapIntensity: .75, bumpMap: bumps[tier], bumpScale: tier === 0 ? 1.2 : .6 };
  if (!paint) Object.assign(o, RAW_FINISH[tier], { color: RAW[role][tier] });
  else {
    const { hex, a, b, trim } = COLORS.find(c => c.id === paint.color);
    Object.assign(o, [{ roughness: .72 }, { roughness: .32, clearcoat: 1, clearcoatRoughness: .06 }, { roughness: .34, metalness: .55, clearcoat: 1, clearcoatRoughness: .05 }][paint.tier]);
    if (role === "can") o.color = hex;
    else if (role === "cowl") o.color = a;
    else if (role === "plain") o.color = b;
    else o.map = canvasTex(256, 256, (g, w, h) => {
      const band = (c, y, d) => { g.fillStyle = c; g.fillRect(0, h * y, w, h * d + 1); }; // y räknas från vingspets eller nos
      band(hex, 0, 1);
      if (role === "body") {
        band(trim, .79, .02); band(a, .81, .06); band(trim, .87, .02); band(b, .89, .11);
        for (const u of [0, .5, 1]) {
          g.fillStyle = trim; g.fillRect((u - .05) * w, 0, .1 * w, h * .8);
          g.fillStyle = a; g.fillRect((u - .035) * w, 0, .035 * w, h * .8); g.fillStyle = b; g.fillRect(u * w, 0, .035 * w, h * .8);
        }
      } else if (role === "wing") { band(a, 0, .17); band(trim, .17, .03); band(b, .2, .09); band(trim, .29, .03); }
      else { band(a, 0, .34); band(trim, .34, .06); band(b, .4, .16); band(trim, .56, .06); }
    }, true);
  }
  const m = new THREE.MeshPhysicalMaterial(o);
  skins.set(key, m);
  return m;
}
export function applyPaint(root, paint) {
  root.traverse(o => { if (o.userData.skin) o.material = skin(o.userData.skin, o.userData.tier, paint); });
}

/* ── Byggklossar ──────────────────────────────────────────────────── */
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
function skinMesh(geo, role, tier) { const m = new THREE.Mesh(geo, skin(role, tier)); m.userData = { skin: role, tier }; return m; }
const cyl = (r1, r2, h, n = 24, open = false) => new THREE.CylinderGeometry(r1, r2, h, n, 1, open);
const alongX = geo => geo.rotateZ(-Math.PI / 2);
function lathe(points, n = 40) { return alongX(new THREE.LatheGeometry(points.map(p => new THREE.Vector2(Math.max(p[1], .0001), p[0])), n)); }
function rod(a, b, r, mat) {
  const d = b.clone().sub(a), m = mesh(cyl(r, r, d.length(), 10), mat);
  m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m;
}
// Vingprofil dragen längs Z. side = +1 / -1.
function loft({ root, tip, half, sweep = 0, dih = 0, thick = .13, side = 1, round = .1 }) {
  const n = 18, k = 28, pos = [], uv = [], idx = [];
  for (let j = 0; j <= n; j++) {
    const t = 1 - Math.pow(1 - j / n, 1.5), c0 = lerp(root, tip, t);
    const e = Math.max(0, (t - (1 - round)) / round), c = c0 * Math.sqrt(Math.max(.002, 1 - e * e));
    for (let i = 0; i <= k; i++) {
      const a = i / k * Math.PI * 2, x = .5 * (1 + Math.cos(a));
      const y = 5 * thick * (.2969 * Math.sqrt(x) - .126 * x - .3516 * x * x + .2843 * x ** 3 - .1036 * x ** 4) * (a < Math.PI ? 1 : -1);
      pos.push(root / 2 - t * sweep - (c0 - c) / 2 - x * c, y * c + t * dih, side * t * half);
      uv.push(i / k, t);
      if (j < n && i < k) { const p = j * (k + 1) + i, q = p + k + 1; side > 0 ? idx.push(p, q, p + 1, q, q + 1, p + 1) : idx.push(p, p + 1, q, q, p + 1, q + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Slår ihop fasta nät per material: få ritanrop även på telefon.
export function merge(group) {
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert(), sets = new Map(), out = new THREE.Group();
  group.traverse(o => {
    if (!o.isMesh) return;
    const key = o.userData.skin ? o.userData.skin + o.userData.tier : o.material.uuid;
    if (!sets.has(key)) sets.set(key, { mat: o.material, data: o.userData, geos: [] });
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    sets.get(key).geos.push(g.applyMatrix4(inv.clone().multiply(o.matrixWorld)));
  });
  for (const { mat, data, geos } of sets.values()) {
    const g = new THREE.BufferGeometry();
    for (const [name, size] of [["position", 3], ["normal", 3], ["uv", 2]]) {
      const arr = new Float32Array(geos.reduce((n, x) => n + x.attributes.position.count * size, 0)); let at = 0;
      for (const x of geos) { arr.set(x.attributes[name].array, at); at += x.attributes.position.count * size; }
      g.setAttribute(name, new THREE.BufferAttribute(arr, size));
    }
    const m = new THREE.Mesh(g, mat); m.userData = { ...data }; m.castShadow = m.receiveShadow = !mat.transparent; out.add(m);
  }
  return out;
}

/* ── Delarna ──────────────────────────────────────────────────────── */
const BUILD = {
  body(m, t) {
    const g = new THREE.Group(), s = samples[m].map(p => [p.x, p.y]);
    if (GEO[m].open) s.push([GEO[m].profile.at(-1)[0] + .005, .001]);
    const geo = lathe(s, 56), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i), p.getY(i) * 1.06 + upAt(m, p.getX(i)), p.getZ(i) * .94);
    g.add(skinMesh(geo, "body", t));
    return g;
  },
  wing(m, t) {
    const g = new THREE.Group(), w = GEO[m].wing;
    const o = { root: w.root, tip: w.tip * [1, .9, .62][t], half: w.half * [1, 1.04, 1.16][t], sweep: w.sweep + [0, .05, .16][t], dih: w.dih, thick: [.15, .13, .1][t], round: [.2, .07, .05][t] };
    for (const side of [1, -1]) {
      const a = skinMesh(loft({ ...o, side }), "wing", t); a.position.set(w.x, w.y, 0); g.add(a);
      if (t === 2) { // vingspets
        const l = skinMesh(loft({ root: o.tip * .9, tip: o.tip * .4, half: .5, sweep: .3, thick: .08, side }), "plain", t);
        l.rotation.x = -side * 1.25; l.position.set(w.x + w.root / 2 - o.sweep - o.tip / 2, w.y + o.dih, side * o.half * .975); g.add(l);
      }
      if (t === 0 && m === 0) { // dubbeldäckare
        const u = skinMesh(loft({ ...o, dih: .06, side }), "wing", t); u.position.set(w.x + .12, .98, 0); g.add(u);
        for (const dx of [.28, -.3]) {
          g.add(rod(V(w.x + dx, w.y + .06, side * 1.8), V(w.x + dx + .12, 1, side * 1.8), .022, M.wood));
          g.add(rod(V(w.x + dx, .3, side * .3), V(w.x + dx + .12, .98, side * .42), .022, M.wood));
        }
        g.add(rod(V(w.x, w.y + .05, side * .7), V(w.x + .1, 1, side * 1.8), .006, M.steel), rod(V(w.x + .1, .98, side * .5), V(w.x, w.y + .08, side * 1.8), .006, M.steel));
      } else if (t === 0 && m === 1) g.add(rod(V(w.x, -.35, side * .45), V(w.x, w.y + .02, side * 1.95), .035, M.steel));
    }
    return g;
  },
  tail(m, t) {
    const g = new THREE.Group(), a = GEO[m].tail, y = upAt(m, a.x), high = t === 2 || m === 2;
    const f = skinMesh(loft({ root: a.root * 1.15, tip: a.tip, half: a.fin, sweep: [.25, .5, .6][t], thick: .09, round: [.45, .1, .05][t] }), "fin", t);
    f.rotation.x = -Math.PI / 2; f.position.set(a.x, y + radiusAt(m, a.x) * .5, 0); g.add(f);
    for (const side of [1, -1]) {
      const h = skinMesh(loft({ root: a.root * (high ? .75 : 1), tip: a.tip * .85, half: a.half, sweep: [.15, .3, .35][t], thick: .09, round: [.4, .1, .05][t], side }), "fin", t);
      h.position.set(a.x - (high ? .32 + t * .1 : 0), high ? y + radiusAt(m, a.x) * .5 + a.fin * .93 : y + .02, 0); g.add(h);
    }
    return g;
  },
  engine(m, t) {
    const g = new THREE.Group();
    for (const [x, y, z] of GEO[m].engines) {
      const e = new THREE.Group(); e.position.set(x, y, z); e.scale.setScalar(GEO[m].es);
      if (t === 0) {
        e.add(mesh(alongX(cyl(.3, .4, .3)), M.dark, .12), mesh(alongX(cyl(.15, .2, .3)), M.steel, .42));
        for (let i = 0; i < 7; i++) {
          const c = new THREE.Group(); c.rotation.x = i / 7 * Math.PI * 2; c.position.x = .33;
          c.add(mesh(cyl(.075, .085, .3, 14), M.dark, 0, .29));
          for (let j = 0; j < 5; j++) c.add(mesh(cyl(.105, .105, .014, 16), M.steel, 0, .21 + j * .045));
          c.add(mesh(cyl(.012, .012, .3, 6), M.brass, .1, .27)); e.add(c);
        }
        e.add(skinMesh(lathe([[-.02, .44], [.1, .5], [.3, .52], [.44, .5], [.47, .47], [.44, .455], [.1, .45]]), "cowl", 1));
      } else if (t === 1) {
        e.add(skinMesh(lathe([[-.02, .47], [.3, .46], [.62, .34], [.72, .22], [.72, .001]]), "cowl", 1));
        for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const p = mesh(cyl(.03, .036, .2, 10), M.hot, .08 + i * .085, .2 - i * .012, s * (.45 - i * .02)); p.rotation.set(s * 1.1, 0, .5); e.add(p); }
        e.add(mesh(new THREE.BoxGeometry(.34, .12, .2), M.dark, .25, -.46));
      } else if (t === 2) {
        e.add(skinMesh(lathe([[-.02, .47], [.2, .43], [.5, .3], [.72, .2], [.72, .001]]), "cowl", 2));
        for (const s of [1, -1]) { const p = mesh(cyl(.075, .085, .34, 18), M.hot, .2, .08, s * .45); p.rotation.set(s * .5, 0, 1.2); e.add(p); }
        const i = mesh(alongX(cyl(.13, .16, .4, 24)), M.steel, .42, -.3), h = mesh(alongX(cyl(.1, .1, .02, 24)), M.black, .63, -.3); e.add(i, h);
      } else {
        e.add(skinMesh(lathe([[-.02, .47], [.25, .5], [.6, .47]]), "cowl", 2));
        e.add(mesh(lathe([[.6, .47], [.7, .44], [.73, .41], [.7, .385], [.58, .375]]), M.steel), mesh(lathe([[.6, .378], [.2, .37], [.18, .001]].reverse()), M.dark));
      }
      if (!GEO[m].open) { // gondol bakom motorn
        e.add(skinMesh(lathe(t === 3 ? [[-1.05, .3], [-.6, .43], [-.02, .47]] : [[-1.25, .02], [-1, .2], [-.5, .42], [-.02, .47]]), "cowl", 1));
        if (t === 3) e.add(mesh(lathe([[-1.35, .01], [-1.05, .17], [-.9, .17]]), M.hot), mesh(lathe([[-1.05, .295], [-.8, .28], [-.79, .01]].reverse()), M.black));
        if (m === 2) { const p = skinMesh(new THREE.BoxGeometry(.9, .09, .9), "cowl", 1); p.position.set(-.45, -.02, -Math.sign(z) * .62); e.add(p); }
      }
      g.add(e);
    }
    return g;
  },
  prop(m, t) {
    const g = new THREE.Group(), n = [2, 3, 4, 18][t], R = t === 3 ? .36 * GEO[m].es : GEO[m].pr, mat = [M.wood, M.steel, M.comp, M.steel][t];
    g.userData.rotors = [];
    for (const [x, y, z] of GEO[m].engines) {
      const st = new THREE.Group(), k = GEO[m].es;
      for (let i = 0; i < n; i++) {
        const b = new THREE.Group(); b.rotation.x = i / n * Math.PI * 2;
        const c = t === 3 ? .1 * k : [.17, .15, .14][t] * (m ? .85 : 1), bl = mesh(loft({ root: c * .8, tip: c, half: R, thick: .1, round: t === 3 ? .02 : .15 }), mat); bl.rotation.z = 1.05; b.add(bl);
        if (t < 3) { const tip = mesh(loft({ root: c * 1.02, tip: c * 1.02, half: R * .13, thick: .14, round: .9 }), t === 0 ? M.brass : M.yellow); tip.rotation.z = 1.05; tip.position.z = R * .88; b.add(tip); }
        st.add(b);
      }
      const h = (t === 3 ? .13 : .17) * k; st.add(mesh(lathe([[-.05 * k, h], [.04 * k, h], [.16 * k, h * .75], [.24 * k, h * .35], [.26 * k, .001]], 32), [M.brass, M.steel, M.yellow, M.dark][t]));
      const r = merge(st); r.position.set(x + (t === 3 ? .5 : .74) * k, y, z);
      if (t < 3) { const d = mesh(new THREE.CircleGeometry(R, 48).rotateY(Math.PI / 2), M.blur); d.visible = false; d.name = "blur"; r.add(d); }
      g.add(r); g.userData.rotors.push(r);
    }
    g.userData.merged = true;
    return g;
  },
  gear(m, t) {
    const g = new THREE.Group(), a = GEO[m].gear, wr = [.24, .27, .22][t], y = GEO[m].ground + wr;
    const wheel = (x, yy, z, r) => { const w = new THREE.Group(); w.position.set(x, yy, z); w.add(mesh(new THREE.TorusGeometry(r * .7, r * .3, 16, 32), M.rubber)); const h = mesh(cyl(r * .55, r * .55, r * .4, 24), [M.brass, M.steel, M.steel][t]); h.rotation.x = Math.PI / 2; w.add(h); g.add(w); };
    const top = -radiusAt(m, a.x) * .62;
    for (const s of [1, -1]) {
      const p = V(a.x, top, s * radiusAt(m, a.x) * .72), q = V(a.x, y, s * (a.z - .1));
      const f = mesh(new THREE.BoxGeometry(.34, .14, .1), M.steel, p.x, p.y, p.z + s * .02); f.rotation.x = s * .5; g.add(f);
      if (t === 0) g.add(rod(p.clone().add(V(.14, 0, 0)), q, .028, M.dark), rod(p.clone().add(V(-.14, 0, 0)), q, .028, M.dark), rod(q, V(a.x, y, s * a.z), .035, M.steel));
      else {
        g.add(rod(p, q, t === 1 ? .04 : .05, M.steel), rod(q, V(a.x, y, s * a.z), .04, M.steel));
        if (t === 1) for (let i = 0; i < 6; i++) { const c = mesh(new THREE.TorusGeometry(.075, .016, 8, 20), M.yellow); c.position.lerpVectors(p, q, .25 + i * .08); c.quaternion.setFromUnitVectors(V(0, 0, 1), q.clone().sub(p).normalize()); g.add(c); }
        else { const d = skinMesh(new THREE.BoxGeometry(.32, .4, .02), "plain", 1); d.position.lerpVectors(p, q, .5); d.position.z += s * .07; d.rotation.x = -s * .35; g.add(d); }
      }
      wheel(a.x, y, s * a.z, wr);
    }
    const tr = m === 0 ? .1 : wr * .8, ty = m === 0 ? -.34 : GEO[m].ground + tr;
    g.add(rod(V(a.third + .06, upAt(m, a.third) - radiusAt(m, a.third) * .5, 0), V(a.third, ty, 0), m ? .045 : .022, M.steel));
    if (m === 0) wheel(a.third, ty, 0, tr); else for (const s of [1, -1]) wheel(a.third, ty, s * .09, tr);
    return g;
  },
  cockpit(m, t) {
    const g = new THREE.Group(), x = GEO[m].cx, r = radiusAt(m, x) * 1.06;
    const dome = (rx, ry, rz, dx, y, mat, frames) => {
      const d = mesh(new THREE.SphereGeometry(1, 40, 24), mat, x + dx, y); d.scale.set(rx, ry, rz); g.add(d);
      for (const f of frames) { const k = Math.sqrt(1 - f * f), a = mesh(new THREE.TorusGeometry(1, .035, 8, 40), M.steel, x + dx + f * rx, y); a.rotation.y = Math.PI / 2; a.scale.set(rz * k * 1.01, ry * k * 1.01, .5); g.add(a); }
    };
    if (m === 0) {
      const rim = mesh(new THREE.TorusGeometry(.24, .045, 12, 40), M.leather, x, r - .05); rim.rotation.x = Math.PI / 2; rim.scale.set(1.35, .95, 1); g.add(rim);
      const hole = mesh(cyl(.24, .24, .03, 32), M.black, x, r - .05); hole.scale.set(1.35, 1, .95); g.add(hole);
      g.add(mesh(new THREE.BoxGeometry(.1, .3, .26), M.leather, x - .2, r + .06));
      if (t === 0) {
        const w = mesh(new THREE.CylinderGeometry(.24, .28, .22, 24, 1, true, Math.PI / 2 - 1, 2), M.glass, x + .12, r + .06); g.add(w);
        const e = mesh(new THREE.TorusGeometry(.24, .012, 8, 24, 2), M.brass, x + .12, r + .17); e.rotation.set(Math.PI / 2, 0, -1); g.add(e);
      } else dome([0, .56, .82][t], [0, .36, .42][t], [0, .29, .32][t], t === 2 ? -.06 : 0, r - .06, M.glass, t === 1 ? [-.45, .1, .55] : [.45]);
    } else {
      dome([.5, .56, .7][t], [.26, .29, .33][t], [.34, .38, .41][t], 0, r - .1, M.pane, [[-.3, .2, .6], [-.1, .5], [.35]][t]);
      const n = [3, 5, 7][t], wr = [.1, .115, .13][t], y = .13, x0 = m === 1 ? -1.5 : -1, x1 = m === 1 ? .95 : 1.3;
      for (let i = 0; i < n; i++) for (const s of [1, -1]) {
        const wx = lerp(x0, x1, i / (n - 1)), rr = radiusAt(m, wx), z = s * Math.sqrt(rr * rr - y * y) * .94;
        const p = mesh(new THREE.SphereGeometry(wr, 20, 14), M.pane, wx, y + upAt(m, wx), z); p.scale.set(.85, 1.15, .22);
        const f = mesh(new THREE.TorusGeometry(wr, .014, 8, 24), M.steel, wx, y + upAt(m, wx), z); f.scale.set(.85, 1.15, 1); g.add(p, f);
      }
    }
    return g;
  }
};

export function buildPart(slot, m, t) {
  if (slot === "paint") {
    const g = new THREE.Group(), c = mesh(cyl(.4, .4, .9, 40), M.steel);
    const l = skinMesh(cyl(.41, .41, .55, 40), "can", 1); g.add(c, l, mesh(new THREE.TorusGeometry(.39, .03, 10, 40).rotateX(Math.PI / 2), M.steel, 0, .45));
    return merge(g);
  }
  const g = BUILD[slot](m, t);
  if (g.userData.merged) return g;
  return merge(g);
}

/* ── Bultar: punkt inne i delen + riktning utåt (även kamerans riktning) ─ */
export function boltSpecs(slot, m) {
  const G = GEO[m], w = G.wing, out = [], add = (p, d, len = .7) => out.push({ p: V(...p), d: V(...d).normalize(), len });
  if (slot === "body") for (const s of [1, -1]) add([.55, -.08, 0], [.25, .3, s], 1.6);
  if (slot === "wing") { const z = radiusAt(m, w.x) + .28; add([w.x + .25, w.y, z], [.9, .75, .6]); add([w.x - .2, w.y, z], [-.9, .75, .6]); add([w.x - .2, w.y, -z], [-.9, .75, -.6]); add([w.x + .25, w.y, -z], [.9, .75, -.6]); }
  if (slot === "tail") for (const s of [1, -1]) add([G.tail.x, upAt(m, G.tail.x) + radiusAt(m, G.tail.x) * .5 + .16, 0], [-.35, .35, s]);
  if (slot === "engine") {
    if (m === 0) { add([1.6, 0, 0], [.35, .5, 1], 1.2); add([1.6, 0, 0], [.35, 1, .1], 1.2); add([1.6, 0, 0], [.35, .5, -1], 1.2); }
    else for (const [x, y, z] of G.engines) { const s = Math.sign(z); add([x + .15, y, z], [.5, .45, s]); add([x + .15, y, z], [.5, 1, s * .1]); }
  }
  if (slot === "prop") for (const [x, y, z] of G.engines) add([x + .7 * G.es, y, z], [1, .22, .3 * (Math.sign(z) || 1)]);
  if (slot === "gear") for (const s of [1, -1]) add([G.gear.x, -radiusAt(m, G.gear.x) * .62, s * radiusAt(m, G.gear.x) * .68], [.4, .1, s]);
  if (slot === "cockpit") for (const s of [1, -1]) add([G.cx - .05, radiusAt(m, G.cx) * 1.06 - .06, 0], m ? [.2, .25, s] : [-.8, .5, s * .7]);
  return out;
}
export const boltCount = (slot, m) => boltSpecs(slot, m).length;

const boltHead = cyl(.052, .052, .045, 6), washer = cyl(.075, .075, .014, 24);
export function makeBolt() {
  const g = new THREE.Group(), h = mesh(boltHead, M.brass, 0, .035); h.name = "head";
  g.add(mesh(washer, M.steel, 0, .007), h); return g;
}
const ray = new THREE.Raycaster();
// Lägger bulten på delens faktiska yta. root måste ligga i origo när detta körs.
export function placeBolt(bolt, spec, part) {
  part.updateMatrixWorld(true);
  ray.set(spec.p.clone().addScaledVector(spec.d, spec.len), spec.d.clone().negate()); ray.far = spec.len;
  const hit = ray.intersectObject(part, true).find(h => h.object.visible && h.object.name !== "blur");
  const n = hit ? hit.face.normal.clone() : spec.d.clone();
  if (n.dot(spec.d) < 0) n.negate();
  bolt.position.copy(hit ? hit.point : spec.p); bolt.quaternion.setFromUnitVectors(V(0, 1, 0), n);
}
