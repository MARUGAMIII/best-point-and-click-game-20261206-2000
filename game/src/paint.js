// paint.js — shared painter's helpers: gradients, glow, wood, stone, sea and sky.
// Every background in the game is drawn with these, so the three scenes share one hand.

export const W = 1280;
export const H = 720;
export const SCENE_H = 596; // the painted scene; below it sits the inventory strip

/** Deterministic pseudo-random from a seed, so stars and grain never shimmer between frames. */
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function lerp(a, b, t) { return a + (b - a) * t; }
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export function vGrad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [t, c] of stops) g.addColorStop(t, c);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

export function glow(ctx, x, y, r, colour, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

export function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function poly(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function roundRect(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fill();
}

/** A field of still stars, denser toward the top of the sky. */
export function starField(ctx, seed, count, maxY, alpha = 1) {
  const rnd = seeded(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = rnd() * W;
    const y = Math.pow(rnd(), 1.6) * maxY;
    const r = 0.7 + rnd() * 1.7;
    ctx.globalAlpha = alpha * (0.35 + rnd() * 0.65) * (1 - y / (maxY * 1.35));
    ctx.fillStyle = rnd() > 0.82 ? "#ffe9bd" : "#eaf0ff";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The moon: a bright disc, a soft halo, and a few darker seas. */
export function moon(ctx, x, y, r) {
  glow(ctx, x, y, r * 4.6, "rgba(255,240,200,0.85)", 0.5);
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, "#fffbe9");
  g.addColorStop(0.75, "#f6e7bd");
  g.addColorStop(1, "#e3cd96");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(190,165,110,0.35)";
  for (const [dx, dy, dr] of [[-0.3, 0.15, 0.18], [0.25, -0.3, 0.13], [0.4, 0.35, 0.1], [-0.05, 0.5, 0.09]]) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r, dr * r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Horizontal planks with grain streaks and nail heads, clipped to a rectangle. */
export function planks(ctx, x, y, w, h, base, dark, rowH = 34, seed = 7) {
  const rnd = seeded(seed);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  for (let ry = y; ry < y + h; ry += rowH) {
    ctx.fillStyle = `rgba(0,0,0,${0.05 + rnd() * 0.1})`;
    ctx.fillRect(x, ry, w, rowH);
    ctx.fillStyle = dark;
    ctx.fillRect(x, ry + rowH - 3, w, 3);
    ctx.fillStyle = "rgba(255,230,190,0.10)";
    ctx.fillRect(x, ry, w, 2);
    for (let i = 0; i < 7; i++) {
      const gy = ry + 5 + rnd() * (rowH - 12);
      ctx.strokeStyle = `rgba(30,16,6,${0.12 + rnd() * 0.16})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + rnd() * w * 0.4, gy);
      ctx.bezierCurveTo(x + w * 0.4, gy + rnd() * 4 - 2, x + w * 0.7, gy + rnd() * 4 - 2, x + w * (0.65 + rnd() * 0.35), gy);
      ctx.stroke();
    }
    const seam = x + ((ry * 37) % Math.max(60, w - 80)) + 30;
    ctx.fillStyle = dark;
    ctx.fillRect(seam, ry, 3, rowH);
  }
  ctx.restore();
}

/** Rough stone blocks for the lighthouse base and the cellar wall. */
export function stoneWall(ctx, x, y, w, h, seed = 11) {
  const rnd = seeded(seed);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = "#4c4a58";
  ctx.fillRect(x, y, w, h);
  const bh = 42;
  for (let row = 0, ry = y; ry < y + h; row++, ry += bh) {
    let bx = x - (row % 2) * 55;
    while (bx < x + w) {
      const bw = 92 + rnd() * 46;
      const tone = 0.86 + rnd() * 0.3;
      ctx.fillStyle = `rgb(${Math.round(96 * tone)},${Math.round(94 * tone)},${Math.round(112 * tone)})`;
      roundRect(ctx, bx + 3, ry + 3, bw - 6, bh - 6, 7, ctx.fillStyle);
      ctx.fillStyle = "rgba(255,240,210,0.10)";
      ctx.fillRect(bx + 6, ry + 5, bw - 12, 3);
      bx += bw;
    }
  }
  ctx.restore();
}

/** Animated harbour water: layered wave strokes and a broken moon-path. */
export function sea(ctx, y, t, night = 0) {
  vGrad(ctx, 0, y, W, SCENE_H - y, night
    ? [[0, "#16305c"], [0.4, "#10264c"], [1, "#081633"]]
    : [[0, "#2c5a7d"], [0.45, "#1d4468"], [1, "#122e4e"]]);
  const rnd = seeded(99);
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < 130; i++) {
    const wy = y + 8 + Math.pow(rnd(), 1.35) * (SCENE_H - y - 18);
    const wx = rnd() * W;
    const len = 14 + rnd() * 46 * (0.5 + (wy - y) / 160);
    const drift = Math.sin(t * 0.7 + i * 1.7) * 7;
    ctx.strokeStyle = rnd() > 0.75 ? "rgba(255,214,150,0.34)" : "rgba(190,225,255,0.30)";
    ctx.lineWidth = 1.6 + rnd() * 1.8;
    ctx.beginPath();
    ctx.moveTo(wx + drift, wy);
    ctx.quadraticCurveTo(wx + drift + len / 2, wy - 3.5, wx + drift + len, wy);
    ctx.stroke();
  }
  // the moon's glitter path
  for (let i = 0; i < 46; i++) {
    const wy = y + 6 + i * ((SCENE_H - y - 12) / 46);
    const spread = 12 + i * 2.6;
    const wx = 902 + (rnd() - 0.5) * spread * 2 + Math.sin(t * 1.4 + i) * 5;
    ctx.strokeStyle = `rgba(255,236,180,${0.5 - i * 0.007})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(wx - 9 - rnd() * 16, wy);
    ctx.lineTo(wx + 9 + rnd() * 16, wy);
    ctx.stroke();
  }
  ctx.restore();
}

/** A hanging harbour lantern with a warm core and iron cap. */
export function lantern(ctx, x, y, s, t, lit = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = "#1c1a26";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(0, -16);
  ctx.stroke();
  if (lit) glow(ctx, 0, 2, 74, "rgba(255,190,90,0.9)", 0.5 + Math.sin(t * 7 + x) * 0.05);
  poly(ctx, [[-17, -16], [17, -16], [11, -26], [-11, -26]], "#23202f");
  const g = ctx.createRadialGradient(0, 2, 2, 0, 2, 20);
  g.addColorStop(0, lit ? "#fff3cf" : "#5c6478");
  g.addColorStop(1, lit ? "#f2a541" : "#39415a");
  ctx.fillStyle = g;
  roundRectPath(ctx, -14, -16, 28, 38, 6);
  ctx.fill();
  ctx.strokeStyle = "#1c1a26";
  ctx.lineWidth = 3.4;
  roundRectPath(ctx, -14, -16, 28, 38, 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(0, 22);
  ctx.stroke();
  ctx.fillStyle = "#23202f";
  ctx.fillRect(-16, 22, 32, 6);
  ctx.restore();
}

/** Soft darkening at the corners, the way a painted backdrop vignettes. */
export function vignette(ctx, strength = 0.34) {
  const g = ctx.createRadialGradient(W / 2, SCENE_H / 2, SCENE_H * 0.42, W / 2, SCENE_H / 2, W * 0.72);
  g.addColorStop(0, "rgba(4,6,18,0)");
  g.addColorStop(1, `rgba(4,6,18,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SCENE_H);
}

/** Fine paper grain over a scene, fixed per seed so it reads as paint texture. */
export function grain(ctx, seed, alpha = 0.05) {
  const rnd = seeded(seed);
  ctx.save();
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rnd() > 0.5 ? `rgba(255,246,225,${alpha})` : `rgba(8,8,20,${alpha})`;
    ctx.fillRect(rnd() * W, rnd() * SCENE_H, 1.6, 1.6);
  }
  ctx.restore();
}
