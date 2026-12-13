/*
 * 1.4.211 「黃昏海港」 shoreline scenery drawn above the waterline.
 *
 * Pure canvas drawing, no game state: game.js calls drawScenery() for the sky
 * strip (0..WATER_TOP) and drawWaterGlint() right after the underwater image.
 * Static layers (mountains, skyline, stilt houses, pagoda, bamboo) are cached
 * in an offscreen canvas keyed by world width + pixel scale, so each frame only
 * paints the sky, sun, clouds, gulls, junk boat, lanterns and window twinkles.
 *
 * Sizes are in world units (WORLD_H = 1080). The strip is only ~40px tall on a
 * typical screen, so every motif is a bold silhouette rather than fine detail.
 */

const TAU = Math.PI * 2;

/** Deterministic PRNG so the skyline is identical on every device and frame. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let cache = null;

/** Layout fractions shared by the static and animated layers. */
function layout(width) {
  const stiltEnd = Math.min(width * 0.24, 320);
  return {
    stiltEnd,
    skyStart: width * 0.36,
    skyEnd: width * 0.64,
    hillStart: width * 0.78,
    pagodaX: width * 0.885,
    sunX: width * 0.7,
    lanternA: Math.max(18, width * 0.03),
    lanternB: stiltEnd * 0.86,
  };
}

/* ------------------------------------------------------------------ *
 * Static layer
 * ------------------------------------------------------------------ */

function ridge(c, width, top, { seed, step, minY, maxY, fill }) {
  const rand = seeded(seed);
  const pts = [];
  for (let x = -step; x <= width + step; x += step) {
    pts.push([x + (rand() - 0.5) * step * 0.5, minY + rand() * (maxY - minY)]);
  }
  c.beginPath();
  c.moveTo(-step, top);
  c.lineTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    c.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
  }
  c.lineTo(width + step, top);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

function skyline(c, L, top, windows) {
  const rand = seeded(1997);
  const span = L.skyEnd - L.skyStart;
  // Taller in the middle, shorter towards both ends (like the harbour front).
  for (let x = L.skyStart; x < L.skyEnd;) {
    const w = 7 + rand() * 12;
    const centre = 1 - Math.abs((x - L.skyStart) / span - 0.5) * 2;
    let h = 8 + rand() * 16 + centre * 18;
    const tower = rand() < 0.12;
    if (tower) h += 14 + rand() * 8;
    c.fillStyle = rand() < 0.5 ? 'rgba(58, 50, 98, 0.95)' : 'rgba(70, 58, 108, 0.95)';
    c.beginPath();
    if (tower) {
      // Tapered crown, a nod to the harbour's landmark towers.
      c.moveTo(x, top);
      c.lineTo(x, top - h + 6);
      c.lineTo(x + w / 2, top - h - 4);
      c.lineTo(x + w, top - h + 6);
      c.lineTo(x + w, top);
    } else {
      c.rect(x, top - h, w, h);
    }
    c.fill();
    // Sun-side rim light.
    c.fillStyle = 'rgba(255, 196, 150, 0.35)';
    c.fillRect(x, top - h + (tower ? 6 : 0), 1, h - (tower ? 6 : 0));
    for (let wy = top - h + 5; wy < top - 4; wy += 5) {
      for (let wx = x + 2; wx < x + w - 2; wx += 4) {
        if (rand() < 0.22) windows.push([wx, wy, rand() * TAU]);
      }
    }
    x += w + rand() * 2;
  }
}

