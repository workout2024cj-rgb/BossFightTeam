import { CONFIG } from '../config.js';
import { stepHazards } from './attacks.js';
import { createBall, stepBall } from './ball.js';
import { createBoss, stepBoss } from './boss.js';
import { stepCats } from './cats.js';
import { stepRoses } from './crowd.js';
import { cleanInput } from './input-message.js';
import { bufferPresses, createPlayer, stepPlayer } from './player.js';
import { distance, keepInArena } from './geometry.js';

export function createWorld(playerIds, { boss = false, seed = 1, fight = 'cameron' } = {}) {
  const { left, top, right, bottom } = CONFIG.arena;
  const middle = (left + right) / 2;
  const world = {
    tick: 0,
    fight, // a name from CONFIG.fights
    seed,
    nextId: 1,
    freezeTicks: 0, // hit-stop: everything holds still while above 0
    players: playerIds.map((id, i) =>
      createPlayer(id, middle + (i - (playerIds.length - 1) / 2) * 30, bottom - 36)),
    boss: null,
    cats: [],
    pounceIn: 0,
    rings: [],
    sandbags: [],
    spotlight: null, // the safe circle during a Monologue
    frame: null, // the safe box during a Group Photo
    ball: null, // the werewolf's tennis ball
    roses: [], // thrown by the crowd, picked up by players
    outcome: null, // 'win' | 'lose'
    cheats: { invincible: false, nextAttack: null },
    events: [], // what happened during the last tick, for rendering and audio
  };
  if (boss) world.boss = createBoss(world, middle, top + 34);
  if (boss && CONFIG.fights[fight].ball) world.ball = createBall();
  return world;
}

// Advances the world by one 60 Hz tick. `inputs` maps player id to input message.
export function step(world, inputs) {
  world.tick++;
  world.events = [];
  const clean = (p) => cleanInput(inputs[p.id]);

  if (world.freezeTicks > 0) {
    world.freezeTicks--;
    for (const p of world.players) bufferPresses(p, clean(p)); // presses still count
    return;
  }

  for (const p of world.players) stepPlayer(world, p, clean(p));
  if (!world.boss) return;

  const target = world.players
    .filter((p) => p.state !== 'dead')
    .sort((a, b) => distance(a, world.boss) - distance(b, world.boss))[0];
  stepBoss(world, target);
  stepCats(world, target);
  stepHazards(world);
  stepRoses(world);
  stepBall(world);
  separate(world);

  if (!world.outcome) {
    if (world.boss.state === 'dead') world.outcome = 'win';
    else if (world.players.every((p) => p.state === 'dead')) world.outcome = 'lose';
  }
}

// Players can't stand inside Cameron, but they can roll through him.
function separate({ boss, players }) {
  if (boss.state === 'dead' || boss.attack?.phase === 'active' && ['entrance', 'pounce'].includes(boss.attack.name)) return;
  const reach = CONFIG.boss.bodyRadius + CONFIG.player.bodyRadius;
  for (const p of players) {
    const gap = distance(p, boss);
    if (p.state === 'roll' || p.state === 'dead' || gap >= reach) continue;
    const angle = gap > 0 ? Math.atan2(p.y - boss.y, p.x - boss.x) : Math.PI / 2;
    p.x = boss.x + Math.cos(angle) * reach;
    p.y = boss.y + Math.sin(angle) * reach;
    keepInArena(p, CONFIG.player.bodyRadius);
  }
}
