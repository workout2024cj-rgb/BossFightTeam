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
