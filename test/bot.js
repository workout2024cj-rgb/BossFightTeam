// A simple player for full-fight tests. `skill` is the chance that it reacts to an attack.
import { CONFIG } from '../public/src/config.js';
import { bossSpeed } from '../public/src/sim/boss.js';
import { micArc } from '../public/src/sim/attacks.js';
import { angleTo, distance, touches } from '../public/src/sim/geometry.js';

const A = CONFIG.boss.attacks;

// The direction whose spot 24 px away is furthest from every circle, wall and Cameron.
function escape(world, p) {
  const { left, right, top, bottom } = CONFIG.arena;
  let best = 0;
  let bestRoom = -Infinity;
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const spot = { x: p.x + Math.cos(angle) * 24, y: p.y + Math.sin(angle) * 24 };
    const room = Math.min(spot.x - left + 10, right - spot.x + 10, spot.y - top + 10, bottom - spot.y + 10,
      distance(spot, world.boss), ...world.sandbags.map((k) => distance(spot, k)));
    if (room > bestRoom) [best, bestRoom] = [angle, room];
  }
  return best;
}

export function createBot(skill, rand) {
  const decisions = new WeakMap(); // one decision per threat
  const reacts = (threat, key = '') => {
    if (!decisions.has(threat)) decisions.set(threat, {});
    return (decisions.get(threat)[key] ??= rand() < skill);
  };
  let holdHeavy = 0;

  return (world) => {
    const p = world.players[0];
    const b = world.boss;
    const a = b.attack;
    const input = { move: { x: 0, y: 0 }, aim: { x: b.x, y: b.y }, press: [], hold: { heavy: holdHeavy-- > 0 } };
    const go = (angle, s = 1) => { input.move = { x: Math.cos(angle) * s, y: Math.sin(angle) * s }; };
    const act = (name) => { input.press.push(name); return input; };
    const gap = distance(p, b);
    const toBoss = angleTo(p, b);

    if (a?.name === 'mic' && a.phase === 'windup' && touches(micArc(b), p.x, p.y, 6)) {
      const left = (a.windup - a.time) / bossSpeed(b);
      if (left < 0.07 && a.parried !== a.index && reacts(a, `swing${a.index}`)) { a.parried = a.index; return act('parry'); }
      if (left < 0.4) return input;
    }
    for (const cat of world.cats) {
      if (cat.state === 'aim' && cat.time > CONFIG.cat.aim - 0.05 && distance(p, cat) < 40 && reacts(cat, cat.done)) return act('parry');
      if (cat.state === 'leap' && distance(p, cat) < 32 && distance(p, cat) > 18 && reacts(cat, 'leap')) return act('parry');
    }
    for (const ring of world.rings) {
      const until = (Math.hypot(p.x - ring.x, p.y - ring.y) - ring.radius) / A.note.ringSpeed;
      if (until > 0 && until < 0.1 && reacts(ring)) { go(angleTo(p, ring)); return act('roll'); }
    }
    if (a?.name === 'entrance') {
      const side = Math.sign(Math.sin(angleTo(b, p) - a.angle)) || 1;
      go(a.angle + (Math.PI / 2) * side);
      if (a.locked && a.phase === 'windup' && !a.rolled && reacts(a)) { a.rolled = true; return act('roll'); }
      return input;
    }
    const close = a?.name === 'note' && a.phase === 'windup' && (a.windup - a.time) / bossSpeed(b) < 0.06;
    if (close && gap < 40 && !a.rolled && reacts(a)) { a.rolled = true; go(toBoss); return act('roll'); }
    const bag = world.sandbags.find((k) => distance(p, k) < k.radius + 8);
    if (bag && reacts(bag)) { go(escape(world, p)); return input; }
    if (world.rings.length && p.state === 'move') return input;

    if (p.hp <= 45 && p.heals && (b.state === 'recover' && b.wait - b.time > 0.9 || b.state === 'kneel' && b.time > 1)) return act('heal');

    const open = b.state === 'kneel' || a?.name === 'bingus' || (b.state === 'recover' && b.wait - b.time > 0.3) ||
      (a?.name === 'sandbags' && a.phase === 'active');
    if (gap > 40) go(toBoss, open || gap > 75 ? 1 : 0);
    if (open && gap < 46 && p.state !== 'charge') {
      if (b.state === 'kneel' && b.criticalReady && p.stamina >= 30) { holdHeavy = 2; return act('heavy'); }
      if (p.stamina >= 40 && (p.state === 'move' || p.state === 'light')) return act('light');
    }
    return input;
  };
}
