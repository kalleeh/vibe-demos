// Procedural canvas art for parts whose look must match their collision shape:
// bars of any length, upright gates, wedges, ropes, buttons, the ball. Render-only.
import { worldToScreen } from "./geom.js";
import { conveyorDir } from "./parts.js";

const TAU = Math.PI * 2;

// Scenery ("wall") colours per theme, so the structure reads clearly against each
// backdrop; the other materials keep one look everywhere.
const WALL_BY_THEME = {
  blueprint: { top: ["#a9c8f2", "#5b86c6"], edge: "#dcebff", rivetEvery: 46, mark: "#1d3f73" },
  cartoon:   { top: ["#d9764a", "#a8492a"], edge: "#4a2110", brickEvery: 44 },
  neon:      { top: ["#4a2c8f", "#25124f"], edge: "#a46bff", rivetEvery: 46, mark: "#7df9ff" },
  toy:       { top: ["#8ea6ff", "#5f79e0"], edge: "#3450c0", rivetEvery: 46, mark: "#e6ecff" },
};
export const BAR_STYLES = {
  steel: { top: ["#eef3f7", "#aab8c6"], edge: "#2a3340", rivetEvery: 46 },
  wood: { top: ["#e6b478", "#a86d2c"], edge: "#3a2412", grainEvery: 42 },
  ice: { top: ["#eaffff", "#8fd9ef"], edge: "#5aa8c8", crackEvery: 54 },
  sticky: { top: ["#ffd166", "#e08a1a"], edge: "#a04a10", dripEvery: 48 },
  dark: { top: ["#3a4452", "#1b222d"], edge: "#8a97a8", chevronEvery: 34 },
  belt: { top: ["#3a4452", "#1b222d"], edge: "#8a97a8" },
  mirror: { top: ["#f4fdff", "#b7e6f5"], edge: "#5aa8c8", sparkleEvery: 44 },
  pipe: { top: ["#7fe0b0", "#2c8a63"], edge: "#124a34", ringEvery: 60 },
  mat: { top: ["#5cc0ff", "#1f6fd0"], edge: "#0d2f66", grainEvery: 20 },
};
export const BAR_PARTS = {
  wall: "wall", platform: "steel", ramp: "wood", seesaw: "wood", conveyor: "belt",
  ice: "ice", sticky: "sticky", accelerator: "dark", mirror: "mirror", pipe: "pipe", trampoline: "mat",
};
const styleFor = (part, themeId) => {
  const key = BAR_PARTS[part];
  return key === "wall" ? (WALL_BY_THEME[themeId] || WALL_BY_THEME.blueprint) : BAR_STYLES[key];
};

// A 4-sided body's own (unrotated) width and height. Matter builds rectangles
// corner by corner starting along the top edge, so the first edge is the width and the
// second the height — keep that order: swapping them draws upright walls lying down.
export function bodyOwnSize(body) {
  const v = body.vertices;
  if (v && v.length === 4) {
    return { w: Math.hypot(v[1].x - v[0].x, v[1].y - v[0].y), h: Math.hypot(v[2].x - v[1].x, v[2].y - v[1].y) };
  }
  const b = body.bounds;
  return { w: b.max.x - b.min.x, h: b.max.y - b.min.y };
}

// How a bar is painted: along its long side, turned a quarter when it stands upright.
export function barFrame(body) {
  const { w, h } = bodyOwnSize(body);
  return h > w ? { len: h, thick: w, angle: (body.angle || 0) + Math.PI / 2 } : { len: w, thick: h, angle: body.angle || 0 };
}

function roundBar(ctx, half, hh, r) {
  ctx.beginPath();
  ctx.moveTo(-half + r, -hh); ctx.lineTo(half - r, -hh); ctx.quadraticCurveTo(half, -hh, half, -hh + r);
  ctx.lineTo(half, hh - r); ctx.quadraticCurveTo(half, hh, half - r, hh);
  ctx.lineTo(-half + r, hh); ctx.quadraticCurveTo(-half, hh, -half, hh - r);
  ctx.lineTo(-half, -hh + r); ctx.quadraticCurveTo(-half, -hh, -half + r, -hh);
  ctx.closePath();
}

