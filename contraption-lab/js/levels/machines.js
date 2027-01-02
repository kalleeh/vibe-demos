// The big machines: levels put together from the stages in stages.js. Stages run in
// order (button → gate of the next one) and the ball comes last. Names in a nested list run
// side by side: one button starts both, and the next stage waits for both. `rows` lists stage
// numbers per row, top to bottom; a row written with "<" is mirrored, so the action snakes
// back. `side` lists stages that stand on top of each other in a column of their own.
import { stage } from "./stages.js";

const snap20 = (v) => Math.round(v / 20) * 20;
const PAD = 40, GAP = 50;

export function machine(id, title, goalText, { order: plan0, rows, side = null, spares = {}, limit = 60000 }) {
  const order = [], group = [];                       // group[n] = first stage of the step that stage n belongs to
  for (const step of plan0) { const from = order.length; for (const name of [step].flat()) { order.push(name); group.push(from); } }
  const before = (n) => order.map((_, k) => k).filter(k => k < group[n] && group[k] === group[group[n] - 1]).map(k => `g${k + 1}`);
  const last = order.length - 1, size = order.map(n => stage(n, "a", "b"));
  const plan = rows.map(r => ({ flip: r.startsWith("<"), ids: r.replace("<", "").trim().split(/\s+/).map(n => n - 1) }));
  const rowW = plan.map(r => r.ids.reduce((t, n) => t + size[n].w, 0) + GAP * (r.ids.length - 1));
  const rowH = plan.map(r => Math.max(...r.ids.map(n => size[n].h)));
  const sideIds = side ? side.ids.map(n => n - 1) : [], sideW = side ? Math.max(...sideIds.map(n => size[n].w)) + GAP : 0;
  const sideH = sideIds.reduce((t, n) => t + size[n].h + GAP, -GAP);
  const needW = Math.max(...rowW) + sideW + PAD * 2, needH = Math.max(rowH.reduce((a, b) => a + b, 0) + GAP * (rowH.length - 1), sideH) + PAD * 2;
  const w = Math.ceil(Math.max(needW, needH * 16 / 9) / 80) * 80, h = w * 9 / 16;   // the field is always 16:9
  const at = {}, spareY = (h - needH) / (rows.length + 1);
  const x0 = side && !side.right ? sideW : 0, innerW = w - sideW;
  let y = PAD + spareY;
  plan.forEach((r, k) => {
    const extra = (innerW - PAD * 2 - rowW[k]) / r.ids.length;
    let x = x0 + PAD + extra / 2;
    for (const n of r.flip ? [...r.ids].reverse() : r.ids) { at[n] = [snap20(x), snap20(y + (rowH[k] - size[n].h) / 2), r.flip]; x += size[n].w + GAP + extra; }
    y += rowH[k] + GAP + spareY;
  });
  let sy = (h - sideH) / 2;
  for (const n of sideIds) { at[n] = [snap20(side.right ? w - PAD - size[n].w : PAD), snap20(sy), !!side.flip?.includes(n + 1)]; sy += size[n].h + GAP; }

  const fixed = [], start = [], stages = [], counts = {}, solve = [];
  let zone = null;
  order.forEach((name, n) => {
    const s = stage(name, n ? before(n) : null, `g${n + 1}`, ...at[n]);
    for (const p of s.fixed) {
      if (p.type === "gate" && !n) continue;                         // the first stage starts by itself
      if (p.type === "button" && n === last) { zone = { x: p.x, y: p.y - 34, w: 110, h: 90 }; continue; }
      fixed.push(p);
    }
    for (const p of s.start) start.push(p.type === "ball" && n === last ? { ...p, tag: "ball" } : p);
    for (const p of s.solve) { solve.push({ type: p.type, x: p.x, y: p.y, angle: p.angle }); counts[p.type] = (counts[p.type] || 0) + 1; }
    stages.push({ name: s.name, kind: name, x: s.x, y: s.y, w: s.w, h: s.h, after: group[n], when: n === last ? { goal: true } : { gate: `g${n + 1}` },
      hint: { text: s.hint, parts: s.solve.map(p => ({ type: p.type, x: p.x, y: p.y, ...(p.angle != null ? { angle: p.angle } : {}) })) } });
  });
  fixed.push({ type: "goal", x: zone.x, y: zone.y, w: 90, h: 90 });
  const par = solve.length;
  for (const [t, c] of Object.entries(spares)) counts[t] = (counts[t] || 0) + c;
  const inventory = Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)).map(([type, count]) => ({ type, count })); // not in solving order
  return { schema: 1, rules: 2, id, title, author: "official", patient: true, limit, world: { w, h, gravity: 1 },
    goal: { type: "dwell", object: "ball", zone, ms: 400 }, fixed, start, inventory, par: { parts: par }, goalText, stages,
    hint: { text: stages[0].hint.text, part: stages[0].hint.parts[0] } };
}

