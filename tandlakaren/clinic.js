// The treatment room. World space: floor at y = 0, 1 unit = 1 cm, the patient lies along +Z (feet) with
// the head at HEAD. `headAnchor` carries mouth space (see head.js).
import * as THREE from "three";
import { mergeColored, grid, limb, rbox } from "./head.js";

const { sin, cos, PI, max, abs, exp } = Math;
const RECLINE = 55 * PI / 180, HEAD = [0, 100, -40];

// world point -> mouth space
const toMouth = (x, y, z) => {
  y -= HEAD[1]; z -= HEAD[2]; const c = cos(RECLINE), s = sin(RECLINE);
  return [x - HEAD[0], y * c - z * s, y * s + z * c];
};
const upWorld = [0, cos(RECLINE), sin(RECLINE)];

/**
 * Camera presets in mouth space. Beyond the contract each has `up` (mouth space), `fov` (vertical degrees the
 * numbers were tuned for) and `width` (cm that must stay visible at the target): dolly out along pos-target
 * until `width` fits when the viewport is narrower than a phone in portrait.
 */
export const VIEWS = {
  room:  { pos: toMouth(76, 188, 232), target: toMouth(5, 95, 0), up: upWorld, fov: 40, width: 95 },
  face:  { pos: [0, 1, 58], target: [0, 4.2, 0], up: [0, 1, 0], fov: 40, width: 19 },
  mouth: { pos: [0, -1.3, 19.5], target: [0, -1.1, -1], up: [0, 1, 0], fov: 40, width: 6.6 },
  upper: { pos: [0, -10, 14.2], target: [0, -.5, -1.4], up: [0, 1, 0], fov: 40, width: 6.4 },
  lower: { pos: [0, 8.2, 15.8], target: [0, -2, -1.6], up: [0, 1, 0], fov: 40, width: 6.4 },
};

const PAL = { cream: "#ffe7c8", mint: "#8fd0c1", teal: "#1f8a86", deep: "#17605f", coral: "#f4775b", sun: "#ffc24b", oak: "#d9a066", oakD: "#b97f48", white: "#fdfbf6", steel: "#c9d2d8", ink: "#24323a", leaf: "#3f9a55", leafD: "#2c7a45" };

