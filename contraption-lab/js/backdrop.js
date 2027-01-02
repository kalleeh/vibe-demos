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
  toy(g, W, H) {                                       // playroom: soft dots and building blocks
    g.fillStyle = "rgba(108,140,255,.10)";
    for (let y = 40, r = 0; y < H; y += 60, r++) for (let x = (r % 2) * 30 + 30; x < W; x += 60) { g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
    const block = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); for (let i = 14; i < w - 10; i += 32) g.fillRect(x + i, y - 10, 18, 10); };
    block(40, H - 60, 150, 60, "rgba(255,122,89,.20)"); block(70, H - 130, 92, 60, "rgba(52,199,89,.18)");
    block(W - 230, H - 60, 190, 60, "rgba(108,140,255,.20)"); block(W - 190, H - 130, 92, 60, "rgba(255,200,60,.22)");
  },
};
const FRAME = {
  blueprint: ["#0b2038", "#7fb2ee", "rgba(4,12,24,.55)"], cartoon: ["#b97a3c", "#6e3f18", "rgba(120,70,20,.16)"],
  neon: ["#1b1040", "#a46bff", "rgba(0,0,0,.5)"], toy: ["#ffffff", "#b6c3dd", "rgba(60,80,130,.10)"],
};

function paint(g, theme, themeId, t, w, h, W, H) {
  const [post, edge, outside] = FRAME[themeId] || FRAME.blueprint;
  const a = worldToScreen(0, 0, t), b = worldToScreen(W, H, t);
  g.fillStyle = theme.bg; g.fillRect(0, 0, w, h);
  g.save();
  g.translate(a.x, a.y); g.scale(t.scale, t.scale);
  g.beginPath(); g.rect(0, 0, W, H); g.clip();
  (SCENES[themeId] || SCENES.blueprint)(g, W, H);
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
