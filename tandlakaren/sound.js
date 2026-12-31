/* Alla ljud syntetiseras, inga ljudfiler. */
let ctx, master, musicBus, noiseBuf, on = true, quiet = false;
export function setSound(v) { on = v; if (master) master.gain.setTargetAtTime(v ? .5 : 0, ctx.currentTime, .02); }
export function setQuiet(v) { quiet = v; }
// iOS kräver att ljudet startas inifrån en tryckning.
export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = on ? .5 : 0;
    const comp = ctx.createDynamicsCompressor(); master.connect(comp).connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = .16; musicBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== "running" && !document.hidden) ctx.resume().catch(() => {});
}
document.addEventListener("visibilitychange", () => {
  if (!ctx) return;
  if (document.hidden) { loop(null); ctx.suspend().catch(() => {}); } else ctx.resume().catch(() => {});
});
function tone(f, t, dur, vol, type = "sine", f2 = f, bus = master) {
  if (!ctx || ctx.state !== "running") return;
  const o = ctx.createOscillator(), g = ctx.createGain(), n = ctx.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f2, n + dur);
  g.gain.setValueAtTime(.001, n); g.gain.linearRampToValueAtTime(vol, n + .008); g.gain.exponentialRampToValueAtTime(.001, n + dur);
  o.connect(g).connect(bus); o.start(n); o.stop(n + dur + .02);
}
function noise(t, dur, vol, freq, q = 1) {
  if (!ctx || ctx.state !== "running") return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), n = ctx.currentTime + t;
  s.buffer = noiseBuf; s.loop = true; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(.001, n + dur);
  s.connect(f).connect(g).connect(master); s.start(n, Math.random() * .5); s.stop(n + dur);
}
export const sfx = {
  tap: () => { tone(520, 0, .05, .12, "triangle"); noise(0, .02, .2, 3000, 2); },
  pick: () => { tone(1900, 0, .12, .08, "sine"); tone(2850, .01, .2, .05); noise(0, .03, .2, 5200, 4); },
  tick: () => tone(1500 + Math.random() * 500, 0, .05, .06),
  found: () => { tone(740, 0, .12, .16, "triangle"); tone(1110, .09, .2, .16, "triangle"); },
  good: () => [784, 988, 1318].forEach((f, i) => tone(f, i * .07, .26, .15, "triangle")),
  bad: () => { tone(220, 0, .22, .22, "sawtooth", 130); noise(0, .06, .3, 500); },
  scrape: () => noise(0, .07, .22, 3600 + Math.random() * 1800, 7),
  creak: () => { tone(130 + Math.random() * 60, 0, .1, .16, "sawtooth", 90); noise(0, .05, .12, 800, 5); },
  pop: () => { tone(240, 0, .09, .5, "sine", 900); noise(.05, .08, .25, 1800); },
  rinse: () => { for (let i = 0; i < 9; i++) tone(190 + Math.random() * 160, i * .13, .12, .16, "sine", 330 + Math.random() * 200); noise(1.5, .45, .3, 1300, .6); },
  beep: () => { tone(1760, 0, .09, .14, "square"); },
  cash: () => { [660, 880, 1100, 1480].forEach((f, i) => tone(f, i * .08, .3, .16, "triangle")); noise(.32, .2, .12, 7000); },
  printer: () => { for (let i = 0; i < 9; i++) noise(i * .075, .05, .14, 2300, 3); },
  star: i => tone(700 * Math.pow(1.122, i * 2), 0, .4, .16, "triangle"),
  panic: () => { [660, 620, 560, 480].forEach((f, i) => tone(f, i * .12, .16, .18, "square", f * .8)); },
  door: () => { tone(880, 0, .5, .14); tone(698, .28, .7, .14); }
};
/* Mumlande röst. pitch: barn högt, gubbe lågt. */
export function speak(chars, pitch = 1, wet = false) {
  if (!ctx || ctx.state !== "running") return;
  const n = Math.min(16, Math.ceil(chars / 4));
  for (let i = 0; i < n; i++) {
    const t = ctx.currentTime + i * .1, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    const p = 150 * pitch * (1 + Math.random() * .28 - (i / n) * .12);
    o.type = "sawtooth"; o.frequency.setValueAtTime(p, t); o.frequency.linearRampToValueAtTime(p * (.9 + Math.random() * .2), t + .09);
    f.type = "bandpass"; f.Q.value = 4; f.frequency.value = wet ? 480 : [500, 760, 1050, 620][Math.floor(Math.random() * 4)] * (.8 + pitch * .25);
    g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.22, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .095);
    o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + .1);
  }
}
export function yelp(pitch = 1) { tone(420 * pitch, 0, .24, .2, "sawtooth", 640 * pitch); }

