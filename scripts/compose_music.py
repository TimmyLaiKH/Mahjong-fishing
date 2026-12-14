#!/usr/bin/env python3
"""Original background music for 香港麻雀釣魚, composed and synthesised here.

Every note below was written for this project and every instrument is
synthesised from scratch with numpy (additive / FM synthesis, no samples), so
the music is entirely our own. Four pieces in deliberately different styles:

  teahouse  茶樓早晨    traditional Chinese: 古箏 glissandi and 按音 slides, breathy 洞簫, 60 bpm
  harbour   維港夜色    lo-fi jazz-hop: swung Rhodes 9th chords, bass, brushes, vinyl, 80 bpm
  village   漁港晨曦    ambient: slow evolving pads, low drone, sparse celesta, sea waves, no beat
  lamma     南丫島午後  bossa nova: nylon guitar, upright bass, vibraphone melody, brushes, 108 bpm

Everything is kept relaxing (1.4.232/1.4.233): no woodblock/cymbal/gong/rim/shaker,
soft attacks, harmonics capped, a warm master low-pass and long reverb.

Usage:  python3 scripts/compose_music.py [teahouse|harbour|village|lamma ...]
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
    nf = 1 << (n - 1).bit_length()  # power-of-two FFT: fast and memory-light
    f = np.fft.rfftfreq(nf) * 2  # normalised so 1.0 == Nyquist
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
    y = np.fft.irfft(np.fft.rfft(x, nf, axis=axis) * h.reshape(shape), nf, axis=axis)
    return np.take(y, np.arange(n), axis=axis)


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
    """Additive plucked/struck string with per-harmonic damping (soft, warm)."""
    bright *= 0.6
    length = dur if maxlen is None else min(dur, maxlen)
    n = int(length * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    k = 1
    while f * k < 4500 and k <= 16:
        fk = f * k * np.sqrt(1 + inharm * k * k)
        amp = abs(np.sin(np.pi * k * pos)) / k ** (1.15 / bright)
        dk = decay * (1 + 0.35 * (k - 1) / bright)
        ph = rng.uniform(0, 2 * np.pi)
        out += amp * np.exp(-t * dk) * np.sin(2 * np.pi * fk * t + ph)
        if detune:
            out += 0.6 * amp * np.exp(-t * dk) * np.sin(2 * np.pi * fk * (1 + detune) * t + ph)
        k += 1
    a = min(n, int(0.025 * SR))
    out[:a] *= np.linspace(0, 1, a) ** 2
    tail = min(n, int(0.03 * SR))
    out[-tail:] *= np.linspace(1, 0, tail)
    return out / max(1e-9, np.abs(out).max())


def epiano(f, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    idx = 0.45 * np.exp(-t * 2.6)
    s = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t))
    s += 0.02 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t * 6)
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
        fc *= 1 + depth * np.sin(2 * np.pi * 4.6 * seg_t + i)
        f[pos:pos + m] = fc
        nxt_rest = i + 1 >= len(notes) or notes[i + 1][0] == 0
        prev_on = pos > 0 and amp[pos - 1] > 0.01
        e = np.ones(m)
        a = min(m, int((0.12 if prev_on else 0.25) * SR))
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


ERHU = {'harm': [1, .75, .6, .5, .38, .3, .25, .2, .14, .1, .08, .06, .04], 'noise': .012,
        'noise_band': (900, 3000), 'lowpass': 3200}
GAOHU = {'harm': [1, .8, .7, .62, .5, .42, .35, .3, .22, .16, .12, .09, .06, .04], 'noise': .015,
         'noise_band': (1500, 4000), 'lowpass': 4000}
DIZI = {'harm': [1, .35, .14, .06, .03, .02], 'noise': .01,
        'noise_band': (1200, 3500), 'lowpass': 3000}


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
        for ch in range(2):  # warm master low-pass, one channel at a time (memory)
            out[:, ch] = lfilter(*butter(1, 3200 / (SR / 2)), out[:, ch])
        fi = int(2.5 * SR)
        fo = int(2.5 * SR)
        out[:fi] *= np.linspace(0, 1, fi)[:, None]
        out[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
        rms = np.sqrt((out ** 2).mean())
        out *= 0.085 / max(rms, 1e-9)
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


# ============================================================ more voices
def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# 洞簫: darker and breathier than 笛子, almost no upper harmonics.
XIAO = {'harm': [1, .3, .1, .045, .02, .01], 'noise': .035,
        'noise_band': (400, 2200), 'lowpass': 2200}


def _smooth(x):
    x = np.clip(x, 0, 1)
    return 0.5 - 0.5 * np.cos(np.pi * x)


def pluck_slide(f, dur, bend=0.0, bend_at=0.35, bend_time=0.25, vib=0.0, bright=0.8, decay=1.1):
    """古箏 note with a left-hand 按音 slide (`bend` semitones) and 揉弦 vibrato."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    semis = bend * _smooth((t - bend_at) / bend_time)
    semis = semis + vib * np.clip((t - 0.3) / 0.4, 0, 1) * np.sin(2 * np.pi * 5.2 * t)
    phase = 2 * np.pi * np.cumsum(f * 2 ** (semis / 12)) / SR
    out = np.zeros(n)
    k = 1
    while f * k < 4000 and k <= 10:
        amp = abs(np.sin(np.pi * k * 0.18)) / k ** (1.2 / bright)
        out += amp * np.exp(-t * decay * (1 + 0.4 * (k - 1))) * np.sin(k * phase + rng.uniform(0, 6.28))
        k += 1
    a = int(0.012 * SR)
    out[:a] *= np.linspace(0, 1, a) ** 2
    tail = min(n, int(0.05 * SR))
    out[-tail:] *= np.linspace(1, 0, tail)
    return out / max(1e-9, np.abs(out).max())


