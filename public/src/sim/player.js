import { CONFIG, TICK, toTicks } from '../config.js';
import { addDrama, isBeaten, offend, outOfReach, swordHits } from './combat.js';
import { addHype } from './crowd.js';
import { angleTo, distance, keepInArena } from './geometry.js';
import { inSlick, isCancelled } from './cameron/hazards.js';
import { useItem } from './items.js';
import { isArmed, pullTrigger, stepTrigger } from './kj/gel.js';
import { canRush, finishRush, holdSlow, rushPath } from './rush.js';
import { stepStyle } from './style.js';
import { inPuddle } from './stages/chud.js';

const C = CONFIG.player;
const ROLL_TICKS = toTicks(C.roll.duration);
const REGEN_DELAY_TICKS = toTicks(C.stamina.regenDelay);
const BUFFER_TICKS = toTicks(CONFIG.input.buffer);

export function createPlayer(id, x, y, slot = 0) {
  return {
    id,
    slot, // which colour
    x,
    y,
    vx: 0,
    vy: 0,
    facing: -Math.PI / 2,
    hp: C.maxHp,
    stamina: C.stamina.max,
    ticksSinceSpend: REGEN_DELAY_TICKS,
    heals: C.heal.charges,
    hype: 0, // how much the crowd loves this player
    state: 'move', // move | roll | light | counter | rush | charge | heavy | parry | heal | bow | revive | hurt | dead
    stateTicks: 0, // ticks spent in the current state
    rollDir: { x: 0, y: 0 },
    swing: null, // the sword attack in progress
    combo: 0, // which light attack comes next
    comboTicks: 0, // time left to continue the combo
    safeTicks: 0, // invincible while above 0
    reviving: null, // id of the friend being picked up
    bowCooldown: 0, // ticks until a bow can pay again
    fiveCooldown: 0, // ticks until another high five
    rush: 0, // cuts left in this bullet time
    rushCooldown: 0, // ticks until a perfect dodge slows time again
    parries: 0, // in a row, without being hit
    style: 0, // see style.js
    styleHold: 0,
    counterTicks: 0, // time left to turn a last-moment dodge into a counter
    item: null, // the kind in his pocket, see items.js
    boost: 0, // seconds left of the preworkout
    gel: 0, // shots left in the gel blaster, see kj/gel.js
    burst: 0, // of which this click still has to fire
    gelTicks: 0, // until the next one
    buffer: null, // { action, ticksLeft, refused }
  };
}

export const swingShape = (p) =>
  ({ kind: 'arc', x: p.x, y: p.y, range: p.swing.range, angle: p.facing, halfAngle: p.swing.halfAngle });

// The newest press replaces an older one that is still waiting.
export function bufferPresses(p, input) {
  for (const action of input.press) p.buffer = { action, ticksLeft: BUFFER_TICKS, refused: false, onBeat: input.beat };
}

export function stepPlayer(world, p, input) {
  finishState(world, p, input);
  bufferPresses(p, input);
  if (p.buffer && isCancelled(world, p, p.buffer.action) && !(p.buffer.action === 'light' && canCounter(world, p)) && !canRush(world, p)) {
    world.events.push({ type: 'noMove', player: p.id, move: p.buffer.action, x: p.x, y: p.y });
    p.buffer = null;
  }
  if (p.buffer && canStart(world, p, p.buffer.action)) tryAction(world, p, input);

  const aiming = p.state === 'move' || p.state === 'charge' || p.state === 'heal';
  if (aiming && input.aim && distance(p, input.aim) > 1) {
    p.facing = Math.atan2(input.aim.y - p.y, input.aim.x - p.x);
  }

  p.ticksSinceSpend++;
  move(world, p, input);
  p.stateTicks++;
  keepInArena(p, C.bodyRadius);
  act(world, p);
  stepTrigger(world, p);

  if (p.safeTicks > 0) p.safeTicks--;
  if (p.bowCooldown > 0) p.bowCooldown--;
  if (p.fiveCooldown > 0) p.fiveCooldown--;
  if (p.counterTicks > 0) p.counterTicks--;
  if (p.rushCooldown > 0 && !world.slowTicks) p.rushCooldown--;
  stepStyle(p);
  p.boost = Math.max(0, p.boost - TICK);
  if (p.comboTicks > 0 && --p.comboTicks === 0) p.combo = 0;
  if (p.ticksSinceSpend > REGEN_DELAY_TICKS && p.state !== 'dead') {
    p.stamina = Math.min(C.stamina.max, p.stamina + C.stamina.regenPerSecond * TICK);
  }
  if (p.buffer && --p.buffer.ticksLeft < 0) p.buffer = null;
}

