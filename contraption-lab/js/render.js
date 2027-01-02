import { fitTransform, worldToScreen } from "./geom.js";
import { resolveSprite, getImage } from "./sprites.js";
import { squashStretch } from "./fx.js";
import { drawPartArt, drawRopes, bodyOwnSize, effectRange, linkColor } from "./part-art.js";
import { drawBackdrop } from "./backdrop.js";
import { WORKSHOP_ONLY, drawWorkshopPart, drawWorkshopShadow, drawWorkshopRopes, drawCord, drawTurnRing } from "./workshop-art.js";
import { cordsOf } from "./power.js";

// Pure helper: compute render-only sprite rotation (NEVER affects physics).
// Returns baseAngle when not running/reduced-motion/no-spin; else baseAngle + spin*time.
export function spinAngle(baseAngle, spin, nowMs, running, reduced) {
  if (!running || reduced || !spin) return baseAngle;
  return baseAngle + spin * (nowMs / 1000);
}

// world-space half-extents of a body for each fit mode
function bodyDrawSize(body, fit) {
  const b = body.bounds, w = b.max.x - b.min.x, h = b.max.y - b.min.y;
  if (fit === "circle") { const d = (body.circleRadius ? body.circleRadius*2 : Math.max(w,h)); return { w:d, h:d }; }
  if (fit === "plank" || fit === "box") return bodyOwnSize(body);
  return { w, h }; // compound: AABB union
}

// Saw: a steel disc with radial teeth, spinning via the same render-only
// spinAngle() helper the conveyor/fan sprites already use — never touches
// the (static) collision body.
function drawSaw(ctx, body, transform, opts = {}) {
  if (!body.plugin || body.plugin.partType !== "saw") return false;
  const t = transform;
  const center = worldToScreen(body.position.x, body.position.y, t);
  const r = (body.plugin.r || 24) * t.scale;
  const angle = spinAngle(body.angle || 0, body.plugin.spin || 8, opts.now, opts.running, opts.reducedMotion);
  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.rotate(angle);
  const grad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
  grad.addColorStop(0, "#eef3f7"); grad.addColorStop(1, "#8b9aab");
  ctx.fillStyle = grad;
  const teeth = 10;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2, a1 = a0 + (Math.PI * 2) / teeth * 0.5;
    ctx.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
    ctx.lineTo(Math.cos(a1) * r * 1.18, Math.sin(a1) * r * 1.18);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2a3340"; ctx.lineWidth = Math.max(1.5, r * 0.08); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2); ctx.fillStyle = "#1c232e"; ctx.fill();
  ctx.restore();
  return true;
}

// Motor: gears-style spinning disc, dimmed/greyed when not currently powered by
// a nearby outlet (pl._powered, set live each tick by the engine) — the
// spinning/dimming pair reads as "on/off" with no HUD text needed.
function drawMotor(ctx, body, transform, opts = {}) {
  if (!body.plugin || body.plugin.partType !== "motor") return false;
  const t = transform;
  const pl = body.plugin;
  const center = worldToScreen(body.position.x, body.position.y, t);
  const r = (pl.radius || 30) * t.scale;
  const angle = spinAngle(body.angle || 0, pl._powered ? (pl.spin || 4) : 0, opts.now, opts.running, opts.reducedMotion);
  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.rotate(angle);
  ctx.globalAlpha = pl._powered ? 1 : 0.45;
  const grad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
  grad.addColorStop(0, "#eef3f7"); grad.addColorStop(1, "#8b9aab");
  ctx.fillStyle = grad;
  const teeth = 8;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2, a1 = a0 + (Math.PI * 2) / teeth * 0.5;
    ctx.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
    ctx.lineTo(Math.cos(a1) * r * 1.12, Math.sin(a1) * r * 1.12);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2a3340"; ctx.lineWidth = Math.max(1.5, r * 0.08); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = pl._powered ? "#ffd45a" : "#1c232e"; ctx.fill();
  ctx.restore();
  return true;
}

// One-way plate: dashed plank (bodies pass through it) with arrows along the plate's own
// +y, the way bodies may travel — matches `velNormal` in engine.js's oneway branch.
function drawOneway(ctx, body, transform) {
  if (!body.plugin || body.plugin.partType !== "oneway") return false;
  const s = transform.scale, c = worldToScreen(body.position.x, body.position.y, transform);
  const { w, h } = bodyOwnSize(body), bw = w * s, bh = Math.max(h * s, 5);
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(body.angle || 0);
  ctx.fillStyle = "rgba(255,212,90,.22)"; ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
  ctx.strokeStyle = "#ffd45a"; ctx.lineWidth = Math.max(1.3, 2.4 * s); ctx.setLineDash([7 * s, 5 * s]);
  ctx.strokeRect(-bw / 2, -bh / 2, bw, bh); ctx.setLineDash([]);
  ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = Math.max(1.5, 4 * s);
  const q = 8 * s;
  for (let x = -bw / 2 + 20 * s; x <= bw / 2 - 18 * s; x += 35 * s) {
    ctx.beginPath(); ctx.moveTo(x - q, -q * 0.6); ctx.lineTo(x, q * 0.7); ctx.lineTo(x + q, -q * 0.6); ctx.stroke();
  }
  ctx.restore();
  return true;
}

