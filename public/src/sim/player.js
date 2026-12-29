import { CONFIG, TICK, toTicks } from '../config.js';

const C = CONFIG.player;
const ROLL_TICKS = toTicks(C.roll.duration);
const ROLL_INVINCIBLE_TICKS = toTicks(C.roll.invincible);
const REGEN_DELAY_TICKS = toTicks(C.stamina.regenDelay);
const BUFFER_TICKS = toTicks(CONFIG.input.buffer);

export function createPlayer(id, x, y) {
  return {
    id,
    x,
    y,
    vx: 0,
    vy: 0,
    facing: -Math.PI / 2,
    hp: C.maxHp,
    stamina: C.stamina.max,
    ticksSinceSpend: REGEN_DELAY_TICKS,
    state: 'move', // 'move' | 'roll'
    stateTicks: 0, // ticks spent in the current state
    rollDir: { x: 0, y: 0 },
    buffer: null, // { action, ticksLeft, refused }
  };
}

// Checked after a tick has run, so it covers exactly the roll's first 0.3 s.
export const isInvincible = (p) => p.state === 'roll' && p.stateTicks <= ROLL_INVINCIBLE_TICKS;

export function stepPlayer(p, input, emit) {
  if (p.state === 'roll' && p.stateTicks >= ROLL_TICKS) setState(p, 'move');

  // The newest press replaces an older one that is still waiting.
  for (const action of input.press) {
    p.buffer = { action, ticksLeft: BUFFER_TICKS, refused: false };
  }

  if (p.state === 'move') {
    if (input.aim) p.facing = Math.atan2(input.aim.y - p.y, input.aim.x - p.x);
    if (p.buffer) tryAction(p, input, emit);
  }

  p.ticksSinceSpend++;
  if (p.state === 'roll') moveRoll(p);
  else moveWalk(p, input);
  p.stateTicks++;
  keepInArena(p);

  if (p.ticksSinceSpend > REGEN_DELAY_TICKS) {
    p.stamina = Math.min(C.stamina.max, p.stamina + C.stamina.regenPerSecond * TICK);
  }
  if (p.buffer && --p.buffer.ticksLeft < 0) p.buffer = null;
}

function setState(p, state) {
  p.state = state;
  p.stateTicks = 0;
}

function tryAction(p, input, emit) {
  if (p.buffer.action === 'roll') {
    if (!spendStamina(p, C.roll.cost, emit)) return;
    p.rollDir = rollDirection(p, input);
    setState(p, 'roll');
    emit({ type: 'roll', player: p.id });
  }
  p.buffer = null;
}

function spendStamina(p, cost, emit) {
  if (p.stamina < cost) {
    // Stays buffered in case enough regenerates in time, but complains only once.
    if (!p.buffer.refused) emit({ type: 'noStamina', player: p.id });
    p.buffer.refused = true;
    return false;
  }
  p.stamina -= cost;
  p.ticksSinceSpend = 0;
  return true;
}

function rollDirection(p, { move }) {
  const length = Math.hypot(move.x, move.y);
  if (length > 0) return { x: move.x / length, y: move.y / length };
  const sign = C.roll.neutralDirection === 'toward' ? 1 : -1;
  return { x: Math.cos(p.facing) * sign, y: Math.sin(p.facing) * sign };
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
  p.x += p.vx * TICK;
  p.y += p.vy * TICK;
}

function moveWalk(p, { move }) {
  const targetX = move.x * C.walkSpeed;
  const targetY = move.y * C.walkSpeed;
  const dx = targetX - p.vx;
  const dy = targetY - p.vy;
  const gap = Math.hypot(dx, dy);
  const rate = move.x || move.y ? C.acceleration : C.deceleration;
  const change = gap > 0 ? Math.min(1, (rate * TICK) / gap) : 0;
  p.vx += dx * change;
  p.vy += dy * change;
  p.x += p.vx * TICK;
  p.y += p.vy * TICK;
}

function keepInArena(p) {
  const { left, top, right, bottom } = CONFIG.arena;
  p.x = Math.min(right - C.bodyRadius, Math.max(left + C.bodyRadius, p.x));
  p.y = Math.min(bottom - C.bodyRadius, Math.max(top + C.bodyRadius, p.y));
}