function setState(p, state) {
  p.state = state;
  p.stateTicks = 0;
}

function finishState(world, p, input) {
  const t = p.stateTicks;
  switch (p.state) {
    case 'roll': if (t >= ROLL_TICKS) setState(p, 'move'); break;
    case 'light':
    case 'counter':
    case 'rush':
    case 'heavy': if (t >= p.swing.endTicks) setState(p, 'move'); break;
    case 'parry': if (t >= toTicks(C.parry.window + C.parry.missRecovery)) setState(p, 'move'); break;
    case 'hurt': if (t >= toTicks(C.hurt.flinch)) setState(p, 'move'); break;
    case 'heal': if (t >= toTicks(C.heal.duration)) setState(p, 'move'); break;
    case 'bow': if (t >= toTicks(C.bow.duration)) setState(p, 'move'); break;
    case 'revive': if (t >= toTicks(CONFIG.coop.revive.duration) || !fallenFriend(world, p, p.reviving)) setState(p, 'move'); break;
    case 'charge':
      if (!input.hold.heavy || t >= toTicks(C.heavy.maxHold)) releaseHeavy(p);
      break;
  }
}

// Right after a last-moment dodge, with him there to be hit
const canCounter = ({ boss }, p) => p.counterTicks > 0 && Boolean(boss) && !outOfReach(boss) && !isBeaten(boss);

function canStart(world, p, action) {
  if (p.state === 'move') return action !== 'light' || (!p.burst && !p.gelTicks);
  if (p.state === 'roll') return action === 'light' && canCounter(world, p) && p.stateTicks >= toTicks(C.roll.invincible);
  if (p.state === 'charge' || p.state === 'revive') return action === 'roll' || action === 'parry';
  if (['light', 'heavy', 'counter', 'rush'].includes(p.state)) {
    if (p.stateTicks < p.swing.cancelTicks) return false;
    if (action === 'light' && canRush(world, p)) return true;
    return action === 'roll' || action === 'parry' || (action === 'light' && p.state === 'light' && p.combo > 0);
  }
  return false;
}

function tryAction(world, p, input) {
  const emit = (type, extra) => world.events.push({ type, player: p.id, x: p.x, y: p.y, ...extra });
  const pay = (cost) => {
    if (p.boost > 0) return true;
    if (p.stamina >= cost) {
      p.stamina -= cost;
      p.ticksSinceSpend = 0;
      return true;
    }
    // Stays buffered in case enough regenerates in time, but complains only once.
    if (!p.buffer.refused) emit('noStamina');
    p.buffer.refused = true;
    return false;
  };
  const face = () => {
    if (input.aim) p.facing = Math.atan2(input.aim.y - p.y, input.aim.x - p.x);
  };

  switch (p.buffer.action) {
    case 'roll':
      if (!pay(C.roll.cost)) return;
      face();
      p.rollDir = rollDirection(p, input);
      p.combo = 0;
      setState(p, 'roll');
      emit('roll');
      break;
    case 'light': {
      if (isArmed(world, p)) {
        face();
        pullTrigger(p);
        break;
      }
      if (canCounter(world, p)) {
        startCounter(world, p, p.buffer.onBeat);
        emit('counter', { rush: canRush(world, p) });
        break;
      }
      if (canRush(world, p) && ['counter', 'rush', 'move'].includes(p.state)) {
        startCut(world, p, p.buffer.onBeat);
        emit('cut', { index: p.swing.index });
        break;
      }
      if (!pay(C.light.cost)) return;
      face();
      const index = p.combo;
      startSwing(p, 'light', C.light.hits[index], C.light.hits[index].damage);
      p.swing.index = index;
      p.swing.onBeat = p.buffer.onBeat;
      p.swing.finisher = index === C.light.hits.length - 1;
      p.combo = (index + 1) % C.light.hits.length;
      p.comboTicks = p.combo ? p.swing.endTicks + toTicks(C.light.comboMemory) : 0;
      emit('swing', { index });
      break;
    }
    case 'heavy':
      if (!pay(C.heavy.cost)) return;
      p.combo = 0;
      p.heavyOnBeat = p.buffer.onBeat;
      setState(p, 'charge');
      emit('chargeStart');
      break;
    case 'parry':
      if (!pay(C.parry.cost)) return;
      p.combo = 0;
      setState(p, 'parry');
      emit('parryStart');
      break;
    case 'heal':
      if (p.heals > 0 && p.hp < C.maxHp) {
        p.heals--;
        setState(p, 'heal');
        emit('healStart');
      }
      break;
    case 'item': useItem(world, p); break;
    case 'bow': {
      p.combo = 0;
      const friend = fallenFriend(world, p);
      if (friend) {
        p.reviving = friend.id;
        setState(p, 'revive');
        emit('reviveStart');
        break;
      }
      setState(p, 'bow');
      emit('bow');
      break;
    }
  }
  p.buffer = null;
}

