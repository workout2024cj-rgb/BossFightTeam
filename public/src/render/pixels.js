// Drawing helpers that only ever fill whole pixels.

export const OUTLINE = '#14101c';

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

// Thick line of whole pixels, so a rotated sword stays as crisp as everything else.
export function pixelLine(ctx, x, y, angle, from, to, size, color) {
  ctx.fillStyle = color;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const half = (size - 1) / 2;
  for (let d = from; d <= to; d += 0.5) {
    ctx.fillRect(Math.round(x + cos * d - half), Math.round(y + sin * d - half), size, size);
  }
}

export function limb(ctx, x1, y1, x2, y2, size, color) {
  pixelLine(ctx, x1, y1, Math.atan2(y2 - y1, x2 - x1), 0, Math.hypot(x2 - x1, y2 - y1), size, color);
}

export function disc(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const half = Math.floor(Math.sqrt((r + 0.3) ** 2 - y * y));
    ctx.fillRect(cx - half, cy + y, half * 2 + 1, 1);
  }
}

// Paints rows of letters using a palette. With `mirror`, rows hold the left half only.
export function drawGrid(ctx, rows, palette, x, y, mirror = false) {
  rows.forEach((row, ry) => {
    for (let i = 0; i < row.length; i++) {
      const color = palette[row[i]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + i, y + ry, 1, 1);
      if (mirror) ctx.fillRect(x + row.length * 2 - 1 - i, y + ry, 1, 1);
    }
  });
}

export function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

// Draws onto a private canvas first, so the finished sprite can get an outline or flash white.
export function createSpriteStage(size, anchorX, anchorY) {
  const sprite = makeCanvas(size, size);
  const mask = makeCanvas(size, size);
  const silhouette = (color) => {
    mask.ctx.globalCompositeOperation = 'copy';
    mask.ctx.drawImage(sprite.canvas, 0, 0);
    mask.ctx.globalCompositeOperation = 'source-in';
    rect(mask.ctx, 0, 0, size, size, color);
    return mask.canvas;
  };
  // Torn into strips that slide sideways, with the colours coming apart
  const tear = (ctx, left, top, amount) => {
    const shift = () => Math.round((Math.random() * 2 - 1) * amount);
    ctx.globalAlpha = 0.65;
    ctx.drawImage(silhouette('#ff2d62'), left - 2 - Math.abs(shift()), top);
    ctx.drawImage(silhouette('#5cc8ff'), left + 2 + Math.abs(shift()), top);
    ctx.globalAlpha = 1;
    for (let y = 0; y < size; y += 8) ctx.drawImage(sprite.canvas, 0, y, size, 8, left + (Math.random() < 0.4 ? shift() : 0), top + y, size, 8);
  };
  return (ctx, x, y, paint, { glow, flash, glitch } = {}) => {
    sprite.ctx.setTransform(1, 0, 0, 1, 0, 0);
    sprite.ctx.clearRect(0, 0, size, size);
    sprite.ctx.translate(anchorX, anchorY);
    paint(sprite.ctx);
    const left = x - anchorX;
    const top = y - anchorY;
    if (glow) {
      const shape = silhouette(glow);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(shape, left + dx, top + dy);
    }
    if (glitch) return tear(ctx, left, top, glitch);
    ctx.drawImage(flash ? silhouette(flash) : sprite.canvas, left, top);
  };
}

export function drawTwinkle(ctx, x, y, size, color) {
  rect(ctx, x - size, y, size * 2 + 1, 1, color);
  rect(ctx, x, y - size, 1, size * 2 + 1, color);
}

const ends = []; // left and right of every row of a stretch, used again each time
// A stretch that gets thicker or thinner on its way, as one piece. Cheap enough for whole bodies.
export function capsule(ctx, x1, y1, x2, y2, r1, r2, color) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1)));
  const top = Math.floor(Math.min(y1 - r1, y2 - r2)) - 1;
  const rows = Math.ceil(Math.max(y1 + r1, y2 + r2)) + 2 - top;
  for (let i = 0; i < rows; i++) { ends[i * 2] = Infinity; ends[i * 2 + 1] = -Infinity; }
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [cx, cy, r] = [Math.round(x1 + (x2 - x1) * t), Math.round(y1 + (y2 - y1) * t), r1 + (r2 - r1) * t];
    for (let dy = -Math.floor(r + 0.3); dy <= r + 0.3; dy++) {
      const half = Math.floor(Math.sqrt(Math.max(0, (r + 0.3) ** 2 - dy * dy)));
      const row = (cy + dy - top) * 2;
      if (cx - half < ends[row]) ends[row] = cx - half;
      if (cx + half > ends[row + 1]) ends[row + 1] = cx + half;
    }
  }
  ctx.fillStyle = color;
  for (let i = 0; i < rows; i++) if (ends[i * 2] <= ends[i * 2 + 1]) ctx.fillRect(ends[i * 2], top + i, ends[i * 2 + 1] - ends[i * 2] + 1, 1);
}

// Stretches [from, to, r1, r2, [shade, base, light]] with one outline around all, lit from the upper left
export function bones(ctx, parts, edge = OUTLINE) {
  for (const [[ax, ay], [bx, by], r1, r2] of parts) capsule(ctx, ax, ay, bx, by, r1 + 1, r2 + 1, edge);
  for (const [[ax, ay], [bx, by], r1, r2, tones] of parts) capsule(ctx, ax, ay, bx, by, r1, r2, tones[0]);
  for (const [[ax, ay], [bx, by], r1, r2, tones] of parts) {
    capsule(ctx, ax - 0.7, ay - 0.7, bx - 0.7, by - 0.7, Math.max(0, r1 - 0.9), Math.max(0, r2 - 0.9), tones[1]);
    if (tones[2]) capsule(ctx, ax - r1 * 0.45, ay - r1 * 0.45, bx - r2 * 0.45, by - r2 * 0.45, Math.max(0, r1 - 2.6), Math.max(0, r2 - 2.6), tones[2]);
  }
}

// Where the elbow or knee goes between two joints, given the length of both halves. `bend` 1 or -1 is the side it points to.
export function joint([ax, ay], [bx, by], upper, lower, bend) {
  const gap = Math.hypot(bx - ax, by - ay);
  const d = Math.max(Math.abs(upper - lower) + 0.01, Math.min(upper + lower, gap)) || 0.01;
  const along = (upper * upper - lower * lower + d * d) / (2 * d);
  const off = Math.sqrt(Math.max(0, upper * upper - along * along)) * bend;
  const [ux, uy] = gap > 0.01 ? [(bx - ax) / gap, (by - ay) / gap] : [0, 1];
  const share = gap > upper + lower ? (gap * upper) / (upper + lower) : along; // too far away: the arm gets a little longer
  return [ax + ux * share - uy * off, ay + uy * share + ux * off];
}

// Turns a finished drawing round (0, pivot) without smearing its pixels
let turning;
export function turned(ctx, angle, pivot, paint) {
  turning ??= makeCanvas(260, 240);
  const own = turning.ctx;
  own.setTransform(1, 0, 0, 1, 0, 0); own.clearRect(0, 0, 260, 240); own.translate(130, 160);
  paint(own);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(0, pivot); ctx.rotate(angle); ctx.drawImage(turning.canvas, -130, -160 - pivot);
  ctx.restore();
}
