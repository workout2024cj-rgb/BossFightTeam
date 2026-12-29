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
  return (ctx, x, y, paint, { glow, flash } = {}) => {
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
    ctx.drawImage(flash ? silhouette(flash) : sprite.canvas, left, top);
  };
}
