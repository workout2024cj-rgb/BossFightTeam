// Staged moments of KJ Lark's fights.
import { CONFIG } from '../public/src/config.js';
import { setup } from './setup.js';
import { createBot } from './bot.js';

const K = CONFIG.kj;
export const KJ_ATTACKS = {
  cannons: 'lord', minions: 'lord', kick: 'lord', stomp: 'lord', sweep: 'lord',
  throw: 'juggler', five: 'juggler', ride: 'juggler', pins: 'juggler', piano: 'juggler', scale: 'juggler',
  rifle: 'seal', grenades: 'seal', tackle: 'seal', pushups: 'seal', shark: 'seal',
};

// Puts him where he uses this attack, about to start it.
export function stageKj(attack, { rage = false, x = 240, y = 175, fight = KJ_ATTACKS[attack], ...options } = {}) {
  const s = setup({ attack, fight, x, y, ...options });
  const { b, world } = s;
  if (['cannons', 'minions'].includes(attack)) Object.assign(b, { ...K.balcony });
  if (['kick', 'stomp', 'sweep'].includes(attack)) {
    Object.assign(b, { perched: false, stilts: true, enraged: true, state: 'stalk', hp: b.maxHp * (rage ? 0.15 : 0.35) });
    Object.assign(world.kj.wall, { hp: 0, broken: true });
  } else if (['piano', 'scale'].includes(attack)) {
    Object.assign(b, { x: K.piano.x, y: K.piano.y, perched: true, piano: true, enraged: true, state: 'perch', hp: b.maxHp * 0.2 });
  } else if (rage) {
    if (b.perched) b.falls = 3;
    else Object.assign(b, { enraged: true, hp: b.maxHp * 0.4 });
  }
  return s;
}

export const seededBot = (seed, options) => {
  let k = seed * 7919;
  return createBot(options?.skill ?? 1, () => { k = (k * 16807 + 11) % 2147483647; return k / 2147483647; }, options);
};

// Nothing left that could hurt anyone
export const isQuiet = ({ kj, rings }) =>
  !kj.shots.some((shot) => shot.state === 'out') && !kj.cannons.length && !kj.grenades.length && !kj.keys.length && !rings.length &&
  !kj.minions.some((m) => ['aim', 'stab'].includes(m.state)) && !(kj.shark && ['warn', 'charge'].includes(kj.shark.state) && !kj.shark.by);
