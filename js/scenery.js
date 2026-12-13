/*
 * 門風 scenery (1.4.212, 3D pass in 1.4.213, detail pass in 1.4.218):
 * everything above the waterline (0..WATER_TOP), plus reflections and sea
 * life just below it.
 *
 *   東 E  破邊洲 sea stack + 萬宜水庫東壩 (dolos armour) + 糧船灣洲 columns (morning)
 *   南 S  維港夜景：港島天際線 + 太平山 + 山頂纜車 + 天星小輪，深藍夜海 (night)
 *   西 W  天壇大佛 + 268 級石階 + 寶蓮寺 + 昂坪360 + 大澳棚屋
 *         + 國泰航班 + 中華白海豚 (morning)
 *   北 N  米埔自然保護區 + 深圳天際線（平安金融中心、華潤春筍、深圳灣大橋）(morning)
 *
 * Landmarks are drawn in "scene units" and magnified by SZ about the
 * waterline (drawScenery / renderStatic apply the transform), so a scene's
 * `static` / `front` receive width = view.width / SZ. Sky, sun, clouds,
 * planes (`sky` / `animate`) and underwater life (`under`) use plain world
 * units. Pure canvas drawing, no game state. Static layers are cached in
 * an offscreen canvas keyed by scene|width|pixel scale|top.
 */

/** Magnification of the landmark layer about the waterline. */
const SZ = 1.6;

const TAU = Math.PI * 2;

/** Deterministic PRNG so every device draws the same skyline. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ *
 * Shared helpers
 * ------------------------------------------------------------------ */

/** Rolling ridge. `haze` lightens the foot of the range (aerial perspective),
 *  which is the main depth cue between overlapping layers. */
function ridge(c, width, top, { seed, step, minY, maxY, fill, haze = null }) {
  const rand = seeded(seed);
  const pts = [];
  for (let x = -step; x <= width + step; x += step) {
    pts.push([x + (rand() - 0.5) * step * 0.5, minY + rand() * (maxY - minY)]);
  }
  const p = new Path2D();
  p.moveTo(-step, top);
  p.lineTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    p.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
  }
  p.lineTo(width + step, top);
  p.closePath();
  c.fillStyle = fill;
  c.fill(p);
  if (haze) {
    const g = c.createLinearGradient(0, minY, 0, top);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)');
    g.addColorStop(1, haze);
    c.fillStyle = g;
    c.fill(p);
  }
}

/** Light one side of a peak and shade the other, split at the ridge line. */
function peakShade(c, path, x0, peakX, x1, sunLeft, lit = 0.26, dark = 0.3) {
  const f = Math.min(0.9, Math.max(0.1, (peakX - x0) / (x1 - x0)));
  const L = (a) => `rgba(255, 240, 210, ${a})`;
  const D = (a) => `rgba(8, 26, 30, ${a})`;
  const g = c.createLinearGradient(x0, 0, x1, 0);
  if (sunLeft) {
    g.addColorStop(0, L(lit * 0.4));
    g.addColorStop(f - 0.07, L(lit));
    g.addColorStop(f, L(lit * 0.2));
    g.addColorStop(f + 0.07, D(dark));
    g.addColorStop(1, D(dark * 0.7));
  } else {
    g.addColorStop(0, D(dark * 0.7));
    g.addColorStop(f - 0.07, D(dark));
    g.addColorStop(f, D(dark * 0.2));
    g.addColorStop(f + 0.07, L(lit));
    g.addColorStop(1, L(lit * 0.4));
  }
  c.fillStyle = g;
  c.fill(path);
}

/** Box with a lit front, a shaded side face and a roof face (3D extrusion). */
function extrude(c, x, yTop, w, base, d, front, side, roof) {
  const rise = d * 0.6;
  c.fillStyle = side;
  c.beginPath();
  c.moveTo(x + w, yTop);
  c.lineTo(x + w + d, yTop - rise);
  c.lineTo(x + w + d, base);
  c.lineTo(x + w, base);
  c.closePath();
  c.fill();
  c.fillStyle = roof;
  c.beginPath();
  c.moveTo(x, yTop);
  c.lineTo(x + d, yTop - rise);
  c.lineTo(x + w + d, yTop - rise);
  c.lineTo(x + w, yTop);
  c.closePath();
  c.fill();
  c.fillStyle = front;
  c.fillRect(x, yTop, w, base - yTop);
}

function ellipse(c, x, y, rx, ry, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fill();
}

function skyGradient(ctx, width, top, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, top);
  for (const [o, col] of stops) g.addColorStop(o, col);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, top + 2);
}

