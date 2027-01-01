// Mouth interior: teeth, gums, tongue, palate, throat and everything that can be treated.
// Mouth space, 1 unit = 1 cm. Every tooth is a crown surface P(u,v) over a disc: the centre of the disc is
// the chewing surface and the rim sits under the gum, so there is no texture seam and no pole on the sides.
// Conditions live in per-tooth masks sampled over that disc and painted with a 3D brush.
import * as THREE from "three";

const T = 112, TT = T * T, RIM = .47, GRID = 26;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };
function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let u = x - xi, v = y - yi, w = z - zi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const l = k => lerp(lerp(hash(xi, yi, zi + k), hash(xi + 1, yi, zi + k), u), lerp(hash(xi, yi + 1, zi + k), hash(xi + 1, yi + 1, zi + k), u), v);
  return lerp(l(0), l(1), w);
}
// Smooth curve through [x, y] pairs, linear outside the ends.
function curve(pts) {
  const n = pts.length, m = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    return (b[1] - a[1]) / (b[0] - a[0]);
  });
  for (let i = 1; i < n - 1; i++) if ((pts[i][1] - pts[i - 1][1]) * (pts[i + 1][1] - pts[i][1]) <= 0) m[i] = 0;
  return x => {
    if (x <= pts[0][0]) return pts[0][1] + (x - pts[0][0]) * m[0];
    if (x >= pts[n - 1][0]) return pts[n - 1][1] + (x - pts[n - 1][0]) * m[n - 1];
    let i = 0; while (x > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * pts[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}

/* ---------- Tooth shapes. Local axes: +X distal, +Y towards the bite, +Z towards lip or cheek. ---------- */
// w = width along the arch, d = depth cheek to tongue, H = crown height. Cusps: [x, z, height, slope] in half sizes.
const INCISOR = {
  A: [[0, .8], [.3, .89], [.72, 1], [1, .98]], zf: [[0, .8], [.3, 1], [.65, .82], [1, .4]], zb: [[0, -.86], [.2, -.86], [.5, -.3], [.8, .02], [1, .14]],
  prof: [[0, 1], [.6, 1], [.86, .986], [.97, .94], [1, .85], [1, .45], [1, 0], [1, -.22]],
};
const PREMOLAR = {
  A: [[0, .76], [.35, .9], [.68, 1], [1, .86]], zf: [[0, .84], [.3, 1], [.7, .92], [1, .7]], zb: [[0, -.84], [.45, -1], [.75, -.95], [1, -.74]],
  prof: [[0, 1], [.72, 1], [.92, .955], [1, .84], [1, .45], [1, 0], [1, -.22]],
};
const MOLAR = {
  A: [[0, .86], [.4, .95], [.7, 1], [1, .92]], zf: [[0, .9], [.25, 1], [.7, .94], [1, .74]], zb: [[0, -.88], [.45, -1], [.8, -.95], [1, -.78]],
  prof: [[0, 1], [.76, 1], [.93, .95], [1, .83], [1, .45], [1, 0], [1, -.22]],
};
const RIDGES = [[-.86, -.4, -.86, .4, -.055, .95], [.86, -.4, .86, .4, -.065, .95]];
const SHAPES = {
  u1: { ...INCISOR, w: .87, d: .7, H: 1.02, n: 2.5, edge: .07, distal: .05 },
  u2: { ...INCISOR, w: .67, d: .62, H: .88, n: 2.35, edge: .09, distal: .08 },
  u3: { ...INCISOR, w: .78, d: .8, H: 1.02, n: 2.15, tip: .3, zf: [[0, .8], [.3, 1], [.65, .88], [1, .34]], zb: [[0, -.86], [.25, -.88], [.55, -.45], [1, .02]] },
  u4: { ...PREMOLAR, w: .72, d: .92, H: .84, n: 2.3, cusps: [[0, .56, 0, .8], [-.06, -.56, -.05, .8]], ridges: RIDGES },
  u5: { ...PREMOLAR, w: .7, d: .92, H: .78, n: 2.35, cusps: [[0, .55, 0, .75], [0, -.55, -.02, .75]], ridges: RIDGES },
  u6: { ...MOLAR, w: 1.03, d: 1.12, H: .76, n: 2.9, shear: .1, cusps: [[-.45, .58, -.01, .72], [.42, .55, -.02, .74], [-.36, -.52, 0, .66], [.52, -.6, -.06, .85]], ridges: [...RIDGES, [-.2, -.3, .3, .34, -.1, .95]] },
  u7: { ...MOLAR, w: .96, d: 1.08, H: .72, n: 2.75, shear: .13, cusps: [[-.45, .56, -.01, .74], [.4, .5, -.04, .78], [-.32, -.52, 0, .68], [.5, -.6, -.1, .9]], ridges: RIDGES },
  l1: { ...INCISOR, w: .54, d: .6, H: .84, n: 2.4, edge: .03, distal: .01 },
  l2: { ...INCISOR, w: .59, d: .63, H: .87, n: 2.4, edge: .04, distal: .03 },
  l3: { ...INCISOR, w: .7, d: .76, H: 1.02, n: 2.15, tip: .26, zf: [[0, .8], [.3, 1], [.65, .86], [1, .3]], zb: [[0, -.86], [.25, -.84], [.55, -.4], [1, 0]] },
  l4: { ...PREMOLAR, w: .71, d: .8, H: .86, n: 2.15, cusps: [[0, .4, 0, .62], [-.1, -.62, -.17, .9]], ridges: RIDGES },
  l5: { ...PREMOLAR, w: .73, d: .85, H: .8, n: 2.3, cusps: [[0, .46, 0, .72], [-.38, -.52, -.05, .9], [.42, -.5, -.09, .95]], ridges: RIDGES },
  l6: { ...MOLAR, w: 1.12, d: 1.04, H: .75, n: 3, shear: -.03, cusps: [[-.52, .52, -.01, .76], [.1, .58, -.02, .8], [.7, .34, -.06, .95], [-.46, -.55, 0, .74], [.4, -.54, -.02, .76]], ridges: RIDGES },
  l7: { ...MOLAR, w: 1.05, d: 1.02, H: .72, n: 2.95, cusps: [[-.46, .53, -.01, .74], [.46, .52, -.03, .76], [-.46, -.53, 0, .74], [.46, -.52, -.02, .76]], ridges: RIDGES },
};

const baked = {};
function shape(key) {
  if (baked[key]) return baked[key];
  const S = SHAPES[key], a = S.w / 2, b = S.d / 2, H = S.H;
  const A = curve(S.A), Zf = curve(S.zf), Zb = curve(S.zb);
  // Resample the profile by arc length so mask texels have about the same size everywhere.
  const fine = [], P = S.prof, segs = 24;
  const px = curve(P.map((p, i) => [i, p[0]])), py = curve(P.map((p, i) => [i, p[1]]));
  let len = 0, ox = 0, oy = H;
  for (let i = 0; i <= (P.length - 1) * segs; i++) {
    const rho = Math.min(1, px(i / segs)), h = py(i / segs), half = (Zf(h) - Zb(h)) / 2 * b;
    const x = rho * (A(h) * a * .7 + half * .3), y = h * H;
    len += Math.hypot(x - ox, y - oy); ox = x; oy = y; fine.push([len, rho, h]);
  }
  const LUT = 160, rhoL = new Float32Array(LUT + 1), hL = new Float32Array(LUT + 1);
  for (let i = 0, j = 0; i <= LUT; i++) {
    const s = i / LUT * len; while (j < fine.length - 2 && fine[j + 1][0] < s) j++;
    const t = clamp((s - fine[j][0]) / (fine[j + 1][0] - fine[j][0] || 1));
    rhoL[i] = lerp(fine[j][1], fine[j + 1][1], t); hL[i] = lerp(fine[j][2], fine[j + 1][2], t);
  }
  const cusps = (S.cusps || []).map(c => [c[0] * a, c[1] * b, c[2], c[3]]);
  const ridges = (S.ridges || []).map(r => [r[0] * a, r[1] * b, r[2] * a, r[3] * b, r[4], r[5]]);
  const out = [0, 0, 0, 0, 0]; // x, y, z, fissure, level h
  const at = (r, c, s) => {
    let rho, h;
    if (r >= 1) { rho = 1; h = hL[LUT] - (r - 1) * len / H; }
    else { const f = r * LUT, i = Math.floor(f), t = f - i; rho = lerp(rhoL[i], rhoL[i + 1], t); h = lerp(hL[i], hL[i + 1], t); }
    const zf = Zf(h) * b, zb = Zb(h) * b, k = rho * (Math.abs(c) ** S.n + Math.abs(s) ** S.n) ** (-1 / S.n);
    let x = k * c * A(h) * a, z = (zf + zb) / 2 + k * s * (zf - zb) / 2, y = h * H, fis = 0;
    if (S.cusps) {
      let best = -9, second = -9;
      for (const q of cusps) {
        const d = q[2] + .05 * q[3] - q[3] * Math.sqrt((x - q[0]) ** 2 + (z - q[1]) ** 2 + .0025);
        if (d > best) { second = best; best = d; } else if (d > second) second = d;
      }
      for (const q of ridges) {
        const vx = q[2] - q[0], vz = q[3] - q[1], t = clamp(((x - q[0]) * vx + (z - q[1]) * vz) / (vx * vx + vz * vz));
        const d = q[4] - q[5] * Math.sqrt((x - q[0] - vx * t) ** 2 + (z - q[1] - vz * t) ** 2 + .0016);
        if (d > best) { second = best; best = d; } else if (d > second) second = d;
      }
      const w = smooth(.5, .97, h), gap = best - second;
      fis = Math.exp(-((gap / .03) ** 2)) * w;
      y += (Math.max(best, -.3) - fis * .022) * w;
      // developmental grooves run a little way down the sides
      z -= Math.sign(z) * .03 * Math.exp(-((gap / .05) ** 2)) * smooth(.3, .8, h) * smooth(.75, 1, Math.abs(z) / b);
    } else {
      const X = x / a, w = smooth(.45, 1, h);
      if (S.tip) y -= S.tip * (Math.sqrt((X + .06) ** 2 + .012) - .11) * w;
      else y -= (S.edge * Math.abs(X) ** 5 + S.distal * Math.max(0, X) ** 2 + .008 * (1 + Math.cos(X * 9.4))) * w;
      if (s > 0) z -= .009 * (Math.exp(-(((X - .36) / .13) ** 2)) + Math.exp(-(((X + .36) / .13) ** 2))) * smooth(.1, .5, h) * k;
      else z += .045 * Math.exp(-((X / .55) ** 2)) * Math.exp(-(((h - .62) / .2) ** 2)) * -s; // hollow behind the edge
    }
    x += (S.shear || 0) * z;
    out[0] = x; out[1] = y; out[2] = z; out[3] = fis; out[4] = h;
    return out;
  };
  // Bake positions and object-space normals.
  const pos = new Float32Array(TT * 4), nrm = new Float32Array(TT * 3), half = new Uint16Array(TT * 4), valid = new Uint8Array(TT);
  for (let j = 0, i = 0; j < T; j++) for (let q = 0; q < T; q++, i++) {
    const u = ((q + .5) / T - .5) / RIM, v = ((j + .5) / T - .5) / RIM, r = Math.hypot(u, v) || 1e-6, o = at(r, u / r, v / r);
    pos[i * 4] = o[0]; pos[i * 4 + 1] = o[1]; pos[i * 4 + 2] = o[2]; pos[i * 4 + 3] = o[3]; valid[i] = r < .97 ? 1 : 0;
  }
  const toHalf = THREE.DataUtils.toHalfFloat;
  for (let j = 0, i = 0; j < T; j++) for (let q = 0; q < T; q++, i++) {
    const l = q ? i - 1 : i, r = q < T - 1 ? i + 1 : i, d = j ? i - T : i, t = j < T - 1 ? i + T : i;
    const ux = pos[r * 4] - pos[l * 4], uy = pos[r * 4 + 1] - pos[l * 4 + 1], uz = pos[r * 4 + 2] - pos[l * 4 + 2];
    const vx = pos[t * 4] - pos[d * 4], vy = pos[t * 4 + 1] - pos[d * 4 + 1], vz = pos[t * 4 + 2] - pos[d * 4 + 2];
    let nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux; const L = Math.hypot(nx, ny, nz) || 1;
    nx /= L; ny /= L; nz /= L; nrm[i * 3] = nx; nrm[i * 3 + 1] = ny; nrm[i * 3 + 2] = nz;
    half[i * 4] = toHalf(nx); half[i * 4 + 1] = toHalf(ny); half[i * 4 + 2] = toHalf(nz); half[i * 4 + 3] = toHalf(pos[i * 4 + 3]);
  }
  const tex = new THREE.DataTexture(half, T, T, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true;
  // mesh rings: evenly spaced on chewing teeth, gathered where the biting edge turns on front teeth
  const rings = [], K = GRID / 2, cum = [0];
  for (let i = 1, last = 0; i <= LUT; i++) {
    const dx = (rhoL[i] - rhoL[i - 1]) * a, dy = (hL[i - 1] - hL[i]) * H, turn = Math.atan2(dy, Math.max(1e-6, dx));
    cum.push(cum[i - 1] + 1 / LUT + (S.cusps ? 0 : .45 * Math.abs(turn - last))); last = turn;
  }
  for (let i = 0, j = 0; i <= K; i++) { const w = i / K * cum[LUT]; while (j < LUT - 1 && cum[j + 1] < w) j++; rings.push(i === K ? 1 : (j + (w - cum[j]) / (cum[j + 1] - cum[j])) / LUT); }
  const g = new THREE.BufferGeometry(), n1 = GRID + 1, gp = [], gn = [], gu = [], idx = [];
  for (let j = 0; j < n1; j++) for (let i = 0; i < n1; i++) {
    const x = i / GRID * 2 - 1, y = j / GRID * 2 - 1; let r, th;
    if (Math.abs(x) > Math.abs(y)) { r = x; th = Math.PI / 4 * y / x; } else { r = y; th = y ? Math.PI / 2 - Math.PI / 4 * x / y : 0; }
    r = Math.sign(r) * rings[Math.round(Math.abs(r) * GRID / 2)];
    const u = r * Math.cos(th), v = r * Math.sin(th), R = Math.hypot(u, v), o = at(Math.min(R, .9999), R ? u / R : 1, R ? v / R : 0);
    gp.push(o[0], o[1], o[2]); gu.push(.5 + u * RIM, .5 + v * RIM);
    const k = texel(.5 + u * RIM, .5 + v * RIM) * 3; gn.push(nrm[k], nrm[k + 1], nrm[k + 2]);
    if (i < GRID && j < GRID) { const p = j * n1 + i; if ((i < GRID / 2) === (j < GRID / 2)) idx.push(p, p + n1, p + n1 + 1, p, p + n1 + 1, p + 1); else idx.push(p, p + n1, p + 1, p + 1, p + n1, p + n1 + 1); }
  }
  g.setAttribute("position", new THREE.Float32BufferAttribute(gp, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(gn, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(gu, 2)); g.setIndex(idx); g.computeBoundingSphere(); g.computeBoundingBox();
  return baked[key] = { S, a, b, H, pos, nrm, valid, tex, geometry: g, zf: Zf(.06) * b, zb: Zb(.06) * b };
}
const texel = (u, v) => clamp(Math.floor(v * T), 0, T - 1) * T + clamp(Math.floor(u * T), 0, T - 1);

function rootGeometry(sh, n) {
  const list = [], roots = n > 5 ? [[-.45, .3], [.45, .3], [0, -.5]] : [[0, 0]], L = n > 5 ? 1.15 : n === 3 ? 1.6 : 1.25;
  for (const [rx, rz] of roots) {
    const g = new THREE.CylinderGeometry(1, 1, 1, 14, 10), p = g.attributes.position, many = roots.length > 1;
    for (let i = 0; i < p.count; i++) {
      const t = .5 - p.getY(i), s = lerp(many ? .62 : .84, .16, t ** 1.5), spread = many ? smooth(0, .5, t) : 1;
      const X = p.getX(i) * sh.a * (many ? .86 : .93) * lerp(1, s, spread) * (many ? lerp(1, .62, spread) : s / Math.max(.2, lerp(1, s, spread)));
      const Z = p.getZ(i) * sh.b * (many ? .86 : .93) * lerp(1, s, spread) * (many ? lerp(1, .62, spread) : s / Math.max(.2, lerp(1, s, spread)));
      p.setXYZ(i, X + rx * sh.a * spread * (1 - .25 * t) + .1 * t * t, .06 - t * L, Z + rz * sh.b * spread);
    }
    g.computeVertexNormals(); list.push(g);
  }
  return list;
}

/* ---------- Tooth material ---------- */
const NOISE = `
float tHash(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float tNoise(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(tHash(i),tHash(i+vec3(1,0,0)),f.x),mix(tHash(i+vec3(0,1,0)),tHash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(tHash(i+vec3(0,0,1)),tHash(i+vec3(1,0,1)),f.x),mix(tHash(i+vec3(0,1,1)),tHash(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 bumpN(vec3 N, vec2 dH, vec3 P, float face){ vec3 sx = dFdx(P), sy = dFdy(P), r1 = cross(sy, N), r2 = cross(N, sx);
  float det = dot(sx, r1) * face; return normalize(abs(det) * N - sign(det) * (dH.x * r1 + dH.y * r2)); }`;
const blankTex = () => { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; };
let BLANK = null;

function toothMaterial(sh, tone, dark) {
  BLANK = BLANK || blankTex();
  const m = new THREE.MeshStandardMaterial({ color: tone, roughness: .2, metalness: 0, envMapIntensity: .75 });
  const u = m.userData.u = {
    uShape: { value: sh.tex }, uA: { value: BLANK }, uB: { value: BLANK }, uSize: { value: new THREE.Vector3(sh.a, sh.H, sh.b) },
    uDark: { value: dark }, uMark: { value: 0 }, uCrack: { value: 0 }, uChip: { value: 0 }, uStump: { value: 0 }, uPrep: { value: 0 }, uCrown: { value: 0 },
    uFront: { value: sh.S.cusps ? 0 : 1 }, uSeed: { value: 0 },
  };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
      uniform sampler2D uA, uB; uniform vec3 uSize; uniform float uChip, uStump; varying vec2 vT; varying vec3 vL; varying float vChip;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
      vT = uv; vL = position; vec4 mA = texture2D(uA, uv), mB = texture2D(uB, uv);
      transformed += objectNormal * (mA.g * .03 - mB.r * (1. - mB.g) * .15);
      transformed.xz *= mix(1., .8, uStump); transformed.y *= mix(1., .8, uStump);
      vec3 cn = normalize(vec3(.75, .62, .12)); vChip = (dot(transformed - vec3(uSize.x * .3, uSize.y * .86, 0.), cn)) * uChip;
      if (vChip > 0.) transformed -= cn * vChip;`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      uniform sampler2D uShape, uA, uB; uniform vec3 uSize; uniform mat3 normalMatrix;
      uniform float uDark, uMark, uCrack, uPrep, uCrown, uFront, uSeed; varying vec2 vT; varying vec3 vL; varying float vChip;
      float kPl, kTa, kDe, kHole, kFill, kCure, kRough, kEtch, kCrack, kN, kN2; ${NOISE}
      float hgt(vec2 p){ vec4 a = texture2D(uA, p), b = texture2D(uB, p); return a.g * .055 + a.r * .012 - b.r * (1. - b.g) * .15; }`)
      .replace("#include <map_fragment>", `#include <map_fragment>
      vec4 mA = texture2D(uA, vT), mB = texture2D(uB, vT), sh = texture2D(uShape, vT);
      vec3 sp = vL + uSeed * 7.; kN = tNoise(sp * 13.); kN2 = tNoise(sp * 41.);
      float grain = (kN - .5) * .55 + (kN2 - .5) * .35, lv = vL.y / uSize.y, xx = abs(vL.x) / uSize.x;
      kPl = smoothstep(.12, .55, mA.r + grain * mA.r * 1.2); kTa = smoothstep(.2, .5, mA.g + grain * mA.g * 1.3);
      kDe = smoothstep(.1, .75, mA.b + grain * .5 * mA.b); kEtch = mA.a; kHole = mB.r; kFill = smoothstep(.15, .6, mB.g); kCure = mB.b; kRough = mB.a;
      vec3 en = diffuseColor.rgb;
      en *= mix(vec3(1.), vec3(.95, .82, .62), (1. - smoothstep(-.05, .5, lv)) * .75);
      en = mix(en, vec3(.60, .68, .76), uFront * smoothstep(.74, 1.0, lv) * .6);
      en *= .97 + .06 * tNoise(vec3(vL.x * 7., vL.y * 2., vL.z * 7.) + uSeed);
      en = mix(en, vec3(.30, .17, .075), sh.a * (.42 + .3 * kN) * (1. - uFront));
      if (uCrown > 1.5) en = vec3(1., .66, .24); else if (uCrown > .5) en = mix(vec3(.84, .80, .72), vec3(.72, .60, .45), sh.a * .3);
      float cj = mix(vL.z, vL.y, uFront), cx = vL.x - uSize.x * .1 - (tNoise(vec3(cj * 9., uSeed, 2.)) - .5) * .22 - (tNoise(vec3(cj * 30., uSeed, 5.)) - .5) * .05;
      kCrack = uCrack * smoothstep(.024, .006, abs(cx)) * smoothstep(-.1, .25, lv);
      vec3 dentin = vec3(.80, .58, .30) * (.85 + .25 * kN);
      en = mix(en, vec3(.13, .065, .03), kCrack * .85);
      en = mix(en, dentin * mix(1. - .72 * kHole, .95, uPrep), smoothstep(.04, .3, kHole));
      en = mix(en, dentin * .9, smoothstep(0., .015, vChip));
      en = mix(en, mix(vec3(.36, .15, .04), vec3(.04, .017, .008), smoothstep(.35, .95, kDe)), kDe * .96);
      en = mix(en, vec3(.93, .95, .96), kEtch * .8);
      vec3 fil = mix(vec3(.62, .74, .92), diffuseColor.rgb * 1.03, kCure);
      en = mix(en, fil, kFill);
      en = mix(en, vec3(.80, .66, .25) * (.75 + .4 * kN), kPl * .88);
      en = mix(en, mix(vec3(.25, .135, .042), vec3(.62, .44, .17), kN * .65 + kN2 * .35), kTa);
      diffuseColor.rgb = en;`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
      roughnessFactor = mix(.16 + .1 * kN, .13, step(.5, uCrown));
      roughnessFactor = mix(roughnessFactor, .55, max(smoothstep(.04, .3, kHole), smoothstep(0., .015, vChip)) * (1. - kFill));
      roughnessFactor = mix(roughnessFactor, mix(.12, .2, kCure) + kRough * .5, kFill);
      roughnessFactor = mix(roughnessFactor, .72, max(max(kPl * .85, kTa), max(kDe * .7, kEtch)));`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
      metalnessFactor = step(1.5, uCrown);`)
      .replace("#include <normal_fragment_maps>", `
      normal = normalize(normalMatrix * sh.xyz); if (dot(normal, vViewPosition) < -.2 * length(vViewPosition)) normal = -normal;
      if (vChip > 0.) normal = normalize(normalMatrix * vec3(.75 + (kN - .5) * .8, .62 + (kN2 - .5) * .5, .12));
      { const float e = 1.2 / ${T}.; vec2 g = vec2(hgt(vT + vec2(e, 0.)) - hgt(vT - vec2(e, 0.)), hgt(vT + vec2(0., e)) - hgt(vT - vec2(0., e))) / (2. * e);
        vec2 dH = vec2(dot(g, dFdx(vT)), dot(g, dFdy(vT)));
        float n = kTa * (kN * .05 + kN2 * .025) + kPl * (kN2 * .012 + kN * .012) + kHole * (1. - kFill) * kN * .015 + kRough * kFill * kN2 * .008 - kCrack * .012;
        normal = bumpN(normal, dH + vec2(dFdx(n), dFdy(n)), -vViewPosition, faceDirection); }`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      { vec3 V = normalize(vViewPosition); float f = 1. - clamp(dot(normal, V), 0., 1.);
        totalEmissiveRadiance += vec3(.02, .85, .75) * uMark * (.10 + pow(f, 1.6) * 1.3);
        totalEmissiveRadiance += vec3(.02, .06, .16) * kFill * (1. - kCure);
        if (uCrown < 1.5) totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .72, .55) * .05; }`)
      .replace("#include <opaque_fragment>", `
      { float ao = mix(.42, 1., smoothstep(.68, 1.0, 1. - .34 * xx * xx * xx * xx + .1 * lv)); ao *= mix(.6, 1., smoothstep(-.03, .22, lv)); ao *= 1. - .3 * sh.a * (1. - uFront);
        outgoingLight *= mix(vec3(1.), vec3(ao, ao * .93, ao * .9), .85) * uDark * (1. - .5 * kDe); }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => "tand-tooth";
  return m;
}

/* ---------- Soft tissue ---------- */
const HINGE = new THREE.Vector3(0, .9, -6.6), OPEN = .53, SLIDE = .7;

function tissueMaterial(shared, tongue) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .34, envMapIntensity: .75, side: tongue ? THREE.FrontSide : THREE.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
      attribute vec2 aTooth; uniform float uInfl[28]; uniform float uTime; varying vec3 vP; varying float vInfl;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
      vP = position; vInfl = aTooth.x < 0. ? 0. : uInfl[int(aTooth.x + .5)] * aTooth.y;
      transformed += objectNormal * vInfl * .035;
      ${tongue ? "float k = smoothstep(-4.8, -.9, position.z); transformed.y += k * .07 * sin(uTime * 1.3 + position.z * 1.4) ; transformed.x += k * k * .06 * sin(uTime * .7 + position.z);" : ""}`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      uniform vec2 uNumb; varying vec3 vP; varying float vInfl; float tN, tM; ${NOISE}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      tN = tNoise(vP * 5.); tM = tNoise(vP * ${tongue ? "30." : "17."});
      diffuseColor.rgb *= .88 + .2 * tN;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .035, .055), clamp(vInfl, 0., 1.) * .62);
      float nb = smoothstep(.1, .8, vP.x) * uNumb.y + smoothstep(.1, .8, -vP.x) * uNumb.x;
      diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(.5, .3, .2)) * vec3(1.25, 1.02, 1.08), nb * .5);
      ${tongue ? "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .52, .50), smoothstep(.5, .8, tM) * .16 * smoothstep(.2, .9, vColor.g * 4.));" : ""}`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
      roughnessFactor = ${tongue ? ".42 + .2 * tM" : ".26 + .2 * tN"};`)
      .replace("#include <normal_fragment_maps>", `
      { float n = ${tongue ? "tM * .012 + tN * .02" : "(tM * .005 + tN * .014) * smoothstep(-6., -4., vP.z)"}; normal = bumpN(normal, vec2(dFdx(n), dFdy(n)), -vViewPosition, faceDirection); }`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      { float f = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .3, .25) * (.05 + .16 * f * f); }`)
      .replace("#include <opaque_fragment>", `outgoingLight *= mix(.05, 1., smoothstep(-6.6, -1.8, vP.z));
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => "tand-tissue" + (tongue ? 1 : 0);
  return m;
}

function arch(W, D, z0) { // arc-length table of a slightly squared half ellipse
  const pts = [[0, 0, z0]], n = 2.3; let len = 0;
  for (let i = 1; i <= 400; i++) {
    const p = i / 400 * Math.PI / 2, x = W * Math.sin(p) ** (2 / n), z = z0 - D + D * Math.max(0, Math.cos(p)) ** (2 / n), q = pts[i - 1];
    len += Math.hypot(x - q[1], z - q[2]); pts.push([len, x, z]);
  }
  const at = s => {
    if (s >= len) return [W, z0 - D - (s - len)];
    let a = 0, b = 400; while (b - a > 1) { const m = (a + b) >> 1; if (pts[m][0] > s) b = m; else a = m; }
    const t = (s - pts[a][0]) / (pts[b][0] - pts[a][0]); return [lerp(pts[a][1], pts[b][1], t), lerp(pts[a][2], pts[b][2], t)];
  };
  return s => { // signed: + = viewer's right. returns position and outward normal
    const S = Math.abs(s), g = s < 0 ? -1 : 1, p = at(S), q = at(S + .04), r = S > .04 ? at(S - .04) : [-at(.04 - S)[0], at(.04 - S)[1]];
    const tx = q[0] - r[0], tz = q[1] - r[1], l = Math.hypot(tx, tz);
    return { x: g * p[0], z: p[1], nx: g * -tz / l, nz: tx / l };
  };
}

const NAMES = ["", "framtand", "liten framtand", "hörntand", "främre premolar", "bakre premolar", "kindtand", "bakre kindtand"];
const nameOf = (up, n, right) => {
  const s = `${right ? "höger" : "vänster"} ${up ? "över" : "under"}`;
  const word = NAMES[n].startsWith("liten") ? "sidoframtand" : n === 4 ? "främre premolar" : n === 5 ? "bakre premolar" : n === 7 ? "bakre kindtand" : NAMES[n];
  const full = word.includes(" ") ? `${word.split(" ")[0]} ${s}${word.split(" ")[1]}` : s + word;
  return full[0].toUpperCase() + full.slice(1);
};

export function createMouth() {
  const group = new THREE.Group(), upper = new THREE.Group(), jaw = new THREE.Group(); group.name = "mouth"; group.add(upper, jaw);
  const teeth = new Map(), order = [], meshes = [], byMesh = new Map();
  const infl = new Float32Array(28), shared = { uInfl: { value: infl }, uTime: { value: 0 }, uNumb: { value: new THREE.Vector2() } };
  const V = new THREE.Vector3(), V2 = new THREE.Vector3(), M = new THREE.Matrix4();
  let open = 0, marked = null, numb = null;

  /* ---------- Teeth in their arches ---------- */
  const jaws = [true, false].map(up => {
    const path = up ? arch(2.36, 4.35, .12) : arch(2.2, 4.2, -.2), half = [], squeeze = up ? .9 : .89;
    let s = 0;
    for (let n = 1; n <= 7; n++) { const sh = shape((up ? "u" : "l") + n), w = sh.S.w * squeeze; half.push({ n, sh, s: s + w / 2, w: w / 2 }); s += w; }
    return { up, path, half, end: s };
  });
  const tilt = { u: [0, .12, .1, .03, -.02, -.03, .02, .06], l: [0, .1, .08, .02, -.04, -.08, -.13, -.17] };
  for (const J of jaws) for (const right of [true, false]) for (const q of J.half) {
    const { n, sh } = q, id = (J.up ? right ? "1" : "2" : right ? "4" : "3") + n, g = J.path(right ? -q.s : q.s), i = order.length;
    // bite plane: tips just overlap, lower molars rise slightly towards the back
    const bite = J.up ? (n < 3 ? -.1 : n === 3 ? -.14 : -.02) + (n === 2 ? .05 : 0) : (n === 3 ? .06 : 0) - .02, y = J.up ? bite + sh.H : bite - sh.H;
    const tooth = new THREE.Group(), jit = k => hash(+id, k, 3) - .5;
    const Y = new THREE.Vector3(0, J.up ? -1 : 1, 0), Z = new THREE.Vector3(g.nx, 0, g.nz), X = new THREE.Vector3().crossVectors(Y, Z);
    tooth.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z));
    tooth.rotateX(tilt[J.up ? "u" : "l"][n] + jit(1) * .04).rotateY(jit(2) * .09).rotateZ(jit(4) * .04);
    tooth.position.set(g.x, y, g.z);
    // distal direction = away from the midline along the arch
    const mirror = X.x * -g.nz * (right ? 1 : -1) + X.z * g.nx * (right ? 1 : -1) > 0 ? 1 : -1;
    const tone = new THREE.Color().setHSL(.115 + jit(5) * .012, n === 3 ? .5 : .42, (n === 3 ? .69 : .73) + jit(6) * .025);
    const mat = toothMaterial(sh, tone, lerp(1, .8, smooth(-.5, -4.5, g.z))); mat.userData.u.uSeed.value = hash(+id, 9, 1);
    const mesh = new THREE.Mesh(sh.geometry, mat); mesh.scale.x = mirror; mesh.receiveShadow = true; mesh.name = "tand " + id;
    tooth.add(mesh); (J.up ? upper : jaw).add(tooth); meshes.push(mesh); byMesh.set(mesh, id); order.push(id);
    const t = { id, group: tooth, name: nameOf(J.up, n, right), mesh, mat, u: mat.userData.u, sh, n, up: J.up, index: i, mirror, right, home: tooth.position.clone(), homeQ: tooth.quaternion.clone(), cond: null, m: null, looseness: 0, loose: 0, wob: 0, missing: false, crown: 0, anim: null };
    teeth.set(id, t);
    t.reach = null; t.gumLine = J.up ? (n < 4 ? .3 : .2) : (n < 4 ? .26 : .18);
  }

  /* ---------- Gums, palate, floor of the mouth, cheeks, throat ---------- */
  const PINK = [.84, .47, .47], DEEP = [.74, .31, .33], RED = [.55, .16, .18], CREST = [.89, .57, .55];
  const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  class Builder {
    p = []; c = []; t = []; i = [];
    vert(x, y, z, c, ti = -1, tw = 0) { this.p.push(x, y, z); this.c.push(c[0] ** 2.2, c[1] ** 2.2, c[2] ** 2.2); this.t.push(ti, tw); return this.p.length / 3 - 1; }
    grid(nu, nv, f, flip) {
      const b = this.p.length / 3;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) this.vert(...f(i / nu, j / nv, i, j));
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, d = a + nu + 1; flip ? this.i.push(a, d, a + 1, a + 1, d, d + 1) : this.i.push(a, a + 1, d, a + 1, d + 1, d); }
    }
    build() {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3));
      g.setAttribute("aTooth", new THREE.Float32BufferAttribute(this.t, 2)); g.setIndex(this.i); g.computeVertexNormals();
      // weld normals across the joins between the sheets
      const map = new Map(), n = g.attributes.normal, p = this.p;
      for (let i = 0; i < n.count; i++) {
        const k = `${Math.round(p[i * 3] * 500)},${Math.round(p[i * 3 + 1] * 500)},${Math.round(p[i * 3 + 2] * 500)}`, o = map.get(k);
        if (o) { o.l.push(i); o.n.add(V.fromBufferAttribute(n, i)); } else map.set(k, { l: [i], n: new THREE.Vector3().fromBufferAttribute(n, i) });
      }
      for (const o of map.values()) if (o.l.length > 1) { o.n.normalize(); for (const i of o.l) n.setXYZ(i, o.n.x, o.n.y, o.n.z); }
      g.computeBoundingSphere(); return g;
    }
  }
  const edges = {};
  const gumMeshes = jaws.map(J => {
    const B = new Builder(), sg = J.up ? 1 : -1, END = J.end + .45, NS = 140;
    const cen = J.half.map(q => q.s), pick1 = (f, S) => { // value blended between tooth centres
      if (S <= cen[0]) return f(J.half[0]); for (let i = 0; i < 6; i++) if (S < cen[i + 1]) return lerp(f(J.half[i]), f(J.half[i + 1]), smooth(cen[i], cen[i + 1], S)); return f(J.half[6]);
    };
    const profile = s => {
      const S = Math.abs(s); let k = J.half.findIndex(q => S <= q.s + q.w); const past = k < 0; if (past) k = 6;
      const q = J.half[k], d = past ? 1 : Math.abs(S - q.s) / q.w, tail = past ? smooth(0, .45, S - J.end) : 0, tooth = teeth.get((J.up ? s < 0 ? "1" : "2" : s < 0 ? "4" : "3") + q.n);
      const cy = pick1(h => Math.abs(teeth.get((J.up ? "1" : "4") + h.n).home.y), S), emb = 1 - .3 * d ** 3;
      const F = pick1(h => h.sh.zf, S) * emb * (1 - .35 * tail), G = pick1(h => h.sh.zb, S) * emb * (1 - .35 * tail);
      const pap = (q.n < 4 ? .3 : .2) * d ** 2.4 * (S < .02 ? 1 : 1) * (1 - tail) - .03 + tail * .02, em = (1 - d * d) * (1 - tail);
      const col = lerp(.24, -pap * .85, smooth(.72, .98, d));
      const pts = [[F + .5, 1.2], [F + .24, .92], [F + .13 + .05 * em, .55], [F + .1 + .05 * em, .22], [F + .085, .04 - pap], [F + .035, -.035 - pap], [F - .05, .04 - pap * .95], [F * .5, lerp(.2, col, .8)], [(F + G) / 2, col], [G * .5, lerp(.2, col, .8)],
        [G + .05, .04 - pap * .9], [G - .035, -.03 - pap * .9], [G - .085, .05 - pap * .9], [G - .14, .3], [G - .24, .62], [G - .42, .85]];
      return { tooth, d, cy, pts, tail, g: J.path(s) };
    };
    const cols = [];
    for (let i = 0; i <= NS; i++) cols.push(profile((i / NS * 2 - 1) * END));
    const ptAt = (pr, v) => { const f = v * (pr.pts.length - 1), i = Math.min(pr.pts.length - 2, Math.floor(f)), t = f - i, P = k => pr.pts[clamp(k, 0, pr.pts.length - 1)];
      const cr = a => { const p0 = P(i - 1)[a], p1 = P(i)[a], p2 = P(i + 1)[a], p3 = P(i + 2)[a]; return p1 + .5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0))); };
      return [cr(0), cr(1)]; };
    // q samples follow the control points, extra dense around the rolled margin
    const QS = []; for (let k = 0; k <= 26; k++) QS.push(k / 26);
    const world = (pr, v) => { const [o, a] = ptAt(pr, v); return [pr.g.x + pr.g.nx * o, sg * (pr.cy + a), pr.g.z + pr.g.nz * o, a]; };
    B.grid(NS, QS.length - 1, (u, v, i, j) => {
      const pr = cols[i], w = world(pr, QS[j]), vv = QS[j] * 15, crest = Math.exp(-((Math.min(Math.abs(vv - 5), Math.abs(vv - 11)) / 1.1) ** 2)), under = vv > 6.2 && vv < 9.8 ? 1 - smooth(.7, 1, pr.d) : 0;
      let c = mixc(PINK, DEEP, smooth(.4, 1.15, w[3])); c = mixc(c, CREST, crest * .7); c = mixc(c, RED, under * .8);
      return [w[0], w[1], w[2], c, pr.tooth.index, smooth(.75, .0, w[3]) * (pr.tail ? 0 : 1) * (1 - under)];
    }, J.up);
    // the sheet between the two inner edges: hard palate with ridges, or the floor of the mouth
    const inner = [], hf = NS / 2, NV = 26, NR = 40; for (let i = 0; i <= hf; i++) inner.push(world(cols[hf + i], 1));
    const outer = []; for (let i = 0; i <= NS; i++) outer.push(world(cols[i], 0)); edges[J.up ? "u" : "l"] = outer;
    B.grid(NV, NR, (u, v) => {
      const f = v * hf, i = Math.min(hf - 1, Math.floor(f)), t = f - i, e = [0, 1, 2].map(k => lerp(inner[i][k], inner[i + 1][k], t)), X = u * 2 - 1, dome = 1 - Math.abs(X) ** 2.4;
      let y = e[1] + sg * dome * (J.up ? .75 : .12) * smooth(0, .35, v) * (J.up ? 1 : 1), c = mixc(PINK, DEEP, J.up ? .25 + .35 * v : .85);
      if (J.up) { // rugae and midline seam
        const ax = Math.abs(X * e[0]), rug = Math.sin((-e[2] - .5 + ax * .55) * 13) * smooth(.12, .3, ax) * smooth(1.35, .7, ax) * smooth(-2.6, -1.7, e[2]) * smooth(-.35, -.7, e[2]);
        y -= rug * .045 + .05 * Math.exp(-((ax / .07) ** 2)) * smooth(.05, .3, v); c = mixc(c, CREST, .25 * Math.max(0, rug));
      }
      return [X * e[0], y, e[2], c];
    }, J.up);
    if (J.up) {
      // soft palate falling towards the throat, with an arched free edge
      const e = inner[hf], hw = e[0], y0 = e[1];
      const soft = (X, f) => { const dome = 1 - Math.abs(X) ** 2.4; return [X * lerp(hw, hw * .92, f), y0 + dome * .75 * (1 - f * .25) - f * f * lerp(1.9, .75, dome) , e[2] - 1.25 * f]; };
      B.grid(NV, 10, (u, v) => { const p = soft(u * 2 - 1, v); return [...p, mixc(DEEP, RED, v * .5)]; }, true);
      const mid = soft(0, 1);
      B.grid(12, 9, (u, v) => { const r = .19 * Math.sin(Math.PI * clamp(v * .84 + .14)) ** .7 * (1 + .35 * v) * (v > .985 ? 0 : 1), a = u * Math.PI * 2; return [Math.cos(a) * r, mid[1] + .12 - v * .85, mid[2] + .02 + Math.sin(a) * r + v * .08, mixc(DEEP, RED, .35)]; });
      for (const s of [-1, 1]) for (const [z, r, k] of [[-5.3, .3, 1.16], [-6.0, .28, .92]]) B.grid(9, 12, (u, v) => {
        const a = u * Math.PI * 2, x = s * k * (hw * .62 + .5 * Math.sin(v * 1.9)); return [x + (Math.cos(a) * 1.5 + 1.25) * s, y0 + .8 - v * 3.9, z - .1 * v + Math.sin(a) * r, mixc(DEEP, RED, .3 + .4 * v)]; });
      // back wall of the throat
      B.grid(18, 12, (u, v) => { const a = (u - .5) * Math.PI * 1.15; return [Math.sin(a) * 3.5, 1.9 - v * 4.7, -4.9 - Math.cos(a) * 1.8, mixc(RED, [.2, .03, .04], smooth(.1, .8, v))]; });
    }
    const m = new THREE.Mesh(B.build(), tissueMaterial(shared, false)); m.receiveShadow = true; m.name = J.up ? "tandkött uppe" : "tandkött nere"; (J.up ? upper : jaw).add(m); return m;
  });
  gumMeshes[1].material = gumMeshes[0].material;

  // Inner cheeks: a sheet from the upper to the lower gum fold, restretched when the jaw moves.
  const NC = 22, NB = 9, cheekFrom = .4, cheekGeo = (() => {
    const B = new Builder();
    for (const s of [0, 1]) B.grid(NC, NB, (u, v) => [s, u, v, mixc(DEEP, RED, .12 + .25 * u)], s === 0);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(B.p.length, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(B.c, 3)); g.setAttribute("aTooth", new THREE.Float32BufferAttribute(B.t, 2)); g.setIndex(B.i); return g;
  })();
  const cheeks = new THREE.Mesh(cheekGeo, gumMeshes[0].material); cheeks.receiveShadow = true; cheeks.name = "kinder"; cheeks.frustumCulled = false; group.add(cheeks);
  function stretchCheeks() {
    const p = cheekGeo.attributes.position, U = edges.u, L = edges.l, N = U.length - 1; let k = 0;
    for (const s of [0, 1]) for (let j = 0; j <= NB; j++) for (let i = 0; i <= NC; i++, k++) {
      const f = lerp(cheekFrom, 1, i / NC) / 2, q = Math.round((s ? .5 + f : .5 - f) * N), a = U[q], b = L[q], v = j / NB; V.set(b[0], b[1], b[2]).applyMatrix4(jaw.matrix);
      const bulge = Math.sin(v * Math.PI) * lerp(.05, .5, smooth(0, .5, i / NC)) * lerp(.5, 1, open);
      p.setXYZ(k, lerp(a[0], V.x, v) + (s ? 1 : -1) * bulge, lerp(a[1], V.y, v), lerp(a[2], V.z, v));
    }
    p.needsUpdate = true; cheekGeo.computeVertexNormals(); cheekGeo.computeBoundingSphere();
  }

  // Tongue
  const tongue = (() => {
    const B = new Builder(), NU = 36, NV = 40;
    const width = curve([[0, 1.3], [.35, 1.48], [.65, 1.36], [.85, 1.1], [.94, .84], [.985, .46], [1, .05]]), high = curve([[0, .55], [.3, .62], [.7, .42], [.9, .3], [1, .03]]), mid = curve([[0, -.95], [.25, -.72], [.6, -.92], [.85, -.88], [1, -.8]]);
    B.grid(NU, NV, (u, v) => {
      const t = 1 - (1 - v) ** 1.35, a = u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), w = width(t), h = high(t), top = s > 0 ? 1 : .7, x = c * w * (1 - .12 * s * s);
      const groove = s > 0 ? .1 * Math.exp(-((x / .16) ** 2)) * smooth(.98, .7, t) * smooth(.05, .3, t) : 0;
      return [x, mid(t) + Math.sign(s) * Math.abs(s) ** .72 * h * top - groove, lerp(-5.5, -.78, t), s > 0 ? mixc([.74, .34, .36], [.84, .50, .49], .7 * s) : [.62, .22, .24]];
    }, false);
    const m = new THREE.Mesh(B.build(), tissueMaterial(shared, true)); m.receiveShadow = true; m.name = "tunga"; jaw.add(m); return m;
  })();

  /* ---------- Flakes, dust and spray ---------- */
  const NP = 72, flakes = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: .95 }), NP), parts = [], col = new THREE.Color(), O = new THREE.Object3D();
  flakes.frustumCulled = false; flakes.name = "flagor"; group.add(flakes); O.scale.setScalar(0); O.updateMatrix();
  for (let i = 0; i < NP; i++) { parts.push({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Vector3(), s: 0 }); flakes.setMatrixAt(i, O.matrix); flakes.setColorAt(i, col.set("#fff")); }
  flakes.visible = false; let nextP = 0, alive = 0;
  function burst(world, normal, n, color, size, speed) {
    group.worldToLocal(V.copy(world)); V2.copy(normal).transformDirection(M.copy(group.matrixWorld).invert());
    for (let i = 0; i < n; i++) {
      const q = parts[nextP]; if (q.life <= 0) alive++;
      q.life = .5 + Math.random() * .5; q.s = size * (.5 + Math.random()); q.p.copy(V).addScaledVector(V2, .02);
      q.v.set(Math.random() - .5, Math.random() - .3, Math.random() - .3).multiplyScalar(speed).addScaledVector(V2, speed * .8); q.r.set(Math.random() * 6, Math.random() * 6, 9 * (Math.random() - .5));
      flakes.setColorAt(nextP, col.set(color).multiplyScalar(.75 + Math.random() * .5)); nextP = (nextP + 1) % NP;
    }
    flakes.instanceColor.needsUpdate = true; flakes.visible = true;
  }

  /* ---------- Conditions ---------- */
  const CH = ["plaque", "tartar", "decay", "etch", "depth", "fill", "cure", "rough"];
  function masks(t) {
    if (t.m) return t.m;
    const m = { zone: new Uint8Array(TT), hole: new Uint8Array(TT), sum: {}, first: {} };
    for (const c of CH) { m[c] = new Float32Array(TT); m.sum[c] = 0; m.first[c] = 0; }
    m.a = new Uint8Array(TT * 4); m.b = new Uint8Array(TT * 4);
    const tex = d => { const x = new THREE.DataTexture(d, T, T); x.minFilter = x.magFilter = THREE.LinearFilter; x.needsUpdate = true; return x; };
    m.ta = tex(m.a); m.tb = tex(m.b); t.u.uA.value = m.ta; t.u.uB.value = m.tb;
    t.m = m; return m;
  }
  // Which part of the crown can the dentist actually see and touch? Coarse ray test against the teeth, gum and
  // tongue around it, from three likely camera positions with the mouth wide open. Only runs for treated teeth.
  const soups = {};
  function soup(up) { // all triangles of one jaw in jaw space
    if (soups[up]) return soups[up];
    const list = [], A = new THREE.Vector3(), add = (geo, m) => { const g = geo.attributes.position, x = geo.index; for (let i = 0; i < x.count; i++) { A.fromBufferAttribute(g, x.getX(i)); if (m) A.applyMatrix4(m); list.push(A.x, A.y, A.z); } };
    add(gumMeshes[up ? 0 : 1].geometry); if (!up) add(tongue.geometry);
    for (const t of teeth.values()) if (t.up === up) add(t.sh.geometry, new THREE.Matrix4().compose(t.home, t.homeQ, V2.set(t.mirror, 1, 1)));
    return soups[up] = new Float32Array(list);
  }
  function blocked(s, n, ox, oy, oz, dx, dy, dz) {
    for (let i = 0; i < n; i += 9) {
      const ax = s[i], ay = s[i + 1], az = s[i + 2], ex = s[i + 3] - ax, ey = s[i + 4] - ay, ez = s[i + 5] - az, fx = s[i + 6] - ax, fy = s[i + 7] - ay, fz = s[i + 8] - az;
      const px = dy * fz - dz * fy, py = dz * fx - dx * fz, pz = dx * fy - dy * fx, det = ex * px + ey * py + ez * pz; if (det > -1e-9 && det < 1e-9) continue;
      const tx = ox - ax, ty = oy - ay, tz = oz - az, u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue;
      const qx = ty * ez - tz * ey, qy = tz * ex - tx * ez, qz = tx * ey - ty * ex, v = (dx * qx + dy * qy + dz * qz) / det; if (v < 0 || u + v > 1) continue;
      if ((fx * qx + fy * qy + fz * qz) / det > .002) return true;
    }
    return false;
  }
  function reach(t) {
    if (t.reach) return t.reach;
    const { pos, nrm, valid } = t.sh, r = new Float32Array(TT), all = soup(t.up), step = 4, G = T / step, cell = new Float32Array(G * G), side = Math.sign(t.home.x), sg = t.up ? -1 : 1;
    const near = new Float32Array(all.length); let nn = 0;
    for (let i = 0; i < all.length; i += 9) { V.set(all[i] - t.home.x, all[i + 1] - t.home.y, all[i + 2] - t.home.z); if (V.lengthSq() < 4 && (nn += 9)) near.set(all.subarray(i, i + 9), nn - 9); }
    const back = new THREE.Matrix4().makeTranslation(0, HINGE.y, HINGE.z).multiply(new THREE.Matrix4().makeRotationX(OPEN)).multiply(new THREE.Matrix4().makeTranslation(0, -HINGE.y, -HINGE.z)); back.elements[14] += SLIDE; back.invert();
    const eyes = (t.n < 4 ? [[0, sg * .5, 11], [side * 1.5, 0, 8], [0, sg * 3, 9]] : [[-side * 1.2, sg * 5, 8], [0, sg * 7, 6], [side * .8, sg * 5, 7]]).map(e => { const v = new THREE.Vector3(...e); if (!t.up) v.applyMatrix4(back); return v; });
    const N = new THREE.Vector3(), P = new THREE.Vector3();
    for (let cj = 0; cj < G; cj++) for (let ci = 0; ci < G; ci++) {
      const i = (cj * step + 2) * T + ci * step + 2; if (!valid[i]) continue; let seen = 0;
      N.set(nrm[i * 3] * t.mirror, nrm[i * 3 + 1], nrm[i * 3 + 2]).applyQuaternion(t.homeQ); P.set(pos[i * 4] * t.mirror, pos[i * 4 + 1], pos[i * 4 + 2]).applyQuaternion(t.homeQ).add(t.home).addScaledVector(N, .02);
      for (const e of eyes) { V.copy(e).sub(P).normalize(); if (V.dot(N) > .2 && !blocked(near, nn, P.x, P.y, P.z, V.x, V.y, V.z)) seen++; }
      cell[cj * G + ci] = seen === 3 ? 1 : 0;
    }
    for (let j = 0, i = 0; j < T; j++) for (let q = 0; q < T; q++, i++) { // soft edge between cells
      const x = clamp((q - 1.5) / step, 0, G - 1.001), y = clamp((j - 1.5) / step, 0, G - 1.001), a = Math.floor(x), b = Math.floor(y), k = b * G + a;
      r[i] = valid[i] ? smooth(.5, .9, lerp(lerp(cell[k], cell[k + 1], x - a), lerp(cell[k + G], cell[k + G + 1], x - a), y - b)) : 0;
    }
    return t.reach = r;
  }
  const upload = (t, a = true, b = true) => {
    const m = t.m; if (!m) return;
    for (let i = 0, k = 0; i < TT; i++, k += 4) {
      if (a) { m.a[k] = m.plaque[i] * 255; m.a[k + 1] = m.tartar[i] * 255; m.a[k + 2] = m.decay[i] * 255; m.a[k + 3] = m.etch[i] * 255; }
      if (b) { m.b[k] = m.depth[i] * 255; m.b[k + 1] = m.fill[i] * 255; m.b[k + 2] = m.cure[i] * 255; m.b[k + 3] = m.rough[i] * 255; }
    }
    if (a) m.ta.needsUpdate = true; if (b) m.tb.needsUpdate = true;
  };
  // Tartar also sits behind the teeth, where only the mirror sees it. That part is never asked for.
  const tally = (t, m, c) => { const r = reach(t), f = m[c]; let s = 0; for (let i = 0; i < TT; i++) if (r[i] > 0) s += f[i]; m.sum[c] = m.first[c] = s; };
  const retally = (m, c) => { let s = 0; const f = m[c]; for (let i = 0; i < TT; i++) s += f[i]; m.sum[c] = m.first[c] = s; };
  const clearCh = (m, ...l) => { for (const c of l) { m[c].fill(0); m.sum[c] = m.first[c] = 0; } };

  function setCondition(id, c) {
    const t = teeth.get(String(id)); if (!t) return;
    const cond = t.cond = t.cond || { caries: 0, plaque: 0, tartar: 0, crack: 0 }, { pos, a, b, H, valid } = t.sh, seed = +t.id;
    const val = v => v === true ? 1 : v === false ? 0 : clamp(+v || 0);
    if (c.plaque !== undefined || c.tartar !== undefined || c.caries !== undefined || c.crack !== undefined) {
      const m = masks(t), r = reach(t);
      for (const k of ["plaque", "tartar"]) if (c[k] !== undefined) {
        const A = cond[k] = val(c[k]), f = m[k], tar = k === "tartar"; clearCh(m, k); if (!A) continue; let area = 0; for (let i = 0; i < TT; i++) area += r[i];
        // follow the gum line, and climb further up on teeth where the gum line is hard to see
        for (let grow = 1; grow < 9 && m.sum[k] < area * (tar ? .24 : .45) * A; grow *= 1.35) { for (let i = 0; i < TT; i++) {
          if (!valid[i] || (!r[i] && grow > 1)) continue; const x = pos[i * 4], y = pos[i * 4 + 1], z = pos[i * 4 + 2], up = y - t.gumLine * Math.min(1, Math.abs(x) / a) ** 2.4;
          const n = noise(x * 6 + seed, y * 6, z * 6 + (tar ? 9 : 0)), band = (tar ? .1 + .26 * A : .16 + .5 * A) * grow;
          let v = smooth(band * 1.15, band * .5, up + (n - .5) * band * .9);
          if (!tar) v = Math.max(v * (.55 + .5 * n), smooth(.62 - .22 * A, .8 - .2 * A, n) * .8, pos[i * 4 + 3] * .9 * A);
          v *= r[i] || .85; f[i] = v < .22 ? 0 : Math.min(1, v);
        } tally(t, m, k); }
      }
      if (c.caries !== undefined || c.crack !== undefined) {
        if (c.caries !== undefined) cond.caries = val(c.caries); if (c.crack !== undefined) cond.crack = val(c.crack);
        t.u.uCrack.value = cond.crack ? .5 + .5 * cond.crack : 0; t.u.uChip.value = cond.crack >= .5 ? 1 : 0; t.u.uStump.value = 0; t.u.uPrep.value = cond.crack ? 1 : 0;
        clearCh(m, "decay", "depth", "fill", "cure", "rough", "etch"); m.zone.fill(0); m.hole.fill(0); m.drilled = m.filledDone = m.curedDone = false; m.goal = 0;
        if (cond.caries || cond.crack) {
          const R = .1 + .16 * cond.caries, back = !!t.sh.S.cusps;
          // decay starts in the grooves of chewing teeth and on the visible face of front teeth
          let ci = 0, best = 1e9; const cx = back ? (hash(seed, 1, 7) - .5) * .3 * a : (hash(seed, 1, 7) < .5 ? -.42 : .42) * a, cy = H * (.4 + .15 * hash(seed, 2, 7));
          for (let i = 0; i < TT; i++) { if (r[i] < .6) continue; const d = back ? Math.hypot(pos[i * 4] - cx, pos[i * 4 + 2]) - pos[i * 4 + 3] * .08 + (pos[i * 4 + 1] < H * .55 ? 9 : 0) : Math.hypot(pos[i * 4] - cx, pos[i * 4 + 1] - cy) + (pos[i * 4 + 2] < 0 ? 9 : 0); if (d < best) { best = d; ci = i; } }
          const X = pos[ci * 4], Y = pos[ci * 4 + 1], Z = pos[ci * 4 + 2];
          for (let i = 0; i < TT; i++) {
            const x = pos[i * 4], y = pos[i * 4 + 1], z = pos[i * 4 + 2];
            if (cond.caries) {
              const d = Math.hypot(x - X, y - Y, z - Z), n = d + (noise(x * 9 + seed, y * 9, z * 9) - .5) * .12 - pos[i * 4 + 3] * .07, v = smooth(R * 1.12, R * .5, n);
              if (v > .12 && r[i] > .4) { m.decay[i] = v; m.zone[i] = 2; } else if (d < R + .1) m.zone[i] = 1;
            }
            if (cond.crack && r[i] > .5 && y > H * .3 && !m.zone[i]) m.zone[i] = 3; else if (cond.crack && !m.zone[i]) m.zone[i] = 1;
          }
          retally(m, "decay"); for (let i = 0; i < TT; i++) if (m.zone[i] > 1) m.goal += m.zone[i] === 3 ? .4 : .85;
        }
      }
      upload(t); infl[t.index] = cond.tartar * .9 + cond.plaque * .3;
    }
    if (c.loose !== undefined) { t.loose = val(c.loose); t.looseness = t.loose * .35; }
    if (c.missing !== undefined) { t.missing = !!c.missing; if (!t.missing) { t.anim = null; settle(t); } t.group.visible = !t.missing; }
  }
  const settle = t => { t.group.position.copy(t.home); t.group.quaternion.copy(t.homeQ); t.group.scale.setScalar(1); t.wob = 0; };
  function resetTooth(t) {
    if (t.m) { t.m.ta.dispose(); t.m.tb.dispose(); t.m = null; t.u.uA.value = t.u.uB.value = BLANK; }
    t.cond = null; t.crown = t.looseness = t.loose = 0; t.missing = false; t.anim = null; t.group.visible = true; settle(t);
    for (const k of ["uCrack", "uChip", "uStump", "uPrep", "uCrown", "uMark"]) t.u[k].value = 0;
    if (t.root) t.root.visible = false; infl[t.index] = 0;
  }
  function clearAll() { for (const t of teeth.values()) resetTooth(t); for (const p of parts) p.life = Math.min(p.life, .01); marked = null; setNumb(null); }

  /* ---------- Working on a tooth ---------- */
  const BRUSH = { scrape: .115, polish: .16, drill: .115, fill: .15, cure: .42, etch: .16 }, local = new THREE.Vector3(), nw = new THREE.Vector3(), pw = new THREE.Vector3();
  const res = (progress, done, mistake = false) => ({ progress: clamp(progress), done, mistake });
  function work(id, point, action, amount) {
    const t = teeth.get(String(id)), drill = action === "drill"; if (!t || t.missing) return res(0, false, drill);
    t.mesh.worldToLocal(local.copy(point));
    const { pos, nrm } = t.sh, R = action === "drill" && t.cond && t.cond.crack ? .2 : BRUSH[action], R2 = R * R, lx = local.x, ly = local.y, lz = local.z, m = masks(t);
    if (!R) return res(0, false);
    // One pass finds the nearest surface point and everything inside the brush.
    let near = 0, nd = 1e9, removed = 0, bad = false; const hit = work.hit; let nh = 0;
    for (let i = 0, k = 0; i < TT; i++, k += 4) {
      const dx = pos[k] - lx; if (dx > .45 || dx < -.45) continue; const dy = pos[k + 1] - ly, dz = pos[k + 2] - lz, d = dx * dx + dy * dy + dz * dz;
      if (d < nd) { nd = d; near = i; } if (d < R2) { hit[nh] = i; work.fall[nh++] = 1 - d / R2; }
    }
    const touching = nd < .02; nw.set(nrm[near * 3], nrm[near * 3 + 1], nrm[near * 3 + 2]).transformDirection(t.mesh.matrixWorld); pw.copy(point);
    let a = false, b = false, out;
    if (action === "scrape" || action === "polish") {
      const key = action === "scrape" ? "tartar" : "plaque", f = m[key], tar = action === "scrape", rc = reach(t);
      for (let q = 0; q < nh; q++) {
        const i = hit[q], v = f[i]; if (v > 0) {
          // tartar holds until it is weak enough, then comes off as a flake
          let n = v - amount * work.fall[q] * (tar ? 2 * (.3 + 1.4 * hash(Math.round(pos[i * 4] * 14), Math.round(pos[i * 4 + 1] * 14), Math.round(pos[i * 4 + 2] * 14))) : 2.2 * (.5 + noise(pos[i * 4] * 7, pos[i * 4 + 1] * 7, pos[i * 4 + 2] * 7)));
          if (n < (tar ? .3 : .12)) n = 0; f[i] = n; if (rc[i] > 0) removed += v - n; a = true;
        }
        if (!tar) { if (m.rough[i] > 0) { const n = Math.max(0, m.rough[i] - amount * work.fall[q] * 1.9); m.sum.rough += n - m.rough[i]; m.rough[i] = n < .1 ? 0 : n; b = true; } if (m.etch[i] > 0) { m.etch[i] = Math.max(0, m.etch[i] - amount * 4); a = true; } }
      }
      if (a) m.sum[key] = Math.max(0, m.sum[key] - removed);
      if (removed > 0) { work.dust += removed; const lim = tar ? 5 : 26; if (work.dust > lim) { const n = Math.min(4, Math.floor(work.dust / lim)); work.dust = 0; burst(pw, nw, n, tar ? "#86683a" : "#efe9d8", tar ? .028 : .013, tar ? 2.4 : 1.4); } }
      if (m.first[key] && m.sum[key] < m.first[key] * .02) { f.fill(0); m.sum[key] = 0; a = true; }
      if (!tar && m.first.rough && m.sum.rough < m.first.rough * .1) { m.rough.fill(0); m.sum.rough = 0; b = true; }
      const total = m.first[key] + (tar ? 0 : m.first.rough), left = m.sum[key] + (tar ? 0 : m.sum.rough);
      if (a && t.cond) infl[t.index] = .9 * t.cond.tartar * frac(m, "tartar") + .3 * t.cond.plaque * frac(m, "plaque");
      out = res(total ? 1 - left / total : 1, left <= 0);
    } else if (drill) {
      const inZone = touching && m.zone[near] > 0 && !m.fill[near] && !t.crown; bad = !inZone;
      for (let q = 0; q < nh; q++) {
        const i = hit[q], z = m.zone[i], v = m.depth[i], cap = z === 2 ? 1 : z === 3 ? .45 : z === 1 ? .5 : .22; if (v >= cap && !m.decay[i]) continue;
        const n = Math.min(cap, v + amount * Math.min(1, work.fall[q] * 1.6) * (z ? 1.7 : 1.2)); if (n > v) { m.depth[i] = n; m.sum.depth += n - v; removed += n - v; }
        if (m.fill[i]) { m.fill[i] = 0; m.cure[i] = m.rough[i] = 0; m.filledDone = m.curedDone = false; }
        if (m.decay[i]) { m.decay[i] = n > .82 ? 0 : Math.min(m.decay[i], 1.25 - n); a = true; } b = true;
      }
      if (removed > 0) { work.dust += removed; if (work.dust > 14) { work.dust = 0; burst(pw, nw, 2, bad ? "#fbf6ea" : t.cond.crack ? "#ead9b4" : "#7d5a35", .013, 3); } }
      let p = 0; if (m.goal) { for (let i = 0; i < TT; i++) if (m.zone[i] > 1) p += Math.min(m.depth[i], m.zone[i] === 3 ? .4 : .85); p /= m.goal; }
      if (m.goal && !m.drilled && p > .93) {
        m.drilled = true; for (let i = 0; i < TT; i++) if (m.zone[i] > 1) { m.depth[i] = Math.max(m.depth[i], m.zone[i] === 3 ? .4 : .85); m.decay[i] = 0; } m.sum.decay = 0; a = b = true;
        if (t.cond.crack) t.prep = 1;
      }
      m.progress = m.drilled ? 1 : p; out = res(m.progress, !!m.drilled, bad);
    } else if (action === "fill") {
      if (!m.drilled) holes(m, .3);
      const rc = reach(t); let n = 0, s = 0; for (let q = 0; q < nh; q++) { const i = hit[q]; if (m.depth[i] > .12) { m.fill[i] = Math.min(1, m.fill[i] + amount * work.fall[q] * 1.8); m.etch[i] = 0; m.cure[i] = 0; b = a = true; } }
      for (let i = 0; i < TT; i++) if (m.depth[i] > .3 && rc[i] > .5) { n++; s += Math.min(1, m.fill[i] / .9); }
      const p = n && !t.cond?.crack ? s / n : 0; if (p > .94 && !m.filledDone) { m.filledDone = true; for (let i = 0; i < TT; i++) if (m.depth[i] > .04) m.fill[i] = 1; b = true; }
      m.fillP = m.filledDone ? 1 : p; out = res(m.fillP, !!m.filledDone);
    } else if (action === "cure") {
      const rc = reach(t); let n = 0, s = 0; for (let q = 0; q < nh; q++) { const i = hit[q]; if (m.fill[i] > 0) { m.cure[i] = Math.min(1, m.cure[i] + amount * Math.min(1, work.fall[q] * 2) * .85); b = true; } }
      for (let i = 0; i < TT; i++) if (m.fill[i] > .3 && rc[i] > .5) { n++; s += m.cure[i]; }
      const p = n ? s / n : 0; if (p > .95 && !m.curedDone) { m.curedDone = true; for (let i = 0; i < TT; i++) if (m.fill[i] > 0) { m.cure[i] = 1; m.rough[i] = rc[i] > .5 ? 1 : 0; m.fill[i] = Math.max(m.fill[i], .7); } retally(m, "rough"); b = true; }
      m.cureP = m.curedDone ? 1 : p; out = res(m.cureP, !!m.curedDone);
    } else { // etch
      let n = 0, s = 0; const cav = m.sum.depth > 1; for (let q = 0; q < nh; q++) { const i = hit[q]; if (!m.fill[i]) { m.etch[i] = Math.min(1, m.etch[i] + amount * work.fall[q] * 3); a = true; } }
      for (let i = 0; i < TT; i++) if (cav ? m.depth[i] > .3 : t.sh.valid[i] && reach(t)[i] > .5) { n++; s += Math.min(1, m.etch[i] / .7); }
      const p = n ? s / n : 0; out = res(p / .95, p > .95);
    }
    if (a || b) upload(t, a, b);
    return out;
  }
  work.hit = new Uint16Array(TT); work.fall = new Float32Array(TT); work.dust = 0;
  const frac = (m, k) => m.first[k] ? m.sum[k] / m.first[k] : 0;
  const holes = (m, d) => { m.anyHole = false; for (let i = 0; i < TT; i++) if (m.depth[i] > d) { m.anyHole = true; break; } };

  function state(id) {
    const t = teeth.get(String(id)); if (!t) return null; const m = t.m, c = t.cond || {};
    return { caries: m && c.caries ? m.drilled ? 0 : c.caries * (1 - (m.progress || 0)) : 0, plaque: m && c.plaque ? c.plaque * frac(m, "plaque") : 0, tartar: m && c.tartar ? c.tartar * frac(m, "tartar") : 0,
      drilled: m ? m.progress || 0 : 0, filled: m ? m.fillP || 0 : 0, cured: m ? m.cureP || 0 : 0, missing: t.missing,
      crack: c.crack || 0, loose: t.loose, looseness: t.looseness, rough: m ? frac(m, "rough") : 0, crown: t.crown === 2 ? "guld" : t.crown === 1 ? "porslin" : null };
  }
  // spots(id, action?) — remaining work as world positions, biggest patches first. Each vector also carries `.action` and `.normal`.
  function spots(id, only) {
    const t = teeth.get(String(id)); if (!t || !t.m || t.missing) return []; const m = t.m, { pos, nrm } = t.sh, cells = new Map(); t.mesh.updateWorldMatrix(true, false);
    const crack = t.cond && t.cond.crack, rc = reach(t);
    for (let i = 0; i < TT; i++) {
      const act = m.tartar[i] > 0 && rc[i] > 0 ? "scrape" : m.plaque[i] > 0 && rc[i] > 0 ? "polish" : !m.drilled && m.zone[i] > 1 && m.depth[i] < (m.zone[i] === 3 ? .4 : .85) ? "drill" : m.drilled && !m.filledDone && !crack && !t.crown && m.depth[i] > .3 && m.fill[i] < .9 ? "fill" : m.filledDone && !m.curedDone && m.fill[i] > .3 && m.cure[i] < .95 ? "cure" : m.rough[i] > 0 ? "polish" : null;
      if (!act || (only && act !== only)) continue; const x = pos[i * 4], y = pos[i * 4 + 1], z = pos[i * 4 + 2], g = act === "drill" ? .11 : .17, k = act + Math.floor(x / g) + "," + Math.floor(y / g) + "," + Math.floor(z / g);
      const o = cells.get(k); if (o) { o.n++; o.x += x; o.y += y; o.z += z; o.l.push(i); } else cells.set(k, { n: 1, x, y, z, l: [i], act });
    }
    return [...cells.values()].sort((p, q) => q.n - p.n).slice(0, 14).map(o => {
      const x = o.x / o.n, y = o.y / o.n, z = o.z / o.n; let bi = 0, bd = 9; for (const i of o.l) { const d = Math.hypot(pos[i * 4] - x, pos[i * 4 + 1] - y, pos[i * 4 + 2] - z); if (d < bd) { bd = d; bi = i; } }
      const v = new THREE.Vector3(pos[bi * 4], pos[bi * 4 + 1], pos[bi * 4 + 2]).applyMatrix4(t.mesh.matrixWorld); v.action = o.act;
      v.normal = new THREE.Vector3(nrm[bi * 3], nrm[bi * 3 + 1], nrm[bi * 3 + 2]).transformDirection(t.mesh.matrixWorld); return v;
    });
  }

  // Gum and tongue are large sheets, so they are split into small patches with bounding spheres for picking.
  const RAY = new THREE.Ray(), INV = new THREE.Matrix4(), HIT = new THREE.Vector3();
  function patches(mesh) {
    if (mesh.userData.patches) return mesh.userData.patches;
    const p = mesh.geometry.attributes.position, x = mesh.geometry.index.array, list = [], box = new THREE.Box3();
    for (let i = 0; i < x.length; i += 72) { box.makeEmpty(); const e = Math.min(i + 72, x.length); for (let k = i; k < e; k++) box.expandByPoint(V.fromBufferAttribute(p, x[k])); list.push({ i, e, s: box.getBoundingSphere(new THREE.Sphere()) }); }
    return mesh.userData.patches = list;
  }
  function castSheet(mesh, ray, hits) {
    const p = mesh.geometry.attributes.position, x = mesh.geometry.index.array; RAY.copy(ray.ray).applyMatrix4(INV.copy(mesh.matrixWorld).invert());
    const A = V, B = V2, C = local; let best = 1e9, hit = null;
    for (const q of patches(mesh)) if (RAY.intersectsSphere(q.s)) for (let k = q.i; k < q.e; k += 3) {
      A.fromBufferAttribute(p, x[k]); B.fromBufferAttribute(p, x[k + 1]); C.fromBufferAttribute(p, x[k + 2]);
      if (RAY.intersectTriangle(A, B, C, false, HIT)) { const d = HIT.distanceToSquared(RAY.origin); if (d < best) { best = d; hit = hit || {}; hit.point = HIT.clone(); hit.face = { a: x[k], normal: B.clone().sub(A).cross(C.clone().sub(A)).normalize() }; } }
    }
    if (hit) { hit.point.applyMatrix4(mesh.matrixWorld); hit.distance = hit.point.distanceTo(ray.ray.origin); hit.object = mesh; hits.push(hit); }
  }
  function pick(ray) {
    group.updateWorldMatrix(true, true);
    let best = null; const hits = []; for (const m of meshes) if (m.parent.visible && !teeth.get(byMesh.get(m)).anim) m.raycast(ray, hits); for (const m of [...gumMeshes, tongue]) castSheet(m, ray, hits); cheeks.raycast(ray, hits);
    for (const h of hits) if (!best || h.distance < best.distance) best = h;
    if (!best) return null;
    const id = byMesh.get(best.object), normal = new THREE.Vector3();
    if (id) { const n = teeth.get(id).sh.nrm, k = texel(best.uv.x, best.uv.y) * 3; normal.set(n[k], n[k + 1], n[k + 2]).transformDirection(best.object.matrixWorld); return { id, point: best.point.clone(), normal, kind: "tooth" }; }
    normal.copy(best.face.normal).transformDirection(best.object.matrixWorld); if (normal.dot(ray.ray.direction) > 0) normal.negate();
    const ti = best.object === tongue ? -1 : best.object.geometry.attributes.aTooth.getX(best.face.a);
    return { id: ti >= 0 ? order[ti] : null, point: best.point.clone(), normal, kind: best.object === tongue ? "tongue" : "gum" };
  }

  function rootOf(t) {
    if (!t.root) { t.root = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: "#dcb878", roughness: .5 }); for (const g of rootGeometry(t.sh, t.n)) t.root.add(new THREE.Mesh(g, m)); t.mesh.add(t.root); }
    t.root.visible = true;
  }
  function pull(id, force, dt) {
    const t = teeth.get(String(id)); if (!t) return { looseness: 0, out: false }; if (t.missing) return { looseness: 1, out: true };
    rootOf(t); const f = clamp(force); t.looseness = Math.min(1, t.looseness + f * f * dt * lerp(.32, .9, t.loose)); t.force = f; t.wobT = .15;
    if (t.looseness >= 1) { t.missing = true; t.anim = { k: "out", t: 0 }; t.root.visible = true; return { looseness: 1, out: true }; }
    return { looseness: t.looseness, out: false };
  }
  function placeCrown(id, kind) {
    const t = teeth.get(String(id)); if (!t || t.missing) return; const m = masks(t); clearCh(m, ...CH); m.zone.fill(0); m.goal = 0; m.progress = 1; upload(t);
    t.crown = kind === "guld" ? 2 : 1; t.cond = { ...(t.cond || {}), crack: 0, caries: 0, plaque: 0, tartar: 0 }; t.prep = 0; infl[t.index] = 0;
    for (const k of ["uCrack", "uChip", "uStump", "uPrep"]) t.u[k].value = 0; t.u.uCrown.value = t.crown; t.anim = { k: "crown", t: 0 };
  }
  function mark(id) { if (marked) marked.u.uMark.value = 0; marked = id == null ? null : teeth.get(String(id)) || null; if (marked) marked.u.uMark.value = .7; }
  function setNumb(side) { numb = side; } // patient's own left or right
  function setOpen(o) {
    o = clamp(o); if (o === open && jaw.userData.set) return; open = o; jaw.userData.set = true; const a = OPEN * o;
    jaw.rotation.x = a; jaw.position.copy(HINGE).sub(V.copy(HINGE).applyEuler(jaw.rotation)); jaw.position.z += SLIDE * o; jaw.updateMatrix(); stretchCheeks();
  }

  // Returns true while something is moving besides the tongue.
  function update(dt, time) {
    let busy = false; shared.uTime.value = time; const N = shared.uNumb.value, e = Math.min(1, dt * 1.5);
    N.x += ((numb === "right" ? 1 : 0) - N.x) * e; N.y += ((numb === "left" ? 1 : 0) - N.y) * e;
    if (marked) marked.u.uMark.value = .55 + .35 * Math.sin(time * 5);
    for (const t of teeth.values()) {
      if (t.prep && t.u.uStump.value < 1) { t.u.uStump.value = Math.min(1, t.u.uStump.value + dt * 1.6); t.u.uChip.value = Math.max(0, t.u.uChip.value - dt * 2); t.u.uCrack.value = Math.max(0, t.u.uCrack.value - dt * 2); busy = true; }
      if (t.wobT > 0 || t.wob > .001) {
        t.wobT = Math.max(0, (t.wobT || 0) - dt); t.wob += ((t.wobT > 0 ? (.02 + .2 * t.looseness) * (.4 + .6 * t.force) : 0) - t.wob) * Math.min(1, dt * 10);
        t.group.quaternion.copy(t.homeQ); t.group.rotateX(Math.sin(time * 9) * t.wob).rotateZ(Math.sin(time * 6.3) * t.wob * .5); t.group.position.copy(t.home).addScaledVector(V.set(0, t.up ? -1 : 1, 0), t.looseness * t.looseness * .16); busy = true;
      }
      if (t.anim) {
        const A = t.anim; A.t += dt; busy = true;
        if (A.k === "crown") { const k = Math.min(1, A.t / .7), q = 1 - (1 - k) ** 3; t.group.position.copy(t.home).addScaledVector(V.set(0, t.up ? -1 : 1, 0), (1 - q) * .9); if (k >= 1) { t.anim = null; t.group.position.copy(t.home); } }
        else { const k = Math.min(1, A.t / .9); t.group.position.copy(t.home).add(V.set(0, (t.up ? -1 : 1) * Math.min(1, k * 2) * 1.3, 0)).add(V.set(-t.home.x * .7, 0, 5.5 - t.home.z).multiplyScalar(smooth(.25, 1, k))); t.group.rotateY(dt * 5); t.group.scale.setScalar(1 - smooth(.8, 1, k)); if (k >= 1) { t.anim = null; t.group.visible = false; settle(t); } }
      }
    }
    if (alive > 0) {
      busy = true; alive = 0;
      for (let i = 0; i < NP; i++) { const p = parts[i]; if (p.life > 0) { p.life -= dt; p.v.y -= 14 * dt; p.p.addScaledVector(p.v, dt); p.r.x += p.r.z * dt; alive++; } O.position.copy(p.p); O.rotation.set(p.r.x, p.r.y, 0); O.scale.setScalar(p.life > 0 ? p.s * Math.min(1, p.life * 4) : 0); O.scale.y *= .45; O.updateMatrix(); flakes.setMatrixAt(i, O.matrix); }
      flakes.instanceMatrix.needsUpdate = true; if (!alive) flakes.visible = false;
    }
    return busy;
  }
  setOpen(0);
  return { group, upper, jaw, teeth, setOpen, update, setCondition, clearAll, pick, work, state, spots, pull, placeCrown, mark, setNumb };
}