// Gradient plank with detail marks at a fixed world spacing `s` (canvas px per world
// unit), so the same bar looks the same at any length and any screen size.
function drawBar(ctx, bw, bh, style, s) {
  const half = bw / 2, hh = bh / 2;
  const grad = ctx.createLinearGradient(0, -hh, 0, hh);
  grad.addColorStop(0, style.top[0]); grad.addColorStop(1, style.top[1]);
  roundBar(ctx, half, hh, Math.min(6 * s, hh * 0.6));
  ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = Math.max(1.2, hh * 0.14); ctx.strokeStyle = style.edge; ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.rect(-half, -hh, bw, bh); ctx.clip();
  const every = (n, fn) => { const p = n * s; for (let x = -half + p / 2; x < half; x += p) fn(x); };
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (style.grainEvery) {
    ctx.strokeStyle = style.edge; ctx.globalAlpha = 0.35; ctx.lineWidth = Math.max(1, hh * 0.1);
    every(style.grainEvery, x => { ctx.beginPath(); ctx.moveTo(x, -hh * 0.5); ctx.lineTo(x + hh * 0.3, hh * 0.6); ctx.stroke(); });
  } else if (style.rivetEvery) {
    ctx.fillStyle = style.mark || style.edge; ctx.globalAlpha = 0.6;
    every(style.rivetEvery, x => { ctx.beginPath(); ctx.arc(x, 0, Math.max(1, hh * 0.17), 0, TAU); ctx.fill(); });
  } else if (style.brickEvery) {
    ctx.strokeStyle = "#f3c9a4"; ctx.globalAlpha = 0.55; ctx.lineWidth = Math.max(1, hh * 0.11);
    ctx.beginPath(); ctx.moveTo(-half, 0); ctx.lineTo(half, 0); ctx.stroke();
    every(style.brickEvery, x => { const o = style.brickEvery * s / 2;
      ctx.beginPath(); ctx.moveTo(x, -hh); ctx.lineTo(x, 0); ctx.moveTo(x + o, 0); ctx.lineTo(x + o, hh); ctx.stroke(); });
  } else if (style.crackEvery) {
    ctx.strokeStyle = "#fff"; ctx.globalAlpha = 0.7; ctx.lineWidth = Math.max(1, hh * 0.1);
    every(style.crackEvery, x => { ctx.beginPath(); ctx.moveTo(x, -hh * 0.4); ctx.lineTo(x + hh * 0.35, hh * 0.4); ctx.stroke(); });
  } else if (style.dripEvery) {
    ctx.fillStyle = style.edge; ctx.globalAlpha = 0.6;
    every(style.dripEvery, x => { ctx.beginPath(); ctx.ellipse(x, hh * 0.55, hh * 0.22, hh * 0.32, 0, 0, TAU); ctx.fill(); });
  } else if (style.ringEvery) {
    ctx.fillStyle = style.edge; ctx.globalAlpha = 0.45;
    every(style.ringEvery, x => ctx.fillRect(x - hh * 0.18, -hh, hh * 0.36, bh));
  } else if (style.chevronEvery) {
    ctx.strokeStyle = "#ffd45a"; ctx.globalAlpha = 0.95; ctx.lineWidth = Math.max(1.4, hh * 0.2);
    every(style.chevronEvery, x => chevron(ctx, x, hh, 1));
  } else if (style.sparkleEvery) {
    ctx.fillStyle = "#fff"; ctx.globalAlpha = 0.8;
    every(style.sparkleEvery, x => { const q = hh * 0.3;
      ctx.beginPath(); ctx.moveTo(x, -q); ctx.lineTo(x + q, 0); ctx.lineTo(x, q); ctx.lineTo(x - q, 0); ctx.closePath(); ctx.fill(); });
  }
  // lit top edge
  ctx.globalAlpha = 0.45; ctx.strokeStyle = "#fff"; ctx.lineWidth = Math.max(1, hh * 0.12);
  ctx.beginPath(); ctx.moveTo(-half, -hh * 0.72); ctx.lineTo(half, -hh * 0.72); ctx.stroke();
  ctx.restore();
}
function chevron(ctx, x, hh, dir) {
  ctx.beginPath();
  ctx.moveTo(x - dir * hh * 0.28, -hh * 0.5); ctx.lineTo(x + dir * hh * 0.28, 0); ctx.lineTo(x - dir * hh * 0.28, hh * 0.5);
  ctx.stroke();
}

