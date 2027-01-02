// "Inventor's Workshop": every part drawn as one chunky, painted set (dark outlines, glossy
// highlights, light from the top left). Render-only. Parts are painted in world units, once,
// onto small offscreen pictures that are reused until the zoom changes a lot; the shadow is the
// same picture filled with one colour, so it always follows the real outline.
//
// layersOf(body, opts) says which pictures make up a part and how each is turned. A painter is
// (g, w, h, state): g is a 2D context with its origin in the middle of the part.
import { worldToScreen } from "./geom.js";
import { conveyorDir, EYE_MS } from "./parts.js";
import { motionOf, springy, wobble } from "./motion.js";
import { bodyOwnSize, barFrame, linkColor } from "./part-art.js";

const TAU = Math.PI * 2, INK = "#2f1f17";
const C = {
  red: ["#ff8a6b", "#e0402c", "#9c2115"], blue: ["#8fd0f5", "#2f86c9", "#1b5286"], yellow: ["#ffe98f", "#f7bd2c", "#c27c0e"],
  green: ["#a6e08c", "#47a24b", "#266a35"], wood: ["#f0c48a", "#cf8f4c", "#94592a"], steel: ["#f7fafb", "#b4c2cc", "#75848f"],
  iron: ["#8f9ba6", "#4b5661", "#262d35"], brass: ["#fff0ae", "#e0a93a", "#94611a"], purple: ["#dcb0ff", "#9450d6", "#572592"],
  ice: ["#f6ffff", "#a9e3f2", "#63b3cf"], cream: ["#fffdf2", "#f6e7c4", "#cbaf7e"],
};

