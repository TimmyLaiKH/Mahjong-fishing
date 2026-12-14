#!/usr/bin/env python3
"""Original background music for 香港麻雀釣魚, composed and synthesised here.

Every note below was written for this project and every instrument is
synthesised from scratch with numpy (additive / FM synthesis, no samples), so
the music is entirely our own. Three Hong Kong flavoured pieces:

  teahouse  茶樓早晨  廣東音樂 style: 高胡 + 揚琴 lead, 秦琴 plucks, 木魚/梆子, 2/4
  harbour   維港夜色  Cantopop ballad: 二胡 melody over electric piano, bass, soft drums
  village   漁港晨曦  fishing-village morning: 笛子 over 古箏 arpeggios and gentle waves

Usage:  python3 scripts/compose_music.py [teahouse|harbour|village ...]
Writes assets/audio/bgm-<name>.mp3 (needs numpy and `pip install lameenc`).
Melodies use 簡譜 (jianpu): 1-7 scale degrees, 0 rest, ' up an octave, , down
an octave, /n duration in eighth notes (default 1); bars are split by |.
"""
import os
import sys

import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'audio')
MAJ = {1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11}
rng = np.random.default_rng(20261214)


# Pure-numpy stand-ins for scipy.signal (scipy.signal is not required): the
# filters are applied in the frequency domain with Butterworth magnitude curves.
def butter(order, wn, btype='low'):
    return (order, wn, btype), None


def lfilter(spec, _a, x, axis=0):
    order, wn, btype = spec
    x = np.asarray(x, dtype=float)
    n = x.shape[axis]
    f = np.fft.rfftfreq(n) * 2  # normalised so 1.0 == Nyquist
    f = np.maximum(f, 1e-9)

    def lp(c):
        return 1 / np.sqrt(1 + (f / c) ** (2 * order))

    def hp(c):
        return 1 / np.sqrt(1 + (c / f) ** (2 * order))
    if btype == 'band':
        h = hp(wn[0]) * lp(wn[1])
    elif btype == 'high':
        h = hp(wn)
    else:
        h = lp(wn)
    shape = [1] * x.ndim
    shape[axis] = len(h)
    return np.fft.irfft(np.fft.rfft(x, axis=axis) * h.reshape(shape), n, axis=axis)


def fftconvolve(a, b):
    n = len(a) + len(b) - 1
    m = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(a, m) * np.fft.rfft(b, m), m)[:n]


# ------------------------------------------------------------------ notation
def parse(text, bar_len):
    notes = []
    for bi, bar in enumerate(text.split('|')):
        total = 0.0
        for tok in bar.split():
            dur = 1.0
            if '/' in tok:
                tok, d = tok.split('/')
                dur = float(d)
            deg = int(tok[0])
            octv = tok.count("'") - tok.count(',')
            notes.append((deg, octv, dur))
            total += dur
        assert abs(total - bar_len) < 1e-6, f'bar {bi + 1} has {total} eighths: {bar}'
    return notes


def freq(root, deg, octv=0):
    return root * 2 ** ((MAJ[deg] + 12 * octv) / 12)


def deg_shift(deg, octv, steps):
    """Move along the pentatonic ladder 1 2 3 5 6 by `steps`."""
    ladder = [1, 2, 3, 5, 6]
    i = ladder.index(deg) if deg in ladder else 0
    i += steps
    return ladder[i % 5], octv + i // 5


# --------------------------------------------------------------- instruments
def env_ad(n, attack, decay_rate):
    t = np.arange(n) / SR
    e = np.exp(-t * decay_rate)
    a = max(1, int(attack * SR))
    e[:a] *= np.linspace(0, 1, a)
    return e


