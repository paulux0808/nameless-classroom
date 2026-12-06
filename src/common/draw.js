// Canvas helpers shared by every part: hand-drawn strokes, speckle, and the
// one-canvas atlas that holds all pictures and writing in a room.

export const BATANG = "'NC Batang', 'Nanum Myeongjo', serif";
export const DODUM = "'NC Dodum', sans-serif";

export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

/** Hand-drawn polyline: small wobble so chalk and ink never look ruled. */
export function wobbly(ctx, points, amp, r) {
  ctx.beginPath();
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i], [x1, y1] = points[i + 1];
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 14));
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const x = x0 + (x1 - x0) * t + (r() - 0.5) * amp, y = y0 + (y1 - y0) * t + (r() - 0.5) * amp;
      if (i === 0 && k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  }
  ctx.stroke();
}

export function ring(cx, cy, rx, ry, turns = 1.04, start = 0) {
  const pts = [];
  for (let i = 0; i <= 36; i++) {
    const a = start + (i / 36) * Math.PI * 2 * turns;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return pts;
}

export function speckle(ctx, w, h, count, colors, size, r) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[Math.floor(r() * colors.length)];
    ctx.fillRect(r() * w, r() * h, size * (0.5 + r()), size * (0.5 + r()));
  }
}

export function star(ctx, cx, cy, radius, points = 5, inner = 0.44) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? radius * inner : radius;
    ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
}

/** Repaint one named picture inside the atlas. */
export function paintRegion(canvas, regions, key, painter) {
  const region = regions[key];
  if (!region) throw new Error(`art region "${key}" is missing from the scene`);
  const [x, y, w, h] = region;
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.translate(x, y);
  // bleed a few pixels so mipmaps never pick up a neighbouring picture
  ctx.beginPath();
  ctx.rect(-3, -3, w + 6, h + 6);
  ctx.clip();
  const tile = document.createElement('canvas');
  tile.width = w;
  tile.height = h;
  painter(tile.getContext('2d'), w, h);
  ctx.drawImage(tile, -3, -3, w + 6, h + 6);
  ctx.drawImage(tile, 0, 0);
  ctx.restore();
}

export function paintAtlas(art, painters) {
  const canvas = document.createElement('canvas');
  canvas.width = art.width;
  canvas.height = art.height;
  for (const key of Object.keys(art.regions)) {
    if (!painters[key]) throw new Error(`no painter for art "${key}"`);
    paintRegion(canvas, art.regions, key, painters[key]);
  }
  return canvas;
}
