// One hand at a time. Small children rest a palm on the screen while a finger drags: as long
// as something is held, every other touch is ignored, wherever it lands, until it is lifted.
// A very large contact is a palm and is ignored from the start. Also keeps iOS from selecting
// text, or showing its magnifier and Copy menu, when a finger rests on the game.
const PALM_PX = 90; // a fingertip is reported as roughly 20-50 wide
const TYPING = "input, textarea, select, [contenteditable]";
const typing = (e) => !!e.target?.closest?.(TYPING);

// `holder()`: the pointerId that is dragging something, or null. `active()`: on the play screen.
export function oneHand({ holder, active, win = window }) {
  const ignored = new Set();
  let quietUntil = 0;                                   // a click from an ignored touch comes just after it
  const big = (w, h) => Math.max(w || 0, h || 0) > PALM_PX;
  const stop = (e) => { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
  const on = (type, fn) => win.addEventListener(type, fn, { capture: true, passive: false });
  on("pointerdown", (e) => {
    ignored.delete(e.pointerId);
    if (e.pointerType !== "touch" || !active()) return;
    const h = holder();
    if ((h != null && h !== e.pointerId) || big(e.width, e.height)) { ignored.add(e.pointerId); stop(e); }
  });
  for (const type of ["pointermove", "pointerup", "pointercancel"]) on(type, (e) => {
    const h = holder();
    if (!ignored.has(e.pointerId) && !(e.pointerType === "touch" && h != null && h !== e.pointerId)) return;
    if (type === "pointermove") ignored.add(e.pointerId); else { ignored.delete(e.pointerId); quietUntil = performance.now() + 120; }
    stop(e);
  });
  on("click", (e) => { if (e.detail && active() && e.pointerType !== "mouse" && (holder() != null || performance.now() < quietUntil)) stop(e); });
  // Without this a resting finger starts a text selection on iOS. Only on the field: elsewhere it would eat the click.
  on("touchstart", (e) => { if (e.target?.closest?.("#stage") || (active() && (ignored.size || holder() != null))) { if (e.cancelable) e.preventDefault(); } });
  for (const type of ["selectstart", "contextmenu", "gesturestart"]) on(type, (e) => { if (!typing(e)) e.preventDefault(); });
  return { ignored };
}
