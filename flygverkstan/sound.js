/* Alla ljud syntetiseras, inga ljudfiler. */
let ctx, master, noiseBuf, on = true, drone;
export function setSound(v) { on = v; if (master) master.gain.value = v ? .5 : 0; }
// iOS kräver att ljudet startas inifrån en tryckning.
export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = on ? .5 : 0; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== "running") ctx.resume().catch(() => {});
}
function tone(f, t, dur, vol, type = "sine", f2 = f) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), n = ctx.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f2, n + dur);
  g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(.001, n + dur);
  o.connect(g).connect(master); o.start(n); o.stop(n + dur);
}
function noise(t, dur, vol, freq, q = 1) {
  if (!ctx) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), n = ctx.currentTime + t;
  s.buffer = noiseBuf; s.loop = true; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(.001, n + dur);
  s.connect(f).connect(g).connect(master); s.start(n); s.stop(n + dur);
}
export const sfx = {
  click: v => { noise(0, .03, .35, 2200 + v * 1800, 3); tone(300 + v * 500, 0, .03, .12, "square"); },
  mount: () => { tone(150, 0, .18, .6, "sine", 60); noise(0, .09, .5, 900); },
  good: () => { tone(880, 0, .14, .2); tone(1320, .07, .25, .2); },
  bad: () => { tone(190, 0, .25, .25, "sawtooth", 90); },
  buy: () => { tone(620, 0, .08, .15, "triangle"); tone(930, .06, .12, .15, "triangle"); },
  spray: () => noise(0, 1.3, .3, 5200, .7),
  cash: () => { [660, 880, 1100, 1480].forEach((f, i) => tone(f, i * .08, .3, .18, "triangle")); noise(.3, .2, .15, 7000); }
};
export function engine(jet) {
  if (!ctx) return;
  stopEngine();
  const g = ctx.createGain(), f = ctx.createBiquadFilter(), s = ctx.createBufferSource(), o = ctx.createOscillator(), og = ctx.createGain(), n = ctx.currentTime;
  s.buffer = noiseBuf; s.loop = true; f.type = "bandpass"; f.frequency.setValueAtTime(jet ? 300 : 120, n);
  f.frequency.linearRampToValueAtTime(jet ? 1500 : 320, n + 3); f.Q.value = .8;
  o.type = "sawtooth"; o.frequency.setValueAtTime(jet ? 160 : 38, n); o.frequency.linearRampToValueAtTime(jet ? 520 : 88, n + 3);
  og.gain.value = jet ? .04 : .22;
  g.gain.setValueAtTime(.001, n); g.gain.linearRampToValueAtTime(.35, n + 1);
  s.connect(f).connect(g); o.connect(og).connect(g); g.connect(master); s.start(); o.start();
  drone = { g, s, o, f };
}
export function engineLevel(v, jet) { // följer gasen under fri flygning
  if (!drone) return;
  const n = ctx.currentTime, set = (p, x) => { p.cancelScheduledValues(n); p.setTargetAtTime(x, n, .15); };
  set(drone.f.frequency, jet ? 350 + v * 1300 : 130 + v * 220); set(drone.o.frequency, jet ? 170 + v * 380 : 36 + v * 58); set(drone.g.gain, .14 + v * .22);
}
export function stopEngine() {
  if (!drone) return;
  const { g, s, o } = drone, n = ctx.currentTime; drone = null;
  g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, .25); s.stop(n + 1.5); o.stop(n + 1.5);
}
