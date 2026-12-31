/* Flygverkstan — hangaren och landskapet för provflygningen. */
import * as THREE from "three";
import { merge } from "./models.js";

export const BENCH_Y = 1.85;
const std = (color, roughness = .8, metalness = 0, extra) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const add = (g, geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n);
function tex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function sun(scene, color, power, pos, area) {
  const l = new THREE.DirectionalLight(color, power); l.position.set(...pos); l.castShadow = true;
  l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0004; l.shadow.normalBias = .03;
  Object.assign(l.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 1, far: 40 });
  scene.add(l, l.target); return l;
}

export function makeHangar() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#1a2f2d"); scene.fog = new THREE.Fog("#1a2f2d", 20, 46);
  sun(scene, "#ffe2b4", 2.6, [6, 11, 7], 6);
  scene.add(new THREE.HemisphereLight("#dfeee6", "#4a3a28", .5));

  const floor = tex(1024, 1024, (g, w, h) => {
    g.fillStyle = "#8b8d83"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? "255,255,245" : "30,34,30"},${Math.random() * .05})`; const r = 4 + Math.random() * 34; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, r, 0, 7); g.fill(); }
    g.strokeStyle = "rgba(40,44,40,.45)"; g.lineWidth = 3; for (let i = 0; i <= 6; i++) { const p = i * w / 6; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
    g.strokeStyle = "#e3b02a"; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h / 2, w * .2, 0, 7); g.stroke();
    g.setLineDash([26, 18]); g.lineWidth = 6; g.beginPath(); g.moveTo(w * .7, h / 2); g.lineTo(w, h / 2); g.stroke();
  });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(26, 26).rotateX(-Math.PI / 2), std("#ffffff", .42, .05, { map: floor, envMapIntensity: .6 })); f.receiveShadow = true; scene.add(f);

  const wallTex = tex(512, 256, (g, w, h) => {
    for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, "#35584f"); gr.addColorStop(.5, "#4b7468"); gr.addColorStop(1, "#2c4b43"); g.fillStyle = gr; g.fillRect(x, 0, 16, h); }
    g.fillStyle = "#e6dfc6"; g.fillRect(0, h * .74, w, 5); g.fillStyle = "rgba(20,36,33,.55)"; g.fillRect(0, h * .76, w, h * .24);
  });
  wallTex.wrapS = THREE.RepeatWrapping; wallTex.repeat.x = 2;
  // Väggarna är ensidiga: kameran kan backa utanför hangaren och ändå se in.
  const wall = std("#ffffff", .7, .15, { map: wallTex });
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), wall), a = i * Math.PI / 2; w.position.set(-Math.sin(a) * 13, 4.5, -Math.cos(a) * 13); w.rotation.y = a; scene.add(w); }

  const g = new THREE.Group(), wood = std("#9a6a3c", .6), steel = std("#7d8586", .4, .7), red = std("#b8301f", .45), cream = std("#e9e2cb", .6), dark = std("#253432", .6), yellow = std("#eab121", .5);
  const pane = new THREE.MeshBasicMaterial({ color: "#ffe9bd" });
  for (let i = 0; i < 4; i++) { // fönsterrader på alla väggar
    const w = new THREE.Group(); w.rotation.y = i * Math.PI / 2; g.add(w);
    for (const x of [-8.5, -2.9, 2.9, 8.5]) {
      add(w, box(3.7, 2.3, .1), cream, x, 5.7, -12.95); add(w, box(3.4, 2, .1), pane, x, 5.7, -12.9);
      for (const d of [-.85, 0, .85]) add(w, box(.07, 2, .12), cream, x + d, 5.7, -12.86); add(w, box(3.4, .07, .12), cream, x, 5.7, -12.86);
    }
  }
  // arbetsbänk med verktygstavla
  add(g, box(7, .16, 1.3), wood, -3.5, 1.35, -11.9); for (const x of [-6.7, -3.5, -.3]) add(g, box(.16, 1.3, 1.1), dark, x, .65, -11.9);
  add(g, box(6.4, 1.8, .08), cream, -3.5, 2.75, -12.85);
  for (let i = 0; i < 12; i++) { add(g, box(.09, .5 + (i % 4) * .17, .06), i % 3 ? steel : red, -6.3 + i * .5, 2.8, -12.75); add(g, cyl(.11, .11, .06, 6), steel, -6.3 + i * .5, 3.12 + (i % 4) * .085, -12.75).rotation.x = Math.PI / 2; }
  for (let i = 0; i < 6; i++) add(g, cyl(.13, .13, .32), [red, yellow, dark, cream, steel, red][i], -6.4 + i * .4, 1.6, -11.9);
  // verktygsskåp, hyllor, fat, lådor
  add(g, box(1.6, 1.7, 1), red, 1.6, .95, -11.9); for (let i = 0; i < 5; i++) add(g, box(1.4, .04, .05), steel, 1.6, .45 + i * .3, -11.36);
  for (const [z, y] of [[-6, .5], [-6, 1.9], [-6, 3.3]]) { add(g, box(1.2, .1, 5), steel, -12.2, y, z); for (let i = 0; i < 5; i++) add(g, box(.8, .5 + (i * 7 % 3) * .2, .7), i % 2 ? wood : yellow, -12.2, y + .35 + (i * 7 % 3) * .1, z - 1.9 + i * .95); }
  for (const z of [-8.4, -3.6]) add(g, box(.12, 4.4, .12), dark, -11.65, 2.2, z);
  for (const [x, z, m] of [[10.8, -11, red], [11.7, -10.2, dark], [10.2, -10, yellow], [-11.6, 9, red], [-10.6, 10, dark]]) add(g, cyl(.45, .45, 1.25, 24), m, x, .63, z);
  for (const [x, y, z, s] of [[6, .55, -11.6, 1.1], [7.3, .55, -11.7, 1.1], [6.6, 1.6, -11.6, 1], [11.5, .6, 5, 1.2], [11.4, .6, 6.5, 1.2], [11.5, 1.75, 5.7, 1.1]]) add(g, box(s, s, s), wood, x, y, z, .06);
  // takbalkar och lampor
  for (const x of [-7, 0, 7]) add(g, box(.3, .4, 26), dark, x, 8.6, 0);
  const lamp = new THREE.MeshBasicMaterial({ color: "#fff1cf" });
  for (const x of [-7, 0, 7]) for (const z of [-7, 0, 7]) { add(g, cyl(.14, .6, .4), red, x, 8, z); add(g, cyl(.5, .5, .04), lamp, x, 7.79, z); }
  // ställningen flygkroppen vilar på
  for (const x of [-1.15, .55]) {
    for (const s of [1, -1]) { const leg = add(g, box(.09, 1.32, .09), yellow, x, .66, s * .45); leg.rotation.x = -s * .3; add(g, cyl(.09, .09, .07), dark, x, .06, s * .64).rotation.x = Math.PI / 2; }
    add(g, box(.12, .1, .95), yellow, x, 1.23, 0); add(g, box(.2, .09, .7), dark, x, 1.31, 0);
  }
  add(g, box(1.7, .08, .08), yellow, -.3, .55, 0);
  scene.add(merge(g));
  return scene;
}

export function makeSky() {
  const scene = new THREE.Scene(), haze = "#cfe0e2"; scene.background = new THREE.Color(haze); scene.fog = new THREE.Fog(haze, 120, 620);
  const light = sun(scene, "#fff0d2", 2.3, [8, 16, 9], 9);
  scene.add(new THREE.HemisphereLight("#d5ecff", "#6b7a48", 1));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), new THREE.MeshBasicMaterial({
    side: THREE.BackSide, fog: false, depthWrite: false, map: tex(4, 256, (g, w, h) => { const a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, "#2f7fb5"); a.addColorStop(.36, "#86bfd6"); a.addColorStop(.5, haze); a.addColorStop(1, haze); g.fillStyle = a; g.fillRect(0, 0, w, h); })
  })); scene.add(dome);
  const land = tex(1024, 1024, (g, w, h) => {
    g.fillStyle = "#6f8f4a"; g.fillRect(0, 0, w, h);
    const c = ["#84a052", "#b9a955", "#5d8344", "#98a94f", "#c9b867", "#4f7540"];
    for (let i = 0; i < 260; i++) { g.save(); g.translate(Math.random() * w, Math.random() * h); g.rotate((Math.random() < .5 ? .3 : 1.87)); g.fillStyle = c[i % 6]; g.fillRect(0, 0, 40 + Math.random() * 80, 24 + Math.random() * 50); g.restore(); }
    g.strokeStyle = "#4c88a6"; g.lineWidth = 34; g.lineCap = "round"; g.beginPath(); g.moveTo(w * .62, 0); g.bezierCurveTo(w * .75, h * .3, w * .55, h * .6, w * .8, h); g.stroke();
    g.fillStyle = "#4c88a6"; g.beginPath(); g.ellipse(w * .66, h * .34, 90, 60, .4, 0, 7); g.fill();
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), std("#ffffff", 1, 0, { map: land, envMapIntensity: .3 })); ground.position.x = 200; ground.receiveShadow = true; scene.add(ground);
  const g = new THREE.Group();
  add(g, box(130, .04, 14), std("#55595a", .95), 45, .02, 0); const white = std("#eeeee6", .9);
  for (let i = 0; i < 14; i++) add(g, box(4.5, .05, .35), white, -14 + i * 9, .03, 0);
  add(g, box(14, 7, 16), std("#3f665b", .7), -6, 3.5, -26); add(g, cyl(8, 8, 14, 32), std("#b8301f", .6), -6, 7, -26).rotation.z = Math.PI / 2;
  add(g, box(3, 8, 3), std("#e9e2cb", .7), 16, 4, -24); add(g, cyl(2.8, 2.2, 2.2, 8), std("#244049", .15, .4), 16, 9, -24);
  scene.add(merge(g));
  const n = 520, trees = new THREE.InstancedMesh(new THREE.ConeGeometry(2, 7, 7).translate(0, 3.5, 0), std("#35603a", .95), n), o = new THREE.Object3D(), col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const z = (28 + Math.pow(Math.random(), 1.6) * 260) * (Math.random() < .5 ? 1 : -1);
    o.position.set(-80 + Math.random() * 520, 0, z < 0 && z > -42 ? z - 24 : z); o.scale.setScalar(.6 + Math.random() * .9); o.updateMatrix(); trees.setMatrixAt(i, o.matrix); trees.setColorAt(i, col.setHSL(.3 + Math.random() * .06, .32, .26 + Math.random() * .12));
  }
  trees.frustumCulled = false; scene.add(trees);
  const puff = tex(128, 128, (g) => { for (const [x, y, r] of [[64, 66, 44], [38, 76, 30], [92, 76, 30], [56, 50, 30]]) { const a = g.createRadialGradient(x, y, 0, x, y, r); a.addColorStop(0, "rgba(255,255,255,.8)"); a.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = a; g.fillRect(0, 0, 128, 128); } });
  for (let i = 0; i < 34; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, opacity: .85, depthWrite: false })); const k = 24 + Math.random() * 44; s.scale.set(k, k * .5, 1); s.position.set(-60 + Math.random() * 520, 40 + Math.random() * 55, (45 + Math.random() * 160) * (i % 2 ? 1 : -1)); scene.add(s); }
  const smoke = []; for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: "#55585a", transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); smoke.push(s); }
  return { scene, light, smoke, dome };
}