const tex = (w, h, draw) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const terrazzo = () => {
  const t = tex(512, 512, (g, W) => {
    g.fillStyle = "#efe3d3"; g.fillRect(0, 0, W, W);
    const cols = ["#f0a48c", "#7fc4b8", "#f3c878", "#fffaf0", "#c9b9a6", "#d98d78", "#5aa79f"];
    for (let i = 0; i < 520; i++) {
      const x = rnd() * W, y = rnd() * W, r = 2 + rnd() * rnd() * 13, n = 5, a0 = rnd() * 6; g.fillStyle = cols[i % cols.length];
      for (const ox of [-W, 0, W]) for (const oy of [-W, 0, W]) { if (abs(x + ox - W / 2) > W / 2 + 16 || abs(y + oy - W / 2) > W / 2 + 16) continue; g.beginPath(); for (let k = 0; k < n; k++) { const a = a0 + k / n * 2 * PI, q = r * (.65 + ((i * 7 + k * 13) % 10) / 22); g.lineTo(x + ox + cos(a) * q, y + oy + sin(a) * q * .8); } g.closePath(); g.fill(); }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5); return t;
};

const skyView = () => tex(512, 512, (g, W) => {
  const s = g.createLinearGradient(0, 0, 0, W); s.addColorStop(0, "#7cc4f2"); s.addColorStop(.6, "#d9f1fb"); g.fillStyle = s; g.fillRect(0, 0, W, W);
  g.fillStyle = "rgba(255,255,255,.9)"; for (const [x, y, r] of [[90, 90, 30], [125, 80, 40], [165, 94, 28], [350, 150, 24], [380, 142, 34], [415, 152, 22]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = "#8cc3a0"; g.beginPath(); g.moveTo(0, 330); for (let x = 0; x <= W; x += 16) g.lineTo(x, 312 - 22 * sin(x * .012) - 7 * abs(sin(x * .11))); g.lineTo(W, W); g.lineTo(0, W); g.fill();
  g.fillStyle = "#79b85c"; g.beginPath(); g.moveTo(0, 390); g.quadraticCurveTo(250, 345, W, 392); g.lineTo(W, W); g.lineTo(0, W); g.fill();
  // red cottage
  g.fillStyle = "#b5372c"; g.fillRect(270, 305, 120, 72); g.fillStyle = "#3a3236"; g.beginPath(); g.moveTo(258, 308); g.lineTo(330, 256); g.lineTo(402, 308); g.fill();
  g.fillStyle = "#fff"; g.fillRect(266, 305, 6, 72); g.fillRect(388, 305, 6, 72); for (const x of [287, 350]) g.fillRect(x, 322, 26, 26); g.fillRect(320, 330, 20, 47);
  g.fillStyle = "#6fa8c9"; for (const x of [290, 353]) g.fillRect(x, 325, 20, 20); g.fillStyle = "#2f6f86"; g.fillRect(323, 333, 14, 44);
  // birches
  for (const [x, h] of [[70, 300], [128, 250], [455, 290]]) {
    g.fillStyle = "#f7f4ec"; g.fillRect(x - 7, 420 - h, 14, h); g.fillStyle = "#2e2b2b"; for (let i = 0; i < 9; i++) g.fillRect(x - 7 + (i % 2) * 7, 420 - h + 34 + i * h / 10, 7, 4);
    for (let i = 0; i < 46; i++) { g.fillStyle = ["#6fb04a", "#8ac75d", "#5a9a42"][i % 3]; g.beginPath(); g.arc(x + (rnd() - .5) * 104, 420 - h + (rnd() - .4) * 130, 9 + rnd() * 13, 0, 7); g.fill(); }
  }
  g.fillStyle = "#ffd84d"; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(rnd() * W, 410 + rnd() * 90, 3, 0, 7); g.fill(); }
});

const toothPath = (g, x, y, s) => {
  g.beginPath(); g.moveTo(x - 30 * s, y - 22 * s); g.bezierCurveTo(x - 28 * s, y - 50 * s, x - 10 * s, y - 42 * s, x, y - 34 * s); g.bezierCurveTo(x + 10 * s, y - 42 * s, x + 28 * s, y - 50 * s, x + 30 * s, y - 22 * s);
  g.bezierCurveTo(x + 34 * s, y + 4 * s, x + 20 * s, y + 14 * s, x + 17 * s, y + 42 * s); g.bezierCurveTo(x + 11 * s, y + 52 * s, x + 7 * s, y + 16 * s, x, y + 16 * s); g.bezierCurveTo(x - 7 * s, y + 16 * s, x - 11 * s, y + 52 * s, x - 17 * s, y + 42 * s); g.bezierCurveTo(x - 20 * s, y + 14 * s, x - 34 * s, y + 4 * s, x - 30 * s, y - 22 * s); g.closePath();
};
const smile = (g, x, y, s) => { g.fillStyle = "#24323a"; g.beginPath(); g.arc(x - 10 * s, y - 14 * s, 3.6 * s, 0, 7); g.arc(x + 10 * s, y - 14 * s, 3.6 * s, 0, 7); g.fill(); g.strokeStyle = "#24323a"; g.lineWidth = 3 * s; g.lineCap = "round"; g.beginPath(); g.arc(x, y - 9 * s, 9 * s, .35, 2.8); g.stroke(); };
/** 4 posters in one 1024 atlas (2 x 2, each 512 x 512 drawn as 3:4). */
const posters = () => tex(1024, 1024, g => {
  const text = (s, x, y, px, c, w = 800) => { g.fillStyle = c; g.font = `${w} ${px}px ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", sans-serif`; g.textAlign = "center"; g.fillText(s, x, y); };
  const at = (i, bg, f) => { g.save(); g.translate(i % 2 * 512, (i >> 1) * 512); g.beginPath(); g.rect(0, 0, 512, 512); g.clip(); g.fillStyle = bg; g.fillRect(0, 0, 512, 512); f(); g.restore(); };
  at(0, "#1f8a86", () => { g.fillStyle = "#ffc24b"; g.beginPath(); g.arc(256, 226, 150, 0, 7); g.fill(); g.fillStyle = "#fffdf6"; toothPath(g, 256, 232, 2.5); g.fill(); smile(g, 256, 232, 2.5); text("BORSTA!", 256, 456, 78, "#fff"); text("2 gånger · 2 minuter", 256, 494, 30, "#d5f3ec", 600); });
  at(1, "#fff3df", () => {
    g.fillStyle = "#6a4aa0"; g.beginPath(); g.ellipse(256, 262, 118, 104, 0, 0, 7); g.fill(); g.fillStyle = "#7f5cba"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 60, 180); g.lineTo(256 + s * 112, 96); g.lineTo(256 + s * 112, 210); g.fill(); }
    g.fillStyle = "#fff"; for (const s of [-1, 1]) { g.beginPath(); g.arc(256 + s * 42, 236, 30, 0, 7); g.fill(); } g.fillStyle = "#24323a"; for (const s of [-1, 1]) { g.beginPath(); g.arc(256 + s * 34, 244, 13, 0, 7); g.fill(); }
    g.fillStyle = "#3a1f5c"; g.beginPath(); g.arc(256, 296, 50, 0, PI); g.fill(); g.fillStyle = "#fff"; g.fillRect(228, 296, 20, 19); g.fillRect(268, 296, 16, 15);
    text("EFTERLYST", 256, 72, 66, "#d2402f"); text("Karius", 256, 436, 62, "#24323a"); text("Gillar: godis. Hatar: tandtråd.", 256, 482, 28, "#5a6a70", 600);
  });
  at(2, "#173a4a", () => { // x-ray
    const gl = g.createRadialGradient(256, 256, 40, 256, 256, 330); gl.addColorStop(0, "#4f93ab"); gl.addColorStop(1, "#143341"); g.fillStyle = gl; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "rgba(228,248,255,.85)"; for (let i = 0; i < 9; i++) { const x = 40 + i * 54, c = ((i - 4) / 4) ** 2 * 44; g.save(); g.translate(x, 186 - c); g.scale(1, -1); toothPath(g, 0, 0, .82); g.fill(); g.restore(); toothPath(g, x, 292 - c, .82); g.fill(); }
    g.fillStyle = "#fff"; g.fillRect(202, 244, 22, 16); text("RÖNTGEN", 256, 470, 40, "#cfeefa");
  });
  at(3, "#f4775b", () => { text("HÅL I HUVUDET?", 256, 84, 52, "#fff"); text("Nej, bara i tanden.", 256, 126, 32, "#ffe4d4", 700); g.fillStyle = "#fffdf6"; toothPath(g, 256, 290, 2.7); g.fill(); g.fillStyle = "#4a2c22"; g.beginPath(); g.ellipse(304, 224, 26, 20, .4, 0, 7); g.fill(); smile(g, 246, 312, 2.4); text("Vi lagar det med ett leende", 256, 484, 30, "#fff", 700); });
});

const blobTex = () => tex(128, 128, (g, W) => { const r = g.createRadialGradient(64, 64, 6, 64, 64, 64); r.addColorStop(0, "rgba(60,34,24,.42)"); r.addColorStop(.55, "rgba(60,34,24,.2)"); r.addColorStop(1, "rgba(60,34,24,0)"); g.fillStyle = r; g.fillRect(0, 0, W, W); });

export function createClinic() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#cfe9e2"); scene.name = "clinic";
  const ENV = .5, std = o => new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: ENV, ...o });
  const M = { matte: std({ roughness: .82 }), gloss: std({ roughness: .28 }), metal: std({ roughness: .22, metalness: 1, envMapIntensity: 1 }), seat: std({ roughness: .48 }), leaf: std({ roughness: .5, side: THREE.DoubleSide }) };
  const bin = { matte: [], gloss: [], metal: [], seat: [], leaf: [] };               // merged per material
  const put = (m, geo, color, pos, rot, scale) => bin[m].push({ geo, color, pos, rot, scale });
  // small matte props stay plain boxes: the bevel would never be seen
  const box = (m, w, h, d, r, color, pos, rot) => put(m, m === "matte" && r <= 1 ? new THREE.BoxGeometry(w, h, d) : rbox(w, h, d, r, r > 3 ? 2 : 1), color, pos, rot);
  const cyl = (m, r0, r1, h, color, pos, rot, n = r0 > 5 ? 28 : r0 > 2 ? 18 : 10) => put(m, new THREE.CylinderGeometry(r0, r1, h, n), color, pos, rot);
  const mesh = (geo, mat, parent = scene) => { const o = new THREE.Mesh(geo, mat); o.receiveShadow = true; parent.add(o); return o; };

  const headAnchor = new THREE.Group(); headAnchor.position.set(...HEAD); headAnchor.rotation.x = -RECLINE; headAnchor.name = "headAnchor"; scene.add(headAnchor); headAnchor.updateMatrixWorld(true);
  const W = (x, y, z) => headAnchor.localToWorld(new THREE.Vector3(x, y, z)).toArray();   // mouth -> world

  // ---------------------------------------------------------------- room shell
  const RX = 215, ZB = -185, ZF = 330, H = 275, LEN = ZF - ZB, ZC = (ZF + ZB) / 2;
  const floor = mesh(new THREE.PlaneGeometry(RX * 2, LEN).rotateX(-PI / 2).translate(0, 0, ZC), new THREE.MeshStandardMaterial({ map: terrazzo(), roughness: .34, envMapIntensity: ENV }));
  floor.name = "floor";
  const wall = [], plane = (w, h, color, pos, ry) => wall.push({ geo: new THREE.PlaneGeometry(w, h), color, pos, rot: [0, ry, 0] });
  const WY = 104;                                                             // wainscot height
  const side = (len, x, z, ry) => {
    plane(len, WY, PAL.mint, [x, WY / 2, z], ry); plane(len, H - WY, PAL.cream, [x, WY + (H - WY) / 2, z], ry);
    const nx = sin(ry), nz = cos(ry);
    wall.push({ geo: new THREE.BoxGeometry(len, 3, 2), color: PAL.white, pos: [x + nx, WY, z + nz], rot: [0, ry, 0] }, { geo: new THREE.BoxGeometry(len, 11, 2), color: PAL.white, pos: [x + nx, 5.5, z + nz], rot: [0, ry, 0] });
    for (let i = 1; i < len / 24; i++) { const o = i * 24 - len / 2; wall.push({ geo: new THREE.PlaneGeometry(.9, WY - 14), color: "#79bfae", pos: [x + nx * .3 + nz * o, WY / 2 + 5, z + nz * .3 - nx * o], rot: [0, ry, 0] }); }
  };
  side(RX * 2, 0, ZB, 0); side(LEN, -RX, ZC, PI / 2); side(RX * 2, 0, ZF, PI);
  // right wall with a window opening
  const WZ = -20, WW = 190, W0 = 92, W1 = 228, z0 = WZ - WW / 2, z1 = WZ + WW / 2;
  const seg = (za, zb, ya, yb, c) => plane(zb - za, yb - ya, c, [RX, (ya + yb) / 2, (za + zb) / 2], -PI / 2);
  seg(ZB, ZF, 0, W0, PAL.mint); seg(ZB, z0, W0, WY, PAL.mint); seg(z1, ZF, W0, WY, PAL.mint); seg(ZB, z0, WY, H, PAL.cream); seg(z1, ZF, WY, H, PAL.cream); seg(z0, z1, W1, H, PAL.cream);
  wall.push({ geo: new THREE.BoxGeometry(2, 11, LEN), color: PAL.white, pos: [RX - 1, 5.5, ZC] });
  wall.push({ geo: new THREE.PlaneGeometry(RX * 2, LEN).rotateX(PI / 2), color: "#fff8ee", pos: [0, H, ZC] });
  const walls = mesh(mergeColored(wall), M.matte); walls.name = "walls";
  const view = mesh(new THREE.PlaneGeometry(WW * 1.5, 215), new THREE.MeshBasicMaterial({ map: skyView(), toneMapped: false }));
  view.position.set(RX + 34, 156, WZ); view.rotation.y = -PI / 2; view.receiveShadow = false;
  for (const z of [z0, WZ, z1]) box("matte", 9, W1 - W0, 6, 1, PAL.white, [RX, (W0 + W1) / 2, z]);
  for (const y of [W0, W1]) box("matte", y === W0 ? 24 : 9, 6, WW + 12, 1, PAL.white, [RX - (y === W0 ? 6 : 0), y, WZ]);
  // curtains
  for (const [z, s] of [[z0 - 6, 1], [z1 + 6, -1]]) put("leaf", grid(40, 4, (u, v) => { const w = 34 + 6 * v; return [RX - 9 + sin(u * 10 * PI) * 2.6, 238 - v * 160, z + s * (u - .3) * w]; }, false), PAL.coral);
  cyl("metal", 1.2, 1.2, WW + 70, PAL.sun, [RX - 9, 240, WZ], [PI / 2, 0, 0], 12);

  // ---------------------------------------------------------------- cabinets and counter along the back wall
  const cz = ZB + 29;
  box("matte", 330, 78, 50, 2, PAL.oak, [-30, 49, cz]); box("matte", 326, 10, 44, .5, PAL.ink, [-30, 5, cz]);
  box("gloss", 338, 5, 56, 1.5, PAL.white, [-30, 90, cz]);
  for (let i = 0; i < 8; i++) {
    const x = -30 - 165 + 20.6 + i * 41.2, dr = i % 3 === 1, c = [PAL.white, "#fff6e8"][i % 2];
    if (dr) for (let k = 0; k < 3; k++) { box("gloss", 38.5, 22.5, 2.4, 1, c, [x, 24 + k * 24.4, cz + 26]); cyl("metal", .8, .8, 14, PAL.steel, [x, 29 + k * 24.4, cz + 29], [0, 0, PI / 2], 10); }
    else { box("gloss", 38.5, 71.4, 2.4, 1, i === 3 ? PAL.coral : i === 5 ? PAL.sun : c, [x, 48.5, cz + 26]); cyl("metal", .8, .8, 14, PAL.steel, [x + (i % 2 ? -14 : 14), 70, cz + 29], [0, 0, 0], 10); }
  }
  box("matte", 338, 15, 1.6, .5, PAL.white, [-30, 100, ZB + 1.6]);
  // wall shelf with teeth jars
  box("matte", 128, 4, 22, 1, PAL.oakD, [-112, 176, ZB + 12]);
  // sink
  put("gloss", grid(36, 6, (u, v) => { const p = [[17, 92.6], [18.5, 94], [19.5, 93.4], [17.4, 92.9], [15, 88], [8, 85], [.05, 84.6]][Math.round(v * 6)]; const a = u * 2 * PI; return [78 + cos(a) * p[0] * 1.25, p[1] + .3, cz + 2 - sin(a) * p[0]]; }), "#ffffff");
  put("metal", limb([[78, 92, cz - 20], [78, 118, cz - 20], [78, 124, cz - 12], [78, 113, cz - 3]], [1.7, 1.5, 1.5, 1.4], 12, 22), PAL.steel);
  for (const s of [-1, 1]) { cyl("metal", 1.6, 2, 7, PAL.steel, [78 + s * 10, 95.5, cz - 20]); put("gloss", new THREE.SphereGeometry(2.4, 14, 10), s < 0 ? PAL.coral : "#4aa3d8", [78 + s * 10, 100, cz - 20]); }
  cyl("gloss", 4.4, 4.8, 13, PAL.sun, [106, 99, cz - 8]); cyl("metal", 1, 1, 6, PAL.steel, [106, 108, cz - 8], [0, 0, 0], 10); box("metal", 2, 1.6, 7, .6, PAL.steel, [106, 111, cz - 6]);
  // giant smiling tooth
  const tooth = grid(22, 16, (u, v) => {
    const a = -u * 2 * PI, y = 1 - v * 2, r = Math.pow(max(0, 1 - Math.pow(abs(y), 3.2)), .5) * (1 + .1 * y), c = cos(a), s = sin(a), root = max(0, -y - .12);
    return [c * r * 11.5, y * 15 - (y > .5 ? (y - .5) * 6 * exp(-(c * r) * (c * r) * 5) * 1.6 : 0) + root * 11 * (exp(-(c * r) * (c * r) * 9)), -s * r * 8.5 * (1 - root * .25)];
  });
  const T = [-38, 109, cz + 2]; put("gloss", tooth, "#fffdf4", T);
  for (const s of [-1, 1]) put("gloss", new THREE.SphereGeometry(1.35, 14, 10), PAL.ink, [T[0] + s * 4, T[1] + 3, T[2] + 8.6]), put("matte", new THREE.SphereGeometry(1.7, 12, 8), "#ffb3a0", [T[0] + s * 7, T[1] - .4, T[2] + 7.4], [0, s * .7, 0], [1, .7, .35]);
  put("gloss", new THREE.TorusGeometry(3, .45, 8, 20, PI), PAL.ink, [T[0], T[1] + .6, T[2] + 8.5], [.1, 0, PI]);
  // lollipop jar (irony) on the counter, radio, books, glasses
  cyl("gloss", 7, 7, 1.6, PAL.coral, [-86, 93.4, cz]); const candy = [PAL.coral, PAL.sun, "#4aa3d8", PAL.leaf, "#c65fb0", PAL.white];
  for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 1.4 + (i % 3) * 1.6, x = -86 + cos(a) * r, z = cz + sin(a) * r, h = 15 + (i % 4) * 2.6; cyl("matte", .35, .35, h, PAL.white, [x, 94 + h / 2, z], [sin(a) * .1, 0, -cos(a) * .1], 6); put("gloss", new THREE.SphereGeometry(2.5, 10, 7), candy[i % 6], [x + cos(a) * h * .06, 94 + h + 1.6, z + sin(a) * h * .06], [0, a, 0], [1, 1, .55]); }
  box("matte", 34, 19, 12, 3, PAL.teal, [-140, 102.5, cz - 4]); cyl("matte", 6.4, 6.4, 1, "#134c4b", [-147, 102, cz + 2.4], [PI / 2, 0, 0]); cyl("metal", 2.4, 2.4, 1.6, PAL.steel, [-132, 106, cz + 2.4], [PI / 2, 0, 0]); cyl("metal", 1.5, 1.5, 1.6, PAL.sun, [-132, 99, cz + 2.4], [PI / 2, 0, 0]); cyl("metal", .3, .3, 26, PAL.steel, [-126, 124, cz - 8], [0, 0, -.35], 6);
  for (let i = 0; i < 7; i++) box("matte", 3.2 + i % 3, 17 + (i * 5) % 7, 13, .5, [PAL.coral, PAL.deep, PAL.sun, PAL.mint, "#e9dcc6", "#6a4aa0", PAL.teal][i], [-166 + i * 5, 178 + (17 + (i * 5) % 7) / 2, ZB + 11]);
  // plaster jaws on the shelf
  for (let k = 0; k < 2; k++) for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * PI, x = -112 + cos(a) * 7.5, z = ZB + 9 + sin(a) * 8; box("matte", 2.7, 3.4, 2.7, 1, "#fffdf4", [x, 183.4 + k * 4.2, z], [0, -a, 0]); if (i % 2) box("matte", 4.6, 3, 5.4, 1.2, "#ef8f8c", [x, 180 + k * 10.4, z], [0, -a, 0]); }
  cyl("gloss", 4.5, 3.8, 12, "#4aa3d8", [-84, 184, ZB + 11]); for (let i = 0; i < 4; i++) { cyl("gloss", .6, .6, 19, candy[i], [-85.5 + i, 191, ZB + 10 + i % 2 * 2], [.1 * (i - 1.5), 0, .16 * (1.5 - i)], 8); box("matte", 1.6, 4.4, 1.8, .5, PAL.white, [-85.5 + i - (1.5 - i) * 1.5, 200.5, ZB + 10.6 + i % 2 * 2], [0, 0, .16 * (1.5 - i)]); }

  // ---------------------------------------------------------------- posters, light box, clock
  const pg = [], pm = posters(); const poster = (i, w, x, y, z, ry) => { const g = new THREE.PlaneGeometry(w, w), uv = g.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, (uv.getX(k) + i % 2) / 2, (uv.getY(k) + 1 - (i >> 1)) / 2); g.rotateY(ry).translate(x, y, z); pg.push(g); const n = [sin(ry), cos(ry)]; box("matte", w + 5, w + 5, 2.4, .8, i === 2 ? PAL.steel : PAL.oakD, [x - n[0] * 1.6, y, z - n[1] * 1.6], [0, ry, 0]); };
  poster(0, 58, 6, 176, ZB + 3.4, 0); poster(1, 58, 78, 176, ZB + 3.4, 0); poster(3, 66, -RX + 3.4, 168, -90, PI / 2); poster(2, 50, -RX + 3.4, 168, 0, PI / 2);
  { const g = new THREE.BufferGeometry(); for (const n of ["position", "normal", "uv"]) { const s = n === "uv" ? 2 : 3; g.setAttribute(n, new THREE.Float32BufferAttribute(pg.flatMap(q => [...q.attributes[n].array]), s)); } g.setIndex(pg.flatMap((q, i) => [...q.index.array].map(v => v + i * 4))); mesh(g, new THREE.MeshStandardMaterial({ map: pm, roughness: .5, envMapIntensity: ENV })).name = "posters"; }
  const clockAt = [150, 196, ZB + 3]; cyl("gloss", 17, 17, 3.4, PAL.coral, clockAt, [PI / 2, 0, 0], 40); cyl("matte", 14.4, 14.4, 1, PAL.white, [150, 196, ZB + 4.6], [PI / 2, 0, 0], 40);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; box("matte", i % 3 ? .9 : 1.5, i % 3 ? 2 : 3.4, .5, .2, PAL.ink, [150 + sin(a) * 11.8, 196 + cos(a) * 11.8, ZB + 5.2], [0, 0, -a]); }
  const hands = [[1.7, 8], [1.1, 11.6]].map(([w, l], i) => { const h = mesh(rbox(w, l, .5, .2, 1).translate(0, l / 2 - 1.4, 0), new THREE.MeshStandardMaterial({ color: PAL.ink, roughness: .5 })); h.position.set(150, 196, ZB + 6 + i * .5); return h; });

  // door on the front wall, coat hook side (only seen when the camera turns around)
  box("matte", 92, 208, 4, 1, PAL.white, [-110, 104, ZF - 2]); box("gloss", 82, 200, 4, 1, PAL.teal, [-110, 101, ZF - 4]); cyl("metal", 1.4, 1.4, 14, PAL.sun, [-78, 100, ZF - 9], [0, 0, PI / 2], 12);

  // ---------------------------------------------------------------- plant
  const PX = 172, PZ = -140; put("matte", grid(36, 8, (u, v) => { const p = [[.1, 1], [15, 1], [16, 3], [20, 34], [21.5, 35], [21.5, 39], [19, 39], [18, 35], [.1, 35]][Math.round(v * 8)], a = u * 2 * PI; return [PX + cos(a) * p[0], p[1], PZ - sin(a) * p[0]]; }), PAL.coral);
  const leaf = (len, wid) => grid(8, 9, (u, v) => { const s = (u - .5) * 2, w = sin(Math.pow(v, .75) * PI) * wid * (1 - .22 * max(0, sin(v * 26)) * abs(s)); return [s * w, -v * v * len * .42 + abs(s) * w * .28, v * len]; }, false);
  const lA = leaf(36, 13), lB = leaf(28, 10);
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4, h = 62 + i * 8.6, r = 13 + (i % 4) * 5, x = PX + cos(a) * r, z = PZ + sin(a) * r;
    put("matte", limb([[PX + cos(a) * 3, 34, PZ + sin(a) * 3], [PX + cos(a) * r * .4, h * .7, PZ + sin(a) * r * .4], [x, h, z]], [1, .8, .6], 6, 8), PAL.leafD);
    put("leaf", i % 2 ? lA : lB, i % 3 ? PAL.leaf : PAL.leafD, [x, h, z], [-.1 - (i % 3) * .16, PI / 2 - a, 0]);
  }

  // ---------------------------------------------------------------- dental chair
  const inHead = (m, geo, color, x, y, z, rx = 0) => { const o = new THREE.Object3D(); o.position.set(x, y, z); o.rotation.x = rx; o.updateMatrix(); bin[m].push({ geo, color, matrix: new THREE.Matrix4().multiplyMatrices(headAnchor.matrixWorld, o.matrix) }); };
  const up = PAL.teal, up2 = "#27a09a";
  inHead("seat", rbox(46, 52, 8, 3.6, 2), up, 0, -39, -24); inHead("seat", rbox(30, 38, 3.4, 1.7, 2), up2, 0, -38, -20.6);
  inHead("gloss", rbox(50, 58, 5, 2.4, 2), PAL.white, 0, -39, -28.6);
  for (const s of [-1, 1]) inHead("seat", rbox(8, 48, 8, 3.8, 2), up, s * 21.5, -38, -21.4);
  inHead("seat", grid(16, 16, (u, v) => { // headrest: a pillow hollowed for the skull
    const a = -u * 2 * PI, b = (v - .5) * PI, k = p => Math.sign(p) * Math.pow(abs(p), .45), x = 11.5 * k(cos(b)) * k(cos(a)), y = 8 * k(sin(b)), z = 3.6 * k(cos(b)) * k(sin(a));
    return [x, y, z + (z > 0 ? x * x * .022 : 0)];
  }), up2, 0, 7, -21.2);
  inHead("metal", rbox(7, 26, 1.6, .7, 1), PAL.steel, 0, -8, -25.4);
  const hip = W(0, -62, -19.5), sy = hip[1];
  box("seat", 50, 9, 58, 4, up, [0, sy - 4.2, hip[2] + 26]); box("seat", 34, 3.4, 48, 1.7, up2, [0, sy + .6, hip[2] + 28]); box("gloss", 54, 6, 62, 2.8, PAL.white, [0, sy - 10.5, hip[2] + 26]);
  const F = [0, sy - 5.5, hip[2] + 77]; put("seat", rbox(44, 8, 52, 3.6, 2), up, F, [.07, 0, 0]); put("gloss", rbox(47, 5, 54, 2.4, 2), PAL.white, [0, F[1] - 5.5, F[2]], [.07, 0, 0]); box("gloss", 40, 3, 24, 1.4, "#e8eef0", [0, F[1] + 3.2, F[2] + 14], [.07, 0, 0]);
  // armrests under the forearms
  for (const s of [-1, 1]) {
    const e = W(s * 24, -39, -11), w = W(s * 23, -56, .8), mid = e.map((v, i) => (v + w[i]) / 2); mid[1] -= 6.2;
    box("seat", 8.5, 4, 38, 1.9, up2, [mid[0] + s * 1.5, mid[1], mid[2] + 1]); put("gloss", limb([[mid[0] + s * 2, mid[1] - 2, mid[2] - 4], [mid[0] + s * 3, sy, mid[2] - 6], [s * 24, sy - 10, mid[2] - 8]], [[2.6, 3.6], [2.6, 3.6], [2.6, 3.6]], 12, 12), PAL.white);
  }
  const bz = hip[2] + 14; put("gloss", grid(36, 8, (u, v) => { const p = [[17, sy - 12], [15, sy - 17], [12, 26], [13, 12], [24, 7], [31, 5.4], [33, 3.6], [33, .4], [.1, .4]][Math.round(v * 8)], a = u * 2 * PI; return [cos(a) * p[0], p[1], bz + sin(a) * p[0] * 1.35]; }), PAL.white);
  put("metal", new THREE.TorusGeometry(12.6, .7, 8, 36), PAL.sun, [0, 24, bz], [PI / 2, 0, 0], [1, 1.35, 1]);
  // foot pedal and hose
  box("gloss", 17, 4, 12, 1.8, PAL.ink, [52, 2.2, 66], [0, .4, 0]); put("matte", limb([[45, 2, 62], [36, 1.6, 50], [28, 2.4, 30]], [.8, .8, .8], 8, 14), PAL.ink);

  // ---------------------------------------------------------------- spittoon unit (viewer's right of the patient)
  const SX = 58, SZ = -8; box("gloss", 25, 78, 30, 6, PAL.white, [SX + 5, 43, SZ - 4]); box("gloss", 20, 52, 1.6, .7, PAL.mint, [SX + 5, 42, SZ + 11.4]);
  put("gloss", grid(36, 8, (u, v) => { const p = [[7, 76], [9, 84], [14.4, 90], [15.4, 92], [14.4, 92.6], [12, 90], [7, 86.4], [2, 85.4], [.05, 85.2]][Math.round(v * 8)], a = u * 2 * PI; return [SX + cos(a) * p[0], p[1], SZ - sin(a) * p[0]]; }), "#d8f2f0");
  put("metal", limb([[SX + 13, 82, SZ - 9], [SX + 13, 103, SZ - 9], [SX + 8, 106, SZ - 5], [SX + 4, 99, SZ - 2]], [1.1, 1, 1, .9], 10, 18), PAL.steel);
  cyl("metal", 5, 5, 1, PAL.steel, [SX + 13, 83, SZ + 9]); cyl("gloss", 3.3, 2.6, 8, "#ffb3a0", [SX + 13, 87.6, SZ + 9]);

  // ---------------------------------------------------------------- instrument tray on its arm (viewer's left)
  const TX = -52, TY = 96, TZ = 14; box("gloss", 38, 3.4, 27, 1.6, PAL.white, [TX, TY, TZ]); box("metal", 33, .8, 22, .4, "#dfe6ea", [TX, TY + 2, TZ]);
  for (const [w, d, x, z] of [[35, 1.4, 0, 11.4], [35, 1.4, 0, -11.4], [1.4, 24, 17, 0], [1.4, 24, -17, 0]]) box("metal", w, 1.8, d, .6, PAL.steel, [TX + x, TY + 2.4, TZ + z]);
  put("gloss", limb([[TX, TY - 2, TZ - 6], [TX - 6, TY - 14, TZ - 20], [TX - 22, TY - 16, TZ - 52], [TX - 26, TY - 14, TZ - 74]], [3, 2.8, 2.8, 3.2], 14, 24), PAL.white);
  cyl("gloss", 4.4, 4.4, 76, PAL.white, [TX - 26, 41, TZ - 74]); put("gloss", rbox(34, 7, 34, 3, 2), PAL.white, [TX - 26, 4.5, TZ - 74]);
  for (let i = 0; i < 6; i++) { const x = TX - 12.5 + i * 4.4; cyl("metal", .45, .45, 15, PAL.steel, [x, TY + 3, TZ], [PI / 2, 0, .05 * (i - 2.5)], 10); cyl("gloss", .8, .8, 6, candy[i], [x, TY + 3.1, TZ + 4.4], [PI / 2, 0, .05 * (i - 2.5)], 12); if (i === 0) cyl("metal", 1.9, 1.9, .3, "#ffffff", [x, TY + 3.4, TZ - 8.4], [.2, 0, 0], 20); }
  cyl("metal", 3.2, 2.6, 3, PAL.steel, [TX + 13, TY + 3.8, TZ - 6]); put("matte", new THREE.SphereGeometry(2.7, 12, 8), "#ffffff", [TX + 13, TY + 5, TZ - 6]);
  // hanging handpieces with curly hoses
  for (let i = 0; i < 4; i++) { const x = TX - 13 + i * 8.6; cyl("metal", 1.0, 1.3, 11, PAL.steel, [x, TY - 1, TZ + 16.4], [.3, 0, 0], 14); cyl("gloss", 1.4, 1.4, 3, candy[i], [x, TY - 5.8, TZ + 14.9], [.3, 0, 0], 14); put("matte", limb([[x, TY - 7, TZ + 14.5], [x + 1, TY - 26, TZ + 12], [x - 1, TY - 34, TZ + 2], [x, TY - 14, TZ - 7], [x, TY - 3, TZ - 8]], [.6, .6, .6, .6, .6], 6, 18), [PAL.deep, PAL.coral, PAL.deep, PAL.coral][i]); }

  // dentist's stool
  put("seat", grid(36, 6, (u, v) => { const p = [[.1, 62], [14, 62], [17.4, 60.5], [18.4, 57.5], [17, 54.6], [10, 54], [.1, 54]][Math.round(v * 6)], a = u * 2 * PI; return [92 + cos(a) * p[0], p[1], 78 + sin(a) * p[0]]; }), PAL.coral);
  cyl("metal", 2, 2, 42, PAL.steel, [92, 33, 78]); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; put("metal", limb([[92, 12, 78], [92 + cos(a) * 12, 9, 78 + sin(a) * 12], [92 + cos(a) * 23, 6.4, 78 + sin(a) * 23]], [2, 1.6, 1.3], 8, 5), PAL.steel); put("gloss", new THREE.SphereGeometry(2.8, 10, 7), PAL.ink, [92 + cos(a) * 23, 2.8, 78 + sin(a) * 23]); }
  // round rug
  put("matte", new THREE.CylinderGeometry(96, 96, .8, 48), "#f7c98a", [0, .4, 34]); put("matte", new THREE.CylinderGeometry(84, 84, .9, 48), "#fdf0da", [0, .45, 34]); put("matte", new THREE.CylinderGeometry(78, 78, 1, 48), "#f6b79a", [0, .5, 34]);

  for (const n in bin) { const o = mesh(mergeColored(bin[n]), M[n]); o.name = n; o.castShadow = n === "seat"; }

  // soft contact shadows
  { const t = blobTex(), parts = [[0, bz, 74, 84], [0, 78, 62, 78], [0, -34, 66, 72], [SX + 5, SZ - 4, 30, 36], [TX - 26, TZ - 74, 34, 34], [TX, TZ, 36, 30], [92, 78, 40, 40], [PX, PZ, 48, 48], [-30, cz + 22, 400, 40]], g = new THREE.BufferGeometry(), P = [], U = [], I = [], Nn = [];
    parts.forEach(([x, z, w, d], i) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x + a * w * .75, 1.3 + i * .03, z + b * d * .75); U.push(a / 2 + .5, b / 2 + .5); Nn.push(0, 1, 0); } const k = i * 4; I.push(k, k + 2, k + 1, k, k + 3, k + 2); });
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setAttribute("normal", new THREE.Float32BufferAttribute(Nn, 3)); g.setIndex(I);
    const b = mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); b.receiveShadow = false; b.renderOrder = 1; }

  // ---------------------------------------------------------------- lights
  scene.add(new THREE.HemisphereLight("#fff6e6", "#e8b99a", .8));
  const sun = new THREE.DirectionalLight("#ffe9c4", 1.1); sun.position.set(260, 230, 60); sun.target.position.set(0, 60, 0); scene.add(sun, sun.target);
  const LP = W(7, -27, 74);                                                   // lamp head, behind and below the working camera
  const lamp = new THREE.SpotLight("#fff7ea", 1.25, 0, .34, .75, 0); lamp.position.set(...LP); lamp.target.position.set(...W(0, 1, 0)); scene.add(lamp, lamp.target); lamp.name = "lamp";
  lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.camera.near = 30; lamp.shadow.camera.far = 170; lamp.shadow.bias = -.0006; lamp.shadow.normalBias = .12; lamp.shadow.radius = 5;
  // fixture: ceiling mount -> two arms -> head
  const fx = new THREE.Group(); scene.add(fx); const TOP = [-46, H, 34], EL = [-40, 214, 10];
  const arm = mesh(mergeColored([
    { geo: new THREE.CylinderGeometry(12, 13, 6, 32), color: PAL.white, pos: [TOP[0], H - 3, TOP[2]] }, { geo: limb([[TOP[0], H, TOP[2]], [TOP[0], 226, TOP[2]]], [2.6, 2.6], 14, 6), color: PAL.white },
    { geo: new THREE.SphereGeometry(4.6, 18, 12), color: PAL.coral, pos: [TOP[0], 224, TOP[2]] }, { geo: limb([[TOP[0], 224, TOP[2]], EL], [2.6, 2.4], 14, 10), color: PAL.white },
    { geo: new THREE.SphereGeometry(4.2, 18, 12), color: PAL.coral, pos: EL }, { geo: limb([EL, [EL[0] * .55, 190, LP[2] - 4], [LP[0], LP[1] + 13, LP[2] + 5]], [2.3, 2.1, 1.9], 14, 18), color: PAL.white },
  ]), M.gloss, fx); arm.name = "lampArm";
  const lh = new THREE.Group(); lh.position.set(...LP); fx.add(lh);                 // its -Z looks at the patient
  mesh(mergeColored([
    { geo: rbox(34, 13, 6, 3, 3), color: PAL.white, pos: [0, 0, 3.5] }, { geo: new THREE.SphereGeometry(4, 18, 12), color: PAL.coral, pos: [0, 7, 7] }, { geo: rbox(30, 9.4, 1, .5, 2), color: PAL.ink, pos: [0, 0, .6] },
    ...[-1, 1].flatMap(s => [{ geo: limb([[s * 16, 3, 4], [s * 21, 2, 4], [s * 21, -7, 3]], [1.2, 1.2, 1.4], 12, 14), color: PAL.coral }]),
  ]), M.gloss, lh);
  const ledMat = new THREE.MeshStandardMaterial({ color: "#fff8ea", emissive: "#fff3d6", emissiveIntensity: 2.4, roughness: .2 }), leds = [];
  for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) leds.push({ geo: new THREE.SphereGeometry(1.75, 12, 5), pos: [(i - 2) * 5.6, (k - .5) * 4.4, .1], scale: [1, 1, .35] });
  mesh(mergeColored(leds), ledMat, lh);
  let on = 1, glow = 1; const full = lamp.intensity;
  /** Point the lamp (light and fixture) at a mouth-space position. */
  lamp.aim = v => { lamp.target.position.copy(headAnchor.localToWorld(v.clone())); lh.up.set(0, 1, 0); lh.lookAt(lh.position.clone().multiplyScalar(2).sub(lamp.target.position)); };
  /** Fade the lamp on or off. */
  lamp.setOn = v => { on = v ? 1 : 0; };
  lamp.fixture = fx;
  lamp.aim(new THREE.Vector3(0, 1, 0));

  let minute = -1;
  return {
    scene, headAnchor, lamp,
    update(dt, t) {
      if (abs(on - glow) > .001) { glow += (on - glow) * (1 - exp(-dt * 10)); lamp.intensity = full * glow; ledMat.emissiveIntensity = .1 + 2.3 * glow; }
      const d = new Date(), m = d.getHours() * 60 + d.getMinutes();
      if (m !== minute) { minute = m; hands[0].rotation.z = -m / 720 * 2 * PI; hands[1].rotation.z = -m / 60 * 2 * PI; }
    },
  };
}
