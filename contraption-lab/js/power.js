// Who is plugged into what. A machine that needs power has a cord with a plug; the plug goes
// into the nearest free outlet that the cord reaches. One outlet takes one plug.
export const needsPower = (b) => !!b.plugin && (["motor", "lamp", "toaster"].includes(b.plugin.partType) || !!b.plugin.cord);
const isOutlet = (b) => b.plugin && ["outlet", "switch", "mousewheel"].includes(b.plugin.partType);

// A switch gives power only once it has been pressed, a mouse wheel while a mouse runs in it.
export const isLive = (outlet) => !!outlet && (outlet.plugin.partType === "outlet" || outlet.plugin._on);

// [{ machine, outlet, near }] for every machine with a cord: `outlet` is the one it is plugged
// into, or null; `near` is the closest outlet that is just out of reach, so the cord can point
// at it. `shared`: levels with the old rules let one outlet feed everything in its range.
export function cordsOf(bodies, shared = false) {
  const outlets = bodies.filter(isOutlet), cords = bodies.filter(needsPower).map(machine => ({ machine, outlet: null, near: null }));
  const pairs = [];
  for (const c of cords) for (const o of outlets) pairs.push({ c, o, d: Math.hypot(o.position.x - c.machine.position.x, o.position.y - c.machine.position.y) });
  pairs.sort((a, b) => a.d - b.d);
  const taken = new Set();
  for (const { c, o, d } of pairs) {
    if (c.outlet || (!shared && taken.has(o))) continue;
    if (d < (o.plugin.range || 220)) { c.outlet = o; taken.add(o); }
    else if (!c.near && d < 480) c.near = o;
  }
  return cords;
}
