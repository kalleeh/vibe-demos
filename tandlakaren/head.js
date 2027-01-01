// Patient head + body. Everything is in MOUTH SPACE (1 unit = 1 cm, origin between the arches,
// +Z out of the mouth, +Y towards the upper jaw).
//
// The face is one mesh of concentric rings around the mouth: cheek lining -> lip roll -> face -> back of
// the skull. Every ring vertex is ray-cast onto a signed-distance head twice (jaw shut, jaw dropped), so
// opening the mouth is a blend between two proper faces and the lip edge is always a clean loop.
import * as THREE from "three";

const { sin, cos, abs, max, min, exp, PI, sqrt, hypot, sign, pow } = Math;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const gauss = (d, s) => exp(-(d * d) / (s * s));

// The face is modelled with the lips at y = DY and then lowered by DY, which puts the bite plane at y = 0.
const DY = .5;
// Lip opening in face coordinates. Shut lips meet at shutY; fully open they span y ± halfH.
const MOUTH = { halfW: 2.6, halfH: 2.8, y: -.57, shutHalfW: 2.45, shutY: .66 };

// ------------------------------------------------------------------ geometry helpers (also used by clinic.js)

/** Merge [{ geo, color, pos?, rot?, scale?, matrix? }] into one vertex-coloured geometry. */
export function mergeColored(parts) {
  let nv = 0, ni = 0;
  for (const p of parts) { nv += p.geo.attributes.position.count; ni += p.geo.index ? p.geo.index.count : p.geo.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint32Array(ni);
  const m = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3(), c = new THREE.Color();
  const q = new THREE.Quaternion(), e = new THREE.Euler();
  let vo = 0, io = 0;
  for (const p of parts) {
    const g = p.geo, P = g.attributes.position, N = g.attributes.normal, C = p.color ? null : g.attributes.color;
    if (p.matrix) m.copy(p.matrix);
    else {
      const s = p.scale ?? 1;
      m.compose(new THREE.Vector3(...(p.pos || [0, 0, 0])), q.setFromEuler(e.set(...(p.rot || [0, 0, 0]))), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
    }
    nm.getNormalMatrix(m);
    const flip = m.determinant() < 0;
    c.set(p.color ?? "#fff");
    for (let i = 0; i < P.count; i++) {
      const k = (vo + i) * 3;
      v.fromBufferAttribute(P, i).applyMatrix4(m); pos[k] = v.x; pos[k + 1] = v.y; pos[k + 2] = v.z;
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor[k] = v.x; nor[k + 1] = v.y; nor[k + 2] = v.z;
      col[k] = C ? C.getX(i) : c.r; col[k + 1] = C ? C.getY(i) : c.g; col[k + 2] = C ? C.getZ(i) : c.b;
    }
    const n = g.index ? g.index.count : P.count;
    for (let i = 0; i < n; i += 3) for (let k = 0; k < 3; k++) {
      const j = i + (flip ? 2 - k : k);
      idx[io + i + k] = vo + (g.index ? g.index.getX(j) : j);
    }
    vo += P.count; io += n;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  out.setAttribute("color", new THREE.BufferAttribute(col, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

/** Surface grid: fn(u, v) -> [x, y, z], u wraps when `wrap`. Outward normal = du x dv. */
export function grid(nu, nv, fn, wrap = true) {
  const cols = wrap ? nu : nu + 1, pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i < cols; i++) { pos.push(...fn(i / nu, j / nv)); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * cols + i, b = j * cols + (i + 1) % cols, c = a + cols, d = b + cols;
    idx.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Tube through points with a radius per point ([r] or [r, r2] for a flattened section), rounded ends. */
export function limb(points, radii, radial = 12, steps = 16) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, "centripetal");
  const T = new THREE.Vector3(), P = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3();
  const ref = new THREE.Vector3(0, 0, 1);
  const n = radii.length - 1;
  return grid(radial, steps, (u, v) => {
    const k = (1 - cos(v * PI)) / 2, vv = lerp(v, k, .5);
    curve.getPoint(vv, P); curve.getTangent(vv, T);
    A.crossVectors(ref, T); if (A.lengthSq() < .01) A.set(1, 0, 0); A.normalize(); B.crossVectors(T, A);
    const f = vv * n, i = min(n - 1, f | 0), t = f - i, r0 = [].concat(radii[i]), r1 = [].concat(radii[i + 1]);
    const cap = sqrt(max(0, 1 - pow(abs(2 * v - 1), 14)));
    const ra = lerp(r0[0], r1[0], t) * cap, rb = lerp(r0[1] ?? r0[0], r1[1] ?? r1[0], t) * cap;
    const a = u * 2 * PI;
    P.addScaledVector(A, cos(a) * ra).addScaledVector(B, sin(a) * rb);
    return [P.x, P.y, P.z];
  });
}

/** Planar uv from the front, 1 repeat per 1.3 cm. */
function planar(g) {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / 1.3; uv[i * 2 + 1] = p.getY(i) / 1.3; }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

/** Rounded box, centred. */
export function rbox(w, h, d, r = .5, k = 2) {
  const n = 2 * k + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), P = g.attributes.position, N = g.attributes.normal;
  r = min(r, w / 2, h / 2, d / 2);
  const half = [w / 2, h / 2, d / 2];
  for (let i = 0; i < P.count; i++) {
    const inner = [], dir = [];
    for (let a = 0; a < 3; a++) {
      const s = Math.round((P.getComponent(i, a) + .5) * n);
      inner[a] = (s <= k ? -1 : 1) * (half[a] - r);
      dir[a] = s <= k ? s / k - 1 : (s - k - 1) / k;
      dir[a] = Math.tan(dir[a] * PI / 4);
    }
    const l = hypot(...dir) || 1;
    P.setXYZ(i, inner[0] + dir[0] / l * r, inner[1] + dir[1] / l * r, inner[2] + dir[2] / l * r);
    N.setXYZ(i, dir[0] / l, dir[1] / l, dir[2] / l);
  }
  return g;
}

const hash = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  const f = t => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z);
  let r = 0;
  for (let i = 0; i < 8; i++) { const a = i & 1, b = i >> 1 & 1, c = i >> 2; r += hash(X + a, Y + b, Z + c) * (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w); }
  return r;
}

// ------------------------------------------------------------------ the head as a distance field

const NOSE_LIFT = .5;                    // the nose scrunches up as the mouth opens, clearing the view of the lower molars
const HINGE = [1.4, -6.6], JAW = .53, SLIDE = .7;   // jaw hinge (y, z), full opening angle, forward glide (same as mouth.js)
const C = [0, 3.5, -8];                  // ray origin for the face rings

const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => {
  x -= cx; y -= cy; z -= cz;
  const k0 = sqrt(x * x / (rx * rx) + y * y / (ry * ry) + z * z / (rz * rz));
  const k1 = sqrt(x * x / (rx ** 4) + y * y / (ry ** 4) + z * z / (rz ** 4));
  return k1 < 1e-6 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1;
};
const capsule = (x, y, z, a, b, r) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz));
  return hypot(px - bx * h, py - by * h, pz - bz * h) - r;
};
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
const smax = (a, b, k) => -smin(-a, -b, k);

function shapeFor(look) {
  const age = look.age || "adult", w = look.faceWidth ?? 1, n = look.noseSize ?? 1;
  const s = { w, nose: n, eyeX: 3.0, eyeY: 7.1, eyeZ: -.35, eyeR: 1.46, chin: 1, cheek: 1, brow: 1, jaw: 1, ear: 1, crown: 0, sag: 0, chinUp: 0, nostrilX: .62 };
  if (age === "child") Object.assign(s, { nose: n * .68, eyeX: 3.15, eyeY: 6.5, eyeZ: -.5, eyeR: 1.68, chin: .74, cheek: 1.18, brow: .4, jaw: .93, ear: .92, crown: .3 });
  if (age === "old") Object.assign(s, { nose: n * 1.1, eyeR: 1.42, chin: 1.05, cheek: .86, brow: 1.25, jaw: 1.02, ear: 1.22, sag: 1 });
  return Object.assign(s, look.shape);
}

function makeField(S) {
  const nz = S.nose, w = S.w;
  return (x, y, z, open) => {
    x = abs(x);
    let d = ell(x, y, z, 0, 8.6 + S.crown, -8.3, 7.5 * lerp(1, w, .5), 7.7, 9.6);
    d = smin(d, ell(x, y, z, 0, 3.4, -5.4, 6.3 * w, 7.4, 7.1), 2.5);
    d = smin(d, ell(x, y, z, 0, 1.0, -1.7, 3.7, 3.1, 3.55), 2);                                    // muzzle
    d = smin(d, ell(x, y, z, 3.55 * w, 3.7 - S.sag * .9, -1.75, 2.45 * S.cheek, 2.3 * S.cheek, 2.35 * S.cheek), 2.1);  // cheeks
    // jaw: evaluated in the un-rotated jaw's own space
    const a = -open * JAW, dy = y - HINGE[0], dz = z - HINGE[1] - open * SLIDE, ca = cos(a), sa = sin(a);
    const jy = dy * ca - dz * sa + HINGE[0], jz = dy * sa + dz * ca + HINGE[1];
    let j = ell(x, jy, jz, 0, -1.2 + S.chinUp / 2, -4.3, 5.3 * w * S.jaw, 4.3 * lerp(1, S.jaw, .5) - S.chinUp / 2, 5.5);
    j = smin(j, ell(x, jy, jz, 0, -3.8 + (1 - S.chin) * 1.2 + S.chinUp, -.5, 2.7 * S.chin, 1.6 * S.chin, 1.75 * S.chin), 1.6);
    if (S.sag) j = smin(j, ell(x, jy, jz, 3.9 * w, -2.3, -2.8, 1.6, 1.9, 2), 1.4);
    d = smin(d, j, 2.2);
    d = smin(d, capsule(x, y, z, [1.2, S.eyeY + 2.15, .55], [4.4 * w, S.eyeY + 1.9, -.7], .8 * S.brow), 1.3);
    // eye sockets
    d = smax(d, -ell(x, y, z, S.eyeX, S.eyeY - .1, S.eyeZ + 2.1, 2.05, 1.3, 1.75), 1.5);
    // nose
    const ny = y - open * NOSE_LIFT;
    let n = capsule(x, ny, z, [0, S.eyeY + .4, .75], [0, 4.1, 2.2 * nz + .3], .72 * lerp(1, nz, .6));
    n = smin(n, ell(x, ny, z, 0, 3.75, 1.4 + 1.75 * nz, 1.12 * nz, 1.0 * nz, 1.2 * nz), .9);
    n = smin(n, ell(x, ny, z, 1.15 * nz, 3.4, 1.1 + 1.0 * nz, .82 * nz, .72 * nz, .95 * nz), .5);
    d = smin(d, n, .9);
    // philtrum
    return smax(d, -capsule(x, y, z, [0, 2.75, 2.35], [0, 1.6, 2.4], .26), .5);
  };
}

/** March from outside towards `o` along -dir; returns the distance from o to the surface. */
function cast(field, o, dx, dy, dz, open) {
  let t = 27;
  for (let i = 0; i < 48; i++) {
    const d = field(o[0] + dx * t, o[1] + dy * t, o[2] + dz * t, open);
    t -= d * .92;
    if (abs(d) < .004) break;
    if (t < .5) return .5;
  }
  return t;
}
function normalAt(field, p, open) {
  const e = .06, [x, y, z] = p;
  const n = [field(x + e, y, z, open) - field(x - e, y, z, open), field(x, y + e, z, open) - field(x, y - e, z, open), field(x, y, z + e, open) - field(x, y, z - e, open)];
  const l = hypot(...n) || 1; return [n[0] / l, n[1] / l, n[2] / l];
}
/** Surface point seen straight from the front at (x, y). */
function front(field, x, y, open) {
  let zs = 1.6, p;
  for (let i = 0; i < 4; i++) {
    const dx = x - C[0], dy = y - C[1], dz = zs - C[2], l = hypot(dx, dy, dz), t = cast(field, C, dx / l, dy / l, dz / l, open);
    p = [C[0] + dx / l * t, C[1] + dy / l * t, C[2] + dz / l * t]; zs = p[2];
  }
  return [x, y, zs];
}

// ------------------------------------------------------------------ face rings

