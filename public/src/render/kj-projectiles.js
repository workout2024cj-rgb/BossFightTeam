// Everything of his that flies, rolls or lies about.

import { CONFIG } from '../config.js';
import { drawRollingBall } from './kj-balls.js';
import { BALLS, drawCannonball, drawFirePin, drawGel, drawGelBlaster, drawGrenade } from './kj-props.js';
import { drawShadow } from './player-view.js';
import { OUTLINE, disc, drawTwinkle, limb, rect } from './pixels.js';

const { left, top, right, bottom } = CONFIG.arena;
const BACK = '#8ff0ff'; // the colour of anything on its way back to him

function drawNote(ctx, x, y, color, clock) {
  const lean = Math.sin(clock * 9) > 0 ? 1 : 0;
  for (const [g, c] of [[1, OUTLINE], [0, color]]) {
    disc(ctx, x - 4, y + 4, 3 + g, c); disc(ctx, x + 4, y + 3, 3 + g, c);
    rect(ctx, x - 2 - g, y - 7 - g + lean, 2 + g * 2, 11 + g * 2 - lean, c); rect(ctx, x + 6 - g, y - 8 - g + lean, 2 + g * 2, 11 + g * 2 - lean, c); rect(ctx, x - 2 - g, y - 8 - g + lean, 10 + g * 2, 3 + g * 2, c);
  }
  rect(ctx, x - 5, y + 2, 2, 1, '#ffffff'); rect(ctx, x + 3, y + 1, 2, 1, '#ffffff'); rect(ctx, x - 1, y - 8 + lean, 8, 1, '#ffffff');
}

// Flat against the wall it is touching
function squashed(ctx, shot, x, y, paint) {
  const r = shot.radius + 3;
  const side = shot.x < left + r || shot.x > right - r;
  const flat = shot.y < top + r || shot.y > bottom - r;
  if (!side && !flat || shot.time < 0.2) return paint(x, y);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side ? 0.7 : 1.2, side ? 1.2 : 0.7);
  paint(0, 0);
  ctx.restore();
}

function drawShot(ctx, shot, clock) {
  const x = Math.round(shot.x);
  const y = Math.round(shot.y - (shot.height ?? 7));
  const back = shot.state === 'reflected';
  const way = Math.atan2(shot.vy, shot.vx);
  const color = shot.kind === 'ball' || shot.kind === 'note' ? BALLS[shot.color % 5] : shot.kind === 'gel' ? '#5cc8ff' : '#9a93a8';
  for (let i = back ? 6 : 4; i > 0; i--) { // where it has just been
    const gap = shot.kind === 'gel' ? 0.012 : 0.02;
    ctx.globalAlpha = (back ? 0.5 : 0.36) - i * 0.07;
    disc(ctx, Math.round(x - shot.vx * gap * i), Math.round(y - shot.vy * gap * i), Math.max(1, (shot.kind === 'gel' ? 4 : 6) - i), back ? BACK : color);
  }
  ctx.globalAlpha = 1;
  if (back) { disc(ctx, x, y, 9, BACK); disc(ctx, x, y, 8, '#ffffff'); }
  if (shot.rally) disc(ctx, x, y, 9, Math.floor(clock * 16) % 2 ? '#ff5a5f' : '#ffd36b');
  if (shot.kind === 'cannonball') return drawCannonball(ctx, x, y, !back && shot.time < 0.5);
  if (shot.kind === 'note') return drawNote(ctx, x, y, color, clock + shot.id);
  if (shot.kind === 'gel') {
    limb(ctx, x - Math.cos(way) * 7, y - Math.sin(way) * 7, x, y, 5, OUTLINE); disc(ctx, x, y, 5, OUTLINE); limb(ctx, x - Math.cos(way) * 6, y - Math.sin(way) * 6, x, y, 3, '#1f7fc0'); disc(ctx, x, y, 4, '#35a8f0'); rect(ctx, x - 2, y - 2, 3, 2, '#d8f6ff');
    return;
  }
  squashed(ctx, shot, x, y, (px, py) => drawRollingBall(ctx, px, py, shot.color, 7, way, clock * 11));
}