function sun(ctx, x, y, r, core, glowRgb) {
  const glow = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 8);
  glow.addColorStop(0, `rgba(${glowRgb}, 0.8)`);
  glow.addColorStop(0.3, `rgba(${glowRgb}, 0.28)`);
  glow.addColorStop(1, `rgba(${glowRgb}, 0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 8, Math.max(0, y - r * 8), r * 16, r * 16);
  ellipse(ctx, x, y, r, r, core);
}

function clouds(ctx, width, t, fill, rows) {
  const span = width + 300;
  for (const [fx, y, len] of rows) {
    const x = ((fx * span + t * 4) % span) - 150;
    ctx.fillStyle = fill;
    const h = len * 0.06;
    ctx.beginPath();
    ctx.ellipse(x, y, len / 2, h, 0, 0, TAU);
    ctx.ellipse(x - len * 0.18, y - h * 0.6, len / 4, h * 1.1, 0, 0, TAU);
    ctx.ellipse(x + len * 0.15, y - h * 0.8, len / 5, h, 0, 0, TAU);
    ctx.ellipse(x + len * 0.32, y - h * 0.2, len / 7, h * 0.7, 0, 0, TAU);
    ctx.fill();
    // Shaded underside gives the cloud some volume.
    ctx.fillStyle = 'rgba(150, 170, 190, 0.18)';
    ctx.beginPath();
    ctx.ellipse(x + len * 0.04, y + h * 0.45, len * 0.42, h * 0.45, 0, 0, TAU);
    ctx.fill();
  }
}

/** Flapping "V" birds drifting right. */
function birds(ctx, width, t, { color, rows, size = 6, speed = 14 }) {
  const span = width + 80;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  rows.forEach(([fx, y0], i) => {
    const x = ((fx * span + t * (speed + i * 3)) % span) - 40;
    const y = y0 + Math.sin(t * 0.7 + i) * 3;
    const flap = Math.sin(t * 6 + i * 1.7) * size * 0.42;
    ctx.beginPath();
    ctx.moveTo(x - size, y - flap);
    ctx.quadraticCurveTo(x - size / 2, y - size / 2, x, y);
    ctx.quadraticCurveTo(x + size / 2, y - size / 2, x + size, y - flap);
    ctx.stroke();
  });
}

/** Little wooden sampan (街渡 / 舢舨) with an arched canopy. */
function sampan(ctx, x, y, dir, canopy = '#3d5a6c') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.fillStyle = 'rgb(92, 58, 36)';
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.lineTo(12, -4);
  ctx.quadraticCurveTo(15, -6, 16, -8);
  ctx.lineTo(9, 0);
  ctx.lineTo(-11, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = canopy;
  ctx.beginPath();
  ctx.moveTo(-8, -4);
  ctx.quadraticCurveTo(-2, -13, 5, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function voyage(t, x0, x1, speed, offset = 0) {
  const phase = t * speed + offset;
  return { x: x0 + (x1 - x0) * (0.5 + 0.5 * Math.sin(phase)), dir: Math.cos(phase) >= 0 ? 1 : -1 };
}

/* ------------------------------------------------------------------ *
 * 東 — 破邊洲 (morning)
 * ------------------------------------------------------------------ */

/** Hexagonal volcanic columns drawn as prisms: lit face, shaded face and a

/** Run `fn` with the context magnified by `s` about (x, top). */
function scaledAt(c, x, top, s, fn) {
  c.save();
  c.translate(x, top);
  c.scale(s, s);
  c.translate(-x, -top);
  const r = fn();
  c.restore();
  return r;
}

/** Scatter small leafy blobs inside `path` (shrub / tree texture). */
function shrubs(c, path, x0, x1, y0, y1, seed, n, tones) {
  const rand = seeded(seed);
  c.save();
  c.clip(path);
  c.globalAlpha = 0.7;
  for (let i = 0; i < n; i += 1) {
    const x = x0 + rand() * (x1 - x0);
    const y = y0 + rand() * (y1 - y0);
    const r = 0.9 + rand() * 1.8;
    ellipse(c, x, y, r * 1.3, r, tones[Math.floor(rand() * tones.length)]);
  }
  c.restore();
}

/* ------------------------------------------------------------------ *
 * 東 — 破邊洲 + 萬宜水庫東壩 (morning)
 * ------------------------------------------------------------------ */

/** Hexagonal volcanic columns drawn as prisms: lit face, shaded face, a
 *  hexagonal cap, joints, weathering streaks, lichen and a wet tidal band. */
function basalt(c, x0, x1, top, heightAt, seed, { w0 = 4, wr = 2.6 } = {}) {
  const rand = seeded(seed);
  let x = x0;
  while (x < x1) {
    const w = w0 + rand() * wr;
    const h = Math.max(2, heightAt((x - x0) / (x1 - x0)) + (rand() - 0.5) * 3.5);
    const tone = 112 + rand() * 30;
    const lit = `rgb(${(tone + 46) | 0}, ${(tone * 0.92 + 34) | 0}, ${(tone * 0.8 + 22) | 0})`;
    const dark = `rgb(${(tone * 0.58) | 0}, ${(tone * 0.5) | 0}, ${(tone * 0.46) | 0})`;
    const split = w * 0.42;
    c.fillStyle = lit;
    c.fillRect(x, top - h, split + 0.2, h);
    c.fillStyle = dark;
    c.fillRect(x + split, top - h, w - split + 0.3, h);
    c.fillStyle = 'rgba(255, 242, 220, 0.3)';
    c.fillRect(x, top - h, 0.45, h);
    c.fillStyle = `rgb(${(tone + 22) | 0}, ${(tone * 0.95 + 18) | 0}, ${(tone * 0.85 + 10) | 0})`;
    c.beginPath();
    c.moveTo(x, top - h);
    c.lineTo(x + split, top - h - 1.8);
    c.lineTo(x + w, top - h - 0.6);
    c.lineTo(x + w - split * 0.6, top - h + 1);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(30, 20, 18, 0.35)';
    for (let jy = top - h + 6 + rand() * 6; jy < top - 2; jy += 6 + rand() * 9) {
      c.fillRect(x, jy, w, 0.5);
    }
    if (rand() < 0.4) {
      c.fillStyle = 'rgba(52, 38, 30, 0.28)';
      c.fillRect(x + rand() * w * 0.6, top - h + 2, 0.7 + rand() * 0.8, h * (0.3 + rand() * 0.5));
    }
    if (rand() < 0.35) {
      ellipse(c, x + rand() * w, top - h + 3 + rand() * h * 0.6, 0.9, 0.6, 'rgba(222, 176, 80, 0.55)');
    }
    x += w;
  }
  const g = c.createLinearGradient(0, top - 16, 0, top);
  g.addColorStop(0, 'rgba(10, 20, 24, 0)');
  g.addColorStop(1, 'rgba(10, 20, 24, 0.45)');
  c.fillStyle = g;
  c.fillRect(x0, top - 16, x - x0, 16);
  // Wet, barnacled tidal band.
  c.fillStyle = 'rgba(36, 30, 28, 0.5)';
  c.fillRect(x0, top - 4.5, x - x0, 4.5);
  c.fillStyle = 'rgba(210, 205, 190, 0.35)';
  for (let bx = x0; bx < x; bx += 1.6 + rand() * 2) c.fillRect(bx, top - 4.5 + rand() * 3.5, 0.6, 0.5);
}

/** Grass cap hugging the column tops, with shrubs. */
function grassCap(c, x0, x1, top, heightAt, thick, seed) {
  const rand = seeded(seed);
  const p = new Path2D();
  const n = Math.max(24, Math.round((x1 - x0) / 10));
  for (let i = 0; i <= n; i += 1) {
    const f = i / n;
    const y = top - heightAt(f) - 1.5 - rand() * 1.4;
    if (i === 0) p.moveTo(x0, y); else p.lineTo(x0 + (x1 - x0) * f, y);
  }
  for (let i = n; i >= 0; i -= 1) {
    const f = i / n;
    p.lineTo(x0 + (x1 - x0) * f, top - heightAt(f) + thick * (0.6 + 0.4 * Math.sin(f * 9 + seed)));
  }
  p.closePath();
  c.fillStyle = 'rgb(86, 132, 72)';
  c.fill(p);
  const g = c.createLinearGradient(0, top - heightAt(0.5) - 3, 0, top - heightAt(0.5) + thick);
  g.addColorStop(0, 'rgba(210, 236, 150, 0.55)');
  g.addColorStop(1, 'rgba(20, 50, 30, 0.35)');
  c.fillStyle = g;
  c.fill(p);
  shrubs(c, p, x0, x1, top - 120, top, seed + 50, (x1 - x0) / 2.5,
    ['rgba(52, 96, 52, 0.75)', 'rgba(120, 166, 86, 0.7)', 'rgba(70, 116, 60, 0.8)']);
}

/** 萬宜水庫東壩: hills behind, a crest road with lamps, and the seaward
 *  face armoured with thousands of interlocking concrete dolos blocks. */
function eastDam(c, x0, x1, top, out) {
  const span = x1 - x0;
  const hills = new Path2D();
  hills.moveTo(x0 - 10, top);
  hills.lineTo(x0 - 10, top - 48);
  hills.quadraticCurveTo(x0 + span * 0.22, top - 74, x0 + span * 0.42, top - 58);
  hills.quadraticCurveTo(x0 + span * 0.66, top - 44, x0 + span * 0.84, top - 62);
  hills.quadraticCurveTo(x1 + 30, top - 70, x1 + 90, top - 30);
  hills.lineTo(x1 + 90, top);
  hills.closePath();
  c.fillStyle = 'rgb(90, 134, 96)';
  c.fill(hills);
  peakShade(c, hills, x0 - 10, x0 + span * 0.22, x1 + 90, true, 0.22, 0.26);
  shrubs(c, hills, x0 - 10, x1 + 90, top - 76, top - 20, 77, span / 1.6,
    ['rgba(56, 100, 62, 0.6)', 'rgba(136, 176, 110, 0.55)', 'rgba(74, 120, 76, 0.6)']);
  // Bare granite scars on the slopes.
  const rs = seeded(78);
  for (let i = 0; i < span / 60; i += 1) {
    ellipse(c, x0 + rs() * span, top - 34 - rs() * 18, 3 + rs() * 4, 1.2 + rs(), 'rgba(196, 184, 160, 0.55)');
  }
  const crest = top - 24;
  // Crest road + wave wall.
  c.fillStyle = 'rgb(226, 222, 210)';
  c.fillRect(x0 - 10, crest - 5, span + 10, 5);
  c.fillStyle = 'rgba(120, 116, 106, 0.8)';
  c.fillRect(x0 - 10, crest - 1, span + 10, 1.2);
  c.fillStyle = 'rgba(150, 146, 136, 0.9)';
  for (let x = x0 - 8; x < x1; x += 3) c.fillRect(x, crest - 7, 0.5, 2);
  c.fillRect(x0 - 10, crest - 7.2, span + 10, 0.6);
  for (let x = x0 + 12; x < x1 - 4; x += 46) {
    c.fillStyle = 'rgb(90, 96, 100)';
    c.fillRect(x, crest - 17, 0.8, 12);
    c.fillRect(x - 2.4, crest - 17, 3.4, 0.9);
  }
  // Armour slope base.
  const slope = c.createLinearGradient(0, crest, 0, top);
  slope.addColorStop(0, 'rgb(176, 172, 162)');
  slope.addColorStop(1, 'rgb(108, 106, 100)');
  c.fillStyle = slope;
  c.beginPath();
  c.moveTo(x0 - 10, crest);
  c.lineTo(x1, crest);
  c.lineTo(x1 + 16, top);
  c.lineTo(x0 - 10, top);
  c.closePath();
  c.fill();
  // Dolos blocks (H-shaped), bigger toward the sea.
  const rand = seeded(616);
  for (let y = crest + 1.8; y < top + 1; y += 2.5) {
    const f = (y - crest) / (top - crest);
    const sz = 1.3 + f * 1.4;
    const xEnd = x1 + 16 * f;
    for (let x = x0 - 10 + rand() * 3; x < xEnd; x += sz * 2 + rand() * 1.2) {
      const tone = (150 + rand() * 72) | 0;
      c.save();
      c.translate(x, y);
      c.rotate(rand() * Math.PI);
      c.fillStyle = 'rgba(40, 36, 32, 0.35)';
      c.fillRect(-sz + 0.5, -0.35 * sz + 0.6, sz * 2, 0.7 * sz);
      c.fillStyle = `rgb(${tone}, ${tone - 4}, ${tone - 12})`;
      c.fillRect(-sz, -0.35 * sz, sz * 2, 0.7 * sz);
      c.fillRect(-sz, -sz, 0.6 * sz, sz * 2);
      c.fillRect(sz * 0.4, -sz, 0.6 * sz, sz * 2);
      c.restore();
    }
  }
  out.dam = [x0, x1];
}

/** A headland / island: a shrubby hill crown behind a cliff of columns. */
function columnIsland(c, x0, x1, top, cliff, hill, seed) {
  const rand = seeded(seed);
  const crown = new Path2D();
  const n = Math.max(12, Math.round((x1 - x0) / 14));
  crown.moveTo(x0, top);
  for (let i = 0; i <= n; i += 1) {
    const f = i / n;
    const bump = Math.pow(Math.max(0, hill.at(f)), 0.8);
    crown.lineTo(x0 + (x1 - x0) * f, top - cliff(f) - hill.h * bump - rand() * 2);
  }
  crown.lineTo(x1, top);
  crown.closePath();
  c.fillStyle = 'rgb(92, 138, 86)';
  c.fill(crown);
  peakShade(c, crown, x0, x0 + (x1 - x0) * hill.peak, x1, true, 0.22, 0.26);
  shrubs(c, crown, x0, x1, top - 140, top, seed + 7, (x1 - x0) / 1.8,
    ['rgba(54, 98, 56, 0.6)', 'rgba(140, 180, 104, 0.55)', 'rgba(76, 122, 70, 0.6)']);
  basalt(c, x0, x1, top, cliff, seed + 11);
  grassCap(c, x0, x1, top, cliff, 5, seed + 13);
}

/** Sightseeing speedboat (快艇) with a wake. */
function speedboat(ctx, x, y, dir, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  for (let i = 1; i < 6; i += 1) {
    ellipse(ctx, -12 - i * 6, 0.3 + Math.sin(t * 6 + i) * 0.3, 4 - i * 0.5, 0.8, `rgba(255, 255, 255, ${0.7 - i * 0.11})`);
  }
  ctx.fillStyle = '#f4f4ef';
  ctx.beginPath();
  ctx.moveTo(-12, -3.5);
  ctx.lineTo(9, -3.5);
  ctx.quadraticCurveTo(13, -3.5, 14, -5);
  ctx.lineTo(8, 0);
  ctx.lineTo(-11, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1f6fa8';
  ctx.fillRect(-11, -1.4, 19, 1);
  ctx.fillStyle = '#d9e4ea';
  ctx.fillRect(-7, -7.5, 9, 4);
  ctx.fillStyle = 'rgba(40, 70, 90, 0.8)';
  ctx.fillRect(-6, -7, 7, 1.6);
  ctx.fillStyle = '#e8b23a';
  for (const px of [-10, -8, 3, 5]) ellipse(ctx, px, -4.6, 0.8, 1, '#e8b23a');
  ctx.restore();
}

const EAST = {
  sunX: (W) => W * 0.18,
  glint: 'rgba(255, 220, 160, %a)',
  reflect: 0.32,
  static(c, W, top, out) {
    // Far Sai Kung hills with 蚺蛇尖 (Sharp Peak).
    ridge(c, W, top, { seed: 41, step: 220, minY: top - 34, maxY: top - 14, fill: 'rgba(132, 166, 186, 0.55)', haze: 'rgba(240, 236, 220, 0.6)' });
    const sp = W * 0.2;
    const sharp = new Path2D();
    const sPts = [[-150, 0], [-104, 30], [-70, 44], [-46, 62], [-22, 84], [-8, 98], [0, 104], [10, 96],
      [24, 80], [44, 66], [62, 60], [86, 44], [118, 26], [160, 0]];
    sharp.moveTo(sp - 150, top);
    for (let i = 1; i < sPts.length; i += 1) {
      const [ax, ay] = sPts[i - 1];
      const [bx2, by2] = sPts[i];
      sharp.quadraticCurveTo(sp + ax, top - ay, sp + (ax + bx2) / 2, top - (ay + by2) / 2);
    }
    sharp.lineTo(sp + 160, top);
    sharp.closePath();
    c.fillStyle = 'rgba(120, 154, 172, 0.8)';
    c.fill(sharp);
    peakShade(c, sharp, sp - 150, sp, sp + 160, true, 0.16, 0.16);
    const haze = c.createLinearGradient(0, top - 104, 0, top);
    haze.addColorStop(0, 'rgba(236, 236, 222, 0)');
    haze.addColorStop(1, 'rgba(236, 236, 222, 0.55)');
    c.fillStyle = haze;
    c.fill(sharp);

    const cx = W * 0.56;
    out.cx = cx;
    const dEnd = Math.min(W * 0.36, cx - 120);
    eastDam(c, -10, dEnd + 10, top, out);
    // Headland where the dam meets the column cliffs (the geopark face).
    const hl0 = dEnd - 24;
    const hl1 = cx - 74;
    columnIsland(c, hl0, hl1, top, (f) => 30 + 22 * Math.pow(f, 0.7) + 3 * Math.sin(f * 13),
      { h: 26, peak: 0.6, at: (f) => Math.sin(Math.PI * (0.15 + f * 0.7)) }, 301);
    basalt(c, hl1 + 6, hl1 + 17, top, () => 17, 309, { w0: 3, wr: 1 });
    basalt(c, hl1 + 22, hl1 + 28, top, () => 9, 310, { w0: 3, wr: 1 });
    // 破邊洲 itself: a tall stack of columns with a green crown.
    const sw = 118;
    const sh = (f) => 94 + Math.sin(f * Math.PI) * 8 - f * 6;
    basalt(c, cx - sw / 2, cx + sw / 2, top, sh, 302, { w0: 5.5, wr: 2.6 });
    grassCap(c, cx - sw / 2, cx + sw / 2, top, sh, 9, 2);
    // The famous cleft that splits the island, and a sea cave.
    c.fillStyle = 'rgba(18, 16, 18, 0.7)';
    c.beginPath();
    c.moveTo(cx + 14, top - 96);
    c.lineTo(cx + 18, top - 96);
    c.lineTo(cx + 17, top);
    c.lineTo(cx + 12, top);
    c.closePath();
    c.fill();
    ellipse(c, cx - 20, top - 2, 10, 8, 'rgba(14, 18, 22, 0.75)');
    // Low columns trailing east, then 糧船灣洲 islands and headlands to the edge.
    basalt(c, cx + 64, cx + 112, top, (f) => 34 - f * 18, 303);
    const r0 = cx + 140;
    const L = W + 10 - r0;
    const isles = L > 320
      ? [[r0, r0 + L * 0.42, 0], [r0 + L * 0.42 + 46, W + 10, 1]]
      : [[r0, W + 10, 1]];
    out.surf = [cx - sw / 2, cx + sw / 2, hl1, hl1 + 17, cx + 112];
    isles.forEach(([a, b, open], i) => {
      const cliff = open
        ? (f) => 8 + 32 * Math.pow(Math.min(1, f * 1.6), 0.5) + 5 * Math.sin(f * 9)
        : (f) => 6 + 30 * Math.pow(Math.sin(Math.PI * f), 0.45);
      const hill = open
        ? { h: 34, peak: 0.55, at: (f) => Math.sin(Math.PI * Math.min(1, f * 0.95 + 0.05)) }
        : { h: 24, peak: 0.45, at: (f) => Math.sin(Math.PI * f) };
      columnIsland(c, a, b, top, cliff, hill, 304 + i * 20);
      out.surf.push(a, b);
      for (let x = a + 70; x < b; x += 150) out.surf.push(x);
    });
    // Scattered rocks in the channel between the islands.
    const rr = seeded(311);
    for (let i = 0; i < W / 160; i += 1) {
      const x = cx + 80 + rr() * (W - cx - 80);
      basalt(c, x, x + 5 + rr() * 6, top, () => 3 + rr() * 6, 320 + i, { w0: 2.5, wr: 1.5 });
    }
    for (let x = 30; x < dEnd; x += 90) out.surf.push(x);
  },
  sky(ctx, W, top) {
    skyGradient(ctx, W, top, [[0, '#6fb4e0'], [0.5, '#b9ddee'], [0.82, '#ffe3bd'], [1, '#ffd29a']]);
    sun(ctx, this.sunX(W), top - 78, 10, '#fff4d6', '255, 214, 150');
  },
  animate(ctx, W, top, t) {
    clouds(ctx, W, t, 'rgba(255, 255, 255, 0.8)', [[0.1, 30, 160], [0.35, 58, 110], [0.55, 22, 190], [0.8, 48, 130], [0.95, 76, 90]]);
    birds(ctx, W, t, { color: 'rgba(60, 70, 90, 0.7)', rows: [[0.2, 46], [0.5, 30], [0.66, 64], [0.9, 40]], size: 7 });
  },
  front(ctx, W, top, t, data) {
    data.surf.forEach((x, i) => {
      const p = (t * 0.5 + i * 0.37) % 1;
      const h = Math.sin(p * Math.PI) * 9;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.85 * (1 - p)})`;
      for (let s = -2; s <= 2; s += 1) {
        ctx.beginPath();
        ctx.ellipse(x + s * 3, top - 1 - h * (1 - Math.abs(s) * 0.25), 2.4, 1.6 + h * 0.15, 0, 0, TAU);
        ctx.fill();
      }
    });
    for (let x = -10; x < W + 10; x += 8) {
      ellipse(ctx, x + Math.sin(t * 1.3 + x) * 1.5, top - 0.4, 5, 1.3, 'rgba(255, 255, 255, 0.6)');
    }
    const b = voyage(t, W * 0.62, W * 0.96, 0.025);
    speedboat(ctx, b.x, top - 0.6 + Math.sin(t * 2) * 0.5, b.dir, t);
  },
};