const N = 96;                             // vertices per ring
const LIP = [[.5, -1.0], [.16, -.72], [.03, -.36], [0, -.02], [.07, .24], [.22, .42], [.42, .5], [.62, .44], [.8, .3], [.93, .17], [1.04, .1]];
const LINING = {                          // half width, top, bottom, z
  open: [[.02, .02, .02, -8.6], [2.4, 2.3, 2.7, -8.2], [3.7, 3.7, 4.3, -6.6], [4.1, 4.2, 4.7, -3.6], [3.9, 4.1, 3.7, -.5]],
  shut: [[.02, .02, .02, -8.6], [2.4, 2.3, 1.6, -8.2], [3.7, 3.7, 2.4, -6.6], [4.0, 4.0, 2.6, -3.6], [3.3, 2.6, 1.8, -1.1]],
};
const SKIN = 42;
const RINGS = LINING.open.length + LIP.length + SKIN, LIP0 = LINING.open.length, SKIN0 = LIP0 + LIP.length;
const sgnPow = (v, p) => sign(v) * pow(abs(v), p);

function lipEdge(c, s, open) {
  if (open) return {
    x: MOUTH.halfW * sgnPow(c, .84), y: MOUTH.y + MOUTH.halfH * sgnPow(s, .84), dx: c, dy: s,
    th: s > 0 ? lerp(.36, .6 + .1 * gauss(abs(c) - .28, .2), pow(s, .8)) : lerp(.36, .74, pow(-s, .8)),
  };
  const l = hypot(c * .35, s) || 1;
  return {
    x: MOUTH.shutHalfW * c, y: MOUTH.shutY + s * .03 + .14 * c * c - .07 * gauss(c, .3), dx: c * .35 / l, dy: s / l,
    th: s > 0 ? lerp(.1, .56 + .15 * gauss(abs(c) - .24, .15), pow(s, .9)) : lerp(.1, .8, pow(-s, .85)),
  };
}

function facePose(field, open, rest) {
  const pos = new Float32Array(RINGS * N * 3);
  const put = (r, j, x, y, z) => {
    let k = (r * N + j) * 3; pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
    k = (r * N + (N * 1.5 - j) % N) * 3; pos[k] = -x; pos[k + 1] = y; pos[k + 2] = z;
  };
  // polar frame around the shut lips
  const mx = [0, MOUTH.shutY - C[1], 1.9 - C[2]], ml = hypot(...mx), m = mx.map(v => v / ml), v = [0, m[2], -m[1]];
  const th = [0]; let step = .0235;
  for (let i = 1; i <= SKIN; i++) { th.push(th[i - 1] + step); if (i > 28) step *= 1.16; }
  for (let i = 1; i <= SKIN; i++) th[i] /= th[SKIN];
  for (let j = 0; j < N; j++) {
    const a = j / N * 2 * PI, c = cos(a), s = sin(a);
    if (c < -1e-9) continue;              // the left half is mirrored
    LINING[open ? "open" : "shut"].forEach(([w, t, b, z], r) => {
      const oy = open ? MOUTH.y : MOUTH.shutY - .4;
      put(r, j, w * sgnPow(c, .85), oy + (s > 0 ? t : b) * sgnPow(s, .85), z + (r === LIP0 - 1 ? -.8 * c * c : 0));
    });
    const e = lipEdge(c, s, open);
    let last;
    LIP.forEach(([al, out], i) => {
      const f = lerp(.45, 1, clamp(e.th / .7));
      const x = e.x + e.dx * al * e.th, y = e.y + e.dy * al * e.th, p = front(field, x, y, open), n = normalAt(field, p, open);
      const o = out > 0 ? out * f * (open ? .6 : .62) : out;
      last = [p[0] + n[0] * o * .7, p[1] + n[1] * o * .7, p[2] + n[2] * o];
      put(LIP0 + i, j, ...last);
    });
    // skin: polar interpolation from the lip border to the back of the skull
    const d = [last[0] - C[0], last[1] - C[1], last[2] - C[2]], dl = hypot(...d);
    const t0 = Math.acos(clamp((d[0] * m[0] + d[1] * m[1] + d[2] * m[2]) / dl, -1, 1));
    const a0 = Math.atan2(d[1] * v[1] + d[2] * v[2], d[0]);
    let da = a - a0; while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI;
    for (let i = 1; i <= SKIN; i++) {
      const T = lerp(t0, PI - .004, th[i]), A = a0 + da * smooth(0, .3, th[i]);
      const st = sin(T), ct = cos(T), q = [cos(A) * st, m[1] * ct + v[1] * sin(A) * st, m[2] * ct + v[2] * sin(A) * st];
      if (rest) { // above the mouth the skin only bunches up: keep the nose and everything over it where it was
        const w = smooth(0, 11, i) * smooth(-.15, .5, s), k = ((SKIN0 + i - 1) * N + j) * 3, r = [0, 1, 2].map(n => rest[k + n] - C[n]), l = hypot(...r);
        for (let n = 0; n < 3; n++) q[n] = lerp(q[n], r[n] / l, w);
        const ql = hypot(...q); for (let n = 0; n < 3; n++) q[n] /= ql;
      }
      const t = cast(field, C, q[0], q[1], q[2], open) + .1 * exp(-i * .8);
      put(SKIN0 + i - 1, j, C[0] + q[0] * t, C[1] + q[1] * t, C[2] + q[2] * t);
    }
  }
  return pos;
}

const poseCache = new Map();
function poses(S) {
  const key = JSON.stringify(S);
  if (!poseCache.has(key)) {
    if (poseCache.size > 12) poseCache.delete(poseCache.keys().next().value);
    const field = makeField(S);
    const shut = facePose(field, 0); poseCache.set(key, { field, shut, open: facePose(field, 1, shut) });
  }
  return poseCache.get(key);
}

function fastNormals(pos, idx, nor) {
  nor.fill(0);
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    nor[a] += x; nor[a + 1] += y; nor[a + 2] += z; nor[b] += x; nor[b + 1] += y; nor[b + 2] += z; nor[c] += x; nor[c + 1] += y; nor[c + 2] += z;
  }
  for (let i = 0; i < nor.length; i += 3) { const l = hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
}
function ringIndex(r0, r1) {
  const idx = [];
  for (let r = r0; r < r1; r++) for (let j = 0; j < N; j++) {
    const a = r * N + j, b = a + N, d = r * N + (j + 1) % N, c = d + N;
    idx.push(a, b, c, a, c, d);
  }
  return idx;
}

// ------------------------------------------------------------------ photo faces

/** Smooth warp (thin-plate spline) that takes every `from` point to its `to` point. */
function warp(from, to) {
  const n = from.length, U = (dx, dy) => { const d = dx * dx + dy * dy; return d < 1e-9 ? 0 : d * Math.log(d); };
  const A = Array.from({ length: n + 3 }, (_, i) => Array.from({ length: n + 5 }, (_, j) => {
    if (j >= n + 3) return i < n ? to[i][j - n - 3] : 0;
    if (i < n && j < n) return U(from[i][0] - from[j][0], from[i][1] - from[j][1]) + (i === j ? .02 : 0);
    if (i >= n && j >= n) return 0;
    const q = from[min(i, j)], k = max(i, j) - n; return k ? q[k - 1] : 1;
  }));
  for (let c = 0; c < n + 3; c++) {
    let b = c; for (let i = c + 1; i < n + 3; i++) if (abs(A[i][c]) > abs(A[b][c])) b = i;
    [A[c], A[b]] = [A[b], A[c]];
    for (let i = 0; i < n + 3; i++) if (i !== c) { const f = A[i][c] / A[c][c]; for (let j = c; j < n + 5; j++) A[i][j] -= f * A[c][j]; }
  }
  const w = A.map((q, i) => [q[n + 3] / q[i], q[n + 4] / q[i]]);
  return (x, y) => [0, 1].map(k => { let v = w[n][k] + w[n + 1][k] * x + w[n + 2][k] * y; for (let i = 0; i < n; i++) v += w[i][k] * U(x - from[i][0], y - from[i][1]); return v; });
}

/** Face coordinates -> photo pixels. `m` holds the photo's landmarks, viewer's left first in every pair. */
function photoWarp(m, S, field) {
  const from = [], to = [], add = (x, y, p) => { from.push([x, y]); to.push(p); }, pair = (x, y, ps) => { add(-x, y, ps[0]); add(x, y, ps[1]); };
  const wide = y => cast(field, [0, y, -3.6], 1, 0, 0, 0);
  pair(S.eyeX, S.eyeY, m.eyes); pair(S.eyeX, S.eyeY + 2.2, m.brows); pair(S.nostrilX * S.nose, 2.75, m.nostrils); add(0, 3.7, m.noseTip);
  pair(MOUTH.shutHalfW, MOUTH.shutY + .12, m.mouth); add(0, MOUTH.shutY + .78, m.lipTop); add(0, MOUTH.shutY - .95, m.lipBottom);
  add(0, -5.3 + S.chinUp, m.chin); pair(wide(S.eyeY), S.eyeY, m.edges); pair(wide(1), 1, m.jaw);
  return warp(from, to);
}

// ------------------------------------------------------------------ canvas textures

const canvasTex = (w, h, draw, srgb = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const UVX = 20, UVY = 26, UVY0 = -8;      // planar face projection: 20 cm wide, y from -8 to 18

function skinMaps(look, S) {
  const W = 1024, H = 1332, px = x => (x / UVX + .5) * W, py = y => (1 - (y - UVY0) / UVY) * H, k = W / UVX;
  const extra = new Set([].concat(look.extra || []));
  const lines = (g, col) => {
    const L = (pts, w) => { g.lineWidth = w * k; g.strokeStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.quadraticCurveTo(px(pts[i - 1][2] ?? (pts[i - 1][0] + x) / 2), py(pts[i - 1][3] ?? (pts[i - 1][1] + y) / 2), px(x), py(y)) : g.moveTo(px(x), py(y))); g.stroke(); };
    g.lineCap = "round";
    const old = look.age === "old";
    for (const s of [-1, 1]) {
      if (look.age !== "child") L([[s * 1.9, 3.5, s * 3.3, 2.9], [s * 3.7, .5]], old ? .16 : .08);
      if (!old) continue;
      for (const a of [-.35, .05, .45]) L([[s * (S.eyeX + 1.9), S.eyeY - .2 + a * 1.2], [s * (S.eyeX + 3.2), S.eyeY - .1 + a * 3.2]], .09);
      L([[s * (S.eyeX - 1.3), S.eyeY - 1.9, s * S.eyeX, S.eyeY - 2.9], [s * (S.eyeX + 1.5), S.eyeY - 1.8]], .12);
      L([[s * .45, S.eyeY + 1.6], [s * .55, S.eyeY + 2.9]], .1);
      L([[s * 3.2, -.6, s * 3.7, -1.6], [s * 3.3, -3]], .12);
    }
    if (old) for (let i = 0; i < 3; i++) L([[-4 + i * .4, 11 + i * 1.05, 0, 11.7 + i * 1.05], [4 - i * .3, 11 + i * 1.05]], .12);
  };
  const map = canvasTex(W, H, g => {
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    const blot = (x, y, r, col, sy = 1) => {
      g.save(); g.translate(px(x), py(y)); g.scale(1, sy); const R = r * k, gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
      gr.addColorStop(0, col); gr.addColorStop(1, col.replace(/[\d.]+\)$/, "0)")); g.fillStyle = gr; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore();
    };
    const pale = extra.has("vampire"), b = pale ? .07 : look.age === "child" ? .36 : .27;
    for (const s of [-1, 1]) {
      blot(s * 4.4, 3.5, 3.6, `rgba(226,88,80,${b * 1.15})`, .75);
      blot(s * (S.eyeX - 1.75), S.eyeY + .3, 1.3, `rgba(126,62,48,${pale ? .16 : .13})`, 1.3);      // inner corner
      blot(s * S.eyeX, S.eyeY + 1.15, 2.1, `rgba(120,62,48,${pale ? .16 : .22})`, .42);              // crease above the lid
      blot(s * 1.5 * S.nose, 3.0, 1.0, "rgba(140,62,48,.16)", 1.1);                                  // wing of the nose
      blot(s * 5.6, .2, 3.4, "rgba(120,66,48,.13)", 1.2);                                            // under the cheekbone
      blot(s * S.eyeX, S.eyeY - .3, 2.7, pale ? "rgba(120,70,120,.45)" : `rgba(150,84,80,${extra.has("bags") ? .62 : look.age === "old" ? .4 : .2})`, .85);
    }
    blot(0, 3.7, 1.9, `rgba(222,86,72,${b * (look.age === "old" ? 1.3 : .6)})`);
    blot(0, -3.6, 2.2, `rgba(236,110,90,${b * .4})`);
    blot(0, -.55, 1.7, "rgba(110,52,40,.24)", .4);                                                     // shadow under the lower lip
    if (!pale) { blot(0, 11, 6, "rgba(255,226,180,.07)", .5); blot(0, -3.4, 3.4, "rgba(150,110,96,.1)", .8); }
    for (let i = 0; i < 260; i++) blot((hash(i, 1, 7) - .5) * UVX, UVY0 + hash(i, 2, 7) * UVY, .5 + hash(i, 3, 7) * 1.1, i & 1 ? "rgba(176,70,54,.05)" : "rgba(255,232,200,.06)");   // uneven tone
    for (let i = 0; i < 9000; i++) { g.fillStyle = i & 1 ? "rgba(140,64,46,.07)" : "rgba(255,240,222,.06)"; g.beginPath(); g.arc(hash(i, 1, 0) * W, hash(i, 2, 0) * H, .5 + hash(i, 3, 0) * 1.5, 0, 7); g.fill(); }
    if (extra.has("freckles")) for (let i = 0; i < 150; i++) {
      const x = (hash(i, 5, 1) + hash(i, 6, 1) - 1) * 6.4, y = 4.3 + (hash(i, 7, 1) + hash(i, 8, 1) - 1) * 2.5;
      g.fillStyle = `rgba(166,86,40,${.3 + hash(i, 9, 1) * .35})`; g.beginPath(); g.arc(px(x), py(y), (.05 + hash(i, 4, 1) * .09) * k, 0, 7); g.fill();
    }
    if (look.beard === "stubble") {
      const c = new THREE.Color(look.hair || "#333");
      for (let i = 0; i < 22000; i++) {
        const x = (hash(i, 1, 4) - .5) * 14, y = -8 + hash(i, 2, 4) * 11.5, up = max(0, 1.9 - abs(abs(x) - 0) * .1);
        const inside = y < 1.6 + max(0, abs(x) - 3.4) * 1.3 || (y < 2.6 && abs(x) < 2.6 && up);
        if (!inside || hash(i, 3, 4) < .15) continue;
        g.fillStyle = `rgba(${c.r * 150 | 0},${c.g * 150 | 0},${c.b * 150 | 0},.4)`; g.fillRect(px(x), py(y), 1.7, 2.1);
      }
    }
    g.filter = "blur(5px)"; lines(g, `rgba(120,52,40,${look.age === "old" ? .36 : .24})`); g.filter = "blur(1.5px)"; if (look.age === "old") lines(g, "rgba(120,52,40,.08)"); g.filter = "none";
  });
  const bump = canvasTex(W, H, g => {
    g.fillStyle = "#999"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 26000; i++) { const v = 120 + hash(i, 4, 2) * 60 | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.beginPath(); g.arc(hash(i, 1, 2) * W, hash(i, 2, 2) * H, .7 + hash(i, 3, 2), 0, 7); g.fill(); }
    g.filter = "blur(3px)"; lines(g, "rgba(40,40,40,.6)"); g.filter = "none";
  }, false);
  return { map, bump };
}