// ---- small drawing kit ----
const lin = (g, x0, y0, x1, y1, cols) => { const r = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => r.addColorStop(i / (cols.length - 1), c)); return r; };
const ball3 = (g, x, y, r, cols) => { const q = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r * 1.05); cols.forEach((c, i) => q.addColorStop(i / (cols.length - 1), c)); return q; };
const down = (g, h, cols) => lin(g, 0, -h / 2, 0, h / 2, cols);
function box(g, x, y, w, h, r = 0) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const mid = (g, w, h, r) => box(g, -w / 2, -h / 2, w, h, r);
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
const poly = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(); };
const paint = (g, fill, lw = 2.2, ink = INK) => { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = ink; g.lineWidth = lw; g.stroke(); } };
const line = (g, col, lw, ...p) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.stroke(); };
const clipped = (g, fn) => { g.save(); g.clip(); fn(); g.restore(); };
const screw = (g, x, y, r = 2.6) => { circle(g, x, y, r); paint(g, ball3(g, x, y, r, C.steel), 1); line(g, INK, 0.9, x - r * 0.55, y + r * 0.4, x + r * 0.55, y - r * 0.4); };
const spread = (len, step, fn) => { const n = Math.max(1, Math.round(len / step)); for (let i = 0; i < n; i++) fn(-len / 2 + (i + 0.5) * len / n, i); };
const gloss = (g, x, y, w, h, a = 0.55) => { box(g, x, y, w, h, h / 2); g.fillStyle = `rgba(255,255,255,${a})`; g.fill(); };
const text = (g, str, x, y, size, col) => { g.font = `700 ${size}px "Fredoka", ui-rounded, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(str, x, y); };
function star(g, r, n = 5, k = 0.45) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * k : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); }
function cog(g, r, teeth, root = 0.8) {
  g.beginPath();
  for (let i = 0; i < teeth; i++) for (const [f, q] of [[0.02, root], [0.2, 1], [0.5, 1], [0.68, root]]) { const a = (i + f) / teeth * TAU; g.lineTo(Math.cos(a) * r * q, Math.sin(a) * r * q); }
  g.closePath();
}
function grain(g, w, h) { // wood: long soft lines and a knot
  g.globalAlpha = 0.4; g.lineCap = "round";
  for (const [y, k] of [[-0.2, 0], [0.12, 30], [0.33, 60]]) { g.strokeStyle = C.wood[2]; g.lineWidth = 1.1; g.beginPath(); for (let x = -w / 2; x <= w / 2; x += 6) { const q = y * h + Math.sin((x + k) / 17) * h * 0.06; x === -w / 2 ? g.moveTo(x, q) : g.lineTo(x, q); } g.stroke(); }
  g.globalAlpha = 1;
}
function spokes(g, r, n, fn) { for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * TAU); fn(r); g.restore(); } }

const poseOf = (st) => /^([a-z]+?)(\d?)(b?)$/.exec(st) || ["", st, "0", ""];
// Four legs in a gallop: each swings by `reach` around its hip and lifts on the way forward.
function legs(g, hips, f, reach, draw) { hips.forEach(([x, phase]) => { const a = f + phase; draw(x, Math.sin(a) * reach, Math.max(0, Math.cos(a)) * 4); }); }

// ---- painters ----
const ART = {
  ball(g, w) { // red rubber ball with a cream stripe, so its roll is easy to see
    const r = w / 2 - 1.1;
    circle(g, 0, 0, r); paint(g, "#e5452f", 0);
    clipped(g, () => { g.fillStyle = "#fff6df"; g.fillRect(-r, -r * 0.36, 2 * r, r * 0.72); line(g, INK, 1.4, -r, -r * 0.36, r, -r * 0.36); line(g, INK, 1.4, -r, r * 0.36, r, r * 0.36); });
    star(g, r * 0.5); paint(g, "#2f86c9", 1.2);
  },
  steelball(g, w) { // polished, with a dark horizon in the reflection
    const r = w / 2 - 1.1; circle(g, 0, 0, r); paint(g, lin(g, 0, -r, 0, r, ["#ffffff", "#cfdae2", "#8796a3", "#3d4954", "#9fb0bd", "#dfe8ee"]), 0);
    clipped(g, () => { g.fillStyle = "rgba(40,52,64,.55)"; g.beginPath(); g.ellipse(0, r * 0.18, r * 1.1, r * 0.2, 0, 0, TAU); g.fill(); }); star(g, r * 0.34); paint(g, "#5d6c79", 1);
  },
  glass(g, w, h) {
    mid(g, w - 2, h - 2, 3); paint(g, "rgba(190,236,250,.42)", 0); clipped(g, () => spread(w + 20, 34, x => { line(g, "rgba(255,255,255,.85)", 3.4, x - 5, h / 2, x + h * 0.6 - 5, -h / 2); line(g, "rgba(255,255,255,.6)", 1.4, x + 3, h / 2, x + h * 0.6 + 3, -h / 2); }));
    mid(g, w - 2, h - 2, 3); paint(g, null, 2, "#3c86a4"); for (const d of [-1, 1]) { box(g, d * (w / 2 - 4) - 4, -h / 2, 8, h, 2); paint(g, down(g, h, C.brass), 1.7); }
  },
  snips(g, w, h, shut) { // fixed to the wall at the pivot; handles left, blades right
    box(g, -9, -19, 18, 38, 5); paint(g, lin(g, -9, 0, 9, 0, C.wood), 2); for (const y of [-14, 14]) screw(g, 0, y, 2.4);
    const a = shut ? 0.05 : 0.26;
    for (const d of [1, -1]) {
      g.save(); g.rotate(d * a); g.beginPath(); g.moveTo(-6, -d * 4.5); g.lineTo(30, -d * 4); g.quadraticCurveTo(44, -d * 2, 46, d * 1.5); g.lineTo(-6, d * 4); g.closePath(); paint(g, lin(g, 0, -5, 0, 5, d > 0 ? C.steel : ["#dfe7ec", "#9fb0bc", "#697986"]), 2);
      line(g, "rgba(255,255,255,.9)", 1.4, 2, -d * 2.2, 30, -d * 2); g.restore();
      g.save(); g.rotate(d * a * 0.5); g.lineCap = "round"; line(g, INK, 10, -3, 0, -18, d * 5); line(g, C.red[1], 6, -3, 0, -18, d * 5);
      g.beginPath(); g.ellipse(-32, d * 7.5, 13, 6.5, -d * 0.12, 0, TAU); paint(g, null, 8.4, INK); paint(g, null, 4.6, C.red[1]); g.beginPath(); g.ellipse(-32, d * 7.5, 13, 6.5, -d * 0.12, Math.PI * 1.1, Math.PI * 1.7); paint(g, null, 1.5, C.red[0]); g.restore();
    }
    circle(g, 0, 0, 5); paint(g, ball3(g, 0, 0, 5, C.brass), 1.8); line(g, INK, 1.2, -2.4, 1.6, 2.4, -1.6);
  },
  cat(g, w, h, st) { // faces right; paws on the body's lower edge. st: sleep, sit, arch or run, then the
    // step of the stride or the tail (0-5), then "b" while it blinks.
    const [, pose, n, lids] = poseOf(st), f = Number(n) / 6 * TAU, wag = Math.sin(f);
    const y = h / 2, fur = ["#ffc27a", "#f0913a", "#b85c1c"], cream = "#fff0d6", dark = "#a34d14";
    const tail = (...q) => { for (const [lw, c] of [[10.5, INK], [7, fur[1]]]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); g.moveTo(q[0], q[1]); g.bezierCurveTo(...q.slice(2)); g.stroke(); } };
    const stripes = (xs, top, len) => { for (const x of xs) line(g, dark, 2.6, x, top, x + 2, top + len); };
    const head = (x, q, asleep) => {
      g.save(); g.translate(x, q);
      for (const d of [-1, 1]) { poly(g, d * 12.5, -3, d * 11.5, -18, d * 2.5, -10.5); paint(g, fur[1], 2); poly(g, d * 10.5, -7, d * 10, -14, d * 5.5, -10); paint(g, "#f7a9a4", 0); }
      g.beginPath(); g.ellipse(0, 0, 14.5, 12, 0, 0, TAU); paint(g, ball3(g, 0, 0, 14, fur), 2.1);
      for (const k of [-4, 0, 4]) line(g, dark, 2, k, -11, k * 0.8, -6.5);
      g.beginPath(); g.ellipse(0, 5, 7.5, 5, 0, 0, TAU); paint(g, cream, 0);
      if (asleep || lids) for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 6, -1, 3, 0.15 * Math.PI, 0.85 * Math.PI); paint(g, null, 1.7); }
      else for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 6, -1.5, 3.6, 4, 0, 0, TAU); paint(g, "#d8f08a", 1.3); g.beginPath(); g.ellipse(d * 6 + 1, -1.2, 1.5, 3.2, 0, 0, TAU); paint(g, INK, 0); }
      poly(g, -2.2, 2, 2.2, 2, 0, 4.4); paint(g, "#e7646a", 0.8); g.beginPath(); g.moveTo(-4, 6.4); g.quadraticCurveTo(-1.5, 8.4, 0, 5.4); g.quadraticCurveTo(1.5, 8.4, 4, 6.4); paint(g, null, 1.2);
      for (const d of [-1, 1]) for (const k of [0, 3]) line(g, INK, 0.8, d * 8, 4 + k * 0.6, d * 18, 2.5 + k * 1.4);
      g.restore();
    };
    if (pose === "sleep") {
      g.beginPath(); g.ellipse(-3, y - 13.5, 27, 13.5, 0, 0, TAU); paint(g, ball3(g, -6, y - 15, 27, fur), 2.2); stripes([-20, -11, -2], y - 25, 8);
      tail(-25, y - 8, -34, y + 1, -12, y - 2, 8, y - 4.5); head(17, y - 12.5, true);
    } else if (pose === "arch") { // startled: back up, tail like a brush
      for (const [lw, c] of [[15, INK], [11, fur[1]]]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); g.moveTo(-20, y - 20); g.bezierCurveTo(-31, y - 26, -25, y - 42, -29, y - 50); g.stroke(); }
      for (const x of [-18, -11, 10, 17]) { g.lineCap = "round"; line(g, INK, 8.4, x, y - 15, x, y - 3.5); line(g, fur[1], 5.2, x, y - 15, x, y - 3.5); circle(g, x, y - 3, 2.6); paint(g, cream, 0); }
      g.beginPath(); g.moveTo(-24, y - 12); g.bezierCurveTo(-25, y - 32, -10, y - 42, 2, y - 38); g.bezierCurveTo(16, y - 34, 23, y - 24, 21, y - 13); g.quadraticCurveTo(0, y - 24, -24, y - 12); paint(g, lin(g, 0, y - 42, 0, y - 10, fur), 2.2); stripes([-13, -4, 5], y - 36, 9); head(23, y - 28, false);
    } else if (pose === "sit") {
      tail(-16, y - 5, -34, y - 2, -34 + wag * 3, y - 20, -26 + wag * 7, y - 24 - wag * 2);
      g.beginPath(); g.moveTo(-20, y - 1); g.bezierCurveTo(-26, y - 24, -4, y - 34, 8, y - 26); g.bezierCurveTo(16, y - 20, 15, y - 8, 14, y - 1); g.closePath(); paint(g, lin(g, -10, y - 30, 4, y, fur), 2.2); stripes([-15, -8], y - 20, 8);
      g.beginPath(); g.ellipse(9, y - 12, 5, 9, 0, 0, TAU); paint(g, cream, 0); for (const x of [4, 13]) { g.beginPath(); g.ellipse(x, y - 2.5, 5, 3, 0, 0, TAU); paint(g, cream, 1.6); } head(11, y - 33, false);
    } else {
      const up = Math.abs(Math.cos(f)) * 2.5; g.save(); g.translate(0, -up); tail(-22, y - 18, -32, y - 20, -32, y - 36, -40, y - 34 - wag * 5); g.restore();
      legs(g, [[-17, 0], [-9, 0.9], [12, Math.PI], [20, Math.PI + 0.9]], f, 9, (x, d, lift) => { g.lineCap = "round"; line(g, INK, 9, x, y - 11 - up, x + d, y - 3.5 - lift); line(g, fur[1], 5.6, x, y - 11 - up, x + d, y - 3.5 - lift); circle(g, x + d, y - 3 - lift, 2.6); paint(g, cream, 0); }); g.translate(0, -up);
      g.beginPath(); g.ellipse(0, y - 17, 27, 10.5, -0.05, 0, TAU); paint(g, lin(g, 0, y - 28, 0, y - 6, fur), 2.2); stripes([-17, -9, -1], y - 27, 8); head(25, y - 25, false);
    }
  },
  dog(g, w, h, st) { // faces right; paws on the body's lower edge. st: sleep, sit, happy or
    // run, then the step of the stride or the tail (0-5), then "b" while it blinks.
    const [, pose, n, lids] = poseOf(st), f = Number(n) / 6 * TAU, wag = Math.sin(f), y = h / 2, fur = ["#f7ead2", "#dcbf94", "#a8845a"], ear = ["#a8683c", "#7d4524", "#522a14"];
    const tail = (...q) => { for (const [lw, c] of [[10, INK], [6.4, fur[1]]]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); g.moveTo(q[0], q[1]); g.quadraticCurveTo(...q.slice(2)); g.stroke(); } };
    const spot = (x, q, a, b) => { g.beginPath(); g.ellipse(x, q, a, b, 0.2, 0, TAU); g.fillStyle = ear[0]; g.fill(); };
    const head = (x, q, asleep, happy) => {
      g.save(); g.translate(x, q);
      g.beginPath(); g.ellipse(0, 0, 14, 13, 0, 0, TAU); paint(g, ball3(g, 0, 0, 15, fur), 2.2);
      g.beginPath(); g.ellipse(11, 5, 10.5, 7, 0.05, 0, TAU); paint(g, "#fff7e6", 2); g.beginPath(); g.ellipse(19.5, 2, 3.8, 3, 0, 0, TAU); paint(g, INK, 0); circle(g, 18.6, 1, 0.9); paint(g, "#fff", 0);
      if (happy) { g.beginPath(); g.ellipse(11, 12.5, 3.4, 5, 0.1, 0, TAU); paint(g, "#f27f86", 1.4); }
      g.beginPath(); g.moveTo(18, 6); g.quadraticCurveTo(14, 11, 7, 8.5); paint(g, null, 1.5);
      if (asleep || lids) { g.beginPath(); g.arc(4.5, -3, 3.2, 0.1 * Math.PI, 0.9 * Math.PI); paint(g, null, 1.8); }
      else { circle(g, 4.5, -3.5, 3.9); paint(g, "#fff", 1.3); circle(g, 5.6, -3.2, 2.2); paint(g, INK, 0); circle(g, 6.2, -4, 0.7); paint(g, "#fff", 0); }
      g.beginPath(); g.moveTo(-5, -11); g.bezierCurveTo(-17, -12, -18, 6, -11, 9); g.bezierCurveTo(-4, 9, -3, -4, -5, -11); g.closePath(); paint(g, lin(g, -12, -10, -4, 8, ear), 2);
      g.restore();
    };
    const collar = (x, q, a) => { g.save(); g.translate(x, q); g.rotate(a); box(g, -3.4, -10.5, 6.8, 21, 3); paint(g, lin(g, 0, -10, 0, 10, C.red), 1.8); circle(g, 0, 11, 3.2); paint(g, ball3(g, 0, 11, 3.2, C.brass), 1.3); g.restore(); };
    if (pose === "sleep") {
      tail(-28, y - 9, -42, y - 2, -36, y - 4);
      g.beginPath(); g.ellipse(-5, y - 13.5, 30, 13.5, 0, 0, TAU); paint(g, ball3(g, -8, y - 16, 30, fur), 2.2); spot(-17, y - 20, 8, 4.6);
      g.beginPath(); g.ellipse(22, y - 3.4, 11, 3.6, 0, 0, TAU); paint(g, fur[0], 1.8); collar(13, y - 13, 0.25); head(21, y - 14, true);
    } else if (pose === "sit" || pose === "happy") {
      tail(-20, y - 6, -36, y - 8, -34 + wag * (pose === "happy" ? 9 : 3), y - (pose === "happy" ? 27 : 20) - wag * 2);
      g.beginPath(); g.moveTo(-24, y - 1); g.bezierCurveTo(-29, y - 22, -10, y - 36, 4, y - 36); g.bezierCurveTo(18, y - 32, 15, y - 10, 15, y - 1); g.closePath(); paint(g, lin(g, -10, y - 36, 4, y, fur), 2.2); spot(-13, y - 20, 8, 5);
      for (const x of [-10, 5, 13]) { g.beginPath(); g.ellipse(x, y - 2.8, 6.4, 3.4, 0, 0, TAU); paint(g, "#fff7e6", 1.7); } collar(6, y - 32, 1.5); head(9, y - 45, false, pose === "happy");
    } else {
      const up = Math.abs(Math.cos(f)) * 3; g.save(); g.translate(0, -up); tail(-28, y - 24, -40, y - 28, -42 + wag * 5, y - 40 - wag * 4); g.restore();
      legs(g, [[-22, 0], [-13, 0.9], [13, Math.PI], [22, Math.PI + 0.9]], f, 11, (x, d, lift) => { g.lineCap = "round"; line(g, INK, 10, x, y - 14 - up, x + d, y - 4 - lift); line(g, fur[1], 6.2, x, y - 14 - up, x + d, y - 4 - lift); circle(g, x + d, y - 3.6 - lift, 3); paint(g, "#fff7e6", 0); }); g.translate(0, -up);
      g.beginPath(); g.ellipse(-2, y - 21, 31, 11.5, -0.06, 0, TAU); paint(g, lin(g, 0, y - 33, 0, y - 8, fur), 2.2); spot(-14, y - 26, 8, 4.4); collar(23, y - 29, 0.6); head(29, y - 37, false, true);
    }
  },
  bone(g) { // on its string, with a little smell
    for (const [lw, c] of [[3, INK], [1.4, "#e6bf7c"]]) line(g, c, lw, 0, -5, 0, -20); circle(g, 0, -21, 3.2); paint(g, ball3(g, 0, -21, 3.2, C.brass), 1.4);
    const shape = (grow) => { g.beginPath(); g.rect(-13 - grow, -4.2 - grow, 26 + 2 * grow, 8.4 + 2 * grow); for (const d of [-1, 1]) for (const k of [-1, 1]) { g.moveTo(d * 14 + 6 + grow, k * 4.8); g.arc(d * 14, k * 4.8, 6 + grow, 0, TAU); } };
    shape(2); g.fillStyle = INK; g.fill(); shape(0); g.fillStyle = lin(g, 0, -10, 0, 10, ["#ffffff", "#f7ecd2", "#d9c199"]); g.fill(); gloss(g, -11, -2.8, 20, 2, 0.9);
  },
  candle(g, w, h, lit) { // only the wax; the flame is painted live in drawWorkshopPart
    const y = h / 2; g.beginPath(); g.ellipse(0, y - 3.5, 15, 4.5, 0, 0, TAU); paint(g, down(g, h, C.brass), 2); circle(g, -15.5, y - 5, 4); paint(g, null, 2.4, INK); paint(g, null, 1, C.brass[0]);
    box(g, -8, -y + 2, 16, h - 7, 3); paint(g, lin(g, -8, 0, 8, 0, ["#fffaf0", "#ffe9c9", "#d9b98d"]), 2.1);
    g.beginPath(); g.moveTo(-8, -y + 5); g.lineTo(-8, -y + 14); g.quadraticCurveTo(-5.5, -y + 20, -3.5, -y + 13); g.quadraticCurveTo(-1, -y + 9, 1, -y + 17); g.quadraticCurveTo(3.5, -y + 22, 5, -y + 12); g.lineTo(8, -y + 9); g.lineTo(8, -y + 5); g.quadraticCurveTo(0, -y, -8, -y + 5); paint(g, "#fffdf6", 1.3);
    line(g, INK, 2.4, 0, -y + 3, 0.6, -y - 4); if (!lit) { g.globalAlpha = 0.6; g.lineCap = "round"; g.strokeStyle = "#a89c94"; g.lineWidth = 2; g.beginPath(); g.moveTo(1, -y - 7); g.bezierCurveTo(6, -y - 12, -4, -y - 16, 2, -y - 22); g.stroke(); g.globalAlpha = 1; }
  },
  tap(g, w, h, on) { // a wheel handle on top, the spout in the middle below
    box(g, -w / 2, -h / 2 + 9, w, 13, 6); paint(g, down(g, h, C.brass), 2.2); for (const d of [-1, 1]) { box(g, d * (w / 2 - 4) - 5, -h / 2 + 6, 10, 19, 3); paint(g, down(g, h, C.steel), 2); }
    poly(g, -10, 4, 10, 4, 8, h / 2 + 3, -8, h / 2 + 3); paint(g, lin(g, -10, 0, 10, 0, C.brass), 2.1); box(g, -11, h / 2, 22, 5, 2); paint(g, C.brass[2], 1.7);
    line(g, INK, 6, 0, -h / 2 + 10, 0, -h / 2 + 2); g.save(); g.translate(0, -h / 2 + 2 + (on ? 3 : 0)); box(g, -22, -5, 44, 9, 4.5); paint(g, lin(g, 0, -5, 0, 5, on ? C.blue : C.red), 2.1); gloss(g, -17, -3.4, 34, 2, 0.6); g.restore();
    g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(5, 14, 4, 18, 0, 18); g.bezierCurveTo(-4, 18, -5, 14, 0, 8); paint(g, C.blue[0], 1.2);
  },
  toaster(g, w, h, hot) {
    const x = w / 2, y = h / 2; for (const d of [-1, 1]) { box(g, d * 22 - 5, y - 4, 10, 6, 2); paint(g, INK, 0); }
    box(g, -x + 1, -y + 3, w - 2, h - 5, 13); paint(g, lin(g, 0, -y, 0, y, C.red), 2.3); box(g, -x + 8, -y + 14, w - 16, 14, 5); paint(g, lin(g, 0, -6, 0, 10, C.cream), 1.5); gloss(g, -x + 12, -y + 7, w - 28, 3, 0.55);
    for (const d of [-1, 1]) { box(g, d * 15 - 12, -y - 0.5, 24, 6, 3); paint(g, hot ? "#ff8a2b" : "#3a211a", 1.7); if (hot) { box(g, d * 15 - 9, -y + 1, 18, 2.6, 1.3); paint(g, "#ffe27a", 0); } }
    circle(g, -11, -y + 21, 2.3); paint(g, INK, 0); circle(g, 11, -y + 21, 2.3); paint(g, INK, 0); g.beginPath(); g.arc(0, -y + 20, 4.6, 0.12 * Math.PI, 0.88 * Math.PI); paint(g, null, 1.8); box(g, x - 3, hot ? -2 : -10, 8, 7, 3); paint(g, down(g, h, C.steel), 1.7);
  },
  clock(g, w, h, ring) {
    for (const d of [-1, 1]) { line(g, INK, 5.5, d * 11, 15, d * 16, 23); line(g, C.brass[1], 2.6, d * 11, 15, d * 16, 23); g.save(); g.translate(d * 13, -18); g.rotate(d * 0.6); g.beginPath(); g.arc(0, 2, 8.5, Math.PI, 0); g.closePath(); paint(g, ball3(g, 0, -1, 9, C.brass), 2); g.restore(); }
    line(g, INK, 4.4, 0, -17, ring ? 5 : 0, -25); circle(g, ring ? 5 : 0, -26, 3.4); paint(g, C.steel[1], 1.6); circle(g, 0, 1, 20); paint(g, ball3(g, 0, 0, 21, C.blue), 2.3); circle(g, 0, 1, 15); paint(g, "#fffdf2", 1.7);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(g, INK, i % 3 ? 1 : 2, Math.cos(a) * 11, 1 + Math.sin(a) * 11, Math.cos(a) * 13.3, 1 + Math.sin(a) * 13.3); }
  },
  lens(g, w) {
    const r = w / 2; g.lineCap = "round"; line(g, INK, 11, r * 0.72, r * 0.72, r * 1.45, r * 1.45); line(g, C.wood[1], 6.6, r * 0.78, r * 0.78, r * 1.43, r * 1.43); line(g, C.wood[0], 1.8, r * 0.8, r * 0.74, r * 1.42, r * 1.36);
    circle(g, 0, 0, r - 2); g.fillStyle = "rgba(205,240,252,.5)"; g.fill(); circle(g, 0, 0, r - 3); paint(g, null, 8, INK); paint(g, null, 4.2, C.brass[1]); g.beginPath(); g.arc(0, 0, r * 0.62, Math.PI * 1.08, Math.PI * 1.5); g.strokeStyle = "#fff"; g.lineWidth = 4; g.stroke();
  },
  mousewheelStand(g, w) { const r = w / 2; for (const d of [-1, 1]) { line(g, INK, 7, 0, 0, d * r * 0.72, r + 2); line(g, C.wood[1], 3.6, 0, 0, d * r * 0.72, r + 2); } box(g, -r * 0.95, r - 1, r * 1.9, 7, 3); paint(g, C.wood[1], 2); },
  mousewheel(g, w, h, on) {
    const r = w / 2 - 2; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.arc(0, 0, r - 7, 0, TAU, true); g.fillStyle = on ? C.yellow[1] : C.blue[1]; g.fill(); circle(g, 0, 0, r); paint(g, null, 2.2); circle(g, 0, 0, r - 7); paint(g, null, 1.8);
    spokes(g, r, 16, () => line(g, INK, 1.8, r - 7, 0, r, 0)); spokes(g, r, 3, () => { line(g, INK, 4, -r + 7, 0, r - 7, 0); line(g, C.steel[1], 1.8, -r + 7, 0, r - 7, 0); }); circle(g, 0, 0, 5); paint(g, ball3(g, 0, 0, 5, C.brass), 1.7);
  },
  umbrella(g, w, h, open) { // handle at the bottom; open it is much wider than its body
    const hook = (y0) => { for (const [lw, c] of [[5, INK], [2.4, C.wood[1]]]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); g.moveTo(0, y0); g.lineTo(0, 24); g.arc(5, 24, 5, Math.PI, 0.1, true); g.stroke(); } };
    if (!open) { hook(10); g.beginPath(); g.moveTo(0, -27); g.quadraticCurveTo(10, -6, 8, 12); g.lineTo(-8, 12); g.quadraticCurveTo(-10, -6, 0, -27); paint(g, lin(g, -9, 0, 9, 0, C.red), 2.2); line(g, C.yellow[1], 3, -7.5, 3, 7.5, 1); line(g, INK, 1.2, 0, -24, 2, 12); return; }
    hook(-22); const R = 46, top = -26; g.beginPath(); g.arc(0, 4, R, Math.PI * 1.17, Math.PI * 1.83); const pts = [[38.9, -19.5], [20, -17], [0, -16], [-20, -17], [-38.9, -19.5]]; for (let i = 1; i < pts.length; i++) g.quadraticCurveTo((pts[i][0] + pts[i - 1][0]) / 2, -28, pts[i][0], pts[i][1]); g.closePath(); paint(g, lin(g, -R, 0, R, 0, C.red), 2.3);
    g.beginPath(); g.moveTo(0, -42); g.quadraticCurveTo(-18, -34, -20, -17); g.quadraticCurveTo(-10, -27, 0, -16); g.quadraticCurveTo(10, -27, 20, -17); g.quadraticCurveTo(18, -34, 0, -42); paint(g, C.yellow[1], 1.5); line(g, INK, 4, 0, -42, 0, -47);
  },
  tyre(g, w) { const r = w / 2; circle(g, 0, 0, r - 0.5); paint(g, "#3a3634", 1.8); circle(g, 0, 0, r * 0.55); paint(g, ball3(g, 0, 0, r * 0.6, C.steel), 1.3); spokes(g, r, 3, () => line(g, INK, 1, -r * 0.45, 0, r * 0.45, 0)); circle(g, 0, 0, r * 0.18); paint(g, INK, 0); },
  trainwheel(g, w) { const r = w / 2; circle(g, 0, 0, r - 0.5); paint(g, ball3(g, 0, 0, r, C.red), 1.8); spokes(g, r, 4, () => line(g, "#ffd9c9", 1.6, -r * 0.7, 0, r * 0.7, 0)); circle(g, 0, 0, r * 0.28); paint(g, C.brass[1], 1.2); },
  car(g, w, h) { // wound up at the back, looks to the right
    const y = h / 2; g.beginPath(); g.moveTo(-30, y - 6); g.quadraticCurveTo(-33, y - 18, -22, y - 19); g.lineTo(-17, y - 20); g.quadraticCurveTo(-10, y - 33, 2, y - 33); g.quadraticCurveTo(13, y - 32, 17, y - 20); g.quadraticCurveTo(31, y - 18, 32, y - 6); g.closePath(); paint(g, lin(g, 0, y - 33, 0, y, C.red), 2.3);
    g.beginPath(); g.moveTo(-12, y - 20); g.quadraticCurveTo(-8, y - 29, -1, y - 29); g.lineTo(-1, y - 20); g.closePath(); paint(g, C.ice[1], 1.6); g.beginPath(); g.moveTo(3, y - 29); g.quadraticCurveTo(10, y - 28, 13, y - 20); g.lineTo(3, y - 20); g.closePath(); paint(g, C.ice[1], 1.6);
    box(g, -29, y - 14, 58, 3.4, 1.7); paint(g, "#fff6df", 0); circle(g, 2, y - 12, 6); paint(g, "#fffdf2", 1.6); text(g, "7", 2, y - 11.6, 10, INK); circle(g, 28.5, y - 13, 3.2); paint(g, "#fff3a6", 1.4);
    line(g, INK, 4, -31, y - 12, -37, y - 12);
  },
  carkey(g) { for (const d of [-1, 1]) { circle(g, 0, d * 4.5, 4.4); paint(g, C.brass[1], 1.7); } },
  truck(g, w, h) { // cab on the right; the bed is its own picture
    const y = h / 2; box(g, -w / 2 + 2, y - 15, w - 6, 8, 2); paint(g, C.iron[1], 2);
    g.beginPath(); g.moveTo(20, y - 7); g.lineTo(20, y - 47); g.lineTo(38, y - 47); g.quadraticCurveTo(45, y - 46, 48, y - 28); g.quadraticCurveTo(54, y - 27, 54, y - 20); g.lineTo(54, y - 7); g.closePath(); paint(g, lin(g, 0, y - 47, 0, y, C.yellow), 2.3);
    poly(g, 27, y - 41, 37, y - 41, 43, y - 28, 27, y - 28); paint(g, C.ice[1], 1.7); line(g, INK, 1.4, 24, y - 22, 33, y - 22); circle(g, 51, y - 17, 3); paint(g, "#fff3a6", 1.4); box(g, 47, y - 11, 9, 5, 1.5); paint(g, C.steel[1], 1.5); line(g, INK, 4, 18, y - 38, 18, y - 52); line(g, C.steel[1], 1.8, 18, y - 38, 18, y - 52);
  },
  truckbed(g, w, h) { // open at the top, turns about its lower left corner (the origin)
    poly(g, 0, -4, 68, -4, 68, -36, 62, -36, 62, -12, 4, -12, 4, -34, -3, -34); paint(g, lin(g, 0, -36, 0, 0, C.yellow), 2.2); poly(g, 1, -4, 67, -4, 67, -22, 1, -22); paint(g, lin(g, 0, -22, 0, -4, C.yellow), 2.1); for (const x of [14, 29, 44, 58]) line(g, C.yellow[2], 2.2, x, -19, x, -7);
  },
  firetruck(g, w, h) {
    const y = h / 2, x = w / 2; g.beginPath(); g.moveTo(-x + 1, y - 7); g.lineTo(-x + 1, y - 33); g.lineTo(14, y - 33); g.lineTo(18, y - 39); g.lineTo(32, y - 39); g.quadraticCurveTo(40, y - 38, 42, y - 23); g.quadraticCurveTo(x - 1, y - 22, x - 1, y - 7); g.closePath(); paint(g, lin(g, 0, y - 39, 0, y, C.red), 2.3);
    poly(g, 21, y - 35, 31, y - 35, 37, y - 23, 21, y - 23); paint(g, C.ice[1], 1.7); box(g, -x + 5, y - 17, w - 12, 4, 1); paint(g, "#fff6df", 0); for (const q of [-36, -20, -4]) { box(g, q - 1, y - 30, 13, 10, 2); paint(g, C.steel[1], 1.4); line(g, INK, 1, q + 2, y - 25, q + 9, y - 25); }
    for (const q of [y - 38, y - 44]) { line(g, INK, 4.2, -x - 3, q, 14, q); line(g, C.steel[0], 1.9, -x - 3, q, 14, q); } for (let q = -44; q < 12; q += 9) line(g, INK, 1.8, q, y - 44, q, y - 38); circle(g, x - 4, y - 14, 3.2); paint(g, "#fff3a6", 1.4);
    box(g, 20, y - 45, 11, 7, 3); paint(g, C.blue[1], 1.7); circle(g, 0, y - 36, 3.2); paint(g, C.brass[1], 1.3);
  },
  rail(g, w) { for (let x = -w / 2 + 9; x < w / 2; x += 20) { box(g, x - 5, 0, 10, 7, 2); paint(g, C.wood[1], 1.5); } box(g, -w / 2, -5, w, 6, 2); paint(g, down(g, 12, C.steel), 2); for (const d of [-1, 1]) { box(g, d * (w / 2 - 4) - 4, -10, 8, 15, 2); paint(g, C.red[1], 1.8); } },
  train(g, w, h) { // engine behind on the left, wagon in front; the flap is its own picture
    const y = h / 2, x = -w / 2; line(g, INK, 4, x + 44, y - 9, x + 52, y - 9);
    box(g, x + 1, y - 46, 21, 38, 3); paint(g, lin(g, 0, y - 46, 0, y, C.green), 2.2); box(g, x - 2, y - 50, 27, 6, 3); paint(g, C.red[1], 2); box(g, x + 6, y - 40, 11, 12, 2); paint(g, C.ice[1], 1.6);
    box(g, x + 20, y - 31, 25, 21, 6); paint(g, down(g, 50, C.green), 2.2); for (const q of [28, 37]) line(g, C.brass[1], 2.4, x + q, y - 30, x + q, y - 11); poly(g, x + 30, y - 31, x + 39, y - 31, x + 42, y - 45, x + 27, y - 45); paint(g, C.iron[1], 2); circle(g, x + 24, y - 34, 3.4); paint(g, C.brass[1], 1.5); box(g, x, y - 11, 46, 5, 2); paint(g, C.red[1], 1.7);
    box(g, x + 47, y - 17, w - 48, 9, 2); paint(g, down(g, h, C.wood), 2.1); box(g, x + 46, y - 34, 6, 25, 2); paint(g, C.wood[1], 1.9); g.globalAlpha = 0.95; for (const q of [60, 76, 92]) line(g, C.wood[2], 1.6, x + q, y - 15, x + q, y - 10); g.globalAlpha = 1;
  },
  flap(g, w, h) { box(g, -w / 2, -h / 2, w, h, 2); paint(g, C.wood[1], 2); },
  flame(g, w, h) {
    g.beginPath(); g.moveTo(0, -12); g.bezierCurveTo(3, -5, 7.5, -1, 7, 5); g.bezierCurveTo(6.4, 12, -6.4, 12, -7, 5); g.bezierCurveTo(-7.5, -1, -3, -4, 0, -12); g.closePath(); paint(g, lin(g, 0, -12, 0, 11, ["#ff7a2b", "#ffb52e", "#ffd84d"]), 1.8, "#b8401a");
    g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(4.5, 4, 0, 9); g.quadraticCurveTo(-4.5, 4, 0, -2); paint(g, "#fff8d2", 0);
  },
  pulleyHook(g) { box(g, -5, -34, 10, 34, 3); paint(g, lin(g, -5, 0, 5, 0, C.steel), 2); box(g, -15, -38, 30, 8, 3); paint(g, down(g, 30, C.iron), 2); for (const d of [-1, 1]) screw(g, d * 10, -34, 2); },
  pulleyWheel(g, w) {
    const r = w / 2 - 1; circle(g, 0, 0, r); paint(g, ball3(g, 0, 0, r, C.red), 2.3); circle(g, 0, 0, r * 0.78); paint(g, null, 2.6, C.red[2]); circle(g, 0, 0, r * 0.7); paint(g, ball3(g, 0, 0, r, C.wood), 1.6);
    spokes(g, r, 4, () => { circle(g, r * 0.42, 0, 3); paint(g, "#5b2f16", 1); }); circle(g, 0, 0, 4); paint(g, ball3(g, 0, 0, 4, C.brass), 1.5);
  },
  pulleyPan(g, w, h) { box(g, -w / 2, -h / 2, w, h, 4); paint(g, down(g, h, C.wood), 2.2); for (const d of [-1, 1]) { box(g, d * (w / 2 - 5) - 4, -h / 2 - 1.5, 8, h + 3, 2.5); paint(g, down(g, h, C.brass), 1.6); } },
  clown(g, w, h) { // on his spring, above the open box
      const y = h / 2 - 1;
      g.lineCap = "round"; for (const [lw, c] of [[6, INK], [3, C.steel[1]]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 5; i++) g[i ? "lineTo" : "moveTo"](i % 2 ? 9 : -9, -y - i * 5.4); g.stroke(); }
      g.save(); g.translate(0, -y - 42);
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(d * 10, -27, d * 23, -15); g.quadraticCurveTo(d * 17, -11, d * 12, -2); g.closePath(); paint(g, d < 0 ? C.red[1] : C.blue[1], 2); circle(g, d * 23, -14, 3.6); paint(g, ball3(g, d * 23, -14, 3.6, C.brass), 1.4); }
      for (let i = -2; i <= 2; i++) { circle(g, i * 6, 12.5 - Math.abs(i), 4.6); paint(g, i % 2 ? C.yellow[0] : C.red[0], 1.5); }
      circle(g, 0, 0, 12.5); paint(g, ball3(g, 0, 0, 13, ["#fff3e2", "#ffdcb8", "#e0a87c"]), 2.1);
      for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 4.6, -3, 2, 2.9, 0, 0, TAU); paint(g, INK, 0); circle(g, d * 8, 3.4, 2.4); paint(g, "rgba(240,90,80,.55)", 0); } circle(g, 0, 1, 3); paint(g, ball3(g, 0, 1, 3, C.red), 1.2); g.beginPath(); g.arc(0, 3, 6, 0.15 * Math.PI, 0.85 * Math.PI); paint(g, null, 1.8);
      g.restore();
  },
  jack(g, w, h, sprung) { // sprung: "1" with the clown (tray), "box" without him
    const x = w / 2 - 1, y = h / 2 - 1;
    if (sprung === "1") ART.clown(g, w, h);
    if (sprung) {
      g.save(); g.translate(-x, -y + 2); g.rotate(-1.9); box(g, 0, -3, 2 * x, 7, 2.5); paint(g, down(g, 8, C.yellow), 2); g.restore();
    }
    box(g, -x, -y + 3, 2 * x, 2 * y - 3, 4); paint(g, down(g, h, C.blue), 2.3); box(g, -x + 6, -y + 11, 2 * x - 12, 2 * y - 17, 3); paint(g, down(g, h, C.cream), 1.5); g.save(); g.translate(0, 4); star(g, 12.5); paint(g, C.red[1], 1.8); g.restore();
    if (sprung) { box(g, -x, -y, 2 * x, 7, 2); paint(g, "#1f2f4a", 2); } else { box(g, -x - 0.5, -y, 2 * x + 1, 8.5, 3); paint(g, down(g, h, C.yellow), 2.1); }
    line(g, INK, 5, x, 6, x + 7, 6, x + 7, 15); line(g, C.steel[1], 2.2, x, 6, x + 7, 6, x + 7, 15); circle(g, x + 7, 16, 3.6); paint(g, ball3(g, x + 7, 16, 3.6, C.red), 1.5);
  },
  switch(g, w, h, on) { // outlet with a big button on top
    const y = h / 2, sink = on ? 5 : 0; box(g, -17, -y - 1 + sink, 34, 13, 5); paint(g, lin(g, 0, -y, 0, -y + 12, on ? C.green : C.red), 2.1); gloss(g, -12, -y + 1.2 + sink, 24, 2.4, 0.6);
    box(g, -w / 2, -y + 9, w, h - 9, 5); paint(g, down(g, h, C.cream), 2.2); box(g, -w / 2 + 3.5, -y + 12.5, w - 7, h - 16, 3); paint(g, null, 1, C.cream[2]);
    for (const x of [-4.8, 4.8]) { box(g, x - 1.7, -3, 3.4, 8, 1.5); paint(g, INK, 0); } g.beginPath(); g.arc(0, 8.5, 3.2, 0, Math.PI); g.closePath(); paint(g, INK, 0);
    circle(g, 19, 4, 3.6); paint(g, on ? "#6fe06b" : "#7a6a60", 1.4); for (const q of [-4, 12]) screw(g, -20, q, 2);
  },
  lamp(g, w, h, on) { // hangs from its hook; the cone of light is painted live
    line(g, INK, 5, 0, -h / 2 - 12, 0, -h / 2 + 4); line(g, C.brass[1], 2.2, 0, -h / 2 - 12, 0, -h / 2 + 4); circle(g, 0, -h / 2 - 13, 3.8); paint(g, ball3(g, 0, -h / 2 - 13, 3.8, C.brass), 1.6);
    circle(g, 0, h / 2 - 5, 8); paint(g, on ? ball3(g, 0, h / 2 - 5, 9, ["#ffffff", "#fff3a0", "#ffd23f"]) : ball3(g, 0, h / 2 - 5, 9, ["#f4f6f7", "#cfd6da", "#98a2a8"]), 1.8);
    g.beginPath(); g.moveTo(-9, -h / 2 + 2); g.lineTo(9, -h / 2 + 2); g.quadraticCurveTo(12, 0, w / 2, h / 2 - 5); g.lineTo(-w / 2, h / 2 - 5); g.quadraticCurveTo(-12, 0, -9, -h / 2 + 2); g.closePath(); paint(g, lin(g, -w / 2, 0, w / 2, 0, C.green), 2.3);
    box(g, -w / 2 - 1, h / 2 - 8, w + 2, 5, 2.5); paint(g, C.green[2], 1.6); gloss(g, -12, -h / 2 + 7, 4, 12, 0.5);
  },
  ballGloss(g, w) {
    const r = w / 2 - 1.1, s = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    s.addColorStop(0, "rgba(255,255,255,.45)"); s.addColorStop(0.5, "rgba(255,255,255,0)"); s.addColorStop(1, "rgba(60,10,20,.45)");
    circle(g, 0, 0, r); paint(g, s, 2.3);
    g.save(); g.translate(-r * 0.4, -r * 0.48); g.rotate(-0.7); g.beginPath(); g.ellipse(0, 0, r * 0.3, r * 0.15, 0, 0, TAU); g.fillStyle = "rgba(255,255,255,.9)"; g.fill(); g.restore();
  },
  ramp(g, w, h) {
    mid(g, w - 2, h - 2, 3); paint(g, down(g, h, C.wood), 0); clipped(g, () => { grain(g, w, h); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(-w / 2, -h / 2 + 1.5, w, 2.2); });
    mid(g, w - 2, h - 2, 3); paint(g, null);
    for (const d of [-1, 1]) { box(g, d * (w / 2 - 9) - 8, -h / 2 + 1, 16, h - 2, 2.5); paint(g, down(g, h, C.red), 1.8); screw(g, d * (w / 2 - 9), 0, 2.7); }
  },
  // Scenery: a blue metal girder from a construction set. Cracked walls are bricks.
  wall(g, w, h) {
    mid(g, w - 2, h - 2, 3); paint(g, down(g, h, ["#7fb4dc", "#4a86b8", "#2f6291"]), 0);
    if (h >= 19) clipped(g, () => {
      const y = h / 2 - 5.5; g.fillStyle = "#264f78"; g.fillRect(-w / 2, -y, w, 2 * y);
      const n = Math.max(1, Math.round(w / 26)), q = w / n; g.strokeStyle = "#6aa3cf"; g.lineWidth = 4; g.lineJoin = "round"; g.beginPath();
      for (let i = 0; i <= n; i++) { const x = -w / 2 + i * q; i ? g.lineTo(x, i % 2 ? -y : y) : g.moveTo(x, y); } g.stroke();
      g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(-w / 2, -h / 2 + 1.6, w, 1.8);
      line(g, "rgba(20,35,60,.65)", 1.1, -w / 2, -y, w / 2, -y); line(g, "rgba(20,35,60,.65)", 1.1, -w / 2, y, w / 2, y);
    });
    else clipped(g, () => { g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(-w / 2, -h / 2 + 1.5, w, 1.8); spread(w - 6, 20, x => { circle(g, x, 0.5, 2.6); g.fillStyle = "#1d3c5c"; g.fill(); }); });
    mid(g, w - 2, h - 2, 3); paint(g, null, 2.2, "#1a2c44");
    if (h >= 19 && w > 30) for (const d of [-1, 1]) { box(g, d * (w / 2 - 8) - 7, -h / 2 + 1, 14, h - 2, 2); paint(g, down(g, h, ["#7fb4dc", "#4a86b8", "#2f6291"]), 1.6, "#1a2c44"); screw(g, d * (w / 2 - 8), 0, 3); }
  },
  bricks(g, w, h) {
    mid(g, w - 2, h - 2, 2); paint(g, "#e9d3b0", 0);
    clipped(g, () => { const rh = h / 2; for (const row of [0, 1]) spread(w + 28, 28, (x, i) => { box(g, x - 12.6 + (row ? 14 : 0), -h / 2 + row * rh + 1, 25.4, rh - 2, 1.5); g.fillStyle = ["#d9704a", "#c65a38", "#e0815a"][(i + row) % 3]; g.fill(); }); });
    for (let x = -w / 2 + 20, i = 0; x < w / 2 - 10; x += 38, i++) { const d = i % 2 ? 1 : -1; line(g, INK, 2, x, -d * h / 2, x + 7, -d * h * 0.14, x - 3, d * h * 0.08, x + 6, d * h / 2); line(g, INK, 1.6, x + 7, -d * h * 0.14, x + 18, d * h * 0.12); }
    mid(g, w - 2, h - 2, 2); paint(g, null);
  },
  platform(g, w, h) { // painted steel tread
    mid(g, w - 2, h - 2, 4); paint(g, down(g, h, C.yellow), 0);
    clipped(g, () => { spread(w, 13, (x, i) => line(g, "rgba(140,82,10,.6)", 2, x - 3, i % 2 ? 3.5 : -3, x + 3, i % 2 ? -1.5 : 2)); g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(-w / 2, -h / 2 + 1.5, w, 2); });
    mid(g, w - 2, h - 2, 4); paint(g, null); for (const d of [-1, 1]) screw(g, d * (w / 2 - 9), 0, 3.2);
  },
  fan(g) { // housing; the blades and the guard are separate pictures
    mid(g, 53, 53, 9); paint(g, down(g, 54, C.blue)); box(g, -23.5, -23.5, 47, 5, 2.5); g.fillStyle = "rgba(255,255,255,.45)"; g.fill();
    circle(g, 0, 0, 21.5); paint(g, "#173a58", 2); for (const x of [-21, 21]) for (const y of [-21, 21]) screw(g, x, y, 2.6);
  },
  fanBlades(g) { spokes(g, 19, 4, () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-3, -9, -9, -14, -3, -19); g.bezierCurveTo(5, -19, 9, -12, 0, 0); g.closePath(); paint(g, lin(g, -6, -18, 5, 0, C.cream), 1.3); }); circle(g, 0, 0, 5.2); paint(g, ball3(g, 0, 0, 5.2, C.red), 1.5); },
  fanGuard(g) { g.globalAlpha = 0.8; for (const r of [10, 16]) { circle(g, 0, 0, r); paint(g, null, 1, "#dff1fb"); } spokes(g, 21, 8, r => line(g, "#dff1fb", 1, 0, 6, 0, r)); g.globalAlpha = 1; poly(g, -7, -26, 7, -26, 0, -35); paint(g, C.yellow[1], 1.8); },
  conveyor(g, w, h) {
    mid(g, w - 2, h - 2, h / 2); paint(g, down(g, h, ["#6a7078", "#383d45", "#1e2228"]));
    box(g, -w / 2 + 5, -h / 2 + 4.5, w - 10, h - 9, (h - 9) / 2); paint(g, "#15181c", 0);
    for (const d of [-1, 1]) { circle(g, d * (w / 2 - 9), 0, 5); paint(g, ball3(g, d * (w / 2 - 9), 0, 5, C.steel), 1.2); }
  },
  seesaw(g, w, h) {
    mid(g, w - 2, h - 2, 5); paint(g, down(g, h, C.red), 0);
    clipped(g, () => { for (const d of [-1, 1]) for (const k of [0, 1]) { g.fillStyle = "#fff3d6"; g.fillRect(d * (w / 2 - 12 - k * 20) - 5, -h / 2, 10, h); } g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(-w / 2, -h / 2 + 1.5, w, 2); });
    mid(g, w - 2, h - 2, 5); paint(g, null); circle(g, 0, 0, 6); paint(g, ball3(g, 0, 0, 6, C.brass), 1.6); circle(g, 0, 0, 1.8); paint(g, INK, 0);
  },
  stand(g) { // under a seesaw; does not turn with it
    poly(g, 0, -2, 19, 34, -19, 34); paint(g, lin(g, -12, 0, 14, 34, C.blue)); poly(g, 0, 12, 8.5, 28, -8.5, 28); paint(g, "#1b4a76", 1.5); box(g, -24, 32, 48, 6, 3); paint(g, down(g, 70, C.blue), 1.8);
  },
  balloon(g, w) {
    const r = w / 2 - 1.5;
    g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, r + 5); g.bezierCurveTo(7, r + 13, -7, r + 19, 2, r + 29); g.stroke();
    poly(g, 0, r - 1, 5.5, r + 7, -5.5, r + 7); paint(g, C.red[1], 1.8);
    g.beginPath(); g.ellipse(0, 0, r * 0.93, r, 0, 0, TAU); paint(g, ball3(g, 0, 0, r, ["#ffc1ab", "#f0503b", "#a81f1a"]));
    g.save(); g.translate(-r * 0.38, -r * 0.42); g.rotate(-0.6); g.beginPath(); g.ellipse(0, 0, r * 0.25, r * 0.12, 0, 0, TAU); g.fillStyle = "rgba(255,255,255,.9)"; g.fill(); g.restore();
  },
  domino(g, w, h) {
    mid(g, w - 1.6, h - 1.6, 3); paint(g, lin(g, -w / 2, 0, w / 2, 0, ["#5a6275", "#2f3545", "#1c202c"]), 2, "#12141b");
    line(g, "#f2cf73", 1.8, -w / 2 + 3, 0, w / 2 - 3, 0);
    for (const y of [-0.3, 0.16, 0.34]) { circle(g, 0, y * h, 2.9); g.fillStyle = "#fffbe8"; g.fill(); }
  },
  bucket(g, w, h) { // w × h between the walls' centres; seen from the front, a little from above
    const x = w / 2 + 4, top = -h / 2 + 1, bot = h / 2 + 4;
    g.strokeStyle = INK; g.lineWidth = 4.4; g.beginPath(); g.arc(0, top + 4, x - 2, Math.PI * 1.06, Math.PI * 1.94); g.stroke(); g.strokeStyle = C.steel[1]; g.lineWidth = 2; g.stroke();
    poly(g, -x, top + 4, x, top + 4, x - 5, bot, -x + 5, bot); paint(g, lin(g, -x, 0, x, 0, ["#5fb0e0", "#a9dcf7", "#3a8fcb", "#1f639c"]));
    for (const k of [0.34, 0.74]) { const y = top + (bot - top) * k, q = x - 5 * k; line(g, INK, 5.4, -q + 1, y, q - 1, y); line(g, "#7cc1ea", 2.6, -q + 2, y, q - 2, y); }
    g.beginPath(); g.ellipse(0, top + 4, x, 8, 0, 0, TAU); paint(g, "#1c4568"); g.beginPath(); g.ellipse(0, top + 4, x - 1, 7, 0, 0, Math.PI); g.strokeStyle = "#a9dcf7"; g.lineWidth = 2; g.stroke();
  },
  trampoline(g, w, h) {
    for (const d of [-1, 1]) { line(g, INK, 6.4, d * (w / 2 - 14), 5, d * (w / 2 - 6), 26); line(g, C.steel[1], 3, d * (w / 2 - 14), 5, d * (w / 2 - 6), 26); circle(g, d * (w / 2 - 6), 26, 3.6); paint(g, C.red[1], 1.5); }
    mid(g, w - 2, h - 2, h / 2 - 1); paint(g, down(g, h, C.red));
    box(g, -w / 2 + 9, -h / 2 + 1.5, w - 18, 7, 3); paint(g, down(g, 16, ["#5ab7f0", "#1e6fb5"]), 1.5);
    spread(w - 20, 11, x => line(g, "#ffe9a8", 1.5, x - 2, 0.5, x + 2, 6)); gloss(g, -w / 2 + 14, -h / 2 + 2.6, w * 0.4, 1.8, 0.7);
  },
  gear(g, w, h, st) {
    const r = w / 2 - 1, col = C[st] || C.brass;
    cog(g, r, 10); paint(g, ball3(g, 0, 0, r, col)); circle(g, 0, 0, r * 0.62); paint(g, null, 1.3, col[2]);
    spokes(g, r, 5, () => { circle(g, 0, -r * 0.46, r * 0.13); paint(g, INK, 0); circle(g, 0.5, -r * 0.45, r * 0.07); paint(g, "#6b513c", 0); });
    circle(g, 0, 0, r * 0.26); paint(g, ball3(g, 0, 0, r * 0.26, C.red), 1.7); circle(g, 0, 0, r * 0.09); paint(g, INK, 0);
  },
  crate(g, w, h) {
    const f = Math.min(w, h) * 0.17; mid(g, w - 2, h - 2, 2.5); paint(g, down(g, h, C.wood), 0);
    const x = w / 2 - f, y = h / 2 - f; g.fillStyle = "#a9683a"; g.fillRect(-x, -y, 2 * x, 2 * y); for (let i = 1; i < 4; i++) line(g, "#7a4722", 1.5, -x + i * x / 2, -y, -x + i * x / 2, y);
    for (const [lw, c] of [[f + 2.5, INK], [f - 1, C.wood[0]]]) { g.lineCap = "butt"; line(g, c, lw, -x, y, x, -y); }
    g.strokeStyle = INK; g.lineWidth = 1.7; g.strokeRect(-x, -y, 2 * x, 2 * y); mid(g, w - 2, h - 2, 2.5); paint(g, null, 2.4);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { line(g, INK, 1.1, a * x, b * y, a * (w / 2 - 2), b * (h / 2 - 2)); circle(g, a * (w / 2 - f / 2), b * (h / 2 - f * 1.5), 1.5); paint(g, INK, 0); }
    g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(-w / 2 + 3, -h / 2 + 2.4, w - 6, 1.8);
  },
  pipe(g, w, h) {
    mid(g, w - 4, h - 4, 2); paint(g, down(g, h, ["#c9f2b4", "#4fb356", "#4fb356", "#246a33"])); gloss(g, -w / 2 + 14, -h / 2 + 3.4, w - 28, 2.2, 0.75);
    for (const x of [-w / 2 + 6, w / 2 - 6, 0]) { box(g, x - 5, -h / 2 + 0.8, 10, h - 1.6, 2); paint(g, down(g, h, C.green), 1.8); }
  },
  pinwheel(g, w, h) {
    for (const [d, c] of [[-1, C.red], [1, C.blue]]) { box(g, d > 0 ? 0 : -w / 2 + 1, -h / 2 + 0.8, w / 2 - 1, h - 1.6, 3); paint(g, down(g, h, c), 1.9); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(d > 0 ? 10 : -w / 2 + 5, -h / 2 + 2, w / 2 - 15, 1.8); }
    circle(g, 0, 0, 10); paint(g, ball3(g, 0, 0, 10, C.yellow), 1.9); star(g, 6); paint(g, "#fffbe8", 1);
  },
  spring(g, w, h) {
    const n = Math.max(3, Math.round(h / 12)), y0 = -h / 2 + 8, q = (h - 16) / n;
    for (let i = 0; i < n; i++) for (const [lw, c] of [[6.4, INK], [3.2, i % 2 ? C.steel[1] : C.steel[0]]]) { g.lineCap = "round"; line(g, c, lw, -w / 2 + 7, y0 + (i + 0.2) * q, w / 2 - 7, y0 + (i + 0.8) * q); }
    for (const y of [-h / 2 + 1, h / 2 - 8]) { box(g, -w / 2 + 1, y, w - 2, 7, 3); paint(g, lin(g, 0, y, 0, y + 7, C.red), 1.9); }
  },
  wedge(g, w, h, st, pts) {
    const path = () => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); };
    path(); paint(g, lin(g, -w / 3, -h / 3, w / 3, h / 3, C.wood), 0); clipped(g, () => { g.save(); g.rotate(-Math.atan2(h, w)); for (const y of [-14, 0, 14, 28]) { g.translate(0, y / 2); grain(g, w * 1.6, 26); } g.restore(); });
    g.lineJoin = "round"; path(); paint(g, null, 2.6);
  },
  bowlingpin(g, w, h) {
    const a = w / 2 - 1, t = -h / 2 + 1, b = h / 2 - 1, path = () => { g.beginPath(); g.moveTo(0, t); g.bezierCurveTo(a * 0.9, t, a * 0.75, t + h * 0.2, a * 0.42, t + h * 0.32); g.bezierCurveTo(a * 0.5, t + h * 0.45, a * 1.2, t + h * 0.55, a, b - h * 0.2); g.quadraticCurveTo(a * 0.9, b, a * 0.6, b); g.lineTo(-a * 0.6, b); g.quadraticCurveTo(-a * 0.9, b, -a, b - h * 0.2); g.bezierCurveTo(-a * 1.2, t + h * 0.55, -a * 0.5, t + h * 0.45, -a * 0.42, t + h * 0.32); g.bezierCurveTo(-a * 0.75, t + h * 0.2, -a * 0.9, t, 0, t); g.closePath(); };
    path(); paint(g, lin(g, -a, 0, a, 0, ["#ffffff", "#fbf4e2", "#cdbd9c"]), 0); clipped(g, () => { for (const y of [0.27, 0.35]) { g.fillStyle = C.red[1]; g.fillRect(-a, t + h * y, 2 * a, h * 0.045); } }); path(); paint(g, null, 2);
  },
  weight(g, w, h) {
    const c = Math.min(w, h) * 0.16, x = w / 2 - 1, y = h / 2 - 1;
    poly(g, -x + c, -y, x - c, -y, x, -y + c, x, y - c * 0.5, x - c * 0.5, y, -x + c * 0.5, y, -x, y - c * 0.5, -x, -y + c); paint(g, lin(g, -x, -y, x, y, C.iron), 2.6, "#14181d");
    gloss(g, -x + c, -y + 4, w * 0.5, 3, 0.35); box(g, -w * 0.3, -h * 0.17, w * 0.6, h * 0.42, 4); paint(g, lin(g, 0, -h * 0.2, 0, h * 0.25, C.brass), 1.7, "#14181d"); text(g, "10kg", 0, h * 0.05, h * 0.24, INK);
  },
  tnt(g, w, h, lit) {
    g.strokeStyle = INK; g.lineWidth = 2.6; g.lineCap = "round"; g.beginPath(); g.moveTo(0, -h / 2 + 2); g.bezierCurveTo(-3, -h / 2 - 9, 9, -h / 2 - 4, 10, -h / 2 - 12); g.stroke(); g.strokeStyle = "#e9d3a0"; g.lineWidth = 1; g.stroke();
    if (lit) { g.save(); g.translate(10, -h / 2 - 13); star(g, 9, 8, 0.4); paint(g, "#ffd23f", 1.4, "#e2601a"); star(g, 4.5, 8, 0.4); paint(g, "#fff", 0); g.restore(); }
    const q = (w - 2) / 3; for (let i = 0; i < 3; i++) { box(g, -w / 2 + 1 + i * q, -h / 2 + 1, q, h - 2, 4); paint(g, lin(g, -w / 2 + i * q, 0, -w / 2 + (i + 1) * q, 0, ["#f0583f", "#ff9a7c", "#d93a27", "#9c2115"]), 1.9); }
    box(g, -w / 2 + 1, -h * 0.19, w - 2, h * 0.38, 1); paint(g, "#fff0c8", 1.8); text(g, "TNT", 0, h * 0.02, h * 0.34, "#8e1c12");
  },
  ice(g, w, h) {
    mid(g, w - 2, h - 2, 5); paint(g, down(g, h, C.ice), 0);
    clipped(g, () => { spread(w, 34, (x, i) => { line(g, "rgba(255,255,255,.95)", 2, x - 6, -h * 0.3, x - 1, h * 0.28); line(g, "rgba(70,150,180,.6)", 1.2, x + 7, h * 0.35, x + 10, 0, x + 16, -h * 0.12); }); g.fillStyle = "rgba(255,255,255,.85)"; g.fillRect(-w / 2, -h / 2 + 1, w, 3); });
    mid(g, w - 2, h - 2, 5); paint(g, null, 2.1, "#2c6a85");
  },
  sticky(g, w, h) { // honey on a board
    box(g, -w / 2 + 1, -1, w - 2, h / 2, 2.5); paint(g, lin(g, 0, 0, 0, h / 2, C.wood), 2);
    g.beginPath(); g.moveTo(-w / 2 + 1, -h / 2 + 5); g.quadraticCurveTo(-w / 2 + 1, -h / 2 + 1, -w / 2 + 7, -h / 2 + 1); g.lineTo(w / 2 - 7, -h / 2 + 1); g.quadraticCurveTo(w / 2 - 1, -h / 2 + 1, w / 2 - 1, -h / 2 + 5);
    const n = Math.max(2, Math.round(w / 20)), q = (w - 2) / n; for (let i = 0; i < n; i++) { const x = w / 2 - 1 - i * q, d = [9, 4, 12, 6][i % 4]; g.quadraticCurveTo(x - q * 0.1, d + 2, x - q * 0.45, d); g.quadraticCurveTo(x - q * 0.7, -2, x - q, 1); }
    g.closePath(); paint(g, lin(g, 0, -h / 2, 0, h / 2 + 4, ["#ffe27a", "#f5a51c", "#cf6d0c"]), 2); gloss(g, -w / 2 + 8, -h / 2 + 3, w * 0.45, 2.4, 0.85);
  },
  bumper(g, w) {
    const r = w / 2 - 1; circle(g, 0, 0, r); paint(g, ball3(g, 0, 0, r, C.yellow)); spokes(g, r, 12, () => { circle(g, 0, -r * 0.84, 1.7); paint(g, "#fffbe0", 0.8); });
    circle(g, 0, 0, r * 0.68); paint(g, "#fff6df", 1.8); circle(g, 0, 0, r * 0.54); paint(g, ball3(g, 0, 0, r * 0.54, C.red), 1.8); star(g, r * 0.34); paint(g, "#fff6df", 1);
    gloss(g, -r * 0.34, -r * 0.44, r * 0.34, r * 0.12, 0.8);
  },
  magnet(g) {
    g.lineCap = "butt"; for (const [lw, c] of [[17, INK], [12.6, C.red[1]], [3.4, C.red[0]]]) { const k = lw < 5 ? 3.2 : 0; g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(-12.5 - k, -8); g.lineTo(-12.5 - k, 5); g.arc(0, 5, 12.5 + k, Math.PI, lw < 5 ? Math.PI * 0.55 : 0, true); if (!k) g.lineTo(12.5, -8); g.stroke(); }
    for (const x of [-12.5, 12.5]) { box(g, x - 7.4, -21, 14.8, 13.5, 1.5); paint(g, lin(g, x - 7, 0, x + 7, 0, C.steel), 2.1); }
    line(g, "#ffb52c", 2.4, -3, -18, 1.5, -14, -1.5, -11, 3, -6);
  },
  accelerator(g, w, h) {
    mid(g, w - 2, h - 2, 4); paint(g, down(g, h, ["#7b5bd0", "#4a2f96", "#2c1a63"])); gloss(g, -w / 2 + 6, -h / 2 + 2.4, w - 12, 1.8, 0.5);
    spread(w - 14, 15, x => { for (const [lw, c] of [[5, "#2c1a63"], [2.8, "#ffe14d"]]) { g.lineJoin = "round"; line(g, c, lw, x - 3, -4, x + 2.5, 0.4, x - 3, 4.8); } });
  },
  vortex(g, w) {
    const r = w / 2 - 1; circle(g, 0, 0, r); paint(g, ball3(g, 0, 0, r, ["#f0d4ff", "#a45ce6", "#4a1f86"]));
    for (let k = 0; k < 3; k++) { g.save(); g.rotate(k * TAU / 3); for (const [lw, c] of [[5, "#4a1f86"], [2.6, "#f6e3ff"]]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); for (let a = 0; a < 3.6; a += 0.15) g.lineTo(Math.cos(a) * r * (0.12 + a * 0.2), Math.sin(a) * r * (0.12 + a * 0.2)); g.stroke(); } g.restore(); }
    circle(g, 0, 0, r * 0.2); paint(g, "#1f0b3f", 0);
  },
  portal(g, w, h, hue) {
    const r = w / 2 - 1, [a, b] = hue ? ["#ffb24a", "#d9601a"] : ["#6fe3ee", "#1c8fb0"];
    circle(g, 0, 0, r); paint(g, ball3(g, 0, 0, r, ["#ffffff", a, b])); circle(g, 0, 0, r * 0.7); paint(g, "#20123f", 2);
    for (let k = 0; k < 2; k++) { g.save(); g.rotate(k * Math.PI); g.strokeStyle = a; g.lineWidth = 2.6; g.lineCap = "round"; g.beginPath(); for (let q = 0; q < 3.4; q += 0.15) g.lineTo(Math.cos(q) * r * (0.08 + q * 0.16), Math.sin(q) * r * (0.08 + q * 0.16)); g.stroke(); g.restore(); }
    spokes(g, r, 8, () => { circle(g, 0, -r * 0.85, 1.8); paint(g, "#fff", 0.8); });
  },
  button(g, w, h, st) {
    const [col, press] = st.split("|"), d = press === "1" ? 5 : 0;
    g.beginPath(); g.ellipse(0, 1.5 + d * 0.4, w * 0.36, 10.5 - d, 0, Math.PI, TAU); g.closePath(); paint(g, col, 2); if (!d) { g.beginPath(); g.ellipse(-w * 0.12, -4.5, w * 0.11, 1.7, -0.15, 0, TAU); g.fillStyle = "rgba(255,255,255,.75)"; g.fill(); }
    box(g, -w / 2 + 1, 0, w - 2, 8, 3); paint(g, lin(g, 0, 0, 0, 8, C.steel), 2); for (const x of [-1, 1]) { circle(g, x * (w / 2 - 6), 4, 1.5); paint(g, INK, 0); }
  },
  gate(g, w, h, col) { // drawn lying down, like the bars
    mid(g, w - 1.6, h - 1.6, 3); paint(g, "#fff3d2", 0); clipped(g, () => { g.fillStyle = col; for (let x = -w / 2 - h; x < w / 2 + h; x += h * 1.5) { poly(g, x, h / 2, x + h * 0.75, h / 2, x + h * 1.75, -h / 2, x + h, -h / 2); g.fill(); } g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(-w / 2, -h / 2, w, h * 0.28); });
    mid(g, w - 1.6, h - 1.6, 3); paint(g, null, 2.3); for (const d of [-1, 1]) { box(g, d * (w / 2 - 4.5) - 4.5, -h / 2, 9, h, 2); paint(g, down(g, h, C.steel), 1.8); }
  },
  saw(g, w) {
    const r = w / 2 * 1.16; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; g.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); g.lineTo(Math.cos(a + 0.05) * r, Math.sin(a + 0.05) * r); } g.closePath(); paint(g, ball3(g, 0, 0, r, ["#ffffff", "#c3d0d9", "#8495a1"]), 2);
    circle(g, 0, 0, r * 0.62); paint(g, null, 1, "#7c8b97"); spokes(g, r, 3, () => { box(g, -1.8, -r * 0.56, 3.6, 7, 1.8); paint(g, INK, 0); }); circle(g, 0, 0, r * 0.28); paint(g, ball3(g, 0, 0, r * 0.28, C.yellow), 1.8); circle(g, 0, 0, 1.8); paint(g, INK, 0);
  },
  oneway(g, w, h) {
    mid(g, w - 2, h - 2, 4); paint(g, "rgba(168,227,242,.55)", 0); spread(w - 22, 18, x => { for (const [lw, c] of [[5.4, INK], [2.8, "#ffd23f"]]) { g.lineJoin = g.lineCap = "round"; line(g, c, lw, x - 5, -3, x, 3, x + 5, -3); } });
    mid(g, w - 2, h - 2, 4); paint(g, null, 2); for (const d of [-1, 1]) { box(g, d * (w / 2 - 4) - 4, -h / 2, 8, h, 2); paint(g, down(g, h, C.green), 1.7); }
  },
  basket(g, w, h) { // cable car: wheels on the cable, hangers, woven basket
    const x = w / 2 + 3, y = h / 2 + 4;
    for (const d of [-1, 1]) { line(g, INK, 4.6, d * 10, -h / 2 - 26, d * (x - 4), -h / 2 + 2); line(g, C.red[1], 2, d * 10, -h / 2 - 26, d * (x - 4), -h / 2 + 2); }
    box(g, -15, -h / 2 - 30, 30, 7, 3); paint(g, C.red[1], 1.8); for (const d of [-9, 9]) { circle(g, d, -h / 2 - 31, 5); paint(g, ball3(g, d, -h / 2 - 31, 5, C.brass), 1.7); }
    poly(g, -x, -h / 2, x, -h / 2, x - 4, y, -x + 4, y); paint(g, lin(g, 0, -h / 2, 0, y, C.wood), 0);
    clipped(g, () => { for (let r = 0; r < 4; r++) for (let c = -7; c < 8; c++) { box(g, c * 12 + (r % 2 ? 6 : 0) - 5, -h / 2 + 3 + r * (h / 4 + 0.6), 10, h / 4 - 1.6, 2.5); g.fillStyle = (c + r) % 2 ? "#e8b877" : "#b97b3e"; g.fill(); } });
    poly(g, -x, -h / 2, x, -h / 2, x - 4, y, -x + 4, y); paint(g, null, 2.3); box(g, -x - 1.5, -h / 2 - 3, 2 * x + 3, 7, 3.5); paint(g, C.wood[0], 2);
  },
  laser(g, w, h, hit) { // a lamp that shines to its right
    box(g, -14, -11.5, 20, 23, 4); paint(g, down(g, 24, C.red), 2.1); poly(g, 5, -7, 14, -11, 14, 11, 5, 7); paint(g, down(g, 22, C.steel), 1.9); g.beginPath(); g.ellipse(14, 0, 3.2, 9.5, 0, 0, TAU); paint(g, hit ? "#a8f2a0" : "#fff3a6", 1.6);
    for (const x of [-9, -4.5, 0]) line(g, "rgba(90,15,10,.7)", 1.6, x, -6.5, x, 6.5); gloss(g, -11, -9.6, 14, 2, 0.6);
  },
  eye(g, w, h, st) { // a glass eye in a brass ring: shut in the dark, wide open in the light. st: `colour|lit`
    const [col, lit] = String(st || "#ff6b5e|0").split("|");
    circle(g, 0, 0, 23.5); paint(g, down(g, 48, C.brass), 2.3); circle(g, 0, 0, 18.5); paint(g, col, 1.8);
    circle(g, 0, 0, 14.5); paint(g, lit === "1" ? "#fffdf2" : "#f2c9a0", 2);
    if (lit === "1") { circle(g, 0, 0, 8.6); paint(g, "#3d9be0", 1.6); circle(g, 0, 0, 4.4); paint(g, INK, 0); circle(g, -3, -3.4, 2.5); paint(g, "#fff", 0); }
    else { g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.arc(0, -4, 10.5, 0.42, Math.PI - 0.42); g.stroke(); for (const a of [0.75, Math.PI / 2, Math.PI - 0.75]) line(g, INK, 2, Math.cos(a) * 10.5, -4 + Math.sin(a) * 10.5, Math.cos(a) * 14.2, -4 + Math.sin(a) * 14.2); }
  },
  mirror(g, w, h) {
    mid(g, w - 2, h - 1.4, 4); paint(g, down(g, h, C.brass), 2); box(g, -w / 2 + 8, -h / 2 + 2.6, w - 16, h - 5.2, 1.5); paint(g, lin(g, -w / 2, 0, w / 2, 0, ["#d5f2fb", "#ffffff", "#9fd6ea", "#eafaff", "#a9dcee"]), 1.3);
    spread(w - 24, 34, x => line(g, "#fff", 2.2, x - 3, 3, x + 3, -3)); for (const d of [-1, 1]) screw(g, d * (w / 2 - 4.5), 0, 2);
  },
  cheese(g, w, h, bites) { // drawn a little larger than its body, which nothing can touch anyway
    poly(g, -20, 2, 12, -14, 20, 1, 20, 14, -20, 14); g.lineJoin = "round"; paint(g, "#f3a91e", 0); poly(g, -20, 2, 12, -14, 20, 1); paint(g, "#ffe680", 1.6); poly(g, -20, 2, 20, 1, 20, 14, -20, 14); paint(g, lin(g, 0, 1, 0, 14, ["#ffd24d", "#f0a01c"]), 1.6);
    for (const [x, y, r] of [[-9, 8.5, 3], [3, 6, 2.1], [12, 9, 2.8]]) { circle(g, x, y, r); paint(g, "#c97d10", 1); } g.beginPath(); g.ellipse(7, -5, 3.4, 1.8, -0.2, 0, TAU); paint(g, "#e0a22a", 1); poly(g, -20, 2, 12, -14, 20, 1, 20, 14, -20, 14); paint(g, null, 2.2);
    const n = Number(bites) || 0; g.globalCompositeOperation = "destination-out"; for (const [x, y, r] of [[19, -3, 8], [20, 9, 9], [6, -10, 9], [6, 6, 10]].slice(0, n)) { circle(g, x, y, r); g.fill(); } g.globalCompositeOperation = "source-over";
  },
  mouse(g, w, h, step) { // faces right; feet on the body's lower edge
    const y = h / 2, f = Number(step) / 6 * TAU, k = Math.sin(f) * 4, wag = Math.cos(f) * 3;
    g.lineCap = "round"; for (const [lw, c] of [[4.4, INK], [2, "#f2a3a3"]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(-14, y - 7); g.bezierCurveTo(-25, y - 3 + wag, -24, y - 18 - wag, -33, y - 13 + wag); g.stroke(); }
    for (const [x, d] of [[-8, k], [7, -k]]) { g.beginPath(); g.ellipse(x + d, y - 1.5, 4.2, 2.4, 0, 0, TAU); paint(g, "#f2a3a3", 1.5); }
    g.beginPath(); g.moveTo(-16, y - 3); g.bezierCurveTo(-19, y - 21, 0, y - 25, 9, y - 19); g.bezierCurveTo(15, y - 17, 22, y - 11, 23, y - 7.5); g.bezierCurveTo(21, y - 2.5, 10, y - 1.5, 4, y - 2); g.closePath(); paint(g, lin(g, -6, y - 24, 2, y, ["#d9cfc8", "#a99a92", "#7e6f69"]), 2.1);
    for (const [x, q, r] of [[3, y - 22, 5], [9.5, y - 21, 6.2]]) { circle(g, x, q, r); paint(g, "#a99a92", 1.9); circle(g, x + 0.6, q + 0.6, r * 0.55); paint(g, "#f6b6b6", 0); }
    circle(g, 15, y - 11.5, 2.5); paint(g, "#fff", 1); circle(g, 15.8, y - 11.3, 1.4); paint(g, INK, 0); circle(g, 23, y - 7.6, 2.3); paint(g, "#ee6f74", 1.2); line(g, INK, 0.8, 19, y - 6, 12, y - 4); line(g, INK, 0.8, 19, y - 5, 13, y - 2);
  },
  outlet(g, w, h) {
    mid(g, w + 2, h + 2, 5); paint(g, down(g, h, C.cream), 2.1); mid(g, w - 5, h - 5, 4); paint(g, null, 1, C.cream[2]);
    for (const x of [-4.8, 4.8]) { box(g, x - 1.7, -9, 3.4, 8.5, 1.5); paint(g, INK, 0); } g.beginPath(); g.arc(0, 5.2, 3.4, 0, Math.PI); g.closePath(); paint(g, INK, 0); circle(g, 9, -13, 2); paint(g, "#57c255", 1);
  },
  motorCase(g, w, h, on) {
    const r = w / 2 - 1; box(g, -r * 0.8, r * 0.62, r * 1.6, r * 0.36, 2); paint(g, C.iron[1], 2);
    circle(g, 0, 0, r); paint(g, ball3(g, 0, 0, r, C.green), 2.3); spokes(g, r, 16, () => line(g, "rgba(18,58,28,.65)", 2.2, 0, -r * 0.76, 0, -r * 0.93)); circle(g, 0, 0, r * 0.7); paint(g, "#1d3b26", 1.8);
    circle(g, 0, 0, r * 0.14); paint(g, INK, 0); if (on === "1") { circle(g, 0, 0, r * 0.7); paint(g, "rgba(255,214,77,.35)", 0); }
  },
  motorWheel(g, w, h, on) {
    const r = w / 2 * 0.64; circle(g, 0, 0, r); paint(g, ball3(g, 0, 0, r, on === "1" ? C.yellow : C.steel), 1.9);
    spokes(g, r, 4, () => { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 0.78, -0.48, 0.48); g.closePath(); paint(g, "#1d3b26", 1.1); }); circle(g, 0, 0, r * 0.32); paint(g, ball3(g, 0, 0, r * 0.32, C.red), 1.6); line(g, "#fff6df", 2, 0, -r * 0.14, 0, r * 0.14);
  },
  cannon(g, w, h, spent) {
    const x = w / 2 - 1, y = h / 2 - 1; circle(g, -x + 2, 0, 5); paint(g, ball3(g, -x + 2, 0, 5, C.brass), 1.9);
    g.beginPath(); g.moveTo(-x + 10, -y); g.lineTo(x - 7, -y + 3.5); g.lineTo(x - 7, y - 3.5); g.lineTo(-x + 10, y); g.quadraticCurveTo(-x + 1, 0, -x + 10, -y); g.closePath(); paint(g, down(g, h, spent === "1" ? ["#6b6660", "#3c3835", "#1d1a18"] : C.iron), 2.4);
    for (const q of [-x + 13, 2]) { box(g, q - 3, -y + 0.6, 6, 2 * y - 1.2, 2); paint(g, down(g, h, C.brass), 1.6); } box(g, x - 9, -y, 9, 2 * y, 3); paint(g, down(g, h, C.brass), 2); g.beginPath(); g.ellipse(x - 1, 0, 2.6, y - 4, 0, 0, TAU); paint(g, "#14100d", 1.2); gloss(g, -x + 18, -y + 4, w * 0.24, 2.4, 0.45);
  },
  wheel(g) { const r = 13; circle(g, 0, 0, r); paint(g, ball3(g, 0, 0, r, C.red), 2.2); circle(g, 0, 0, r * 0.68); paint(g, "#5b2a18", 1.5); g.lineCap = "round"; spokes(g, r, 6, () => line(g, "#f0805f", 2.6, 0, 0, 0, -r * 0.7)); circle(g, 0, 0, 3.4); paint(g, ball3(g, 0, 0, 3.4, C.brass), 1.5); },
  vacuum(g, w) { // mouth up
    const r = w / 2 - 1; poly(g, -9, -r * 0.6, 9, -r * 0.6, 17, -r - 9, -17, -r - 9); paint(g, lin(g, -14, 0, 14, 0, C.steel), 2.1); box(g, -19, -r - 13, 38, 6, 3); paint(g, INK, 1.5);
    circle(g, 0, 0, r); paint(g, ball3(g, 0, 0, r, C.purple)); circle(g, 0, 2, r * 0.56); paint(g, "#fff1d0", 1.8); spokes(g, r, 6, () => { box(g, -1.3, -r * 0.44, 2.6, r * 0.22, 1.3); g.fillStyle = "#6b5a48"; g.fill(); }); g.beginPath(); g.ellipse(-r * 0.45, -r * 0.52, r * 0.24, r * 0.1, -0.7, 0, TAU); g.fillStyle = "rgba(255,255,255,.8)"; g.fill();
  },
  scissors(g, w, h, shut) {
    const a = shut === "1" ? 0.14 : 0.5;
    for (const d of [-1, 1]) { g.save(); g.rotate(d * a); poly(g, -2, -3.2, 20, -1.2, 22, 1, -2, 3.2); paint(g, lin(g, 0, -3, 0, 3, C.steel), 1.7); line(g, INK, 6.4, -2, 0, -8, 0); line(g, C.red[1], 3, -2, 0, -8, 0); circle(g, -13, d * 1.5, 5.6); paint(g, null, 6, INK); circle(g, -13, d * 1.5, 5.6); paint(g, null, 2.8, "#ef5a41"); g.restore(); }
    circle(g, 0, 0, 2.6); paint(g, ball3(g, 0, 0, 2.6, C.brass), 1.2);
  },
};

// Parts that have no other drawing: every theme uses this one.
export const WORKSHOP_ONLY = new Set(["eye", "cat", "dog", "bone", "candle", "pulley", "jack", "switch", "lamp", "tap", "toaster", "clock", "lens", "mousewheel", "umbrella", "car", "truck", "firetruck", "train"]);

// ---- which pictures a part is made of ----
const sizeOfTub = (body) => { // bucket and basket: bottom, left wall, right wall
  const [, , l, r] = body.parts, c = { x: (l.position.x + r.position.x) / 2, y: (l.position.y + r.position.y) / 2 };
  const v = l.vertices, h = Math.max(...v.map((p, i) => Math.hypot(p.x - v[(i + 1) % v.length].x, p.y - v[(i + 1) % v.length].y)));
  return { w: Math.hypot(l.position.x - r.position.x, l.position.y - r.position.y), h, ...c };
};
function layersOf(body, opts) {
  const pl = body.plugin, type = pl.partType, a = body.angle || 0, { x, y } = body.position, moving = opts.running && !opts.reducedMotion && !(pl.cord && !pl._powered), now = opts.now || 0;
  const M = motionOf(body, opts), flash = M.live ? opts.flash || 0 : 0;
  const turn = moving ? now / 1000 : 0, d = (body.circleRadius || 0) * 2;
  const L = (name, w, h, o = {}) => ({ name, w, h, x, y, a, pad: 4, state: "", ...o });
  switch (type) {
    case "ball": return [L(pl.steel ? "steelball" : "ball", d, d), L("ballGloss", d, d, { a: 0, flat: true })];
    case "balloon": return [L("balloon", d, d, { a: 0, pad: 32 })];
    case "gear": return [L("gear", d, d)];
    case "gears": return [L("gear", d, d, { state: pl.role === "driver" ? "brass" : "blue" })];
    case "bumper": return [L("bumper", d, d, { sx: 1 + flash * 0.2, sy: 1 + flash * 0.2 })];
    case "vortex": return [L("vortex", d, d, { a: a + turn * 3 })];
    case "portal": return [L("portal", d, d, { a: turn * 2, state: String(pl.link || "p").charCodeAt(0) % 2 ? "1" : "" })];
    case "saw": return [L("saw", d, d, { a: a + turn * (pl.spin || 8), pad: 8 })];
    case "vacuum": return [L("vacuum", d, d, { pad: 20 })];
    case "motor": { const on = pl._powered ? "1" : ""; return [L("motorCase", d, d, { a: 0, state: on }), L("motorWheel", d, d, { a: on ? a + turn * (pl.spin || 4) : a, state: on, flat: true })]; }
    case "bucket": case "zipline": { const s = sizeOfTub(body); return [L(type === "bucket" ? "bucket" : "basket", s.w, s.h, { x: s.x, y: s.y, pad: 44 })]; }
    case "fan": return [L("fan", 54, 54, { pad: 12 }), L("fanBlades", 54, 54, { a: a + (moving ? now / 60 : 0.3), flat: true }), L("fanGuard", 54, 54, { pad: 12, flat: true })];
    case "seesaw": { const s = bodyOwnSize(body); return [L("stand", 50, 50, { a: 0, pad: 18 }), L("seesaw", s.w, s.h)]; }
    case "cat": case "dog": {
      const cat = type === "cat", h = cat ? 34 : 38, blink = M.alive && (now + body.id * 791) % 3400 < 130 ? "b" : "", beat = (ms) => M.alive ? Math.floor(now / ms) % 6 : 0;
      const breath = !pl._up && M.alive ? Math.sin(now / 620 + body.id) * 0.035 : 0, jump = M.live && pl._up > 0 && pl._up < 340 ? Math.sin(pl._up / 340 * Math.PI) * 13 : 0;
      const pose = !pl._up ? "sleep" : cat && !pl._runs && (pl._up < 700 || pl._scared) ? "arch" : pl._runs ? "run" + Math.floor(M.walked / 13) % 6 : pl._happy ? "happy" + beat(55) + blink : "sit" + beat(cat ? 260 : 130) + blink;
      return [L(type, cat ? 60 : 70, h, { pad: cat ? 40 : 46, a: 0, flip: pl.dir < 0, state: pose, y: y - jump, sx: 1 - breath * 0.5 + M.squash * 0.1, sy: 1 + breath - M.squash * 0.16, py: h / 2 })];
    }
    case "tap": return [L("tap", 56, 30, { pad: 12, state: pl._on ? "1" : "" })];
    case "toaster": { const pop = M.since("pop", pl._pop > 0), up = pl._pop > 0 && pop < 260 ? Math.sin(pop / 260 * Math.PI) * 9 : 0, q = pl._pop > 0 ? wobble(Math.max(0, pop - 200), 190, 110) * 0.14 : 0, hum = pl._heat > 0 && M.live ? Math.sin(now / 21) * 0.7 : 0; return [L("toaster", 68, 44, { x: x + hum + Math.sin(a) * up, y: y - Math.cos(a) * up, sx: 1 + q, sy: 1 - q, py: 22, pad: 10, state: pl._heat > 0 || pl._pop > 600 ? "1" : "" })]; }
    case "clock": { const r = pl._left <= 0 && pl._left > -1400, k = !M.live ? 0 : r ? Math.sin(now / 18) * 0.13 : pl._left > 0 ? Math.sin(now / 80) * 0.035 : 0; return [L("clock", 46, 46, { pad: 14, a: a + k, state: r && Math.floor(now / 60) % 2 ? "1" : "" })]; }
    case "lens": return [L("lens", 60, 60, { pad: 22, flat: true })];
    case "mousewheel": return [L("mousewheelStand", 84, 84, { pad: 14 }), L("mousewheel", 84, 84, { a: pl._on && moving ? now / 110 * (pl._mouse?.plugin.dir ?? 1) * -1 : 0, state: pl._on ? "1" : "" })];
    case "umbrella": { const t0 = M.since("open", !!pl._load), q = pl._load ? springy(t0, 300, 120) : 1, sway = pl._load && M.live ? Math.sin(now / 330) * 0.07 : 0; return [L("umbrella", 40, 56, { pad: 36, state: pl._load ? "1" : "", a: a + sway, sx: pl._load ? 0.45 + 0.55 * q : 1 + Math.max(0, 1 - t0 / 160) * 0.9, sy: pl._load ? 0.8 + 0.2 * q : 1, py: 20 })]; }
    case "car": { const c = Math.cos(a), s = Math.sin(a), W = (q) => L("tyre", 18, 18, { a: x / 9, x: x + c * q - s * 7, y: y + s * q + c * 7 }); const on = pl._left > 0, rise = -M.bounce * 3.5 + (on && M.live ? Math.sin(now / 26) * 0.4 : 0), key = on && M.live ? Math.cos((5000 - pl._left) / 1000 * (9 - (5000 - pl._left) / 1000)) : 1, o = { a: a + M.lean, flip: pl.dir < 0, flat: true }, bx = x + s * rise, by = y - c * rise;
      return [L("car", 62, 30, { ...o, flat: false, pad: 24, x: bx, y: by }), L("carkey", 8, 18, { ...o, x: bx - c * 40 * pl.dir - s * 3, y: by - s * 40 * pl.dir + c * 3, sy: Math.abs(key) < 0.12 ? 0.12 : key }), W(-18), W(18)]; }
    case "truck": {
      const d = pl.dir, cx = x + pl._ox, cy = y + pl._oy, hum = pl._go && !pl._done && M.live ? Math.sin(now / 24) * 0.5 : 0, k = M.lean * 0.5, by = cy + hum + M.bounce * 3, W = (q) => L("tyre", 20, 20, { a: x / 10, x: cx + d * q, y: cy + 14 }), tip = pl._tip ? springy(M.live ? pl._tip * 500 : Infinity, 620, 150) : 0;
      return [L("truck", 108, 48, { pad: 12, x: cx, y: by, a: k, flip: d < 0 }), L("truckbed", 2, 2, { pad: 80, x: cx - d * 50, y: by + 12 - Math.sin(k) * d * 50, a: k - d * tip * 0.75, flip: d < 0 }), W(-36), W(-14), W(37)];
    }
    case "firetruck": { const W = (q) => L("tyre", 19, 19, { a: x / 9.5, x: x + q * pl.dir, y: y + 11 }); return [L("firetruck", 92, 40, { pad: 16, a: M.lean * 0.8, y: y + M.bounce * 3 + (pl._go && M.live ? Math.sin(now / 25) * 0.5 : 0), flip: pl.dir < 0 }), W(-28), W(27)]; }
    case "train": {
      if (pl.role === "rail") return [L("rail", bodyOwnSize(body).w, 10, { pad: 10 })]; if (pl.role === "flap") return [L("flap", 6, 36, {})];
      const d = pl.dir, cx = x + pl._ox, cy = y + pl._oy, W = (q, r) => L("trainwheel", r, r, { a: x / 7, x: cx + d * (q - 58), y: cy + 24 - r / 2 }); const chug = pl._go && pl._t < 1 && M.live ? -Math.abs(Math.sin(x / 11)) * 1.6 : 0; return [L("train", 116, 48, { pad: 10, x: cx, y: cy + chug, a: M.lean * 0.3, flip: d < 0 }), W(11, 15), W(33, 15), W(62, 13), W(100, 13), ...(pl._open ? [L("flap", 6, 36, { x: cx + d * 74, y: cy + 15, a: d * 1.5 * springy(M.since("flap", true), 330, 150) })] : [])];
    }
    case "bone": return [L("bone", 38, 16, { pad: 18 })];
    case "candle": return [L("candle", 22, 44, { pad: 26, state: pl._lit ? "1" : "" })];
    case "pulley": return pl.role === "wheel" ? [L("pulleyHook", 30, 40, { a: 0, pad: 24 }), L("pulleyWheel", 44, 44, { a: (pl._off || 0) / 22 })] : [L("pulleyPan", bodyOwnSize(body).w, 10, { pad: 5 })];
    case "jack": { const u = M.since("up", !!pl._sprung), sway = wobble(u, 420, 520) * 0.28; return [...(pl._sprung ? [L("clown", 60, 50, { pad: 64, a: a + sway, sy: Math.max(0.1, springy(u, 330, 260)), sx: 1, py: -24 })] : []), L("jack", 60, 50, { pad: 34, a: a + wobble(u, 130, 130) * 0.06, state: pl._sprung ? "box" : "" })]; }
    case "switch": return [L("switch", 56, 40, { sy: 1 - (pl._on ? wobble(M.since("on", !!pl._on), 190, 120) : M.since("on", !!pl._on) && 0) * 0.16, py: 20, pad: 6, state: pl._on ? "1" : "" })];
    case "lamp": return [L("lamp", 50, 32, { a: wobble(M.since("lit", !!pl._powered), 520, 420) * 0.12, pad: 20, state: pl._powered ? "1" : "" })];
    case "mouse": return [L("mouse", pl.w || 34, pl.h || 20, { pad: 22, flip: pl.dir < 0, state: String((pl._wheel && M.live ? Math.floor(now / 45) : Math.floor(M.walked / 7)) % 6), sy: 1 + (M.live && (pl._eating || pl._nose > 0 && pl._nose < 450) ? Math.sin(now / 45) * 0.06 : 0), py: (pl.h || 20) / 2 })];
    case "cannon": { const c = Math.cos(a), s = Math.sin(a), u = M.since("shot", !!pl._spent), back = pl._spent && u < 900 ? Math.exp(-u / 190) * 13 : 0; return [L("cannon", 64, 30, { x: x - c * back, y: y - s * back, ...(pl._ball ? { sx: 1 - wobble(M.since("ball", true) % 1e6, 260, 160) * 0.1, sy: 1 + (M.live ? 0.05 : 0) + wobble(M.since("ball", true) % 1e6, 260, 160) * 0.18 } : (M.since("ball", false), {})), state: pl._spent ? "1" : "" }), L("wheel", 26, 26, { a: 0, x: x - c * 8, y: y - s * 8 + 9 })]; }
    case "gate": { // slides into its upper end, and leaves a faint outline
      const q = barFrame(body), open = !!pl._retracted, u = M.since("open", open), o = { x: pl._solidX, y: pl._solidY, a: q.angle, state: linkColor(pl.id) }, left = open ? Math.max(0, 1 - u / 260) : Math.min(1, u / 180), top = Math.sin(q.angle) > 0 ? -1 : 1;
      return [...(open ? [L("gate", q.len, q.thick, { ...o, open: true })] : []), ...(left > 0.02 ? [L("gate", q.len, q.thick, { ...o, slide: top * q.len * (1 - left) })] : [])];
    }
    case "button": { const s = bodyOwnSize(body), u = M.since("down", !!pl._pressed); return [L("button", s.w, s.h, { pad: 10, sy: 1 - wobble(u, 180, 120) * (pl._pressed ? 0.35 : -0.25), py: 8, state: `${linkColor(pl.gate)}|${pl._pressed ? 1 : 0}` })]; }
    case "wedge": { const s = bodyOwnSize(body), c = Math.cos(-a), q = Math.sin(-a), pts = body.vertices.map(p => ({ x: (p.x - x) * c - (p.y - y) * q, y: (p.x - x) * q + (p.y - y) * c })); return [L("wedge", s.w, s.h, { pad: 50, pts })]; }
    case "wall": case "ramp": case "platform": case "pipe": case "ice": case "sticky": case "conveyor": case "trampoline": case "mirror": case "accelerator": {
      const upright = type === "wall" ? barFrame(body) : (({ w, h }) => ({ len: w, thick: h, angle: a }))(bodyOwnSize(body));
      return [L(pl.brittle ? "bricks" : pl.glass ? "glass" : type, upright.len, upright.thick, { a: upright.angle, ...(type === "trampoline" ? { sy: 1 - flash * 0.4, py: 26 } : {}), pad: type === "trampoline" ? 26 : type === "sticky" ? 12 : 4 })];
    }
    case "eye": { const q = 1 + wobble(M.since("lit", !!pl._lit), 260, 190) * 0.14; return [L("eye", 48, 48, { pad: 6, a: 0, sx: 2 - q, sy: q, state: `${linkColor(pl.gate)}|${pl._lit ? 1 : 0}` })]; }
    case "laser": return [L("laser", 26, 26, { pad: 8, state: pl._blocked ? "1" : "" })];
    case "tnt": { const s = bodyOwnSize(body); const k = pl._lit && M.live ? Math.sin(now / 38) * 0.06 : 0; return [L("tnt", s.w, s.h, { sx: 1 + k, sy: 1 + k, pad: 26, state: pl._lit ? "1" : "" })]; }
    case "scissors": if (pl.wall) return [L("snips", 92, 34, { pad: 12, state: pl._shut ? "1" : "" })]; return [L("scissors", 30, 30, { pad: 14, state: pl._spent ? "1" : "" })];
    case "cheese": return [L("cheese", 30, 22, { pad: 14, state: String(Math.min(4, Math.ceil((pl._eaten || 0) / 375))) })];
  }
  if (!ART[type]) return null;
  const s = bodyOwnSize(body); return [L(type, s.w, s.h, { pad: 6, ...(type === "spring" ? { sy: 1 - flash * 0.4, py: s.h / 2 } : {}) })];
}

// ---- pictures, kept per size and zoom step ----
const cache = new Map();
function picture(l, scale, tint) {
  const step = Math.pow(2, Math.ceil(Math.log2(Math.max(scale, 0.05)) * 2) / 2), key = [l.name, Math.round(l.w), Math.round(l.h), l.state, step, tint || "", l.pts ? l.pts.map(p => Math.round(p.x) + "," + Math.round(p.y)).join() : ""].join("|");
  let p = cache.get(key);
  if (p) return p;
  if (cache.size > 500) cache.clear();
  const W = l.w + l.pad * 2, H = l.h + l.pad * 2, c = Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.ceil(W * step)), height: Math.max(1, Math.ceil(H * step)) }), g = c.getContext("2d");
  if (tint) { g.drawImage(picture(l, scale).c, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); }
  else { g.scale(step, step); g.translate(W / 2, H / 2); g.lineJoin = "round"; ART[l.name](g, l.w, l.h, l.state, l.pts); }
  p = { c, W: c.width / step, H: c.height / step }; cache.set(key, p);
  return p;
}
export const clearWorkshopPictures = () => cache.clear(); // e.g. once the web font has arrived
function put(ctx, l, t, tint, dx = 0, dy = 0) {
  const p = picture(l, t.scale, tint), c = worldToScreen(l.x + dx, l.y + dy, t);
  ctx.save(); ctx.translate(c.x, c.y); if (l.a) ctx.rotate(l.a); ctx.scale(l.flip ? -t.scale : t.scale, t.scale);
  if (l.sx != null || l.sy != null) { const px = l.px || 0, py = l.py || 0; ctx.translate(px, py); ctx.scale(l.sx ?? 1, l.sy ?? 1); ctx.translate(-px, -py); } // stretched about (px, py)
  if (l.slide) { ctx.beginPath(); ctx.rect(-l.w / 2, -l.h, l.w, l.h * 2); ctx.clip(); ctx.translate(l.slide, 0); } // pushed in behind its own end
  ctx.drawImage(p.c, -p.W / 2, -p.H / 2, p.W, p.H); ctx.restore();
}

export function drawWorkshopShadow(ctx, body, t, opts = {}) {
  const layers = layersOf(body, opts); if (!layers) return;
  ctx.save(); ctx.globalAlpha = 0.26;
  for (const l of layers) if (!l.flat && !l.open) put(ctx, l, t, "#4a2c14", 4, 7);
  ctx.restore();
}

export function drawWorkshopPart(ctx, body, t, opts = {}) {
  const pl = body.plugin || {};
  if (pl.partType === "rope") return true;
  const layers = layersOf(body, opts); if (!layers) return false;
  ctx.save();
  if (pl.partType === "ball" && opts.squash && body.velocity) { // stretch along the way it flies
    const c = worldToScreen(body.position.x, body.position.y, t), a = Math.atan2(body.velocity.y, body.velocity.x) + Math.PI / 2;
    ctx.translate(c.x, c.y); ctx.rotate(a); ctx.scale(opts.squash.sx, opts.squash.sy); ctx.rotate(-a); ctx.translate(-c.x, -c.y);
  }
  if (pl.partType === "ball") { // flattened for a moment when it lands
    const q = motionOf(body, opts).squash * 0.2; if (q) { const c = worldToScreen(body.position.x, body.position.y + (body.circleRadius || 18), t); ctx.translate(c.x, c.y); ctx.scale(1 + q * 0.8, 1 - q); ctx.translate(-c.x, -c.y); }
  }
  if (pl.partType === "zipline") {
    const a = worldToScreen(pl.x1, pl.y1 - 48, t), b = worldToScreen(pl.x2, pl.y2 - 48, t), s = t.scale;
    for (const [lw, c] of [[5, INK], [2.4, "#c9b48c"]]) { ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, lw * s); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    for (const p of [a, b]) { ctx.beginPath(); ctx.arc(p.x, p.y, 7 * s, 0, TAU); ctx.fillStyle = C.brass[1]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1, 2 * s); ctx.stroke(); }
  }
  if (pl.partType === "pulley" && pl.role === "wheel") { // one rope over the wheel, split to both ends of each tray
    const o = worldToScreen(0, 0, t), y = body.position.y; ctx.save(); ctx.translate(o.x, o.y); ctx.scale(t.scale, t.scale); ctx.lineCap = ctx.lineJoin = "round";
    for (const [lw, c] of [[5, INK], [2.6, "#e6bf7c"]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; (pl._pans || []).forEach((p, i) => { const d = i ? 1 : -1, px = p.position.x, py = p.position.y, w = bodyOwnSize(p).w / 2 - 5, q = Math.cos(p.angle) * w, u = Math.sin(p.angle) * w; ctx.beginPath(); ctx.moveTo(body.position.x, y - 21); ctx.quadraticCurveTo(body.position.x + d * 19, y - 20, body.position.x + d * 22, y - 4); for (const e of [-1, 1]) { ctx.moveTo(body.position.x + d * 22, y - 4); ctx.lineTo(px + e * q, py + e * u - 4); } ctx.stroke(); }); }
    ctx.restore();
  }
  if (pl.partType === "lens" && pl._spot) { // the light meets in one point
    const o = worldToScreen(0, 0, t), { x, y } = body.position, q = pl._spot; ctx.save(); ctx.translate(o.x, o.y); ctx.scale(t.scale, t.scale); ctx.fillStyle = "rgba(255,226,110,.55)"; poly(ctx, x - 26, y, x + 26, y, q.x + 2, q.y, q.x - 2, q.y); ctx.fill();
    const R = 17 + (opts.reducedMotion ? 0 : Math.sin((opts.now || 0) / 70) * 2.5), z = ctx.createRadialGradient(q.x, q.y, 1, q.x, q.y, R); z.addColorStop(0, "#fffbe0"); z.addColorStop(0.35, "rgba(255,190,60,.9)"); z.addColorStop(1, "rgba(255,120,30,0)"); ctx.fillStyle = z; circle(ctx, q.x, q.y, R); ctx.fill(); ctx.restore();
  }
  if (pl.partType === "lamp" && pl._powered) { // its light
    const c = worldToScreen(body.position.x, body.position.y + 12, t); ctx.save(); ctx.translate(c.x, c.y); ctx.scale(t.scale, t.scale);
    ctx.fillStyle = lin(ctx, 0, 0, 0, pl.range, ["rgba(255,233,130,.62)", "rgba(255,233,130,.28)", "rgba(255,233,130,0)"]); poly(ctx, -22, 0, 22, 0, 40 + pl.range * 0.5, pl.range, -40 - pl.range * 0.5, pl.range); ctx.fill(); ctx.restore();
  }
  for (const l of layers) {
    if (l.open) { ctx.globalAlpha = 0.28; put(ctx, l, t); ctx.globalAlpha = 1; } else put(ctx, l, t);
    if (opts.flash > 0) { ctx.globalAlpha = opts.flash * 0.55; put(ctx, l, t, "#ffffff"); ctx.globalAlpha = 1; }
  }
  const s = t.scale, moving = opts.running && !opts.reducedMotion, now = opts.now || 0, c = worldToScreen(body.position.x, body.position.y, t);
  if (pl.partType === "conveyor") { // arrows run the way the belt pushes
    const { w } = bodyOwnSize(body), dir = conveyorDir(body) * (Math.cos(body.angle) < 0 ? -1 : 1), step = 30, k = moving ? (now * 0.09) % step : 0;
    ctx.translate(c.x, c.y); ctx.rotate(body.angle); ctx.scale(s, s); ctx.beginPath(); ctx.rect(-w / 2 + 15, -9, w - 30, 18); ctx.clip(); ctx.lineCap = ctx.lineJoin = "round";
    for (let x = -w / 2 - step + dir * k; x < w / 2 + step; x += step) for (const [lw, col] of [[5.4, INK], [3, "#ffd23f"]]) line(ctx, col, lw, x - dir * 3, -4.6, x + dir * 3, 0, x - dir * 3, 4.6);
  } else if (pl.partType === "tap" && pl._on) { // running water and its splash
    const len = pl._len || 0, k = moving ? now / 5 : 0; ctx.translate(c.x, c.y); ctx.scale(s, s); const y0 = 19, y1 = 17 + len; ctx.lineCap = "round";
    for (const [lw, col] of [[10, "#1b5286"], [7, "#58b4ea"]]) line(ctx, col, lw, 0, y0, 0, y1 - 3); ctx.beginPath(); ctx.rect(-4, y0, 8, Math.max(0, len - 2)); ctx.clip(); for (let y = y0 - 40 + k % 40; y < y1; y += 40) line(ctx, "#d9f3ff", 2.2, -1.5, y, -1.5, y + 17);
    ctx.restore(); ctx.save(); ctx.translate(c.x, c.y); ctx.scale(s, s);
    for (let i = 0; i < 5; i++) { const p = moving ? (now / 380 + i / 5) % 1 : 0.4, d = (i % 2 ? 1 : -1) * (7 + i * 2.4); circle(ctx, d * p * 1.7, y1 - Math.sin(p * Math.PI) * 13, 2.9 * (1 - p * 0.5)); paint(ctx, "#8fd4f7", 1, "#1b5286"); }
  } else if (pl.partType === "bucket" && pl._water > 0) { // how full it is
    const [, , l, r] = body.parts, w = Math.hypot(l.position.x - r.position.x, l.position.y - r.position.y) - 9, h = Math.max(...l.vertices.map((p, i) => Math.hypot(p.x - l.vertices[(i + 1) % 4].x, p.y - l.vertices[(i + 1) % 4].y))), m = worldToScreen((l.position.x + r.position.x) / 2, (l.position.y + r.position.y) / 2, t);
    ctx.translate(m.x, m.y); ctx.rotate(body.angle); ctx.scale(s, s); const q = (h - 14) * pl._water; box(ctx, -w / 2 + 3, h / 2 - 2 - q, w - 6, q, 3); ctx.fillStyle = "rgba(88,180,234,.85)"; ctx.fill(); const u = moving ? Math.sin(now / 160) * 1.5 : 0; line(ctx, "#dff5ff", 2.4, -w / 2 + 5, h / 2 - 2 - q + u, 0, h / 2 - 2 - q - u, w / 2 - 5, h / 2 - 2 - q + u);
  } else if (pl.partType === "clock") { // hands that run while it ticks
    const on = pl._left != null, p = on ? Math.min(1, 1 - Math.max(0, pl._left) / 3000) : 0; ctx.translate(c.x, c.y); ctx.rotate(body.angle); ctx.scale(s, s); ctx.lineCap = "round";
    line(ctx, INK, 2.8, 0, 1, 0, -6); ctx.save(); ctx.translate(0, 1); ctx.rotate(p * TAU); line(ctx, C.red[1], 2.2, 0, 0, 0, -11); ctx.restore(); circle(ctx, 0, 1, 2); paint(ctx, INK, 0);
    if (pl._left <= 0 && pl._left > -1400) for (const d of [-1, 1]) for (const q of [32, 40]) { ctx.beginPath(); ctx.arc(0, -6, q, d > 0 ? -0.9 : Math.PI + 0.4, d > 0 ? -0.4 : Math.PI + 0.9); ctx.strokeStyle = C.yellow[1]; ctx.lineWidth = 3; ctx.stroke(); }
  } else if (pl.partType === "firetruck" && pl._go) { // blue light, and the jet of water
    ctx.translate(c.x, c.y); ctx.scale(s, s); const d = pl.dir, q = ctx.createRadialGradient(d * 25, -22, 1, d * 25, -22, 24); if (opts.reducedMotion || Math.floor(now / 160) % 2) { q.addColorStop(0, "rgba(90,190,255,.95)"); q.addColorStop(1, "rgba(60,140,255,0)"); ctx.fillStyle = q; circle(ctx, d * 25, -22, 24); ctx.fill(); }
    if (pl._aim) { const ax = pl._aim.x - body.position.x, ay = pl._aim.y - body.position.y; ctx.lineCap = "round"; for (const [lw, col] of [[8, "#1b5286"], [5.4, "#58b4ea"], [1.8, "#e3f6ff"]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; if (lw < 2) { ctx.setLineDash([9, 9]); ctx.lineDashOffset = moving ? -now / 8 : 0; } ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(ax * 0.55, Math.min(ay, -18) - 34, ax, ay); ctx.stroke(); } ctx.setLineDash([]); }
  } else if (pl.partType === "train" && pl.role === "train" && pl._go && pl._t < 1 || pl.partType === "truck" && pl._go && !pl._done) { // puffs of smoke
    const train = pl.partType === "train", d = pl.dir, x0 = (pl._ox + (train ? -d * 23 : d * 18)), y0 = pl._oy - (train ? 23 : 30); ctx.translate(c.x, c.y); ctx.scale(s, s);
    for (let i = 0; i < 3; i++) { const k = moving ? (now / 900 + i / 3) % 1 : i / 3; ctx.globalAlpha = 0.75 * (1 - k); circle(ctx, x0 - d * k * 42, y0 - k * 34, (train ? 5 : 3) + k * 9); paint(ctx, "#fffaf0", 1.4, "#8d8178"); }
  } else if (pl.partType === "car" && moving && pl._left > 0 && Math.abs(motionOf(body, opts).speed) > 1.2) { // dust behind the wheels
    ctx.translate(c.x, c.y); ctx.rotate(body.angle); ctx.scale(s, s); for (let i = 0; i < 4; i++) { const k = (now / 420 + i / 4) % 1; ctx.globalAlpha = 0.6 * (1 - k); circle(ctx, -pl.dir * (24 + k * 34), 13 - k * (7 + i * 3), 2.5 + k * 6); paint(ctx, "#e9dcc4", 1.2, "#a8977c"); }
  } else if (pl.partType === "eye" && pl._lit && moving) { // it looks for a moment, then opens its gate
    const k = Math.min(1, pl._seen / EYE_MS); ctx.translate(c.x, c.y); ctx.scale(s, s); ctx.lineCap = "round";
    if (k >= 1) { const g = ctx.createRadialGradient(0, 0, 20, 0, 0, 46); g.addColorStop(0, "rgba(255,240,150,.55)"); g.addColorStop(1, "rgba(255,240,150,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 46, 0, TAU); ctx.arc(0, 0, 24, 0, TAU, true); ctx.fill(); }
    ctx.strokeStyle = k < 1 ? "#fff" : "#7be07a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 21, -Math.PI / 2, -Math.PI / 2 + k * TAU); ctx.stroke();
  } else if (pl.partType === "candle" && pl._lit) { // a flame that flickers
    const k = moving || (!opts.running && !opts.reducedMotion) ? Math.sin(now / 90) * 0.06 + Math.sin(now / 37) * 0.04 : 0, r = 42 * (1 + k); ctx.translate(c.x, c.y); ctx.rotate(0); ctx.scale(s, s);
    const q = ctx.createRadialGradient(0, -35, 2, 0, -35, r); q.addColorStop(0, "rgba(255,210,90,.6)"); q.addColorStop(1, "rgba(255,190,60,0)"); ctx.fillStyle = q; circle(ctx, 0, -35, r); ctx.fill();
    ctx.translate(0, -26); ctx.scale(1.05 - k, 1.05 + k * 2); ctx.transform(1, 0, k * 1.5, 1, 0, 0); ctx.translate(0, -10); ART.flame(ctx);
  } else if (["cat", "dog"].includes(pl.partType) && !pl._up) { // fast asleep
    ctx.translate(c.x, c.y); ctx.scale(s, s);
    for (let i = 0; i < 3; i++) { const k = opts.reducedMotion ? i / 3 + 0.2 : (now / 2600 + i / 3) % 1; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9; ctx.lineWidth = 3; ctx.strokeStyle = "#fff6df"; ctx.lineJoin = "round"; for (const fill of [false, true]) (fill ? text : (g, str, x, y, size) => { g.font = `700 ${size}px "Fredoka", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.strokeText(str, x, y); })(ctx, "z", (pl.dir < 0 ? -1 : 1) * ((pl.partType === "dog" ? 34 : 26) + k * 16), -14 - k * 34, 10 + k * 9, INK); }
  } else if (["cat", "dog"].includes(pl.partType) && pl._up < 700 || ["cat", "mouse"].includes(pl.partType) && pl._scared) { // startled
    ctx.translate(c.x, c.y); ctx.scale(s, s); ctx.lineWidth = 3.4; ctx.strokeStyle = "#fff6df"; ctx.lineJoin = "round"; ctx.font = '700 24px "Fredoka", sans-serif'; ctx.textAlign = "center"; const top = { cat: -56, dog: -68, mouse: -32 }[pl.partType]; ctx.textBaseline = "middle"; ctx.strokeText("!", 0, top); text(ctx, "!", 0, top, 24, C.red[1]);
  } else if (pl.partType === "fan" && !(pl.cord && !pl._powered)) { // the wind
    const k = moving ? (now / 500) % 1 : 0.4; ctx.translate(c.x, c.y); ctx.rotate(body.angle || 0); ctx.scale(s, s); ctx.lineCap = "round"; ctx.globalAlpha = 0.75 * (1 - k * 0.6);
    for (const x of [-15, 0, 15]) { const y = -40 - k * 16 - (x ? 0 : 5); ctx.strokeStyle = "#4a9fd0"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3.5, y - 5, x, y - 9); ctx.quadraticCurveTo(x - 3.5, y - 13, x, y - 17); ctx.stroke(); }
  }
  ctx.restore();
  return true;
}

