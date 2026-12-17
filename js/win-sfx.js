/*
 * 1.4.251: per-character win sound effects, synthesised live with the Web
 * Audio API (oscillators + filtered noise, no samples or recordings), timed to
 * the 1.4.249/1.4.250 win animation in game.js (playWinFx):
 *   0.25 s medallion slam → 0.85 s 胡／自摸 stamp → character motif → ~3.4 s tail.
 * scheduleWinSfx() only schedules nodes on the given context/destination, so
 * it also runs inside an OfflineAudioContext (tests/browser-win-sfx.test.html).
 */

export const WIN_SFX_SECONDS = 3.5;

// Equal-tempered pitch from a MIDI note number.
const mtof = (n) => 440 * 2 ** ((n - 69) / 12);
// 宮商角徵羽 (major pentatonic) on C: C D E G A.
const PENTA = [0, 2, 4, 7, 9];
const penta = (root, i) => root + PENTA[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);

const noiseBuffers = new WeakMap();
function noiseBuffer(ctx) {
  let buf = noiseBuffers.get(ctx);
  if (buf) return buf;
  const len = Math.floor(ctx.sampleRate * 1.5);
  buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let seed = 1234567;
  for (let i = 0; i < len; i += 1) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    data[i] = (seed / 0x3fffffff) - 1;
  }
  noiseBuffers.set(ctx, buf);
  return buf;
}

function makeKit(ctx, out, t0) {
  const env = (gain, at, level, attack, dur) => {
    const g = gain.gain;
    g.setValueAtTime(0.0001, at);
    g.linearRampToValueAtTime(Math.max(0.0002, level), at + attack);
    g.exponentialRampToValueAtTime(0.0001, at + Math.max(attack + 0.01, dur));
  };
  /** A pitched voice. `to` glides the pitch; `vib` adds vibrato (Hz, cents). */
  const tone = (freq, t, dur, o = {}) => {
    const at = t0 + t;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(freq, at);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, at + (o.glide ?? dur));
    if (o.vib) {
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = o.vib[0];
      depth.gain.value = o.vib[1];
      lfo.connect(depth).connect(osc.detune);
      lfo.start(at);
      lfo.stop(at + dur + 0.05);
    }
    let node = osc;
    if (o.lp) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = o.lp;
      node = node.connect(f);
    }
    node.connect(gain).connect(out);
    env(gain, at, o.level ?? 0.2, o.attack ?? 0.005, dur);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  };
  /** Filtered noise; `to` sweeps the filter frequency. */
  const noise = (t, dur, o = {}) => {
    const at = t0 + t;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx);
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = o.filter ?? 'bandpass';
    f.frequency.setValueAtTime(o.freq ?? 1200, at);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, at + dur);
    f.Q.value = o.q ?? 1;
    const gain = ctx.createGain();
    src.connect(f).connect(gain).connect(out);
    env(gain, at, o.level ?? 0.2, o.attack ?? 0.003, dur);
    src.start(at, (t * 0.37) % 1);
    src.stop(at + dur + 0.05);
  };
  const chord = (notes, t, dur, o = {}) => notes.forEach((n) => tone(mtof(n), t, dur, o));
  /** Bell / gong: inharmonic partials with long decay. */
  const bell = (freq, t, dur, level = 0.18, ratios = [1, 2.76, 5.4]) => {
    ratios.forEach((r, i) => tone(freq * r, t, dur / (1 + i * 0.6), { level: level / (1 + i * 1.4), attack: 0.002 }));
  };
  const coin = (t, level = 0.09) => {
    tone(mtof(96), t, 0.32, { type: 'triangle', level });
    tone(mtof(100), t + 0.045, 0.5, { type: 'triangle', level: level * 0.8 });
  };
  return { tone, noise, chord, bell, coin };
}

