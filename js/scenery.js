/*
 * 1.4.212 門風 scenery: everything above the waterline (0..WATER_TOP).
 *
 *   東 E  破邊洲 + 西貢海鮮街 + 魚排        (morning)
 *   南 S  維港夜景：港島天際線 + 山頂纜車   (night)
 *   西 W  天壇大佛 + 昂坪纜車 + 大澳棚屋     (morning)
 *   北 N  米埔自然保護區：紅樹林、觀鳥屋    (morning)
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
 * 東 — 破邊洲 + 西貢海鮮 (morning)
 * ------------------------------------------------------------------ */

/** Hexagonal volcanic columns: narrow vertical strips with lit edges. */
function basalt(c, x0, x1, top, heightAt, seed) {
  const rand = seeded(seed);
  for (let x = x0; x < x1;) {
    const w = 3 + rand() * 2.4;
    const h = heightAt((x - x0) / (x1 - x0)) + (rand() - 0.5) * 3;
    const tone = 108 + rand() * 30;
    c.fillStyle = `rgb(${tone | 0}, ${(tone * 0.9) | 0}, ${(tone * 0.8) | 0})`;
    c.fillRect(x, top - h, w + 0.3, h);
    c.fillStyle = 'rgba(255, 228, 190, 0.32)';
    c.fillRect(x, top - h, 0.8, h);
    c.fillStyle = 'rgba(40, 28, 24, 0.35)';
    c.fillRect(x + w - 0.6, top - h, 0.6, h);
    c.fillStyle = 'rgba(66, 54, 46, 0.55)';
    c.beginPath();
    c.moveTo(x, top - h);
    c.lineTo(x + w / 2, top - h - 1.6);
    c.lineTo(x + w, top - h);
    c.closePath();
    c.fill();
    x += w;
  }
}

function poPinChau(c, x, top) {
  // High Island headland, rising towards the narrow channel.
  basalt(c, x - 120, x - 5, top, (f) => 16 + 38 * Math.pow(f, 0.8), 301);
  c.fillStyle = 'rgb(84, 124, 74)';
  c.beginPath();
  c.moveTo(x - 124, top - 15);
  c.quadraticCurveTo(x - 60, top - 38, x - 6, top - 55);
  c.lineTo(x - 6, top - 50);
  c.quadraticCurveTo(x - 60, top - 32, x - 124, top - 10);
  c.closePath();
  c.fill();
  // The sea stack itself — 破邊洲.
  basalt(c, x + 2, x + 50, top, (f) => 60 + Math.sin(f * Math.PI) * 6, 302);
  c.fillStyle = 'rgb(88, 132, 78)';
  c.beginPath();
  c.moveTo(x, top - 60);
  c.quadraticCurveTo(x + 26, top - 74, x + 52, top - 60);
  c.quadraticCurveTo(x + 26, top - 64, x, top - 60);
  c.fill();
  // Surf.
  for (let fx = x - 120; fx < x + 54; fx += 9) ellipse(c, fx, top - 0.5, 6, 1.6, 'rgba(255, 255, 255, 0.75)');
}

function fishRaft(c, x, top) {
  c.fillStyle = 'rgb(106, 78, 52)';
  c.fillRect(x - 46, top - 5, 92, 3);
  for (let fx = x - 42; fx <= x + 42; fx += 12) ellipse(c, fx, top - 1.5, 4, 2, fx % 24 ? '#e8eef0' : '#3a7bbf');
  const huts = [[x - 36, 18, '#2f6e9c'], [x - 10, 14, '#b84a36'], [x + 14, 20, '#4f8a5b']];
  for (const [hx, w, roof] of huts) {
    c.fillStyle = 'rgb(222, 210, 186)';
    c.fillRect(hx, top - 15, w, 10);
    c.fillStyle = roof;
    c.beginPath();
    c.moveTo(hx - 2, top - 15);
    c.lineTo(hx + w / 2, top - 20);
    c.lineTo(hx + w + 2, top - 15);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(40, 30, 24, 0.8)';
    c.fillRect(hx + w * 0.4, top - 11, 3, 6);
  }
  c.strokeStyle = 'rgb(70, 50, 36)';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(x + 40, top - 5);
  c.lineTo(x + 40, top - 30);
  c.stroke();
  return { flagX: x + 40, flagY: top - 30 };
}