// Up in an arc, turning over
const flight = (g) => { const t = Math.min(1, g.time / g.air); return { t, y: g.y - 34 * (1 - t) - Math.sin(t * Math.PI) * (g.kind === 'pin' ? 74 : 44) }; };

function drawThrown(ctx, g, clock) {
  const { t, y } = flight(g);
  const x = Math.round(g.x);
  if (g.kind === 'pin') {
    for (let i = 1; i < 4; i++) { ctx.globalAlpha = 0.6 - i * 0.15; disc(ctx, x - Math.round((g.to.x - g.from.x) * 0.03 * i), Math.round(y) + i * 3 * (t > 0.5 ? -1 : 1), 4 - i, '#ff9b3d'); }
    ctx.globalAlpha = 1;
    return drawFirePin(ctx, x, Math.round(y), t * 14 + g.id, clock);
  }
  if (t < 1) return drawGrenade(ctx, x, Math.round(y));
  const fuse = (g.time - g.air) / g.fuse;
  const hop = Math.abs(Math.sin(fuse * 9)) * 6 * Math.max(0, 1 - fuse * 1.6);
  const hot = Math.floor(clock * (8 + fuse * 26)) % 2;
  if (hot) disc(ctx, x, Math.round(y - 4 - hop), 6, fuse > 0.6 ? '#ffffff' : '#ff5a5f');
  drawGrenade(ctx, x, Math.round(y - 4 - hop));
}

function drawFloorBlaster(ctx, b, clock) {
  const left = b.life - b.time;
  if (left < 2.5 && Math.floor(left * 9) % 2) return;
  const x = Math.round(b.x);
  const drop = Math.max(0, 1 - b.time / 0.3) ** 2 * 60;
  const y = Math.round(b.y - 6 - Math.sin(clock * 4) * 2 - drop);
  drawShadow(ctx, x, Math.round(b.y), 9);
  for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2 + clock * 1.6; const r = 17 + Math.round(Math.sin(clock * 6)); rect(ctx, Math.round(x + Math.cos(a) * r), Math.round(b.y + Math.sin(a) * r * 0.6), i % 2 ? 2 : 1, 1, i % 4 ? '#7dffb0' : '#ffffff'); }
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { ctx.globalAlpha = 0.6; rect(ctx, x - 10 + dx * 2, y - 8 + dy * 2, 26, 12, '#1f5a3c'); }
  ctx.globalAlpha = 1;
  drawGelBlaster(ctx, x - 5, y, 1);
  const glint = (clock * 0.9 + b.id * 0.4) % 1;
  if (glint < 0.35) drawTwinkle(ctx, x - 8 + Math.round(glint * 60), y - 6, glint < 0.1 || glint > 0.25 ? 1 : 3, '#ffffff');
}

export function drawKjFloor(ctx, { kj }, clock) {
  for (const b of kj.blasters) drawFloorBlaster(ctx, b, clock);
  for (const shot of kj.shots) drawShadow(ctx, Math.round(shot.x), Math.round(shot.y) + 1, 5);
  for (const g of kj.grenades) { const { t } = flight(g); drawShadow(ctx, Math.round(g.x), Math.round(g.y), 2 + Math.round(t * 2)); }
}

export function drawKjProjectiles(ctx, { kj }, clock) {
  for (const shot of kj.shots) drawShot(ctx, shot, clock);
  for (const g of kj.grenades) drawThrown(ctx, g, clock);
  for (const gel of kj.gels) {
    const [x, y] = [Math.round(gel.x), Math.round(gel.y) - 8];
    limb(ctx, x - gel.vx * 0.022, y - gel.vy * 0.022, x, y, 2, '#1f9f5c'); drawGel(ctx, x, y, 1); rect(ctx, x, y - 1, 1, 1, '#ffffff');
  }
}
