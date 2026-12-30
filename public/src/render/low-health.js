// Red creeps in from the edges when you are nearly out. Slow and faint, so the floor stays readable.

import { CONFIG } from '../config.js';
import { makeCanvas, rect } from './pixels.js';

const { width, height } = CONFIG.screen;
const LOW = 0.32; // share of health at which it starts
const REACH = 27;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
let art = null;

function paint() {
  const { canvas, ctx } = makeCanvas(width, height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const inwards = Math.hypot(Math.max(0, REACH - Math.min(x, width - 1 - x)), Math.max(0, REACH - Math.min(y, height - 1 - y))) / REACH;
    if (inwards * 13 > BAYER[(y & 3) * 4 + (x & 3)] + 1) rect(ctx, x, y, 1, 1, '#d4203a');
  }
  return canvas;
}

export function drawLowHealth(ctx, player, clock) {
  const share = player.hp / CONFIG.player.maxHp;
  if (share <= 0 || share > LOW || player.state === 'dead') return;
  art ??= paint();
  const danger = 1 - share / LOW;
  ctx.globalAlpha = 0.1 + danger * 0.12 + Math.max(0, Math.sin(clock * 3.2)) * 0.1;
  ctx.drawImage(art, 0, 0);
  ctx.globalAlpha = 1;
}
