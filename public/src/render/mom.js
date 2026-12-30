// Mom, at the door by the basement stairs. Only a shape against the hallway light, which is worse.

import { CONFIG } from '../config.js';
import { drawText, textWidth } from './font.js';
import { OUTLINE, rect } from './pixels.js';
import { bars } from './scene-fx.js';
import { drawSubtitle } from './subtitles.js';

const { stairs, yells, talks, leaves } = CONFIG.mom;
const LIGHT = '#ffe2a0';

export function drawMom(ctx, time) {
  const { x, y } = stairs;
  const open = Math.min(1, time / 0.3, Math.max(0, (leaves + 0.12 - time) / 0.12));
  const since = Math.min(...yells.filter((at) => at <= time).map((at) => time - at), 9);
  const yelling = since < 0.3;

  // The door, and its light falling down the stairs and across the floor
  ctx.fillStyle = LIGHT;
  for (const [reach, alpha] of [[1, 0.1], [0.75, 0.1], [0.5, 0.12]]) {
    ctx.globalAlpha = alpha * open;
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 36);
    ctx.lineTo(x + 13, y - 36);
    ctx.lineTo(x + 13 + 190 * reach, y + 150 * reach);
    ctx.lineTo(x - 13 + 40 * reach, y + 150 * reach);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const w = Math.round(26 * open);
  rect(ctx, x - 15, y - 38, 30, 40, OUTLINE);
  rect(ctx, x - 13, y - 36, w, 38, LIGHT);
  rect(ctx, x - 13, y - 36, w, 2, '#fff6dc');
  if (time < 0.35 || time > leaves) return;

  const jump = yelling ? 1 : 0;
  const point = yelling && Math.floor(time * 2) % 2 === 0;
  const px = (dx, dy, width, height, color) => rect(ctx, x + dx, y + dy - jump, width, height, color);
  const DARK = '#2a1626';
  const ROBE = '#7a2f5c';
  // Curlers, head, bathrobe, slippers
  px(-6, -34, 12, 5, DARK);
  for (const dx of [-6, -2, 2]) px(dx, -36, 4, 4, '#ff8fc0');
  px(-5, -31, 10, 9, DARK);
  px(-4, -28, 8, 5, '#c98a6c');
  px(-3, -28, 2, 2, '#ffffff'); px(1, -28, 2, 2, '#ffffff');
  if (yelling) px(-2, -26, 4, 3, '#5a1420');
  else px(-2, -24, 4, 1, '#5a1420');
  px(-7, -22, 14, 13, ROBE);
  px(-6, -10, 12, 9, ROBE);
  px(-1, -22, 2, 20, '#a8487f');
  px(-7, -14, 14, 2, '#ffd36b');
  px(-10, -21, 3, 6, ROBE); px(-9, -15, 4, 3, ROBE); // one hand on the hip
  if (point) { px(7, -21, 8, 3, ROBE); px(15, -21, 3, 2, '#c98a6c'); } else { px(7, -21, 3, 6, ROBE); px(5, -15, 4, 3, ROBE); }
  rect(ctx, x - 6, y - 1, 5, 3, '#ff8fc0'); rect(ctx, x + 1, y - 1, 5, 3, '#ff8fc0');

  // You can see how loud she is
  if (time < talks && since < 0.45) {
    ctx.globalAlpha = 1 - since / 0.45;
    ctx.strokeStyle = '#ffd36b';
    ctx.lineWidth = 2;
    for (const delay of [0, 9, 18]) {
      ctx.beginPath();
      ctx.arc(x, y - 24, 14 + since * 130 + delay, -0.15, 1.25);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

// How many want to go on already
export function skipHint({ boss, players }) {
  const watching = players.filter((p) => p.state !== 'dead').length;
  return `E to skip${boss.skips?.length ? ` (${boss.skips.length} of ${watching})` : ''}`;
}

// Instead of the health bars, so that it is clear that nobody is fighting
export function drawInterruption(screen, world, line) {
  const { width, height } = CONFIG.screen;
  bars(screen);
  if (line) {
    const w = Math.max(90, Math.min(420, textWidth(line.text) + 20));
    drawSubtitle(screen, line, { x: Math.round((width - w) / 2), y: height - 27, w });
  }
  drawText(screen, skipHint(world), width - 6, 9, '#8f88a6', { align: 'right' });
}