function stiltHouses(c, L, top) {
  // Lantau-style hill behind the village.
  c.beginPath();
  c.moveTo(0, top);
  c.lineTo(0, top - 52);
  c.quadraticCurveTo(L.stiltEnd * 0.35, top - 70, L.stiltEnd * 0.7, top - 38);
  c.quadraticCurveTo(L.stiltEnd * 0.95, top - 22, L.stiltEnd * 1.2, top);
  c.closePath();
  c.fillStyle = 'rgb(38, 66, 62)';
  c.fill();

  const rand = seeded(73);
  const deck = top - 10;
  const roofs = ['#b5533c', '#3f7f86', '#8a8f96', '#c9a15a', '#9c3b2e'];
  // Stilts and a boardwalk first so houses sit on top of them.
  c.strokeStyle = 'rgba(46, 32, 26, 0.95)';
  c.lineWidth = 1.4;
  for (let x = 4; x < L.stiltEnd; x += 7) {
    c.beginPath();
    c.moveTo(x, deck);
    c.lineTo(x + (rand() - 0.5) * 2, top + 2);
    c.stroke();
  }
  c.fillStyle = 'rgb(92, 64, 46)';
  c.fillRect(0, deck - 2, L.stiltEnd, 3);
  for (let x = 2; x < L.stiltEnd - 16;) {
    const w = 18 + rand() * 14;
    const h = 10 + rand() * 8;
    c.fillStyle = rand() < 0.5 ? 'rgb(214, 186, 150)' : 'rgb(188, 160, 128)';
    c.fillRect(x, deck - 2 - h, w, h);
    // Corrugated tin roof, slightly overhanging and sloped.
    c.fillStyle = roofs[Math.floor(rand() * roofs.length)];
    c.beginPath();
    c.moveTo(x - 2, deck - 2 - h);
    c.lineTo(x + w + 2, deck - 2 - h - 3);
    c.lineTo(x + w + 2, deck - 2 - h + 1);
    c.lineTo(x - 2, deck - 2 - h + 3);
    c.closePath();
    c.fill();
    // One warm window per house.
    c.fillStyle = 'rgba(255, 214, 140, 0.95)';
    c.fillRect(x + w * 0.3, deck - 2 - h * 0.62, 3.2, 3.2);
    x += w + 3 + rand() * 6;
  }
  // Lantern poles.
  c.strokeStyle = 'rgb(60, 40, 30)';
  c.lineWidth = 1.6;
  for (const px of [L.lanternA, L.lanternB]) {
    c.beginPath();
    c.moveTo(px, deck - 2);
    c.lineTo(px, top - 44);
    c.stroke();
  }
}

function bamboo(c, x, base, height, rand) {
  for (let i = 0; i < 3; i += 1) {
    const sx = x + (i - 1) * 5;
    const tip = base - height * (0.75 + 0.12 * i);
    const lean = (rand() - 0.5) * 6;
    c.strokeStyle = 'rgba(16, 52, 38, 0.95)';
    c.lineWidth = 2 - i * 0.3;
    c.beginPath();
    c.moveTo(sx, base);
    c.quadraticCurveTo(sx, (base + tip) / 2, sx + lean, tip);
    c.stroke();
    c.fillStyle = 'rgba(24, 74, 50, 0.95)';
    for (let j = 0; j < 4; j += 1) {
      const ly = tip + 4 + j * 7;
      const dir = (i + j) % 2 ? 1 : -1;
      c.beginPath();
      c.moveTo(sx + lean * 0.8, ly);
      c.quadraticCurveTo(sx + dir * 8, ly - 5, sx + dir * 13, ly - 1);
      c.quadraticCurveTo(sx + dir * 7, ly + 2, sx + lean * 0.8, ly);
      c.fill();
    }
  }
}

function pagodaHill(c, L, top, width) {
  c.beginPath();
  c.moveTo(L.hillStart - 40, top);
  c.quadraticCurveTo(L.pagodaX - 70, top - 30, L.pagodaX, top - 40);
  c.quadraticCurveTo(width - 30, top - 46, width + 10, top - 30);
  c.lineTo(width + 10, top);
  c.closePath();
  c.fillStyle = 'rgb(34, 60, 52)';
  c.fill();

  // Five-tier pagoda with upturned eaves and a gold finial.
  const base = top - 40;
  let y = base;
  for (let tier = 0; tier < 5; tier += 1) {
    const w = 24 - tier * 3.4;
    const h = 6.5;
    c.fillStyle = '#a8261c';
    c.fillRect(L.pagodaX - w / 2 + 2, y - h, w - 4, h);
    c.fillStyle = 'rgba(255, 210, 140, 0.9)';
    c.fillRect(L.pagodaX - 1, y - h + 2, 2, 2.5);
    c.fillStyle = '#2b2420';
    c.beginPath();
    c.moveTo(L.pagodaX - w / 2 - 4, y - h + 1);
    c.quadraticCurveTo(L.pagodaX - w / 2, y - h - 1, L.pagodaX - w / 2 + 3, y - h - 2.5);
    c.lineTo(L.pagodaX + w / 2 - 3, y - h - 2.5);
    c.quadraticCurveTo(L.pagodaX + w / 2, y - h - 1, L.pagodaX + w / 2 + 4, y - h + 1);
    c.closePath();
    c.fill();
    y -= h + 2.5;
  }
  c.strokeStyle = '#e8c26a';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(L.pagodaX, y);
  c.lineTo(L.pagodaX, y - 7);
  c.stroke();

  const rand = seeded(5);
  for (const fx of [L.hillStart, L.pagodaX - 34, L.pagodaX + 30, width - 14]) {
    if (fx < width + 10) bamboo(c, fx, top - 6 - Math.max(0, 30 - Math.abs(fx - L.pagodaX) * 0.25), 38 + rand() * 14, rand);
  }
}

