// The Warrior: small armoured figure with a greatsword.

import { CONFIG, toTicks } from '../config.js';
import { isParrying } from '../sim/combat.js';
import { chargeFraction } from '../sim/player.js';
import { drawText } from './font.js';
import { drawGelGun } from './kj-props.js';
import { OUTLINE, disc, pixelLine, rect } from './pixels.js';

const P = CONFIG.player;

// The knight's cloth, by player: dark, middle and light. The first is the one who plays alone.
const CLOTH = [
  ['#8f2c3b', '#b23a48', '#d5525f', '#6e1f2c'],
  ['#2a5a9c', '#3a7fd0', '#6fb0f2', '#1d4070'],
  ['#2c7a45', '#3fa45e', '#74d68c', '#1d5430'],
  ['#a8742a', '#d9a13a', '#f5cf6e', '#76501b'],
];
const clothOf = (p) => CLOTH[p.slot ?? 0];
export const playerColor = (slot) => (slot ? CLOTH[slot][2] : '#ee6f78');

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

export function drawRollBall(ctx, x, y, spin, invincible, slot = 0) {
  y -= 3;
  disc(ctx, x, y, 7, OUTLINE);
  disc(ctx, x, y, 6, invincible ? '#8fd8ff' : '#5b6785');
  disc(ctx, x + Math.round(Math.cos(spin) * 3), y + Math.round(Math.sin(spin) * 3), 2, invincible ? '#ffffff' : CLOTH[slot][1]);
}

// Combo hits alternate sides.
export const swingSide = (p) => (p.state === 'rush' ? (p.swing.index % 2 ? 1 : -1) : p.swing.heavy || p.swing.index !== 1 ? 1 : -1);

// How far through the slash the blade is, 0 to 1.
export const swingProgress = (p) =>
  Math.min(1, Math.max(0, (p.stateTicks - p.swing.windupTicks) / (p.swing.activeEnd - p.swing.windupTicks)));

function swordAngle(p) {
  switch (p.state) {
    case 'light':
    case 'rush':
    case 'heavy': return p.facing + swingSide(p) * p.swing.halfAngle * (swingProgress(p) * 2 - 1);
    case 'counter': return p.facing + swingSide(p) * (1 - swingProgress(p)) * 2.4; // out from behind, then straight at him
    case 'charge': return p.facing - 2.1 - chargeFraction(p) * 0.4;
    case 'parry': return p.facing + 1.35;
    case 'revive':
    case 'heal': return Math.PI / 2 + 0.5;
    case 'hurt': return p.facing + 0.8;
    default: return p.facing;
  }
}

// Folds in half, sword swept out behind and free hand twirling towards the crowd
function drawBow(ctx, x, y, p) {
  const [dark, middle, light] = clothOf(p);
  const side = Math.cos(p.facing) < 0 ? -1 : 1;
  const down = Math.round(Math.min(1, p.stateTicks / 9) * 3) / 3;
  const box = (dx, dy, w, h, color) => rect(ctx, side > 0 ? x + dx : x - dx - w + 1, y + dy, w, h, color);
  drawSword(ctx, x - side * 5, y - 9, side > 0 ? Math.PI + 0.55 * down : -0.55 * down);

  const step = Math.round(down * 2);
  // Legs, the front one stretched out
  box(-6, -4, 5, 8, OUTLINE);
  box(-5, -4, 3, 7, '#3d4563');
  box(2 + step, -4, 6, 8, OUTLINE);
  box(3 + step, -4, 3, 7, '#3d4563');
  box(3 + step, 1, 4, 2, '#5b6785');

  // Hips, then the back sloping down to the head, all under the cape
  const lean = Math.round(down * 4);
  box(-6, -12, 12, 9, OUTLINE);
  box(-3 + lean, -14 + lean, 11, 9, OUTLINE);
  box(-5, -11, 10, 7, dark);
  box(-2 + lean, -13 + lean, 9, 7, dark);
  box(-5, -11, 6, 2, middle);
  box(-2 + lean, -13 + lean, 9, 2, middle);

  const hx = 1 + Math.round(down * 9);
  const hy = -20 + Math.round(down * 9);
  box(hx - 1, hy, 10, 10, OUTLINE);
  box(hx, hy + 1, 8, 8, '#8390b0');
  box(hx + 1, hy + 1, 6, 2, '#c3cde4');
  box(hx + 4, hy + 6, 4, 2, OUTLINE);
  box(hx + 5, hy + 6, 1, 1, '#ffd36b');
  const plume = Math.round(Math.sin(p.stateTicks * 0.4) * 1.5);
  box(hx + 7, hy - 1, 6, 3, OUTLINE);
  box(hx + 6, hy, 6 + plume, 1, light);

  const twirl = p.stateTicks * 0.45;
  const handX = x + side * (20 + Math.round(Math.cos(twirl) * 3));
  const handY = y - 15 + Math.round(Math.sin(twirl) * 3);
  disc(ctx, handX, handY, 2, OUTLINE);
  disc(ctx, handX, handY, 1, '#c3cde4');
  for (let i = 1; i < 4; i++) {
    rect(ctx, x + side * 20 + Math.round(Math.cos(twirl - i * 0.8) * (3 + i)), y - 15 + Math.round(Math.sin(twirl - i * 0.8) * (3 + i)), 1, 1, '#ffe08a');
  }
}

