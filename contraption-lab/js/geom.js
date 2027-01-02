export const snap = (v, grid) => Math.round(v / grid) * grid;

// Placement grid (world units) for tray-placed parts — ghost preview and the
// committed position both snap to it.
export const PLACE_GRID = 20;

// Rotation model shared by the play UI (⟲/⟳ buttons, R/[/] keys, the ring
// and the wheel) and the solvability verifier: every placed part's angle sits on an
// absolute 15° grid. Part default angles (parts.js) are themselves on this grid,
// so any angle the verifier's solutions use is reachable by the UI's controls.
export const ROTATE_STEP = Math.PI / 12;
export const snapAngle = (a) => Math.round(a / ROTATE_STEP) * ROTATE_STEP;

export const aabbOverlap = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export const pointInRect = (px, py, r) =>
  px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;

export function fitTransform(worldW, worldH, viewW, viewH) {
  const scale = Math.min(viewW / worldW, viewH / worldH);
  return { scale, ox: (viewW - worldW * scale) / 2, oy: (viewH - worldH * scale) / 2 };
}
export const worldToScreen = (wx, wy, t) => ({ x: wx * t.scale + t.ox, y: wy * t.scale + t.oy });
export const screenToWorld = (sx, sy, t) => ({ x: (sx - t.ox) / t.scale, y: (sy - t.oy) / t.scale });

// Vector reflection of `dir` across a unit `normal` (standard d - 2(d.n)n).
export function reflect(dir, normal) {
  const dot = dir.x * normal.x + dir.y * normal.y;
  return { x: dir.x - 2 * dot * normal.x, y: dir.y - 2 * dot * normal.y };
}

// Nearest intersection of ray (origin + t*dir, t>0) with segment [a,b].
// Returns {t, point, normal} (normal is unit-length, facing against `dir`) or null.
// `dir` need not be unit length — t is in dir-units, only meaningful for ordering
// against other hits computed with the SAME dir (which is how the laser uses it).
export function raySegmentIntersect(origin, dir, a, b) {
  const ex = b.x - a.x, ey = b.y - a.y;
  const denom = dir.x * ey - dir.y * ex;
  if (Math.abs(denom) < 1e-9) return null; // parallel (or degenerate segment)
  const apx = a.x - origin.x, apy = a.y - origin.y;
  const t = (apx * ey - apy * ex) / denom;
  const s = (apx * dir.y - apy * dir.x) / denom;
  if (t <= 1e-6 || s < 0 || s > 1) return null;
  const point = { x: origin.x + dir.x * t, y: origin.y + dir.y * t };
  let nx = -ey, ny = ex; // perpendicular to the segment
  const nlen = Math.hypot(nx, ny) || 1;
  nx /= nlen; ny /= nlen;
  if (nx * dir.x + ny * dir.y > 0) { nx = -nx; ny = -ny; } // face against the incoming ray
  return { t, point, normal: { x: nx, y: ny } };
}

// True if (px,py) lies within `halfAngle` radians of `dirAngle` as seen from
// (ox,oy) — the vacuum's suction cone check (fan uses a plain radius; this adds
// the directional gate on top of the same distance idea).
export function pointInCone(px, py, ox, oy, dirAngle, halfAngle) {
  const dx = px - ox, dy = py - oy;
  if (dx === 0 && dy === 0) return true;
  const angleTo = Math.atan2(dy, dx);
  let diff = angleTo - dirAngle;
  diff = Math.atan2(Math.sin(diff), Math.cos(diff)); // normalize to [-PI, PI]
  return Math.abs(diff) <= halfAngle;
}

// Nearest intersection of ray (origin + t*dir, t>0) with a circle. Returns {t, point} or null.
export function rayCircleIntersect(origin, dir, center, radius) {
  const fx = origin.x - center.x, fy = origin.y - center.y;
  const a = dir.x * dir.x + dir.y * dir.y;
  if (a < 1e-12) return null;
  const b = 2 * (fx * dir.x + fy * dir.y);
  const c = fx * fx + fy * fy - radius * radius;
  const disc = b * b - 4 * a * c;
  if (disc < 0) return null;
  const sq = Math.sqrt(disc);
  const t1 = (-b - sq) / (2 * a), t2 = (-b + sq) / (2 * a);
  const t = t1 > 1e-6 ? t1 : (t2 > 1e-6 ? t2 : null);
  if (t == null) return null;
  return { t, point: { x: origin.x + dir.x * t, y: origin.y + dir.y * t } };
}

// Distance from (px,py) to a convex polygon given by its vertices; 0 inside.
export function distToPolygon(px, py, vs) {
  let inside = true, best = Infinity;
  for (let i = 0; i < vs.length; i++) {
    const a = vs[i], b = vs[(i + 1) % vs.length];
    const ex = b.x - a.x, ey = b.y - a.y, len2 = ex * ex + ey * ey || 1;
    if (ex * (py - a.y) - ey * (px - a.x) < 0) inside = false; // Matter winds clockwise on screen
    const k = Math.max(0, Math.min(1, ((px - a.x) * ex + (py - a.y) * ey) / len2));
    best = Math.min(best, Math.hypot(px - a.x - ex * k, py - a.y - ey * k));
  }
  return inside ? 0 : best;
}
// Same for a whole part (one or more Matter bodies, compound ones included).
export function distToBodies(px, py, bodies) {
  let best = Infinity;
  for (const b of bodies) for (const part of b.parts && b.parts.length > 1 ? b.parts.slice(1) : [b]) {
    best = Math.min(best, distToPolygon(px, py, part.vertices));
  }
  return best;
}
// Index of the part under (or nearest within `slop` of) the point, or -1. `list` is an
// array of body arrays. Among parts the point lies inside, the closest centre wins.
export function pickPart(px, py, list, slop) {
  let idx = -1, best = Infinity;
  list.forEach((bodies, i) => {
    if (!bodies.length) return;
    const d = distToBodies(px, py, bodies);
    if (d > slop) return;
    const score = d * 1000 + Math.hypot(bodies[0].position.x - px, bodies[0].position.y - py);
    if (score < best) { best = score; idx = i; }
  });
  return idx;
}
