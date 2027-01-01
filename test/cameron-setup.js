// Staged moments of Cameron's fights.
import { createWorld, step } from '../public/src/sim/world.js';
import { startAttack } from '../public/src/sim/guest.js';
import { createBot } from './bot.js';
import { setup } from './setup.js';

export const CAM_ATTACKS = {
  twirl: 'liberal', signs: 'liberal', cancel: 'liberal', latte: 'liberal', hottake: 'liberal', left: 'liberal', megaphone: 'liberal', comments: 'liberal',
  reps: 'daddy', plates: 'daddy', deadlift: 'daddy', charge: 'daddy', aura: 'daddy', flexline: 'daddy', spotme: 'daddy', fullflex: 'daddy',
};
const ACT = { flexline: 2, spotme: 2, fullflex: 3 };

// About to start this attack. The boys keep out of it unless `boys` is true.
export function stageCam(attack, { rage = false, x = 240, y = 175, act = ACT[attack] ?? 1, boys = false, ...options } = {}) {
  const s = setup({ fight: CAM_ATTACKS[attack] ?? 'daddy', act, x, y, ...options });
  const { b, world } = s;
  if (rage) Object.assign(b, { enraged: true, hp: b.maxHp * 0.3 });
  if (!boys) world.cam.boyIn = 1e9;
  if (CAM_ATTACKS[attack]) startAttack(world, b, s.p, attack);
  world.events.length = 0;
  return s;
}

// Nothing left that could hurt anyone
export const isTidy = ({ cam, rings }) => !cam.shots.some((s) => s.state !== 'reflected') && !cam.cups.length && !cam.walls.length && !cam.comments.length && !rings.length &&
  !cam.boys.some((boy) => ['windup', 'act', 'thrown'].includes(boy.state));

// A whole fight, or one act of it, played by bots. Ends with the act when `oneAct`.
export function playCam({ fight, act = 1, skill, seed, players = 1, oneAct = false, seconds = 600, onTick }) {
  const ids = Array.from({ length: players }, (_, i) => `p${i + 1}`);
  const world = createWorld(ids, { boss: true, fight, act, seed, coop: players > 1 });
  const bots = ids.map((id, i) => {
    let k = (seed * 10 + i) * 7919;
    return [id, createBot(skill, () => { k = (k * 16807 + 11) % 2147483647; return k / 2147483647; }, { id })];
  });
  while (!world.outcome && world.tick < 60 * seconds && !(oneAct && world.cam.act > act)) {
    step(world, Object.fromEntries(bots.map(([id, bot]) => [id, bot(world)])));
    onTick?.(world);
  }
  return world;
}
