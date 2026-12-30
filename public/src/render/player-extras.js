// What can be going on around a player: a counter waiting, a boost, sticky shoes.

import { CONFIG, toTicks } from '../config.js';
import { drawTwinkle, rect } from './pixels.js';

const SWORD_TIP = 25;

// `front` is the part drawn over the player
export function drawAura(ctx, p, x, y, clock, front) {
  if (p.boost > 0) {
    // Little lightning bolts with nowhere to be
    for (let i = 0; i < 5; i++) {
      const life = (clock * 3.2 + i / 5) % 1;
      const a = i * 2.4 + Math.floor(clock * 3.2 + i / 5) * 1.7;
      if (Math.sin(a) > 0 !== front) continue;
      const bx = Math.round(x + Math.cos(a) * 10);
      const by = Math.round(y - 4 - life * 16);
      rect(ctx, bx, by, 1, 3, '#f2ff5a');
      rect(ctx, bx + (i % 2 ? 1 : -1), by + 2, 1, 3, '#ffffff');
    }
  }
  if (!front || !(p.counterTicks > 0)) return;
  // "Now." On the blade, where he is already looking
  const tipX = Math.round(x + Math.cos(p.facing) * SWORD_TIP);
  const tipY = Math.round(y - 6 + Math.sin(p.facing) * SWORD_TIP);
  const beat = (clock * 5) % 1;
  drawTwinkle(ctx, tipX, tipY, beat < 0.5 ? 5 : 3, '#8ff0ff');
  drawTwinkle(ctx, tipX, tipY, 2, '#ffffff');
  const left = Math.min(1, p.counterTicks / toTicks(CONFIG.player.counter.time));
  rect(ctx, x - 8, y + 9, 17, 3, '#0b0a12');
  rect(ctx, x - 7, y + 10, Math.ceil(15 * left), 1, '#8ff0ff');
}

// The path of the dash, thin at the start
export function drawCounterTrail(ctx, points = []) {
  if (points.length < 2) return;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const long = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const across = [-(b.y - a.y) / long, (b.x - a.x) / long];
    const share = i / points.length;
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 2));
    for (let k = 0; k < steps; k++) {
      const x = a.x + ((b.x - a.x) * k) / steps;
      const y = a.y + ((b.y - a.y) * k) / steps - 6;
      ctx.globalAlpha = share * 0.8;
      for (const [off, size, color] of [[0, Math.round(2 + share * 6), '#8ff0ff'], [0, Math.round(1 + share * 2), '#ffffff'], [-7, 1, '#ffffff'], [7, 1, '#8ff0ff']]) {
        rect(ctx, Math.round(x + across[0] * off - size / 2), Math.round(y + across[1] * off - size / 2), size, size, color);
      }
    }
  }
  ctx.globalAlpha = 1;
}

// Strings of goo between the boots and the floor
export function drawFeetInGoo(ctx, x, y, clock, walkCycle) {
  rect(ctx, x - 7, y + 1, 15, 3, '#1c8252');
  rect(ctx, x - 6, y + 1, 13, 1, '#7dffb8');
  const pull = Math.round(Math.abs(Math.sin(walkCycle)) * 4);
  for (const [dx, h] of [[-5, pull], [4, 4 - pull]]) { rect(ctx, x + dx, y + 1 - h, 1, h, '#2fd07a'); rect(ctx, x + dx + 1, y + 2 - h, 1, Math.max(0, h - 1), '#b6ffd6'); }
}