// A braided cord with a brass hook at the top and a knot at the end.
export function drawWorkshopRopes(ctx, bodies, t) {
  const links = (bodies || []).filter(b => b.plugin && b.plugin.partType === "rope"); if (!links.length) return;
  const s = t.scale, at = (b) => worldToScreen(b.position.x, b.position.y, t);
  ctx.save(); ctx.lineCap = "round";
  for (const [c, w, dash] of [[INK, 8.4], ["#e6bf7c", 5], ["#a8743a", 1.8, [3, 4]]]) {
    ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, w * s); ctx.setLineDash(dash ? dash.map(v => v * s) : []);
    links.forEach((b, i) => { const p = links[i - 1]; if (!p || b.plugin.ropePrev !== p.id || b.plugin._loose) return; const u = at(p), v = at(b); ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(v.x, v.y); ctx.stroke(); });
  }
  ctx.setLineDash([]);
  links.forEach((b, i) => {
    const end = !links[i + 1] || links[i + 1].plugin.ropePrev !== b.id; if (!b.isStatic && !end) return;
    const p = at(b), r = (b.isStatic ? 9 : 7.5) * s; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.5, r), 0, TAU); ctx.fillStyle = ball3(ctx, p.x, p.y, Math.max(1.5, r), b.isStatic ? C.brass : C.wood); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1, 2 * s); ctx.stroke();
    if (b.isStatic) { ctx.beginPath(); ctx.arc(p.x, p.y, 2.6 * s, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
  });
  ctx.restore();
}