// Zipline: the static cable (a plain line between the two stored anchor points,
// drawn once from level data, not a body) plus the basket riding it.
function drawZipline(ctx, body, transform, opts = {}) {
  if (!body.plugin || body.plugin.partType !== "zipline") return false;
  const t = transform;
  const pl = body.plugin;
  const a = worldToScreen(pl.x1, pl.y1, t), b = worldToScreen(pl.x2, pl.y2, t);
  ctx.save();
  ctx.strokeStyle = "#5b6878"; ctx.lineWidth = Math.max(1.5, 2 * t.scale);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.restore();

  const center = worldToScreen(body.position.x, body.position.y, t);
  const bw = 70 * t.scale, bh = 34 * t.scale;
  ctx.save();
  ctx.translate(center.x, center.y);
  const grad = ctx.createLinearGradient(0, -bh / 2, 0, bh / 2);
  grad.addColorStop(0, "#e6b478"); grad.addColorStop(1, "#a86d2c");
  ctx.fillStyle = grad;
  ctx.strokeStyle = "#3a2412"; ctx.lineWidth = Math.max(1.5, bh * 0.1);
  ctx.beginPath();
  ctx.moveTo(-bw / 2, -bh / 2); ctx.lineTo(bw / 2, -bh / 2);
  ctx.lineTo(bw / 2, bh / 2); ctx.lineTo(-bw / 2, bh / 2);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  return true;
}

