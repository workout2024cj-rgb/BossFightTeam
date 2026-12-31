// What flies about in Mi-Cuh's fights, and what is tied to what.

import { CONFIG } from '../config.js';
import { drawBale, drawBox, drawCarrot, drawLeash, drawRose, drawSequin, drawShoe } from './micah-props.js';
import { drawShadow } from './player-view.js';
import { drawText } from './font.js';
import { OUTLINE, disc, rect } from './pixels.js';

const M = CONFIG.mi;
const BOX = M.box;

// Behind everyone: her box at the theatre
export function drawMiBack(ctx, world, clock, mood, points) {
  if (world.fight !== 'recital') return;
  const { x, y } = BOX;
  const proud = world.boss.encore || world.boss.state === 'bow' || world.boss.state === 'dead';
  const shown = mood.score < 1.7 ? points : null;
  const face = proud ? 'happy' : shown === null ? 'calm' : shown > 7 ? 'happy' : shown < 4 ? 'mad' : 'pout';
  if (drawBox(ctx, x, y, { points: shown, face, clock, clap: proud && shown === null })) drawText(ctx, String(shown), x + 21, y - 24, shown > 7 ? '#2f9a4a' : '#c2374a', { scale: 2, align: 'center' });
  rect(ctx, x - 34, y - 1, 68, 11, OUTLINE); rect(ctx, x - 33, y, 66, 9, '#8f1a33'); rect(ctx, x - 33, y, 66, 2, '#ffcf5a'); for (let k = -30; k < 32; k += 8) disc(ctx, x + k, y + 5, 2, '#c99a30');
}

export function drawMiFloor(ctx, world) {
  const { mi } = world;
  for (const s of mi.shots) drawShadow(ctx, Math.round(s.x), Math.round(s.y), s.kind === 'bale' ? 8 : 4);
  if (mi.carrot) drawShadow(ctx, Math.round(mi.carrot.x), Math.round(mi.carrot.y), 5);
}

export function drawTether(ctx, world, clock) {
  const { mi, boss } = world;
  if (!mi.gf || boss.state === 'tangled') return;
  const pulled = boss.attack?.name === 'leash' && boss.attack.phase === 'active' || boss.attack?.name === 'fetch' && boss.attack.phase === 'active';
  const hand = Math.cos(mi.gf.facing) < 0 ? -10 : 10;
  drawLeash(ctx, { x: mi.gf.x + (pulled ? 0 : hand), y: mi.gf.y - (pulled ? 24 : 16) }, { x: boss.x, y: boss.y - (boss.state === 'dead' || boss.state === 'kneel' ? 14 : 25) - (boss.air || 0) }, { tight: pulled, clock });
}

export function drawMiProjectiles(ctx, world, clock) {
  const { mi, boss } = world;
  for (const s of mi.shots) {
    const x = Math.round(s.x);
    const y = Math.round(s.y - (s.kind === 'sequin' ? 5 : 9));
    if (s.state === 'reflected') { for (let i = 5; i > 0; i--) { ctx.globalAlpha = 0.5 - i * 0.08; disc(ctx, Math.round(x - s.vx * 0.02 * i), Math.round(y - s.vy * 0.02 * i), 7 - i, '#8ff0ff'); } ctx.globalAlpha = 1; disc(ctx, x, y, 11, '#8ff0ff'); disc(ctx, x, y, 10, '#ffffff'); }
    if (s.kind === 'bale') drawBale(ctx, x, y, clock * 9);
    else if (s.kind === 'shoe') drawShoe(ctx, x, y, clock * 14);
    else drawSequin(ctx, x, y, s.color, clock + s.id);
  }
  const { carrot } = mi;
  if (carrot) {
    const hop = carrot.state === 'flying' ? Math.sin(Math.min(1, carrot.time / M.carrot.air) * Math.PI) * 44 : Math.abs(Math.sin(clock * 4)) * 5;
    if (carrot.state === 'lying') for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2 + clock * 2; rect(ctx, Math.round(carrot.x + Math.cos(a) * 12), Math.round(carrot.y + Math.sin(a) * 7), 1, 1, '#ffd36b'); }
    drawCarrot(ctx, Math.round(carrot.x), Math.round(carrot.y - 6 - hop), clock);
  }
  for (const rose of mi.roses) {
    const t = Math.min(1, rose.time / M.roses.air);
    drawRose(ctx, Math.round(rose.from.x + (rose.to.x - rose.from.x) * t), Math.round(rose.from.y + (rose.to.y - rose.from.y) * t - Math.sin(t * Math.PI) * 46 - 4), rose.bomb, clock);
  }
  if (world.fight === 'wheel' && boss.state !== 'dead') battery(ctx, Math.round(boss.x), Math.round(boss.y), boss.battery / M.battery.max, clock);
  if (boss.attack?.name === 'phrase') steps(ctx, boss, clock);
  if (boss.state === 'bow') { const y = Math.round(boss.y - 84 + Math.sin(clock * 8) * 2); for (const [dx, dy] of [[1, 1], [-1, 0], [0, -1]]) drawText(ctx, 'Finish it!', Math.round(boss.x) + dx, y + dy, OUTLINE, { scale: 2, align: 'center' }); drawText(ctx, 'Finish it!', Math.round(boss.x), y, Math.floor(clock * 8) % 2 ? '#ffffff' : '#ffd36b', { scale: 2, align: 'center' }); }
}

// How much ride he has left
function battery(ctx, x, y, share, clock) {
  const low = share < 0.3;
  if (low && Math.floor(clock * 8) % 2) return;
  rect(ctx, x - 12, y + 7, 24, 7, OUTLINE); rect(ctx, x + 12, y + 9, 2, 3, OUTLINE); rect(ctx, x - 11, y + 8, 22, 5, '#2a2438');
  rect(ctx, x - 10, y + 9, Math.max(0, Math.round(20 * share)), 3, low ? '#ff4f5e' : share < 0.55 ? '#ffd36b' : '#6dff9a');
}

// He shows you once: orange is a parry, red is a dodge. Afterwards you have to know.
function steps(ctx, boss) {
  const a = boss.attack;
  if (a.phase !== 'show') return;
  const n = a.steps.length;
  const x0 = Math.round(Math.max(24, Math.min(456 - n * 15, boss.x - n * 7.5)));
  const y = Math.round(boss.y < 160 ? boss.y + 12 : boss.y - 88); // under his feet where the bars would hide it
  a.steps.forEach((step, i) => {
    const x = x0 + i * 15;
    const lit = i <= a.shown;
    const color = !lit ? '#3a3050' : step === 'parry' ? '#ff9a28' : '#ff3048';
    rect(ctx, x, y, 13, 13, OUTLINE); rect(ctx, x + 1, y + 1, 11, 11, color);
    if (!lit) { drawText(ctx, '?', x + 7, y + 4, '#8a80ac', { align: 'center' }); return; }
    if (i === a.shown) { rect(ctx, x - 1, y - 1, 15, 1, '#ffffff'); rect(ctx, x - 1, y + 13, 15, 1, '#ffffff'); }
    if (step === 'parry') { rect(ctx, x + 4, y + 3, 6, 4, '#ffffff'); rect(ctx, x + 5, y + 7, 4, 2, '#ffffff'); rect(ctx, x + 6, y + 9, 2, 1, '#ffffff'); } else { rect(ctx, x + 3, y + 6, 5, 2, '#ffffff'); for (let k = 0; k < 4; k++) rect(ctx, x + 7 + k, y + 3 + k, 1, 8 - k * 2, '#ffffff'); }
  });
}
