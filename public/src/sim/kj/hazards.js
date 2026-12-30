// What he leaves behind keeps going on its own.

import { stepBlasters } from './gel.js';
import { stepGrenades } from './grenades.js';
import { stepKeys } from './juggler.js';
import { stepCannons } from './lord.js';
import { stepMinions } from './minions.js';
import { stepShark } from './shark.js';
import { stepShots } from './shots.js';

export function stepLarkHazards(world) {
  if (world.boss.state === 'dead') return;
  stepCannons(world);
  stepShots(world);
  stepMinions(world);
  stepShark(world); // before the grenades: it may eat them
  stepGrenades(world);
  stepKeys(world);
  if (world.fight === 'seal') stepBlasters(world);
}