function at(ctx, body, t, angle, fn) {
  const c = worldToScreen(body.position.x, body.position.y, t);
  ctx.save(); ctx.translate(c.x, c.y); if (angle) ctx.rotate(angle);
  fn(t.scale); ctx.restore();
}

function drawBarPart(ctx, body, t, opts) {
  const part = body.plugin.partType;
  const f = barFrame(body);
  if (part === "trampoline") at(ctx, body, t, body.angle, s => {          // legs, clear of the contact surface
    ctx.strokeStyle = "#8a97a8"; ctx.lineWidth = Math.max(1.5, 4 * s); ctx.lineCap = "round";
    for (const x of [-46, 46]) { ctx.beginPath(); ctx.moveTo(x * s, 6 * s); ctx.lineTo(x * 1.12 * s, 24 * s); ctx.stroke(); }
  });
  if (part === "seesaw") at(ctx, body, t, 0, s => {                       // fixed stand under the turning plank
    ctx.fillStyle = "#8a97a8"; ctx.strokeStyle = "#2a3340"; ctx.lineWidth = Math.max(1, 2 * s);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20 * s, 36 * s); ctx.lineTo(-20 * s, 36 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
  });
  at(ctx, body, t, f.angle, s => {
    const bw = f.len * s, bh = Math.max(f.thick * s, 4);
    drawBar(ctx, bw, bh, styleFor(part, opts.themeId), s);
    if (body.plugin.brittle) {                                              // cracked: dynamite breaks it
      ctx.strokeStyle = "rgba(10,14,22,.75)"; ctx.lineWidth = Math.max(1, 2 * s); ctx.lineJoin = "round";
      for (let x = -bw / 2 + 16 * s, i = 0; x < bw / 2 - 6 * s; x += 34 * s, i++) {
        const d = i % 2 ? 1 : -1;
        ctx.beginPath(); ctx.moveTo(x, -d * bh / 2); ctx.lineTo(x + 7 * s, -d * bh * 0.12); ctx.lineTo(x - 3 * s, d * bh * 0.1); ctx.lineTo(x + 6 * s, d * bh / 2);
        ctx.moveTo(x + 7 * s, -d * bh * 0.12); ctx.lineTo(x + 17 * s, d * bh * 0.14); ctx.stroke();
      }
    }
    if (part === "conveyor") {
      // arrows show the way the belt really pushes
      const dir = conveyorDir(body) * (Math.cos(f.angle) < 0 ? -1 : 1);
      const period = 30 * s, phase = opts.running && !opts.reducedMotion ? ((opts.now || 0) * 0.09 * s) % period : 0;
      ctx.beginPath(); ctx.rect(-bw / 2, -bh / 2, bw, bh); ctx.clip();
      ctx.strokeStyle = "#ffd45a"; ctx.lineWidth = Math.max(1.3, bh * 0.1); ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (let x = -bw / 2 - period + dir * phase; x < bw / 2 + period; x += period) chevron(ctx, x, bh / 2, dir);
    }
    if (part === "seesaw") { ctx.fillStyle = "#2a3340"; ctx.beginPath(); ctx.arc(0, 0, 4 * s, 0, TAU); ctx.fill(); }
  });
  return true;
}

const GATE_COLORS = ["#ff6b5e", "#4db8ff", "#b47cff", "#ffb02e"];
// A button/laser and the gate it opens share one colour, so the link is visible.
export const linkColor = (id) => { let n = 0; for (const c of String(id ?? "g")) n = (n * 31 + c.charCodeAt(0)) >>> 0; return GATE_COLORS[n % GATE_COLORS.length]; };

