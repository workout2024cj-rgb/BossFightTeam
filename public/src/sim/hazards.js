// What an attack leaves behind keeps going on its own.

import { CONFIG, TICK } from '../config.js';
import { bonkBoss, hitPlayers, living } from './combat.js';
import { distance } from './geometry.js';
import { stepCracks } from './stages/alpha.js';
import { stepFans } from './stages/bestie.js';
import { stepCans } from './stages/chud.js';
import { stepBeams } from './stages/wolf.js';

const A = CONFIG.boss.attacks;

export const noHazards = () => ({
  rings: [],
  sandbags: [],
  cans: [], // the Chud's energy drinks, in the air
  puddles: [], // and what is left of them
  cracks: [], // the Alpha's
  beams: [], // the werewolf's moonlight
  fans: [], // the best friend's
  spotlight: null, // the safe circle during a Monologue
  frame: null, // the safe box during a Group Photo
});

export const clearHazards = (world) => Object.assign(world, noHazards());

// Is something still on its way that has to be rolled through or walked away from?
export const leftovers = (world) => world.sandbags.length > 0 || world.cans.length > 0 ||
  world.rings.some((ring) => living(world).some((p) => ring.radius < distance(ring, p) + 20));

export function stepHazards(world) {
  stepRings(world);
  stepSandbags(world);
  stepCans(world);
  stepCracks(world);
  stepBeams(world);
  stepFans(world);
}

function stepRings(world) {
  for (const ring of world.rings) {
    ring.radius += A.note.ringSpeed * TICK;
    hitPlayers(world, ring, ring, { damage: A.note.damage, parryable: false });
  }
  world.rings = world.rings.filter((ring) => ring.radius < 520);
}

function stepSandbags(world) {
  for (const bag of world.sandbags) {
    bag.time += TICK;
    if (bag.time < A.sandbags.warning) continue;
    hitPlayers(world, bag, bag, { damage: A.sandbags.damage, parryable: false });
    bonkBoss(world, bag);
    world.events.push({ type: 'sandbagLand', x: bag.x, y: bag.y });
  }
  world.sandbags = world.sandbags.filter((bag) => bag.time < A.sandbags.warning);
}
