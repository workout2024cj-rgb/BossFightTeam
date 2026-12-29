import { CONFIG } from '../config.js';
import { drawText } from './font.js';

function bar(ctx, x, y, w, h, fraction, color, shine, back = '#2a2438') {
  ctx.fillStyle = '#0b0a12';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = back;
  ctx.fillRect(x, y, w, h);
  const filled = Math.round(w * fraction);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, filled, h);
  ctx.fillStyle = shine;
  ctx.fillRect(x, y, filled, 1);
}

export function drawHud(ctx, player, staminaFlash) {
  const C = CONFIG.player;
  bar(ctx, 8, 252, 100, 6, player.hp / C.maxHp, '#c2374a', '#ee6f78');
  const flashing = staminaFlash > 0 && Math.floor(staminaFlash * 20) % 2 === 0;
  bar(ctx, 8, 261, 100, 4, player.stamina / C.stamina.max, '#4fae5a', '#8fe08a',
    flashing ? '#e8e2f5' : undefined);
}

export function drawOverlay(ctx, mode) {
  const { width, height } = CONFIG.screen;
  ctx.fillStyle = 'rgba(11,10,18,0.88)';
  ctx.fillRect(0, 0, width, height);
  const paused = mode === 'paused';
  drawText(ctx, paused ? 'Paused' : 'Training room', width / 2, 58, '#ffffff', { scale: 4, align: 'center' });
  const rows = [['WASD', 'Move'], ['Mouse', 'Aim'], ['Space', 'Dodge roll'], ['Esc', 'Pause'], ['Backtick', 'Debug view']];
  rows.forEach(([key, action], i) => {
    drawText(ctx, key, width / 2 - 8, 98 + i * 11, '#ffd36b', { align: 'right' });
    drawText(ctx, action, width / 2 + 8, 98 + i * 11, '#cfc8e6');
  });
  drawText(ctx, paused ? 'Click or press Esc to continue' : 'Click to start', width / 2, 164, '#ffffff', { align: 'center' });
}