// The cord of a machine, with its plug in the outlet, stretched towards one that is too far
// away, or hanging loose. `c` comes from power.js. The plug glides to a new place.
const plugs = new Map();
export function drawCord(ctx, c, t, opts = {}) {
  const b = c.machine, pl = b.plugin, r = pl.partType === "motor" ? [0, (pl.radius || 30) * 0.85] : pl.partType === "fan" ? [0, 26] : pl.partType === "lamp" ? [0, -28] : pl.partType === "toaster" ? [0, 20] : [0, 24];
  const a = ["motor", "lamp"].includes(pl.partType) ? 0 : b.angle || 0, from = { x: b.position.x - Math.sin(a) * r[1], y: b.position.y + Math.cos(a) * r[1] }, now = opts.now || 0;
  let to, plugged = false;
  if (c.outlet) { to = { x: c.outlet.position.x, y: c.outlet.position.y + (c.outlet.plugin.partType === "switch" ? 6 : 3) }; plugged = true; }
  else if (c.near) { const dx = c.near.position.x - b.position.x, dy = c.near.position.y - b.position.y, d = Math.hypot(dx, dy) || 1, k = Math.min(d - 34, 200) / d; to = { x: b.position.x + dx * k, y: b.position.y + dy * k }; }
  else to = { x: from.x + 24, y: from.y + 46 };
  const key = `${Math.round(b.position.x)},${Math.round(b.position.y)}`, was = plugs.get(key);
  if (was && !opts.reducedMotion && now > was.now && now - was.now < 400) { const k = 1 - Math.exp(-(now - was.now) / 70); to = { x: was.x + (to.x - was.x) * k, y: was.y + (to.y - was.y) * k }; }
  if (!was || now !== was.now) { if (plugs.size > 60) plugs.clear(); plugs.set(key, { ...to, now }); }
  const s = t.scale, d = Math.hypot(to.x - from.x, to.y - from.y), out = { x: to.x, y: to.y + 13 }, sag = c.near ? 6 : 24 + Math.max(0, 200 - d) * 0.28;
  ctx.save(); const o = worldToScreen(0, 0, t); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.lineCap = "round"; ctx.lineJoin = "round";
  const path = () => { ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.bezierCurveTo(from.x - Math.sin(a) * sag, from.y + Math.cos(a) * sag, out.x, out.y + sag, out.x, out.y - 2); };
  for (const [lw, col] of [[7, INK], [4.2, plugged ? "#e8772e" : "#9a8f86"], [1.3, "rgba(255,255,255,.55)"]]) { path(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); }
  if (plugged && opts.running && pl._powered) { path(); ctx.strokeStyle = "#ffe98f"; ctx.lineWidth = 3; ctx.setLineDash([5, 17]); ctx.lineDashOffset = opts.reducedMotion ? 0 : now * 0.07; ctx.stroke(); ctx.setLineDash([]); }
  ctx.translate(to.x, to.y);
  if (!plugged) for (const x of [-4.8, 4.8]) { box(ctx, x - 1.6, -13, 3.2, 9, 1); paint(ctx, C.steel[0], 1.4); }
  box(ctx, -10, -6, 20, 15, 5); paint(ctx, lin(ctx, 0, -6, 0, 9, plugged ? ["#ffae74", "#e8772e", "#a64a13"] : C.steel), 2); box(ctx, -4, 8, 8, 6, 2); paint(ctx, plugged ? "#a64a13" : C.steel[2], 1.6);
  ctx.restore();
}

