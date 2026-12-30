// Movements that several of Christian's forms share.

import { CONFIG } from '../config.js';
import { drawTwinkle } from './pixels.js';

export const BONK_TIME = 0.6; // seconds he stays squashed by his own weights
const TWO_PI = Math.PI * 2;
const MIC = CONFIG.boss.attacks.mic;

export const tremble = (clock, speed = 60) => Math.round(Math.sin(clock * speed));

// Where the end of whatever he swings is, relative to the floor point
export function micSpot(a, clock) {
  const reach = MIC.range - 6;
  const side = a.index % 2 ? -1 : 1;
  if (a.phase === 'active') {
    const progress = Math.min(1, a.time / MIC.active);
    const angle = a.angle + side * MIC.halfAngle * (progress * 2 - 1);
    return [Math.cos(angle) * reach, Math.sin(angle) * reach - 8 * (1 - progress)];
  }
  // Whirls overhead, then pulls back right before the hit.
  if (a.windup - a.time < 0.16) {
    const angle = a.angle - side * MIC.halfAngle * 1.3;
    return [Math.cos(angle) * 26, Math.sin(angle) * 22 - 26];
  }
  const spin = clock * TWO_PI * 2.6;
  return [Math.cos(spin) * 24, Math.sin(spin) * 7 - 56];
}

export function dizzyStars(ctx, clock, y) {
  for (let i = 0; i < 3; i++) {
    const angle = clock * 5 + (i / 3) * TWO_PI;
    drawTwinkle(ctx, Math.round(Math.cos(angle) * 13), Math.round(Math.sin(angle) * 3) + y, 1, '#ffd36b');
  }
}