// A quick tap is held for a tick or two, which should still count as uncharged.
const TAP_TICKS = 6;
export const chargeFraction = (p) =>
  Math.min(1, Math.max(0, p.stateTicks - TAP_TICKS) / (toTicks(C.heavy.chargeTime) - TAP_TICKS));

function releaseHeavy(p) {
  const charge = chargeFraction(p);
  startSwing(p, 'heavy', C.heavy, Math.round(C.heavy.damage + (C.heavy.chargedDamage - C.heavy.damage) * charge));
  Object.assign(p.swing, { heavy: true, stagger: CONFIG.boss.stagger.heavy, onBeat: p.heavyOnBeat });
}

// Flies at him, however far the roll went. Costs nothing.
function startCounter(world, p, onBeat) {
  const { boss } = world;
  holdSlow(world, p);
  const reach = canRush(world, p) ? C.rush.reach : C.counter.reach;
  const { stopAt, windup, safe, damage } = C.counter;
  p.facing = angleTo(p, boss);
  p.combo = 0;
  p.counterTicks = 0;
  p.safeTicks = Math.max(p.safeTicks, toTicks(safe));
  const lunge = Math.min(reach, Math.max(0, distance(p, boss) - stopAt)) / windup;
  startSwing(p, 'counter', { ...C.counter, lunge }, damage);
  Object.assign(p.swing, { stagger: C.counter.stagger, lungeTicks: p.swing.windupTicks, kind: 'counter', onBeat });
}

// One cut of the rush, the last one much bigger
function startCut(world, p, onBeat) {
  const last = p.rush === 1;
  const move = last ? C.rush.finish : C.rush.cut;
  const path = rushPath(p, world.boss, move.windup);
  startSwing(p, 'rush', { ...move, lunge: 0 }, move.damage);
  Object.assign(p.swing, { stagger: move.stagger, heavy: last, kind: last ? 'rushFinish' : 'cut', index: C.rush.hits - p.rush, onBeat, ...path });
  p.rush--;
}

function startSwing(p, state, move, damage) {
  const windupTicks = toTicks(move.windup);
  const activeEnd = windupTicks + toTicks(move.active);
  setState(p, state);
  p.swing = {
    damage,
    stagger: CONFIG.boss.stagger.light,
    heavy: false,
    onBeat: false,
    index: 0,
    range: move.range,
    halfAngle: move.halfAngle,
    lunge: move.lunge,
    lungeTicks: activeEnd,
    windupTicks,
    activeEnd,
    cancelTicks: activeEnd + toTicks(move.cancelAfter),
    endTicks: activeEnd + toTicks(move.recovery),
    done: [],
  };
}

// Effects that happen part-way through a state.
function act(world, p) {
  const t = p.stateTicks;
  if (['light', 'heavy', 'counter', 'rush'].includes(p.state)) {
    if (p.state === 'rush') p.facing = angleTo(p, world.boss);
    if (t === p.swing.windupTicks + 1 && p.state === 'heavy') {
      world.events.push({ type: 'heavySwing', player: p.id });
    }
    if (t > p.swing.windupTicks && t <= p.swing.activeEnd) {
      const landed = p.swing.done.includes('boss');
      swordHits(world, p, p.swing, swingShape(p));
      if (p.swing.kind === 'rushFinish' && !landed && p.swing.done.includes('boss')) finishRush(world, p);
    }
  }
  if (p.state === 'charge' && t === toTicks(C.heavy.chargeTime)) {
    world.events.push({ type: 'fullyCharged', player: p.id, x: p.x, y: p.y });
  }
  if (p.state === 'heal' && t === toTicks(C.heal.duration)) {
    p.hp = Math.min(C.maxHp, p.hp + C.heal.amount);
    world.events.push({ type: 'healed', player: p.id, x: p.x, y: p.y });
  }
  if (p.state === 'revive' && t === toTicks(CONFIG.coop.revive.duration)) finishRevive(world, p);
  if (p.state === 'bow' && t === toTicks(C.bow.duration)) finishBow(world, p);
}