/* Ljud som pågår medan instrumentet arbetar. */
let cur = null;
export function loop(name, load = 0) {
  if (!ctx) return;
  if (cur?.name === name) { if (cur?.o) cur.o.frequency.setTargetAtTime(cur.f * (1 - load * .22), ctx.currentTime, .05); return; }
  if (cur) { const { g, nodes } = cur, n = ctx.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, .04); nodes.forEach(x => x.stop(n + .3)); cur = null; }
  if (!name || ctx.state !== "running") return;
  const g = ctx.createGain(), n = ctx.currentTime, nodes = []; g.gain.setValueAtTime(0, n); g.connect(master);
  const hiss = (freq, q, vol) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q; v.gain.value = vol; s.connect(f).connect(v).connect(g); s.start(); nodes.push(s); };
  const osc = (freq, type, vol) => { const o = ctx.createOscillator(), v = ctx.createGain(); o.type = type; o.frequency.value = freq; v.gain.value = vol; o.connect(v).connect(g); o.start(); nodes.push(o); return o; };
  let o, f = 0, vol = .3;
  if (name === "borr") { f = quiet ? 640 : 1950; vol = quiet ? .07 : .2; o = osc(f, "sawtooth", .28); osc(f * 1.503, "sine", .3); hiss(quiet ? 1500 : 5200, 1, .5); }
  else if (name === "sug") { hiss(900, .7, 1); hiss(2600, 3, .5); osc(95, "sawtooth", .12); vol = .24; }
  else if (name === "luft") { hiss(5600, .6, 1); vol = .2; }
  else if (name === "puts") { f = 210; o = osc(f, "sawtooth", .2); hiss(1700, 1, .7); vol = .2; }
  else if (name === "lampa") { osc(480, "sine", .16); osc(723, "sine", .08); vol = .2; }
  g.gain.setTargetAtTime(vol, n, .04); cur = { name, g, nodes, o, f };
}

/* Hissmusik: en liten bossa som aldrig riktigt tar slut. */
let timer = null, step = 0, next = 0;
const CH = [[53, 57, 60, 64], [50, 53, 57, 60], [55, 58, 62, 65], [48, 52, 58, 62]], MEL = [76, 0, 74, 72, 0, 69, 0, 72, 74, 0, 72, 69, 0, 65, 0, 0, 70, 0, 69, 67, 0, 70, 0, 74, 72, 0, 70, 67, 0, 64, 0, 0];
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
export function music(v) {
  if (!v) { clearInterval(timer); timer = null; return; }
  if (timer || !ctx) return;
  next = 0;
  timer = setInterval(() => {
    if (ctx.state !== "running") { next = 0; return; }
    if (next < ctx.currentTime) next = ctx.currentTime + .05;
    while (next < ctx.currentTime + .4) {
      const t = next - ctx.currentTime, bar = Math.floor(step / 8) % 4, k = step % 8, c = CH[bar];
      if (k === 0 || k === 3 || k === 6) c.forEach(m => tone(hz(m), t, .3, .13, "triangle", hz(m), musicBus));
      if (k === 0 || k === 4) tone(hz(c[k ? 2 : 0] - 12), t, .4, .5, "sine", hz(c[k ? 2 : 0] - 12), musicBus);
      const m = MEL[step % 32]; if (m) tone(hz(m), t, .42, .32, "sine", hz(m), musicBus);
      step++; next += .21;
    }
  }, 120);
}
