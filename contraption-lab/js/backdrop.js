// The room behind the contraption: one still picture per theme, painted once into an
// offscreen canvas and reused until the size, theme or world changes. Render-only.
import { worldToScreen } from "./geom.js";

let cache = null, cacheKey = "", lastKey = "";

export function drawBackdrop(ctx, theme, themeId, t, world) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const W = (world && world.w) || 1280, H = (world && world.h) || 720;
  const key = [w, h, themeId, W, H, t.scale, t.ox, t.oy].join();
  if (key !== lastKey && cache) { lastKey = key; paint(ctx, theme, themeId, t, w, h, W, H); return; } // the view is moving: keep no copy
  lastKey = key;
  if (key !== cacheKey || !cache) {
    if (!cache || cache.width !== w || cache.height !== h) cache = Object.assign(document.createElement("canvas"), { width: w, height: h });
    paint(cache.getContext("2d"), theme, themeId, t, w, h, W, H);
    cacheKey = key;
  }
  ctx.drawImage(cache, 0, 0);
}

const TAU = Math.PI * 2;
function gearOutline(g, x, y, r, teeth) {
  g.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * TAU, a2 = ((i + 0.8) / (teeth * 2)) * TAU, q = i % 2 ? r : r * 1.14;
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); g.lineTo(x + Math.cos(a2) * q, y + Math.sin(a2) * q);
  }
  g.closePath(); g.stroke();
  for (const k of [0.72, 0.22]) { g.beginPath(); g.arc(x, y, r * k, 0, TAU); g.stroke(); }
}
function grid(g, W, H, step, color, width) {
  g.strokeStyle = color; g.lineWidth = width; g.beginPath();
  for (let x = 0; x <= W; x += step) { g.moveTo(x, 0); g.lineTo(x, H); }
  for (let y = 0; y <= H; y += step) { g.moveTo(0, y); g.lineTo(W, y); }
  g.stroke();
}