export const MACHINES = [
  machine("machine-06", "Wake the Mouse", "Three stages in a row. Each one needs a part to start the next.",
    { order: ["dominoes", "mouse", "belt"], rows: ["1 2", "<3"] }),
  machine("machine-08", "Ring the Bell", "Light, weight, bounce: fix all three stages.",
    { order: ["laser", "seesaw", "trampoline"], rows: ["1 2 3"] }),
  machine("machine-09", "Snip Snap", "Cut the rope, clear the door, catch the ball.",
    { order: ["rope", "saw", "magnet"], rows: ["1 2", "<3"] }),
  machine("machine-11", "Short Fuse", "Four stages, and one of them explodes. One part is left over.",
    { order: ["dominoes", "tnt", "motor", "booster"], rows: ["1 2", "<3 4"], spares: { ramp: 1 } }),
  machine("machine-12", "Up the Tower", "Four stages, from the bottom lamp to the top shelf. One part is left over.",
    { order: ["laser", "balloon", "candle", "fan"], rows: ["1 2", "<3 4"], spares: { trampoline: 1 } }),
  machine("machine-13", "No Way In", "The last room has no door. One part is left over.",
    { order: ["mouse", "belt", "portals"], rows: ["1 2", "3"], spares: { bumper: 1 } }),
  machine("machine-14", "High Shelf", "Stages 2 and 3 run side by side. One part is left over.",
    { order: ["dominoes", ["rope", "cannon"], "mouse2", "toaster"], rows: ["1 2", "<4 5"], side: { ids: [3], right: true }, spares: { ramp: 1 } }),
  machine("machine-15", "Balloon Post", "Stages 3 and 4 run side by side. Two parts are left over.",
    { order: ["tnt2", "balloon", ["umbrella", "jack"], "trampoline"], rows: ["1 2 3", "<4 5"], spares: { magnet: 1, conveyor: 1 } }),
  machine("machine-16", "Night Shift", "The ball waits for two stages at once. Two parts are left over.",
    { order: ["dominoes2", "clock", ["rope", "saw"], "magnet"], rows: ["1 2", "<3 4 5"], spares: { ramp: 1, fan: 1 } }),
  machine("machine-17", "Cable Car", "Seven stages. The ball leaves by zipline. Two parts are left over.",
    { order: ["mouse", "tnt", "belt", ["rope", "laser"], "switch", "zipline"], rows: ["1 2 3", "<5 4 6", "7"], spares: { bumper: 1, weight: 1 } }),
  machine("machine-18", "The Works", "Eight stages. Two parts are left over.",
    { order: ["dominoes", "rope", ["motor", "water"], "cat", "tnt", "saw", "bumper"], rows: ["1 2 3", "<4 5 6", "7 8"], spares: { mirror: 1, trampoline: 1 } }),
  machine("machine-19", "Round the Corner", "Seven stages and nine missing parts. Two more are left over.",
    { order: ["laser2", "lens", ["pulley", "tnt"], "portals", "cannon", "trampoline"], rows: ["1 2 4", "3 5", "<7"], side: { ids: [6], right: true }, spares: { magnet: 1, ramp: 1 } }),
  machine("machine-20", "The Grand Machine", "Twelve stages, from the first domino to the last ride. Two parts are left over.",
    { order: ["dominoes2", "cat", "rope", ["laser", "jack"], "tnt", "balloon", "car", "cannon", "pulley", "mousewheel", "zipline"],
      rows: ["1 2 3 4", "<5 6 7 8", "<11 12"], side: { ids: [9, 10], right: true, flip: [10] }, spares: { ramp: 1, bumper: 1 }, limit: 120000 }),
];

// A level with just one of these stages, for the Lab: no stage bar, and the stage's own hint.
export function solo(id, title, goalText, kind, exit = false) { // `exit`: the ball waits below for this stage
  const { stages, ...level } = machine(id, title, goalText, { order: exit ? [kind, "exit"] : [kind], rows: exit ? ["1", "2"] : ["1"], limit: 30000 });
  return level;
}