function drawGate(ctx, body, t) {
  const pl = body.plugin, { w, h } = bodyOwnSize(body), s = t.scale;
  const c = worldToScreen(pl._solidX, pl._solidY, t), col = linkColor(pl.id);
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(body.angle || 0);
  const gw = Math.max(w * s, 5), gh = h * s;
  ctx.lineWidth = Math.max(1.2, 2.4 * s);
  if (pl._retracted) {                                                     // open: only the frame is left
    ctx.globalAlpha = 0.5; ctx.strokeStyle = col; ctx.setLineDash([5, 7]); ctx.strokeRect(-gw / 2, -gh / 2, gw, gh);
  } else {
    ctx.fillStyle = "#232c3a"; ctx.fillRect(-gw / 2, -gh / 2, gw, gh);
    ctx.save(); ctx.beginPath(); ctx.rect(-gw / 2, -gh / 2, gw, gh); ctx.clip();
    ctx.strokeStyle = col; ctx.lineWidth = gw * 0.42;
    for (let y = -gh / 2 - gw; y < gh / 2 + gw; y += gw * 1.25) { ctx.beginPath(); ctx.moveTo(-gw, y + gw); ctx.lineTo(gw, y - gw); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = "#eef3f7"; ctx.strokeRect(-gw / 2, -gh / 2, gw, gh);
  }
  ctx.restore();
  return true;
}

function drawButton(ctx, body, t) {
  const pl = body.plugin, { w } = bodyOwnSize(body);
  at(ctx, body, t, body.angle, s => {
    const down = pl._pressed ? 5 : 0, bw = w * s;
    ctx.fillStyle = "#2a3340"; ctx.strokeStyle = "#eef3f7"; ctx.lineWidth = Math.max(1, 1.6 * s);
    ctx.beginPath(); ctx.rect(-bw / 2, 0, bw, 8 * s); ctx.fill(); ctx.stroke();
    ctx.fillStyle = linkColor(pl.gate);
    ctx.beginPath(); ctx.ellipse(0, (1 + down * 0.4) * s, bw * 0.4, (9 - down) * s, 0, Math.PI, TAU); ctx.fill(); ctx.stroke();
  });
  return true;
}

function drawWedge(ctx, body, t) {
  const v = body.vertices;
  ctx.beginPath();
  v.forEach((p, i) => { const q = worldToScreen(p.x, p.y, t); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); });
  ctx.closePath();
  const a = worldToScreen(body.bounds.min.x, body.bounds.min.y, t), b = worldToScreen(body.bounds.max.x, body.bounds.max.y, t);
  const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
  g.addColorStop(0, "#e6b478"); g.addColorStop(1, "#a86d2c");
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = Math.max(1.5, 3 * t.scale); ctx.lineJoin = "round"; ctx.strokeStyle = "#3a2412"; ctx.stroke();
  return true;
}

function drawDomino(ctx, body, t) {
  const { w, h } = bodyOwnSize(body);
  at(ctx, body, t, body.angle, s => {
    const bw = w * s, bh = h * s;
    roundBar(ctx, bw / 2, bh / 2, 3 * s);
    ctx.fillStyle = "#fbf8ef"; ctx.fill(); ctx.strokeStyle = "#2a221c"; ctx.lineWidth = Math.max(1, 2 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-bw / 2, 0); ctx.lineTo(bw / 2, 0); ctx.stroke();
    ctx.fillStyle = "#2a221c";
    for (const y of [-0.3, 0.16, 0.34]) { ctx.beginPath(); ctx.arc(0, y * bh, Math.max(0.8, 2.6 * s), 0, TAU); ctx.fill(); }
  });
  return true;
}

