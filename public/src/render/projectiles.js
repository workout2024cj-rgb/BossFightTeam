// Things in the air and light that stands above the floor. Drawn over the bodies, except shadows.

import { CONFIG } from '../config.js';
import { drawFan } from './christian-props.js';
import { drawShadow } from './player-view.js';
import { OUTLINE, makeCanvas, rect } from './pixels.js';

const { left, top, right, bottom } = CONFIG.arena;
const FRAMES = 8;

function frames(size, paint) {
  return Array.from({ length: FRAMES }, (_, i) => {
    const { canvas, ctx } = makeCanvas(size, size);
    ctx.translate(size / 2, size / 2);
    paint(ctx, (i / FRAMES) * Math.PI * 2);
    return canvas;
  });
}

// Open fans whirling like a saw blade: two back to back
const spinning = (rim) => frames(34, (ctx, turn) => {
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    rect(ctx, Math.round(Math.cos(a) * 14) - 1, Math.round(Math.sin(a) * 14) - 1, 2, 2, rim);
  }
  drawFan(ctx, 0, 0, turn, 0.8, 11);
  drawFan(ctx, 0, 0, turn + Math.PI, 0.8, 11);
});
const FANS = { out: spinning('#ff9a28'), back: spinning('#ff9a28'), reflected: spinning('#8ff0ff') };

const CANS = frames(20, (ctx, turn) => {
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  for (const [grow, colors] of [[1, [OUTLINE, OUTLINE, OUTLINE]], [0, ['#dfe6ee', '#2fd07a', '#0f3d2a']]]) {
    for (let d = -5 - grow; d <= 5 + grow; d++) for (let w = -2 - grow; w <= 2 + grow; w++) {
      rect(ctx, Math.round(cos * d - sin * w), Math.round(sin * d + cos * w), 1, 1, Math.abs(d) > 4 ? colors[0] : w === 0 && Math.abs(d) < 3 ? colors[2] : colors[1]);
    }
  }
});

export function drawProjectileShadows(ctx, world) {
  for (const can of world.cans ?? []) drawShadow(ctx, Math.round(can.x), Math.round(can.y), 3);
  for (const fan of world.fans ?? []) drawShadow(ctx, Math.round(fan.x), Math.round(fan.y), 6);
}

export function drawProjectiles(ctx, world, clock) {
  for (const can of world.cans ?? []) {
    const share = Math.min(1, can.time / (can.air || 1));
    const y = can.y - 20 * (1 - share) - Math.sin(share * Math.PI) * 62;
    const frame = Math.floor(clock * 22 + can.id) % FRAMES;
    for (let i = 3; i > 0; i--) { // fizz behind it
      const back = Math.max(0, share - i * 0.045);
      const bx = can.from.x + (can.to.x - can.from.x) * back;
      const by = can.from.y + (can.to.y - can.from.y) * back - 20 * (1 - back) - Math.sin(back * Math.PI) * 62;
      rect(ctx, Math.round(bx) - 1, Math.round(by) - 1, 4 - i, 4 - i, i % 2 ? '#b6ffd6' : '#2fd07a');
    }
    ctx.drawImage(CANS[frame], Math.round(can.x) - 10, Math.round(y) - 10);
  }
  for (const fan of world.fans ?? []) {
    const art = FANS[fan.state] ?? FANS.out;
    const frame = Math.floor(clock * 26 + (fan.id ?? 0) * 3) % FRAMES;
    const x = Math.round(fan.x);
    const y = Math.round(fan.y) - 6;
    for (let i = 3; i > 0; i--) {
      ctx.globalAlpha = 0.32 - i * 0.08;
      ctx.drawImage(art[(frame + FRAMES - i) % FRAMES], Math.round(x - (fan.vx ?? 0) * 0.028 * i) - 17, Math.round(y - (fan.vy ?? 0) * 0.028 * i) - 17);
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(art[frame], x - 17, y - 17);
  }
}

// Shafts of moonlight from the sky down to the grass
export function drawShafts(ctx, world, clock) {
  for (const beam of world.beams ?? []) {
    const on = beam.time >= beam.warning;
    // Some wait outside the walls until they are swept in
    const x = Math.max(left, Math.round(beam.x - beam.halfWidth));
    const w = Math.min(right, Math.round(beam.x + beam.halfWidth)) - x;
    if (w <= 0) continue;
    ctx.fillStyle = `rgba(214,228,255,${on ? 0.2 : 0.07})`;
    ctx.fillRect(x, 0, w, bottom);
    if (!on) continue;
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(x + (w >> 2), 0, w - (w >> 1), bottom);
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 7; i++) {
      const fall = (clock * 90 + i * 47) % (bottom - top + 60);
      ctx.fillRect(x + ((i * 13) % Math.max(1, w)), Math.round(fall) + 10, 1, 4);
    }
  }
}