// The ring around a selected part, with the knob that turns it. `g` comes from turn.js.
export function drawTurnRing(ctx, g, t, accent) {
  const c = worldToScreen(g.x, g.y, t), R = g.r * t.scale, u = t.scale * g.px; // u: one CSS pixel
  ctx.save(); ctx.translate(c.x, c.y); ctx.lineCap = "round";
  for (const [lw, col, al] of [[7, "#1b1410", 0.25], [3.4, accent, g.active ? 1 : 0.7]]) { ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = lw * u; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); }
  if (g.active) { ctx.globalAlpha = 0.9; const n = 24; for (let i = 0; i < n; i++) { const a = i / n * TAU + g.knob - g.angle, big = i % 6 === 0, q = (big ? 9 : 5) * u; ctx.lineWidth = (big ? 3 : 2) * u; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (R - q), Math.sin(a) * (R - q)); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke(); } }
  ctx.globalAlpha = 1; ctx.translate(Math.cos(g.knob) * R, Math.sin(g.knob) * R); ctx.rotate(g.knob); ctx.scale(u, u);
  circle(ctx, 0, 0, g.active ? 16 : 14); paint(ctx, accent, 2.6, "#1b1410");
  ctx.strokeStyle = "#1b1410"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(0, -5.5); ctx.lineTo(0, 5.5); ctx.stroke();
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-3.6, d * 3.4); ctx.lineTo(0, d * 7); ctx.lineTo(3.6, d * 3.4); ctx.stroke(); }
  ctx.restore();
}