function drawPinwheel(ctx, body, t) {
  const { w, h } = bodyOwnSize(body);
  at(ctx, body, t, body.angle, s => {
    const half = w * s / 2, hh = Math.max(h * s / 2, 2.5);
    ctx.lineWidth = Math.max(1, 1.8 * s); ctx.strokeStyle = "#2a3340";
    for (const [a, b, col] of [[-1, 0, "#ff6b5e"], [0, 1, "#4db8ff"]]) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.rect(a * half, -hh, (b - a) * half, hh * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = "#ffd45a"; ctx.beginPath(); ctx.arc(0, 0, 9 * s, 0, TAU); ctx.fill(); ctx.stroke();
  });
  return true;
}

// Fan: housing with blades behind a grille; the open side (and its wind lines) faces the
// way it blows, which is "up" in the part's own frame (engine: angle − 90°).
function drawFan(ctx, body, t, opts) {
  at(ctx, body, t, body.angle, s => {
    const r = 27 * s, spin = opts.running && !opts.reducedMotion ? (opts.now || 0) / 60 : 0.4;
    ctx.lineWidth = Math.max(1, 2.2 * s); ctx.strokeStyle = "#163a5c"; ctx.fillStyle = "#4db8ff";
    ctx.beginPath(); ctx.rect(-r, -r, 2 * r, 2 * r); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#0f2c47"; ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, TAU); ctx.fill();
    ctx.save(); ctx.rotate(spin); ctx.fillStyle = "#d9f0ff";
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, -r * 0.42, r * 0.2, r * 0.36, 0.5, 0, TAU); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = "#ffd45a"; ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.globalAlpha = 0.75; ctx.lineCap = "round"; ctx.lineWidth = Math.max(1.2, 2.6 * s);
    const k = opts.running && !opts.reducedMotion ? ((opts.now || 0) / 500) % 1 : 0.5;
    if (!opts.off) for (const x of [-0.55, 0, 0.55]) { const y = -r * (1.25 + 0.5 * k); ctx.beginPath(); ctx.moveTo(x * r, y); ctx.lineTo(x * r, y - r * 0.5); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.fillStyle = "#ffd45a";
    ctx.beginPath(); ctx.moveTo(-5 * s, -r); ctx.lineTo(5 * s, -r); ctx.lineTo(0, -r - 8 * s); ctx.closePath(); ctx.fill();
  });
  return true;
}

// The ball is the hero: bright, outlined, with a band so its roll is visible.
function drawBall(ctx, body, t, opts) {
  at(ctx, body, t, 0, s => {
    const r = Math.max((body.circleRadius || 18) * s, 3);
    if (opts.squash) { const a = Math.atan2(body.velocity.y, body.velocity.x) + Math.PI / 2; ctx.rotate(a); ctx.scale(opts.squash.sx, opts.squash.sy); ctx.rotate(-a); }
    ctx.save(); ctx.rotate(body.angle || 0);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = "#ffffff"; ctx.fill(); ctx.clip();
    ctx.fillStyle = "#ff5a3c"; ctx.fillRect(-r, -r * 0.34, 2 * r, r * 0.68);
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0, 0, r * 0.26, 0, TAU); ctx.fill();
    ctx.restore();
    const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    g.addColorStop(0, "rgba(255,255,255,.75)"); g.addColorStop(0.45, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(20,20,60,.4)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.lineWidth = Math.max(1.2, 2.4 * s); ctx.strokeStyle = opts.themeId === "neon" ? "#7df9ff" : "#1c2433"; ctx.stroke();
    if (opts.flash > 0) { ctx.globalAlpha = opts.flash * 0.6; ctx.fillStyle = "#fff"; ctx.fill(); }
  });
  return true;
}

// Rope links are consecutive bodies in the list; draw them as one cord with a bob.
export function drawRopes(ctx, bodies, t) {
  const s = t.scale;
  let prev = null;
  const links = (bodies || []).filter(b => b.plugin && b.plugin.partType === "rope");
  if (!links.length) return;
  ctx.save(); ctx.lineCap = "round";
  for (const pass of [["#3a2412", 7], ["#e9c48c", 4]]) {
    ctx.strokeStyle = pass[0]; ctx.lineWidth = Math.max(1.5, pass[1] * s); prev = null;
    for (const b of links) {
      if (prev && b.plugin.ropePrev === prev.id && !b.plugin._loose) {
        const p = worldToScreen(prev.position.x, prev.position.y, t), q = worldToScreen(b.position.x, b.position.y, t);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
      prev = b;
    }
  }
  for (const b of links) {
    const p = worldToScreen(b.position.x, b.position.y, t);
    ctx.fillStyle = b.isStatic ? "#8a97a8" : "#e9c48c"; ctx.strokeStyle = "#3a2412"; ctx.lineWidth = Math.max(1, 1.6 * s);
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.5, (b.isStatic ? 8 : 5) * s), 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// Draw `body` if this module owns its part type; false → the caller tries sprites.
// Square solids, drawn edge to edge over the body.
function drawSolid(ctx, body, t, paint) {
  const { w, h } = bodyOwnSize(body), c = worldToScreen(body.position.x, body.position.y, t);
  ctx.save();
  ctx.translate(c.x, c.y); ctx.rotate(body.angle || 0); ctx.scale(t.scale, t.scale);
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  paint(w, h);
  ctx.restore();
  return true;
}
const slab = (ctx, w, h, top, bottom, edge, lw) => {
  const g = ctx.createLinearGradient(-w / 4, -h / 2, w / 4, h / 2); g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.strokeStyle = edge; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.rect(-w / 2 + lw / 2, -h / 2 + lw / 2, w - lw, h - lw); ctx.fill(); ctx.stroke();
};
const drawCrate = (ctx, body, t) => drawSolid(ctx, body, t, (w, h) => {
  const f = Math.min(w, h) * 0.15, x = w / 2 - f, y = h / 2 - f;
  slab(ctx, w, h, "#e6b478", "#a86d2c", "#3a2412", 2.5);
  ctx.fillStyle = "rgba(70,40,12,.28)"; ctx.fillRect(-x, -y, 2 * x, 2 * y);
  ctx.strokeStyle = "#3a2412"; ctx.lineWidth = f + 2; ctx.beginPath(); ctx.moveTo(-x, y); ctx.lineTo(x, -y); ctx.stroke();
  ctx.strokeStyle = "#cf9a5c"; ctx.lineWidth = f - 1; ctx.stroke();
  ctx.strokeStyle = "#3a2412"; ctx.lineWidth = 1.5; ctx.strokeRect(-x, -y, 2 * x, 2 * y);
});
const drawWeight = (ctx, body, t) => drawSolid(ctx, body, t, (w, h) => {
  slab(ctx, w, h, "#8a98a8", "#2a323e", "#11161f", 3);
  ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(-w / 2 + 5, -h / 2 + 5, w - 10, h * 0.12);
  ctx.fillStyle = "#e8eef4"; ctx.font = `700 ${h * 0.42}px "Fredoka", sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("kg", 0, h * 0.07);
});
const drawTnt = (ctx, body, t) => drawSolid(ctx, body, t, (w, h) => {
  ctx.strokeStyle = "#3a2412"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.quadraticCurveTo(2, -h / 2 - 9, 8, -h / 2 - 8); ctx.stroke();
  ctx.fillStyle = "#ffb13a"; ctx.beginPath(); ctx.arc(9, -h / 2 - 8, 3, 0, TAU); ctx.fill();
  slab(ctx, w, h, "#f0654b", "#b22a1b", "#7a1d12", 2.5);
  ctx.fillStyle = "#f4e4c0"; ctx.fillRect(-w / 2 + 2, -h * 0.2, w - 4, h * 0.4);
  ctx.fillStyle = "#7a1d12"; ctx.font = `700 ${h * 0.33}px "Fredoka", sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("TNT", 0, h * 0.02);
});

export function drawPartArt(ctx, body, t, opts = {}) {
  const part = body.plugin && body.plugin.partType;
  if (BAR_PARTS[part]) return drawBarPart(ctx, body, t, opts);
  switch (part) {
    case "gate": return drawGate(ctx, body, t);
    case "button": return drawButton(ctx, body, t);
    case "wedge": return drawWedge(ctx, body, t);
    case "domino": return drawDomino(ctx, body, t);
    case "pinwheel": return drawPinwheel(ctx, body, t);
    case "fan": return drawFan(ctx, body, t, opts);
    case "crate": return drawCrate(ctx, body, t);
    case "weight": return drawWeight(ctx, body, t);
    case "tnt": return drawTnt(ctx, body, t);
    case "ball": return drawBall(ctx, body, t, opts);
    case "rope": return true; // drawn together by drawRopes
  }
  return false;
}

// Reach of a part's effect (world units), shown while it is selected or being placed.
export function effectRange(body) {
  const pl = body.plugin || {};
  return ["magnet", "vortex", "fan", "vacuum", "outlet", "switch", "mousewheel", "scissors"].includes(pl.partType) ? pl.range
    : pl.partType === "tnt" ? pl.radius : 0;
}
