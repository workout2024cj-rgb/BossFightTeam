import { CONFIG } from '../config.js';
import { createBall, stepBall } from './ball.js';
import { createBoss, stepBoss } from './boss.js';
import { extraPer } from './combat.js';
import { stepCats } from './cats.js';
import { stepRoses } from './crowd.js';
import { noHazards, stepHazards } from './hazards.js';
import { cleanInput } from './input-message.js';
import { stepGels } from './kj/gel.js';
import { stepLarkHazards } from './kj/hazards.js';
import { enterGuest, stepGuest } from './guest.js';
import { stepMess } from './micah/hazards.js';
import { stepProps } from './cameron/hazards.js';
import { highFives, stepItems } from './items.js';
import { bufferPresses, createPlayer, stepPlayer } from './player.js';
import { stepSlow } from './rush.js';
import { distance, keepInArena } from './geometry.js';
import { between, random } from './random.js';

export function createWorld(playerIds, { boss = false, seed = 1, fight = CONFIG.story[0], coop = false, act = 1 } = {}) {
  const { left, top, right, bottom } = CONFIG.arena;
  const middle = (left + right) / 2;
  const world = {
    tick: 0,
    fight, // a name from CONFIG.fights
    seed,
    coop, // online: no hit-stop, tougher boss, the fallen can be revived
    toughness: coop ? 1 + (playerIds.length - 1) * extraPer(fight, 'health') : 1, // multiplies his health
    nextId: 1,
    freezeTicks: 0, // hit-stop: everything holds still while above 0
    slowTicks: 0, // bullet time left, see rush.js
    slowPhase: 0,
    players: playerIds.map((id, i) =>
      createPlayer(id, middle + (i - (playerIds.length - 1) / 2) * 30, bottom - 36, i)),
    boss: null,
    cats: [],
    pounceIn: 0,
    ...noHazards(),
    ball: null, // the werewolf's tennis ball
    kj: null, // everything that is only in KJ Lark's fights, see guest.js and docs/kj-lark.md
    mi: null, // the same for Mi-Cuh's, see docs/mi-cuh.md
    cam: null, // the same for Cameron's, see docs/cameron.md
    roses: [], // thrown by the crowd, picked up by players
    item: null, // { kind, x, y, time, life } on the floor
    itemIn: 0, // seconds until the next one
    outcome: null, // 'win' | 'lose'
    cheats: { invincible: false, nextAttack: null },
    events: [], // what happened during the last tick, for rendering and audio
  };
  if (boss) world.boss = createBoss(world, middle, top + (CONFIG.fights[fight].cam ? 58 : 34)); // Cameron is tall: his face must clear the health bar
  if (boss && isGuest(fight)) enterGuest(world, Math.min(3, Math.max(1, Math.round(act) || 1))); // `act`: only Daddy Cameron has more than one
  world.itemIn = between(world, CONFIG.items.first);
  if (boss && CONFIG.fights[fight].ball) world.ball = createBall();
  return world;
}

const isGuest = (fight) => ['kj', 'mi', 'cam'].some((who) => CONFIG.fights[fight][who]);

// Advances the world by one 60 Hz tick. `inputs` maps player id to input message.
export function step(world, inputs) {
  world.tick++;
  world.events = [];
  const watching = isScene(world.boss); // everybody stops for his mom, for Santa, or for an encore
  const clean = (p) => watching ? watch(world, p, cleanInput(inputs[p.id])) : cleanInput(inputs[p.id]);

  if (world.freezeTicks > 0) {
    world.freezeTicks--;
    for (const p of world.players) bufferPresses(p, clean(p)); // presses still count
    return;
  }

  for (const p of world.players) stepPlayer(world, p, clean(p));
  if (!world.boss) return;
  highFives(world);
  if (world.kj) stepGels(world);

  if (!stepSlow(world)) {
    const target = chooseTarget(world);
    if (world.kj || world.mi || world.cam) stepGuest(world, target);
    else {
      stepBoss(world, target);
      stepCats(world, target);
    }
    if (isScene(world.boss)) return;
    if (world.kj) stepLarkHazards(world);
    if (world.mi) stepMess(world);
    if (world.cam) stepProps(world);
    stepHazards(world);
    stepRoses(world);
    stepBall(world);
    stepItems(world);
  }
  separate(world);

  if (!world.outcome) {
    if (world.boss.state === 'dead') world.outcome = 'win';
    else if (world.players.every((p) => p.state === 'dead')) world.outcome = 'lose';
  }
}

const isScene = (boss) => ['mom', 'santa', 'wake'].includes(boss?.state);

// All a player can do during a cutscene is ask to skip it, with the bow key.
function watch({ boss }, p, input) {
  if (input.press.includes('bow') && !boss.skips.includes(p.id)) boss.skips.push(p.id);
  p.buffer = null;
  p.styleHold = CONFIG.style.hold; // waiting politely costs no style
  return cleanInput({ aim: input.aim });
}

// He sticks with one player for a whole attack, even one who falls to it, so its marker never
// jumps to someone else. `rest` in boss.js clears the choice.
function chooseTarget(world) {
  const { boss } = world;
  const alive = world.players.filter((p) => p.state !== 'dead');
  if (!alive.length) return null;
  const candidates = boss.state === 'attack' ? world.players : alive;
  const chosen = candidates.find((p) => p.id === boss.targetId);
  if (chosen) return chosen;
  alive.sort((a, b) => distance(a, boss) - distance(b, boss));
  const other = alive.length > 1 && random(world) < CONFIG.coop.otherTarget;
  const target = other ? alive[1 + Math.floor(random(world) * (alive.length - 1))] : alive[0];
  boss.targetId = target.id;
  return target;
}

// Someone left for good. He gets weaker again to match.
export function removePlayer(world, id) {
  world.players = world.players.filter((p) => p.id !== id);
  const { boss } = world;
  const toughness = 1 + Math.max(0, world.players.length - 1) * extraPer(world.fight, 'health');
  const change = toughness / world.toughness;
  world.toughness = toughness;
  boss.maxHp *= change;
  boss.hp *= change;
}

// Players can't stand inside him, but they can roll through him.
function separate({ boss, players }) {
  if (boss.state === 'dead' || boss.under || boss.perched || boss.air > 0) return;
  if (boss.attack?.phase === 'active' && ['entrance', 'pounce', 'ride', 'tackle', 'stampede', 'kickflip', 'grind', 'glide', 'fetch', 'phrase', 'leash', 'charge'].includes(boss.attack.name)) return;
  const reach = CONFIG.boss.bodyRadius + CONFIG.player.bodyRadius;
  for (const p of players) {
    const gap = distance(p, boss);
    if (['roll', 'counter', 'rush', 'dead'].includes(p.state) || gap >= reach) continue;
    const angle = gap > 0 ? Math.atan2(p.y - boss.y, p.x - boss.x) : Math.PI / 2;
    p.x = boss.x + Math.cos(angle) * reach;
    p.y = boss.y + Math.sin(angle) * reach;
    keepInArena(p, CONFIG.player.bodyRadius);
  }
}
