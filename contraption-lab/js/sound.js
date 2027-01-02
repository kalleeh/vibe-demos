// WebAudio synthesized SFX for Contraption Lab. Pure params + lazy context,
// gracefully degrades to silent no-op if AudioContext is unavailable.

const MUTE_KEY = "cl.muted";

// Pure function returning synth parameters for each named sound effect.
// Returns null for unknown names. Testable without AudioContext (Node-safe).
// A descriptor may carry an optional `layer` (a second oscillator played
// simultaneously, e.g. a sub-octave body) — purely additive, ignored by the
// existing tests which only assert type/freq/dur on the primary.
export function sfxParams(name) {
  const params = {
    place: { type: "square", freq: 440, dur: 0.08, vary: 0.06, layer: { type: "sine", freq: 220, dur: 0.06, gain: 0.5 } },
    run: { type: "triangle", freq: 220, dur: 0.12, vary: 0.05 },
    win: [
      { type: "sine", freq: 523, dur: 0.15 }, // C
      { type: "sine", freq: 659, dur: 0.15 }, // E
      { type: "sine", freq: 784, dur: 0.28, layer: { type: "triangle", freq: 392, dur: 0.28, gain: 0.5 } }, // G + sub-octave
    ],
    bounce: { type: "sine", freq: 330, dur: 0.05, vary: 0.1 },
    explode: { type: "noise", freq: 0, dur: 0.3 },
    turn: { type: "triangle", freq: 620, dur: 0.05, vary: 0.05 },
    remove: { type: "sine", freq: 300, dur: 0.09, layer: { type: "sine", freq: 200, dur: 0.09, gain: 0.6 } },
    portal: [
      { type: "sine", freq: 880, dur: 0.07 },
      { type: "sine", freq: 1320, dur: 0.14, layer: { type: "triangle", freq: 660, dur: 0.14, gain: 0.5 } },
    ],
    boost: { type: "sawtooth", freq: 260, dur: 0.14, vary: 0.08, gain: 0.6 },
    button: { type: "square", freq: 500, dur: 0.06, gain: 0.7, layer: { type: "sine", freq: 250, dur: 0.14, gain: 0.8 } },
    pull: { type: "sine", freq: 180, dur: 0.22, layer: { type: "sine", freq: 184, dur: 0.22, gain: 0.8 } },
    lost: [
      { type: "triangle", freq: 330, dur: 0.14 },
      { type: "triangle", freq: 247, dur: 0.26, layer: { type: "sine", freq: 123, dur: 0.26, gain: 0.6 } },
    ],
    stage: [
      { type: "sine", freq: 784, dur: 0.07 },
      { type: "sine", freq: 1175, dur: 0.2, layer: { type: "triangle", freq: 587, dur: 0.2, gain: 0.5 } },
    ],
    fuse: { type: "noise", freq: 0, dur: 0.45, gain: 0.35 },
    crumble: { type: "noise", freq: 0, dur: 0.22, gain: 0.8, layer: { type: "triangle", freq: 90, dur: 0.2 } },
    grand: [523, 659, 784, 1047, 784, 1047, 1319].map((freq, i) => ({ type: "sine", freq, dur: i < 6 ? 0.13 : 0.6, layer: { type: "triangle", freq: freq / 2, dur: i < 6 ? 0.13 : 0.6, gain: 0.6 } })),
    snip: [{ type: "square", freq: 1500, dur: 0.03, gain: 0.5 }, { type: "square", freq: 2300, dur: 0.035, gain: 0.5 }],
    plug: { type: "square", freq: 190, dur: 0.05, layer: { type: "triangle", freq: 1250, dur: 0.05, gain: 0.5 } },
    wake: [{ type: "triangle", freq: 620, dur: 0.1, gain: 0.7 }, { type: "triangle", freq: 880, dur: 0.12, gain: 0.8 }, { type: "triangle", freq: 560, dur: 0.22, gain: 0.7 }],
    bark: [{ type: "sawtooth", freq: 330, dur: 0.07, gain: 0.8, layer: { type: "square", freq: 190, dur: 0.07, gain: 0.5 } }, { type: "sine", freq: 60, dur: 0.06, gain: 0.1 }, { type: "sawtooth", freq: 290, dur: 0.11, gain: 0.9, layer: { type: "square", freq: 160, dur: 0.11, gain: 0.5 } }],
    water: { type: "noise", freq: 0, dur: 0.7, gain: 0.3, layer: { type: "sine", freq: 520, dur: 0.12, gain: 0.3 } },
    hiss: { type: "noise", freq: 0, dur: 0.5, gain: 0.45 },
    toast: [{ type: "square", freq: 170, dur: 0.05, gain: 0.7 }, { type: "sine", freq: 95, dur: 0.4, gain: 0.5 }],
    toastpop: [{ type: "square", freq: 300, dur: 0.04, gain: 0.8 }, { type: "sine", freq: 1318, dur: 0.3, gain: 0.8 }],
    tick: { type: "square", freq: 1150, dur: 0.025, gain: 0.45 },
    ring: Array.from({ length: 16 }, (_, i) => ({ type: "triangle", freq: i % 2 ? 1760 : 2090, dur: 0.055, gain: 0.8 })),
    wheel: [500, 560, 500, 560].map(freq => ({ type: "triangle", freq, dur: 0.06, gain: 0.5 })),
    open: { type: "noise", freq: 0, dur: 0.12, gain: 0.5, layer: { type: "sine", freq: 300, dur: 0.14, gain: 0.5 } },
    close: { type: "noise", freq: 0, dur: 0.07, gain: 0.35 },
    train: [{ type: "triangle", freq: 622, dur: 0.16, layer: { type: "triangle", freq: 784, dur: 0.16 } }, { type: "triangle", freq: 622, dur: 0.38, layer: { type: "triangle", freq: 784, dur: 0.38 } }],
    vroom: [90, 120, 155, 130, 165].map((freq, i) => ({ type: "sawtooth", freq, dur: i < 4 ? 0.07 : 0.28, gain: 0.7, layer: { type: "square", freq: freq / 2, dur: 0.07, gain: 0.4 } })),
    siren: [0, 1, 2, 3, 4, 5].map(i => ({ type: "triangle", freq: i % 2 ? 587 : 440, dur: 0.24, gain: 0.8 })),
    clank: { type: "square", freq: 210, dur: 0.06, gain: 0.7, layer: { type: "triangle", freq: 870, dur: 0.1, gain: 0.5 } },
    burn: { type: "noise", freq: 0, dur: 0.3, gain: 0.4, layer: { type: "triangle", freq: 240, dur: 0.1, gain: 0.5 } },
    light: { type: "noise", freq: 0, dur: 0.18, gain: 0.35, layer: { type: "sine", freq: 620, dur: 0.16, gain: 0.4 } },
    puff: { type: "noise", freq: 0, dur: 0.25, gain: 0.3 },
    switch: [{ type: "square", freq: 240, dur: 0.04, gain: 0.8 }, { type: "sine", freq: 880, dur: 0.16, gain: 0.7 }],
    boing: [190, 300, 250, 380, 320].map((freq, i) => ({ type: "triangle", freq, dur: i < 4 ? 0.05 : 0.2, gain: 1.1, layer: { type: "sine", freq: freq * 2, dur: 0.06, gain: 0.5 } })),
    squeak: [{ type: "sine", freq: 1900, dur: 0.05 }, { type: "sine", freq: 2500, dur: 0.07 }],
    eaten: [0, 1, 2].map(() => ({ type: "triangle", freq: 420, dur: 0.07, gain: 0.7 })),
    pop: { type: "noise", freq: 0, dur: 0.07, layer: { type: "triangle", freq: 700, dur: 0.05 } },
    cut: { type: "square", freq: 900, dur: 0.04, vary: 0.15 },
    "cannon-fire": { type: "noise", freq: 0, dur: 0.16, layer: { type: "triangle", freq: 140, dur: 0.14, gain: 0.6 } },
  };
  return params[name] || null;
}

