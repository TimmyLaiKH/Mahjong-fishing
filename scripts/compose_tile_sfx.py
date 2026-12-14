#!/usr/bin/env python3
"""Original tile-slap sound for 香港麻雀釣魚 (1.4.234), synthesised with numpy.

Modelled on the *character* of a close-mic tile slap the project owner supplied
as a reference (no audio from it is used): a faint edge contact, a crisp
broadband click with a short cloth rustle, a woody body (modes ~290/328/403 Hz,
-15 dB by 40 ms), and a softer second landing 62 ms later as the tile settles.

Usage:  python3 scripts/compose_tile_sfx.py   -> assets/audio/tile-slap.wav
"""
import os
import wave

import numpy as np
SR = 44100
rng = np.random.default_rng(3)

def bandnoise(n, lo, hi):
    X = np.fft.rfft(rng.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1/SR)
    X *= ((f >= lo) & (f <= hi)) * 1.0
    return np.fft.irfft(X, n)

MODES = [(290, .50, 40), (328, 1.0, 38), (403, .68, 45), (479, .14, 60), (522, .12, 60),
         (592, .05, 70), (662, .05, 75), (123, .06, 70)]
TICKS = [(2450, .03, 300)]

def impact(n, level=1.0, click=1.0, body_decay=1.0, bright=1.0, rest=1.0):
    t = np.arange(n) / SR
    out = np.zeros(n)
    for f, a, k in MODES:
        out += a * np.exp(-t * k * body_decay) * np.sin(2*np.pi*f*t + rng.uniform(-.3, .3))
    out *= np.minimum(1, t / 0.0006)
    # contact click: short broadband burst plus quick tile 'ting' partials
    m = int(0.006 * SR)
    c = bandnoise(m, 1800, 15000 * bright) ; c /= np.abs(c).max()
    c *= np.exp(-np.arange(m) / SR * 900)
    out[:m] += 0.55 * click * c
    # diffuse rustle of tile on cloth, like the close-mic tail in the reference
    tex = bandnoise(n, 1500, 15000 * bright); tex /= np.abs(tex).max()
    out += 0.09 * click * tex * np.exp(-t * 45) * np.minimum(1, t / 0.002)
    for f, a, k in TICKS:
        out += click * bright * a * np.exp(-t * k) * np.sin(2*np.pi*f*t)
    return level * out

def make():
    n = int(0.32 * SR)
    y = np.zeros(n)
    pre = int(0.0015 * SR)   # faint first contact of the tile edge
    p = bandnoise(pre, 3000, 14000)
    y[:pre] += 0.12 * p / np.abs(p).max()
    y[pre:] += impact(n - pre, click=1.7)
    d = int(0.062 * SR)      # second landing as the tile settles flat
    y[d:] += impact(n - d, 0.4, click=0.25, body_decay=0.8)
    fo = int(0.03 * SR)
    y[-fo:] *= np.linspace(1, 0, fo)
    return y / np.abs(y).max() * 0.89


def save(name, y):
    pcm = (np.clip(y, -1, 1) * 32767).astype('<i2')
    with wave.open(name, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

if __name__ == '__main__':
    out = os.path.join(os.path.dirname(__file__), '..', 'assets', 'audio', 'tile-slap.wav')
    save(out, make())
    print(out)