def zheng(f, dur=2.4):
    return pluck(f, dur, 0.9, 1.0, 0.0003, pos=0.18, detune=0.001)


def vibes(f, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.06 * np.sin(2 * np.pi * 4.0 * f * t) * np.exp(-t * 6)
    s *= np.exp(-t * 1.1) * (1 - 0.22 * (0.5 + 0.5 * np.sin(2 * np.pi * 4.5 * t)))
    a = int(0.008 * SR)
    s[:a] *= np.linspace(0, 1, a)
    tail = min(n, int(0.1 * SR))
    s[-tail:] *= np.linspace(1, 0, tail)
    return s


def celesta(f, dur=2.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t) * np.exp(-t * 4)
         + 0.05 * np.sin(6 * np.pi * f * t) * np.exp(-t * 8))
    s *= np.exp(-t * 2.2)
    a = int(0.006 * SR)
    s[:a] *= np.linspace(0, 1, a)
    tail = min(n, int(0.1 * SR))
    s[-tail:] *= np.linspace(1, 0, tail)
    return s


def rhodes(f, dur):
    t = np.arange(int(dur * SR)) / SR
    return epiano(f, dur) * (1 - 0.15 * (0.5 + 0.5 * np.sin(2 * np.pi * 3.5 * t)))


def pad(notes, dur, attack=3.0, release=3.5):
    """Slow string/synth pad: three detuned sines per note, very soft edges."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for m in notes:
        f = midi(m)
        for d in (-0.004, 0.0, 0.004):
            ph = rng.uniform(0, 6.28)
            w = 2 * np.pi * f * (1 + d) * t + ph
            out += np.sin(w) + 0.22 * np.sin(2 * w) + 0.07 * np.sin(3 * w)
    env = np.minimum(_smooth(t / attack), _smooth((dur - t) / release))
    out = lfilter(*butter(2, 1800 / (SR / 2)), out)
    return out * env / (3 * len(notes))


def soft_kick():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = 50 + 40 * np.exp(-t * 30)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    a = int(0.003 * SR)
    s[:a] *= np.linspace(0, 1, a)
    return s


def brush_snare():
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    s = lfilter(*butter(2, 2500 / (SR / 2)), rng.normal(0, 1, n))
    s = s / np.abs(s).max() * np.minimum(1, t / 0.004) * np.exp(-t * 14)
    return s + 0.2 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)


def brush_swish(dur=0.18):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = lfilter(*butter(2, [600 / (SR / 2), 3000 / (SR / 2)], 'band'), rng.normal(0, 1, n))
    return s / np.abs(s).max() * np.sin(np.pi * t / dur) ** 2


def vinyl(seconds):
    n = int(seconds * SR)
    hiss = lfilter(*butter(2, 2500 / (SR / 2)), rng.normal(0, 1, n))
    hiss /= np.abs(hiss).max()
    out = 0.15 * hiss
    for p in rng.uniform(0, seconds, int(seconds * 1.5)):
        i = int(p * SR)
        m = min(n - i, int(0.004 * SR))
        out[i:i + m] += rng.uniform(0.2, 0.6) * np.exp(-np.arange(m) / (0.0008 * SR))
    return lfilter(*butter(1, 1500 / (SR / 2)), out)


def waves(seconds, period=7.5):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    low = lfilter(*butter(2, 500 / (SR / 2)), rng.normal(0, 1, n))
    foam = lfilter(*butter(2, [600 / (SR / 2), 1800 / (SR / 2)], 'band'), rng.normal(0, 1, n))
    swell = 0.5 + 0.5 * np.sin(2 * np.pi * t / period) ** 2
    out = low / np.abs(low).max() * swell + 0.25 * foam / np.abs(foam).max() * swell ** 3
    return out


def hum(events, seconds):
    """Soft wordless 'ooh' line: (start, midi, dur) events, no slides."""
    n = int(seconds * SR)
    out = np.zeros(n)
    for st, m, d in events:
        i = int(st * SR)
        k = min(n - i, int((d + 0.25) * SR))
        t = np.arange(k) / SR
        f = midi(m) * (1 + 0.004 * np.clip((t - 0.2) / 0.3, 0, 1) * np.sin(2 * np.pi * 5 * t))
        w = 2 * np.pi * np.cumsum(f) / SR
        s = np.sin(w) + 0.3 * np.sin(2 * w) + 0.08 * np.sin(3 * w)
        s *= np.minimum(_smooth(t / 0.15), _smooth((d + 0.25 - t) / 0.3))
        out[i:i + k] += s
    return out


# ================================================================ 茶樓早晨
def teahouse():
    """Traditional Chinese: 古箏 glissandi and 按音 slides with a breathy 洞簫, 60 bpm."""
    e = 0.5
    bar = 8 * e
    root = 293.66  # 1 = D4
    A = ("3/3 5 6/2 5 3 | 2/6 1 2 | 3/3 2 1/2 6, 1 | 2/8 | 5/3 6 1'/2 6 5 | 3/4 5 3 2/2 | "
         "1/3 2 3 5 3 2 | 1/8")
    A2 = ("6/3 1' 2'/2 1' 6 | 5/6 3 5 | 6/3 5 3/2 2 3 | 5/8 | 3'/3 2' 1'/2 6 5 | 6/4 1' 6 5/2 | "
          "3/3 5 2 3 2 1 | 1/8")
    B = ("5 6 1' 2' 3'/4 | 2' 1' 6 1' 2'/4 | 6 5 3 5 6/2 5 3 | 2/8 | 3 5 6 1' 2'/2 1' 6 | "
         "5 6 5 3 2/4 | 1 2 3 5 6, 1 2/2 | 1/8")
    roots = {'A': [1, 5, 6, 2, 1, 6, 1, 1], 'B': [1, 5, 6, 5, 6, 5, 1, 1], 'A2': [6, 1, 6, 5, 1, 6, 5, 1]}
    mix = Mix(26 * bar + 9)

    def gliss(t0, up=True, gain=0.07):
        notes = [deg_shift(1, -1, j) for j in range(11)]
        for j, (deg, octv) in enumerate(notes if up else notes[::-1]):
            mix.add(zheng(freq(root, deg, octv), 2.0), t0 + 0.09 * j, gain, -0.3 + 0.06 * j)

    def accomp(t0, r):
        mix.add(zheng(freq(root, r, -2), 3.8), t0, 0.15, -0.25)
        fifth = deg_shift(r, -1, 3)
        for k, (pos, (deg, octv)) in enumerate([(2, (r, -1)), (3, fifth), (4, (r, 0)), (6, fifth)]):
            mix.add(zheng(freq(root, deg, octv), 2.2), t0 + pos * e, 0.065, 0.3 if k % 2 else -0.1)

    # Intro: upward 古箏 glissando, then a low ringing D.
    gliss(0.3)
    mix.add(zheng(freq(root, 1, -2), 4), 1.6, 0.16, -0.2)
    mix.add(zheng(freq(root, 5, -1), 4), 1.8, 0.1, 0.1)
    accomp(bar, 1)
    t = 2 * bar
    voice = np.zeros(mix.n)
    for sec, text in (('A', A), ('B', B), ('A2', A2)):
        notes = parse(text, 8)
        for b_i, r in enumerate(roots[sec]):
            accomp(t + b_i * bar, r)
        if sec == 'B':
            # 古箏 takes the tune: long notes get 揉弦 vibrato, every other one slides in (按音).
            tt, flip = t, False
            for deg, octv, d in notes:
                f = freq(root, deg, octv)
                if d >= 4:
                    flip = not flip
                    sig = pluck_slide(f / 2 ** (2 / 12) if flip else f, 3.5, bend=2 if flip else 0,
                                      bend_at=0.12, bend_time=0.22, vib=0.35)
                    mix.add(sig, tt, 0.15, 0.15)
                else:
                    mix.add(zheng(f, 1.8), tt, 0.13, 0.15)
                tt += d * e
        else:
            v = legato(notes, root, e, XIAO, vib=0.004, glide=0.1)
            i = int(t * SR)
            v = v[: mix.n - i]
            voice[i:i + len(v)] += v
        t += 8 * bar
    mix.add(voice, 0, 0.17, 0.1)
    # Outro: falling glissando into a low open fifth.
    gliss(t, up=False, gain=0.06)
    for j, (deg, octv) in enumerate([(1, -2), (5, -2), (1, -1), (5, -1), (1, 0)]):
        mix.add(zheng(freq(root, deg, octv), 5), t + 1.4 + 0.25 * j, 0.12, -0.2 + 0.1 * j)
    write_mp3('teahouse', mix.render(wet=0.42, rt=1.2))


# ================================================================ 維港夜色
# Lo-fi jazz-hop loop in F: (bass midi, Rhodes voicing).
LOFI = [(41, [57, 60, 64, 67]),   # Fmaj9
        (45, [55, 60, 64, 67]),   # Am7
        (38, [53, 57, 60, 64]),   # Dm9
        (43, [55, 58, 62, 65]),   # Gm7
        (46, [57, 60, 62, 65]),   # Bbmaj9
        (45, [55, 60, 64, 67]),   # Am7
        (43, [53, 57, 58, 62]),   # Gm9
        (36, [55, 58, 62, 64])]   # C9(13)
# (bar, eighth, midi, eighths)
LOFI_MELODY = [(0, 0, 72, 3), (0, 3, 69, 1), (0, 4, 67, 4),
               (1, 0, 64, 2), (1, 2, 67, 1), (1, 3, 69, 5),
               (2, 1, 69, 1), (2, 2, 72, 2), (2, 4, 74, 2), (2, 6, 72, 2),
               (3, 0, 70, 3), (3, 3, 69, 1), (3, 4, 67, 4),
               (4, 0, 74, 3), (4, 3, 72, 1), (4, 4, 69, 2), (4, 6, 72, 2),
               (5, 0, 76, 4), (5, 4, 74, 2), (5, 6, 72, 2),
               (6, 0, 70, 2), (6, 2, 69, 2), (6, 4, 65, 2), (6, 6, 67, 2),
               (7, 0, 67, 6)]


def harbour():
    """Lo-fi jazz-hop: swung Rhodes 9ths, upright-style bass, brushes, vinyl, 80 bpm."""
    beat = 0.75
    bar = 4 * beat

    def sw(e8):
        return (e8 // 2 + (0.64 if e8 % 2 else 0)) * beat

    bars = 38  # intro 4, A 8, B 8, A 8, B 8, outro 2
    mix = Mix(bars * bar + 6)
    for i in range(bars):
        t0 = i * bar
        if i >= 36:
            bass, voicing = LOFI[0]
        else:
            bass, voicing = LOFI[(i - 4) % 8 if i >= 4 else i]
        last = i == bars - 1
        for k, m in enumerate(voicing):
            mix.add(rhodes(midi(m), 5.0 if last else 2.2), t0 + 0.015 * k, 0.075, -0.25 + 0.17 * k)
        if i < 36:
            for k, m in enumerate(voicing[1:]):
                mix.add(rhodes(midi(m), 1.3), t0 + sw(3) + 0.012 * k, 0.04, 0.25 - 0.2 * k)
        if 4 <= i < 36:
            nxt = LOFI[(i - 3) % 8][0]
            mix.add(bass_note(midi(bass), 1.3), t0, 0.24)
            mix.add(bass_note(midi(bass + 7), 0.9), t0 + 2 * beat, 0.16)
            mix.add(bass_note(midi(nxt + (1 if nxt < bass else -1)), 0.3), t0 + sw(7), 0.12)
            mix.add(soft_kick(), t0, 0.3)
            mix.add(soft_kick(), t0 + sw(5), 0.22)
            for bt in (1, 3):
                mix.add(brush_snare(), t0 + bt * beat, 0.08, 0.1)
            for e8 in range(8):
                mix.add(brush_swish(), t0 + sw(e8), 0.035 if e8 % 2 == 0 else 0.022, 0.3)
            sec = (i - 4) // 8
            if sec in (0, 2) and (i - 4) % 8 in (3, 7):  # small Rhodes fills in the A sections
                for e8, m in zip((5, 6, 7), (72, 69, 67)):
                    mix.add(rhodes(midi(m), 0.8), t0 + sw(e8), 0.05, 0.2)
        if last:
            mix.add(bass_note(midi(bass), 4.0), t0, 0.22)
    # Melody (B sections): celesta doubled softly by Rhodes; the second time a vibraphone joins below.
    for sec_start, extra in ((12, False), (28, True)):
        for b, e8, m, d in LOFI_MELODY:
            tt = (sec_start + b) * bar + sw(e8)
            dur = d * beat / 2 + 0.8
            mix.add(celesta(midi(m), dur + 1), tt, 0.085, 0.2)
            mix.add(rhodes(midi(m), dur), tt, 0.045, 0.2)
            if extra:
                mix.add(vibes(midi(m - 12), dur + 0.5), tt, 0.06, -0.25)
    mix.add(vinyl(mix.n / SR), 0, 0.05)
    write_mp3('harbour', mix.render(wet=0.3, rt=0.8))


# ================================================================ 漁港晨曦
VILLAGE_CHORDS = {'Dmaj9': [50, 57, 61, 64, 66], 'Bm11': [47, 54, 57, 62, 64],
                  'Gmaj7#11': [43, 50, 54, 59, 61], 'A6sus': [45, 52, 54, 59, 62],
                  'Em9': [40, 47, 50, 55, 66]}
VILLAGE_SEQ = ['Dmaj9', 'Bm11', 'Gmaj7#11', 'A6sus', 'Dmaj9', 'Em9', 'Gmaj7#11', 'A6sus',
               'Bm11', 'Gmaj7#11', 'Em9', 'A6sus', 'Dmaj9']


def village():
    """Ambient: slow evolving pads over a low drone, sparse celesta, sea waves; no drums."""
    step = 8.0
    total = 1 + step * len(VILLAGE_SEQ) + 8
    mix = Mix(total)
    pick = np.random.default_rng(7)
    for k, name in enumerate(VILLAGE_SEQ):
        notes = VILLAGE_CHORDS[name]
        st = max(0.0, 1 + step * k - 1.5)
        dur = step + 3 + (5 if k == len(VILLAGE_SEQ) - 1 else 0)
        mix.add(pad(notes, dur), st, 0.13, -0.4)
        mix.add(pad(notes, dur), st, 0.13, 0.4)
        if k == 0:
            continue
        upper = [m + 12 for m in notes[2:]] + [m + 24 for m in notes[2:] if m + 24 <= 86]
        for tt in np.sort(pick.uniform(0.5, 7.0, pick.integers(2, 5))):
            m = int(pick.choice(upper))
            mix.add(celesta(midi(m), 3.5), 1 + step * k + tt, pick.uniform(0.05, 0.08), pick.uniform(-0.4, 0.4))
        if k in (2, 6, 10):  # a recurring little motif
            for j, m in enumerate((78, 76, 74, 69)):
                mix.add(celesta(midi(m), 3.5), 1 + step * k + 3 + 0.55 * j, 0.07, 0.1)
    n = mix.n
    t = np.arange(n) / SR
    breath = 0.75 + 0.25 * np.sin(2 * np.pi * t / 19)
    drone = (np.sin(2 * np.pi * midi(38) * t) + 0.5 * np.sin(2 * np.pi * midi(45) * t)) * breath
    drone *= np.minimum(1, t / 6)
    mix.add(drone, 0, 0.05)
    w = waves(total)
    mix.add(w, 0, 0.055, -0.35)
    mix.add(np.roll(w, SR * 3)[::-1], 0, 0.05, 0.35)
    write_mp3('village', mix.render(wet=0.5, rt=1.6))


# ================================================================ 南丫島午後
# Bossa nova in G: (bass midi, nylon-guitar voicing).
BOSSA = {'Gmaj9': (43, [54, 57, 59, 62]), 'Am7': (45, [55, 60, 64, 67]), 'D9': (38, [54, 57, 60, 64]),
         'Bm7': (47, [54, 57, 62, 66]), 'E7b9': (40, [53, 56, 59, 62]), 'G13': (43, [53, 59, 62, 64]),
         'Cmaj7': (48, [55, 59, 62, 64]), 'Cm6': (48, [55, 57, 60, 63]), 'E7': (40, [56, 59, 62, 64]),
         'Am9': (45, [55, 59, 60, 64])}
BOSSA_A = ['Gmaj9', 'Gmaj9', 'Am7', 'D9', 'Bm7', 'E7b9', 'Am7', 'D9',
           'Gmaj9', 'G13', 'Cmaj7', 'Cm6', 'Bm7', 'E7', 'Am7', 'D9']
BOSSA_B = ['Cmaj7', 'Cmaj7', 'Bm7', 'E7', 'Am9', 'D9', 'Gmaj9', 'D9']
# (bar, eighth, midi, eighths)
BOSSA_MEL_A = [(0, 0, 71, 3), (0, 3, 69, 1), (0, 4, 67, 4), (1, 2, 74, 2), (1, 4, 71, 4),
               (2, 0, 72, 3), (2, 3, 71, 1), (2, 4, 69, 2), (2, 6, 67, 2), (3, 0, 66, 6),
               (4, 0, 74, 3), (4, 3, 71, 1), (4, 4, 69, 4), (5, 0, 68, 4), (5, 4, 71, 2), (5, 6, 74, 2),
               (6, 0, 72, 4), (6, 4, 69, 2), (6, 6, 67, 2), (7, 0, 69, 8),
               (8, 0, 71, 3), (8, 3, 74, 1), (8, 4, 78, 4), (9, 0, 77, 4), (9, 4, 74, 2), (9, 6, 71, 2),
               (10, 0, 76, 3), (10, 3, 74, 1), (10, 4, 72, 4), (11, 0, 75, 4), (11, 4, 72, 2), (11, 6, 69, 2),
               (12, 0, 71, 2), (12, 2, 74, 2), (12, 4, 69, 4), (13, 0, 68, 3), (13, 3, 71, 1), (13, 4, 74, 4),
               (14, 0, 72, 3), (14, 3, 71, 1), (14, 4, 69, 4), (15, 0, 66, 4), (15, 4, 69, 4)]
BOSSA_MEL_B = [(0, 0, 76, 4), (0, 4, 79, 4), (1, 0, 78, 2), (1, 2, 76, 2), (1, 4, 74, 4),
               (2, 0, 74, 3), (2, 3, 71, 1), (2, 4, 78, 4), (3, 0, 76, 2), (3, 2, 74, 2), (3, 4, 71, 4),
               (4, 0, 72, 3), (4, 3, 71, 1), (4, 4, 72, 2), (4, 6, 76, 2), (5, 0, 74, 4), (5, 4, 72, 2),
               (5, 6, 69, 2), (6, 0, 71, 8), (7, 0, 67, 4)]


def lamma():
    """Bossa nova: nylon guitar, upright bass, vibraphone melody, brushes, 108 bpm."""
    beat = 60 / 108
    e8 = beat / 2
    bar = 4 * beat
    seq = ['Gmaj9', 'Am7', 'Bm7', 'D9'] + BOSSA_A + BOSSA_B + BOSSA_A + ['Gmaj9', 'Gmaj9']
    mix = Mix(len(seq) * bar + 3)
    hits = [0, 3, 6, 10, 13]  # two-bar bossa comping pattern, in eighths
    for i, name in enumerate(seq):
        bass, voicing = BOSSA[name]
        t0 = i * bar
        last = i == len(seq) - 1
        # Guitar: thumb on 1 and 3, fingers on the syncopated pattern.
        mix.add(pluck(midi(bass), 1.0, 0.7, 2.5, 0.0002, pos=0.2), t0, 0.07, -0.15)
        if not last:
            mix.add(pluck(midi(bass + 7), 1.0, 0.7, 2.5, 0.0002, pos=0.2), t0 + 2 * beat, 0.055, -0.15)
        my_hits = [h % 8 for h in hits if h // 8 == i % 2]
        if last:
            my_hits = [0]
        for h in my_hits:
            for k, m in enumerate(voicing):
                mix.add(pluck(midi(m), 4.0 if last else 1.1, 0.75, 3.2, 0.0002, pos=0.2, maxlen=4.0 if last else 0.9),
                        t0 + h * e8 + 0.011 * k, 0.05, -0.2 + 0.08 * k)
        if 4 <= i < len(seq) - 2:
            fifth = bass + 7 if bass + 7 <= 50 else bass - 5
            mix.add(bass_note(midi(bass), 1.4 * beat), t0, 0.2)
            mix.add(bass_note(midi(fifth), 1.4 * beat), t0 + 2 * beat, 0.16)
            for k in range(8):
                mix.add(brush_swish(0.16), t0 + k * e8, 0.03 if k in (2, 6) else 0.018, 0.25)
    # Vibraphone melody; the second A adds a soft hummed line an octave below.
    events = []
    for start, mel in ((4, BOSSA_MEL_A), (20, BOSSA_MEL_B), (28, BOSSA_MEL_A)):
        for b, e, m, d in mel:
            tt = (start + b) * bar + e * e8
            mix.add(vibes(midi(m), d * e8 + 1.2), tt, 0.11, 0.2)
            if start == 28:
                events.append((tt, m - 12, d * e8))
    mix.add(hum(events, mix.n / SR), 0, 0.035, -0.25)
    write_mp3('lamma', mix.render(wet=0.3, rt=0.9))


if __name__ == '__main__':
    pieces = {'teahouse': teahouse, 'harbour': harbour, 'village': village, 'lamma': lamma}
    for name in sys.argv[1:] or list(pieces):
        pieces[name]()
