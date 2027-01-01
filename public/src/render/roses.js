// The snacks chat sends in: an arc from below, then a pickup that glints.

import { TICK } from '../config.js';
import { drawShadow } from './player-view.js';
import { OUTLINE, drawTwinkle, makeCanvas } from './pixels.js';
import { SNACKS } from './christian-props.js';
import { CAM_SNACKS } from './cam-snacks.js';
import { KJ_SNACKS } from './kj-props.js';
import { MI_SNACKS } from './micah-props.js';

const LAND = 0.5; // seconds in the air; from then on it can be picked up
const BLINK = 1.5; // blinks for this long before it wilts
const FROM_Y = 258;

const pictures = {};
for (const [fight, draw] of Object.entries({ ...SNACKS, ...KJ_SNACKS, ...MI_SNACKS, ...CAM_SNACKS })) {
  const { canvas, ctx } = makeCanvas(12, 12);
  draw(ctx, 6, 6);
  pictures[fight] = canvas;
}
const art = (world) => pictures[world.fight];

export function drawLandedRoses(ctx, world, clock) {
  for (const rose of world.roses ?? []) {
    if (rose.time < LAND) continue;
    const left = rose.life - rose.time;
    if (left < BLINK && Math.floor(left * 9) % 2) continue;
    const x = Math.round(rose.x);
    const y = Math.round(rose.y);
    const pulse = 8 + Math.round(Math.sin(clock * 5) + 1);
    ctx.fillStyle = '#ffd3ea';
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 + clock;
      ctx.fillRect(Math.round(x + Math.cos(a) * pulse), Math.round(y + 2 + Math.sin(a) * pulse * 0.6), 1, 1);
    }
    drawShadow(ctx, x, y, 4);
    ctx.drawImage(art(world), x - 6, y - 7);
    const glint = (clock * 1.3 + rose.id * 0.37) % 1;
    if (glint < 0.3) drawTwinkle(ctx, x + 2, y - 4, glint < 0.1 || glint > 0.2 ? 1 : 3, '#ffffff');
  }
}

export function drawFlyingRoses(ctx, world) {
  for (const rose of world.roses ?? []) {
    if (rose.time >= LAND) continue;
    const t = (rose.time + TICK) / LAND;
    const fromX = rose.x + ((rose.id * 53) % 90) - 45;
    const y = FROM_Y + (rose.y - FROM_Y) * t - Math.sin(t * Math.PI) * 46;
    ctx.fillStyle = OUTLINE;
    ctx.globalAlpha = 0.3;
    ctx.fillRect(Math.round(rose.x) - 3, Math.round(rose.y) + 1, 7, 3); // where it will land
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(Math.round(fromX + (rose.x - fromX) * t), Math.round(y));
    ctx.rotate(Math.floor(t * 8) * (Math.PI / 2)); // quarter turns keep the pixels whole
    ctx.drawImage(art(world), -6, -6);
    ctx.restore();
  }
}