function seafoodStreet(c, x0, x1, top, out) {
  const rand = seeded(812);
  // Waterfront pier on piles.
  c.fillStyle = 'rgb(176, 170, 160)';
  c.fillRect(x0 - 10, top - 7, x1 - x0 + 20, 4);
  c.fillStyle = 'rgb(110, 104, 96)';
  for (let x = x0 - 6; x < x1 + 10; x += 14) c.fillRect(x, top - 3, 2, 3);
  const awnings = [['#c62828', '#fff'], ['#1f6b4f', '#fff'], ['#1e5aa8', '#fff'], ['#e2a400', '#fff']];
  const signs = ['#c62828', '#f2c230', '#1f6b4f', '#c62828'];
  let i = 0;
  for (let x = x0; x < x1 - 30; i += 1) {
    const w = 34 + rand() * 14;
    const h = 22 + rand() * 10;
    const base = top - 7;
    // Building.
    c.fillStyle = rand() < 0.5 ? 'rgb(240, 232, 214)' : 'rgb(222, 214, 200)';
    c.fillRect(x, base - h, w, h);
    c.fillStyle = 'rgba(80, 110, 130, 0.55)';
    for (let wy = base - h + 3; wy < base - 16; wy += 6) {
      for (let wx = x + 4; wx < x + w - 4; wx += 7) c.fillRect(wx, wy, 3.5, 3);
    }
    // Signboard with "text" bars.
    const sc = signs[i % signs.length];
    c.fillStyle = sc;
    c.fillRect(x + 3, base - h - 7, w - 6, 7);
    c.fillStyle = sc === '#f2c230' ? '#a01e1e' : '#fff3c4';
    for (let gx = x + 7; gx < x + w - 8; gx += 6) c.fillRect(gx, base - h - 5, 3.5, 3);
    // Striped awning.
    const [a, b] = awnings[i % awnings.length];
    for (let s = 0; s < w; s += 4) {
      c.fillStyle = (s / 4) % 2 ? b : a;
      c.beginPath();
      c.moveTo(x + s, base - 14);
      c.lineTo(x + s + 4, base - 14);
      c.lineTo(x + s + 5, base - 9);
      c.lineTo(x + s + 1, base - 9);
      c.closePath();
      c.fill();
    }
    // Glowing seafood tanks under the awning.
    c.fillStyle = 'rgb(70, 170, 214)';
    c.fillRect(x + 3, base - 8, w - 6, 8);
    c.fillStyle = 'rgba(255, 255, 255, 0.35)';
    c.fillRect(x + 3, base - 8, w - 6, 1.2);
    for (let k = 0; k < 3; k += 1) out.tanks.push([x + 5 + rand() * (w - 10), base - 1, rand() * TAU]);
    if (i === 1) out.crab = { x: x + w / 2, y: base - h - 10 };
    x += w + 2;
  }
}

function drawCrab(ctx, x, y, t) {
  const wave = Math.sin(t * 3) * 0.35;
  ctx.fillStyle = '#e0452c';
  ctx.strokeStyle = '#e0452c';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    for (let l = 0; l < 3; l += 1) {
      ctx.beginPath();
      ctx.moveTo(x + s * 5, y + 1 + l * 1.5);
      ctx.lineTo(x + s * (10 + l), y + 4 + l * 1.5);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(x + s * 6, y - 3);
    ctx.rotate(s * (-0.5 + wave));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s * 4, -5);
    ctx.stroke();
    ellipse(ctx, s * 5, -7, 3, 2.4, '#e0452c');
    ctx.restore();
  }
  ellipse(ctx, x, y, 8, 5, '#e0452c');
  ellipse(ctx, x - 2.5, y - 4.5, 1.2, 1.2, '#fff');
  ellipse(ctx, x + 2.5, y - 4.5, 1.2, 1.2, '#fff');
}