def pluck(f, dur, bright=1.0, decay=1.4, inharm=0.0, pos=0.13, detune=0.0, maxlen=None):
    """Additive plucked/struck string with per-harmonic damping."""
    length = dur if maxlen is None else min(dur, maxlen)
    n = int(length * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    k = 1
    while f * k < 12000 and k <= 28:
        fk = f * k * np.sqrt(1 + inharm * k * k)
        amp = abs(np.sin(np.pi * k * pos)) / k ** (1.15 / bright)
        dk = decay * (1 + 0.35 * (k - 1) / bright)
        ph = rng.uniform(0, 2 * np.pi)
        out += amp * np.exp(-t * dk) * np.sin(2 * np.pi * fk * t + ph)
        if detune:
            out += 0.6 * amp * np.exp(-t * dk) * np.sin(2 * np.pi * fk * (1 + detune) * t + ph)
        k += 1
    a = int(0.002 * SR)
    out[:a] *= np.linspace(0, 1, a)
    # Tiny strike noise.
    c = min(n, int(0.006 * SR))
    out[:c] += rng.normal(0, 0.15, c) * np.linspace(1, 0, c) * bright
    tail = min(n, int(0.03 * SR))
    out[-tail:] *= np.linspace(1, 0, tail)
    return out / max(1e-9, np.abs(out).max())


def epiano(f, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    idx = 1.3 * np.exp(-t * 2.6)
    s = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t))
    s += 0.12 * np.sin(2 * np.pi * f * 7.0 * t) * np.exp(-t * 9)
    s *= np.exp(-t * 0.9)
    a = int(0.004 * SR)
    s[:a] *= np.linspace(0, 1, a)
    tail = min(n, int(0.08 * SR))
    s[-tail:] *= np.linspace(1, 0, tail)
    return s


def legato(notes, root, eighth, timbre, start=0.0, total=None, vib=0.006, glide=0.06):
    """Continuous bowed/blown voice (二胡/高胡/笛子) with slides and vibrato."""
    dur_total = sum(d for _, _, d in notes) * eighth
    n = int((total if total else start + dur_total + 0.5) * SR)
    f = np.zeros(n)
    amp = np.zeros(n)
    pos = int(start * SR)
    prev_f = None
    for i, (deg, octv, d) in enumerate(notes):
        m = int(d * eighth * SR)
        seg_t = np.arange(m) / SR
        if deg == 0:
            if prev_f is not None:
                f[pos:pos + m] = prev_f
            pos += m
            prev_f = prev_f
            continue
        target = freq(root, deg, octv)
        fc = np.full(m, target)
        if prev_f is not None and pos > 0 and amp[pos - 1] > 0.01:
            g = min(m, int(glide * SR))
            fc[:g] = prev_f + (target - prev_f) * (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, g)))
        # Vibrato grows in after the first 0.15 s of the note.
        depth = vib * np.clip((seg_t - 0.15) / 0.3, 0, 1)
        fc *= 1 + depth * np.sin(2 * np.pi * 5.6 * seg_t + i)
        f[pos:pos + m] = fc
        nxt_rest = i + 1 >= len(notes) or notes[i + 1][0] == 0
        prev_on = pos > 0 and amp[pos - 1] > 0.01
        e = np.ones(m)
        a = min(m, int((0.05 if prev_on else 0.09) * SR))
        e[:a] = np.linspace(0.45 if prev_on else 0.0, 1, a)
        # Gentle swell/decay on long notes.
        e *= 1 - 0.18 * np.clip(seg_t / max(0.4, d * eighth), 0, 1)
        if nxt_rest:
            r = min(m, int(0.12 * SR))
            e[-r:] *= np.linspace(1, 0, r)
        amp[pos:pos + m] = e
        prev_f = target
        pos += m
    f[pos:] = prev_f or 0
    phase = 2 * np.pi * np.cumsum(f) / SR
    out = np.zeros(n)
    for k, a in enumerate(timbre['harm'], start=1):
        if a <= 0:
            continue
        guard = (f * k < 16000).astype(float)
        out += a * guard * np.sin(k * phase)
    noise = rng.normal(0, 1, n)
    b, a2 = butter(2, [timbre['noise_band'][0] / (SR / 2), timbre['noise_band'][1] / (SR / 2)], 'band')
    out += timbre['noise'] * lfilter(b, a2, noise) * 3
    if timbre.get('lowpass'):
        b, a2 = butter(2, timbre['lowpass'] / (SR / 2))
        out = lfilter(b, a2, out)
    # Normalise by the timbre's harmonic energy so a sustained note sits at a
    # similar loudness to a struck 揚琴/古箏 note instead of drowning it out.
    norm = np.sqrt(sum(h * h for h in timbre['harm']) / 2)
    return out * amp * (0.3 / norm)