// Deterministic-free pitch jitter factor in [1-v, 1+v]. Lives outside sfxParams so
// the pure param function stays testable; randomness only enters at playback.
function pitchJitter(vary) {
  if (!vary) return 1;
  return 1 + (Math.random() * 2 - 1) * vary;
}

// Mute state: persisted to localStorage, defaults to false (unmuted).
export function setMuted(muted) {
  try {
    const storage = globalThis.localStorage;
    if (storage) storage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {}
}

export function isMuted() {
  try {
    const storage = globalThis.localStorage;
    if (storage) return storage.getItem(MUTE_KEY) === "1";
  } catch {}
  return false;
}

// Lazy AudioContext — created only after first sfx() call (user gesture required).
let audioCtx = null;
let lastBounce = 0;

// Play a named sound effect. Silently no-ops if muted, unknown name, or no AudioContext.
// Throttles "bounce" internally to max one per 80ms.
export function sfx(name) {
  try {
    if (isMuted()) return;

    const params = sfxParams(name);
    if (!params) return;

    // Throttle bounce sounds
    if (name === "bounce") {
      const now = Date.now();
      if (now - lastBounce < 80) return;
      lastBounce = now;
    }

    // Lazy init AudioContext (after user gesture)
    if (!audioCtx) {
      if (typeof AudioContext === "undefined" && typeof webkitAudioContext === "undefined") {
        return; // Not available in this environment
      }
      try {
        audioCtx = new (AudioContext || webkitAudioContext)();
      } catch {
        return; // Failed to create context
      }
    }

    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {}); // iOS parks it in the background

    // Play the sound(s). One pitch-jitter per invocation keeps a multi-note
    // sequence (e.g. the win arpeggio) in tune with itself while still varying
    // run-to-run, so repeated bounces never sound machine-gun identical.
    const sounds = Array.isArray(params) ? params : [params];
    const jitter = pitchJitter(sounds[0] && sounds[0].vary);
    let offset = 0;

    for (const p of sounds) {
      playSynth(p, offset, jitter);
      offset += p.dur;
    }
  } catch {
    // Never throw from sfx()
  }
}

function playSynth(p, startOffset = 0, jitter = 1) {
  try {
    const ctx = audioCtx;
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const peak = 0.15 * (p.gain ?? 1);
    const gain = ctx.createGain();
    gain.connect(ctx.destination);

    // Envelope: quick attack, exponential decay
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.01, now + p.dur);

    if (p.type === "noise") {
      // White noise burst (for explode)
      const bufSize = ctx.sampleRate * p.dur;
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.connect(gain);
      noise.start(now);
    } else {
      // Oscillator (sine/square/triangle), pitch jittered for variety
      const osc = ctx.createOscillator();
      osc.type = p.type;
      osc.frequency.setValueAtTime(p.freq * jitter, now);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + p.dur);
    }

    // Optional simultaneous layer (e.g. a sub-octave body) — adds weight per the
    // "layer 2-3 sounds per action" finding. Shares the same time slot + jitter.
    if (p.layer) playSynth(p.layer, startOffset, jitter);
  } catch {
    // Never throw from playSynth
  }
}
