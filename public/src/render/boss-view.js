// Cameron's full-body sprite. Origin (0, 0) is the floor between his feet.

import { drawBody, drawSitting } from './boss-body.js';
import { bossPose } from './boss-poses.js';
import { drawChairBack, drawChairSeat } from './throne.js';

export { BONK_TIME, drawRope } from './boss-poses.js';
export { drawPortrait, drawPortraitOnly } from './boss-head.js';
export { drawChairBack, drawChairSeat, drawSitting };

export function drawBoss(ctx, boss, walkCycle, clock, bonk) {
  const pose = bossPose(boss, walkCycle, clock, bonk);
  ctx.translate(pose.shake ?? 0, 0);
  pose.behind?.(ctx);
  ctx.translate(0, -(pose.hop ?? 0));
  if (pose.lying) {
    ctx.translate(18, -4);
    ctx.rotate(-Math.PI / 2);
  }
  if (pose.throne) {
    drawChairBack(ctx, 0, 0, false);
    drawSitting(ctx, pose);
  } else {
    drawBody(ctx, pose);
  }
  pose.front?.(ctx);
}