ERHU = {'harm': [1, .75, .6, .5, .38, .3, .25, .2, .14, .1, .08, .06, .04], 'noise': .025,
        'noise_band': (900, 3500), 'lowpass': 5200}
GAOHU = {'harm': [1, .8, .7, .62, .5, .42, .35, .3, .22, .16, .12, .09, .06, .04], 'noise': .03,
         'noise_band': (1500, 5000), 'lowpass': 7500}
DIZI = {'harm': [1, .42, .2, .1, .06, .04, .05, .04, .03, .02], 'noise': .025,
        'noise_band': (1800, 7000), 'lowpass': 9000}


def woodblock(pitch=1000.0, dur=0.12):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * pitch * t) * np.exp(-t * 55) + 0.5 * np.sin(2 * np.pi * pitch * 2.63 * t) * np.exp(-t * 90)
    return s


def cymbal(dur=0.9, level=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = rng.normal(0, 1, n)
    b, a = butter(2, 3500 / (SR / 2), 'high')
    s = lfilter(b, a, noise) * np.exp(-t * 4.5)
    for p in (2210, 3170, 4430, 5390):
        s += 0.25 * np.sin(2 * np.pi * p * t) * np.exp(-t * 3)
    return s * level


def opera_gong(dur=0.8):
    """Small Cantonese-opera gong (小鑼): pitch glides upward after the strike."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 620 * (1 + 0.12 * (1 - np.exp(-t * 6)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = (np.sin(ph) + 0.4 * np.sin(2.76 * ph) + 0.2 * np.sin(5.4 * ph)) * np.exp(-t * 3.5)
    return s


def kick():
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    f = 50 + 70 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)


def rim():
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    b, a = butter(2, [1200 / (SR / 2), 4000 / (SR / 2)], 'band')
    return lfilter(b, a, rng.normal(0, 1, n)) * np.exp(-t * 60) * 2 + np.sin(2 * np.pi * 820 * t) * np.exp(-t * 70)


def shaker():
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    b, a = butter(2, 6000 / (SR / 2), 'high')
    e = np.minimum(1, t / 0.01) * np.exp(-t * 60)
    return lfilter(b, a, rng.normal(0, 1, n)) * e


def bass_note(f, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 4)
    s *= np.exp(-t * 1.3)
    a = int(0.006 * SR)
    s[:a] *= np.linspace(0, 1, a)
    tail = min(n, int(0.05 * SR))
    s[-tail:] *= np.linspace(1, 0, tail)
    return s


# ---------------------------------------------------------------------- mix
class Mix:
    def __init__(self, seconds):
        self.n = int(seconds * SR)
        self.buf = np.zeros((self.n, 2))

    def add(self, sig, at, gain=1.0, pan=0.0):
        i = int(at * SR)
        if i >= self.n:
            return
        sig = sig[: self.n - i]
        lg = np.cos((pan + 1) * np.pi / 4) * gain
        rg = np.sin((pan + 1) * np.pi / 4) * gain
        self.buf[i:i + len(sig), 0] += sig * lg
        self.buf[i:i + len(sig), 1] += sig * rg

    def add_stereo(self, sig, gain=1.0, pan=0.0):
        self.add(sig, 0, gain, pan)

    def render(self, wet=0.22, rt=0.5):
        m = int(1.9 * SR)
        t = np.arange(m) / SR
        ir = rng.normal(0, 1, (m, 2)) * np.exp(-t / rt)[:, None]
        b, a = butter(1, 5000 / (SR / 2))
        ir = lfilter(b, a, ir, axis=0)
        ir[: int(0.012 * SR)] = 0
        ir /= np.sqrt((ir ** 2).sum(axis=0))
        out = self.buf.copy()
        for ch in range(2):
            out[:, ch] += wet * fftconvolve(self.buf[:, ch], ir[:, ch])[: self.n]
        # Fade in/out and normalise to a comfortable background level.
        fi = int(0.4 * SR)
        fo = int(2.5 * SR)
        out[:fi] *= np.linspace(0, 1, fi)[:, None]
        out[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
        rms = np.sqrt((out ** 2).mean())
        out *= 0.12 / max(rms, 1e-9)
        peak = np.abs(out).max()
        if peak > 0.95:
            out *= 0.95 / peak
        return out


def write_mp3(name, stereo):
    import lameenc
    enc = lameenc.Encoder()
    enc.set_bit_rate(112)
    enc.set_in_sample_rate(SR)
    enc.set_channels(2)
    enc.set_quality(2)
    pcm = (np.clip(stereo, -1, 1) * 32767).astype('<i2').tobytes()
    data = enc.encode(pcm) + enc.flush()
    path = os.path.join(OUT, f'bgm-{name}.mp3')
    with open(path, 'wb') as fh:
        fh.write(data)
    print(f'{path}: {len(stereo) / SR:.1f}s, {len(data) // 1024} KB')


# ================================================================ 茶樓早晨
def teahouse():
    bpm = 112
    eighth = 60 / bpm / 2
    root = 392.0  # 1 = G4 (合尺 tuning, as in 廣東音樂)
    A = "5 6 1' 6 | 5/2 3 5 | 6 1' 5 6 | 3/2 2 3 | 5 3 2 1 | 2/2 3 5 | 6 5 3 2 | 1/4"
    A2 = "5 6 1' 2' | 3'/2 2' 1' | 6 1' 2' 3' | 5'/2 3' 2' | 1' 2' 6 5 | 3 5 6 1' | 2' 1' 6 5 | 5/4"
    B = ("3'/0.5 5'/0.5 3' 2' 1' | 2' 1' 6 5 | 6/0.5 1'/0.5 6 5 3 | 5/2 0 5 | 6 1' 2' 3' | "
         "2'/0.5 3'/0.5 2' 1' 6 | 5 6 5 3 | 2/3 3 | 5 3 5 6 | 1' 6 5 3 | 2 3 2 1 | 6, 1 2 3 | "
         "5/0.5 6/0.5 5 3 2 | 3 5 6 1' | 2'/0.5 3'/0.5 2' 1' 6 | 5/4")
    roots = {'A': [1, 1, 6, 5, 1, 5, 2, 1], 'A2': [1, 1, 6, 1, 6, 1, 2, 5],
             'B': [1, 6, 6, 5, 6, 2, 5, 5, 1, 6, 2, 6, 5, 1, 2, 1]}
    form = [('A', A), ('A2', A2), ('B', B), ('A', A)]
    bar = 4 * eighth
    intro_bars = 2
    total_bars = intro_bars + 2 * sum(len(s.split('|')) for _, s in form) + 1
    mix = Mix(total_bars * bar + 3)

    # Intro: opera gong + 梆子 roll.
    mix.add(opera_gong(), 0, 0.35, 0.2)
    for i in range(6):
        mix.add(woodblock(1900, 0.08), bar + i * eighth * (0.5 if i > 2 else 1) + (0 if i <= 2 else 1.5 * eighth), 0.25, -0.3)
    t0 = intro_bars * bar
    lead_lines = []
    for rep in range(2):
        for si, (sec, text) in enumerate(form):
            notes = parse(text, 4)
            # 高胡 joins after the 揚琴 opens the second pass.
            gaohu_on = not (rep == 1 and si == 0)
            if gaohu_on:
                lead_lines.append((t0, notes))
            # 揚琴: melody with octave strikes and tremolo on long notes.
            tt = t0
            for deg, octv, d in notes:
                if deg:
                    f = freq(root, deg, octv)
                    if d >= 2:
                        k = int(d * 3)
                        for j in range(k):
                            mix.add(pluck(f, 0.5, 1.4, 2.2, 0.0004, detune=0.0012), tt + j * d * eighth / k,
                                    0.17 * (1 if j == 0 else 0.62), 0.25)
                    else:
                        mix.add(pluck(f, 1.1, 1.4, 1.6, 0.0004, detune=0.0012), tt, 0.2, 0.25)
                        if d >= 1:
                            mix.add(pluck(f / 2, 0.8, 1.2, 1.8, 0.0004), tt + d * eighth / 2, 0.09, 0.3)
                tt += d * eighth
            # 秦琴 plucks: root on the beat, fifth on the off-beat.
            for b_i, r in enumerate(roots[sec]):
                bt = t0 + b_i * bar
                lo_deg, lo_oct = (r, -1)
                fifth = deg_shift(r, -1, 3)
                mix.add(pluck(freq(root, lo_deg, lo_oct), 0.6, 0.9, 3.5, 0.0002, pos=0.2), bt, 0.2, -0.35)
                mix.add(pluck(freq(root, *fifth), 0.4, 0.9, 4.0, 0.0002, pos=0.2), bt + eighth, 0.12, -0.35)
                mix.add(pluck(freq(root, lo_deg, lo_oct), 0.4, 0.9, 4.0, 0.0002, pos=0.2), bt + 2 * eighth, 0.15, -0.35)
                mix.add(pluck(freq(root, *fifth), 0.4, 0.9, 4.0, 0.0002, pos=0.2), bt + 3 * eighth, 0.12, -0.35)
                # 木魚 on the off-beats, 梆子 on the downbeat every other bar.
                mix.add(woodblock(950), bt + eighth, 0.12, 0.45)
                mix.add(woodblock(1150), bt + 3 * eighth, 0.1, 0.45)
                if b_i % 2 == 0:
                    mix.add(woodblock(1900, 0.08), bt, 0.12, -0.1)
            mix.add(cymbal(0.9, 0.5), t0, 0.12, 0.1)
            t0 += len(notes and text.split('|')) * bar
    # End: tonic chord on 揚琴 + gong.
    for deg, octv in [(1, -1), (5, -1), (1, 0), (3, 0), (5, 0), (1, 1)]:
        mix.add(pluck(freq(root, deg, octv), 2.5, 1.3, 0.9, 0.0004, detune=0.0012), t0 + 0.02 * (deg + 6 * octv), 0.13, 0.2)
    mix.add(opera_gong(1.2), t0, 0.3, 0.2)
    # 高胡 line (one continuous voice so slides connect phrases).
    voice = np.zeros(mix.n)
    for st, notes in lead_lines:
        v = legato(notes, root, eighth, GAOHU, vib=0.007, glide=0.05)
        i = int(st * SR)
        v = v[: mix.n - i]
        voice[i:i + len(v)] += v
    mix.add(voice, 0, 0.16, -0.1)
    write_mp3('teahouse', mix.render(wet=0.18, rt=0.42))


# ================================================================ 維港夜色
CHORDS = {'C': [0, 4, 7], 'Am': [9, 12, 16], 'F': [5, 9, 12], 'G': [7, 11, 14], 'Em': [4, 7, 11],
          'Dm': [2, 5, 9]}
BASS = {'C': 0, 'Am': 9, 'F': 5, 'G': 7, 'Em': 4, 'Dm': 2}


def harbour():
    bpm = 76
    eighth = 60 / bpm / 2
    root = 261.63  # 1 = C4
    verse = ("3/3 5 6/2 5 3 | 2/4 1 2 3 5 | 6/3 5 3/2 2 1 | 2/6 0/2 | "
             "3/3 5 6/2 1' 6 | 5/4 3 5 6 1' | 2'/3 1' 6/2 5 3 | 5/6 0/2")
    chorus = ("6/2 1' 2' 3'/4 | 2'/2 1' 6 5/4 | 6/2 5 3 2/2 3 5 | 3/6 0/2 | "
              "6/2 1' 2' 3'/2 5' 3' | 2'/4 1'/2 6 5 | 3/2 5 6 2/2 3 2 | 1/8")
    v_ch = ['C', 'Am', 'F', 'G', 'C', 'Em', 'Dm', 'G']
    c_ch = ['F', 'G', 'Am', 'Em', 'F', 'G', 'G', 'C']
    bar = 8 * eighth
    plan = [('intro', None, ['C', 'Am', 'F', 'G']), ('verse', verse, v_ch), ('chorus', chorus, c_ch),
            ('inter', None, ['Am', 'F', 'G', 'C']), ('chorus', chorus, c_ch), ('outro', None, ['F', 'C'])]
    total_bars = sum(len(c) for _, _, c in plan)
    mix = Mix(total_bars * bar + 4)
    t0 = 0.0
    lead = []
    for name, mel, chords in plan:
        for i, ch in enumerate(chords):
            bt = t0 + i * bar
            tones = [root * 2 ** (s / 12) for s in CHORDS[ch]]
            # Electric piano: broken-chord eighths.
            pattern = [0, 1, 2, 1, 0 + 3, 2, 1, 2] if name != 'outro' else [0, 1, 2, 3, 2, 1, 0, 1]
            for j, p in enumerate(pattern):
                f = tones[p % 3] * (2 if p >= 3 else 1)
                mix.add(epiano(f, 1.2), bt + j * eighth, 0.075 if j % 2 else 0.095, 0.3 if j % 2 else -0.15)
            # Soft sustained pad (chord tones an octave down, slow swell).
            pad_n = int(bar * SR)
            tt = np.arange(pad_n) / SR
            pad = sum(np.sin(2 * np.pi * f / 2 * tt + k) for k, f in enumerate(tones))
            pad *= np.sin(np.pi * np.clip(tt / bar, 0, 1)) ** 0.8
            mix.add(pad, bt, 0.03, 0.0)
            # Bass.
            bf = root / 4 * 2 ** (BASS[ch] / 12)
            mix.add(bass_note(bf, 4 * eighth), bt, 0.32, 0)
            mix.add(bass_note(bf * (1.5 if ch != 'Am' else 1.5), 2 * eighth), bt + 5 * eighth, 0.18, 0)
            mix.add(bass_note(bf, 2 * eighth), bt + 6 * eighth, 0.2, 0)
            # Drums from the verse on: kick 1 & 3, rim 2 & 4, shaker eighths.
            if name not in ('intro', 'outro'):
                mix.add(kick(), bt, 0.32)
                mix.add(kick(), bt + 4 * eighth, 0.26)
                mix.add(kick(), bt + 5 * eighth, 0.14)
                mix.add(rim(), bt + 2 * eighth, 0.09, 0.15)
                mix.add(rim(), bt + 6 * eighth, 0.09, 0.15)
                for j in range(8):
                    mix.add(shaker(), bt + j * eighth, 0.035 if j % 2 else 0.05, 0.5)
        if mel:
            lead.append((t0, parse(mel, 8), 0))
        if name == 'inter':
            # 揚琴 echo of the chorus hook over the interlude.
            hook = parse("6/2 1' 2' 3'/4 | 2'/2 1' 6 5/4 | 6/2 5 3 2/2 3 5 | 3/8", 8)
            tt = t0
            for deg, octv, d in hook:
                if deg:
                    mix.add(pluck(freq(root, deg, octv + 1), 1.4, 1.4, 1.3, 0.0004, detune=0.0012), tt, 0.13, 0.3)
                    if d >= 4:
                        for j in range(1, 8):
                            mix.add(pluck(freq(root, deg, octv + 1), 0.4, 1.4, 2.5, 0.0004), tt + j * eighth / 2, 0.06, 0.3)
                tt += d * eighth
        if name == 'chorus':
            mix.add(cymbal(1.6, 0.6), t0, 0.08, -0.2)
        t0 += len(chords) * bar
    mix.add(epiano(root, 3.0), t0, 0.12)
    mix.add(epiano(root * 1.5, 3.0), t0 + 0.03, 0.08)
    voice = np.zeros(mix.n)
    for st, notes, _ in lead:
        v = legato(notes, root, eighth, ERHU, vib=0.009, glide=0.09)
        i = int(st * SR)
        v = v[: mix.n - i]
        voice[i:i + len(v)] += v
    mix.add(voice, 0, 0.19, -0.05)
    write_mp3('harbour', mix.render(wet=0.3, rt=0.65))


# ================================================================ 漁港晨曦
def village():
    bpm = 84
    eighth = 60 / bpm / 2
    root = 587.33  # 1 = D5 for the 笛子
    groot = root / 4  # 古箏 around D3
    A = ("5/2 6 1' 2'/3 3' | 2' 1' 6/2 5/4 | 3/2 5 6 1'/2 6 5 | 6/8 | "
         "5/2 6 1' 2'/2 3' 5' | 3'/2 2' 1' 2'/4 | 1'/2 6 5 3/2 2 3 | 1/8")
    B = ("6/3 5 3/2 5 6 | 1'/4 2'/2 3' 2' | 1'/3 6 5/2 3 2 | 3/8 | "
         "5/3 6 1'/2 2' 3' | 5'/4 3'/2 2' 1' | 2'/3 1' 6/2 1' 2' | 1'/8")
    rA = [1, 5, 6, 6, 1, 5, 6, 1]
    rB = [6, 1, 6, 1, 5, 1, 5, 1]
    bar = 8 * eighth
    plan = [('intro', None, [1, 6]), ('A', A, rA), ('B', B, rB), ('A', A, rA), ('outro', None, [1, 1])]
    total_bars = sum(len(r) for _, _, r in plan)
    mix = Mix(total_bars * bar + 4)
    # Opening 古箏 glissando (刮奏) up the pentatonic ladder.
    for j in range(15):
        deg, octv = deg_shift(1, 0, j)
        mix.add(pluck(freq(groot, deg, octv), 2.0, 1.1, 1.2, 0.0002, pos=0.18), 0.03 * j, 0.06 + 0.004 * j, -0.2 + 0.03 * j)
    t0 = 0.0
    lead = []
    for name, mel, roots in plan:
        for i, r in enumerate(roots):
            bt = t0 + i * bar
            # 古箏 arpeggio: root, 5th, octave, 9th, 10th, 9th, octave, 5th.
            steps = [0, 3, 5, 6, 7, 6, 5, 3]
            for j, s in enumerate(steps):
                deg, octv = deg_shift(r, 0, s)
                vel = 0.12 if j == 0 else 0.075
                mix.add(pluck(freq(groot, deg, octv), 2.2, 1.0, 1.1, 0.0002, pos=0.18), bt + j * eighth, vel, -0.25 + 0.06 * j)
            # Low 古箏 root with a press-bend feel (two plucks a 2nd apart).
            mix.add(pluck(freq(groot, r, -1), 3.0, 0.9, 0.8, 0.0002, pos=0.2), bt, 0.13, -0.1)
            if name in ('A', 'B'):
                mix.add(woodblock(780, 0.1), bt + 4 * eighth, 0.05, 0.4)
                if i % 4 == 3:
                    mix.add(cymbal(1.2, 0.4), bt + 6 * eighth, 0.04, 0.3)
        if mel:
            lead.append((t0, parse(mel, 8)))
        t0 += len(roots) * bar
    # Final shimmer.
    for j in range(10):
        deg, octv = deg_shift(1, 1, -j)
        mix.add(pluck(freq(groot, deg, octv), 2.0, 1.1, 1.0, 0.0002, pos=0.18), t0 + 0.05 * j, 0.06, 0.2 - 0.04 * j)
    mix.add(pluck(freq(groot, 1, -1), 4.0, 0.9, 0.6, 0.0002, pos=0.2), t0 + 0.5, 0.15, 0)
    voice = np.zeros(mix.n)
    for st, notes in lead:
        v = legato(notes, root, eighth, DIZI, vib=0.008, glide=0.04)
        i = int(st * SR)
        v = v[: mix.n - i]
        voice[i:i + len(v)] += v
    mix.add(voice, 0, 0.13, 0.1)
    # Gentle harbour waves: slow swells of filtered noise.
    n = mix.n
    b, a = butter(2, 500 / (SR / 2))
    waves = lfilter(b, a, rng.normal(0, 1, n))
    tt = np.arange(n) / SR
    swell = 0.5 + 0.5 * np.sin(2 * np.pi * tt / 7.5) ** 2
    mix.add(waves * swell, 0, 0.05, -0.3)
    mix.add(np.roll(waves, SR * 3) * swell[::-1], 0, 0.05, 0.3)
    write_mp3('village', mix.render(wet=0.32, rt=0.7))


if __name__ == '__main__':
    targets = sys.argv[1:] or ['teahouse', 'harbour', 'village']
    for name in targets:
        {'teahouse': teahouse, 'harbour': harbour, 'village': village}[name]()
