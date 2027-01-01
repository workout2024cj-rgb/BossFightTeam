// At zero health everybody gets together for one last picture. First they show the poses, then they mean them, in the same order.

import { CONFIG, TICK } from '../../config.js';
import { hitPlayers } from '../combat.js';
import { angleTo, distance } from '../geometry.js';
import { interrupt, rest, setState, walk } from '../guest.js';
import { random } from '../random.js';
import { getUp, go } from './boys.js';
import { roomBox } from './shapes.js';

const P = CONFIG.cam.photo;
const SPOT = { x: 240, y: 108 };
const PLACES = [-38, 38, 72];

// `encore` keeps swords away from him, as in the recital.
export function startPhoto(world, boss) {
  const { cam } = world;
  interrupt(world);
  setState(boss, 'stalk', { wait: 0, hp: boss.maxHp * P.sliver, stagger: 0, drama: 0, divaTime: 0, enraged: true, chained: false, encore: ['photo'] });
  cam.photos = (cam.photos ?? 0) + 1;
  rest(world, boss, [0.15, 0.15]);
  return true;
}

// Everybody to his place
export function gather(world) {
  for (const [i, boy] of world.cam.boys.entries()) {
    if (boy.state === 'down') getUp(world, boy);
    go(boy, 'pose', { goal: { x: SPOT.x + PLACES[i], y: SPOT.y + 6 }, look: Math.PI / 2, fighting: false });
  }
}

export const photo = {
  start(world) {
    gather(world);
    const count = P.poses[Math.min(world.cam.photos ?? 1, P.poses.length) - 1];
    const steps = Array.from({ length: count }, () => (random(world) < 0.5 ? 'parry' : 'dodge'));
    // Never all the same, and never three of a kind in a row
    for (let i = 2; i < count; i++) if (steps[i] === steps[i - 1] && steps[i] === steps[i - 2]) steps[i] = steps[i] === 'parry' ? 'dodge' : 'parry';
    world.cam.poses = { steps, index: -1, phase: 'show' };
    return { phase: 'gather', windup: P.gather, angle: Math.PI / 2, done: [] };
  },

  // Everything here is in real seconds, on the beat.
  step(world, boss, target, dt) {
    const a = boss.attack;
    const { cam } = world;
    const { poses } = cam;
    a.time += TICK - dt;
    const next = (phase, windup) => Object.assign(a, { phase, time: Math.max(0, a.time - a.windup), windup });
    if (a.phase === 'gather') {
      walk(boss, angleTo(boss, SPOT), Math.min(distance(boss, SPOT), 260 * TICK));
      if (a.time < a.windup) return;
      next('show', poses.steps.length * P.show);
      world.events.push({ type: 'posesStart', count: poses.steps.length, x: boss.x, y: boss.y });
    }
    if (a.phase === 'show') {
      const shown = Math.floor(a.time / P.show + 1e-6);
      if (shown > poses.index && shown < poses.steps.length) {
        poses.index = shown;
        world.events.push({ type: 'pose', step: poses.steps[shown], index: shown, x: boss.x, y: boss.y });
      }
      if (a.time < a.windup) return;
      next('ready', P.ready);
      Object.assign(poses, { phase: 'go', index: 0 });
      return;
    }
    if (a.phase === 'ready') {
      if (a.time >= a.windup) next('windup', P.go);
      return;
    }
    const step = poses.steps[poses.index];
    if (a.phase === 'windup') {
      if (a.time < a.windup) return;
      next('active', P.active);
      a.done = [];
      world.events.push({ type: 'poseGo', step, index: poses.index, x: boss.x, y: boss.y });
    }
    hitPlayers(world, a, roomBox(), { damage: P.damage, parryable: step === 'parry', from: boss });
    if (a.time < a.windup) return;
    if (++poses.index < poses.steps.length) return void next('windup', P.go - P.active);
    cam.poses = null;
    Object.assign(boss, { encore: null });
    for (const boy of cam.boys) go(boy, 'pose');
    setState(boss, 'bow', { stunned: true, criticalReady: true, chained: false });
    world.events.push({ type: 'finalBow', x: boss.x, y: boss.y });
    return { recover: 0 };
  },
};
