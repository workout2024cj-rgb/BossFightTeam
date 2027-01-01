import { CONFIG } from '../config.js';
import { isInvincible, isParrying } from '../sim/combat.js';
import { swingShape } from '../sim/player.js';
import { drawText } from './font.js';
import { rect } from './pixels.js';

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
  const { boss, cheats } = world;
  ctx.strokeStyle = '#ffd36b';
  ctx.lineWidth = 1;
  ctx.strokeRect(left + 0.5, top + 0.5, right - left - 1, bottom - top - 1);

  for (const p of world.players) {
    circle(ctx, p.x, p.y, CONFIG.player.bodyRadius, '#ffd36b');
    circle(ctx, p.x, p.y, CONFIG.player.hurtRadius, isParrying(p) ? '#ffffff' : isInvincible(p) ? '#4fe3ff' : '#ff4f5e');
    if ((p.state === 'light' || p.state === 'heavy') && p.stateTicks <= p.swing.activeEnd) {
      const s = swingShape(p);
      ctx.strokeStyle = p.stateTicks > p.swing.windupTicks ? '#ffffff' : '#8a82a8';
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.arc(s.x, s.y, s.range, s.angle - s.halfAngle, s.angle + s.halfAngle);
      ctx.closePath();
      ctx.stroke();
    }
  }
  circle(ctx, boss.x, boss.y, CONFIG.boss.bodyRadius, '#ffd36b');
  circle(ctx, boss.x, boss.y, CONFIG.boss.hurtRadius, '#8fe08a');
  for (const cat of world.cats) circle(ctx, cat.x, cat.y, CONFIG.cat.hurtRadius, '#8fe08a');

  const attacks = { ...CONFIG.boss.attacks, ...CONFIG.kj.attacks, ...CONFIG.mi.attacks, ...CONFIG.cam.attacks };
  const names = Object.values(CONFIG.boss.attacks).map((a) => a.label);
  const forced = cheats.nextAttack && attacks[cheats.nextAttack].label;
  panel(ctx, 4, 4, 104, [
    `FPS ${Math.round(fps)}  tick ${world.tick}`,
    `${player.state} ${player.stateTicks}${isInvincible(player) ? ' invincible' : ''}`,
    `stamina ${player.stamina.toFixed(0)}  buffer ${player.buffer?.action ?? '-'}`,
    `boss ${boss.attack ? `${boss.attack.name} ${boss.attack.phase}` : boss.state} ${boss.time.toFixed(1)}`,
    `combo ${boss.chained ? 'chained' : '-'}  cats ${world.cats.length}`,
  ]);
  panel(ctx, 384, 4, 92, [
    `I invincible ${cheats.invincible ? 'ON' : 'off'}`,
    ...names.map((name, i) => `${i + 1} ${name}`),
    '9 drop him to 40%',
    `next: ${forced ?? 'random'}`,
  ]);
}

function panel(ctx, x, y, w, lines) {
  rect(ctx, x, y, w, lines.length * 7 + 5, 'rgba(11,10,18,0.8)');
  lines.forEach((line, i) => drawText(ctx, line, x + 3, y + 3 + i * 7, '#ffffff'));
}