const eyeTex = (iris, red) => canvasTex(256, 256, (g, W) => {
  const c = W / 2, R = W * .245;            // canvas spans the eyeball's full diameter
  const w = g.createRadialGradient(c, c, R, c, c, c); w.addColorStop(0, "#eee9e2"); w.addColorStop(.5, "#e4dbd2"); w.addColorStop(1, red ? "#c87f7a" : "#c49c90");
  g.fillStyle = w; g.fillRect(0, 0, W, W);
  const base = new THREE.Color(iris), hsl = {}; base.getHSL(hsl);
  const tone = (dl, ds = 0) => "#" + new THREE.Color().setHSL(hsl.h, clamp(hsl.s + ds), clamp(hsl.l + dl * min(1, hsl.l / .17))).getHexString();
  g.fillStyle = tone(-.2); g.beginPath(); g.arc(c, c, R * 1.05, 0, 7); g.fill();
  const i = g.createRadialGradient(c, c + R * .3, R * .2, c, c, R); i.addColorStop(0, tone(.2, .1)); i.addColorStop(.65, tone(.03)); i.addColorStop(1, tone(-.16));
  g.fillStyle = i; g.beginPath(); g.arc(c, c, R * .95, 0, 7); g.fill();
  for (let k = 0; k < 70; k++) { const a = k / 70 * 2 * PI; g.strokeStyle = k % 2 ? "rgba(255,255,255,.16)" : "rgba(0,0,0,.14)"; g.lineWidth = 1; g.beginPath(); g.moveTo(c + cos(a) * R * .45, c + sin(a) * R * .45); g.lineTo(c + cos(a) * R * .9, c + sin(a) * R * .9); g.stroke(); }
  g.fillStyle = "#0b0808"; g.beginPath(); g.arc(c, c, R * .42, 0, 7); g.fill();
  const sh = g.createLinearGradient(0, c - R * 1.5, 0, c + R * .3); sh.addColorStop(0, "rgba(40,20,16,.62)"); sh.addColorStop(1, "rgba(40,20,16,0)"); g.fillStyle = sh; g.fillRect(0, 0, W, W);
  g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(c + R * .3, c - R * .34, R * .13, 0, 7); g.fill();
  g.fillStyle = "rgba(255,255,255,.22)"; g.beginPath(); g.arc(c - R * .36, c + R * .4, R * .09, 0, 7); g.fill();
});

const bibTex = () => canvasTex(256, 256, (g, W) => {
  g.fillStyle = "#bfe6e4"; g.fillRect(0, 0, W, W);
  g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 1; for (let i = 0; i < W; i += 7) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, W); g.stroke(); }
  g.fillStyle = "#fff"; g.strokeStyle = "#5fb3b0"; g.lineWidth = 3; g.lineJoin = "round";
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
    g.save(); g.translate(44 + x * 84 + (y % 2 ? 20 : 0) - 10, 52 + y * 80); g.rotate((hash(x, y, 1) - .5) * .7); g.scale(.85, .85);
    g.beginPath(); g.moveTo(-15, -12); g.bezierCurveTo(-13, -24, -4, -19, 0, -16); g.bezierCurveTo(4, -19, 13, -24, 15, -12); g.bezierCurveTo(17, 0, 10, 6, 8, 20); g.bezierCurveTo(5, 24, 3, 8, 0, 8); g.bezierCurveTo(-3, 8, -5, 24, -8, 20); g.bezierCurveTo(-10, 6, -17, 0, -15, -12); g.fill(); g.stroke();
    g.fillStyle = "#3a7f7e"; g.beginPath(); g.arc(-5, -6, 2, 0, 7); g.arc(5, -6, 2, 0, 7); g.fill(); g.beginPath(); g.arc(0, -3, 4, .3, 2.8); g.lineWidth = 2; g.stroke(); g.lineWidth = 3; g.fillStyle = "#fff"; g.restore();
  }
});

// ------------------------------------------------------------------ hair

const ENV = .55;                          // how much of scene.environment the patient picks up

export const HAIR_STYLES = ["short", "bowl", "bob", "long", "mullet", "curly", "afro", "pigtails", "braids", "bun", "bald", "slick", "mohawk", "messy", "spiky", "none"];
export const BEARDS = ["stubble", "moustache", "goatee", "full", "long"];
export const GLASSES = ["round", "square", "cat"];
export const EXTRAS = ["vampire", "captain", "viking", "mask", "mirror", "cap", "bow", "bowtie", "tie", "earrings", "freckles", "plaster", "bags", "eyepatch"];