// `armed`: with the gel blaster out, rather than the sword
export function drawWarrior(ctx, x, y, p, walkCycle, clock, armed = false) {
  const [dark, middle, light, deep] = clothOf(p);
  if (p.state === 'dead') {
    rect(ctx, x - 11, y - 4, 22, 8, OUTLINE);
    rect(ctx, x - 10, y - 3, 8, 6, '#8390b0');
    rect(ctx, x - 1, y - 3, 6, 6, '#5b6785');
    rect(ctx, x + 1, y - 3, 2, 6, middle);
    rect(ctx, x + 5, y - 2, 5, 4, '#3d4563');
    drawSword(ctx, x - 6, y + 7, 0.1);
    return;
  }

  if (p.state === 'bow') return drawBow(ctx, x, y, p);

  const lookX = Math.cos(p.facing);
  const lookY = Math.sin(p.facing);
  const away = lookY < -0.35;
  const stride = Math.round(Math.sin(walkCycle) * 2);
  const shake = p.state === 'charge' && chargeFraction(p) >= 1 ? Math.round(Math.sin(clock * 60)) : 0;
  const bob = Math.abs(stride) > 1 ? 1 : p.state === 'move' && Math.sin(clock * 4) > 0.6 ? 1 : 0;
  x += shake;
  if (p.state === 'light' || p.state === 'heavy') x += Math.round(lookX * 2);
  if (p.state === 'counter' || p.state === 'rush') { x += Math.round(lookX * 4); y += Math.round(lookY * 3); }
  const angle = swordAngle(p);
  const charged = p.state === 'charge' && chargeFraction(p) >= 1;
  const blade = charged ? '#ffd36b' : p.state === 'charge' ? '#d7b98a' : isParrying(p) ? '#ffffff' : p.state === 'counter' || p.state === 'rush' || p.counterTicks > 0 ? '#8ff0ff' : undefined;
  const swordUp = Math.sin(angle) < -0.35;
  const gun = armed && p.gel > 0 && p.state === 'move';
  const sword = () => gun ? drawGelGun(ctx, x + Math.round(lookX * 5), y - 6 - bob + Math.round(lookY * 3), p.facing) : drawSword(ctx, x + Math.round(Math.cos(angle) * 4), y - 6 - bob + Math.round(Math.sin(angle) * 2), angle, blade);

  if (swordUp) sword();

  // Legs
  rect(ctx, x - 5, y - 2, 11, 6, OUTLINE);
  rect(ctx, x - 4, y - 2, 3, 5 + Math.min(0, stride), '#3d4563');
  rect(ctx, x + 2, y - 2, 3, 5 + Math.min(0, -stride), '#3d4563');

  // Torso with a red sash, and a cape seen from behind
  const top = y - 11 - bob;
  rect(ctx, x - 6, top, 13, 10, OUTLINE);
  rect(ctx, x - 5, top + 1, 11, 8, away ? dark : '#5b6785');
  rect(ctx, x - 5, top + 1, 11, 2, away ? middle : '#8390b0');
  if (!away) rect(ctx, x - 5, top + 6, 11, 2, middle);
  else rect(ctx, x - 1, top + 3, 1, 6, deep);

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
  rect(ctx, x, head - 3, 1, 4, middle);
  rect(ctx, x - 1, head - 4, 2, 2, light);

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

// Above a friend's head: who it is, or how long until they are back up
export function drawNameTag(ctx, x, y, p, name, rescuer, mine) {
  const color = playerColor(p.slot);
  if (p.state !== 'dead') return drawText(ctx, name, x, y - 34, color, { align: 'center' });
  if (!rescuer) {
    if (Math.floor(performance.now() / 350) % 2) drawText(ctx, mine ? 'Wait for a friend' : 'E to revive', x, y - 20, '#ffffff', { align: 'center' });
    return drawText(ctx, name, x, y - 13, color, { align: 'center' });
  }
  const progress = Math.min(1, rescuer.stateTicks / toTicks(CONFIG.coop.revive.duration));
  rect(ctx, x - 14, y - 17, 29, 5, OUTLINE);
  rect(ctx, x - 13, y - 16, Math.round(27 * progress), 3, '#8fe08a');
}