function renderStatic(width, top, k) {
  const H = top + 4;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(width * k));
  canvas.height = Math.max(1, Math.ceil(H * k));
  const c = canvas.getContext('2d');
  c.scale(k, k);
  const L = layout(width);
  const windows = [];

  ridge(c, width, top, { seed: 11, step: 170, minY: top - 62, maxY: top - 36, fill: 'rgba(132, 98, 152, 0.5)' });
  ridge(c, width, top, { seed: 29, step: 120, minY: top - 44, maxY: top - 20, fill: 'rgba(86, 66, 116, 0.72)' });
  skyline(c, L, top, windows);
  // Warm haze where the sky meets the sea blends the layers together.
  const haze = c.createLinearGradient(0, top - 16, 0, top);
  haze.addColorStop(0, 'rgba(255, 190, 150, 0)');
  haze.addColorStop(1, 'rgba(255, 190, 150, 0.35)');
  c.fillStyle = haze;
  c.fillRect(0, top - 16, width, 16);
  stiltHouses(c, L, top);
  pagodaHill(c, L, top, width);
  return { canvas, windows, H, L };
}

/* ------------------------------------------------------------------ *
 * Animated layer
 * ------------------------------------------------------------------ */

const CLOUDS = [[0.08, 16, 120], [0.3, 30, 80], [0.52, 12, 140], [0.74, 24, 100], [0.92, 36, 70]];
const GULLS = [[0.15, 22], [0.42, 14], [0.6, 30], [0.83, 18]];

function sky(ctx, width, top, sunX) {
  const g = ctx.createLinearGradient(0, 0, 0, top);
  g.addColorStop(0, '#27305f');
  g.addColorStop(0.42, '#5d4a88');
  g.addColorStop(0.78, '#e2867a');
  g.addColorStop(1, '#ffcf96');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, top + 2);
  const sunY = top - 24;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 110);
  glow.addColorStop(0, 'rgba(255, 226, 168, 0.85)');
  glow.addColorStop(0.25, 'rgba(255, 190, 140, 0.35)');
  glow.addColorStop(1, 'rgba(255, 170, 130, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 110, 0, 220, top);
  ctx.fillStyle = '#ffe6b0';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 13, 0, TAU);
  ctx.fill();
}

function clouds(ctx, width, t) {
  const span = width + 300;
  for (const [fx, y, len] of CLOUDS) {
    const x = ((fx * span + t * 4) % span) - 150;
    ctx.fillStyle = 'rgba(255, 196, 196, 0.32)';
    ctx.beginPath();
    ctx.ellipse(x, y, len / 2, 5, 0, 0, TAU);
    ctx.ellipse(x - len * 0.18, y - 3, len / 4, 5, 0, 0, TAU);
    ctx.ellipse(x + len * 0.15, y - 4, len / 5, 4.5, 0, 0, TAU);
    ctx.fill();
  }
}

function gulls(ctx, width, t) {
  const span = width + 80;
  ctx.strokeStyle = 'rgba(38, 30, 60, 0.75)';
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  GULLS.forEach(([fx, y0], i) => {
    const x = ((fx * span + t * (14 + i * 3)) % span) - 40;
    const y = y0 + Math.sin(t * 0.7 + i) * 3;
    const flap = Math.sin(t * 6 + i * 1.7) * 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 6, y - flap);
    ctx.quadraticCurveTo(x - 3, y - 3, x, y);
    ctx.quadraticCurveTo(x + 3, y - 3, x + 6, y - flap);
    ctx.stroke();
  });
}