// Laser: emitter housing (glowing nub) + the beam polyline computed each tick by
// the engine (pl._beamPoints/_blocked, render-only consumption). Beam tints
// success-green while blocked (gate open), warm accent otherwise, so the state
// reads at a glance with no HUD text.
function drawBeam(ctx, body, t, theme, opts = {}) {
  const pl = body.plugin, pulse = opts.reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin((opts.now || 0) / 220);

  if (pl._beamDim && !opts.running && pl._beamDim.length > 1) { // where it will shine once the gates are open
    ctx.save(); ctx.strokeStyle = theme.accent || "#ffd45a"; ctx.globalAlpha = 0.4; ctx.lineWidth = Math.max(1.2, 2 * t.scale); ctx.setLineDash([7 * t.scale, 8 * t.scale]); ctx.beginPath();
    pl._beamDim.forEach((q, i) => { const p = worldToScreen(q.x, q.y, t); if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.stroke(); ctx.restore();
  }
  if (pl._beamPoints && pl._beamPoints.length > 1) {
    ctx.save();
    ctx.strokeStyle = pl._blocked ? theme.goal : (theme.accent || "#ffd45a");
    ctx.globalAlpha = 0.55 + 0.35 * pulse;
    ctx.lineWidth = Math.max(1.5, 2.4 * t.scale);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath();
    const p0 = worldToScreen(pl._beamPoints[0].x, pl._beamPoints[0].y, t);
    ctx.moveTo(p0.x, p0.y);
    for (let i = 1; i < pl._beamPoints.length; i++) {
      const p = worldToScreen(pl._beamPoints[i].x, pl._beamPoints[i].y, t);
      ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    ctx.restore();
  }
}
function drawLaser(ctx, body, transform, theme, opts = {}) {
  if (!body.plugin || body.plugin.partType !== "laser") return false;
  const t = transform, pl = body.plugin, pulse = opts.reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin((opts.now || 0) / 220);
  drawBeam(ctx, body, t, theme, opts);
  const center = worldToScreen(body.position.x, body.position.y, t);
  const s = 13 * t.scale;
  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.rotate(body.angle || pl.angle || 0);
  const grad = ctx.createRadialGradient(0, 0, s * 0.1, 0, 0, s);
  grad.addColorStop(0, "#ffd08a"); grad.addColorStop(1, "#d4561a");
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.rect(-s, -s, s * 2, s * 2); ctx.fill();
  ctx.strokeStyle = "#7a1d12"; ctx.lineWidth = Math.max(1.5, s * 0.16); ctx.stroke();
  ctx.fillStyle = pl._blocked ? theme.goal : "#fff8e6";
  ctx.globalAlpha = 0.8 + 0.2 * pulse;
  ctx.beginPath(); ctx.arc(s * 0.9, 0, s * 0.28, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return true;
}

// Mouse: two-tone body + ear + tail, walk-cycle leg wiggle driven by time
// (render-only — never touches the actual kinematic-walker physics).
function drawMouse(ctx, body, transform, opts = {}) {
  if (!body.plugin || body.plugin.partType !== "mouse") return false;
  const t = transform;
  const center = worldToScreen(body.position.x, body.position.y, t);
  const w = (body.plugin.w || 34) * t.scale, h = (body.plugin.h || 20) * t.scale;
  const dir = body.plugin.dir || 1;
  const now = opts.now || 0;
  const walk = opts.running && !opts.reducedMotion ? Math.sin(now / 90) * 0.35 : 0;
  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.scale(dir, 1);
  // tail
  ctx.strokeStyle = "#8b7a6b"; ctx.lineWidth = Math.max(1.2, h * 0.08); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-w * 0.42, 0); ctx.quadraticCurveTo(-w * 0.75, -h * 0.3, -w * 0.9, 0); ctx.stroke();
  // legs (wiggle)
  ctx.strokeStyle = "#5a4a3c"; ctx.lineWidth = Math.max(1.4, h * 0.14);
  ctx.beginPath(); ctx.moveTo(-w * 0.15, h * 0.4); ctx.lineTo(-w * 0.15 + walk * h, h * 0.65); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w * 0.15, h * 0.4); ctx.lineTo(w * 0.15 - walk * h, h * 0.65); ctx.stroke();
  // body
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, "#c9bcae"); grad.addColorStop(1, "#8b7a6b");
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.ellipse(0, 0, w * 0.42, h * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#3a2f26"; ctx.lineWidth = Math.max(1.2, h * 0.08); ctx.stroke();
  // ear
  ctx.fillStyle = "#d9cfc4"; ctx.strokeStyle = "#3a2f26";
  ctx.beginPath(); ctx.arc(w * 0.28, -h * 0.35, h * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // eye + nose
  ctx.fillStyle = "#1c1512";
  ctx.beginPath(); ctx.arc(w * 0.32, -h * 0.05, h * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(w * 0.44, h * 0.02, h * 0.09, 0, Math.PI * 2); ctx.fillStyle = "#c0504a"; ctx.fill();
  ctx.restore();
  return true;
}

// Cannon: barrel + carriage rotated to its facing angle; recoils/flashes on
// fire (reads pl._spent), then renders an emptied dark barrel afterward.
function drawCannon(ctx, body, transform, opts = {}) {
  if (!body.plugin || body.plugin.partType !== "cannon") return false;
  const t = transform;
  const pl = body.plugin;
  const center = worldToScreen(body.position.x, body.position.y, t);
  const w = 64 * t.scale, h = 30 * t.scale;
  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.rotate(body.angle || pl.angle || 0);
  // carriage
  ctx.fillStyle = "#5e3c18"; ctx.strokeStyle = "#3a2412"; ctx.lineWidth = Math.max(1.5, h * 0.1);
  ctx.beginPath(); ctx.ellipse(-w * 0.15, h * 0.32, w * 0.22, h * 0.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // barrel
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  if (pl._spent) { grad.addColorStop(0, "#3a4452"); grad.addColorStop(1, "#1b222d"); }
  else { grad.addColorStop(0, "#8b9aab"); grad.addColorStop(1, "#3a4452"); }
  ctx.fillStyle = grad;
  const r = Math.min(6, h * 0.3);
  ctx.beginPath();
  ctx.moveTo(-w / 2 + r, -h / 2); ctx.lineTo(w / 2 - r, -h / 2);
  ctx.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  ctx.lineTo(w / 2, h / 2 - r); ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  ctx.lineTo(-w / 2 + r, h / 2); ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  ctx.lineTo(-w / 2, -h / 2 + r); ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#1b222d"; ctx.lineWidth = Math.max(1.5, h * 0.1); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(w / 2 - h * 0.12, 0, h * 0.16, h * 0.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = pl._spent ? "#0e1218" : "#11161f"; ctx.fill();
  ctx.restore();
  return true;
}

// Vacuum: housing + a faint translucent cone overlay showing the suction area
// (static per-frame alpha — reads clearly without extra animation budget).
function drawCone(ctx, body, t, theme) {
  const pl = body.plugin, c = worldToScreen(body.position.x, body.position.y, t), half = pl.coneAngle || Math.PI / 3;
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate((body.angle || pl.angle || 0) - Math.PI / 2);
  ctx.fillStyle = theme.accent || "#9ad6ff"; ctx.globalAlpha = 0.12;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, (pl.range || 220) * t.scale, -half, half); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawVacuum(ctx, body, transform, theme, opts = {}) {
  if (!body.plugin || body.plugin.partType !== "vacuum") return false;
  const t = transform;
  const pl = body.plugin;
  const center = worldToScreen(body.position.x, body.position.y, t);
  const r = 26 * t.scale;
  drawCone(ctx, body, t, theme);
  ctx.save();
  ctx.translate(center.x, center.y);
  // housing
  const grad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
  grad.addColorStop(0, "#eef3f7"); grad.addColorStop(1, "#697686");
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#2a3340"; ctx.lineWidth = Math.max(1.5, r * 0.1); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2); ctx.fillStyle = "#1c232e"; ctx.fill();
  ctx.restore();
  return true;
}

function drawSprite(ctx, body, spr, transform, opts = {}) {
  const img = getImage(spr.src); if (!img) return false;
  const t = transform;
  const center = worldToScreen(body.position.x, body.position.y, t);
  let { w, h } = bodyDrawSize(body, spr.fit);
  w *= spr.scale * (1 + spr.overflow); h *= spr.scale * (1 + spr.overflow);
  let sw = w * t.scale, sh = h * t.scale;
  ctx.save();
  ctx.translate(center.x, center.y);
  const angle = spinAngle(body.angle || 0, spr.spin, opts.now, opts.running, opts.reducedMotion);
  ctx.rotate(angle);
  // Render-only squash & stretch (e.g. the ball deforms with speed). Applied as a
  // canvas scale around the body center — never touches the collision shape.
  if (opts.squash) { ctx.scale(opts.squash.sx, opts.squash.sy); }

  ctx.drawImage(img, -sw/2, -sh/2, sw, sh);
  // Hit-flash: brief white wash on hard impact (uses the sprite as a mask).
  if (opts.flash > 0) {
    ctx.globalAlpha = opts.flash * 0.7;
    ctx.globalCompositeOperation = "lighter";
    ctx.drawImage(img, -sw/2, -sh/2, sw, sh);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
  ctx.restore();
  return true;
}

// The big machines: a quiet numbered frame per stage, and a wire from each button or lamp to
// the gate it opens. Both light up as the chain gets that far.
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawStages(ctx, state, t, theme, opts) {
  const stages = state.level && state.level.stages; if (!stages) return;
  const px = opts.dpr || 1, done = state.stageDone || [], view = opts.stageView || {};
  ctx.save();
  ctx.font = `600 ${13 * px}px ui-rounded, system-ui, sans-serif`; ctx.textBaseline = "middle";
  stages.forEach((s, i) => {
    const a = worldToScreen(s.x - s.w / 2 - 18, s.y - s.h / 2 - 18, t), w = (s.w + 36) * t.scale, h = (s.h + 36) * t.scale;
    const hot = (view.active || []).includes(i), col = i === view.stopped ? "#ff6b5e" : done[i] ? theme.goal : hot ? theme.accent : theme.ink;
    ctx.globalAlpha = hot || i === view.stopped ? 0.8 : done[i] ? 0.5 : 0.22;
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, (hot ? 2 : 1.4) * px);
    ctx.setLineDash(hot || done[i] ? [] : [6 * px, 6 * px]);
    roundRectPath(ctx, a.x, a.y, w, h, Math.min(14 * t.scale + 4, w / 4)); ctx.stroke(); ctx.setLineDash([]);
    const r = 11 * px, room = w - r * 2 - 14 * px, cx = a.x + r + 3 * px, cy = a.y; // on the frame's top edge, clear of the parts
    ctx.globalAlpha = hot || done[i] || i === view.stopped ? 1 : 0.75;
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = theme.bg; ctx.textAlign = "center"; ctx.fillText(done[i] ? "✓" : String(i + 1), cx, cy + px);
    ctx.textAlign = "left"; const tw = ctx.measureText(s.name).width;
    if (tw < room) { ctx.fillStyle = theme.bg; ctx.fillRect(cx + r, cy - 9 * px, tw + 10 * px, 18 * px); ctx.fillStyle = col; ctx.fillText(s.name, cx + r + 5 * px, cy + px); }
  });
  const gates = (state.bodies || []).filter(b => b.plugin && b.plugin.partType === "gate");
  for (const b of state.bodies || []) {
    const pl = b.plugin || {}; if (pl.partType !== "button" && pl.partType !== "laser" && pl.partType !== "solar") continue;
    for (const g of gates) {
      if (g.plugin.id !== pl.gate) continue;
      const p = worldToScreen(b.position.x, b.position.y + 8, t), q = worldToScreen(g.plugin._solidX, g.plugin._solidY, t), on = g.plugin._retracted;
      const sag = Math.min(120 * t.scale, Math.hypot(q.x - p.x, q.y - p.y) * 0.18);
      ctx.globalAlpha = on ? 0.75 : 0.28; ctx.strokeStyle = linkColor(pl.gate); ctx.lineWidth = Math.max(1, 2.4 * t.scale); ctx.lineCap = "round";
      ctx.setLineDash(on ? [10 * t.scale, 8 * t.scale] : []); ctx.lineDashOffset = on && !opts.reducedMotion ? -(opts.now || 0) * 0.06 * t.scale : 0;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo((p.x + q.x) / 2, Math.max(p.y, q.y) + sag, q.x, q.y); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  ctx.restore();
}

// Size the backing store to the element × dpr and return the letterbox transform for
// the level's world (`world` = level.world {w,h}).
export function resizeCanvas(canvas, world) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  canvas.width = Math.round(cw * dpr);
  canvas.height = Math.round(ch * dpr);
  const transform = fitTransform(world.w, world.h, canvas.width, canvas.height);
  return { transform, dpr };
}

// Selection ring around a placed part's bodies (play-mode select → rotate/delete).
// A dashed outline that follows the part, marching so it reads as "active".
function drawSelection(ctx, bodies, t, theme, opts) {
  if (!bodies || !bodies.length) return;
  ctx.save();
  ctx.strokeStyle = theme.accent || "#ffd166";
  ctx.lineWidth = Math.max(1.5, 2.5 * t.scale);
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = opts.reducedMotion ? 0 : -(opts.now || 0) / 40;
  const pad = 9;
  for (const b of bodies) {
    if (b.plugin && b.plugin.partType === "rope" && bodies.length > 1 && !b.isStatic) continue;
    const c = worldToScreen(b.position.x, b.position.y, t);
    ctx.save(); ctx.translate(c.x, c.y);
    ctx.beginPath();
    if (b.circleRadius) ctx.arc(0, 0, (b.circleRadius + pad) * t.scale, 0, Math.PI * 2);
    else if (b.vertices.length === 4 && b.parts.length === 1) {
      const { w, h } = bodyOwnSize(b);
      ctx.rotate(b.angle || 0); ctx.rect(-(w / 2 + pad) * t.scale, -(h / 2 + pad) * t.scale, (w + 2 * pad) * t.scale, (h + 2 * pad) * t.scale);
    } else ctx.rect((b.bounds.min.x - b.position.x - pad) * t.scale, (b.bounds.min.y - b.position.y - pad) * t.scale, (b.bounds.max.x - b.bounds.min.x + 2 * pad) * t.scale, (b.bounds.max.y - b.bounds.min.y + 2 * pad) * t.scale);
    if (theme.fill) { ctx.fillStyle = theme.fill; ctx.fill(); } ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

// Goal target: a soft pulsing fill + a static dashed frame (marching-ants dash
// offset only — the frame itself never rotates, so it always reads as the win
// RECTANGLE, never as a stray rotating diamond) with a centered bullseye ring
// sized to the zone. Brightens with dwell progress so "where do I get the
// ball" reads instantly and the near-win moment is legible. Pure-visual; this
// fully replaces the old separate goal-sprite body (a trophy PNG that had its
// own fixed 110x110 footprint, mismatched against the level's actual zone
// size — the "cup inside an odd frame" look).
function drawGoal(ctx, z, t, theme, opts) {
  const p = worldToScreen(z.x, z.y, t);
  const w = z.w * t.scale, h = z.h * t.scale;
  const cx = p.x + w / 2, cy = p.y + h / 2;
  const now = opts.now || 0;
  const pulse = opts.reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(now / 480);
  const dwell = opts.dwell || 0; // 0..1 progress toward the dwell win

  ctx.save();
  // soft glow fill (stronger as the ball dwells in-zone)
  const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, Math.max(w, h) * 0.7);
  const glowA = 0.10 + 0.22 * pulse + 0.30 * dwell;
  grad.addColorStop(0, withAlpha(theme.goal, glowA));
  grad.addColorStop(1, withAlpha(theme.goal, 0));
  ctx.fillStyle = grad;
  ctx.fillRect(p.x - w * 0.3, p.y - h * 0.3, w * 1.6, h * 1.6);

  ctx.translate(cx, cy);

  // static dashed frame (dash pattern marches, the rectangle itself holds still)
  ctx.strokeStyle = theme.goal;
  ctx.lineWidth = 2 + 1.5 * dwell;
  ctx.setLineDash([12, 9]);
  ctx.lineDashOffset = opts.reducedMotion ? 0 : -now / 60;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.setLineDash([]);

  // centered bullseye: two concentric rings + a core dot, radius tied to the
  // zone's own size so it always reads as "land in the middle of THIS zone".
  const ringR = Math.min(w, h) * 0.32;
  ctx.lineWidth = 2 + 1.5 * dwell;
  ctx.globalAlpha = 0.55 + 0.35 * pulse + 0.1 * dwell;
  ctx.beginPath(); ctx.arc(0, 0, ringR, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, ringR * 0.6, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 0.85 + 0.15 * dwell;
  ctx.fillStyle = theme.goal;
  ctx.beginPath(); ctx.arc(0, 0, ringR * 0.16 + ringR * 0.1 * dwell, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
}

// Parse a CSS color token to {r,g,b}; supports #rgb/#rrggbb and rgb()/rgba().
// Falls back to mid-grey so a malformed token never throws in the render loop.
function parseColor(c) {
  if (!c) return { r: 128, g: 128, b: 128 };
  c = c.trim();
  if (c[0] === "#") {
    let hex = c.slice(1);
    if (hex.length === 3) hex = hex.split("").map(x => x + x).join("");
    const n = parseInt(hex, 16);
    if (!isFinite(n)) return { r: 128, g: 128, b: 128 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (m) { const [r, g, b] = m[1].split(",").map(s => parseInt(s, 10)); return { r: r || 0, g: g || 0, b: b || 0 }; }
  return { r: 128, g: 128, b: 128 };
}
function withAlpha(c, a) {
  const { r, g, b } = parseColor(c);
  const al = Number.isFinite(a) ? Math.max(0, Math.min(1, a)) : 0; // never emit NaN
  return `rgba(${r},${g},${b},${al})`;
}
// Drop shadow: the part's own outline, offset — so it follows the real shape.
function drawBodyShadow(ctx, body, t, themeId, opts) {
  if (themeId === "toy") { drawWorkshopShadow(ctx, body, t, opts); return; }
  const d = 5 * t.scale;
  ctx.fillStyle = "rgba(0,0,0,.2)";
  for (const part of body.parts && body.parts.length > 1 ? body.parts.slice(1) : [body]) {
    ctx.beginPath();
    part.vertices.forEach((v, i) => { const p = worldToScreen(v.x, v.y, t); i ? ctx.lineTo(p.x + d, p.y + d * 1.4) : ctx.moveTo(p.x + d, p.y + d * 1.4); });
    ctx.closePath(); ctx.fill();
  }
}

// Dashed circle: how far a magnet, fan, charge… reaches.
function drawRange(ctx, body, t, theme) {
  const range = effectRange(body); if (!range) return;
  const c = worldToScreen(body.position.x, body.position.y, t);
  ctx.save();
  ctx.beginPath(); ctx.arc(c.x, c.y, range * t.scale, 0, Math.PI * 2);
  ctx.fillStyle = withAlpha(theme.accent, 0.07); ctx.fill();
  ctx.setLineDash([3, 7]); ctx.lineWidth = 1.5; ctx.strokeStyle = withAlpha(theme.accent, 0.75); ctx.stroke();
  ctx.restore();
}

// Where the ball went on the last try: a faint dotted line with a cross at the end.
function drawTrail(ctx, trail, t, theme) {
  if (!trail || trail.length < 2) return;
  ctx.save();
  ctx.fillStyle = theme.ink; ctx.strokeStyle = theme.accent;
  const r = Math.max(1.3, 3.4 * t.scale);
  trail.forEach((q, i) => {
    const p = worldToScreen(q.x, q.y, t);
    ctx.globalAlpha = 0.18 + 0.4 * (i / trail.length);
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
  });
  const e = worldToScreen(trail[trail.length - 1].x, Math.min(trail[trail.length - 1].y, 704), t), k = Math.max(4, 11 * t.scale);
  ctx.globalAlpha = 0.9; ctx.lineWidth = Math.max(1.6, 4 * t.scale); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(e.x - k, e.y - k); ctx.lineTo(e.x + k, e.y + k); ctx.moveTo(e.x + k, e.y - k); ctx.lineTo(e.x - k, e.y + k); ctx.stroke();
  ctx.restore();
}

// One part, whichever routine owns it. Returns false if only the plain outline is left.
function drawPart(ctx, body, t, theme, o) {
  const pl = body.plugin || {};
  if (pl.cord && !pl._powered) o = { ...o, running: false, off: true };
  // The newest parts have one drawing, used in every look.
  if (o.themeId !== "toy" && (WORKSHOP_ONLY.has(pl.partType) || pl.wall || pl.steel || pl.glass)) return drawWorkshopPart(ctx, body, t, o);
  if (o.themeId === "toy" && body.plugin) {
    if (body.plugin.partType === "laser") drawBeam(ctx, body, t, theme, o);
    if (body.plugin.partType === "vacuum") drawCone(ctx, body, t, theme);
    if (drawWorkshopPart(ctx, body, t, o)) return true;
  }
  if (drawPartArt(ctx, body, t, o) || drawSaw(ctx, body, t, o) || drawOneway(ctx, body, t) || drawZipline(ctx, body, t, o)
    || drawLaser(ctx, body, t, theme, o) || drawMouse(ctx, body, t, o) || drawMotor(ctx, body, t, o)
    || drawCannon(ctx, body, t, o) || drawVacuum(ctx, body, t, theme, o)) return true;
  const spr = resolveSprite(body.plugin && body.plugin.partType, o.themeId);
  return !!(spr && drawSprite(ctx, body, spr, t, o));
}

export function drawWorld(ctx, state, transform, theme, opts = {}) {
  const t = transform;
  const fx = opts.fx || null;
  const shake = fx ? fx.shakeOffset(22) : { x: 0, y: 0, angle: 0 };

  // Steady themed room (does NOT shake).
  if (opts.loupe) { ctx.fillStyle = theme.bg; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); } // magnifier: plain ground
  else drawBackdrop(ctx, theme, opts.themeId, t, state.level && state.level.world);

  ctx.save();
  // Everything below the chrome shakes together (camera trauma). Rotate/translate
  // around the canvas center so the shake reads as a camera kick, not a slide.
  if (shake.x || shake.y || shake.angle) {
    const cw = ctx.canvas.width, ch = ctx.canvas.height;
    ctx.translate(cw / 2 + shake.x, ch / 2 + shake.y);
    ctx.rotate(shake.angle);
    ctx.translate(-cw / 2, -ch / 2);
  }

  drawStages(ctx, state, t, theme, opts);
  // goal zone (animated target)
  if (state.goalZone) drawGoal(ctx, state.goalZone, t, theme, opts);
  if (opts.trail) drawTrail(ctx, opts.trail, t, theme);

  // Skip what is outside the picture (the big machines have hundreds of bodies). Parts that
  // draw far beyond their own body are always drawn.
  const far = 160, v0 = { x: -t.ox / t.scale - far, y: -t.oy / t.scale - far }, v1 = { x: (ctx.canvas.width - t.ox) / t.scale + far, y: (ctx.canvas.height - t.oy) / t.scale + far };
  const inView = (b) => ["laser", "zipline", "vacuum", "motor", "gate", "pulley", "lamp", "jack", "tap", "lens", "train", "firetruck"].includes(b.plugin && b.plugin.partType)
    || (b.bounds.max.x > v0.x && b.bounds.min.x < v1.x && b.bounds.max.y > v0.y && b.bounds.min.y < v1.y);
  const shown = (state.bodies || []).filter(b => inView(b) && !b.plugin?._inside).sort((a, b) => !!b.plugin?._held - !!a.plugin?._held); // a ball goes into a cannon behind its rim

  // soft shadows first (so they sit under every body)
  for (const body of shown) {
    if (body.plugin && body.plugin.partType === "boundary") continue;
    if (body.plugin && ["goal", "rope", "gate", "portal", "vortex", "oneway"].includes(body.plugin.partType)) continue;
    drawBodyShadow(ctx, body, t, opts.themeId, { now: opts.now, running: opts.running, reducedMotion: opts.reducedMotion });
  }

  (opts.themeId === "toy" ? drawWorkshopRopes : drawRopes)(ctx, state.bodies, t);

  // bodies
  const isBall = (b) => b.plugin && b.plugin.partType === "ball" && !b.plugin._held; // drawn last, so nothing placed over it hides it
  for (const body of [...shown.filter(b => !isBall(b)), ...shown.filter(isBall)]) {
    if (body.plugin && body.plugin.partType === "boundary") continue;
    // The goal body is a sensor-only marker; drawGoal() above already drew the
    // zone's bullseye sized to the real win rectangle — never draw the old
    // fixed-size trophy sprite/vector shape on top of it.
    if (body.plugin && body.plugin.partType === "goal") continue;
    const bodyOpts = bodyFxOpts(body, fx, opts);
    if (drawPart(ctx, body, t, theme, bodyOpts)) continue;
    const parts = body.parts && body.parts.length > 1 ? body.parts.slice(1) : [body];
    ctx.fillStyle = body.isStatic ? theme.fixedFill : theme.partFill;
    ctx.strokeStyle = theme.partStroke; ctx.lineWidth = 2;
    for (const part of parts) {
      const vs = part.vertices;
      ctx.beginPath();
      const p0 = worldToScreen(vs[0].x, vs[0].y, t); ctx.moveTo(p0.x, p0.y);
      for (let i=1;i<vs.length;i++){ const p = worldToScreen(vs[i].x, vs[i].y, t); ctx.lineTo(p.x,p.y); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // vector hit-flash overlay
    if (bodyOpts.flash > 0) {
      ctx.save(); ctx.globalAlpha = bodyOpts.flash * 0.6; ctx.fillStyle = "#fff";
      for (const part of parts) {
        const vs = part.vertices; ctx.beginPath();
        const p0 = worldToScreen(vs[0].x, vs[0].y, t); ctx.moveTo(p0.x, p0.y);
        for (let i=1;i<vs.length;i++){ const p = worldToScreen(vs[i].x, vs[i].y, t); ctx.lineTo(p.x,p.y); }
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }

  // Cords and plugs, also to or from the part that is being placed.
  for (const c of cordsOf([...(state.bodies || []), ...(opts.ghost ? opts.ghost.bodies : [])], !state.strict)) drawCord(ctx, c, t, opts);

  // selection ring (build mode: the tapped placed part, target of ⟲ ✕ ⟳ / R keys)
  if (opts.selectedBodies) { opts.selectedBodies.forEach(b => drawRange(ctx, b, t, theme)); drawSelection(ctx, opts.selectedBodies, t, theme, opts); }
  for (const b of opts.blocked || []) drawSelection(ctx, [b], t, { accent: "#ff4d4d", fill: "rgba(217,45,32,.3)" }, opts); // in the way of something
  if (opts.ring) drawTurnRing(ctx, opts.ring, t, theme.accent || "#ffd166");

  // particles (impacts, explosions, confetti) ride above the bodies
  if (fx) fx.drawParticles(ctx, t);

  // see-through parts: the one being placed, and the spot a hint points at
  for (const g of [...(opts.hints || []), opts.ghost]) {
    if (!g) continue;
    const isHint = g !== opts.ghost;
    const beat = isHint && !opts.reducedMotion ? 0.5 + 0.5 * Math.sin((opts.now || 0) / 260) : 1;
    ctx.globalAlpha = isHint ? 0.5 + 0.3 * beat : 0.7;
    g.bodies.forEach(b => drawRange(ctx, b, t, theme));
    if (g.bodies[0].plugin.partType === "rope") (opts.themeId === "toy" ? drawWorkshopRopes : drawRopes)(ctx, g.bodies, t);
    for (const b of g.bodies) drawGhostPart(ctx, b, t, theme, opts, ctx.globalAlpha);
    ctx.globalAlpha = 1;
    drawSelection(ctx, g.bodies, t, g.valid === false ? { accent: "#ff4d4d", fill: "rgba(217,45,32,.3)" } : { accent: isHint ? theme.goal : theme.accent }, opts);
  }
  if (opts.ghost && opts.ghost.valid !== true) drawBadge(ctx, opts.ghost.bodies, t, opts, opts.ghost.valid === "turn");
  for (const bodies of opts.blockedParts || []) drawBadge(ctx, bodies, t, opts, false);
  ctx.restore();
}

// "Not here": a red disc with a cross on the part that has no room.
// Above the part, and well above the finger that holds it. `turn`: it would fit if it were turned.
function drawBadge(ctx, bodies, t, opts, turn) {
  const dpr = opts.dpr || 1, r = Math.max(15 * dpr, 16 * t.scale), k = r * 0.42, f = opts.focus;
  const x0 = Math.min(...bodies.map(b => b.bounds.min.x)), x1 = Math.max(...bodies.map(b => b.bounds.max.x)), c = worldToScreen((x0 + x1) / 2, Math.min(...bodies.map(b => b.bounds.min.y)), t);
  c.y -= r * 0.7; if (f) c.y = Math.min(c.y, worldToScreen(f.x, f.y, t).y - 62 * dpr);
  c.y = Math.max(c.y, r * 1.2);
  ctx.save(); ctx.translate(c.x, c.y); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = turn ? "#e08a00" : "#d92d20"; ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = r * 0.22; ctx.lineCap = "round"; ctx.stroke();
  if (turn) { ctx.beginPath(); ctx.arc(0, 0, k * 1.15, -0.4, Math.PI * 1.35); ctx.moveTo(k * 1.06 - k * 0.75, -k * 0.5); ctx.lineTo(k * 1.06, -k * 0.45); ctx.lineTo(k * 1.15, -k * 1.2); ctx.stroke(); ctx.restore(); return; }
  ctx.beginPath(); ctx.moveTo(-k, -k); ctx.lineTo(k, k); ctx.moveTo(k, -k); ctx.lineTo(-k, k); ctx.stroke(); ctx.restore();
}

// The part routines set their own alpha, so ghosts are painted on a scratch canvas and
// stamped once at the wanted strength.
let _scratch = null;
function drawGhostPart(ctx, body, t, theme, opts, alpha) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  if (!_scratch || _scratch.width !== w || _scratch.height !== h) _scratch = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const g = _scratch.getContext("2d");
  g.clearRect(0, 0, w, h);
  if (!drawPart(g, body, t, theme, { ...opts, running: false, flash: 0, squash: null })) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(_scratch, 0, 0); ctx.restore();
}

// Per-body fx options: flash level (from collision) + ball squash-stretch by speed.
function bodyFxOpts(body, fx, opts) {
  const o = { themeId: opts.themeId, now: opts.now, running: opts.running, reducedMotion: opts.reducedMotion, flash: 0, squash: null };
  if (!fx) return o;
  o.flash = fx.flashLevel(body.id);
  if (opts.running && !opts.reducedMotion && body.plugin && body.plugin.partType === "ball" && body.velocity) {
    const sp = Math.hypot(body.velocity.x, body.velocity.y);
    if (sp > 4) o.squash = squashStretch(sp, 25, 0.16);
  }
  return o;
}