// The nearest fallen player within reach, or only the one with this id
export function fallenFriend(world, p, id) {
  return world.players
    .filter((q) => q !== p && q.state === 'dead' && (!id || q.id === id) && distance(p, q) <= CONFIG.coop.revive.reach)
    .sort((a, b) => distance(p, a) - distance(p, b))[0];
}

function finishRevive(world, p) {
  const { health, safe, hype } = CONFIG.coop.revive;
  const friend = fallenFriend(world, p, p.reviving);
  if (!friend) return;
  Object.assign(friend, { hp: health, stamina: C.stamina.max, safeTicks: toTicks(safe), buffer: null });
  setState(friend, 'move');
  addHype(world, p, hype);
  world.events.push({ type: 'revived', player: friend.id, by: p.id, x: friend.x, y: friend.y });
}

// Only pays with him there to be insulted by it.
function finishBow(world, p) {
  const { boss } = world;
  if (!boss || isBeaten(boss) || p.bowCooldown > 0 || distance(p, boss) > C.bow.reach) return;
  p.bowCooldown = toTicks(C.bow.cooldown);
  addDrama(world, C.bow.drama);
  offend(world, p, C.bow.offence);
  addHype(world, p, CONFIG.crowd.bow);
  world.events.push({ type: 'bowPaid', player: p.id, x: p.x, y: p.y, hype: CONFIG.crowd.bow });
}

function rollDirection(p, { move }) {
  const length = Math.hypot(move.x, move.y);
  if (length > 0) return { x: move.x / length, y: move.y / length };
  const sign = C.roll.neutralDirection === 'toward' ? 1 : -1;
  return { x: Math.cos(p.facing) * sign, y: Math.sin(p.facing) * sign };
}

const STILL = { x: 0, y: 0 };

function move(world, p, input) {
  const pace = (p.boost > 0 ? CONFIG.items.preworkout.walk : 1) *
    (inPuddle(world, p) ? CONFIG.boss.attacks.cans.puddle.slow : 1) * (p.burst ? CONFIG.kj.gel.walk : 1);
  const slick = inSlick(world, p); // wheee
  switch (p.state) {
    case 'roll': moveRoll(p); break;
    case 'move': walk(p, input.move, pace, slick); break;
    case 'charge': walk(p, input.move, C.heavy.chargeWalk * pace, slick); break;
    case 'heal': walk(p, input.move, C.heal.walk * pace, slick); break;
    case 'hurt':
    case 'dead': walk(p, STILL, 1, slick, 700); break;
    case 'rush': {
      const flying = p.stateTicks < p.swing.windupTicks;
      p.vx = flying ? p.swing.vx : 0;
      p.vy = flying ? p.swing.vy : 0;
      break;
    }
    case 'light':
    case 'counter':
    case 'heavy': {
      const lunging = p.stateTicks < p.swing.lungeTicks;
      const speed = lunging ? p.swing.lunge : 0;
      p.vx = Math.cos(p.facing) * speed;
      p.vy = Math.sin(p.facing) * speed;
      break;
    }
    default: walk(p, STILL, 1, slick);
  }
  p.x += p.vx * TICK;
  p.y += p.vy * TICK;
}

// Fast at the start, slow at the end. The factors average to 1, so the
// roll always covers exactly `distance`.
function moveRoll(p) {
  const progress = (p.stateTicks + 0.5) / ROLL_TICKS;
  const start = C.roll.startSpeedFactor;
  const factor = start + (2 - 2 * start) * progress;
  const speed = (C.roll.distance / (ROLL_TICKS * TICK)) * factor;
  p.vx = p.rollDir.x * speed;
  p.vy = p.rollDir.y * speed;
}

function walk(p, dir, speedFactor, slick, deceleration = C.deceleration) {
  const dx = dir.x * C.walkSpeed * speedFactor - p.vx;
  const dy = dir.y * C.walkSpeed * speedFactor - p.vy;
  const gap = Math.hypot(dx, dy);
  const { grip, brake } = CONFIG.cam.slick;
  const rate = dir.x || dir.y ? C.acceleration * (slick ? grip : 1) : deceleration * (slick ? brake : 1);
  const change = gap > 0 ? Math.min(1, (rate * TICK) / gap) : 0;
  p.vx += dx * change;
  p.vy += dy * change;
}