function hairParts(style, field, color) {
  const o = [0, 7.5, -8.5], base = new THREE.Color(color), parts = [], inst = [];
  // hairline height for an angle from the front (0) to the nape (PI)
  const line = (az, fr = 13.1, temple = 11.4, side = 6.2, nape = -1) => az < .62 ? lerp(fr, temple, smooth(.2, .62, az)) : az < 1.22 ? lerp(temple, side, smooth(.68, 1.18, az)) : az < 1.75 ? lerp(side, 8.4, smooth(1.22, 1.4, az)) : lerp(8.4, nape, smooth(1.75, 2.15, az));
  const shell = (thick, nu = 84, nv = 34, tint = .16) => {
    const pts = [], keep = [];
    const g = grid(nu, nv, (u, v) => {
      const a = -u * 2 * PI, T = max(.001, v * 2.45), dx = sin(T) * sin(a), dy = cos(T), dz = sin(T) * cos(a);
      const t = cast(field, o, dx, dy, dz, 0), p = [o[0] + dx * t, o[1] + dy * t, o[2] + dz * t], n = normalAt(field, p, 0);
      const az = abs(Math.atan2(dx, dz)), th = thick(p, az, a, v);
      keep.push(th > -.3);
      pts.push(clamp((noise(a * 14, v * 3, 1) - .5) * 2 * tint + (sin(a * 48 + noise(a * 5, v * 4, 0) * 6) * .5) * tint, -.4, .4));
      return [p[0] + n[0] * th, p[1] + n[1] * th, p[2] + n[2] * th];
    });
    const idx = g.index.array, out = [];
    for (let i = 0; i < idx.length; i += 3) if (keep[idx[i]] || keep[idx[i + 1]] || keep[idx[i + 2]]) out.push(idx[i], idx[i + 1], idx[i + 2]);
    g.setIndex(out);
    g.setAttribute("color", new THREE.Float32BufferAttribute(pts.flatMap(s => [base.r * (1 + s), base.g * (1 + s), base.b * (1 + s)]), 3));
    parts.push({ geo: g });
  };
  const edge = (y, hl, th, soft = 1) => { const m = smooth(hl - .15, hl + soft, y); return m > 0 ? lerp(-.05, th, m) : -.6; };
  const ridge = (a, y, f = 48, amt = .09) => sin(a * f + noise(a * 4, y * .3, 0) * 7) * amt;
  const strand = (pts, r, c = base) => parts.push({ geo: limb(pts, r, 9, 14), color: "#" + c.getHexString() });
  const shade = k => base.clone().multiplyScalar(k);
  switch (style) {
    case "none": break;
    case "bowl": shell((p, az, a) => edge(p[1], az < .75 ? 10.6 + .25 * sin(a * 17) : lerp(10.6, 4.4, smooth(.75, 1.05, az)) - (az > 1.9 ? 3 : 0), 1.35 + .25 * noise(a * 3, p[1] * .3, 2) + ridge(a, p[1]), .5)); break;
    case "bob":
      shell((p, az, a) => edge(p[1], lerp(12.4 + 1.2 * smooth(.1, .5, az), -1.2, smooth(.62, 1.0, az)) - (az > 2 ? 2 : 0), 1.2 + .9 * smooth(9, 1, p[1]) * smooth(.8, 1.2, az) + ridge(a, p[1], 44, .1) - .5 * gauss(p[0] - 1.6, .4) * smooth(-9, -2, p[2]), .7)); break;
    case "mullet": case "braids":
      shell((p, az, a) => edge(p[1], line(az, 12.6, 11.2, 6, -4), 1 + .5 * smooth(12, 16, p[1]) * (style === "mullet" ? 1 : 0) + ridge(a, p[1], 44, .1) - (style === "braids" ? .5 * gauss(p[0], .4) : 0), .8));
      for (const s of [-1, 1]) {
        if (style === "mullet") for (let i = 0; i < 4; i++) strand([[s * (6.6 - i * .5), 5, -10 - i], [s * (7.6 - i * .4), -1, -10.4 - i], [s * (8.2 - i * .6), -7, -9.6 - i], [s * (9.4 - i * .8), -12, -8 - i]], [.8, 1.7, 1.6, .3], shade(.8 + i * .1));
        else {
          for (let k = 0; k < 2; k++) strand(Array.from({ length: 16 }, (_, i) => { const t = i / 15, w = sin(t * 19 + k * PI) * .65; return [s * (7.7 + sin(t * 2.2) * 1.6) + w, 3 - t * 20, -5.8 + t * 5.4 + cos(t * 19 + k * PI) * .4]; }), [.8, 1.15, 1.1, .8], shade(.85 + k * .25));
          parts.push({ geo: new THREE.TorusGeometry(.95, .4, 8, 16), color: "#e8b23a", pos: [s * 8.95, -16.6, -.5], rot: [PI / 2.3, 0, 0] });
        }
      }
      break;
    case "long":
      shell((p, az, a) => edge(p[1], line(az, 13.4 - .2, 10.6, 1.5, -5) - (az > 1.0 ? 1 : 0), 1.25 + ridge(a, p[1], 40, .1) - .7 * gauss(p[0], .5) * smooth(-10, -2, p[2]), .8));
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) strand([[s * (6.9 + i * .3), 8, -5.6 - i * 1.6], [s * (8.3 + i * .4), 1, -5.4 - i * 1.6], [s * (8.8 + i * .7), -7, -4.6 - i * 1.4], [s * (8.4 + i * 1.2), -15, -2.2 - i * 1.0]], [.7, 1.5, 1.6, .5], shade(.86 + i * .09));
      break;
    case "curly": case "afro": {
      const big = style === "afro";
      const th = (p, az) => edge(p[1], line(az, 12.8, 11, 6, 0), big ? 3.4 : 1.1, big ? 3 : 1.4);
      shell(th, 72, 34, .1);
      for (let i = 0; i < (big ? 620 : 460); i++) {
        const y = 1 - (i + .5) / (big ? 620 : 460) * 1.62, a = i * 2.39996, r = sqrt(1 - y * y), d = [r * sin(a), y, r * cos(a)], t = cast(field, o, ...d, 0), p = d.map((v, k) => o[k] + v * t);
        const h = th(p, abs(Math.atan2(d[0], d[2]))); if (h < .35 || p[2] < -13) continue;
        inst.push({ p: d.map((v, k) => o[k] + v * (t + h * .8)), s: (big ? .82 : .74) + hash(i, 1, 1) * .5, t: .7 + hash(i, 2, 1) * .55 });
      }
      break;
    }
    case "pigtails":
      shell((p, az, a) => edge(p[1], line(az, 13, 11.2, 6.4, 1), .75 + ridge(a, p[1], 56, .07) - .45 * gauss(p[0], .35), .6));
      for (const s of [-1, 1]) {
        for (let i = 0; i < 5; i++) { const k = i / 4 * 2 - 1; strand([[s * 7, 11.4, -8.5], [s * 10, 13 + k * .6, -8.5 + k * 1.2], [s * 12.6, 10.6 + k * 1.1, -8 + k * 1.9], [s * 12.9, 6.2 + k * 1.2, -7.2 + k * 1.6]], [.6, 1.35, 1.3, .2], shade(.88 + .07 * i)); }
        parts.push({ geo: new THREE.TorusGeometry(1.0, .42, 8, 16), color: "#ff5d8f", pos: [s * 8.2, 12.1, -8.5], rot: [0, PI / 2, s * .5] });
      }
      break;
    case "bun":
      shell((p, az, a) => edge(p[1], line(az, 13.3, 11.4, 6.4, 1), .7 + ridge(az * 1.2 + p[0] * .4, p[1], 30, .08), .7));
      for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; strand([0, 1, 2, 3].map(k => { const b = a + k * .7; return [cos(b) * 2.1, 18.6 + k * .75, -10.5 + sin(b) * 2.1]; }), [.9, 1.5, 1.5, .8], shade(.86 + (i % 3) * .1)); }
      parts.push({ geo: new THREE.SphereGeometry(2.2, 20, 14), color: "#" + shade(.95).getHexString(), pos: [0, 19.8, -10.5] });
      parts.push({ geo: new THREE.TorusGeometry(2.2, .4, 8, 24), color: "#e8b23a", pos: [0, 17.6, -10.5], rot: [PI / 2, 0, 0] });
      break;
    case "bald":
      shell((p, az, a) => az < 1.02 ? -.6 : min(edge(p[1], line(az, 13, 11, 6, -1), 1.15 + .4 * noise(a * 9, p[1], 3) + ridge(a, p[1], 60, .1), .8), lerp(1.4, -.6, smooth(9.8, 11.6, p[1] - smooth(1.6, 2.6, az) * 1.5)))); break;
    case "slick":
      shell((p, az, a) => edge(p[1], az < .75 ? lerp(11.7, 14.2, smooth(.02, .4, az)) - smooth(.45, .75, az) * 2.2 : line(az, 14, 12, 5.4, -2), .75 + ridge(p[0] * .55, 0, 9, .1), .5), 96, 36, .3); break;
    case "mohawk":
      shell((p, az, a) => { const m = gauss(p[0], 1.35); return m > .25 && p[1] > (az < 1.5 ? 12.6 : 2) ? (2.6 + 1.9 * abs(sin(Math.atan2(p[2] + 8.5, p[1] - 7) * 7))) * smooth(.25, .7, m) - .2 : edge(p[1], line(az, 13.4, 11.4, 6.4, 0), .16, .5); }, 112, 44); break;
    case "spiky": {
      const hl = az => line(az, 13.3, 11.9, 6.6, .5);
      shell((p, az, a) => edge(p[1], hl(az), .8 + .9 * smooth(12, 16, p[1]) * (.6 + noise(p[0] * .5, p[1] * .5, p[2] * .5)) + ridge(a, p[1], 60, .14), .7), 84, 34, .3);
      for (let i = 0; i < 620; i++) {
        const y = 1 - (i + .5) / 620 * 1.25, a = i * 2.39996 + hash(i, 6, 0) * .3, q = sqrt(1 - y * y), d = [q * sin(a), y, q * cos(a)], t = cast(field, o, ...d, 0), p = d.map((v, k) => o[k] + v * t), az = abs(Math.atan2(d[0], d[2]));
        if (p[1] < hl(az) + .35 || p[2] < -13) continue;
        const top = smooth(11, 15, p[1]), tuft = noise(d[0] * 4 + 3, d[1] * 4, d[2] * 4) - .5, lean = noise(d[0] * 4, d[1] * 4 + 9, d[2] * 4) - .5;
        inst.push({ p: d.map((v, k) => o[k] + v * (t + .35 + top * .7)), d: [d[0] * 1.1 + tuft * 2.2 + (hash(i, 1, 0) - .5) * .35, d[1] * .7 + lerp(-.05, .75, top) + (hash(i, 2, 0) - .5) * .35, d[2] * .8 + top * .4 + lean * 2 + (hash(i, 3, 0) - .5) * .35], s: lerp(.7, 1.05, top) * (.7 + hash(i, 4, 0) * .6), t: .7 + hash(i, 5, 0) * .7, thin: true });
      }
      break;
    }
    case "messy":
      shell((p, az) => edge(p[1], line(az, 12.7, 11, 6.2, 0), 1.0, 1), 72, 34);
      for (let i = 0; i < 170; i++) {
        const y = 1 - (i + .5) / 170 * 1.4, a = i * 2.39996, r = sqrt(1 - y * y), d = [r * sin(a), y, r * cos(a)], t = cast(field, o, ...d, 0), p = d.map((v, k) => o[k] + v * t);
        if (p[1] < line(abs(Math.atan2(d[0], d[2])), 12.7, 11, 6.2, 0) + .7 || p[2] < -13) continue;
        inst.push({ p: d.map((v, k) => o[k] + v * (t + .5)), d: [d[0] + (hash(i, 1, 0) - .5) * .8, d[1] + .25 + (hash(i, 2, 0) - .5) * .5, d[2] + (hash(i, 3, 0) - .5) * .8], s: .85 + hash(i, 4, 0) * .5, t: .8 + hash(i, 5, 0) * .4 });
      }
      break;
    default: shell((p, az, a) => edge(p[1], line(az), .85 + .5 * smooth(12, 16, p[1]) + ridge(a, p[1]) + .3 * noise(p[0] * .7, p[1] * .7, p[2] * .7), .8));
  }
  return { parts, inst };
}

/** An eyebrow as short tapered hairs lying along the brow bone: upright by the nose, flatter towards the temple. */
function browHairs(pts, size, color, side) {
  const out = [], n = 150, at = t => { const f = t * (pts.length - 1), i = min(pts.length - 2, f | 0), k = f - i; return pts[i].map((v, d) => lerp(v, pts[i + 1][d], k)); };
  for (let i = 0; i < n; i++) {
    const t = (i + hash(i, 1, 3)) / n * .96, p = at(t), w = .4 * size * smooth(-.12, .18, t) * lerp(1, .22, smooth(.45, 1, t)), h = (hash(i, 2, 3) * 2 - 1) * w, len = lerp(.62, .8, t) * (.75 + hash(i, 3, 3) * .5) * lerp(.8, 1, size);
    const a = lerp(1.15, -.12, smooth(0, .55, t)) - h * .5 + (hash(i, 4, 3) - .5) * .35, r = .05 + .02 * size;
    const g = new THREE.ConeGeometry(r, len, 4, 1, true); g.translate(0, len / 2, 0); g.rotateZ(-side * (PI / 2 - a));
    out.push({ geo: g, color: "#" + color.clone().multiplyScalar(.75 + hash(i, 5, 3) * .5).getHexString(), pos: [p[0], p[1] + h - .06, p[2] - .1 + hash(i, 6, 3) * .1 - abs(h) * .12] });
  }
  return out;
}

// ------------------------------------------------------------------ moods

const MOODS = {
  //        lid: 0 shut..1 wide, low: lower lid push, by: brow height, bt: inner brow up(+)/down(-)
  calm:    { lid: .78, low: 0, by: 0, bt: .05, smile: .16, sad: 0, grim: 0, droop: 0, sweat: 0, shake: 0 },
  nervous: { lid: .8, low: 0, by: .35, bt: .38, smile: 0, sad: .45, grim: .3, droop: 0, sweat: .5, shake: .15 },
  scared:  { lid: 1, low: -.1, by: 1.0, bt: .55, smile: 0, sad: .6, grim: .75, droop: 0, sweat: 1, shake: 1 },
  pain:    { lid: -.02, low: .55, by: -.65, bt: -.3, smile: 0, sad: .3, grim: 1.25, droop: 0, sweat: .6, shake: .5 },
  happy:   { lid: .74, low: .5, by: .55, bt: .1, smile: 1.15, sad: 0, grim: 0, droop: 0, sweat: 0, shake: 0 },
  numb:    { lid: .6, low: .1, by: .15, bt: .2, smile: .1, sad: 0, grim: 0, droop: 1, sweat: 0, shake: 0 },
  sleepy:  { lid: .24, low: .1, by: .3, bt: .1, smile: .1, sad: .1, grim: 0, droop: 0, sweat: 0, shake: 0 },
};

// ------------------------------------------------------------------ createHead