/* ------------------------------------------------------------------ *
 * 南 — 維港夜景 + 山頂纜車 (night)
 * ------------------------------------------------------------------ */

/** Two rows of towers; most windows are baked into the static layer and a
 *  subset twinkles in `front`. */
function hkSkyline(c, W, top, out) {
  const rand = seeded(1997);
  const x0 = W * 0.05;
  const x1 = W * 0.97;
  const centre = W * 0.5;
  for (const row of [0, 1]) {
    for (let x = x0 + row * 4; x < x1;) {
      const w = 7 + rand() * 12;
      const near = Math.max(0, 1 - Math.abs(x - centre) / (W * 0.34));
      const h = row === 0 ? 24 + rand() * 20 + near * 30 : 10 + rand() * 16 + near * 14;
      const tone = row === 0 ? [20, 28, 54] : [30, 40, 72];
      const rgb = (m) => `rgb(${(tone[0] * m) | 0}, ${(tone[1] * m) | 0}, ${(tone[2] * m) | 0})`;
      extrude(c, x, top - h, w, top, 2.5 + rand() * 2, rgb(1.15), rgb(0.6), rgb(1.6));
      const warm = rand() < 0.55;
      const density = 0.3 + rand() * 0.3;
      const grid = rand() < 0.25;
      for (let wy = top - h + 2.5; wy < top - 3; wy += 3.2) {
        for (let wx = x + 1.2; wx < x + w - 1.5; wx += 2.6) {
          if (!grid && rand() > density) continue;
          if (rand() < 0.12) out.windows.push([wx, wy, rand() * TAU, warm]);
          else {
            c.fillStyle = warm ? 'rgba(255, 214, 140, 0.8)' : 'rgba(190, 225, 255, 0.75)';
            c.fillRect(wx, wy, 1.4, 1.5);
          }
        }
      }
      if (rand() < 0.3) {
        const ant = 4 + rand() * 6;
        c.strokeStyle = 'rgba(150, 160, 190, 0.7)';
        c.lineWidth = 0.5;
        c.beginPath();
        c.moveTo(x + w / 2, top - h);
        c.lineTo(x + w / 2, top - h - ant);
        c.stroke();
        out.beacons.push([x + w / 2, top - h - ant, rand() * TAU]);
      }
      if (rand() < 0.22) out.crowns.push([x, top - h - 0.6, w, rand() * 360]);
      x += w + (row ? 3 + rand() * 6 : rand() * 1.2);
    }
  }
}

function ifc(c, x, top) {
  const h = 74;
  extrude(c, x - 8, top - h + 12, 16, top, 5, 'rgb(48, 66, 100)', 'rgb(26, 36, 58)', 'rgb(80, 100, 140)');
  c.fillStyle = 'rgb(44, 60, 92)';
  c.fillRect(x - 6, top - h + 6, 12, 8);
  c.fillRect(x - 4.5, top - h + 1, 9, 6);
  c.fillStyle = 'rgb(96, 120, 160)';
  for (const dx of [-4.5, -1.5, 1.5, 4.5]) {
    c.beginPath();
    c.moveTo(x + dx - 0.8, top - h + 1);
    c.lineTo(x + dx, top - h - 4);
    c.lineTo(x + dx + 0.8, top - h + 1);
    c.fill();
  }
  c.fillStyle = 'rgba(170, 210, 255, 0.4)';
  for (let y = top - h + 14; y < top - 4; y += 2.4) c.fillRect(x - 7, y, 14, 0.6);
  c.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let y = top - h + 14; y < top - 4; y += 2.4) c.fillRect(x - 8, y, 0.7, 0.6);
}

function boc(c, x, top) {
  const h = 66;
  c.fillStyle = 'rgb(22, 30, 50)';
  c.beginPath();
  c.moveTo(x + 9, top);
  c.lineTo(x + 9, top - h + 8);
  c.lineTo(x + 14, top - h + 5);
  c.lineTo(x + 14, top);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgb(40, 54, 86)';
  c.beginPath();
  c.moveTo(x - 9, top);
  c.lineTo(x - 9, top - h + 18);
  c.lineTo(x + 2, top - h);
  c.lineTo(x + 9, top - h + 8);
  c.lineTo(x + 9, top);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(230, 240, 255, 0.85)';
  c.lineWidth = 0.55;
  for (let y = top; y > top - h + 20; y -= 14) {
    c.beginPath();
    c.moveTo(x - 9, y);
    c.lineTo(x + 9, y - 14);
    c.moveTo(x + 9, y);
    c.lineTo(x - 9, y - 14);
    c.stroke();
  }
  c.strokeRect(x - 9, top - h + 18, 18, h - 18);
  c.lineWidth = 0.6;
  c.beginPath();
  c.moveTo(x - 1, top - h + 4);
  c.lineTo(x - 1, top - h - 9);
  c.moveTo(x + 4, top - h + 4);
  c.lineTo(x + 4, top - h - 7);
  c.stroke();
}

function centralPlaza(c, x, top) {
  const h = 60;
  extrude(c, x - 7, top - h, 14, top, 4, 'rgb(40, 54, 88)', 'rgb(22, 30, 52)', 'rgb(70, 86, 120)');
  c.fillStyle = 'rgb(36, 48, 80)';
  c.beginPath();
  c.moveTo(x - 7, top - h);
  c.lineTo(x, top - h - 8);
  c.lineTo(x + 7, top - h);
  c.fill();
  c.fillStyle = 'rgba(255, 220, 150, 0.5)';
  for (let y = top - h + 3; y < top - 3; y += 2.6) c.fillRect(x - 6, y, 12, 0.6);
  c.strokeStyle = 'rgb(150, 160, 190)';
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(x, top - h - 8);
  c.lineTo(x, top - h - 18);
  c.stroke();
  return { x, y: top - h - 3 };
}

/** 中環中心 The Center: a stepped tower whose neon bands change colour. */
function theCenter(c, x, top, out) {
  const tiers = [[9, 40], [7.5, 54], [6, 64], [4, 70]];
  tiers.forEach(([hw, h]) => {
    extrude(c, x - hw, top - h, hw * 2, top, 2.5, 'rgb(34, 44, 76)', 'rgb(20, 26, 46)', 'rgb(60, 74, 110)');
    out.bands.push([x - hw, top - h, hw * 2]);
  });
  c.strokeStyle = 'rgba(160, 170, 200, 0.8)';
  c.lineWidth = 0.5;
  c.beginPath();
  c.moveTo(x, top - 70);
  c.lineTo(x, top - 80);
  c.stroke();
}

/** 長江集團中心: a plain square box lit as a regular grid. */
function cheungKong(c, x, top) {
  extrude(c, x - 8, top - 68, 16, top, 4, 'rgb(36, 46, 72)', 'rgb(20, 26, 44)', 'rgb(64, 78, 110)');
  c.fillStyle = 'rgba(210, 232, 255, 0.85)';
  for (let y = top - 65; y < top - 3; y += 3) {
    for (let wx = x - 7; wx < x + 7; wx += 2.4) c.fillRect(wx, y, 1.3, 1.6);
  }
}

/** 合和中心: a lit cylinder with a revolving restaurant drum on top. */
function hopewell(c, x, top) {
  const h = 58;
  const g = c.createLinearGradient(x - 6, 0, x + 6, 0);
  g.addColorStop(0, 'rgb(56, 70, 104)');
  g.addColorStop(0.4, 'rgb(40, 52, 84)');
  g.addColorStop(1, 'rgb(16, 22, 40)');
  c.fillStyle = g;
  c.fillRect(x - 6, top - h, 12, h);
  ellipse(c, x, top - h, 6, 1.6, 'rgb(70, 86, 120)');
  c.fillStyle = 'rgb(44, 56, 90)';
  c.fillRect(x - 7, top - h - 4, 14, 4);
  ellipse(c, x, top - h - 4, 7, 1.6, 'rgb(80, 96, 130)');
  c.fillStyle = 'rgba(255, 214, 140, 0.75)';
  for (let y = top - h + 3; y < top - 3; y += 2.8) c.fillRect(x - 5.4, y, 10.8, 0.7);
  c.fillStyle = 'rgba(255, 120, 200, 0.9)';
  c.fillRect(x - 7, top - h - 2.4, 14, 0.9);
}