// The inventor's workshop: a pegboard with tools, a window, a shelf and the bench. It repeats
// along a wide machine. Kept pale, so the parts in front stand out.
function workshop(g, W, H) {
  const big = Math.max(1, W / 1440); g.scale(big, big); W /= big; H /= big; // a big machine gets a big room, not more clutter
  g.lineJoin = g.lineCap = "round";
  g.fillStyle = "#f5e6c6"; g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(150,105,55,.20)"; for (let y = 20; y < H - 120; y += 40) for (let x = 20; x < W; x += 40) { g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); }
  g.strokeStyle = "rgba(150,105,55,.16)"; g.lineWidth = 2; for (let x = 480; x < W; x += 480) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  const edge = "rgba(120,80,40,.34)", shape = (fill, fn) => { g.beginPath(); fn(); g.fillStyle = fill; g.fill(); g.strokeStyle = edge; g.lineWidth = 3; g.stroke(); };
  const at = (x, y, a, fn) => { g.save(); g.translate(x, y); g.rotate(a); fn(); g.restore(); };
  const wood = "#e3c08c", metal = "#dcdccf", red = "#eab89c", blue = "#c3d5d2", green = "#cfd8ac";
  const hammer = () => { shape(wood, () => g.rect(-8, -30, 16, 130)); shape(metal, () => { g.moveTo(-46, -58); g.lineTo(30, -58); g.lineTo(44, -50); g.lineTo(44, -34); g.lineTo(-46, -30); g.closePath(); }); };
  const wrench = () => shape(metal, () => { g.moveTo(-9, 80); g.lineTo(-9, -36); g.arc(0, -58, 24, 2.0, -2.1, false); g.lineTo(-9, -58); g.lineTo(9, -58); g.arc(0, -58, 24, -1.05, 1.14, false); g.lineTo(9, 80); g.arc(0, 80, 9, 0, Math.PI); g.closePath(); });
  const saw = () => { shape(metal, () => { g.moveTo(-90, -22); g.lineTo(70, -30); g.lineTo(70, 26); for (let i = 0; i < 16; i++) { g.lineTo(65 - i * 10, 16 - i * 0.3); g.lineTo(60 - i * 10, 25 - i * 0.7); } g.closePath(); }); shape(red, () => { g.moveTo(66, -36); g.lineTo(118, -30); g.quadraticCurveTo(130, 6, 112, 36); g.lineTo(66, 32); g.closePath(); }); shape("#f5e6c6", () => g.ellipse(94, 2, 11, 17, 0, 0, TAU)); };
  const driver = () => { shape(metal, () => g.rect(-4, -20, 8, 84)); shape(red, () => { g.moveTo(-12, -24); g.lineTo(12, -24); g.lineTo(14, -74); g.quadraticCurveTo(0, -88, -14, -74); g.closePath(); }); };
  const square = () => shape(wood, () => { g.moveTo(-70, 60); g.lineTo(80, 60); g.lineTo(-70, -80); g.closePath(); g.moveTo(-44, 36); g.lineTo(-44, -20); g.lineTo(18, 36); g.closePath(); });
  const window_ = () => { shape("#d9ebe6", () => g.rect(-130, -100, 260, 200)); g.fillStyle = "rgba(255,255,255,.75)"; for (const [x, y, r] of [[-60, -30, 26], [-30, -40, 32], [4, -28, 24], [70, 30, 20], [92, 26, 16]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.strokeStyle = wood; g.lineWidth = 15; g.strokeRect(-130, -100, 260, 200); g.lineWidth = 9; g.beginPath(); g.moveTo(0, -100); g.lineTo(0, 100); g.moveTo(-130, 0); g.lineTo(130, 0); g.stroke(); shape(wood, () => g.rect(-150, 104, 300, 16)); };
  const shelf = () => {
    for (const [x, w, h, c] of [[-150, 22, 84, red], [-126, 18, 96, blue], [-106, 26, 78, green], [-78, 18, 90, wood]]) shape(c, () => g.rect(x, -h, w, h));
    for (const [x, c] of [[-20, blue], [34, red], [88, green]]) { shape("rgba(235,244,238,.9)", () => g.rect(x, -56, 42, 56)); g.fillStyle = c; g.fillRect(x + 3, -32, 36, 29); shape(metal, () => g.rect(x - 2, -66, 46, 12)); }
    shape(wood, () => g.rect(-170, 0, 330, 14)); for (const x of [-130, 120]) shape(wood, () => { g.moveTo(x, 14); g.lineTo(x + 12, 14); g.lineTo(x + 12, 48); g.closePath(); });
  };
  const plan = () => { shape("#c9dbe0", () => g.rect(-95, -66, 190, 132)); g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 2.5; gearOutline(g, -36, 4, 32, 9); gearOutline(g, 30, -14, 19, 7); g.beginPath(); g.moveTo(-80, 50); g.lineTo(78, 50); g.stroke(); for (const x of [-90, 90]) shape(red, () => g.arc(x, -60, 6, 0, TAU)); };
  const items = [[hammer, 150, 190, 0.1], [window_, 1010, 190, 0], [saw, 420, 150, -0.05], [wrench, 650, 200, -0.14], [driver, 770, 180, 0.05], [plan, 290, 440, -0.04], [shelf, 720, 490, 0], [square, 1080, 480, 0]];
  const tileW = 1280, tileH = 620;
  for (let j = 0, y = 0; y < H - 200; y += tileH, j++) for (let x = -(j % 2) * 640; x < W; x += tileW) for (const [fn, dx, dy, a] of items) if (y + dy < H - 230) at(x + dx, y + dy, a, fn);
  g.fillStyle = "rgba(245,230,198,.42)"; g.fillRect(0, 0, W, H); // haze: this is far behind the machine
  // the bench
  const top = H - 118; g.fillStyle = "#dcae74"; g.fillRect(0, top, W, 26); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(0, top, W, 5); g.fillStyle = "#c08a50"; g.fillRect(0, top + 26, W, H - top);
  g.strokeStyle = "rgba(110,66,28,.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, top); g.lineTo(W, top); g.moveTo(0, top + 26); g.lineTo(W, top + 26); g.stroke();
  for (let x = 60; x < W; x += 320) { g.strokeRect(x, top + 42, 230, 90); g.beginPath(); g.arc(x + 115, top + 68, 9, 0, TAU); g.stroke(); }
}

// Everything below is in world units (the context is scaled), so scenes line up with parts.
const SCENES = {
  blueprint(g, W, H) {
    grid(g, W, H, 40, "rgba(96,150,220,.16)", 1);
    grid(g, W, H, 200, "rgba(120,175,245,.26)", 1.5);
    g.strokeStyle = "rgba(140,190,250,.12)"; g.lineWidth = 3;
    gearOutline(g, W * 0.83, H * 0.24, 120, 14); gearOutline(g, W * 0.83 - 178, H * 0.24 + 92, 66, 9);
    g.setLineDash([14, 10]); g.beginPath(); g.moveTo(W * 0.83 - 330, H * 0.24); g.lineTo(W - 10, H * 0.24); g.stroke(); g.setLineDash([]);
  },
  cartoon(g, W, H) {                                   // workshop wall: boards, window, tool board
    g.fillStyle = "rgba(190,120,40,.10)";
    for (let x = 0; x < W; x += 160) g.fillRect(x, 0, 80, H);
    g.fillStyle = "rgba(120,190,220,.30)"; g.fillRect(W * 0.72, 60, 210, 150);
    g.strokeStyle = "rgba(140,85,30,.35)"; g.lineWidth = 10; g.strokeRect(W * 0.72, 60, 210, 150);
    g.lineWidth = 6; g.beginPath(); g.moveTo(W * 0.72 + 105, 60); g.lineTo(W * 0.72 + 105, 210); g.moveTo(W * 0.72, 135); g.lineTo(W * 0.72 + 210, 135); g.stroke();
    g.strokeStyle = "rgba(140,85,30,.16)"; g.lineWidth = 9; g.lineCap = "round";
    g.beginPath(); g.moveTo(330, 60); g.lineTo(330, 150); g.moveTo(300, 60); g.lineTo(360, 60); g.stroke();
    g.beginPath(); g.arc(430, 78, 22, 0.9, TAU - 0.2); g.moveTo(430, 100); g.lineTo(430, 165); g.stroke();
    g.fillStyle = "rgba(150,90,35,.18)"; g.fillRect(0, H - 44, W, 44);
  },
  neon(g, W, H) {                                      // night horizon
    const sun = g.createLinearGradient(0, 150, 0, 420);
    sun.addColorStop(0, "rgba(255,46,136,.34)"); sun.addColorStop(1, "rgba(122,43,255,.02)");
    g.fillStyle = sun; g.beginPath(); g.arc(W / 2, 330, 190, Math.PI, TAU); g.fill();
    g.strokeStyle = "rgba(122,43,255,.38)"; g.lineWidth = 2; g.beginPath();
    for (let i = -14; i <= 14; i++) { g.moveTo(W / 2 + i * 46, 330); g.lineTo(W / 2 + i * 190, H); }
    for (let i = 0, y = 330; y < H; i++, y += 8 + i * 9) { g.moveTo(0, y); g.lineTo(W, y); }
    g.stroke();
    g.fillStyle = "rgba(190,230,255,.5)";
    for (let i = 0; i < 46; i++) g.fillRect((i * 367) % W, (i * 149) % 300, 2 + (i % 2), 2 + (i % 2));
  },
  toy: workshop,
};
const FRAME = {
  blueprint: ["#0b2038", "#7fb2ee", "rgba(4,12,24,.55)"], cartoon: ["#b97a3c", "#6e3f18", "rgba(120,70,20,.16)"],
  neon: ["#1b1040", "#a46bff", "rgba(0,0,0,.5)"], toy: ["#c98b4b", "#7a4a22", "rgba(110,70,30,.20)"],
};

// A detailed scene is painted once per world size; seen close up it goes a little soft, like
// something further away.
const stills = new Map();
function still(scene, W, H) {
  const key = W + "x" + H;
  if (!stills.has(key)) {
    if (stills.size > 2) stills.clear();
    const k = Math.min(1.25, 2400 / W), c = Object.assign(document.createElement("canvas"), { width: Math.round(W * k), height: Math.round(H * k) }), g = c.getContext("2d");
    g.scale(k, k); scene(g, W, H); stills.set(key, c);
  }
  return stills.get(key);
}

function paint(g, theme, themeId, t, w, h, W, H) {
  const [post, edge, outside] = FRAME[themeId] || FRAME.blueprint;
  const a = worldToScreen(0, 0, t), b = worldToScreen(W, H, t);
  g.fillStyle = theme.bg; g.fillRect(0, 0, w, h);
  g.save();
  g.translate(a.x, a.y); g.scale(t.scale, t.scale);
  g.beginPath(); g.rect(0, 0, W, H); g.clip();
  const scene = SCENES[themeId] || SCENES.blueprint;
  if (scene === workshop) g.drawImage(still(scene, W, H), 0, 0, W, H); else scene(g, W, H);
  // no floor: the bottom edge fades to show that things fall out there
  const pit = g.createLinearGradient(0, H - 70, 0, H);
  pit.addColorStop(0, "rgba(0,0,0,0)"); pit.addColorStop(1, "rgba(0,0,0,.34)");
  g.fillStyle = pit; g.fillRect(0, H - 70, W, 70);
  g.restore();
  // outside the world, then the solid sides and top
  g.fillStyle = outside; g.fillRect(0, 0, a.x, h); g.fillRect(b.x, 0, w - b.x, h); g.fillRect(a.x, 0, b.x - a.x, a.y); g.fillRect(a.x, b.y, b.x - a.x, h - b.y);
  const p = Math.max(3, 12 * t.scale);
  g.fillStyle = post; g.strokeStyle = edge; g.lineWidth = Math.max(1, 2 * t.scale);
  for (const r of [[a.x - p, a.y - p, p, b.y - a.y + p], [b.x, a.y - p, p, b.y - a.y + p], [a.x - p, a.y - p, b.x - a.x + 2 * p, p]]) { g.fillRect(...r); g.strokeRect(...r); }
}
