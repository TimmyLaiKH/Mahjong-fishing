/*
 * 門風 scenery (1.4.213, 3D pass in 1.4.213): everything above the waterline
 * (0..WATER_TOP), plus reflections and sea life just below it.
 *
 *   東 E  破邊洲 sea stack + 糧船灣洲 basalt columns, breaking surf (morning)
 *   南 S  維港夜景：港島天際線 + 山頂纜車 + 天星小輪   (night)
 *   西 W  天壇大佛 + 268 級石階 + 昂坪360 + 大澳棚屋 + 航班 + 中華白海豚 (morning)
 *   北 N  米埔自然保護區：紅樹林、觀鳥屋、黑臉琵鷺    (morning)
 *
 * Depth cues: prism-shaded columns, lit/shaded mountain faces (peakShade),
 * extruded buildings (extrude), hazy feet on far ridges, and a rippled
 * mirror reflection of the static layer in the water (reflection).
 *
 * Pure canvas drawing, no game state: game.js passes `scene` (the player's
 * seat wind). Static layers are cached in an offscreen canvas keyed by
 * scene|width|pixel scale|top, so each frame only paints the sky, sun or
 * moon and the moving parts. Sizes are world units (WORLD_H = 1080); the
 * strip is only ~40px tall on screen, so motifs are bold silhouettes.
 */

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
  const f = Math.min(0.98, Math.max(0.02, (peakX - x0) / (x1 - x0)));
  const L = (a) => `rgba(255, 240, 210, ${a})`;
  const D = (a) => `rgba(8, 26, 30, ${a})`;
  const g = c.createLinearGradient(x0, 0, x1, 0);
  if (sunLeft) {
    g.addColorStop(0, L(lit * 0.4));
    g.addColorStop(f - 0.01, L(lit));
    g.addColorStop(f + 0.01, D(dark));
    g.addColorStop(1, D(dark * 0.7));
  } else {
    g.addColorStop(0, D(dark * 0.7));
    g.addColorStop(f - 0.01, D(dark));
    g.addColorStop(f + 0.01, L(lit));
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
    ctx.beginPath();
    ctx.ellipse(x, y, len / 2, 5, 0, 0, TAU);
    ctx.ellipse(x - len * 0.18, y - 3, len / 4, 5, 0, 0, TAU);
    ctx.ellipse(x + len * 0.15, y - 4, len / 5, 4.5, 0, 0, TAU);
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
 *  visible hexagonal cap, with horizontal joints. */
function basalt(c, x0, x1, top, heightAt, seed, { w0 = 4, wr = 2.6 } = {}) {
  const rand = seeded(seed);
  for (let x = x0; x < x1;) {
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
    // Hexagonal cap.
    c.fillStyle = `rgb(${(tone + 22) | 0}, ${(tone * 0.95 + 18) | 0}, ${(tone * 0.85 + 10) | 0})`;
    c.beginPath();
    c.moveTo(x, top - h);
    c.lineTo(x + split, top - h - 1.8);
    c.lineTo(x + w, top - h - 0.6);
    c.lineTo(x + w - split * 0.6, top - h + 1);
    c.closePath();
    c.fill();
    // Joints across the column.
    c.fillStyle = 'rgba(30, 20, 18, 0.35)';
    for (let jy = top - h + 6 + rand() * 6; jy < top - 2; jy += 7 + rand() * 9) c.fillRect(x, jy, w, 0.6);
    x += w;
  }
  // Ambient occlusion where the rock meets the sea.
  const g = c.createLinearGradient(0, top - 14, 0, top);
  g.addColorStop(0, 'rgba(10, 20, 24, 0)');
  g.addColorStop(1, 'rgba(10, 20, 24, 0.45)');
  c.fillStyle = g;
  c.fillRect(x0, top - 14, x1 - x0, 14);
}

/** Grass cap: a thick green band hugging the column tops. */
function grassCap(c, x0, x1, top, heightAt, thick, seed) {
  const rand = seeded(seed);
  const p = new Path2D();
  const n = 24;
  for (let i = 0; i <= n; i += 1) {
    const f = i / n;
    const y = top - heightAt(f) - 1.5 - rand() * 1.2;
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
}

const EAST = {
  sunX: (W) => W * 0.2,
  glint: 'rgba(255, 220, 160, %a)',
  reflect: 0.32,
  static(c, W, top, out) {
    // Distant islands on the open sea.
    ridge(c, W, top, { seed: 41, step: 260, minY: top - 22, maxY: top - 10, fill: 'rgba(136, 170, 190, 0.6)', haze: 'rgba(240, 236, 220, 0.6)' });
    const cx = W * 0.5;
    out.cx = cx;
    // High Island (糧船灣洲) headland, west of the channel.
    const lh = (f) => 10 + 30 * Math.pow(f, 1.3);
    const l0 = Math.max(-10, cx - 430);
    basalt(c, l0, cx - 58, top, lh, 301);
    grassCap(c, l0, cx - 58, top, lh, 7, 1);
    // Small detached columns in the channel.
    basalt(c, cx - 52, cx - 44, top, () => 12, 309, { w0: 3, wr: 1 });
    // 破邊洲 itself: a tall sea stack of columns with a green crown.
    const sh = (f) => 70 + Math.sin(f * Math.PI) * 6 - f * 4;
    basalt(c, cx - 40, cx + 50, top, sh, 302, { w0: 5, wr: 2.6 });
    grassCap(c, cx - 40, cx + 50, top, sh, 6, 2);
    // Sea cave at the foot of the stack.
    ellipse(c, cx + 8, top - 2, 9, 7, 'rgba(14, 18, 22, 0.75)');
    // Lower columns trailing east, then the eastern headland.
    basalt(c, cx + 56, cx + 96, top, (f) => 26 - f * 14, 303);
    const rh = (f) => 34 - 24 * f;
    const r1 = Math.min(W + 10, cx + 520);
    basalt(c, cx + 130, r1, top, rh, 304);
    grassCap(c, cx + 130, r1, top, rh, 7, 3);
    out.surf = [cx - 40, cx + 50, cx - 58, cx + 96, cx + 130];
  },
  sky(ctx, W, top) {
    skyGradient(ctx, W, top, [[0, '#7fbde4'], [0.55, '#bfe0ee'], [0.85, '#ffe3bd'], [1, '#ffd29a']]);
    sun(ctx, this.sunX(W), top - 30, 9, '#fff4d6', '255, 214, 150');
  },
  animate(ctx, W, top, t) {
    clouds(ctx, W, t, 'rgba(255, 255, 255, 0.78)', [[0.1, 14, 110], [0.35, 26, 80], [0.55, 10, 130], [0.8, 22, 90]]);
    birds(ctx, W, t, { color: 'rgba(60, 70, 90, 0.7)', rows: [[0.2, 22], [0.5, 12], [0.66, 30], [0.9, 18]] });
  },
  front(ctx, W, top, t, data) {
    // Waves breaking against the columns.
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
    for (let x = W * 0.5 - 440; x < W * 0.5 + 530; x += 8) {
      ellipse(ctx, x + Math.sin(t * 1.3 + x) * 1.5, top - 0.4, 5, 1.3, 'rgba(255, 255, 255, 0.6)');
    }
  },
};

/* ------------------------------------------------------------------ *
 * 南 — 維港夜景 + 山頂纜車 (night)
 * ------------------------------------------------------------------ */

function hkSkyline(c, W, top, out) {
  const rand = seeded(1997);
  const x0 = W * 0.2;
  const x1 = W * 0.92;
  const centre = W * 0.52;
  for (let x = x0; x < x1;) {
    const w = 8 + rand() * 12;
    const near = Math.max(0, 1 - Math.abs(x - centre) / (W * 0.3));
    const h = 12 + rand() * 16 + near * 22;
    const tone = rand() < 0.5 ? [26, 34, 62] : [32, 42, 74];
    const rgb = (m) => `rgb(${(tone[0] * m) | 0}, ${(tone[1] * m) | 0}, ${(tone[2] * m) | 0})`;
    extrude(c, x, top - h, w, top, 3 + rand() * 2, rgb(1.15), rgb(0.6), rgb(1.6));
    const warm = rand() < 0.5;
    for (let wy = top - h + 3; wy < top - 3; wy += 4) {
      for (let wx = x + 1.5; wx < x + w - 2; wx += 3.2) {
        if (rand() < 0.42) out.windows.push([wx, wy, rand() * TAU, warm]);
      }
    }
    x += w + rand() * 1.5;
  }
}

function ifc(c, x, top) {
  const h = 74;
  extrude(c, x - 8, top - h + 12, 16, top, 5, 'rgb(48, 66, 100)', 'rgb(26, 36, 58)', 'rgb(80, 100, 140)');
  c.fillStyle = 'rgb(44, 60, 92)';
  c.fillRect(x - 6, top - h + 6, 12, 8);
  c.fillRect(x - 4.5, top - h + 1, 9, 6);
  // Crown fins.
  c.fillStyle = 'rgb(96, 120, 160)';
  for (const dx of [-4.5, -1.5, 1.5, 4.5]) {
    c.beginPath();
    c.moveTo(x + dx - 0.8, top - h + 1);
    c.lineTo(x + dx, top - h - 4);
    c.lineTo(x + dx + 0.8, top - h + 1);
    c.fill();
  }
  c.fillStyle = 'rgba(170, 210, 255, 0.35)';
  for (let y = top - h + 14; y < top - 4; y += 3) c.fillRect(x - 7, y, 14, 0.8);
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
  c.lineWidth = 0.7;
  for (let y = top; y > top - h + 20; y -= 14) {
    c.beginPath();
    c.moveTo(x - 9, y);
    c.lineTo(x + 9, y - 14);
    c.moveTo(x + 9, y);
    c.lineTo(x - 9, y - 14);
    c.stroke();
  }
  c.lineWidth = 0.8;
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
  c.strokeStyle = 'rgb(150, 160, 190)';
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(x, top - h - 8);
  c.lineTo(x, top - h - 18);
  c.stroke();
  return { x, y: top - h - 3 };
}

const SOUTH = {
  sunX: (W) => W * 0.52,
  glint: null,
  reflect: 0.4,
  static(c, W, top, out) {
    const px = Math.max(90, W * 0.28);
    out.peak = px;
    // 太平山 ridge behind the city.
    const ridgeP = new Path2D();
    ridgeP.moveTo(-10, top);
    ridgeP.lineTo(-10, top - 36);
    ridgeP.quadraticCurveTo(px - 110, top - 48, px - 24, top - 70);
    ridgeP.lineTo(px + 22, top - 72);
    ridgeP.quadraticCurveTo(px + 150, top - 58, W * 0.6, top - 46);
    ridgeP.quadraticCurveTo(W * 0.78, top - 36, W * 0.86, top - 48);
    ridgeP.quadraticCurveTo(W * 0.95, top - 54, W + 10, top - 38);
    ridgeP.lineTo(W + 10, top);
    ridgeP.closePath();
    c.fillStyle = 'rgb(18, 30, 52)';
    c.fill(ridgeP);
    peakShade(c, ridgeP, -10, px, W + 10, false, 0.08, 0.3);
    // Hillside homes.
    const rand = seeded(55);
    for (let i = 0; i < W / 9; i += 1) {
      const x = rand() * W;
      out.windows.push([x, top - 16 - rand() * 26, rand() * TAU, true]);
    }
    // 凌霄閣 (Peak Tower): the upturned "wok" on the summit.
    c.fillStyle = 'rgb(60, 70, 96)';
    c.fillRect(px - 5, top - 78, 10, 7);
    c.beginPath();
    c.moveTo(px - 13, top - 84);
    c.quadraticCurveTo(px, top - 76, px + 13, top - 84);
    c.lineTo(px + 10, top - 78);
    c.lineTo(px - 10, top - 78);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255, 226, 150, 0.95)';
    c.fillRect(px - 9, top - 81, 18, 1.2);
    // 山頂纜車 track down to Central.
    out.track = [px + 14, top - 70, px + 120, top - 18];
    c.strokeStyle = 'rgba(200, 180, 140, 0.55)';
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(out.track[0], out.track[1]);
    c.lineTo(out.track[2], out.track[3]);
    c.stroke();
    hkSkyline(c, W, top, out);
    ifc(c, W * 0.42, top);
    boc(c, W * 0.5, top);
    out.plaza = centralPlaza(c, W * 0.6, top);
    // Convention Centre wing on the harbourfront.
    c.fillStyle = 'rgb(54, 66, 98)';
    c.beginPath();
    c.moveTo(W * 0.64, top);
    c.quadraticCurveTo(W * 0.64 + 22, top - 16, W * 0.64 + 50, top - 3);
    c.lineTo(W * 0.64 + 50, top);
    c.closePath();
    c.fill();
    // Promenade lights.
    for (let x = W * 0.18; x < W * 0.94; x += 6) out.windows.push([x, top - 2.5, x, true]);
    out.wheel = { x: W * 0.36, y: top - 16, r: 13 };
  },
  sky(ctx, W, top) {
    skyGradient(ctx, W, top, [[0, '#050a22'], [0.55, '#111d48'], [0.9, '#2b2f6a'], [1, '#4a3a78']]);
    const mx = W * 0.84;
    const glow = ctx.createRadialGradient(mx, 20, 2, mx, 20, 40);
    glow.addColorStop(0, 'rgba(255, 248, 220, 0.35)');
    glow.addColorStop(1, 'rgba(255, 248, 220, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(mx - 40, 0, 80, 60);
    ellipse(ctx, mx, 20, 7, 7, '#fff6d8');
    ellipse(ctx, mx + 3, 18, 6, 6, '#111d48');
  },
  animate(ctx, W, top, t, data) {
    for (const [x, y, p] of data.stars) {
      const a = 0.35 + 0.45 * Math.sin(t * 1.7 + p);
      if (a > 0.1) ellipse(ctx, x, y, 0.7, 0.7, `rgba(255, 255, 255, ${a})`);
    }
  },
  front(ctx, W, top, t, data) {
    // Symphony of Lights beams.
    const beams = [[W * 0.42, top - 76, '120, 255, 200'], [W * 0.5, top - 74, '130, 180, 255'], [W * 0.6, top - 78, '255, 120, 220']];
    beams.forEach(([bx, by, rgb], i) => {
      const on = Math.sin(t * 0.6 + i * 2.1);
      if (on < 0.2) return;
      const ang = -Math.PI / 2 + Math.sin(t * 0.9 + i) * 0.7;
      ctx.strokeStyle = `rgba(${rgb}, ${0.28 * on})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(ang) * 120, by + Math.sin(ang) * 120);
      ctx.stroke();
    });
    for (const [x, y, p, warm] of data.windows) {
      const a = 0.55 + 0.35 * Math.sin(t * 0.9 + p);
      ctx.fillStyle = warm ? `rgba(255, 214, 140, ${a})` : `rgba(190, 225, 255, ${a})`;
      ctx.fillRect(x, y, 1.6, 1.6);
    }
    // Central Plaza's colour-changing crown.
    const hue = (t * 40) % 360;
    ctx.fillStyle = `hsla(${hue}, 90%, 62%, 0.95)`;
    ctx.beginPath();
    ctx.moveTo(data.plaza.x - 6, data.plaza.y + 2);
    ctx.lineTo(data.plaza.x, data.plaza.y - 4);
    ctx.lineTo(data.plaza.x + 6, data.plaza.y + 2);
    ctx.fill();
    // 摩天輪.
    const { x: wx, y: wy, r } = data.wheel;
    ctx.strokeStyle = 'rgba(220, 230, 255, 0.55)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(wx - 5, top);
    ctx.lineTo(wx, wy);
    ctx.lineTo(wx + 5, top);
    ctx.stroke();
    for (let i = 0; i < 12; i += 1) {
      const a = t * 0.25 + (i / 12) * TAU;
      const x = wx + Math.cos(a) * r;
      const y = wy + Math.sin(a) * r;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(x, y);
      ctx.stroke();
      ellipse(ctx, x, y, 1.3, 1.3, `hsl(${(i * 30 + t * 30) % 360}, 90%, 70%)`);
    }
    // 山頂纜車 tram shuttling up and down.
    const [ax, ay, bx2, by2] = data.track;
    const f = 0.5 + 0.5 * Math.sin(t * 0.18);
    const tx = ax + (bx2 - ax) * f;
    const ty = ay + (by2 - ay) * f;
    const tilt = Math.atan2(by2 - ay, bx2 - ax);
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(tilt);
    ctx.fillStyle = '#b3261e';
    ctx.fillRect(-6, -4, 12, 4.5);
    ctx.fillStyle = 'rgba(255, 230, 160, 0.95)';
    for (const dx of [-4.5, -1.5, 1.5]) ctx.fillRect(dx, -3.2, 2, 1.8);
    ctx.restore();
    // 天星小輪 crossing the harbour.
    const s = voyage(t, W * 0.25, W * 0.85, 0.02);
    ctx.save();
    ctx.translate(s.x, top - 0.5 + Math.sin(t * 1.2) * 0.6);
    ctx.scale(s.dir, 1);
    ctx.fillStyle = '#1f6b4f';
    ctx.fillRect(-16, -4, 32, 4);
    ctx.fillStyle = '#f4f1e6';
    ctx.fillRect(-12, -8, 24, 4);
    ctx.fillStyle = 'rgba(255, 220, 140, 0.95)';
    for (let x = -10; x < 11; x += 4) ctx.fillRect(x, -7, 2, 1.6);
    ctx.restore();
  },
};

/* ------------------------------------------------------------------ *
 * 西 — 天壇大佛 + 大澳 + 赤鱲角機場航班 (morning)
 * ------------------------------------------------------------------ */

function stiltHouses(c, x1, top) {
  const hill = new Path2D();
  hill.moveTo(0, top);
  hill.lineTo(0, top - 50);
  hill.quadraticCurveTo(x1 * 0.35, top - 66, x1 * 0.7, top - 36);
  hill.quadraticCurveTo(x1 * 0.95, top - 20, x1 * 1.2, top);
  hill.closePath();
  c.fillStyle = 'rgb(70, 112, 86)';
  c.fill(hill);
  peakShade(c, hill, 0, x1 * 0.3, x1 * 1.2, true);
  const rand = seeded(73);
  const deck = top - 10;
  const roofs = ['#b5533c', '#3f7f86', '#8a8f96', '#c9a15a', '#9c3b2e'];
  // Shadow under the deck, then the stilts.
  c.fillStyle = 'rgba(20, 30, 30, 0.35)';
  c.fillRect(0, deck, x1, top - deck);
  c.strokeStyle = 'rgba(70, 48, 34, 0.95)';
  c.lineWidth = 1.4;
  for (let x = 4; x < x1; x += 7) {
    c.beginPath();
    c.moveTo(x, deck);
    c.lineTo(x + (rand() - 0.5) * 2, top + 2);
    c.stroke();
  }
  c.fillStyle = 'rgb(112, 80, 56)';
  c.fillRect(0, deck - 2, x1, 3);
  for (let x = 2; x < x1 - 20;) {
    const w = 18 + rand() * 14;
    const h = 10 + rand() * 8;
    const light = rand() < 0.5;
    extrude(c, x, deck - 2 - h, w, deck - 2, 4,
      light ? 'rgb(226, 200, 164)' : 'rgb(204, 176, 142)',
      light ? 'rgb(160, 136, 108)' : 'rgb(144, 120, 96)',
      roofs[Math.floor(rand() * roofs.length)]);
    c.fillStyle = 'rgba(60, 46, 36, 0.85)';
    c.fillRect(x + w * 0.3, deck - 2 - h * 0.62, 3.2, 3.2);
    x += w + 6 + rand() * 6;
  }
  // 曬鹹魚 rack.
  const rx = x1 * 0.55;
  c.strokeStyle = 'rgb(90, 64, 44)';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(rx - 14, deck - 2);
  c.lineTo(rx - 14, deck - 30);
  c.lineTo(rx + 14, deck - 30);
  c.lineTo(rx + 14, deck - 2);
  c.stroke();
  for (let fx = rx - 11; fx <= rx + 11; fx += 4.4) ellipse(c, fx, deck - 25, 1.3, 3.6, 'rgb(196, 170, 120)');
}

/** Seated bronze Buddha (unit size ≈ 42 tall), drawn at scale `s`. */
function bigBuddha(c, x, base, s) {
  c.save();
  c.translate(x, base);
  c.scale(s, s);
  // Three-tier white altar with lit tops and shaded fronts.
  [[22, 0, 4], [18, 4, 4], [14, 8, 3]].forEach(([hw, y, h]) => {
    c.fillStyle = 'rgb(204, 198, 186)';
    c.fillRect(-hw, -y - h, hw * 2, h);
    c.fillStyle = 'rgb(250, 248, 240)';
    c.fillRect(-hw, -y - h, hw * 2, 1);
    c.fillStyle = 'rgba(120, 112, 100, 0.6)';
    c.fillRect(hw - 4, -y - h, 4, h);
  });
  const y0 = -11;
  const bronze = c.createLinearGradient(-14, -40, 14, 0);
  bronze.addColorStop(0, '#f6d48a');
  bronze.addColorStop(0.45, '#c19048');
  bronze.addColorStop(1, '#5e4320');
  const fig = new Path2D();
  fig.ellipse(0, y0 - 2, 14, 3, 0, 0, TAU);
  fig.ellipse(0, y0 - 5.5, 12.5, 4.5, 0, 0, TAU);
  fig.moveTo(-9, y0 - 6);
  fig.quadraticCurveTo(-10.5, y0 - 17, -6, y0 - 21);
  fig.lineTo(6, y0 - 21);
  fig.quadraticCurveTo(10.5, y0 - 17, 9, y0 - 6);
  fig.closePath();
  fig.rect(-8.5, y0 - 20, 2.6, 7);
  fig.ellipse(-7.2, y0 - 21.5, 1.8, 2.4, 0, 0, TAU);
  fig.ellipse(0, y0 - 25, 4.3, 4.6, 0, 0, TAU);
  fig.ellipse(-4.2, y0 - 25, 1, 2.2, 0, 0, TAU);
  fig.ellipse(4.2, y0 - 25, 1, 2.2, 0, 0, TAU);
  fig.ellipse(0, y0 - 30, 2.2, 1.8, 0, 0, TAU);
  // Dark outline separates the statue from the green hill behind it.
  c.strokeStyle = 'rgba(40, 26, 10, 0.7)';
  c.lineWidth = 1.2;
  c.stroke(fig);
  c.fillStyle = bronze;
  c.fill(fig);
  // Robe folds and specular highlights.
  c.strokeStyle = 'rgba(70, 46, 16, 0.55)';
  c.lineWidth = 0.5;
  c.beginPath();
  c.moveTo(-6, y0 - 19);
  c.quadraticCurveTo(-2, y0 - 12, 5, y0 - 8);
  c.moveTo(2, y0 - 20);
  c.quadraticCurveTo(5, y0 - 14, 7, y0 - 9);
  c.stroke();
  ellipse(c, -1.8, y0 - 26.5, 1.3, 1.8, 'rgba(255, 244, 210, 0.6)');
  ellipse(c, -5, y0 - 15, 1.2, 4, 'rgba(255, 244, 210, 0.3)');
  c.restore();
}

/** Airliner in side view with a jade tail; `s` scales, `dir` ±1. */
function airliner(ctx, x, y, dir, s, climb) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.rotate(-climb);
  // Far wing (behind the fuselage).
  ctx.fillStyle = '#b9c2c8';
  ctx.beginPath();
  ctx.moveTo(1, -0.5);
  ctx.lineTo(-4, -4.5);
  ctx.lineTo(-6, -4.5);
  ctx.lineTo(-3, -0.5);
  ctx.fill();
  // Fuselage with belly shading.
  const body = ctx.createLinearGradient(0, -2.2, 0, 2.2);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(1, '#b8c0c6');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 2.2, 0, 0, TAU);
  ctx.fill();
  // Tail fin and stabiliser.
  ctx.fillStyle = '#1f6b4f';
  ctx.beginPath();
  ctx.moveTo(-9, -1.5);
  ctx.lineTo(-13, -7.5);
  ctx.lineTo(-10.5, -7.5);
  ctx.lineTo(-6, -1.5);
  ctx.fill();
  ctx.fillStyle = '#9aa4ab';
  ctx.fillRect(-12.5, -0.6, 4, 1);
  // Near wing + engine.
  ctx.fillStyle = '#dfe5e9';
  ctx.beginPath();
  ctx.moveTo(2, 0.6);
  ctx.lineTo(-5, 6.5);
  ctx.lineTo(-7.5, 6.5);
  ctx.lineTo(-2.5, 0.6);
  ctx.fill();
  ellipse(ctx, -1, 3.2, 2.2, 1.1, '#8d979e');
  // Window line + cockpit.
  ctx.fillStyle = 'rgba(40, 60, 80, 0.7)';
  for (let wx = -7; wx < 8; wx += 1.6) ctx.fillRect(wx, -0.9, 0.8, 0.7);
  ctx.fillRect(9.4, -1.1, 1.6, 0.8);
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
  // Flukes.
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
  // Body + beak.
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
  // Dorsal fin + flipper.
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
    ridge(c, W, top, { seed: 90, step: 240, minY: top - 46, maxY: top - 26, fill: 'rgba(140, 178, 190, 0.6)', haze: 'rgba(236, 240, 232, 0.55)' });
    // 鳳凰山 (Lantau Peak), lit from the morning sun on the left.
    const lp = W * 0.46;
    const peak = new Path2D();
    peak.moveTo(lp - 260, top);
    peak.quadraticCurveTo(lp - 100, top - 40, lp, top - 80);
    peak.quadraticCurveTo(lp + 90, top - 44, lp + 300, top - 18);
    peak.lineTo(lp + 300, top);
    peak.closePath();
    c.fillStyle = 'rgb(104, 146, 124)';
    c.fill(peak);
    peakShade(c, peak, lp - 260, lp, lp + 300, true);
    // 木魚峰 under the Buddha: darker hill so the bronze stands out.
    const bx = Math.min(W - 90, W * 0.7);
    const pl = top - 26;
    const hill = new Path2D();
    hill.moveTo(bx - 190, top);
    hill.quadraticCurveTo(bx - 70, pl + 2, bx - 30, pl);
    hill.lineTo(bx + 30, pl);
    hill.quadraticCurveTo(bx + 100, pl + 4, W + 10, top - 18);
    hill.lineTo(W + 10, top);
    hill.closePath();
    c.fillStyle = 'rgb(48, 88, 66)';
    c.fill(hill);
    peakShade(c, hill, bx - 190, bx - 20, W + 10, true, 0.2, 0.28);
    // Warm halo behind the statue.
    const halo = c.createRadialGradient(bx, pl - 30, 2, bx, pl - 30, 46);
    halo.addColorStop(0, 'rgba(255, 236, 180, 0.55)');
    halo.addColorStop(1, 'rgba(255, 236, 180, 0)');
    c.fillStyle = halo;
    c.fillRect(bx - 46, pl - 76, 92, 76);
    // 寶蓮寺.
    extrude(c, bx - 120, pl + 6, 24, pl + 14, 4, 'rgb(196, 70, 52)', 'rgb(140, 46, 34)', '#e2b13c');
    c.fillStyle = '#e2b13c';
    c.beginPath();
    c.moveTo(bx - 125, pl + 6);
    c.quadraticCurveTo(bx - 106, pl - 3, bx - 88, pl + 4);
    c.closePath();
    c.fill();
    // 268 級石階: a broad stone stair from the shore up to the altar.
    const sTop = [bx - 7, pl];
    const sBot = [bx - 56, top - 3];
    const stair = new Path2D();
    stair.moveTo(sTop[0] - 6, sTop[1]);
    stair.lineTo(sTop[0] + 6, sTop[1]);
    stair.lineTo(sBot[0] + 10, sBot[1]);
    stair.lineTo(sBot[0] - 10, sBot[1]);
    stair.closePath();
    c.fillStyle = 'rgb(206, 200, 188)';
    c.fill(stair);
    const steps = 14;
    for (let i = 0; i <= steps; i += 1) {
      const f = i / steps;
      const y = sTop[1] + (sBot[1] - sTop[1]) * f;
      const cx = sTop[0] + (sBot[0] - sTop[0]) * f;
      const hw = 6 + 4 * f;
      c.fillStyle = 'rgb(248, 245, 236)';
      c.fillRect(cx - hw, y - 0.6, hw * 2, 0.9);
      c.fillStyle = 'rgba(90, 84, 74, 0.55)';
      c.fillRect(cx - hw, y + 0.3, hw * 2, 0.6);
    }
    c.strokeStyle = 'rgb(120, 100, 70)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(sTop[0] - 6, sTop[1]);
    c.lineTo(sBot[0] - 10, sBot[1]);
    c.moveTo(sTop[0] + 6, sTop[1]);
    c.lineTo(sBot[0] + 10, sBot[1]);
    c.stroke();
    // 牌坊 at the foot of the stairs.
    const gx = sBot[0];
    c.fillStyle = 'rgb(236, 230, 214)';
    c.fillRect(gx - 12, top - 16, 2.2, 14);
    c.fillRect(gx + 10, top - 16, 2.2, 14);
    c.fillStyle = '#c62828';
    c.fillRect(gx - 13, top - 16, 26, 2.4);
    c.fillStyle = '#2d4f3f';
    c.beginPath();
    c.moveTo(gx - 16, top - 16);
    c.quadraticCurveTo(gx, top - 20, gx + 16, top - 16);
    c.lineTo(gx + 14, top - 18.5);
    c.lineTo(gx - 14, top - 18.5);
    c.closePath();
    c.fill();
    bigBuddha(c, bx, pl, 1.4);
    // 昂坪360 cable with one tower.
    out.cable = [bx + 42, pl - 8, W + 20, top - 20];
    c.strokeStyle = 'rgba(60, 60, 70, 0.7)';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(out.cable[0], out.cable[1]);
    c.lineTo(out.cable[2], out.cable[3]);
    c.stroke();
    const tx = (out.cable[0] + out.cable[2]) / 2;
    extrude(c, tx - 1.2, (out.cable[1] + out.cable[3]) / 2, 2.4, top, 1.4, 'rgb(214, 214, 220)', 'rgb(150, 150, 160)', 'rgb(240, 240, 244)');
    stiltHouses(c, Math.min(W * 0.26, 360), top);
  },
  sky(ctx, W, top) {
    skyGradient(ctx, W, top, [[0, '#86c4ea'], [0.6, '#cde8f2'], [1, '#fbe6c4']]);
    sun(ctx, this.sunX(W), 22, 8, '#fff8e0', '255, 236, 190');
  },
  animate(ctx, W, top, t) {
    clouds(ctx, W, t, 'rgba(255, 255, 255, 0.82)', [[0.05, 12, 120], [0.3, 24, 90], [0.6, 8, 140], [0.86, 20, 80]]);
  },
  front(ctx, W, top, t, data) {
    // Flights climbing out of 赤鱲角 and others on approach, with contrails.
    const flights = [[0, 1, 34, 0.1, 22], [0.45, -1, 14, -0.04, 18], [0.75, 1, 22, 0.07, 26]];
    flights.forEach(([off, dir, y0, climb, speed], i) => {
      const span = W + 300;
      const run = ((t * speed + off * span) % span) - 150;
      const x = dir > 0 ? run : W - run;
      const y = y0 - run * Math.tan(climb) * 0.25;
      if (y < 4 || y > top - 30) return;
      const trail = ctx.createLinearGradient(x, y, x - dir * 110, y + 110 * Math.tan(climb) * 0.25);
      trail.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
      trail.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.strokeStyle = trail;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - dir * 10, y);
      ctx.lineTo(x - dir * 110, y + 110 * Math.tan(climb) * 0.25);
      ctx.stroke();
      airliner(ctx, x, y, dir, i === 1 ? 1.05 : 1.3, Math.atan(Math.tan(climb) * 0.25) * dir);
    });
    const [ax, ay, bx, by] = data.cable;
    for (let i = 0; i < 3; i += 1) {
      const f = ((t * 0.02 + i / 3) % 1);
      const x = ax + (bx - ax) * f;
      const y = ay + (by - ay) * f;
      ctx.strokeStyle = 'rgba(60, 60, 70, 0.8)';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 3);
      ctx.stroke();
      extrude(ctx, x - 3, y + 3, 6, y + 8, 2, i % 2 ? '#c62828' : '#2b7bb9', i % 2 ? '#8c1d1d' : '#1d5a88', '#e8eef2');
      ctx.fillStyle = 'rgba(220, 240, 255, 0.85)';
      ctx.fillRect(x - 2.2, y + 4, 4.4, 2);
    }
    const a = voyage(t, W * 0.06, W * 0.4, 0.03);
    sampan(ctx, a.x, top - 1 + Math.sin(t * 1.5), a.dir, '#8a5a2b');
    // A dolphin breaching every ~11 s.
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
 * 北 — 米埔自然保護區 (morning)
 * ------------------------------------------------------------------ */

function egret(c, x, y, spoonbill = false) {
  c.strokeStyle = 'rgb(40, 40, 40)';
  c.lineWidth = 0.7;
  c.beginPath();
  c.moveTo(x - 1, y);
  c.lineTo(x - 1.5, y + 7);
  c.moveTo(x + 1, y);
  c.lineTo(x + 1.5, y + 7);
  c.stroke();
  ellipse(c, x, y - 1, 4.2, 2.6, '#fbfbf6');
  c.strokeStyle = '#fbfbf6';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(x + 2.5, y - 2);
  c.quadraticCurveTo(x + 5, y - 6, x + 3, y - 9);
  c.stroke();
  ellipse(c, x + 3.4, y - 9.5, 1.6, 1.4, spoonbill ? '#222' : '#fbfbf6');
  c.strokeStyle = spoonbill ? '#222' : '#e2b13c';
  c.lineWidth = spoonbill ? 1.1 : 0.8;
  c.beginPath();
  c.moveTo(x + 4.5, y - 9.5);
  c.lineTo(x + 9, y - 8.5);
  c.stroke();
  if (spoonbill) ellipse(c, x + 9.3, y - 8.4, 1.3, 1, '#222');
}

function mangroves(c, x0, x1, top, seed) {
  const rand = seeded(seed);
  for (let x = x0; x < x1; x += 7 + rand() * 6) {
    const r = 7 + rand() * 7;
    c.strokeStyle = 'rgba(70, 52, 36, 0.9)';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(x - 3, top);
    c.lineTo(x, top - 6);
    c.lineTo(x + 3, top);
    c.stroke();
    ellipse(c, x, top - 6 - r * 0.6, r, r * 0.7, 'rgb(46, 96, 60)');
    ellipse(c, x + r * 0.35, top - 5 - r * 0.45, r * 0.6, r * 0.45, 'rgba(20, 56, 34, 0.55)');
    ellipse(c, x - r * 0.25, top - 8 - r * 0.8, r * 0.6, r * 0.4, 'rgba(120, 170, 100, 0.85)');
  }
}

const NORTH = {
  sunX: (W) => W * 0.12,
  glint: 'rgba(255, 232, 186, %a)',
  reflect: 0.34,
  static(c, W, top, out) {
    // Shenzhen's skyline, faint across 后海灣 (Deep Bay).
    const rand = seeded(2047);
    c.fillStyle = 'rgba(150, 172, 190, 0.55)';
    for (let x = W * 0.22; x < W * 0.94;) {
      const w = 6 + rand() * 10;
      const h = 8 + rand() * 18;
      extrude(c, x, top - 6 - h, w, top, 2.5, 'rgba(160, 180, 198, 0.6)', 'rgba(124, 146, 166, 0.6)', 'rgba(196, 212, 224, 0.6)');
      x += w + rand() * 4;
    }
    const pa = W * 0.6;
    c.beginPath();
    c.moveTo(pa - 6, top - 4);
    c.lineTo(pa - 4.5, top - 52);
    c.lineTo(pa, top - 64);
    c.lineTo(pa + 4.5, top - 52);
    c.lineTo(pa + 6, top - 4);
    c.closePath();
    c.fill();
    const mist = c.createLinearGradient(0, top - 40, 0, top);
    mist.addColorStop(0, 'rgba(240, 246, 240, 0)');
    mist.addColorStop(1, 'rgba(240, 246, 240, 0.7)');
    c.fillStyle = mist;
    c.fillRect(0, top - 40, W, 40);
    // Mudflat.
    ellipse(c, W * 0.38, top, W * 0.1, 3, 'rgb(140, 120, 92)');
    mangroves(c, -10, W * 0.26, top, 3);
    mangroves(c, W * 0.66, W * 0.74, top, 9);
    // 基圍 shrimp-pond watch hut on stilts.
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
    // 浮橋觀鳥屋: long floating bird hide with a boardwalk.
    const hx = Math.min(W - 80, W * 0.82);
    c.fillStyle = 'rgb(120, 86, 56)';
    c.fillRect(hx - 30, top - 5, W - hx + 40, 2);
    for (let x = hx - 30; x < W + 10; x += 10) c.fillRect(x, top - 5, 1.2, 5);
    c.strokeStyle = 'rgb(120, 86, 56)';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(hx - 30, top - 10);
    c.lineTo(W + 10, top - 10);
    c.stroke();
    extrude(c, hx - 26, top - 20, 52, top - 5, 5, 'rgb(146, 108, 68)', 'rgb(96, 70, 44)', 'rgb(110, 80, 50)');
    c.fillStyle = 'rgb(84, 60, 40)';
    c.beginPath();
    c.moveTo(hx - 30, top - 20);
    c.lineTo(hx + 30, top - 24);
    c.lineTo(hx + 30, top - 20);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(30, 20, 14, 0.85)';
    c.fillRect(hx - 22, top - 15, 44, 2.5);
    // Birds on the mudflat: egrets and black-faced spoonbills (黑臉琵鷺).
    [[0.32, false], [0.35, true], [0.38, true], [0.42, false], [0.45, true]].forEach(([f, s]) => egret(c, W * f, top - 8, s));
    const reedRand = seeded(66);
    for (const [a, b] of [[W * 0.26, W * 0.3], [W * 0.46, W * 0.52], [W * 0.74, W * 0.79]]) {
      for (let x = a; x < b; x += 2.2) out.reeds.push([x, 10 + reedRand() * 12, reedRand() * TAU]);
    }
  },
  sky(ctx, W, top) {
    skyGradient(ctx, W, top, [[0, '#9fcfe6'], [0.6, '#dcece6'], [1, '#fbe4c0']]);
    sun(ctx, this.sunX(W), top - 36, 8, '#fff2d0', '255, 220, 170');
  },
  animate(ctx, W, top, t) {
    clouds(ctx, W, t, 'rgba(255, 255, 255, 0.7)', [[0.15, 16, 130], [0.45, 10, 90], [0.75, 24, 110]]);
  },
  front(ctx, W, top, t, data) {
    // Reeds sway in the breeze.
    ctx.lineWidth = 0.8;
    for (const [x, h, p] of data.reeds) {
      const sway = Math.sin(t * 1.4 + p) * 2;
      ctx.strokeStyle = 'rgba(150, 140, 80, 0.95)';
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.quadraticCurveTo(x, top - h / 2, x + sway, top - h);
      ctx.stroke();
      ellipse(ctx, x + sway, top - h - 1.5, 0.9, 2.2, 'rgb(170, 130, 80)');
    }
    // A skein of egrets flying across.
    const span = W + 200;
    const lead = ((t * 18) % span) - 100;
    for (let i = 0; i < 7; i += 1) {
      const row = Math.ceil(i / 2);
      const side = i % 2 ? 1 : -1;
      const x = lead - row * 12;
      const y = 26 + side * row * 5 + Math.sin(t + i) * 1.2;
      const flap = Math.sin(t * 5 + i) * 3;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.lineWidth = 1.6;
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

function renderStatic(scene, width, top, k) {
  const H = top + 4;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(width * k));
  canvas.height = Math.max(1, Math.ceil(H * k));
  const c = canvas.getContext('2d');
  c.scale(k, k);
  const out = { windows: [], tanks: [], reeds: [], stars: [] };
  if (scene === SOUTH) {
    const rand = seeded(404);
    for (let i = 0; i < width / 14; i += 1) out.stars.push([rand() * width, rand() * (top - 30), rand() * TAU]);
  }
  scene.static(c, width, top, out);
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
  scene.front?.(ctx, width, top, t, cache.data);
}

/** Mirror the shore in the water: thin bands, fading with depth and
 *  shifted sideways by the ripples. This is the strongest depth cue. */
function reflection(ctx, width, top, t, alpha) {
  if (!cache || !alpha) return;
  const { canvas, k } = cache;
  const depth = 60;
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

/** Reflections, then sun glints (morning) or neon streaks (night), and any
 *  underwater life the scene has, just under the surface. */
export function drawWaterGlint(ctx, { width, top, t, scene: id = 'E' }) {
  const scene = sceneFor(id);
  reflection(ctx, width, top, t, scene.reflect);
  scene.under?.(ctx, width, top, t);
  if (scene === SOUTH) {
    const night = ctx.createLinearGradient(0, top, 0, top + 260);
    night.addColorStop(0, 'rgba(6, 10, 40, 0.45)');
    night.addColorStop(1, 'rgba(6, 10, 40, 0.15)');
    ctx.fillStyle = night;
    ctx.fillRect(0, top, width, 260);
    const cols = ['255, 214, 140', '190, 225, 255', '255, 120, 220', '120, 255, 200'];
    for (let x = width * 0.2; x < width * 0.92; x += 26) {
      const col = cols[Math.floor(x / 26) % cols.length];
      for (let i = 0; i < 7; i += 1) {
        const w = (6 - i * 0.6) * (0.6 + 0.4 * Math.sin(t * 2 + x + i));
        ctx.fillStyle = `rgba(${col}, ${0.4 - i * 0.05})`;
        ctx.fillRect(x - w / 2 + Math.sin(t * 1.3 + i + x) * 2, top + 6 + i * 8, w, 1.6);
      }
    }
    return;
  }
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