const SOUTH = {
  sunX: (W) => W * 0.52,
  glint: null,
  reflect: 0.45,
  static(c, W, top, out) {
    const px = Math.max(90, W * 0.28);
    out.peak = px;
    // 太平山 ridge behind the city.
    const ridgeP = new Path2D();
    ridgeP.moveTo(-10, top);
    ridgeP.lineTo(-10, top - 40);
    ridgeP.quadraticCurveTo(px - 110, top - 52, px - 24, top - 76);
    ridgeP.lineTo(px + 22, top - 78);
    ridgeP.quadraticCurveTo(px + 150, top - 62, W * 0.6, top - 52);
    ridgeP.quadraticCurveTo(W * 0.78, top - 42, W * 0.86, top - 56);
    ridgeP.quadraticCurveTo(W * 0.95, top - 62, W + 10, top - 44);
    ridgeP.lineTo(W + 10, top);
    ridgeP.closePath();
    c.fillStyle = 'rgb(16, 28, 50)';
    c.fill(ridgeP);
    peakShade(c, ridgeP, -10, px, W + 10, false, 0.08, 0.3);
    shrubs(c, ridgeP, -10, W + 10, top - 80, top - 30, 56, W / 2,
      ['rgba(8, 18, 34, 0.25)', 'rgba(34, 50, 76, 0.22)']);
    // Mid-Levels towers on the slope, with their own lights.
    const rand = seeded(55);
    for (let i = 0; i < W / 22; i += 1) {
      const x = rand() * W;
      const h = 8 + rand() * 10;
      const base = top - 20 - rand() * 16;
      extrude(c, x, base - h, 4 + rand() * 3, base, 1.5, 'rgb(28, 38, 64)', 'rgb(16, 22, 40)', 'rgb(50, 62, 92)');
      for (let wy = base - h + 2; wy < base - 1; wy += 3) {
        if (rand() < 0.6) {
          c.fillStyle = 'rgba(255, 220, 150, 0.7)';
          c.fillRect(x + 1, wy, 1.2, 1.2);
        }
      }
    }
    for (let i = 0; i < W / 9; i += 1) {
      out.windows.push([rand() * W, top - 18 - rand() * 30, rand() * TAU, true]);
    }
    // 凌霄閣 (Peak Tower): the upturned "wok" on the summit.
    c.fillStyle = 'rgb(60, 70, 96)';
    c.fillRect(px - 5, top - 84, 10, 7);
    c.beginPath();
    c.moveTo(px - 14, top - 91);
    c.quadraticCurveTo(px, top - 82, px + 14, top - 91);
    c.lineTo(px + 10, top - 84);
    c.lineTo(px - 10, top - 84);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255, 226, 150, 0.95)';
    c.fillRect(px - 9, top - 87, 18, 1.2);
    c.fillStyle = 'rgba(200, 230, 255, 0.8)';
    c.fillRect(px - 4, top - 82, 8, 1);
    // 山頂纜車 track down to Central, with sleepers.
    out.track = [px + 14, top - 76, px + 130, top - 20];
    c.strokeStyle = 'rgba(200, 180, 140, 0.6)';
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(out.track[0], out.track[1]);
    c.lineTo(out.track[2], out.track[3]);
    c.stroke();
    c.fillStyle = 'rgba(255, 236, 180, 0.7)';
    for (let f = 0.05; f < 1; f += 0.1) {
      ellipse(c, out.track[0] + (out.track[2] - out.track[0]) * f - 2, out.track[1] + (out.track[3] - out.track[1]) * f - 1, 0.6, 0.6, 'rgba(255, 236, 180, 0.8)');
    }
    hkSkyline(c, W, top, out);
    theCenter(c, W * 0.35, top, out);
    scaledAt(c, W * 0.41, top, 1.4, () => ifc(c, W * 0.41, top));
    cheungKong(c, W * 0.47, top);
    scaledAt(c, W * 0.52, top, 1.3, () => boc(c, W * 0.52, top));
    const cp = scaledAt(c, W * 0.62, top, 1.35, () => centralPlaza(c, W * 0.62, top));
    out.plaza = { x: cp.x, y: top + (cp.y - top) * 1.35 };
    hopewell(c, W * 0.69, top);
    // Convention Centre wing on the harbourfront.
    const hx = W * 0.64;
    c.fillStyle = 'rgb(54, 66, 98)';
    c.beginPath();
    c.moveTo(hx, top);
    c.quadraticCurveTo(hx + 24, top - 18, hx + 56, top - 3);
    c.lineTo(hx + 56, top);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(200, 220, 255, 0.6)';
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(hx + 4, top - 2);
    c.quadraticCurveTo(hx + 24, top - 15, hx + 52, top - 3);
    c.stroke();
    // Waterfront: piers, promenade lights.
    c.fillStyle = 'rgb(14, 20, 36)';
    c.fillRect(W * 0.05, top - 2, W * 0.92, 2);
    for (let x = W * 0.05; x < W * 0.97; x += 6) out.windows.push([x, top - 2.5, x, true]);
    out.wheel = { x: W * 0.455, y: top - 21, r: 17 };
    out.beams = [[W * 0.41, top - 104], [W * 0.52, top - 92], [W * 0.62, top - 92], [W * 0.35, top - 80]];
  },
  sky(ctx, W, top) {
    skyGradient(ctx, W, top, [[0, '#040820'], [0.55, '#0e1a44'], [0.88, '#26306a'], [1, '#463a78']]);
    const mx = W * 0.84;
    const my = top * 0.2;
    const glow = ctx.createRadialGradient(mx, my, 2, mx, my, 50);
    glow.addColorStop(0, 'rgba(255, 248, 220, 0.35)');
    glow.addColorStop(1, 'rgba(255, 248, 220, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(mx - 50, my - 50, 100, 100);
    ellipse(ctx, mx, my, 9, 9, '#fff6d8');
    ellipse(ctx, mx + 4, my - 2, 7.6, 7.6, '#0e1a44');
  },
  animate(ctx, W, top, t, data) {
    for (const [x, y, p] of data.stars) {
      const a = 0.35 + 0.45 * Math.sin(t * 1.7 + p);
      if (a > 0.1) ellipse(ctx, x, y, 0.8, 0.8, `rgba(255, 255, 255, ${a})`);
    }
  },
  front(ctx, W, top, t, data) {
    data.beams.forEach(([bx, by], i) => {
      const on = Math.sin(t * 0.6 + i * 2.1);
      if (on < 0.2) return;
      const rgb = ['120, 255, 200', '130, 180, 255', '255, 120, 220', '255, 230, 120'][i % 4];
      const ang = -Math.PI / 2 + Math.sin(t * 0.9 + i) * 0.7;
      ctx.strokeStyle = `rgba(${rgb}, ${0.28 * on})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(ang) * 160, by + Math.sin(ang) * 160);
      ctx.stroke();
    });
    for (const [x, y, p, warm] of data.windows) {
      const a = 0.55 + 0.35 * Math.sin(t * 0.9 + p);
      ctx.fillStyle = warm ? `rgba(255, 214, 140, ${a})` : `rgba(190, 225, 255, ${a})`;
      ctx.fillRect(x, y, 1.5, 1.5);
    }
    for (const [x, y, p] of data.beacons) {
      if (Math.sin(t * 2.4 + p) > 0.3) ellipse(ctx, x, y, 0.9, 0.9, 'rgba(255, 70, 60, 0.95)');
    }
    for (const [x, y, w, hue0] of data.crowns) {
      ctx.fillStyle = `hsla(${(hue0 + t * 20) % 360}, 80%, 65%, 0.8)`;
      ctx.fillRect(x, y, w, 0.9);
    }
    data.bands.forEach(([x, y, w], i) => {
      ctx.fillStyle = `hsla(${(t * 50 + i * 60) % 360}, 95%, 60%, 0.95)`;
      ctx.fillRect(x, y, w, 1.1);
    });
    const hue = (t * 40) % 360;
    ctx.fillStyle = `hsla(${hue}, 90%, 62%, 0.95)`;
    ctx.beginPath();
    ctx.moveTo(data.plaza.x - 8, data.plaza.y + 3);
    ctx.lineTo(data.plaza.x, data.plaza.y - 6);
    ctx.lineTo(data.plaza.x + 8, data.plaza.y + 3);
    ctx.fill();
    // 摩天輪.
    const { x: wx, y: wy, r } = data.wheel;
    ctx.strokeStyle = 'rgba(220, 230, 255, 0.55)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(wx - 6, top);
    ctx.lineTo(wx, wy);
    ctx.lineTo(wx + 6, top);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(wx, wy, r, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 16; i += 1) {
      const a = t * 0.25 + (i / 16) * TAU;
      const x = wx + Math.cos(a) * r;
      const y = wy + Math.sin(a) * r;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(x, y);
      ctx.stroke();
      ellipse(ctx, x, y, 1.3, 1.3, `hsl(${(i * 22 + t * 30) % 360}, 90%, 70%)`);
    }
    // 山頂纜車 tram shuttling up and down.
    const [ax, ay, bx2, by2] = data.track;
    const f = 0.5 + 0.5 * Math.sin(t * 0.18);
    const tx = ax + (bx2 - ax) * f;
    const ty = ay + (by2 - ay) * f;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(Math.atan2(by2 - ay, bx2 - ax));
    ctx.fillStyle = '#b3261e';
    ctx.fillRect(-7, -4.5, 14, 5);
    ctx.fillStyle = '#efe6cf';
    ctx.fillRect(-7, -1.2, 14, 1);
    ctx.fillStyle = 'rgba(255, 230, 160, 0.95)';
    for (const dx of [-5.5, -2.5, 0.5, 3.5]) ctx.fillRect(dx, -3.7, 2, 1.8);
    ctx.restore();
    // 天星小輪 crossing the harbour.
    const s = voyage(t, W * 0.2, W * 0.85, 0.02);
    ctx.save();
    ctx.translate(s.x, top - 0.5 + Math.sin(t * 1.2) * 0.6);
    ctx.scale(s.dir, 1);
    ctx.fillStyle = '#1f6b4f';
    ctx.fillRect(-17, -4, 34, 4);
    ctx.fillStyle = '#f4f1e6';
    ctx.fillRect(-13, -8.5, 26, 4.5);
    ctx.fillStyle = '#1f6b4f';
    ctx.fillRect(-13, -9.4, 26, 1);
    ctx.fillStyle = 'rgba(255, 220, 140, 0.95)';
    for (let x = -11; x < 12; x += 3.4) ctx.fillRect(x, -7.4, 2, 1.8);
    ctx.fillStyle = '#c62828';
    ctx.fillRect(-1, -12, 2, 3);
    ctx.restore();
  },
};

/* ------------------------------------------------------------------ *
 * 西 — 天壇大佛 + 大澳 + 赤鱲角機場航班 (morning)
 * ------------------------------------------------------------------ */

function stiltHouses(c, x1, top) {
  const hill = new Path2D();
  hill.moveTo(0, top);
  hill.lineTo(0, top - 52);
  hill.quadraticCurveTo(x1 * 0.35, top - 70, x1 * 0.7, top - 38);
  hill.quadraticCurveTo(x1 * 0.95, top - 22, x1 * 1.2, top);
  hill.closePath();
  c.fillStyle = 'rgb(70, 112, 86)';
  c.fill(hill);
  peakShade(c, hill, 0, x1 * 0.3, x1 * 1.2, true);
  shrubs(c, hill, 0, x1 * 1.2, top - 72, top - 10, 74, x1 / 1.5,
    ['rgba(44, 86, 60, 0.6)', 'rgba(120, 164, 110, 0.55)']);
  const rand = seeded(73);
  const deck = top - 10;
  const roofs = ['#b5533c', '#3f7f86', '#8a8f96', '#c9a15a', '#9c3b2e', '#6f7d86'];
  c.fillStyle = 'rgba(20, 30, 30, 0.35)';
  c.fillRect(0, deck, x1, top - deck);
  c.strokeStyle = 'rgba(70, 48, 34, 0.95)';
  c.lineWidth = 1.1;
  for (let x = 3; x < x1; x += 5) {
    c.beginPath();
    c.moveTo(x, deck);
    c.lineTo(x + (rand() - 0.5) * 2, top + 2);
    c.stroke();
  }
  c.strokeStyle = 'rgba(70, 48, 34, 0.6)';
  c.lineWidth = 0.5;
  for (let x = 3; x < x1 - 5; x += 10) {
    c.beginPath();
    c.moveTo(x, deck + 1);
    c.lineTo(x + 5, top - 1);
    c.stroke();
  }
  c.fillStyle = 'rgb(112, 80, 56)';
  c.fillRect(0, deck - 2, x1, 3);
  for (let x = 2; x < x1 - 20;) {
    const w = 16 + rand() * 14;
    const h = 10 + rand() * 9;
    const light = rand() < 0.5;
    const roof = roofs[Math.floor(rand() * roofs.length)];
    extrude(c, x, deck - 2 - h, w, deck - 2, 4,
      light ? 'rgb(226, 200, 164)' : 'rgb(204, 176, 142)',
      light ? 'rgb(160, 136, 108)' : 'rgb(144, 120, 96)',
      roof);
    // Corrugated roof ridges.
    c.strokeStyle = 'rgba(30, 30, 30, 0.25)';
    c.lineWidth = 0.4;
    for (let rx = x + 1.5; rx < x + w; rx += 1.6) {
      c.beginPath();
      c.moveTo(rx, deck - 2 - h);
      c.lineTo(rx + 4, deck - 2 - h - 2.4);
      c.stroke();
    }
    // Door, window with shutters, and a laundry line.
    c.fillStyle = 'rgba(60, 46, 36, 0.85)';
    c.fillRect(x + w * 0.62, deck - 2 - h * 0.7, 3, h * 0.7);
    c.fillStyle = 'rgba(70, 110, 130, 0.85)';
    c.fillRect(x + w * 0.22, deck - 2 - h * 0.66, 3.6, 3.2);
    c.fillStyle = 'rgba(60, 46, 36, 0.6)';
    c.fillRect(x + w * 0.22 - 1, deck - 2 - h * 0.66, 0.8, 3.2);
    c.fillRect(x + w * 0.22 + 3.8, deck - 2 - h * 0.66, 0.8, 3.2);
    if (rand() < 0.5) {
      c.strokeStyle = 'rgba(80, 70, 60, 0.7)';
      c.beginPath();
      c.moveTo(x, deck - 6);
      c.lineTo(x + w, deck - 6);
      c.stroke();
      ['#d84a3a', '#ffffff', '#3a7bd5', '#f2c94c'].forEach((col, k) => {
        c.fillStyle = col;
        c.fillRect(x + 2 + k * 3.4, deck - 6, 2, 2.4);
      });
    }
    // Ladder down to the water.
    if (rand() < 0.5) {
      c.strokeStyle = 'rgba(90, 64, 44, 0.9)';
      c.lineWidth = 0.4;
      const lx = x + w * 0.4;
      c.strokeRect(lx, deck, 2, top - deck);
      for (let ly = deck + 2; ly < top; ly += 2) {
        c.beginPath();
        c.moveTo(lx, ly);
        c.lineTo(lx + 2, ly);
        c.stroke();
      }
    }
    x += w + 5 + rand() * 6;
  }
  // 曬鹹魚 rack.
  const rx = x1 * 0.55;
  c.strokeStyle = 'rgb(90, 64, 44)';
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(rx - 14, deck - 2);
  c.lineTo(rx - 14, deck - 30);
  c.lineTo(rx + 14, deck - 30);
  c.lineTo(rx + 14, deck - 2);
  c.stroke();
  for (let fx = rx - 11; fx <= rx + 11; fx += 3.6) ellipse(c, fx, deck - 25, 1.1, 3.4, 'rgb(196, 170, 120)');
}

/** 天壇大佛 seated on a lotus on the three-tier altar: right hand raised
 *  (abhaya mudra), left hand resting on the lap, curled hair with the
 *  ushnisha, long earlobes and a robe draped over the shoulders.
 *  Unit height ≈ 64 (altar 14 + figure 50), drawn at scale `s`. */
function bigBuddha(c, x, base, s) {
  c.save();
  c.translate(x, base);
  c.scale(s, s);
  // Three-tier white altar with balustrades.
  [[30, 0, 5], [25, 5, 5], [20, 10, 4]].forEach(([hw, y, h]) => {
    c.fillStyle = 'rgb(214, 208, 196)';
    c.fillRect(-hw, -y - h, hw * 2, h);
    c.fillStyle = 'rgba(110, 100, 88, 0.45)';
    c.fillRect(hw - 6, -y - h, 6, h);
    c.fillStyle = 'rgb(252, 250, 244)';
    c.fillRect(-hw - 0.6, -y - h, hw * 2 + 1.2, 1.1);
    c.fillStyle = 'rgba(140, 130, 116, 0.7)';
    for (let bx = -hw + 1.2; bx < hw - 0.8; bx += 2) c.fillRect(bx, -y - h + 1.2, 0.45, 1.8);
  });
  const by = -14;
  const bronze = c.createLinearGradient(-20, by - 50, 22, by);
  bronze.addColorStop(0, '#fbe2a2');
  bronze.addColorStop(0.35, '#d7a95b');
  bronze.addColorStop(0.7, '#946a33');
  bronze.addColorStop(1, '#4e3818');
  const outline = 'rgba(40, 26, 10, 0.75)';
  c.lineJoin = 'round';
  c.lineCap = 'round';
  // Lotus throne.
  ellipse(c, 0, by - 1.5, 19, 2.6, '#6e4c22');
  for (let i = -4; i <= 4; i += 1) {
    const px = i * 4.2;
    c.beginPath();
    c.moveTo(px - 2.7, by - 1);
    c.quadraticCurveTo(px - 2.5, by - 5.4, px, by - 7.2);
    c.quadraticCurveTo(px + 2.5, by - 5.4, px + 2.7, by - 1);
    c.closePath();
    c.fillStyle = bronze;
    c.fill();
    c.strokeStyle = outline;
    c.lineWidth = 0.35;
    c.stroke();
  }
  // Body silhouette: crossed legs, torso, neck, head, ears, ushnisha.
  const fig = new Path2D();
  fig.ellipse(0, by - 9.5, 17.5, 4.8, 0, 0, TAU);
  fig.moveTo(-10.5, by - 10);
  fig.quadraticCurveTo(-12.2, by - 24, -10.6, by - 31);
  fig.quadraticCurveTo(-6, by - 34.4, -3, by - 34.6);
  fig.lineTo(3, by - 34.6);
  fig.quadraticCurveTo(6, by - 34.4, 10.6, by - 31);
  fig.quadraticCurveTo(12.2, by - 24, 10.5, by - 10);
  fig.closePath();
  fig.rect(-2.3, by - 37.5, 4.6, 4);
  fig.ellipse(0, by - 41.6, 5.2, 6, 0, 0, TAU);
  fig.ellipse(0, by - 48, 3.2, 2.5, 0, 0, TAU);
  fig.ellipse(-5.3, by - 40.4, 1.3, 3.7, 0, 0, TAU);
  fig.ellipse(5.3, by - 40.4, 1.3, 3.7, 0, 0, TAU);
  c.strokeStyle = outline;
  c.lineWidth = 1.1;
  c.stroke(fig);
  c.fillStyle = bronze;
  c.fill(fig);
  // Arms: outline pass, then bronze.
  const arms = (lw, style) => {
    c.strokeStyle = style;
    c.lineWidth = lw + 1.1;
    c.beginPath();
    c.moveTo(-10, by - 30);
    c.quadraticCurveTo(-15, by - 25, -14.6, by - 18.5);
    c.lineTo(-15.6, by - 28);
    c.stroke();
    c.beginPath();
    c.moveTo(10, by - 30);
    c.quadraticCurveTo(14.5, by - 24, 13.4, by - 17);
    c.lineTo(5, by - 13.6);
    c.stroke();
  };
  arms(0.2, outline);
  c.strokeStyle = bronze;
  c.lineWidth = 3.4;
  c.beginPath();
  c.moveTo(-10, by - 30);
  c.quadraticCurveTo(-15, by - 25, -14.6, by - 18.5);
  c.lineTo(-15.6, by - 28);
  c.stroke();
  c.beginPath();
  c.moveTo(10, by - 30);
  c.quadraticCurveTo(14.5, by - 24, 13.4, by - 17);
  c.lineTo(5, by - 13.6);
  c.stroke();
  // Raised right hand (palm out, fingers up) and resting left hand.
  const hand = new Path2D();
  hand.ellipse(-15.8, by - 30.4, 2.1, 2.6, 0, 0, TAU);
  for (const fx of [-17.2, -16.2, -15.2, -14.3]) hand.rect(fx - 0.4, by - 34.4, 0.85, 3.4);
  hand.ellipse(4, by - 13.4, 2.8, 1.4, 0, 0, TAU);
  c.strokeStyle = outline;
  c.lineWidth = 0.7;
  c.stroke(hand);
  c.fillStyle = bronze;
  c.fill(hand);
  // Robe: draped over both shoulders, V neckline, folds over the legs.
  c.strokeStyle = 'rgba(70, 46, 16, 0.6)';
  c.lineWidth = 0.45;
  c.beginPath();
  c.moveTo(-3.6, by - 34.4);
  c.quadraticCurveTo(0, by - 28, 4, by - 34.4);
  c.moveTo(9.6, by - 31);
  c.quadraticCurveTo(4, by - 22, -8.5, by - 12.5);
  c.moveTo(10.4, by - 26);
  c.quadraticCurveTo(6, by - 19, -2, by - 12);
  c.moveTo(-9.8, by - 29);
  c.quadraticCurveTo(-9.6, by - 20, -8, by - 13);
  for (let i = -3; i <= 3; i += 1) {
    c.moveTo(i * 4.4 - 1, by - 13.6);
    c.quadraticCurveTo(i * 4.4 + 1, by - 9, i * 4.8, by - 5.2);
  }
  c.stroke();
  // Curled hair (螺髮) on the crown and ushnisha.
  c.fillStyle = 'rgba(60, 38, 14, 0.55)';
  for (let yy = by - 50; yy < by - 43; yy += 1.1) {
    for (let xx = -5; xx <= 5; xx += 1.1) {
      const dx = xx / 5.2;
      const dy = (yy - (by - 41.6)) / 6;
      const inHead = dx * dx + dy * dy < 1 && yy < by - 44;
      const ux = xx / 3.2;
      const uy = (yy - (by - 48)) / 2.5;
      if (inHead || ux * ux + uy * uy < 1) ellipse(c, xx + ((yy * 7) % 1) * 0.3, yy, 0.32, 0.32, 'rgba(60, 38, 14, 0.55)');
    }
  }
  // Face: lowered eyes, brows, nose, lips, 白毫.
  c.strokeStyle = 'rgba(50, 30, 10, 0.75)';
  c.lineWidth = 0.35;
  c.beginPath();
  c.moveTo(-3.3, by - 41.6);
  c.quadraticCurveTo(-2.2, by - 41, -1.1, by - 41.6);
  c.moveTo(1.1, by - 41.6);
  c.quadraticCurveTo(2.2, by - 41, 3.3, by - 41.6);
  c.moveTo(-3.6, by - 43);
  c.quadraticCurveTo(-2.2, by - 43.8, -0.6, by - 43.1);
  c.moveTo(0.6, by - 43.1);
  c.quadraticCurveTo(2.2, by - 43.8, 3.6, by - 43);
  c.moveTo(0, by - 42.6);
  c.lineTo(-0.4, by - 39.8);
  c.lineTo(0.5, by - 39.6);
  c.moveTo(-1.2, by - 38.4);
  c.quadraticCurveTo(0, by - 37.9, 1.2, by - 38.4);
  c.stroke();
  ellipse(c, 0, by - 44.2, 0.4, 0.4, 'rgba(255, 240, 200, 0.9)');
  // Neck folds (三道).
  c.beginPath();
  c.moveTo(-2, by - 35.8);
  c.lineTo(2, by - 35.8);
  c.moveTo(-2.1, by - 36.8);
  c.lineTo(2.1, by - 36.8);
  c.stroke();
  // Specular highlights from the morning sun on the left.
  ellipse(c, -2, by - 43.5, 1.4, 2, 'rgba(255, 246, 214, 0.55)');
  ellipse(c, -6.6, by - 25, 1.4, 5, 'rgba(255, 246, 214, 0.3)');
  ellipse(c, -12, by - 10.5, 3.5, 1.4, 'rgba(255, 246, 214, 0.3)');
  c.restore();
}

/** 寶蓮寺 main hall: platform, red walls with columns, double golden eaves. */
function poLin(c, x, y) {
  c.fillStyle = 'rgb(220, 214, 200)';
  c.fillRect(x - 30, y - 3, 60, 3);
  extrude(c, x - 22, y - 13, 44, y - 3, 5, 'rgb(190, 64, 46)', 'rgb(130, 42, 30)', '#d9a634');
  c.fillStyle = 'rgba(120, 30, 20, 0.9)';
  for (let px = x - 20; px <= x + 20; px += 5) c.fillRect(px, y - 13, 0.9, 10);
  c.fillStyle = 'rgba(40, 20, 14, 0.8)';
  c.fillRect(x - 3, y - 10, 6, 7);
  const roof = (cx, ry, hw, rise) => {
    c.fillStyle = '#e0ac35';
    c.beginPath();
    c.moveTo(cx - hw - 4, ry + 1);
    c.quadraticCurveTo(cx - hw, ry, cx - hw + 3, ry - rise);
    c.lineTo(cx + hw - 3, ry - rise);
    c.quadraticCurveTo(cx + hw, ry, cx + hw + 4, ry + 1);
    c.lineTo(cx + hw, ry + 1.6);
    c.lineTo(cx - hw, ry + 1.6);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(120, 76, 10, 0.5)';
    c.fillRect(cx - hw, ry + 0.4, hw * 2, 1.2);
    c.fillStyle = '#f4cc5a';
    c.fillRect(cx - hw + 3, ry - rise - 0.8, hw * 2 - 6, 0.9);
    ellipse(c, cx - hw + 3, ry - rise - 1.4, 0.8, 1.2, '#f4cc5a');
    ellipse(c, cx + hw - 3, ry - rise - 1.4, 0.8, 1.2, '#f4cc5a');
  };
  roof(x, y - 13, 26, 5);
  extrude(c, x - 14, y - 24, 28, y - 18, 3, 'rgb(190, 64, 46)', 'rgb(130, 42, 30)', '#d9a634');
  roof(x, y - 24, 18, 5);
  ellipse(c, x, y - 30.6, 1.2, 1.6, '#f4cc5a');
}

/** Cathay Pacific airliner in side view: white fuselage, jade tail with the
 *  white 翹首振翅 brushwing; `s` scales, `dir` ±1 (nose direction). */
function airliner(ctx, x, y, dir, s, climb) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.rotate(-climb);
  // Far wing.
  ctx.fillStyle = '#b9c2c8';
  ctx.beginPath();
  ctx.moveTo(1, -0.5);
  ctx.lineTo(-4, -4.5);
  ctx.lineTo(-6, -4.5);
  ctx.lineTo(-3, -0.5);
  ctx.fill();
  // Fuselage with belly shading and a grey-green lower cheat line.
  const body = ctx.createLinearGradient(0, -2.3, 0, 2.3);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(0.6, '#eef1f2');
  body.addColorStop(1, '#a9b2b8');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(13, 0.2);
  ctx.quadraticCurveTo(12.6, -2.2, 9, -2.3);
  ctx.lineTo(-9, -2.1);
  ctx.quadraticCurveTo(-13, -1.6, -14.5, -0.6);
  ctx.lineTo(-13, 0.9);
  ctx.quadraticCurveTo(-6, 2.3, 9, 2.2);
  ctx.quadraticCurveTo(12.6, 2, 13, 0.2);
  ctx.fill();
  ctx.fillStyle = 'rgba(120, 140, 136, 0.6)';
  ctx.fillRect(-11, 1.2, 21, 0.5);
  // Tail fin in Cathay jade.
  const fin = new Path2D();
  fin.moveTo(-7.6, -2.1);
  fin.lineTo(-13.6, -10.4);
  fin.lineTo(-10.8, -10.4);
  fin.lineTo(-4.4, -2.1);
  fin.closePath();
  ctx.fillStyle = '#006564';
  ctx.fill(fin);
  // Brushwing: a white calligraphic stroke sweeping up and back.
  ctx.save();
  ctx.clip(fin);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-6.4, -3.2);
  ctx.quadraticCurveTo(-9.4, -5.2, -13.4, -9.6);
  ctx.quadraticCurveTo(-10.4, -7.6, -8.6, -6.6);
  ctx.quadraticCurveTo(-9.6, -7.8, -10.8, -9.6);
  ctx.quadraticCurveTo(-8.2, -6.4, -5.6, -3.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Tailplane.
  ctx.fillStyle = '#9aa4ab';
  ctx.fillRect(-13.2, -0.7, 4.4, 1);
  // Near wing + two engines.
  ctx.fillStyle = '#dfe5e9';
  ctx.beginPath();
  ctx.moveTo(2.4, 0.6);
  ctx.lineTo(-5, 6.8);
  ctx.lineTo(-7.6, 6.8);
  ctx.lineTo(-2.4, 0.6);
  ctx.fill();
  ellipse(ctx, -0.6, 3.1, 2.2, 1.05, '#8d979e');
  ellipse(ctx, 0.8, 3.1, 0.6, 0.9, '#5d666c');
  // Windows, door, cockpit and the brushwing beside the titles.
  ctx.fillStyle = 'rgba(40, 60, 80, 0.75)';
  for (let wx = -8; wx < 8.5; wx += 1.1) ctx.fillRect(wx, -1, 0.55, 0.6);
  ctx.fillRect(10.6, -1.3, 1.5, 0.8);
  ctx.fillStyle = '#006564';
  ctx.fillRect(-1.2, -2.05, 9, 0.75);
  ctx.beginPath();
  ctx.moveTo(8.6, -1.4);
  ctx.quadraticCurveTo(9.4, -2.6, 10.2, -3.1);
  ctx.quadraticCurveTo(9.8, -2.2, 9.4, -1.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** 中華白海豚: pink body, long beak, beating flukes. */
function dolphin(ctx, x, y, dir, len, t, phase) {
  const s = len / 40;
  const beat = Math.sin(t * 4 + phase) * 0.35;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.rotate(Math.sin(t * 2 + phase) * 0.06);
  const g = ctx.createLinearGradient(0, -7, 0, 7);
  g.addColorStop(0, '#e8a2b1');
  g.addColorStop(0.55, '#f6c3cd');
  g.addColorStop(1, '#fde6ea');
  ctx.fillStyle = g;
  ctx.save();
  ctx.translate(-18, 0);
  ctx.rotate(beat);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-5, -6, -9, -7);
  ctx.quadraticCurveTo(-6, 0, -9, 7);
  ctx.quadraticCurveTo(-5, 6, 0, 0);
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-19, 0);
  ctx.quadraticCurveTo(-8, -7, 6, -6);
  ctx.quadraticCurveTo(14, -5, 17, -1.5);
  ctx.lineTo(23, -0.5);
  ctx.lineTo(23, 0.8);
  ctx.lineTo(16, 1.5);
  ctx.quadraticCurveTo(8, 6, -6, 4.5);
  ctx.quadraticCurveTo(-14, 3, -19, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-3, -5.6);
  ctx.quadraticCurveTo(0, -11, 3, -11.5);
  ctx.quadraticCurveTo(2, -8, 4, -5.8);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 130, 150, 0.9)';
  ctx.beginPath();
  ctx.moveTo(6, 3);
  ctx.quadraticCurveTo(3, 8, 0, 9);
  ctx.quadraticCurveTo(2, 5, 2, 3);
  ctx.fill();
  ellipse(ctx, 13.5, -1.6, 0.9, 0.9, '#3b2a30');
  ctx.restore();
}

const WEST = {
  sunX: (W) => W * 0.22,
  glint: 'rgba(255, 228, 170, %a)',
  reflect: 0.3,
  static(c, W, top, out) {
    ridge(c, W, top, { seed: 90, step: 240, minY: top - 50, maxY: top - 28, fill: 'rgba(140, 178, 190, 0.6)', haze: 'rgba(236, 240, 232, 0.55)' });
    // 大東山 (Sunset Peak) range, hazier and further back.
    const ss = W * 0.27;
    const sunset = new Path2D();
    sunset.moveTo(ss - 240, top);
    sunset.quadraticCurveTo(ss - 90, top - 40, ss - 10, top - 66);
    sunset.quadraticCurveTo(ss + 30, top - 70, ss + 70, top - 58);
    sunset.quadraticCurveTo(ss + 180, top - 30, ss + 300, top);
    sunset.closePath();
    c.fillStyle = 'rgb(128, 164, 150)';
    c.fill(sunset);
    peakShade(c, sunset, ss - 240, ss + 10, ss + 300, true, 0.18, 0.2);
    const sh2 = c.createLinearGradient(0, top - 70, 0, top);
    sh2.addColorStop(0, 'rgba(230, 238, 232, 0.1)');
    sh2.addColorStop(1, 'rgba(230, 238, 232, 0.5)');
    c.fillStyle = sh2;
    c.fill(sunset);
    // 鳳凰山 (Lantau Peak), lit from the morning sun on the left.
    const lp = W * 0.46;
    const peak = new Path2D();
    peak.moveTo(lp - 280, top);
    peak.quadraticCurveTo(lp - 110, top - 44, lp, top - 84);
    peak.quadraticCurveTo(lp + 96, top - 46, lp + 250, top - 22);
    peak.quadraticCurveTo(lp + 300, top - 10, lp + 360, top);
    peak.closePath();
    c.fillStyle = 'rgb(104, 146, 124)';
    c.fill(peak);
    peakShade(c, peak, lp - 280, lp, lp + 320, true);
    shrubs(c, peak, lp - 280, lp + 320, top - 84, top - 6, 91, 260,
      ['rgba(70, 112, 90, 0.45)', 'rgba(150, 186, 140, 0.45)']);
    // Hiking trail zig-zagging up the peak.
    c.strokeStyle = 'rgba(230, 214, 180, 0.6)';
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(lp - 150, top - 10);
    for (let i = 1; i <= 8; i += 1) c.lineTo(lp - 150 + i * 18 + (i % 2) * 10, top - 10 - i * 8.6);
    c.stroke();
    // 木魚峰 under the Buddha: darker hill so the bronze stands out.
    const bx = Math.min(W - 70, W * 0.7);
    const pl = top - 30;
    const hill = new Path2D();
    hill.moveTo(bx - 200, top);
    hill.quadraticCurveTo(bx - 76, pl + 2, bx - 34, pl);
    hill.lineTo(bx + 34, pl);
    hill.quadraticCurveTo(bx + 104, pl + 4, W + 10, top - 20);
    hill.lineTo(W + 10, top);
    hill.closePath();
    c.fillStyle = 'rgb(48, 88, 66)';
    c.fill(hill);
    peakShade(c, hill, bx - 200, bx - 20, W + 10, true, 0.2, 0.28);
    shrubs(c, hill, bx - 200, W + 10, pl - 4, top, 92, 220,
      ['rgba(30, 66, 46, 0.55)', 'rgba(96, 140, 96, 0.5)']);
    // Warm halo behind the statue.
    const halo = c.createRadialGradient(bx, pl - 44, 3, bx, pl - 44, 64);
    halo.addColorStop(0, 'rgba(255, 236, 180, 0.6)');
    halo.addColorStop(1, 'rgba(255, 236, 180, 0)');
    c.fillStyle = halo;
    c.fillRect(bx - 64, pl - 108, 128, 108);
    poLin(c, bx - 120, pl + 14);
    // 268 級石階: a broad frontal stair from the shore straight up to the altar.
    const sy0 = pl + 1;
    const sy1 = top - 2;
    const stair = new Path2D();
    stair.moveTo(bx - 9, sy0);
    stair.lineTo(bx + 9, sy0);
    stair.lineTo(bx + 20, sy1);
    stair.lineTo(bx - 20, sy1);
    stair.closePath();
    c.fillStyle = 'rgb(210, 204, 192)';
    c.fill(stair);
    const steps = 22;
    for (let i = 0; i <= steps; i += 1) {
      const f = i / steps;
      if (Math.abs(f - 0.5) < 0.04) continue;
      const y = sy0 + (sy1 - sy0) * f;
      const hw = 9 + 11 * f;
      c.fillStyle = 'rgb(252, 249, 240)';
      c.fillRect(bx - hw, y - 0.35, hw * 2, 0.4);
      c.fillStyle = 'rgba(90, 84, 74, 0.45)';
      c.fillRect(bx - hw, y + 0.05, hw * 2, 0.3);
    }
    // Landing halfway, and the shaded right-hand side.
    c.fillStyle = 'rgb(232, 226, 212)';
    c.fillRect(bx - 15, sy0 + (sy1 - sy0) * 0.47, 30, (sy1 - sy0) * 0.06);
    c.fillStyle = 'rgba(90, 84, 74, 0.25)';
    c.beginPath();
    c.moveTo(bx + 3, sy0);
    c.lineTo(bx + 9, sy0);
    c.lineTo(bx + 20, sy1);
    c.lineTo(bx + 8, sy1);
    c.closePath();
    c.fill();
    for (const side of [-1, 1]) {
      c.strokeStyle = 'rgb(150, 132, 100)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(bx + side * 9.5, sy0);
      c.lineTo(bx + side * 20.5, sy1);
      c.stroke();
      c.fillStyle = 'rgb(240, 234, 220)';
      for (let f = 0; f <= 1.001; f += 0.1) {
        c.fillRect(bx + side * (9.5 + 11 * f) - 0.4, sy0 + (sy1 - sy0) * f - 2, 0.8, 2);
      }
    }
    // 牌坊 at the foot of the stairs.
    const gx = bx;
    c.fillStyle = 'rgb(236, 230, 214)';
    for (const dx of [-21, -12, 10, 19]) c.fillRect(gx + dx, top - 16, 2, 14);
    c.fillStyle = '#c62828';
    c.fillRect(gx - 22, top - 16, 44, 2.2);
    c.fillStyle = '#e2b13c';
    c.fillRect(gx - 4, top - 20, 8, 3.2);
    c.fillStyle = '#2d4f3f';
    c.beginPath();
    c.moveTo(gx - 26, top - 16);
    c.quadraticCurveTo(gx, top - 20, gx + 26, top - 16);
    c.lineTo(gx + 23, top - 18.6);
    c.lineTo(gx - 23, top - 18.6);
    c.closePath();
    c.fill();
    bigBuddha(c, bx, pl, 1.15);
    // 昂坪360 cable with lattice towers.
    out.cable = [bx + 46, pl - 10, W + 20, top - 24];
    c.strokeStyle = 'rgba(60, 60, 70, 0.7)';
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(out.cable[0], out.cable[1]);
    c.lineTo(out.cable[2], out.cable[3]);
    c.moveTo(out.cable[0], out.cable[1] + 1.2);
    c.lineTo(out.cable[2], out.cable[3] + 1.2);
    c.stroke();
    for (const f of [0.35, 0.75]) {
      const tx = out.cable[0] + (out.cable[2] - out.cable[0]) * f;
      const ty = out.cable[1] + (out.cable[3] - out.cable[1]) * f;
      c.strokeStyle = 'rgb(196, 198, 206)';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(tx - 3, top - 4);
      c.lineTo(tx - 0.8, ty);
      c.lineTo(tx + 0.8, ty);
      c.lineTo(tx + 3, top - 4);
      for (let yy = ty + 3; yy < top - 4; yy += 3) {
        const k = (yy - ty) / (top - 4 - ty);
        c.moveTo(tx - 0.8 - 2.2 * k, yy);
        c.lineTo(tx + 0.8 + 2.2 * k, yy);
      }
      c.stroke();
      c.fillRect(tx - 3, ty - 0.8, 6, 1);
    }
    stiltHouses(c, Math.min(W * 0.26, 360), top);
  },
  sky(ctx, W, top) {
    skyGradient(ctx, W, top, [[0, '#7cbee8'], [0.6, '#cde8f2'], [1, '#fbe6c4']]);
    sun(ctx, this.sunX(W), top * 0.24, 9, '#fff8e0', '255, 236, 190');
  },
  animate(ctx, W, top, t) {
    clouds(ctx, W, t, 'rgba(255, 255, 255, 0.82)', [[0.05, 28, 170], [0.3, 54, 120], [0.6, 20, 190], [0.86, 44, 110]]);
    // 國泰 flights climbing out of 赤鱲角 and others on approach, with contrails.
    const flights = [[0, 1, 70, 0.1, 30, 2.6], [0.45, -1, 34, -0.04, 24, 2], [0.75, 1, 52, 0.07, 34, 2.3]];
    flights.forEach(([off, dir, y0, climb, speed, s]) => {
      const span = W + 400;
      const run = ((t * speed + off * span) % span) - 200;
      const x = dir > 0 ? run : W - run;
      const slope = Math.tan(climb) * 0.25;
      const y = y0 - run * slope;
      if (y < 6 || y > top - 60) return;
      const tx = x - dir * 220;
      const trail = ctx.createLinearGradient(x, y, tx, y + 220 * slope);
      trail.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
      trail.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.strokeStyle = trail;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - dir * 14 * s, y);
      ctx.lineTo(tx, y + 220 * slope);
      ctx.stroke();
      airliner(ctx, x, y, dir, s, Math.atan(slope) * dir);
    });
  },
  front(ctx, W, top, t, data) {
    const [ax, ay, bx, by] = data.cable;
    for (let i = 0; i < 4; i += 1) {
      const f = ((t * 0.02 + i / 4) % 1);
      const x = ax + (bx - ax) * f;
      const y = ay + (by - ay) * f;
      ctx.strokeStyle = 'rgba(60, 60, 70, 0.8)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 3);
      ctx.stroke();
      const red = i % 2 === 1;
      extrude(ctx, x - 3, y + 3, 6, y + 8, 2, red ? '#c62828' : '#2b7bb9', red ? '#8c1d1d' : '#1d5a88', '#e8eef2');
      ctx.fillStyle = 'rgba(220, 240, 255, 0.85)';
      ctx.fillRect(x - 2.2, y + 4, 4.4, 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillRect(x - 3, y + 7.2, 6, 0.6);
    }
    const a = voyage(t, W * 0.06, W * 0.4, 0.03);
    sampan(ctx, a.x, top - 1 + Math.sin(t * 1.5), a.dir, '#8a5a2b');
    const cycle = (t % 11) / 1.6;
    if (cycle < 1) {
      const dx = W * 0.36 + cycle * 34;
      const dy = top + 2 - Math.sin(cycle * Math.PI) * 16;
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate((cycle - 0.5) * 1.4);
      dolphin(ctx, 0, 0, 1, 26, t, 0);
      ctx.restore();
    }
  },
  /** Under the surface: a pod of pink dolphins cruising through the sea. */
  under(ctx, W, top, t) {
    const pod = [[0, 1, 120, 78], [0.08, 1, 150, 62], [0.55, -1, 260, 84], [0.62, -1, 236, 58]];
    pod.forEach(([off, dir, depth, len], i) => {
      const span = W + 400;
      const run = ((t * 34 + off * span) % span) - 200;
      const x = dir > 0 ? run : W - run;
      const y = top + depth + Math.sin(t * 0.9 + i * 1.7) * 10;
      ctx.globalAlpha = 0.88;
      dolphin(ctx, x, y, dir, len, t, i * 1.3);
      ctx.globalAlpha = 1;
    });
  },
};

/* ------------------------------------------------------------------ *
 * 北 — 米埔自然保護區 + 深圳天際線 (morning)
 * ------------------------------------------------------------------ */

function egret(c, x, y, spoonbill = false) {
  c.strokeStyle = 'rgb(40, 40, 40)';
  c.lineWidth = 0.6;
  c.beginPath();
  c.moveTo(x - 1, y);
  c.lineTo(x - 1.5, y + 7);
  c.moveTo(x + 1, y);
  c.lineTo(x + 1.5, y + 7);
  c.stroke();
  ellipse(c, x, y - 1, 4.2, 2.6, '#fbfbf6');
  ellipse(c, x - 1, y - 0.2, 3, 1.4, 'rgba(200, 200, 190, 0.6)');
  c.strokeStyle = '#fbfbf6';
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(x + 2.5, y - 2);
  c.quadraticCurveTo(x + 5, y - 6, x + 3, y - 9);
  c.stroke();
  ellipse(c, x + 3.4, y - 9.5, 1.6, 1.4, spoonbill ? '#222' : '#fbfbf6');
  if (spoonbill) ellipse(c, x + 2.2, y - 10.2, 1.4, 0.7, 'rgba(240, 220, 160, 0.9)');
  c.strokeStyle = spoonbill ? '#222' : '#e2b13c';
  c.lineWidth = spoonbill ? 1 : 0.7;
  c.beginPath();
  c.moveTo(x + 4.5, y - 9.5);
  c.lineTo(x + 9, y - 8.5);
  c.stroke();
  if (spoonbill) ellipse(c, x + 9.3, y - 8.4, 1.3, 1, '#222');
}

function mangroves(c, x0, x1, top, seed) {
  const rand = seeded(seed);
  for (let x = x0; x < x1; x += 6 + rand() * 6) {
    const r = 7 + rand() * 8;
    c.strokeStyle = 'rgba(70, 52, 36, 0.9)';
    c.lineWidth = 0.6;
    c.beginPath();
    for (let k = -2; k <= 2; k += 1) {
      c.moveTo(x + k * 1.6, top);
      c.quadraticCurveTo(x + k * 1.2, top - 3, x, top - 6);
    }
    c.stroke();
    ellipse(c, x, top - 6 - r * 0.6, r, r * 0.7, 'rgb(46, 96, 60)');
    ellipse(c, x + r * 0.35, top - 5 - r * 0.45, r * 0.6, r * 0.45, 'rgba(20, 56, 34, 0.55)');
    ellipse(c, x - r * 0.25, top - 8 - r * 0.8, r * 0.6, r * 0.4, 'rgba(120, 170, 100, 0.85)');
    for (let k = 0; k < 5; k += 1) {
      ellipse(c, x + (rand() - 0.5) * r * 1.6, top - 6 - r * 0.6 + (rand() - 0.5) * r, 1.4, 1, rand() < 0.5 ? 'rgba(150, 196, 120, 0.7)' : 'rgba(24, 60, 36, 0.6)');
    }
  }
}

/** 平安國際金融中心 (Futian): tapering stone-and-steel tower, pointed crown,
 *  bright stainless corner piers. */
function pingAn(c, x, top, h, out) {
  const b = top - 4;
  const t0 = b - h;
  const p = new Path2D();
  p.moveTo(x - 9, b);
  p.lineTo(x - 6.6, t0 + 18);
  p.lineTo(x - 4.6, t0 + 8);
  p.lineTo(x - 2, t0 + 2.5);
  p.lineTo(x, t0);
  p.lineTo(x + 2, t0 + 2.5);
  p.lineTo(x + 4.6, t0 + 8);
  p.lineTo(x + 6.6, t0 + 18);
  p.lineTo(x + 9, b);
  p.closePath();
  const g = c.createLinearGradient(x - 9, 0, x + 9, 0);
  g.addColorStop(0, 'rgba(184, 198, 212, 0.95)');
  g.addColorStop(0.5, 'rgba(150, 166, 184, 0.95)');
  g.addColorStop(1, 'rgba(112, 128, 148, 0.95)');
  c.fillStyle = g;
  c.fill(p);
  c.strokeStyle = 'rgba(236, 242, 248, 0.8)';
  c.lineWidth = 0.5;
  c.beginPath();
  c.moveTo(x - 7.8, b);
  c.lineTo(x - 5.7, t0 + 14);
  c.moveTo(x + 7.8, b);
  c.lineTo(x + 5.7, t0 + 14);
  c.moveTo(x - 0.6, b);
  c.lineTo(x - 0.2, t0 + 1);
  c.stroke();
  c.strokeStyle = 'rgba(90, 106, 126, 0.45)';
  c.lineWidth = 0.35;
  for (let y = b - 6; y > t0 + 18; y -= 6) {
    const f = (b - y) / (b - t0 - 18);
    const hw = 9 - 2.4 * f;
    c.beginPath();
    c.moveTo(x - hw, y);
    c.lineTo(x + hw, y);
    c.stroke();
  }
  out.beacons.push([x, t0 - 0.5, 0]);
}

/** 華潤大廈「春筍」(Shenzhen Bay): white bullet-shaped diagrid tower. */
function springBamboo(c, x, top, h) {
  const b = top - 4;
  const p = new Path2D();
  p.moveTo(x - 8, b);
  p.lineTo(x - 8.4, b - h * 0.55);
  p.quadraticCurveTo(x - 7.6, b - h * 0.94, x, b - h);
  p.quadraticCurveTo(x + 7.6, b - h * 0.94, x + 8.4, b - h * 0.55);
  p.lineTo(x + 8, b);
  p.closePath();
  const g = c.createLinearGradient(x - 8, 0, x + 8, 0);
  g.addColorStop(0, 'rgba(226, 232, 238, 0.95)');
  g.addColorStop(1, 'rgba(150, 162, 178, 0.95)');
  c.fillStyle = g;
  c.fill(p);
  c.save();
  c.clip(p);
  c.strokeStyle = 'rgba(110, 124, 142, 0.5)';
  c.lineWidth = 0.35;
  c.beginPath();
  for (let k = -h; k < h; k += 3.4) {
    c.moveTo(x - 9, b - k);
    c.lineTo(x + 9, b - k - 9);
    c.moveTo(x + 9, b - k);
    c.lineTo(x - 9, b - k - 9);
  }
  c.stroke();
  c.restore();
}

/** 深圳灣大橋: long low deck with an inclined single pylon and fan cables. */
function bayBridge(c, x0, x1, top) {
  const deck = top - 16;
  const col = 'rgba(128, 148, 170, 0.9)';
  c.strokeStyle = col;
  c.lineWidth = 1.1;
  c.beginPath();
  c.moveTo(x0, deck + 1);
  c.quadraticCurveTo((x0 + x1) / 2, deck - 2, x1, deck + 2);
  c.stroke();
  c.lineWidth = 0.6;
  for (let x = x0 + 6; x < x1; x += 12) {
    c.beginPath();
    c.moveTo(x, deck);
    c.lineTo(x, top);
    c.stroke();
  }
  const px = x0 + (x1 - x0) * 0.55;
  const tipX = px + 7;
  const tipY = deck - 36;
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(px, top);
  c.lineTo(tipX, tipY);
  c.stroke();
  c.lineWidth = 0.3;
  c.beginPath();
  for (let i = 1; i <= 9; i += 1) {
    c.moveTo(tipX - i * 0.3, tipY + i * 2.4);
    c.lineTo(px - i * 8, deck);
    c.moveTo(tipX - i * 0.3, tipY + i * 2.4);
    c.lineTo(px + i * 8, deck);
  }
  c.stroke();
}

function shenzhenSkyline(c, W, top, out) {
  bayBridge(c, -10, W * 0.24, top);
  const rand = seeded(2047);
  const futian = W * 0.6;
  for (const row of [0, 1]) {
    for (let x = W * 0.22 + row * 3; x < W * 0.97;) {
      const w = 5 + rand() * 10;
      const near = Math.exp(-(((x - futian) / (W * 0.14)) ** 2));
      const h = row === 0 ? 12 + rand() * 18 + near * 32 : 6 + rand() * 10 + near * 10;
      const a = row === 0 ? 0.7 : 0.82;
      extrude(c, x, top - 6 - h, w, top, 2, `rgba(146, 166, 188, ${a})`, `rgba(108, 130, 154, ${a})`, `rgba(190, 206, 222, ${a})`);
      if (rand() < 0.5) {
        c.fillStyle = `rgba(110, 130, 150, ${a * 0.6})`;
        for (let y = top - 4 - h; y < top - 6; y += 2.6) c.fillRect(x + 0.8, y, w - 1.6, 0.4);
      }
      x += w + rand() * (row ? 5 : 2.5);
    }
  }
  springBamboo(c, W * 0.36, top, 64);
  pingAn(c, futian, top, 100, out);
  // A couple of tall neighbours around Ping An, as in Futian CBD.
  extrude(c, futian - 26, top - 62, 9, top, 2.5, 'rgba(162, 180, 198, 0.8)', 'rgba(124, 144, 166, 0.8)', 'rgba(204, 218, 230, 0.8)');
  extrude(c, futian + 16, top - 56, 10, top, 2.5, 'rgba(156, 176, 194, 0.8)', 'rgba(120, 140, 162, 0.8)', 'rgba(200, 214, 226, 0.8)');
  const mist = c.createLinearGradient(0, top - 30, 0, top);
  mist.addColorStop(0, 'rgba(240, 246, 240, 0)');
  mist.addColorStop(1, 'rgba(240, 246, 240, 0.55)');
  c.fillStyle = mist;
  c.fillRect(0, top - 30, W, 30);
  c.fillStyle = 'rgba(226, 236, 236, 0.06)';
  c.fillRect(0, top - 110, W, 110);
}

const NORTH = {
  sunX: (W) => W * 0.12,
  glint: 'rgba(255, 232, 186, %a)',
  reflect: 0.34,
  static(c, W, top, out) {
    shenzhenSkyline(c, W, top, out);
    // 基圍 pond bunds and the mudflat of 后海灣.
    c.fillStyle = 'rgb(120, 140, 90)';
    c.fillRect(-10, top - 3.2, W + 20, 1.6);
    c.fillStyle = 'rgba(176, 200, 196, 0.8)';
    c.fillRect(-10, top - 1.8, W + 20, 1.8);
    ellipse(c, W * 0.38, top, W * 0.12, 3.2, 'rgb(140, 120, 92)');
    ellipse(c, W * 0.38, top - 0.8, W * 0.1, 1.4, 'rgba(176, 156, 120, 0.8)');
    mangroves(c, -10, W * 0.06, top, 3);
    mangroves(c, W * 0.18, W * 0.26, top, 5);
    mangroves(c, W * 0.66, W * 0.74, top, 9);
    mangroves(c, W * 0.9, W + 10, top, 13);
    // 基圍 shrimp-pond watch hut on stilts, with a sluice gate.
    const gx = W * 0.54;
    c.fillStyle = 'rgb(110, 80, 52)';
    for (const dx of [-8, 0, 8]) c.fillRect(gx + dx, top - 10, 1.4, 10);
    extrude(c, gx - 10, top - 20, 20, top - 10, 4, 'rgb(158, 118, 76)', 'rgb(104, 76, 48)', 'rgb(186, 150, 90)');
    c.fillStyle = 'rgb(186, 150, 90)';
    c.beginPath();
    c.moveTo(gx - 14, top - 20);
    c.lineTo(gx, top - 30);
    c.lineTo(gx + 14, top - 20);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(110, 80, 40, 0.6)';
    c.lineWidth = 0.4;
    for (let k = -12; k <= 12; k += 2) {
      c.beginPath();
      c.moveTo(gx + k, top - 20 - (12 - Math.abs(k)) * 0.8);
      c.lineTo(gx + k * 1.1, top - 20);
      c.stroke();
    }
    c.fillStyle = 'rgba(40, 30, 20, 0.85)';
    c.fillRect(gx - 4, top - 17, 4, 4);
    c.fillStyle = 'rgb(150, 150, 140)';
    c.fillRect(gx + 18, top - 7, 10, 7);
    c.fillStyle = 'rgb(90, 90, 86)';
    c.fillRect(gx + 21, top - 9, 4, 9);
    // 浮橋觀鳥屋: long floating bird hide with a boardwalk.
    const hx = Math.min(W - 80, W * 0.82);
    c.fillStyle = 'rgb(120, 86, 56)';
    c.fillRect(hx - 30, top - 5, W - hx + 40, 2);
    for (let x = hx - 30; x < W + 10; x += 6) c.fillRect(x, top - 5, 1, 5);
    c.strokeStyle = 'rgb(120, 86, 56)';
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(hx - 30, top - 10);
    c.lineTo(W + 10, top - 10);
    c.stroke();
    for (let x = hx - 30; x < W + 10; x += 6) {
      c.beginPath();
      c.moveTo(x, top - 10);
      c.lineTo(x, top - 5);
      c.stroke();
    }
    extrude(c, hx - 26, top - 20, 52, top - 5, 5, 'rgb(146, 108, 68)', 'rgb(96, 70, 44)', 'rgb(110, 80, 50)');
    c.strokeStyle = 'rgba(90, 64, 40, 0.5)';
    c.lineWidth = 0.4;
    for (let x = hx - 25; x < hx + 26; x += 2.2) {
      c.beginPath();
      c.moveTo(x, top - 20);
      c.lineTo(x, top - 5);
      c.stroke();
    }
    c.fillStyle = 'rgb(84, 60, 40)';
    c.beginPath();
    c.moveTo(hx - 30, top - 20);
    c.lineTo(hx + 30, top - 24);
    c.lineTo(hx + 30, top - 20);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(30, 20, 14, 0.85)';
    c.fillRect(hx - 22, top - 15, 44, 2.5);
    // Cormorants (鸕鷀) drying their wings on old bamboo poles.
    for (const [px, ph] of [[W * 0.47, 16], [W * 0.49, 12], [W * 0.62, 18]]) {
      c.fillStyle = 'rgb(96, 76, 54)';
      c.fillRect(px, top - ph, 1, ph);
      c.fillStyle = 'rgb(30, 32, 34)';
      ellipse(c, px + 0.5, top - ph - 2.4, 1.4, 2.6, 'rgb(30, 32, 34)');
      c.beginPath();
      c.moveTo(px + 0.5, top - ph - 3);
      c.lineTo(px - 4, top - ph - 6);
      c.lineTo(px - 3, top - ph - 1.6);
      c.moveTo(px + 0.5, top - ph - 3);
      c.lineTo(px + 5, top - ph - 6);
      c.lineTo(px + 4, top - ph - 1.6);
      c.fill();
      ellipse(c, px + 0.8, top - ph - 5.6, 0.9, 0.9, 'rgb(30, 32, 34)');
    }
    // Egrets and black-faced spoonbills (黑臉琵鷺) on the mudflat.
    [[0.29, false], [0.32, true], [0.335, true], [0.35, true], [0.38, false], [0.41, true], [0.43, false], [0.45, true]]
      .forEach(([f, s]) => egret(c, W * f, top - 8, s));
    const reedRand = seeded(66);
    for (const [a, b] of [[W * 0.26, W * 0.3], [W * 0.46, W * 0.52], [W * 0.74, W * 0.79]]) {
      for (let x = a; x < b; x += 1.8) out.reeds.push([x, 10 + reedRand() * 14, reedRand() * TAU]);
    }
  },
  sky(ctx, W, top) {
    skyGradient(ctx, W, top, [[0, '#93c8e4'], [0.6, '#dcece6'], [1, '#fbe4c0']]);
    sun(ctx, this.sunX(W), top - 70, 9, '#fff2d0', '255, 220, 170');
  },
  animate(ctx, W, top, t) {
    clouds(ctx, W, t, 'rgba(255, 255, 255, 0.72)', [[0.15, 30, 170], [0.45, 18, 120], [0.75, 48, 150]]);
  },
  front(ctx, W, top, t, data) {
    ctx.lineWidth = 0.7;
    for (const [x, h, p] of data.reeds) {
      const sway = Math.sin(t * 1.4 + p) * 2;
      ctx.strokeStyle = 'rgba(150, 140, 80, 0.95)';
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.quadraticCurveTo(x, top - h / 2, x + sway, top - h);
      ctx.stroke();
      ellipse(ctx, x + sway, top - h - 1.5, 0.9, 2.2, 'rgb(170, 130, 80)');
    }
    for (const [x, y] of data.beacons) {
      if (Math.sin(t * 2) > 0.4) ellipse(ctx, x, y, 0.8, 0.8, 'rgba(255, 80, 70, 0.9)');
    }
    // A skein of egrets flying across.
    const span = W + 200;
    const lead = ((t * 18) % span) - 100;
    for (let i = 0; i < 7; i += 1) {
      const row = Math.ceil(i / 2);
      const side = i % 2 ? 1 : -1;
      const x = lead - row * 12;
      const y = top - 70 + side * row * 5 + Math.sin(t + i) * 1.2;
      const flap = Math.sin(t * 5 + i) * 3;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x - 6, y - flap);
      ctx.quadraticCurveTo(x - 3, y - 2, x, y);
      ctx.quadraticCurveTo(x + 3, y - 2, x + 6, y - flap);
      ctx.stroke();
    }
  },
};

/* ------------------------------------------------------------------ *
 * Public API
 * ------------------------------------------------------------------ */

export const SCENES = { E: EAST, S: SOUTH, W: WEST, N: NORTH };

let cache = null;

function magnify(c, top) {
  c.translate(0, top);
  c.scale(SZ, SZ);
  c.translate(0, -top);
}

function renderStatic(scene, width, top, k) {
  const H = top + 4;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(width * k));
  canvas.height = Math.max(1, Math.ceil(H * k));
  const c = canvas.getContext('2d');
  c.scale(k, k);
  const out = { windows: [], tanks: [], reeds: [], stars: [], beacons: [], crowns: [], bands: [] };
  if (scene === SOUTH) {
    const rand = seeded(404);
    for (let i = 0; i < width / 12; i += 1) out.stars.push([rand() * width, rand() * (top - 70), rand() * TAU]);
  }
  magnify(c, top);
  scene.static(c, width / SZ, top, out);
  return { canvas, H, k, data: out };
}

function sceneFor(id) {
  return SCENES[id] ?? EAST;
}

/** Sky, far shore and landmarks for the player's 門風, y = 0 to the waterline. */
export function drawScenery(ctx, { width, top, k, t, scene: id = 'E' }) {
  const scene = sceneFor(id);
  const key = `${id}|${Math.round(width)}|${k.toFixed(3)}|${top}`;
  if (!cache || cache.key !== key) cache = { key, ...renderStatic(scene, width, top, k) };
  scene.sky(ctx, width, top);
  scene.animate?.(ctx, width, top, t, cache.data);
  ctx.drawImage(cache.canvas, 0, 0, width, cache.H);
  if (scene.front) {
    ctx.save();
    magnify(ctx, top);
    scene.front(ctx, width / SZ, top, t, cache.data);
    ctx.restore();
  }
}

/** Mirror the shore in the water: thin bands, fading with depth and
 *  shifted sideways by the ripples. This is the strongest depth cue. */
function reflection(ctx, width, top, t, alpha) {
  if (!cache || !alpha) return;
  const { canvas, k } = cache;
  const depth = 90;
  const band = 2;
  ctx.save();
  ctx.translate(0, 2 * top);
  ctx.scale(1, -1);
  for (let d = 0; d < depth; d += band) {
    const sy = top - d - band;
    if (sy < 0) break;
    ctx.globalAlpha = alpha * (1 - d / depth);
    const dx = Math.sin(t * 1.6 + d * 0.35) * (0.6 + d * 0.06);
    ctx.drawImage(canvas, 0, sy * k, canvas.width, band * k, dx, sy, width, band);
  }
  ctx.restore();
}

/** Reflections, then sun glints (morning) or a dark-blue night sea with
 *  neon streaks (south), and any underwater life, just under the surface. */
export function drawWaterGlint(ctx, { width, top, t, height = 1080, scene: id = 'E' }) {
  const scene = sceneFor(id);
  if (scene === SOUTH) {
    // Night harbour: the whole water column turns deep navy.
    const night = ctx.createLinearGradient(0, top, 0, height);
    night.addColorStop(0, 'rgba(6, 16, 58, 0.8)');
    night.addColorStop(0.45, 'rgba(4, 11, 44, 0.8)');
    night.addColorStop(1, 'rgba(2, 6, 26, 0.88)');
    ctx.fillStyle = night;
    ctx.fillRect(0, top, width, height - top);
    reflection(ctx, width, top, t, scene.reflect);
    const cols = ['255, 214, 140', '190, 225, 255', '255, 120, 220', '120, 255, 200'];
    for (let x = width * 0.06; x < width * 0.97; x += 22) {
      const col = cols[Math.floor(x / 22) % cols.length];
      for (let i = 0; i < 10; i += 1) {
        const w = (7 - i * 0.55) * (0.6 + 0.4 * Math.sin(t * 2 + x + i));
        ctx.fillStyle = `rgba(${col}, ${0.42 - i * 0.04})`;
        ctx.fillRect(x - w / 2 + Math.sin(t * 1.3 + i + x) * 2, top + 6 + i * 9, w, 1.6);
      }
    }
    return;
  }
  reflection(ctx, width, top, t, scene.reflect);
  scene.under?.(ctx, width, top, t);
  const sunX = scene.sunX(width);
  const tint = ctx.createLinearGradient(0, top, 0, top + 160);
  tint.addColorStop(0, 'rgba(255, 236, 190, 0.14)');
  tint.addColorStop(1, 'rgba(255, 236, 190, 0)');
  ctx.fillStyle = tint;
  ctx.fillRect(0, top, width, 160);
  for (let i = 0; i < 9; i += 1) {
    const y = top + 8 + i * 9;
    const half = (36 - i * 3) * (0.7 + 0.3 * Math.sin(t * 2.2 + i * 1.3));
    const dx = Math.sin(t * 0.9 + i * 2.1) * 6;
    ctx.fillStyle = scene.glint.replace('%a', (0.42 - i * 0.04).toFixed(2));
    ctx.fillRect(sunX - half + dx, y, half * 2, 2);
  }
}