export function createHead(look = {}) {
  look = { skin: "#eab896", hair: "#5b3a22", hairStyle: "short", eyes: "#4b7da8", age: "adult", ...look };
  const worn = [].concat(look.extra || []);
  if (look.beard === true) look.beard = worn.includes("viking") ? "long" : worn.includes("bags") ? "stubble" : worn.includes("bowtie") ? "moustache" : "full";
  if (look.glasses === true) look.glasses = worn.includes("tie") ? "square" : worn.includes("mask") ? "cat" : "round";
  const S = shapeFor(look), { field, shut, open } = poses(S), extra = new Set([].concat(look.extra || []));
  const group = new THREE.Group(); group.name = "head";
  const head = new THREE.Group(), body = new THREE.Group(); group.add(body, head);
  const trash = [];
  const own = o => { trash.push(o); return o; };
  const add = (parent, geo, mat, shadow = true) => { const m = new THREE.Mesh(own(geo), own(mat)); m.castShadow = m.receiveShadow = shadow; parent.add(m); return m; };
  const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: ENV, ...o });
  const at = (x, y) => front(field, x, y, 0);

  // ---- face
  const skin = new THREE.Color(look.skin), dark = 1 - clamp(skin.r * .4 + skin.g * .5 + skin.b * .1);
  const vamp = extra.has("vampire");
  const lipCol = skin.clone().lerp(new THREE.Color(vamp ? "#8e2540" : look.lips || (dark > .75 ? "#8f4a4c" : "#b9504f")), vamp ? .6 : look.age === "old" ? .36 : look.lips ? (look.face ? .55 : .8) : .6);
  const inCol = new THREE.Color("#c4544f"), deep = new THREE.Color("#4a1016"), seam = new THREE.Color("#6a2024");
  const nv = RINGS * N, pos = new Float32Array(shut), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
  const wL = new Float32Array(nv), wR = new Float32Array(nv), wU = new Float32Array(nv), wD = new Float32Array(nv), wC = new Float32Array(nv);
  const tmp = new THREE.Color();
  for (let r = 0; r < RINGS; r++) for (let j = 0; j < N; j++) {
    const i = r * N + j, k = i * 3, a = j / N * 2 * PI, c = cos(a), s = sin(a);
    if (r < LIP0) tmp.copy(deep).lerp(inCol, pow(r / LIP0, 1.3));
    else if (r < SKIN0 - 1) { const t = (r - LIP0) / (LIP.length - 1); tmp.copy(inCol).lerp(lipCol, smooth(.05, .4, t)).lerp(seam, .62 * gauss(t - .27, .09)).lerp(skin, smooth(.8, 1.05, t) * .5); }
    else tmp.copy(skin);
    col[k] = tmp.r; col[k + 1] = tmp.g; col[k + 2] = tmp.b;
    uv[i * 2] = shut[k] / UVX + .5; uv[i * 2 + 1] = (shut[k + 1] - UVY0) / UVY;
    const b = (SKIN0 * N + j) * 3, dist = r < SKIN0 ? 0 : hypot(shut[k] - shut[b], shut[k + 1] - shut[b + 1], shut[k + 2] - shut[b + 2]);
    const f = gauss(dist, 2.3) * (r < LIP0 ? r / LIP0 : 1);
    wL[i] = pow(max(0, -c), 2.2) * f; wR[i] = pow(max(0, c), 2.2) * f;
    wU[i] = max(0, s) * gauss(dist, 1.2) * (r < LIP0 ? 0 : 1); wD[i] = max(0, -s) * gauss(dist, 1.5) * (r < LIP0 ? 0 : 1);
    wC[i] = gauss(hypot(abs(shut[k]) - 4.1, shut[k + 1] - 3.7), 2) * (shut[k + 2] > -6 && r >= SKIN0 ? 1 : 0);
  }
  const faceGeo = new THREE.BufferGeometry();
  faceGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  faceGeo.setAttribute("normal", new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
  faceGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  faceGeo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  const lipIdx = ringIndex(0, SKIN0 - 1), skinIdx = ringIndex(SKIN0 - 1, RINGS - 1), faceIdx = new Uint16Array([...lipIdx, ...skinIdx]);
  faceGeo.setIndex(new THREE.BufferAttribute(faceIdx, 1));
  faceGeo.addGroup(0, lipIdx.length, 0); faceGeo.addGroup(lipIdx.length, skinIdx.length, 1);
  faceGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 4, -8), 20);
  const maps = skinMaps(look, S); own(maps.map); own(maps.bump);
  const glow = skin.clone().multiply(new THREE.Color("#ff6a4a")).multiplyScalar(.07);
  const skinMat = own(std({ roughness: .52, map: maps.map, bumpMap: maps.bump, bumpScale: 1.1, emissive: glow }));
  const lipMat = own(std({ roughness: .3, emissive: glow }));
  const face = new THREE.Mesh(own(faceGeo), [lipMat, skinMat]); face.castShadow = face.receiveShadow = true; face.name = "face"; head.add(face);

  // ---- photo face: swapped in when it has loaded, otherwise the painted skin above simply stays
  let photo = null, gone = false, ready = Promise.resolve();
  if (look.face) {
    const { url, marks } = look.face, [w, h] = marks.size, pxcm = (marks.eyes[1][0] - marks.eyes[0][0]) / (2 * S.eyeX), at = photoWarp(marks, S, field), uv1 = new Float32Array(nv * 2), uvS = new Float32Array(nv * 2), uvO = new Float32Array(nv * 2), brow = [];
    const put = (o, i, x, y, z) => { // the sides fade into the photo's plain border
      const p = at(x, y), back = smooth(-2.8, -6.5, z); o[i * 2] = clamp(lerp(p[0] / w, x < 0 ? 0 : 1, back), .004, .996); o[i * 2 + 1] = clamp(1 - p[1] / h, .004, .996);
    };
    for (let i = SKIN0 * N - N; i < nv; i++) {
      const k = i * 3, a = (i % N) / N * 2 * PI, m = smooth(-.15, .5, sin(a));
      put(uvS, i, shut[k], shut[k + 1], shut[k + 2]);
      // above the open mouth the lip slides over the face, so the photo is looked up by place (nose lift undone), not by vertex
      const x = open[k], y = open[k + 1], up = NOSE_LIFT * smooth(3.6, 1.8, abs(x)) * smooth(7, 4.6, y);
      put(uvO, i, x, y - up, open[k + 2]);
      for (const c of [0, 1]) uvO[i * 2 + c] = lerp(uvS[i * 2 + c], uvO[i * 2 + c], m);
      const b = gauss(max(0, abs(abs(shut[k]) - S.eyeX) - 1.5), 1) * gauss(shut[k + 1] - S.eyeY - 2.2, 1.25) * smooth(-6, -3, shut[k + 2]);
      if (b > .02) brow.push({ i, b, x: (abs(shut[k]) - S.eyeX) });
    }
    const img = new Image();
    img.onload = () => {
      if (gone) return;
      const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
      const t = own(new THREE.Texture(img)); t.colorSpace = THREE.SRGBColorSpace; t.channel = 1; t.anisotropy = 8; t.needsUpdate = true;
      faceGeo.setAttribute("uv1", new THREE.BufferAttribute(uv1, 2).setUsage(THREE.DynamicDrawUsage));
      skinMat.map = t; skinMat.vertexColors = false; skinMat.needsUpdate = true;
      const data = g.getImageData(0, 0, w, h).data, sample = (x, y, r = 5) => {
        const o = [0, 0, 0]; let n = 0; x = Math.round(x); y = Math.round(y);
        for (let yy = max(0, y - r); yy <= min(h - 1, y + r); yy++) for (let xx = max(0, x - r); xx <= min(w - 1, x + r); xx++) { const q = (yy * w + xx) * 4; for (let k = 0; k < 3; k++) o[k] += data[q + k]; n++; }
        return new THREE.Color().setRGB(o[0] / n / 255, o[1] / n / 255, o[2] / n / 255, THREE.SRGBColorSpace);
      };
      // the lip border and the eyelids take their colour from the skin around them
      for (let j = 0; j < N; j++) for (const [r, f] of [[SKIN0 - 1, 1], [SKIN0 - 2, .55]]) {
        const i = (SKIN0 - 1) * N + j, k = (r * N + j) * 3, q = sample(uvS[i * 2] * w, (1 - uvS[i * 2 + 1]) * h, 4);
        col[k] = lerp(col[k], q.r, f); col[k + 1] = lerp(col[k + 1], q.g, f); col[k + 2] = lerp(col[k + 2], q.b, f);
      }
      faceGeo.attributes.color.needsUpdate = true; lipMat.roughness = .42;
      const lid = sample(marks.eyes[0][0], marks.eyes[0][1], 30).lerp(sample(marks.eyes[1][0], marks.eyes[1][1], 30), .5);
      lidMat.color.setRGB(lid.r / lidSkin.r, lid.g / lidSkin.g, lid.b / lidSkin.b);
      for (const b of brows) b.visible = false;       // the photo has its own
      // slide the photo's brows with the mood by sliding the texture underneath them
      photo = (o, y, tilt, wide) => {
        for (let i = SKIN0 * N - N; i < nv; i++) for (const c of [i * 2, i * 2 + 1]) uv1[c] = uvS[c] + (uvO[c] - uvS[c]) * o;
        for (const { i, b, x } of brow) uv1[i * 2 + 1] -= b * clamp(y - (x * tilt) * .5 - (tilt < 0 ? .1 : 0) * wide, -.75, .8) * pxcm / h;
        faceGeo.attributes.uv1.needsUpdate = true;
      };
    };
    ready = new Promise(r => { img.addEventListener("load", r); img.addEventListener("error", r); });   // settles after the swap above
    img.src = url;
  }

  // ---- beard (follows the face mesh)
  let beard = null, shownOpen = 0;
  if (look.beard && look.beard !== "stubble") {
    const type = look.beard, r0 = SKIN0 - 4, r1 = SKIN0 + 33, T = new Float32Array(nv), L = new Float32Array(nv), under = new Uint8Array(nv), bc = new THREE.Color(look.beardColor || look.hair), bcol = new Float32Array(nv * 3);
    for (let r = r0; r <= r1; r++) for (let j = 0; j < N; j++) {
      const i = r * N + j, k = i * 3, x = abs(shut[k]), y = shut[k + 1], z = shut[k + 2], a = j / N * 2 * PI, s = sin(a);
      const b = (SKIN0 * N + j) * 3, lip = r < SKIN0 ? -(SKIN0 - r) * .12 : hypot(shut[k] - shut[b], shut[k + 1] - shut[b + 1], shut[k + 2] - shut[b + 2]);
      const n = noise(shut[k] * 1.7 + 9, y * 1.1, z * 1.7), str = sin(shut[k] * 7 + n * 5) * .1;
      const stache = s > -.12 && y > .2 ? smooth(-.52, -.1, lip) * smooth(2.75 - x * .22, 2.0 - x * .22, y) * smooth(2.75, 2.35, z) * smooth(4.1, 2.9, x) : 0;
      const full = s < .25 || x > 3.2 ? smooth(.15, .9, lip) * smooth(1.1 + max(0, x - 3.1) * 1.45, .2 + max(0, x - 3.1) * 1.25, y) * smooth(-10.5, -8.5, z) : 0;
      const goat = smooth(.25, .8, lip) * smooth(2.4, 1.5, x) * smooth(-.5, -1.1, y) * smooth(-4.5, -3, z);
      let t = 0; under[i] = stache > full ? 1 : 0;
      if (type !== "goatee") t = stache * (type === "moustache" ? .85 : .7);
      if (type === "goatee") { t = max(stache * .4, goat * .9); L[i] = goat * 2 * smooth(-1.5, -4.5, y); }
      if (type === "full" || type === "long") { t = max(t, full * (type === "long" ? 1.3 : .95)); L[i] = full * (type === "long" ? 5.5 : 1) * smooth(-1.2, -4.6, y) * smooth(6, 1, x); }
      T[i] = t > .04 ? t + (str + (n - .5) * .5) * min(1, t * 2) : -.35;
      const sh = 1 + str * 2.4 + (n - .5) * .35; bcol[k] = bc.r * sh; bcol[k + 1] = bc.g * sh; bcol[k + 2] = bc.b * sh;
    }
    const all = ringIndex(r0, r1), idx = [];
    for (let i = 0; i < all.length; i += 3) if (T[all[i]] > 0 || T[all[i + 1]] > 0 || T[all[i + 2]] > 0) idx.push(all[i], all[i + 1], all[i + 2]);
    const g = new THREE.BufferGeometry(), bp = new Float32Array(nv * 3), bn = new Float32Array(nv * 3), bi = new Uint16Array(idx);
    g.setAttribute("position", new THREE.BufferAttribute(bp, 3)); g.setAttribute("normal", new THREE.BufferAttribute(bn, 3)); g.setAttribute("color", new THREE.BufferAttribute(bcol, 3));
    g.setIndex(new THREE.BufferAttribute(bi, 1)); g.boundingSphere = faceGeo.boundingSphere;
    add(head, g, std({ roughness: .8 }));
    beard = () => {
      for (let i = r0 * N; i < (r1 + 1) * N; i++) {
        const k = i * 3, l = L[i]; let t = T[i];
        // an open mouth squeezes the moustache against the nose: tuck in whatever would climb onto it
        if (under[i] && t > 0) t = lerp(-.3, t * (1 - .35 * shownOpen), smooth(2.6, 2.1, pos[k + 2]) * smooth(2.95, 2.4, pos[k + 1] - NOSE_LIFT * shownOpen - max(0, abs(pos[k]) - 1.3) * .8));
        bp[k] = pos[k] * (1 - l * .035) + nor[k] * t; bp[k + 1] = pos[k + 1] + nor[k + 1] * t - l; bp[k + 2] = pos[k + 2] + nor[k + 2] * t + l * .22;
      }
      fastNormals(bp, bi, bn); g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    };
  }

  // ---- ears, neck, nostrils
  const hex = c => "#" + c.getHexString(), small = [];
  const earY = S.eyeY - 1.0, earX = cast(field, [0, earY, -7.3], 1, 0, 0, 0);
  const EAR = [[0, -.3], [.28, -.35], [.46, -.1], [.6, .05], [.74, .18], [.86, .5], [.96, .5], [1, .2], [.96, -.15], [.7, -.5], [.3, -.8], [0, -.9]];
  const earGeo = grid(20, EAR.length - 1, (u, v) => {
    const [rho, h] = EAR[Math.round(v * (EAR.length - 1))], a = -u * 2 * PI, y = sin(a), x = cos(a);
    const up = vamp && y > 0 ? 1 + .75 * pow(y, 5) : 1;
    return [x * rho * (1.5 + .25 * y) - (y < 0 ? y * .25 : 0), y * rho * 2.35 * up, h * (vamp ? .8 : 1)];
  });
  const earCol = skin.clone().lerp(new THREE.Color("#d8604e"), vamp ? .04 : .16);
  for (const s of [-1, 1]) small.push({ geo: earGeo, color: hex(earCol), matrix: new THREE.Matrix4().compose(new THREE.Vector3(s * (earX + .35), earY, -7.6), new THREE.Quaternion().setFromEuler(new THREE.Euler(.12, s * 1.08, 0, "YXZ")), new THREE.Vector3(-s * S.ear, S.ear, S.ear)) });
  const old = look.age === "old", child = look.age === "child", neckR = (child ? 3.9 : 5.3) * lerp(1, min(1, S.w * S.jaw), .8);
  small.push({ geo: grid(28, 6, (u, v) => { const a = u * 2 * PI, r = neckR * (1.05 - .16 * sin(v * PI) - v * v * .13 - (1 - v) * (1 - v) * .5 * (1 - smooth(.1, .9, sin(a))) - (S.chinUp ? .17 * (1 - v) * (1 - smooth(.3, .9, sin(a))) : 0)); return [cos(a) * r, lerp(-8.4, S.chinUp ? lerp(2, -4.9 + S.chinUp * .6, smooth(.2, .85, sin(a))) : -2.45 - 2.45 * sin(a), 1 - v), -9.2 + sin(a) * r * .95]; }), color: hex(skin.clone().multiplyScalar(.93)) });
  const nz = S.nose, holes = [];
  for (const s of [-1, 1]) {
    const x = s * S.nostrilX * nz, z = 1.45 + 1.3 * nz; let y = 1.6; while (field(x, y, z, 0) > -.05 && y < 4) y += .04;
    holes.push({ geo: new THREE.SphereGeometry(1, 14, 8), color: hex(skin.clone().multiply(new THREE.Color("#40120e"))), pos: [x, y - .15, z], rot: [-.25, s * .35, 0], scale: [.3 * nz, .1, .42 * nz] });
  }
  const nostrils = add(head, mergeColored(holes), std({ roughness: .8 }), false);
  if (extra.has("earrings")) for (const s of [-1, 1]) small.push({ geo: new THREE.TorusGeometry(1.0, .16, 8, 24), color: "#ffc940", pos: [s * (earX + 1.2), earY - 3.4, -6.9], rot: [0, .7 * s, 0] });
  add(head, mergeColored(small), std({ roughness: .55, emissive: glow }));

  // ---- eyes and lids
  const R = S.eyeR, eyeGeo = own(new THREE.SphereGeometry(R, 24, 16)), ep = eyeGeo.attributes.position, euv = eyeGeo.attributes.uv;
  for (let i = 0; i < ep.count; i++) euv.setXY(i, ep.getX(i) / R / 2 + .5, ep.getY(i) / R / 2 + .5);
  const eyeMat = own(new THREE.MeshStandardMaterial({ map: own(eyeTex(look.eyes, vamp)), roughness: .12, envMapIntensity: ENV }));
  const lidSkin = skin.clone().lerp(new THREE.Color(vamp ? "#6a4a78" : "#b8604e"), vamp ? .35 : .1), lash = new THREE.Color(look.hair).lerp(new THREE.Color("#1c1210"), .92);
  const lidGeo = up => mergeColored([
    { geo: new THREE.SphereGeometry(R * 1.075, 20, 7, 0, 2 * PI, up ? 0 : PI / 2, PI / 2), color: hex(lidSkin) },
    { geo: new THREE.TorusGeometry(R * 1.06, up ? .075 : .045, 5, 24, PI), color: up ? hex(lash) : hex(lidSkin.clone().multiplyScalar(.85)), rot: [PI / 2, 0, 0] },
  ]);
  const upG = own(lidGeo(true)), loG = own(lidGeo(false)), lidMat = own(std({ roughness: .5, side: THREE.DoubleSide, emissive: glow }));
  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * S.eyeX, S.eyeY, S.eyeZ); head.add(g);
    const ball = new THREE.Mesh(eyeGeo, eyeMat), up = new THREE.Mesh(upG, lidMat), lo = new THREE.Mesh(loG, lidMat);
    up.rotation.order = lo.rotation.order = "ZXY"; ball.receiveShadow = up.castShadow = up.receiveShadow = lo.receiveShadow = true;
    g.rotation.z = s * (look.eyeTilt ?? 0); g.add(ball, up, lo); return { s, g, ball, up, lo };
  });
  if (extra.has("eyepatch")) {
    eyes[0].g.visible = false;
    const f = [];
    f.push({ geo: grid(28, 8, (u, v) => { const a = u * 2 * PI, r = 2.5 * v; return [-S.eyeX + cos(a) * r, S.eyeY + sin(a) * r * .88, 2.35 - v * v * 1.1]; }), color: "#1d1a20" });
    const strap = (a, b, n = 7) => Array.from({ length: n }, (_, i) => { const x = lerp(a[0], b[0], i / (n - 1)), y = lerp(a[1], b[1], i / (n - 1)), p = at(x, y); return [p[0] * 1.015, p[1], p[2] + .22]; });
    f.push({ geo: limb(strap([-S.eyeX - 1.6, S.eyeY + 1.2], [-6.4, S.eyeY + 2.4], 4), [[.12, .32], [.12, .32]], 8, 10), color: "#1d1a20" }, { geo: limb(strap([-S.eyeX + 1.4, S.eyeY + 1.5], [5.6, 13.2]), [[.12, .32], [.12, .32]], 8, 24), color: "#1d1a20" });
    add(head, mergeColored(f), std({ roughness: .5, side: THREE.DoubleSide }));
  }

  // ---- brows
  const browCol = new THREE.Color(look.beardColor || look.hair).multiplyScalar(old ? 1 : .8), bs = look.browSize ?? (old ? 1.35 : child ? .72 : 1), browMat = own(std({ roughness: .85 }));
  const brows = [-1, 1].map(s => {
    const o = at(s * S.eyeX, S.eyeY + 2.35), pts = [-1.75, -.8, .3, 1.2, 1.95].map((d, i) => { const p = at(s * (S.eyeX + d), S.eyeY + 1.72 + [-.05, .28, .42, .25, -.2][i]); return [p[0] - o[0], p[1] - o[1], p[2] - o[2] + .14]; });
    const m = new THREE.Mesh(own(mergeColored(browHairs(pts, bs, browCol, s))), browMat);
    m.position.set(...o); m.castShadow = true; m.userData = { s, o }; head.add(m); return m;
  });

  // ---- hair
  const hair = hairParts(look.hairStyle, field, look.hair);
  const hairMat = own(std({ roughness: look.hairStyle === "slick" ? .34 : .6 }));
  hairMat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHair;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvHair = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vHair;
      float hh(float n) { return fract(sin(n * 91.7) * 43758.5); }
      float strand(float x) { float i = floor(x), f = fract(x); return mix(hh(i), hh(i + 1.), f * f * (3. - 2. * f)); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      float hA = atan(vHair.x, vHair.z + 8.5) + sin(vHair.y * .55) * .025, hS = strand(hA * 46.) * .5 + strand(hA * 118. + 7.) * .32 + strand(hA * 230. + 3.) * .18;
      hS = mix(.5, hS, smoothstep(1.2, 4., length(vHair.xz - vec2(0., -8.5)))); diffuseColor.rgb *= .5 + hS;`);
  };
  hairMat.customProgramCacheKey = () => "tand-hair";
  const hat = extra.has("captain") || extra.has("cap") || extra.has("viking");
  if (hair.parts.length) {
    const m = new THREE.Mesh(own(mergeColored(hair.parts)), hairMat); m.castShadow = m.receiveShadow = true; head.add(m);
    if (hat) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 12.4) { p.setX(i, p.getX(i) * .86); p.setZ(i, (p.getZ(i) + 8.3) * .86 - 8.3); p.setY(i, min(p.getY(i), 15)); } }
  }
  if (hair.inst.length) {
    const cone = !!hair.inst[0].d, geo = own(cone && hair.inst[0].thin ? new THREE.ConeGeometry(.42, 3.1, 5, 1, true).translate(0, 1.2, 0) : cone ? new THREE.ConeGeometry(.85, 3.4, 7, 3).translate(0, 1.2, 0) : new THREE.IcosahedronGeometry(1, 1));
    const use = hat ? hair.inst.filter(h => h.p[1] < 11.5) : hair.inst, im = new THREE.InstancedMesh(geo, own(new THREE.MeshStandardMaterial({ roughness: .75, envMapIntensity: ENV })), use.length), o = new THREE.Object3D(), Y = new THREE.Vector3(0, 1, 0), hc = new THREE.Color(look.hair);
    use.forEach((h, i) => { o.position.set(...h.p); o.scale.setScalar(h.s); if (cone) o.quaternion.setFromUnitVectors(Y, new THREE.Vector3(...h.d).normalize()); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, tmp.copy(hc).multiplyScalar(h.t)); });
    im.castShadow = true; im.frustumCulled = false; head.add(im); trash.push(im);
  }

  // ---- glasses
  if (look.glasses) {
    const type = look.glasses, fc = look.glassesColor || (type === "cat" ? "#c2264b" : type === "square" ? "#2a2430" : "#b8862f"), f = [], lens = [];
    const cx = S.eyeX + .05, cy = S.eyeY - .25, cz = S.eyeZ + R + 1.25, rr = R + .9;
    const shape = a => { const c = cos(a), s = sin(a); if (type === "round") return [c * rr, s * rr]; const x = sgnPow(c, .5) * rr * 1.06, y = sgnPow(s, .5) * rr * .86; return type === "cat" ? [x, y + max(0, c) * max(0, s) * 1.6] : [x, y]; };
    const wire = type === "round" ? .17 : .27;
    for (const s of [-1, 1]) {
      const pts = Array.from({ length: 48 }, (_, i) => { const [x, y] = shape(i / 48 * 2 * PI); return new THREE.Vector3(s * (cx + x), cy + y, cz - (x > 0 ? x * x * .06 : 0)); });
      f.push({ geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, wire, 8, true), color: fc });
      lens.push({ geo: grid(32, 1, (u, v) => { const [x, y] = shape(u * 2 * PI); return [s * (cx + x * v), cy + y * v, cz + .05 - (x > 0 ? x * x * .06 : 0) * v]; }), color: "#e8f6ff" });
      f.push({ geo: limb([[s * (cx + rr * 1.0), cy + .5, cz - .35], [s * (earX * .97 + .25), cy + .6, -2.5], [s * (earX + .35), cy + .4, -6.5], [s * (earX + .3), cy - .9, -8.4]], [wire, wire * 1.1, wire * 1.1, wire], 8, 20), color: fc });
    }
    f.push({ geo: limb([[-(cx - rr), cy + .35, cz], [0, cy + .85, cz + .3], [cx - rr, cy + .35, cz]], [wire, wire, wire], 8, 12), color: fc });
    add(head, mergeColored(f), std({ roughness: .3, metalness: type === "round" ? .85 : .1 }));
    add(head, mergeColored(lens), std({ roughness: .03, transparent: true, opacity: .13, side: THREE.DoubleSide, depthWrite: false }), false);
  }

  // ---- things worn on the head
  const gear = [], gold = "#f0b93a";
  // band around the skull at height y; rad = extra thickness
  const around = (y, rad, a, tilt = 0) => [sin(a) * (7.55 + rad), y + cos(a) * tilt, -8.3 + cos(a) * (9.65 + rad)];
  if (extra.has("captain")) {
    const prof = [[12.2, .55], [12.3, .9], [14.4, 1.0], [14.5, .8]], top = [[14.4, .7], [15.3, 2.0], [16.6, 2.9], [17.4, 2.5], [17.8, .5], [17.9, -3], [17.8, -7.4]];
    gear.push({ geo: grid(56, 3, (u, v) => { const p = prof[Math.round(v * 3)]; return around(p[0], p[1], u * 2 * PI, .5); }), color: "#1d2b50" });
    gear.push({ geo: grid(56, 6, (u, v) => { const p = top[Math.round(v * 6)]; return around(p[0], p[1], u * 2 * PI, .9); }), color: "#f6f3ea" });
    gear.push({ geo: grid(56, 2, (u, v) => { const a = u * 2 * PI, p = around(13.0 + v * .5, 1.12, a, .5); return p; }), color: gold });
    gear.push({ geo: grid(30, 8, (u, v) => { const a = (u - .5) * 2.1, r = v < .5 ? v * 2 : 2 - v * 2, e = r * 2.9 * pow(cos(a * 1.42), .6), p = around(12.5, .7 + (Number.isFinite(e) ? e : 0), a, .5); p[1] -= r * r * 1.5 + (v > .5 ? .22 : 0); return p; }, false), color: "#15151c" });
    gear.push({ geo: new THREE.TorusGeometry(.62, .16, 8, 20, PI * 1.05), color: gold, pos: [0, 15.2, 3.75], rot: [-.2, 0, PI] }, { geo: new THREE.CylinderGeometry(.14, .14, 1.7, 8), color: gold, pos: [0, 15.4, 3.75], rot: [-.2, 0, 0] }, { geo: new THREE.CylinderGeometry(.12, .12, 1, 8), color: gold, pos: [0, 15.9, 3.7], rot: [0, 0, PI / 2] }, { geo: new THREE.TorusGeometry(.24, .1, 8, 16), color: gold, pos: [0, 16.4, 3.55] });
  }
  if (extra.has("cap")) {
    const cap = look.capColor || "#e2483d";
    gear.push({ geo: grid(56, 14, (u, v) => { const a = u * 2 * PI, t = v * PI / 2; return [sin(a) * 8.5 * cos(t), 11.9 + sin(t) * 6.1 + cos(a) * cos(t) * .5, -8.3 + cos(a) * 10.6 * cos(t)]; }), color: cap });
    gear.push({ geo: grid(28, 8, (u, v) => { const a = (u - .5) * 1.9, r = v < .5 ? v * 2 : 2 - v * 2, e = r * 5.6 * pow(max(0, cos(a * 1.55)), .45); return [sin(a) * (8.4 + e * .4), 12.2 - r * r * .9 - abs(sin(a)) * r * 1.2 - (v > .5 ? .25 : 0), -8.3 + cos(a) * 10.5 + e]; }, false), color: "#f7f1e3" });
    gear.push({ geo: new THREE.SphereGeometry(.6, 12, 8), color: "#f7f1e3", pos: [0, 18, -8.3], scale: [1, .6, 1] });
  }
  if (extra.has("viking")) {
    gear.push({ geo: grid(48, 10, (u, v) => { const a = u * 2 * PI, t = v * PI / 2; return [sin(a) * 8.6 * cos(t), 11.6 + sin(t) * 7.4 + cos(a) * cos(t) * .5, -8.3 + cos(a) * 10.7 * cos(t)]; }), color: "#aeb9c2" });
    gear.push({ geo: grid(48, 4, (u, v) => around([11.2, 11.2, 13.2, 13.2, 11.2][Math.round(v * 4)], [.9, 1.5, 1.3, .8, .9][Math.round(v * 4)], u * 2 * PI, .5)), color: "#c78a35" });
    gear.push({ geo: limb([[0, 12.6, 2.9], [0, 16.6, -.4], [0, 19, -5], [0, 19.2, -10]], [[.9, .3], [.9, .3], [.9, .3], [.8, .3]], 8, 14), color: "#c78a35" });
    for (let i = 0; i < 12; i++) { const p = around(12.2, 1.45, i / 12 * 2 * PI + .26, .5); gear.push({ geo: new THREE.SphereGeometry(.42, 8, 6), color: "#f0dba0", pos: p }); }
    for (const s of [-1, 1]) gear.push({ geo: limb([[s * 7.6, 14.2, -7.6], [s * 11.6, 15, -7.2], [s * 14, 18, -6.6], [s * 13.8, 22, -6]], [1.9, 1.7, 1.1, .12], 12, 18), color: "#f3e6c8" }, { geo: new THREE.TorusGeometry(1.95, .4, 8, 18), color: "#c78a35", pos: [s * 8.5, 14.3, -7.5], rot: [0, PI / 2, s * .25] });
  }
  if (extra.has("mirror") || extra.has("mask")) {
    gear.push({ geo: grid(56, 2, (u, v) => around(11.6 + v * 1.5, .75 + (look.hairStyle === "none" ? 0 : .5), u * 2 * PI, .4), true), color: "#26303c" });
    gear.push({ geo: new THREE.CylinderGeometry(2.3, 2.3, .4, 32), color: "#f2f5f7", pos: [0, 13.6, 3.0], rot: [PI / 2 - .25, 0, 0] }, { geo: new THREE.TorusGeometry(2.3, .28, 10, 36), color: "#9aa7b4", pos: [0, 13.65, 3.15], rot: [-.25, 0, 0] }, { geo: new THREE.CylinderGeometry(.55, .55, .2, 20), color: "#20262e", pos: [0, 13.7, 3.25], rot: [PI / 2 - .25, 0, 0] });
  }
  if (extra.has("bow")) {
    const b = "#ff4f7b"; for (const s of [-1, 1]) gear.push({ geo: new THREE.SphereGeometry(1, 16, 10), color: b, pos: [4 + s * 1.5, 16 - s * .55, -2.6], rot: [0, .2, -.35 + s * .1], scale: [1.5, 1.05, .6] });
    gear.push({ geo: new THREE.SphereGeometry(.65, 12, 10), color: "#d92f5e", pos: [4, 16, -2.3] });
  }
  if (gear.length) add(head, mergeColored(gear), std({ roughness: .42, metalness: extra.has("viking") ? .35 : 0, side: THREE.DoubleSide }));

  if (extra.has("plaster")) {
    const f = [], ca = cos(.5), sa = sin(.5), patch = (hw, hh, lift, color) => f.push({ geo: grid(12, 4, (u, v) => { const x = (u * 2 - 1) * hw, y = (v * 2 - 1) * hh * sqrt(max(.25, 1 - pow(abs(u * 2 - 1), 8))), p = at(3.2 + x * ca - y * sa, 10.9 + x * sa + y * ca); return [p[0], p[1], p[2] + lift]; }, false), color });
    patch(1.9, .62, .09, "#eab27c"); patch(.62, .5, .13, "#f7dcb8"); add(head, mergeColored(f), std({ roughness: .8, side: THREE.DoubleSide }), false);
  }

  // ---- sweat
  const drops = new THREE.InstancedMesh(own(new THREE.SphereGeometry(.32, 8, 6)), own(new THREE.MeshStandardMaterial({ color: "#d9f2ff", roughness: .04, transparent: true, opacity: .6 })), 5);
  drops.visible = false; drops.frustumCulled = false; head.add(drops); trash.push(drops);
  const tracks = [-4.6, -2.2, .4, 3.0, 5.0].map((x, i) => Array.from({ length: 7 }, (_, k) => { const y = 12 - k * (abs(x) > 4 ? 1.5 : .42), p = at(x, y); return new THREE.Vector3(p[0], p[1], p[2] + .08); }));

  // ---- body
  const k = child ? .7 : old ? .95 : 1, shirt = look.shirt || (vamp ? "#1c1a26" : child ? "#8d6bd1" : old ? "#5d7f9c" : "#d9654b"), pants = look.pants || (vamp ? "#17151f" : "#3b4a68");
  body.scale.setScalar(k); body.position.set(0, -7.6 + 9 * k, -9.5 + 9.5 * k);
  const chest = new THREE.Group(); chest.position.z = -19; body.add(chest);
  const SEC = [[-8.6, 5.2, 5.0, -9.2], [-9.6, 5.9, 5.3, -9.3], [-11, 8.4, 5.6, -9.6], [-12.6, 12.6, 6.4, -9.9], [-14.8, 16.2, 7.4, -10.2], [-18, 18, 8.6, -10.4], [-28, 17.4, 9.5, -10.3], [-42, 15.6, 9.7, -10.2], [-54, 16, 9.4, -10.4], [-64, 15.6, 7.8, -11]];
  const sec = y => { let i = 0; while (i < SEC.length - 2 && y < SEC[i + 1][0]) i++; const a = SEC[i], b = SEC[i + 1], t = clamp((y - a[0]) / (b[0] - a[0])); return a.map((v, n) => lerp(v, b[n], t)); };
  const torso = grid(34, 20, (u, v) => { const y = lerp(-8.6, -64, pow(v, 1.5)), [, w, d, z] = sec(y), a = u * 2 * PI; return [w * sgnPow(cos(a), .8), y, z + 19 + d * sgnPow(sin(a), .8)]; });
  const cloth = [{ geo: torso, color: shirt }];
  if (!vamp) cloth.push({ geo: grid(28, 6, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI; return [cos(a) * (5.75 + cos(b) * .5), -9.5 - sin(b) * .8, 9.8 + sin(a) * (5.45 + cos(b) * .5)]; }), color: hex(new THREE.Color(shirt).multiplyScalar(.8)) });
  else {
    cloth.push({ geo: grid(30, 8, (u, v) => { const a = (u - .5) * 3.9, r = 7 + v * 4.2; return [sin(a) * r, -13 + v * (13 + 3 * cos(a * 1.4 + PI)), 10.4 - cos(a) * (r - 1.6)]; }, false), color: "#c21f3a" });
    cloth.push({ geo: grid(30, 8, (u, v) => { const a = (.5 - u) * 3.9, r = 7.35 + v * 4.3; return [sin(a) * r, -13 + v * (13.1 + 3 * cos(a * 1.4 + PI)), 10.4 - cos(a) * (r - 1.6)]; }, false), color: "#17141f" });
  }
  if (extra.has("bowtie")) { for (const s of [-1, 1]) cloth.push({ geo: limb([[s * .4, -10.6, 16.9], [s * 2.4, -10.5, 17.1], [s * 4.8, -10.4, 16.4]], [[.7, .6], [1.5, .8], [2.5, .7]], 12, 10), color: "#c81f3f" }); cloth.push({ geo: new THREE.SphereGeometry(1.05, 12, 10), color: "#9c1530", pos: [0, -10.6, 17.2] }); }
  if (extra.has("tie")) cloth.push({ geo: limb([[0, -9.4, 16.2], [0, -11.4, 16.9]], [[1.7, 1], [1.2, .9]], 12, 6), color: "#2d4f8f" }, { geo: limb([[0, -11, 17.2], [0, -30, 19.2], [0, -46, 19.6], [0, -50, 19.4]], [[1.2, .4], [2.4, .4], [3.4, .4], [.3, .3]], 10, 20), color: "#2d4f8f" });
  if (extra.has("mask")) cloth.push({ geo: grid(26, 16, (u, v) => { const a = (u - .5) * 2.7, r = 7.1 + .28 * sin(v * 6 * PI) + 1.3 * cos(a) * sin(v * PI); return [sin(a) * r, -10.6 + v * 4.6 - cos(a) * .6, 9.2 + cos(a) * r]; }, false), color: "#8fd3e8" });
  const checked = look.shirtStyle === "check";
  let check = null;
  if (checked) {                                    // fine check: planar uv from the front, so torso and sleeves share one cloth
    check = own(canvasTex(64, 64, (g, W) => { g.fillStyle = "#f4f5f8"; g.fillRect(0, 0, W, W); g.fillStyle = "rgba(38,46,84,.62)"; for (let i = 0; i < W; i += 16) { g.fillRect(i, 0, 8, W); g.fillRect(0, i, W, 8); } }));
    check.wrapS = check.wrapT = THREE.RepeatWrapping;
    cloth.length = 0; cloth.push({ geo: torso, color: "#fff" });
    // white T-shirt at the neck and a folded collar
    add(chest, mergeColored([{ geo: grid(28, 6, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI; return [cos(a) * (5.6 + cos(b) * .4), -9.7 - sin(b) * .7, 9.8 + sin(a) * (5.35 + cos(b) * .4)]; }), color: "#fbfbf8" }]), std({ roughness: .9 }));
    const flap = s => ({ geo: grid(18, 6, (u, v) => { const a = PI / 2 - s * (.42 + u * 2.6), d = v * (3.4 - 1.5 * u) , r = 6.0 + sin(v * 2.2) * .9 + v * 1.5 * (.6 + .4 * u); return [cos(a) * r * 1.03, -8.7 + .7 * sin(u * PI) - d - pow(1 - u, 3) * 2.1, 9.8 + sin(a) * r]; }, false), color: "#fff" });
    const flaps = mergeColored([flap(1), flap(-1)]); planar(flaps); add(chest, flaps, std({ roughness: .85, map: check, side: THREE.DoubleSide }));
  }
  const clothGeo = mergeColored(cloth); if (checked) planar(clothGeo);
  if (checked) add(chest, clothGeo, std({ roughness: .85, map: check })); else add(chest, clothGeo, std({ roughness: .85, side: vamp || extra.has("mask") ? THREE.DoubleSide : THREE.FrontSide }));
  const bibG = grid(16, 14, (u, v) => { const x = (u - .5) * 23, y = -12.6 - (1 - v) * 24, [, w, d, z] = sec(y - max(0, 1 - abs(x) / 6) * 0); return [x, y - gauss(x, 5) * v * 1.2, z + 19 + d * pow(max(0, 1 - pow(abs(x / w), 2.5)), .4) + .55 + sin(x * .9 + y * .12) * .14]; }, false);
  add(chest, bibG, new THREE.MeshStandardMaterial({ map: own(bibTex()), roughness: .8, envMapIntensity: ENV, side: THREE.DoubleSide }));

  const arms = [-1, 1].map(s => {
    const a = new THREE.Group(); a.position.set(s * 17, -17, -10); body.add(a);
    const hand = [{ geo: limb([[s * 6.6, -37.6, 9.5], [s * 6.2, -41, 11.9], [s * 5.9, -44, 14]], [[2.2, 1.7], [3.3, 1.8], [2.7, 1.5]], 14, 12), color: hex(skin) }];
    for (let f = 0; f < 4; f++) hand.push({ geo: limb([[s * (8.2 - f * 1.5), -43.4, 14.0], [s * (8.4 - f * 1.6), -46.3, 15.6], [s * (8.2 - f * 1.5), -48, 14.4]], [.92, .88, .72], 8, 7), color: hex(skin) });
    hand.push({ geo: limb([[s * 3.8, -40.4, 12], [s * 2.6, -43, 13.8], [s * 3, -45, 14.6]], [1.1, .95, .75], 8, 7), color: hex(skin) });
    const sleeve = limb([[0, 1, 0], [s * 4.4, -9, -.6], [s * 7.6, -22, -1.5], [s * 7.2, -31, 4], [s * 6.6, -38, 9.6]], [[4.6, 4.6], [4.4, 4.6], [3.8, 4], [3.2, 3.3], [2.7, 2.6]], 14, 16);
    if (checked) { const g = mergeColored([{ geo: sleeve, color: "#fff" }]); planar(g); add(a, g, std({ roughness: .85, map: check })); add(a, mergeColored(hand), std({ roughness: .7 })); }
    else add(a, mergeColored([{ geo: sleeve, color: shirt }, ...hand]), std({ roughness: .7 })); a.userData.s = s; return a;
  });
  const legs = new THREE.Group(); legs.position.set(0, -60, -11); legs.rotation.x = -35 * PI / 180; body.add(legs);
  const shoeCol = look.shoes || (child ? "#e23c5a" : "#3a2c26"), leg = [];
  for (const s of [-1, 1]) {
    leg.push({ geo: limb([[s * 7, 4, -1], [s * 8.4, -16, 1], [s * 8.8, -42, 1.6], [s * 8.6, -64, -2], [s * 8.2, -80, -4]], [[8.4, 8.2], [8, 7.6], [6, 6], [4.8, 5], [3.8, 4]], 16, 16), color: pants });
    leg.push({ geo: limb([[s * 8.2, -78, -5.4], [s * 8.8, -84, -5], [s * 9.4, -85, 1], [s * 10, -85, 8]], [[3.4, 3.2], [3.9, 3.8], [3.8, 3.5], [3, 2.6]], 12, 12), color: shoeCol });
    leg.push({ geo: limb([[s * 8.7, -87.6, -7], [s * 9.4, -87.9, 1], [s * 10.1, -87.6, 9.4]], [[3.4, 1], [3.7, 1], [2.9, .9]], 10, 8), color: "#f3efe6" });
  }
  add(legs, mergeColored(leg), std({ roughness: .75 }));
  if (child) add(legs, mergeColored([{ geo: rbox(48, 34, 11, 4), color: "#ffc24b", pos: [0, -16, -15.2] }]), std({ roughness: .6 }));

  // ------------------------------------------------------------------ animation
  const cur = { ...MOODS.calm }, idle = (t, a, b) => sin(t * a) * .6 + sin(t * b + 1.3) * .4;
  let goal = MOODS.calm, moodName = "calm", openT = 0, talk = 0, talkPhase = 0, jolt = 0, blink = 0, nextBlink = 2, shown = NaN, dirty = true, gaze = null, dart = [0, 0], nextDart = 1, yaw = 0, pitch = 0, sweatT = 0, openness = 0, browAt = 1e9;
  const v3 = new THREE.Vector3(), obj = new THREE.Object3D();

  function reshape(o) {
    shownOpen = o;
    const { smile, sad, grim, droop } = cur, w = 1 - o * .45;     // expressions soften when the mouth is stretched
    const cy = (smile * .75 - sad * .62) * w, cx = (smile * .45 + grim * .42) * w, cz = -(smile * .4 + grim * .15) * w;
    const up = (grim * .34 + max(0, smile - .4) * .2) * w, dn = (grim * .42 + max(0, smile - .4) * .3 - sad * .16) * w, dr = droop * lerp(1, .55, o);
    for (let i = 0, k = 0; i < nv; i++, k += 3) {
      let x = shut[k] + (open[k] - shut[k]) * o, y = shut[k + 1] + (open[k + 1] - shut[k + 1]) * o, z = shut[k + 2] + (open[k + 2] - shut[k + 2]) * o;
      const l = wL[i], r = wR[i], c = wC[i];
      x += (r - l) * cx; y += (l + r) * cy + wU[i] * up - wD[i] * dn; z += (l + r) * cz;
      if (r > 0 && dr) { y -= r * .8 * dr; z += r * .12 * dr; x -= r * .1 * dr; }
      if (dr && x > 0) y -= wD[i] * min(1, x) * .28 * dr;
      if (c) { const s = max(0, smile) * .34 + max(0, grim) * .22; z += c * s; y += c * s * .7; }
      pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
    }
    nostrils.position.y = o * NOSE_LIFT;
    fastNormals(pos, faceIdx, nor);
    faceGeo.attributes.position.needsUpdate = faceGeo.attributes.normal.needsUpdate = true;
    beard?.();
  }

  const api = {
    group,
    /** Actual jaw opening shown this frame (includes speech) — feed it to the inner mouth's setOpen. */
    get openness() { return openness; },
    get mood() { return moodName; },
    setOpen(v) { openT = clamp(v); },
    setMood(name) { if (MOODS[name]) { goal = MOODS[name]; moodName = name; } },
    lookAt(p) { gaze = p ? (gaze || new THREE.Vector3()).copy(p) : null; },
    flinch(strength = .5) { jolt = max(jolt, clamp(strength)); },
    speak(seconds = 1.5) { talk = max(talk, seconds); },
    update(dt, t) {
      dt = min(dt, .1);
      const e = 1 - exp(-dt * 9); let moved = 0;
      for (const n in cur) { const d = (goal[n] - cur[n]) * e; cur[n] += d; moved += abs(d); }
      // jaw
      let o = openT;
      if (talk > 0) { talk -= dt; talkPhase += dt * (9 + 3 * sin(t * 2.1)); o = max(o, .05 + .3 * abs(sin(talkPhase)) * (.55 + .45 * sin(talkPhase * .37)) * min(1, talk * 5)); }
      if (jolt > 0) jolt = max(0, jolt - dt * 1.9);
      openness = o;
      if (dirty || abs(o - shown) > .0005 || moved > .0008) { reshape(o); shown = o; dirty = false; }
      // eyes
      nextBlink -= dt; if (nextBlink < 0) { blink = 1; nextBlink = moodName === "nervous" ? .7 + Math.random() * 1.4 : moodName === "sleepy" ? 1.8 + Math.random() * 2 : 2 + Math.random() * 3.5; }
      blink = max(0, blink - dt * (moodName === "sleepy" ? 1.6 : 5.5));
      const shutK = max(sin(min(1, blink) * PI), smooth(.05, .3, jolt));
      nextDart -= dt; if (nextDart < 0) { const n = moodName === "nervous" || moodName === "scared"; nextDart = n ? .25 + Math.random() * .7 : 1 + Math.random() * 2.5; const amp = n ? .34 : .1; dart = [(Math.random() - .5) * 2 * amp, (Math.random() - .5) * amp]; }
      let ty = dart[0], tp = dart[1];
      if (gaze) { v3.copy(gaze).sub(obj.position.set(0, S.eyeY - DY, S.eyeZ)); const l = hypot(v3.x, v3.z); ty = clamp(Math.atan2(v3.x, max(4, v3.z)), -.5, .5) + dart[0] * .15; tp = clamp(-Math.atan2(v3.y, l), -.4, .5) + dart[1] * .15; }
      const g = 1 - exp(-dt * 16); yaw += (ty - yaw) * g; pitch += (tp - pitch) * g;
      const wide = 1 - shutK;
      for (const { s, ball, up, lo } of eyes) {
        // eyes cross a little when something comes close
        const cross = gaze && gaze.z < 14 ? .1 : .02;
        ball.rotation.set(pitch, yaw - s * cross, 0);
        const lid = clamp((cur.lid > 0 ? cur.lid * (look.lidOpen ?? 1) : cur.lid) * (cur.droop > .3 && s > 0 ? 1 - .35 * cur.droop : 1), -.1, 1.2) * wide;
        up.rotation.x = lerp(.3, -.72, lid) + pitch * .35 * wide; up.rotation.z = -s * cur.bt * .22;
        lo.rotation.x = lerp(.3, .62 - cur.low * .3, min(1, max(lid, 0) * 2.5)); lo.rotation.z = s * cur.low * .06;
      }
      for (const b of brows) {
        const { s, o: p } = b.userData, y = cur.by * .7 + cur.bt * .25 - shutK * .16 - jolt * .4;
        b.position.set(p[0] - s * (cur.bt < 0 ? .25 : 0) * wide, p[1] + y + (cur.droop && s < 0 ? cur.droop * .35 : 0), p[2] - y * .12); b.rotation.z = -s * (cur.bt - jolt * .5) * .62;
      }
      if (photo) { const y = cur.by * .55 + cur.bt * .15 - shutK * .1 - jolt * .3, k = y * 9 + cur.bt + o * 31; if (abs(k - browAt) > .004) { browAt = k; photo(o, y, cur.bt, wide); } }
      // tremble and jolt move the whole head
      const sh = cur.shake * .035, q = jolt * jolt;
      head.position.set(sin(t * 41) * sh + sin(t * 47) * q * .12, -DY + sin(t * 53 + 1) * sh * .7, -q * .35);
      head.rotation.set(-q * .035 + sin(t * 37) * q * .01, sin(t * 33) * q * .02, sin(t * 29) * q * .02);
      // body
      const rate = moodName === "scared" ? 5 : moodName === "nervous" ? 3 : moodName === "sleepy" ? 1 : 1.6;
      sweatT += dt; chest.scale.z = 1 + .016 * sin(t * rate); chest.position.y = q * .8;
      for (const a of arms) { a.rotation.x = -q * .22 - cur.shake * .012 * (1 + sin(t * 31 + a.userData.s)); a.rotation.z = a.userData.s * q * .1; }
      legs.rotation.z = cur.smile > .8 ? sin(t * 5) * .025 : sin(t * 27) * cur.shake * .006; legs.rotation.x = -35 * PI / 180 - q * .12;
      drops.visible = cur.sweat > .05;
      if (drops.visible) {
        const n = tracks.length;
        for (let i = 0; i < n; i++) {
          const f = (sweatT * .16 + i * .37) % 1, tr = tracks[i], a = f * 5.99, b = a | 0, vis = i / n < cur.sweat ? smooth(0, .15, f) * smooth(1, .85, f) : 0;
          obj.position.lerpVectors(tr[b], tr[b + 1], a - b); obj.scale.set(vis, vis * 1.45, vis * .8); obj.updateMatrix(); drops.setMatrixAt(i, obj.matrix);
        }
        drops.instanceMatrix.needsUpdate = true;
      }
    },
    /** Free GPU memory when the patient leaves. */
    ready,
    dispose() { gone = true; group.removeFromParent(); for (const o of trash) o.dispose?.(); },
  };
  api.update(0, 0);
  return api;
}