/* Shared skeleton: whoosh-in, medallion boom at 0.25 s, stamp thud at 0.85 s. */
function common(k, selfDraw) {
  k.noise(0, 0.3, { filter: 'bandpass', freq: 300, to: 3000, q: 0.8, level: 0.12, attack: 0.2 });
  k.tone(130, 0.27, 0.6, { to: 38, level: 0.42, attack: 0.004 });
  k.noise(0.27, 0.35, { filter: 'lowpass', freq: 900, to: 120, level: 0.35 });
  k.tone(92, 0.86, 0.28, { to: 52, level: 0.35 });
  k.noise(0.86, 0.12, { filter: 'bandpass', freq: 1800, q: 0.7, level: 0.22 });
  if (selfDraw) k.bell(mtof(84), 0.9, 1.2, 0.08);
}

const MOTIFS = {
  // 招財進寶: cascading coin chimes and a final cash-register ka-ching.
  'cat-boat'(k) {
    for (let i = 0; i < 16; i += 1) k.coin(0.45 + i * 0.13 + ((i * 37) % 7) * 0.012, 0.06 + (i % 3) * 0.015);
    k.chord([72, 76, 79, 84], 1.15, 1.4, { type: 'triangle', level: 0.07, attack: 0.02 });
    k.noise(2.75, 0.18, { filter: 'highpass', freq: 5000, level: 0.12 });
    k.bell(mtof(91), 2.75, 0.9, 0.16);
  },
  // 蜂芒畢露: a buzzing swarm, then two blade swishes that ring like steel.
  bee(k) {
    k.tone(220, 0.1, 2.3, { type: 'sawtooth', level: 0.05, lp: 1400, vib: [28, 40], attack: 0.3 });
    k.tone(331, 0.3, 2.0, { type: 'sawtooth', level: 0.035, lp: 1800, vib: [33, 50], attack: 0.3 });
    [0.62, 0.86].forEach((t) => {
      k.noise(t, 0.32, { filter: 'highpass', freq: 900, to: 9000, level: 0.24, attack: 0.02 });
      k.bell(mtof(t < 0.7 ? 93 : 96), t + 0.12, 1.3, 0.09, [1, 2.41, 3.9]);
    });
    [0, 2, 4, 7].forEach((n, i) => k.tone(mtof(79 + n), 1.5 + i * 0.12, 0.6, { type: 'square', level: 0.04, lp: 3000 }));
  },
  // 龍顏大悅: a deep gong, festive firecracker pops and a joyful pentatonic run.
  dragon(k) {
    k.bell(73, 0.3, 2.8, 0.3, [1, 1.48, 2.1, 2.9]);
    for (let b = 0; b < 2; b += 1) {
      const t = 0.6 + b * 0.4;
      k.noise(t, 0.4, { filter: 'highpass', freq: 400, to: 3000, level: 0.1, attack: 0.25 });
      for (let i = 0; i < 9; i += 1) k.noise(t + 0.42 + i * 0.045, 0.05, { filter: 'bandpass', freq: 2500 + (i % 3) * 900, q: 2, level: 0.18 });
    }
    for (let i = 0; i < 10; i += 1) k.tone(mtof(penta(67, i)), 1.4 + i * 0.09, 0.4, { type: 'triangle', level: 0.08 });
    k.chord([67, 74, 79, 86], 2.3, 1.1, { type: 'triangle', level: 0.06 });
  },
  // 鹿路亨通: steps climbing a golden road, opening onto a bright horizon chord.
  'giraffe-boat'(k) {
    for (let i = 0; i < 8; i += 1) k.tone(mtof(penta(60, i)), 0.35 + i * 0.1, 0.35, { type: 'triangle', level: 0.08 });
    k.chord([60, 67, 72, 76, 79], 0.75, 2.6, { type: 'sawtooth', level: 0.03, lp: 1800, attack: 0.6 });
    k.noise(0.7, 1.6, { filter: 'bandpass', freq: 1500, to: 6000, q: 0.5, level: 0.05, attack: 0.8 });
    k.bell(mtof(84), 1.6, 1.6, 0.1);
  },
  // 齊天大勝: staff whoosh, Cantonese-opera woodblock and a 鑼鼓 crash.
  'monkey-boat'(k) {
    k.noise(0.4, 0.7, { filter: 'bandpass', freq: 400, to: 2400, q: 1.2, level: 0.18, attack: 0.3 });
    [0.5, 0.62, 0.74, 0.8, 0.86].forEach((t) => k.tone(1250, t, 0.06, { type: 'square', level: 0.08, lp: 3000 }));
    k.noise(1.0, 1.4, { filter: 'highpass', freq: 3500, level: 0.18 });
    k.bell(392, 1.0, 1.2, 0.15, [1, 1.33, 2.2]);
    [1.5, 1.68, 1.86].forEach((t, i) => {
      k.tone(1250, t, 0.06, { type: 'square', level: 0.07, lp: 3000 });
      k.noise(t + 0.09, 0.3, { filter: 'highpass', freq: 4000, level: 0.07 + i * 0.03 });
    });
    k.tone(mtof(79), 2.1, 0.9, { type: 'triangle', level: 0.08, to: mtof(84), glide: 0.12 });
  },
  // 熊霸天下: three royal war drums, the crown drops on a brass fanfare.
  'panda-raft'(k) {
    [0.4, 0.62, 0.84].forEach((t) => {
      k.tone(80, t, 0.45, { to: 42, level: 0.35 });
      k.noise(t, 0.12, { filter: 'lowpass', freq: 600, level: 0.15 });
    });
    k.noise(1.0, 0.1, { filter: 'highpass', freq: 3000, to: 8000, level: 0.1 });
    k.chord([55, 62, 67], 1.08, 0.3, { type: 'sawtooth', level: 0.05, lp: 2200 });
    k.chord([60, 67, 72, 76], 1.4, 1.6, { type: 'sawtooth', level: 0.05, lp: 2400, attack: 0.04 });
    k.bell(mtof(88), 1.08, 1.0, 0.1);
  },
  // 企定定贏: icy chimes, a wobble that settles, then a crisp steady "ting".
  'penguin-iceberg'(k) {
    for (let i = 0; i < 7; i += 1) k.tone(mtof(penta(84, 6 - i)), 0.3 + i * 0.08, 0.7, { level: 0.07, vib: [6, 8] });
    k.tone(mtof(67), 0.6, 0.55, { type: 'triangle', level: 0.09, vib: [9, 90] });
    k.tone(mtof(72), 1.15, 1.2, { type: 'triangle', level: 0.1 });
    k.bell(mtof(96), 1.2, 1.6, 0.09, [1, 3.01, 5.2]);
    k.noise(0.3, 2.2, { filter: 'highpass', freq: 7000, level: 0.025, attack: 0.5 });
  },
  // 涅槃重生: a smouldering rumble, an ignition roar and the phoenix cry.
  phoenix(k) {
    k.noise(0.1, 0.9, { filter: 'lowpass', freq: 300, level: 0.12, attack: 0.5 });
    k.noise(0.85, 0.9, { filter: 'bandpass', freq: 300, to: 4500, q: 0.7, level: 0.28, attack: 0.08 });
    k.tone(60, 0.85, 0.8, { to: 30, level: 0.3 });
    k.tone(1100, 1.25, 0.9, { to: 1700, glide: 0.25, level: 0.07, vib: [7, 35], attack: 0.04 });
    k.tone(1500, 1.95, 0.8, { to: 1150, level: 0.06, vib: [7, 35], attack: 0.04 });
    k.chord([62, 69, 74, 78, 81], 1.2, 2.0, { type: 'sawtooth', level: 0.03, lp: 2600, attack: 0.3 });
  },
  // 豬事順利: a bouncy major arpeggio, coin ding and a harp-like rainbow glissando.
  'pig-boat'(k) {
    [72, 76, 79, 84, 79, 84].forEach((n, i) => k.tone(mtof(n), 0.32 + i * 0.1, 0.16, { type: 'square', level: 0.05, lp: 2600 }));
    for (let i = 0; i < 14; i += 1) k.tone(mtof(penta(67, i)), 0.95 + i * 0.045, 0.7, { type: 'triangle', level: 0.05 });
    k.coin(1.7, 0.1);
    k.chord([72, 76, 79], 2.0, 1.2, { type: 'triangle', level: 0.07 });
  },
  // 雀躍萬分: cheerful chirps on every hop and clacking tiles.
  sparrow(k) {
    for (let h = 0; h < 5; h += 1) {
      const t = 0.9 + h * 0.5;
      k.tone(3000, t, 0.07, { to: 4300, level: 0.06 });
      k.tone(3300, t + 0.1, 0.08, { to: 4700, level: 0.05 });
    }
    for (let i = 0; i < 8; i += 1) k.noise(0.3 + i * 0.07, 0.04, { filter: 'bandpass', freq: 2400, q: 3, level: 0.22 });
    [72, 74, 76, 79, 81].forEach((n, i) => k.tone(mtof(n), 1.1 + i * 0.14, 0.22, { type: 'triangle', level: 0.07 }));
  },
  // 粉墨登場: a theatre drum roll as the curtains open, a gong and ink splats.
  squid(k) {
    let t = 0.1;
    for (let i = 0; i < 18; i += 1) {
      k.noise(t, 0.06, { filter: 'bandpass', freq: 1800, q: 0.8, level: 0.06 + i * 0.007 });
      t += 0.075 - i * 0.002;
    }
    k.bell(196, 1.2, 2.2, 0.22, [1, 1.19, 2.4, 3.1]);
    k.noise(1.2, 0.8, { filter: 'highpass', freq: 3000, level: 0.12 });
    [1.4, 1.62, 1.8, 2.05].forEach((s, i) => k.tone(520 - i * 40, s, 0.16, { to: 110, level: 0.12 }));
    k.chord([69, 76, 81], 1.6, 1.4, { type: 'triangle', level: 0.05 });
  },
  // 財玄滾滾: coins rolling and rattling over a deep water swell and shell bell.
  turtle(k) {
    k.noise(0.3, 2.6, { filter: 'lowpass', freq: 220, to: 500, level: 0.12, attack: 0.6 });
    k.bell(110, 0.45, 2.4, 0.18, [1, 2.0, 3.5]);
    for (let i = 0; i < 26; i += 1) {
      const t = 0.6 + i * 0.085;
      k.tone(mtof(91 + (i % 4) * 2), t, 0.12, { type: 'triangle', level: 0.035 });
      if (i % 3 === 0) k.noise(t, 0.05, { filter: 'bandpass', freq: 4200, q: 4, level: 0.08 });
    }
    k.coin(2.85, 0.1);
  },
};

// Loudness balance (measured RMS of the 1–3 s motif window → ~0.03).
const MOTIF_GAIN = {
  'cat-boat': 1.4, bee: 2.8, dragon: 1.8, 'giraffe-boat': 1.9, 'monkey-boat': 1.5, 'panda-raft': 2.4,
  'penguin-iceberg': 2.6, phoenix: 2.6, 'pig-boat': 2.0, sparrow: 4.5, squid: 1.1, turtle: 4,
};

export const WIN_SFX_IDS = Object.freeze(Object.keys(MOTIFS));

/** Schedule character `id`'s win sound on `ctx` into `destination`. */
export function scheduleWinSfx(ctx, destination, id, { selfDraw = false, at = 0 } = {}) {
  const t0 = (ctx.currentTime ?? 0) + at;
  common(makeKit(ctx, destination, t0), selfDraw);
  // Each motif gets its own gain so all 12 sit at a similar loudness.
  const key = MOTIFS[id] ? id : 'cat-boat';
  const motifBus = ctx.createGain();
  motifBus.gain.value = MOTIF_GAIN[key] ?? 1;
  motifBus.connect(destination);
  MOTIFS[key](makeKit(ctx, motifBus, t0));
  return WIN_SFX_SECONDS;
}