const EAST = {
  sunX: (W) => W * 0.16,
  glint: 'rgba(255, 220, 160, %a)',
  static(c, W, top, out) {
    ridge(c, W, top, { seed: 41, step: 220, minY: top - 44, maxY: top - 24, fill: 'rgba(128, 166, 186, 0.55)' });
    // 蚺蛇尖 — the sharp peak behind the bay.
    const sp = W * 0.58;
    c.fillStyle = 'rgba(102, 142, 158, 0.75)';
    c.beginPath();
    c.moveTo(sp - 150, top);
    c.quadraticCurveTo(sp - 50, top - 32, sp, top - 66);
    c.quadraticCurveTo(sp + 60, top - 30, sp + 180, top);
    c.closePath();
    c.fill();
    ridge(c, W, top, { seed: 7, step: 160, minY: top - 26, maxY: top - 12, fill: 'rgba(76, 122, 104, 0.8)' });
    poPinChau(c, Math.max(150, W * 0.3), top);
    out.flag = fishRaft(c, W * 0.46, top);
    const len = Math.min(W * 0.3, 720);
    seafoodStreet(c, W - len, W - 6, top, out);
  },
  sky(ctx, W, top) {
    skyGradient(ctx, W, top, [[0, '#7fbde4'], [0.55, '#bfe0ee'], [0.85, '#ffe3bd'], [1, '#ffd29a']]);
    sun(ctx, this.sunX(W), top - 30, 9, '#fff4d6', '255, 214, 150');
  },
  animate(ctx, W, top, t, data) {
    clouds(ctx, W, t, 'rgba(255, 255, 255, 0.75)', [[0.1, 14, 110], [0.35, 26, 80], [0.55, 10, 130], [0.8, 22, 90]]);
    birds(ctx, W, t, { color: 'rgba(60, 70, 90, 0.7)', rows: [[0.2, 22], [0.5, 14], [0.66, 30], [0.9, 18]] });
    for (const [x, y, p] of data.tanks) {
      const rise = (t * 0.8 + p) % 1;
      ellipse(ctx, x + Math.sin(p + t * 3) * 0.8, y - rise * 6, 0.8, 0.8, 'rgba(255, 255, 255, 0.8)');
    }
    if (data.crab) drawCrab(ctx, data.crab.x, data.crab.y, t);
    if (data.flag) {
      const { flagX, flagY } = data.flag;
      ctx.fillStyle = '#c62828';
      ctx.beginPath();
      ctx.moveTo(flagX, flagY);
      ctx.quadraticCurveTo(flagX + 6, flagY + 1 + Math.sin(t * 4) * 1.5, flagX + 11, flagY + 2);
      ctx.lineTo(flagX, flagY + 7);
      ctx.fill();
    }
    const a = voyage(t, W * 0.36, W * 0.62, 0.03);
    sampan(ctx, a.x, top - 1 + Math.sin(t * 1.5), a.dir, '#2f6e9c');
    const b = voyage(t, W * 0.5, W * 0.7, 0.04, 2);
    sampan(ctx, b.x, top - 0.5 + Math.sin(t * 1.3 + 1), b.dir, '#b84a36');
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
    c.fillStyle = rand() < 0.5 ? 'rgb(26, 34, 62)' : 'rgb(32, 42, 74)';
    c.fillRect(x, top - h, w, h);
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
  c.fillStyle = 'rgb(44, 60, 92)';
  c.fillRect(x - 8, top - h + 12, 16, h - 12);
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
  c.fillStyle = 'rgb(36, 48, 80)';
  c.fillRect(x - 7, top - h, 14, h);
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
  static(c, W, top, out) {
    const px = Math.max(90, W * 0.28);
    out.peak = px;
    // 太平山 ridge behind the city.
    c.fillStyle = 'rgb(16, 26, 46)';
    c.beginPath();
    c.moveTo(-10, top);
    c.lineTo(-10, top - 36);
    c.quadraticCurveTo(px - 110, top - 48, px - 24, top - 70);
    c.lineTo(px + 22, top - 72);
    c.quadraticCurveTo(px + 150, top - 58, W * 0.6, top - 46);
    c.quadraticCurveTo(W * 0.78, top - 36, W * 0.86, top - 48);
    c.quadraticCurveTo(W * 0.95, top - 54, W + 10, top - 38);
    c.lineTo(W + 10, top);
    c.closePath();
    c.fill();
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
 * 西 — 天壇大佛 + 大澳 (morning)
 * ------------------------------------------------------------------ */

function stiltHouses(c, x1, top) {
  c.beginPath();
  c.moveTo(0, top);
  c.lineTo(0, top - 50);
  c.quadraticCurveTo(x1 * 0.35, top - 66, x1 * 0.7, top - 36);
  c.quadraticCurveTo(x1 * 0.95, top - 20, x1 * 1.2, top);
  c.closePath();
  c.fillStyle = 'rgb(70, 112, 86)';
  c.fill();
  const rand = seeded(73);
  const deck = top - 10;
  const roofs = ['#b5533c', '#3f7f86', '#8a8f96', '#c9a15a', '#9c3b2e'];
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
  for (let x = 2; x < x1 - 16;) {
    const w = 18 + rand() * 14;
    const h = 10 + rand() * 8;
    c.fillStyle = rand() < 0.5 ? 'rgb(222, 196, 160)' : 'rgb(198, 170, 138)';
    c.fillRect(x, deck - 2 - h, w, h);
    c.fillStyle = roofs[Math.floor(rand() * roofs.length)];
    c.beginPath();
    c.moveTo(x - 2, deck - 2 - h);
    c.lineTo(x + w + 2, deck - 2 - h - 3);
    c.lineTo(x + w + 2, deck - 2 - h + 1);
    c.lineTo(x - 2, deck - 2 - h + 3);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(60, 46, 36, 0.85)';
    c.fillRect(x + w * 0.3, deck - 2 - h * 0.62, 3.2, 3.2);
    x += w + 3 + rand() * 6;
  }
  // 曬鹹魚: a drying rack of salted fish on the boardwalk.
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

function bigBuddha(c, x, base) {
  // Three-tier white altar.
  c.fillStyle = 'rgb(232, 228, 216)';
  c.fillRect(x - 22, base - 4, 44, 4);
  c.fillRect(x - 18, base - 8, 36, 4);
  c.fillRect(x - 14, base - 11, 28, 3);
  const y0 = base - 11;
  const bronze = c.createLinearGradient(x - 14, 0, x + 14, 0);
  bronze.addColorStop(0, '#e2bd72');
  bronze.addColorStop(0.5, '#ad8340');
  bronze.addColorStop(1, '#6e5226');
  ellipse(c, x, y0 - 2, 14, 3, bronze);
  ellipse(c, x, y0 - 5.5, 12.5, 4.5, bronze);
  c.fillStyle = bronze;
  c.beginPath();
  c.moveTo(x - 9, y0 - 6);
  c.quadraticCurveTo(x - 10.5, y0 - 17, x - 6, y0 - 21);
  c.lineTo(x + 6, y0 - 21);
  c.quadraticCurveTo(x + 10.5, y0 - 17, x + 9, y0 - 6);
  c.closePath();
  c.fill();
  // Raised right hand (abhaya mudra).
  c.fillRect(x - 8.5, y0 - 20, 2.6, 7);
  ellipse(c, x - 7.2, y0 - 21.5, 1.8, 2.4, bronze);
  // Head, ears and ushnisha.
  ellipse(c, x, y0 - 25, 4.3, 4.6, bronze);
  ellipse(c, x - 4.2, y0 - 25, 1, 2.2, bronze);
  ellipse(c, x + 4.2, y0 - 25, 1, 2.2, bronze);
  ellipse(c, x, y0 - 30, 2.2, 1.8, bronze);
  ellipse(c, x - 1.6, y0 - 26.5, 1.2, 1.6, 'rgba(255, 236, 190, 0.5)');
}

const WEST = {
  sunX: (W) => W * 0.22,
  glint: 'rgba(255, 228, 170, %a)',
  static(c, W, top, out) {
    ridge(c, W, top, { seed: 90, step: 240, minY: top - 48, maxY: top - 28, fill: 'rgba(140, 178, 190, 0.55)' });
    // 鳳凰山 (Lantau Peak).
    const lp = W * 0.6;
    c.fillStyle = 'rgb(92, 134, 112)';
    c.beginPath();
    c.moveTo(lp - 260, top);
    c.quadraticCurveTo(lp - 100, top - 40, lp, top - 80);
    c.quadraticCurveTo(lp + 90, top - 44, lp + 300, top - 20);
    c.lineTo(lp + 300, top);
    c.closePath();
    c.fill();
    // 昂坪 plateau with the Buddha on 木魚峰.
    const bx = Math.min(W - 70, W * 0.72);
    c.fillStyle = 'rgb(62, 104, 82)';
    c.beginPath();
    c.moveTo(bx - 160, top);
    c.quadraticCurveTo(bx - 60, top - 30, bx - 22, top - 38);
    c.lineTo(bx + 24, top - 38);
    c.quadraticCurveTo(bx + 90, top - 30, W + 10, top - 22);
    c.lineTo(W + 10, top);
    c.closePath();
    c.fill();
    // 268 steps.
    c.fillStyle = 'rgba(236, 228, 210, 0.85)';
    for (let i = 0; i < 9; i += 1) c.fillRect(bx - 6 - i * 2.6, top - 37 + i * 3, 12 + i * 1.2, 1.2);
    // 寶蓮寺 golden roof.
    c.fillStyle = 'rgb(196, 70, 52)';
    c.fillRect(bx - 56, top - 32, 22, 7);
    c.fillStyle = '#e2b13c';
    c.beginPath();
    c.moveTo(bx - 60, top - 32);
    c.quadraticCurveTo(bx - 45, top - 40, bx - 30, top - 32);
    c.closePath();
    c.fill();
    bigBuddha(c, bx, top - 38);
    // 昂坪360 cable with one tower.
    out.cable = [bx + 32, top - 44, W + 20, top - 22];
    c.strokeStyle = 'rgba(60, 60, 70, 0.7)';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(out.cable[0], out.cable[1]);
    c.lineTo(out.cable[2], out.cable[3]);
    c.stroke();
    const tx = (out.cable[0] + out.cable[2]) / 2;
    c.fillStyle = 'rgb(200, 200, 205)';
    c.fillRect(tx - 1, (out.cable[1] + out.cable[3]) / 2, 2, 34);
    stiltHouses(c, Math.min(W * 0.28, 380), top);
  },
  sky(ctx, W, top) {
    skyGradient(ctx, W, top, [[0, '#86c4ea'], [0.6, '#cde8f2'], [1, '#fbe6c4']]);
    sun(ctx, this.sunX(W), 22, 8, '#fff8e0', '255, 236, 190');
  },
  animate(ctx, W, top, t) {
    clouds(ctx, W, t, 'rgba(255, 255, 255, 0.8)', [[0.05, 12, 120], [0.3, 24, 90], [0.6, 8, 140], [0.86, 20, 80]]);
    birds(ctx, W, t, { color: 'rgba(60, 70, 90, 0.65)', rows: [[0.12, 26], [0.45, 16], [0.7, 12]] });
  },
  front(ctx, W, top, t, data) {
    // 水晶車廂 gondolas.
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
      ctx.fillStyle = i % 2 ? '#c62828' : '#2b7bb9';
      ctx.fillRect(x - 3, y + 3, 6, 5);
      ctx.fillStyle = 'rgba(220, 240, 255, 0.85)';
      ctx.fillRect(x - 2.2, y + 4, 4.4, 2);
    }
    const a = voyage(t, W * 0.06, W * 0.4, 0.03);
    sampan(ctx, a.x, top - 1 + Math.sin(t * 1.5), a.dir, '#8a5a2b');
    // 中華白海豚: a pink dolphin leaps every ~11 s.
    const cycle = (t % 11) / 1.6;
    if (cycle < 1) {
      const dx = W * 0.42 + cycle * 34;
      const dy = top - Math.sin(cycle * Math.PI) * 14;
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate((cycle - 0.5) * 1.6);
      ellipse(ctx, 0, 0, 8, 3, '#f2a6b4');
      ctx.fillStyle = '#f2a6b4';
      ctx.beginPath();
      ctx.moveTo(-1, -2.5);
      ctx.lineTo(1.5, -5.5);
      ctx.lineTo(3, -2.5);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(-11, -3);
      ctx.lineTo(-11, 3);
      ctx.fill();
      ctx.restore();
    }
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
    ellipse(c, x - r * 0.25, top - 8 - r * 0.8, r * 0.6, r * 0.4, 'rgba(110, 160, 96, 0.8)');
  }
}

const NORTH = {
  sunX: (W) => W * 0.12,
  glint: 'rgba(255, 232, 186, %a)',
  static(c, W, top, out) {
    // Shenzhen's skyline, faint across 后海灣 (Deep Bay).
    const rand = seeded(2047);
    c.fillStyle = 'rgba(150, 172, 190, 0.55)';
    for (let x = W * 0.22; x < W * 0.94;) {
      const w = 6 + rand() * 10;
      const h = 8 + rand() * 18;
      c.fillRect(x, top - 6 - h, w, h + 6);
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
    c.fillStyle = 'rgb(150, 112, 72)';
    c.fillRect(gx - 10, top - 20, 20, 10);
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
    c.fillStyle = 'rgb(140, 104, 66)';
    c.fillRect(hx - 26, top - 20, 52, 15);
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
  return { canvas, H, data: out };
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

/** Sun glints (morning) or neon reflections (night) just under the surface. */
export function drawWaterGlint(ctx, { width, top, t, scene: id = 'E' }) {
  const scene = sceneFor(id);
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