function junk(ctx, L, top, t) {
  // Slow back-and-forth voyage across the open harbour; faces its heading.
  const phase = t * 0.025;
  const x = L.skyStart + (L.skyEnd - L.skyStart) * (0.5 + 0.5 * Math.sin(phase));
  const dir = Math.cos(phase) >= 0 ? 1 : -1;
  const y = top - 1 + Math.sin(t * 1.4) * 0.8;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.fillStyle = 'rgb(62, 38, 28)';
  ctx.beginPath();
  ctx.moveTo(-15, -6);
  ctx.lineTo(13, -6);
  ctx.quadraticCurveTo(16, -9, 17, -11);
  ctx.lineTo(10, 0);
  ctx.lineTo(-11, 0);
  ctx.quadraticCurveTo(-15, -3, -15, -6);
  ctx.fill();
  // Two batwing sails with battens.
  for (const [mx, h, w] of [[-4, 22, 12], [6, 16, 9]]) {
    ctx.fillStyle = 'rgba(192, 57, 43, 0.95)';
    ctx.beginPath();
    ctx.moveTo(mx, -6);
    ctx.lineTo(mx, -6 - h);
    ctx.quadraticCurveTo(mx + w * 0.8, -6 - h * 0.9, mx + w, -6 - h * 0.55);
    ctx.quadraticCurveTo(mx + w * 0.7, -6 - h * 0.25, mx + w * 0.5, -6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(80, 20, 16, 0.6)';
    ctx.lineWidth = 0.7;
    for (let b = 1; b < 4; b += 1) {
      ctx.beginPath();
      ctx.moveTo(mx, -6 - h * b / 4);
      ctx.lineTo(mx + w * (0.55 + 0.12 * b), -6 - h * b / 4 + 1);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function lanterns(ctx, L, top, t) {
  const y0 = top - 42;
  const sag = 9;
  const n = 6;
  ctx.strokeStyle = 'rgba(40, 24, 20, 0.85)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(L.lanternA, y0);
  ctx.quadraticCurveTo((L.lanternA + L.lanternB) / 2, y0 + sag * 2, L.lanternB, y0);
  ctx.stroke();
  for (let i = 1; i <= n; i += 1) {
    const f = i / (n + 1);
    const x = L.lanternA + (L.lanternB - L.lanternA) * f;
    const y = y0 + sag * 4 * f * (1 - f) + 4;
    const sway = Math.sin(t * 1.6 + i) * 1.2;
    const flicker = 0.75 + 0.25 * Math.sin(t * 7 + i * 2.3);
    const glow = ctx.createRadialGradient(x + sway, y, 1, x + sway, y, 10);
    glow.addColorStop(0, `rgba(255, 150, 80, ${0.45 * flicker})`);
    glow.addColorStop(1, 'rgba(255, 120, 60, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x + sway - 10, y - 10, 20, 20);
    ctx.fillStyle = '#d63a2a';
    ctx.beginPath();
    ctx.ellipse(x + sway, y, 3.2, 4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e8c26a';
    ctx.fillRect(x + sway - 1.6, y - 4.8, 3.2, 1.2);
    ctx.fillRect(x + sway - 1.6, y + 3.6, 3.2, 1.2);
  }
}

/** Sky, distant harbour and both shores, from y = 0 to the waterline. */
export function drawScenery(ctx, { width, top, k, t }) {
  const key = `${Math.round(width)}|${k.toFixed(3)}|${top}`;
  if (!cache || cache.key !== key) cache = { key, ...renderStatic(width, top, k) };
  const { L } = cache;
  sky(ctx, width, top, L.sunX);
  clouds(ctx, width, t);
  gulls(ctx, width, t);
  ctx.drawImage(cache.canvas, 0, 0, width, cache.H);
  for (const [x, y, p] of cache.windows) {
    const a = 0.45 + 0.4 * Math.sin(t * 1.1 + p);
    if (a < 0.2) continue;
    ctx.fillStyle = `rgba(255, 214, 130, ${a})`;
    ctx.fillRect(x, y, 1.8, 1.8);
  }
  junk(ctx, L, top, t);
  lanterns(ctx, L, top, t);
}

/** Warm sun glints and a dusk tint just under the surface. */
export function drawWaterGlint(ctx, { width, top, t }) {
  const sunX = layout(width).sunX;
  const tint = ctx.createLinearGradient(0, top, 0, top + 160);
  tint.addColorStop(0, 'rgba(255, 170, 120, 0.16)');
  tint.addColorStop(1, 'rgba(255, 170, 120, 0)');
  ctx.fillStyle = tint;
  ctx.fillRect(0, top, width, 160);
  for (let i = 0; i < 9; i += 1) {
    const y = top + 8 + i * 9;
    const half = (36 - i * 3) * (0.7 + 0.3 * Math.sin(t * 2.2 + i * 1.3));
    const dx = Math.sin(t * 0.9 + i * 2.1) * 6;
    ctx.fillStyle = `rgba(255, 214, 150, ${0.42 - i * 0.04})`;
    ctx.fillRect(sunX - half + dx, y, half * 2, 2);
  }
}
