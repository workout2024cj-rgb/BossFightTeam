import { CONFIG, toTicks } from '../config.js';
import { isInvincible } from '../sim/player.js';
import { drawText } from './font.js';

function circle(ctx, x, y, r, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

// Uses the simulation's own positions, not the smoothed ones on screen.
export function drawDebug(ctx, world, player, fps) {
  const { left, top, right, bottom } = CONFIG.arena;
  const C = CONFIG.player;
  ctx.strokeStyle = '#ffd36b';
  ctx.lineWidth = 1;
  ctx.strokeRect(left + 0.5, top + 0.5, right - left - 1, bottom - top - 1);

  for (const p of world.players) {
    circle(ctx, p.x, p.y, C.bodyRadius, '#ffd36b');
    circle(ctx, p.x, p.y, C.hurtRadius, isInvincible(p) ? '#4fe3ff' : '#ff4f5e');
  }

  const p = player;
  const invincible = isInvincible(p);
  const iframesLeft = invincible ? toTicks(C.roll.invincible) - p.stateTicks : 0;
  const lines = [
    `FPS ${Math.round(fps)}  tick ${world.tick}`,
    `state ${p.state} ${p.stateTicks}`,
    `invincible ${invincible ? `yes, ${iframesLeft} left` : 'no'}`,
    `stamina ${p.stamina.toFixed(1)}`,
    `speed ${Math.round(Math.hypot(p.vx, p.vy))}`,
    `buffer ${p.buffer ? `${p.buffer.action} ${p.buffer.ticksLeft}` : '-'}`,
  ];
  ctx.fillStyle = 'rgba(11,10,18,0.75)';
  ctx.fillRect(4, 4, 104, lines.length * 7 + 5);
  lines.forEach((line, i) => drawText(ctx, line, 7, 7 + i * 7, '#ffffff'));
}
