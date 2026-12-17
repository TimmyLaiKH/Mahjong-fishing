/*
 * Background music player for four original pieces in different styles,
 * composed and synthesised for this project by scripts/compose_music.py
 * (numpy additive/FM synthesis, no samples). A different track is chosen
 * after each one finishes. Playback is attempted as soon as the page loads;
 * browsers that block audible autoplay simply wait until the first user
 * gesture, then start normally.
 */

import { scheduleWinSfx, WIN_SFX_SECONDS } from './win-sfx.js?v=1.4.253';

export const TRACKS = Object.freeze([
  {
    name: '茶樓早晨',
    file: 'assets/audio/bgm-teahouse.mp3?v=1.4.253',
    source: 'scripts/compose_music.py',
  },
  {
    name: '維港夜色',
    file: 'assets/audio/bgm-harbour.mp3?v=1.4.253',
    source: 'scripts/compose_music.py',
  },
  {
    name: '漁港晨曦',
    file: 'assets/audio/bgm-village.mp3?v=1.4.253',
    source: 'scripts/compose_music.py',
  },
  {
    name: '南丫島午後',
    file: 'assets/audio/bgm-lamma.mp3?v=1.4.253',
    source: 'scripts/compose_music.py',
  },
]);

export function createMusic() {
  let audio = null;
  let musicEnabled = true;
  let effectsEnabled = true;
  // masterVolume scales every sound (music, clicks, tile strike, voice).
  // musicVolume scales only the background track.
  let masterVolume = 0.32;
  let musicVolume = 1;
  let active = false;
  let current = -1;
  let errors = 0;

  function randomTrack(previous) {
    if (TRACKS.length === 1) return 0;
    let index = previous;
    while (index === previous) index = Math.floor(Math.random() * TRACKS.length);
    return index;
  }

  // 1.4.251: the background track ducks while a win sound plays.
  let duck = 1;
  function musicGain() {
    return Math.min(1, masterVolume * musicVolume * duck);
  }

  function load(index) {
    current = index;
    if (!audio) return;
    audio.src = TRACKS[index].file;
    audio.load();
  }

  function play() {
    if (!musicEnabled || !active || !audio || !audio.src) return;
    const result = audio.play();
    if (result?.catch) result.catch(() => {}); // autoplay still blocked
  }

  function ensureAudio() {
    if (audio) return;
    audio = new Audio();
    audio.preload = 'auto';
    audio.volume = musicGain();
    audio.addEventListener('ended', () => {
      if (!musicEnabled || !active) return;
      load(randomTrack(current));
      play();
    });
    audio.addEventListener('error', () => {
      errors += 1;
      if (!musicEnabled || !active || errors > TRACKS.length) return;
      load(randomTrack(current));
      play();
    });
  }

  function start() {
    if (!musicEnabled) return;
    active = true;
    ensureAudio();
    if (current < 0) load(randomTrack(-1));
    play();
  }

  function suspend() {
    if (audio) audio.pause();
  }

  function resume() {
    if (musicEnabled && active) play();
  }

  function setVolume(value) {
    const next = Number(value);
    if (!Number.isFinite(next)) return;
    masterVolume = Math.min(1, Math.max(0, next));
    if (audio) audio.volume = musicGain();
  }

  function setMusicVolume(value) {
    const next = Number(value);
    if (!Number.isFinite(next)) return;
    musicVolume = Math.min(1, Math.max(0, next));
    if (audio) audio.volume = musicGain();
  }

  function setMusicEnabled(value) {
    musicEnabled = Boolean(value);
    if (!musicEnabled) {
      active = false;
      suspend();
    } else {
      active = true;
      play();
    }
  }

  function setEffectsEnabled(value) {
    effectsEnabled = Boolean(value);
  }

  // The click is synthesised; the tile sound is the original two-stage tile
  // slap made by scripts/compose_tile_sfx.py (1.4.234, modelled on the owner's
  // reference clip; starts with no leading silence). Both follow the effects switch
  // and the master volume.
  let context = null;
  const TILE_SOUND = 'assets/audio/tile-slap.wav?v=1.4.253';
  // Pre-create a small pool so a tile play never pays a fresh network fetch +
  // decode cost. Each element is loaded once at start-up; tile() just resets
  // currentTime and calls play(), so the sound begins instantly.
  const TILE_POOL_SIZE = 4;
  const tilePool = [];
  let tilePoolIndex = 0;
  for (let i = 0; i < TILE_POOL_SIZE; i += 1) {
    const a = new Audio(TILE_SOUND);
    a.preload = 'auto';
    a.load();
    tilePool.push(a);
  }

  function ensureContext() {
    if (context) return context;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    try { context = new Ctor(); } catch { return null; }
    return context;
  }

  function blip(frequency, duration, wave = 'sine', level = 0.12) {
    if (!effectsEnabled) return;
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') ctx.resume();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      const peak = Math.max(0.001, masterVolume * level);
      oscillator.type = wave;
      oscillator.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.03);
    } catch { /* sound is optional */ }
  }

  function click() {
    blip(880, 0.055, 'triangle', 0.1);
  }

  function tile() {
    if (!effectsEnabled || masterVolume <= 0) return;
    try {
      const effect = tilePool[tilePoolIndex % tilePool.length];
      tilePoolIndex += 1;
      effect.pause();
      effect.currentTime = 0;
      effect.volume = Math.min(1, masterVolume);
      const result = effect.play();
      if (result?.catch) result.catch(() => {}); // sound is optional
    } catch { /* sound is optional */ }
  }

  // 1.4.251: per-character win sound (js/win-sfx.js), synthesised live. It
  // follows the effects switch and master volume, ducks the music, and
  // stopWin() fades it out when the animation is skipped.
  let winBus = null;
  let winTimer = null;
  function setDuck(value) {
    duck = value;
    if (audio) audio.volume = musicGain();
  }
  function stopWin() {
    clearTimeout(winTimer);
    winTimer = null;
    setDuck(1);
    const bus = winBus;
    winBus = null;
    if (!bus || !context) return;
    try {
      const now = context.currentTime;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(bus.gain.value, now);
      bus.gain.linearRampToValueAtTime(0, now + 0.2);
      setTimeout(() => { try { bus.disconnect(); } catch { /* already gone */ } }, 400);
    } catch { /* sound is optional */ }
  }
  function winFanfare(id, options = {}) {
    stopWin();
    if (!effectsEnabled || masterVolume <= 0) return false;
    const ctx = ensureContext();
    if (!ctx) return false;
    try {
      if (ctx.state === 'suspended') ctx.resume();
      const bus = ctx.createGain();
      bus.gain.value = Math.min(1, masterVolume * 1.6);
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 6;
      bus.connect(comp).connect(ctx.destination);
      winBus = bus;
      const seconds = scheduleWinSfx(ctx, bus, id, options);
      setDuck(0.35);
      winTimer = setTimeout(() => { winBus = null; setDuck(1); setTimeout(() => { try { bus.disconnect(); } catch { /* gone */ } }, 300); }, seconds * 1000);
      return true;
    } catch { return false; }
  }

  return {
    start,
    winFanfare,
    stopWin,
    suspend,
    resume,
    setMusicEnabled,
    setEffectsEnabled,
    setVolume,
    setMusicVolume,
    click,
    tile,
    isMusicEnabled: () => musicEnabled,
    isEffectsEnabled: () => effectsEnabled,
    isEnabled: () => musicEnabled,
    isPlaying: () => Boolean(audio && !audio.paused),
    trackName: () => (current >= 0 ? TRACKS[current].name : TRACKS[0].name),
  };
}
