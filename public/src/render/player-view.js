// Placeholder warrior, built from rectangles. Real sprites come with the art step.

const OUTLINE = '#14101c';

// Thick line of whole pixels, so a rotated sword stays as crisp as everything else.
function pixelLine(ctx, x, y, angle, from, to, size, color) {
  ctx.fillStyle = color;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const half = (size - 1) / 2;
  for (let d = from; d <= to; d += 0.5) {
    ctx.fillRect(Math.round(x + cos * d - half), Math.round(y + sin * d - half), size, size);
  }
}

function disc(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const half = Math.floor(Math.sqrt((r + 0.3) ** 2 - y * y));
    ctx.fillRect(cx - half, cy + y, half * 2 + 1, 1);
  }
}

function drawSword(ctx, x, y, angle) {
  pixelLine(ctx, x, y, angle, 3, 23, 5, OUTLINE);
  pixelLine(ctx, x, y, angle, 7, 22, 3, '#aeb8cc');
  pixelLine(ctx, x, y, angle, 8, 21, 1, '#eef3ff');
  pixelLine(ctx, x, y, angle, 2, 6, 2, '#7a4a2c');
  const gx = x + Math.cos(angle) * 6;
  const gy = y + Math.sin(angle) * 6;
  pixelLine(ctx, gx, gy, angle + Math.PI / 2, -4, 4, 2, '#d9a441');
}

export function drawShadow(ctx, x, y) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x - 6, y + 2, 13, 4);
  ctx.fillRect(x - 4, y + 1, 9, 6);
}

export function drawRollBall(ctx, x, y, spin, invincible) {
  y -= 3;
  disc(ctx, x, y, 7, OUTLINE);
  disc(ctx, x, y, 6, invincible ? '#8fd8ff' : '#5b6785');
  const px = Math.round(Math.cos(spin) * 3);
  const py = Math.round(Math.sin(spin) * 3);
  disc(ctx, x + px, y + py, 2, invincible ? '#ffffff' : '#b23a48');
}

export function drawWarrior(ctx, x, y, facing, walkCycle) {
  const lookX = Math.cos(facing);
  const lookY = Math.sin(facing);
  const away = lookY < -0.35;
  const stride = Math.round(Math.sin(walkCycle) * 2);
  const bob = Math.abs(stride) > 1 ? 1 : 0;
  const handX = x + Math.round(lookX * 4);
  const handY = y - 6 - bob + Math.round(lookY * 2);

  if (away) drawSword(ctx, handX, handY, facing);

  // Legs
  ctx.fillStyle = OUTLINE;
  ctx.fillRect(x - 5, y - 2, 11, 6);
  ctx.fillStyle = '#3d4563';
  ctx.fillRect(x - 4, y - 2, 3, 5 + Math.min(0, stride));
  ctx.fillRect(x + 2, y - 2, 3, 5 + Math.min(0, -stride));

  // Torso with a red sash
  const top = y - 11 - bob;
  ctx.fillStyle = OUTLINE;
  ctx.fillRect(x - 6, top, 13, 10);
  ctx.fillStyle = '#5b6785';
  ctx.fillRect(x - 5, top + 1, 11, 8);
  ctx.fillStyle = '#8390b0';
  ctx.fillRect(x - 5, top + 1, 11, 2);
  ctx.fillStyle = '#b23a48';
  ctx.fillRect(x - 5, top + 6, 11, 2);

  // Helmet; the visor slides toward the cursor
  const head = top - 8;
  ctx.fillStyle = OUTLINE;
  ctx.fillRect(x - 5, head, 11, 9);
  ctx.fillRect(x - 4, head - 1, 9, 1);
  ctx.fillStyle = '#8390b0';
  ctx.fillRect(x - 4, head, 9, 8);
  ctx.fillStyle = '#c3cde4';
  ctx.fillRect(x - 3, head, 7, 2);
  if (!away) {
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 2 + Math.round(lookX * 2), head + 4, 5, 2);
    ctx.fillStyle = '#ffd36b';
    ctx.fillRect(x - 1 + Math.round(lookX * 2), head + 4, 1, 1);
    ctx.fillRect(x + 1 + Math.round(lookX * 2), head + 4, 1, 1);
  }
  ctx.fillStyle = '#b23a48';
  ctx.fillRect(x, head - 3, 1, 4);

  if (!away) drawSword(ctx, handX, handY, facing);
}
