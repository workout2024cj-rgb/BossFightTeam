// The Warrior: small armoured figure with a greatsword.

import { CONFIG, toTicks } from '../config.js';
import { isParrying } from '../sim/combat.js';
import { chargeFraction } from '../sim/player.js';
import { OUTLINE, disc, pixelLine, rect } from './pixels.js';

const P = CONFIG.player;

function drawSword(ctx, x, y, angle, blade = '#aeb8cc') {
  pixelLine(ctx, x, y, angle, 3, 27, 5, OUTLINE);
  pixelLine(ctx, x, y, angle, 7, 26, 3, blade);
  pixelLine(ctx, x, y, angle, 8, 25, 1, '#eef3ff');
  pixelLine(ctx, x, y, angle, 2, 6, 2, '#7a4a2c');
  pixelLine(ctx, x + Math.cos(angle) * 6, y + Math.sin(angle) * 6, angle + Math.PI / 2, -4, 4, 2, '#d9a441');
}

export function drawShadow(ctx, x, y, size = 6) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x - size, y + 2, size * 2 + 1, 4);
  ctx.fillRect(x - size + 2, y + 1, size * 2 - 3, 6);
}

export function drawRollBall(ctx, x, y, spin, invincible) {
  y -= 3;
  disc(ctx, x, y, 7, OUTLINE);
  disc(ctx, x, y, 6, invincible ? '#8fd8ff' : '#5b6785');
  disc(ctx, x + Math.round(Math.cos(spin) * 3), y + Math.round(Math.sin(spin) * 3), 2, invincible ? '#ffffff' : '#b23a48');
}

// Combo hits alternate sides.
export const swingSide = (p) => (p.swing.heavy || p.swing.index !== 1 ? 1 : -1);

// How far through the slash the blade is, 0 to 1.
export const swingProgress = (p) =>
  Math.min(1, Math.max(0, (p.stateTicks - p.swing.windupTicks) / (p.swing.activeEnd - p.swing.windupTicks)));

function swordAngle(p) {
  switch (p.state) {
    case 'light':
    case 'heavy': return p.facing + swingSide(p) * p.swing.halfAngle * (swingProgress(p) * 2 - 1);
    case 'charge': return p.facing - 2.1 - chargeFraction(p) * 0.4;
    case 'parry': return p.facing + 1.35;
    case 'heal': return Math.PI / 2 + 0.5;
    case 'hurt': return p.facing + 0.8;
    default: return p.facing;
  }
}

export function drawWarrior(ctx, x, y, p, walkCycle, clock) {
  if (p.state === 'dead') {
    rect(ctx, x - 11, y - 4, 22, 8, OUTLINE);
    rect(ctx, x - 10, y - 3, 8, 6, '#8390b0');
    rect(ctx, x - 1, y - 3, 6, 6, '#5b6785');
    rect(ctx, x + 1, y - 3, 2, 6, '#b23a48');
    rect(ctx, x + 5, y - 2, 5, 4, '#3d4563');
    drawSword(ctx, x - 6, y + 7, 0.1);
    return;
  }

  const lookX = Math.cos(p.facing);
  const lookY = Math.sin(p.facing);
  const away = lookY < -0.35;
  const stride = Math.round(Math.sin(walkCycle) * 2);
  const shake = p.state === 'charge' && chargeFraction(p) >= 1 ? Math.round(Math.sin(clock * 60)) : 0;
  const bob = Math.abs(stride) > 1 ? 1 : p.state === 'move' && Math.sin(clock * 4) > 0.6 ? 1 : 0;
  x += shake;
  if (p.state === 'light' || p.state === 'heavy') x += Math.round(lookX * 2);
  const angle = swordAngle(p);
  const charged = p.state === 'charge' && chargeFraction(p) >= 1;
  const blade = charged ? '#ffd36b' : p.state === 'charge' ? '#d7b98a' : isParrying(p) ? '#ffffff' : undefined;
  const swordUp = Math.sin(angle) < -0.35;
  const sword = () => drawSword(ctx, x + Math.round(Math.cos(angle) * 4), y - 6 - bob + Math.round(Math.sin(angle) * 2), angle, blade);

  if (swordUp) sword();

  // Legs
  rect(ctx, x - 5, y - 2, 11, 6, OUTLINE);
  rect(ctx, x - 4, y - 2, 3, 5 + Math.min(0, stride), '#3d4563');
  rect(ctx, x + 2, y - 2, 3, 5 + Math.min(0, -stride), '#3d4563');

  // Torso with a red sash, and a cape seen from behind
  const top = y - 11 - bob;
  rect(ctx, x - 6, top, 13, 10, OUTLINE);
  rect(ctx, x - 5, top + 1, 11, 8, away ? '#8f2c3b' : '#5b6785');
  rect(ctx, x - 5, top + 1, 11, 2, away ? '#b23a48' : '#8390b0');
  if (!away) rect(ctx, x - 5, top + 6, 11, 2, '#b23a48');
  else rect(ctx, x - 1, top + 3, 1, 6, '#6e1f2c');

  // Helmet; the visor slides toward the cursor
  const head = top - 8;
  rect(ctx, x - 5, head, 11, 9, OUTLINE);
  rect(ctx, x - 4, head - 1, 9, 1, OUTLINE);
  rect(ctx, x - 4, head, 9, 8, '#8390b0');
  rect(ctx, x - 3, head, 7, 2, '#c3cde4');
  if (!away) {
    const look = x + Math.round(lookX * 2);
    rect(ctx, look - 2, head + 4, 5, 2, OUTLINE);
    rect(ctx, look - 1, head + 4, 1, 1, '#ffd36b');
    rect(ctx, look + 1, head + 4, 1, 1, '#ffd36b');
  }
  rect(ctx, x, head - 3, 1, 4, '#b23a48');
  rect(ctx, x - 1, head - 4, 2, 2, '#d5525f');

  if (!swordUp) sword();

  if (p.state === 'heal') {
    const progress = p.stateTicks / toTicks(P.heal.duration);
    rect(ctx, x + 4, head + 3, 5, 7, OUTLINE);
    rect(ctx, x + 5, head + 4, 3, 5, '#3a2430');
    const left = Math.ceil(5 * (1 - progress));
    rect(ctx, x + 5, head + 9 - left, 3, left, '#ff9b3d');
    rect(ctx, x - 8, head - 8, 17, 3, OUTLINE);
    rect(ctx, x - 7, head - 7, Math.round(15 * progress), 1, '#ffb45c');
  }
}
