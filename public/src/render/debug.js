import { CONFIG } from '../config.js';
import { isInvincible, isParrying } from '../sim/combat.js';
import { dangers, shadows, wallParts } from '../sim/cameron/shapes.js';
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

  if (world.cam) drawCam(ctx, world);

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

function shape(ctx, s, color) {
  if (s.kind === 'circle') return circle(ctx, s.x, s.y, s.radius, color);
  ctx.strokeStyle = color;
  ctx.beginPath();
  if (s.kind === 'box') ctx.rect(s.x - s.halfWidth, s.y - s.halfHeight, s.halfWidth * 2, s.halfHeight * 2);
  else if (s.kind === 'arc') { ctx.moveTo(s.x, s.y); ctx.arc(s.x, s.y, s.range, s.angle - s.halfAngle, s.angle + s.halfAngle); ctx.closePath(); } else {
    ctx.arc(s.x, s.y, s.halfWidth, s.angle + Math.PI / 2, s.angle + Math.PI * 1.5);
    ctx.arc(s.x + Math.cos(s.angle) * s.length, s.y + Math.sin(s.angle) * s.length, s.halfWidth, s.angle - Math.PI / 2, s.angle + Math.PI / 2);
    ctx.closePath();
  }
  ctx.stroke();
}

// Everything of Cameron's that can touch you: white when it does
function drawCam(ctx, world) {
  const { cam, boss } = world;
  for (const d of dangers(world)) shape(ctx, d.shape, d.left > 0 ? d.color : '#ffffff');
  for (const s of cam.shots) circle(ctx, s.x, s.y, s.radius, s.state === 'reflected' ? '#4fe3ff' : '#ff9a28');
  for (const q of cam.slicks) circle(ctx, q.x, q.y, q.radius, '#c9935a');
  for (const w of cam.walls) for (const part of wallParts(w)) shape(ctx, part, '#ff4f5e');
  if (boss.attack?.name === 'fullflex') for (const s of shadows(world)) shape(ctx, s, '#4fe3ff');
  for (const boy of cam.boys) { circle(ctx, boy.x, boy.y, CONFIG.cam.boys.hurtRadius, '#8fe08a'); drawText(ctx, `${boy.state} ${Math.round(boy.hp)}`, boy.x, boy.y + 14, '#ffffff', { align: 'center' }); }
  if (cam.abs) shape(ctx, { kind: 'arc', x: boss.x, y: boss.y, range: 26, angle: boss.facing, halfAngle: cam.abs === 'all' ? Math.PI : CONFIG.cam.abs.guard }, cam.guardBroken > 0 ? '#555566' : '#ffd36b');
}

function panel(ctx, x, y, w, lines) {
  rect(ctx, x, y, w, lines.length * 7 + 5, 'rgba(11,10,18,0.8)');
  lines.forEach((line, i) => drawText(ctx, line, x + 3, y + 3 + i * 7, '#ffffff'));
}
