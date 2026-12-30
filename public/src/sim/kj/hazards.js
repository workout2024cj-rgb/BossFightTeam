// What he leaves behind keeps going on its own.

import { stepCannons } from './lord.js';
import { stepMinions } from './minions.js';
import { stepShots } from './shots.js';

export function stepLarkHazards(world) {
  if (world.boss.state === 'dead') return;
  stepCannons(world);
  stepShots(world);
  stepMinions(world);
}