// The same drawing for the tray, as a picture that fits a square of `px` CSS pixels.
const ICON = { // type: [painters…], width, height of the drawing, turn
  ramp: [70, 16, -0.3], wall: [70, 24, 0], platform: [72, 18, 0], pipe: [70, 16, 0.5], ice: [70, 16, 0], sticky: [64, 18, 0], conveyor: [76, 18, 0], mirror: [70, 14, 0.78], accelerator: [66, 16, 0], oneway: [70, 16, 0],
  trampoline: [84, 18, 0], seesaw: [90, 16, -0.2], pinwheel: [74, 12, 0.6], gate: [70, 20, Math.PI / 2], button: [58, 14, 0], domino: [16, 66, 0], bowlingpin: [22, 66, 0], spring: [40, 56, 0], bucket: [72, 56, 0], zipline: [70, 34, 0], cannon: [64, 30, -0.4],
};
const ICON_LAYERS = { ball: ["ball", "ballGloss"], fan: ["fan", "fanBlades", "fanGuard"], seesaw: ["stand", "seesaw"], scissors: ["snips"], motor: ["motorCase", "motorWheel"], cannon: ["cannon", "wheel"], zipline: ["basket"], gears: ["gear"], candle: ["candle", "flame"], pulley: ["pulleyHook", "pulleyWheel", "pulleyPan"], mousewheel: ["mousewheelStand", "mousewheel"] };
const icons = new Map();
export function workshopIcon(type, px = 42) {
  const names = ICON_LAYERS[type] || [type]; if (type !== "rope" && !ART[names[0]]) return null;
  const size = px * 3;
  if (!icons.has(type + px)) {
    const c = Object.assign(document.createElement("canvas"), { width: 400, height: 400 }), g = c.getContext("2d"), [w, h, turn] = ICON[type] || [{ ball: 36, eye: 48, cheese: 30, laser: 26, outlet: 26, mouse: 34, scissors: 92, cat: 60, crate: 56, weight: 50, tnt: 40, balloon: 44, saw: 48, bumper: 52, vacuum: 52, portal: 56, dog: 70, bone: 38, candle: 22, pulley: 44, jack: 60, switch: 56, lamp: 50, tap: 56, toaster: 68, clock: 46, lens: 60, mousewheel: 84, umbrella: 40, car: 62, truck: 108, firetruck: 92, train: 116 }[type] || 60, { cheese: 22, outlet: 34, mouse: 20, scissors: 34, cat: 34, dog: 38, bone: 16, candle: 44, pulley: 44, jack: 50, switch: 40, lamp: 32, tap: 30, toaster: 44, clock: 46, umbrella: 56, car: 30, truck: 48, firetruck: 40, train: 48 }[type] || 0, 0];
    g.translate(200, 200); g.scale(2.4, 2.4); g.lineJoin = "round";
    if (type === "rope") { for (const [q, col] of [[9, INK], [5, "#e6bf7c"]]) { g.strokeStyle = col; g.lineWidth = q; g.lineCap = "round"; g.beginPath(); g.moveTo(0, -24); g.bezierCurveTo(14, -8, -14, 6, 0, 24); g.stroke(); } }
    else names.forEach(n => { g.save(); if (n !== "stand" && n !== "wheel") g.rotate(turn); else if (n === "wheel") g.translate(-7, 11); if (n === "flame") g.translate(0, -36); if (n === "jack") g.translate(0, 26); if (n === "pulleyPan") { for (const [lw, c] of [[5, INK], [2.6, "#e6bf7c"]]) line(g, c, lw, 21, 0, 21, 36); g.translate(21, 40); } const pts = type === "wedge" ? [{ x: -30, y: 24 }, { x: 30, y: 24 }, { x: 30, y: -30 }] : null; ART[n](g, n === "pulleyPan" ? 46 : w, n === "pulleyPan" ? 10 : h || w, n === "gate" ? linkColor("g1") : n === "button" ? "#ff6b5e|0" : n === "eye" ? "#4db8ff|1" : n === "mouse" ? "0" : n === "cat" || n === "dog" ? "sleep" : n === "candle" || n === "lamp" || n === "jack" ? "1" : type === "gear" || type === "gears" ? "brass" : "", pts); if (n === "conveyor") for (const x of [-15, 0, 15]) for (const [lw, col] of [[5.4, INK], [3, "#ffd23f"]]) line(g, col, lw, x - 3, -4.6, x + 3, 0, x - 3, 4.6); g.restore(); });
    const at = (name, r, ...xy) => { for (let i = 0; i < xy.length; i += 2) { g.save(); g.translate(xy[i], xy[i + 1]); ART[name](g, r, r, ""); g.restore(); } };
    if (type === "car") at("carkey", 8, -40, 3), at("tyre", 18, -18, 7, 18, 7); if (type === "firetruck") at("tyre", 19, -28, 11, 27, 11); if (type === "truck") { at("truckbed", 2, -50, 12); at("tyre", 20, -36, 14, -14, 14, 37, 14); } if (type === "train") { at("trainwheel", 15, -47, 16.5, -25, 16.5); at("trainwheel", 13, 4, 17.5, 42, 17.5); g.save(); g.translate(55, 6); ART.flap(g, 6, 36); g.restore(); } if (type === "clock") line(g, INK, 2.6, 0, -6, 0, 1, 6, 5);
    // crop to what was drawn
    const d = g.getImageData(0, 0, 400, 400).data; let x0 = 400, y0 = 400, x1 = 0, y1 = 0;
    for (let y = 0; y < 400; y += 2) for (let x = 0; x < 400; x += 2) if (d[(y * 400 + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const k = Math.min(size / (x1 - x0 + 4), size / (y1 - y0 + 4)), o = Object.assign(document.createElement("canvas"), { width: size, height: size }), q = o.getContext("2d");
    q.drawImage(c, x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4, (size - (x1 - x0 + 4) * k) / 2, (size - (y1 - y0 + 4) * k) / 2, (x1 - x0 + 4) * k, (y1 - y0 + 4) * k);
    icons.set(type + px, o.toDataURL("image/png"));
  }
  const img = new Image(); img.src = icons.get(type + px); img.alt = ""; img.draggable = false; img.className = "wsicon";
  return img;
}
