// Floor markers of KJ Lark's attacks, from the same shapes the hits use.

import { CONFIG } from '../config.js';
import { blastSpot, cannonLane, keyStrip, kickArc, rideLane, sharkLane, stabLane, stompSpot, sweepArc, tackleLane, throwLane } from '../sim/kj/shapes.js';
import { ORANGE, RED, tint } from './floor-paint.js';

const K = CONFIG.kj;
const spot = ({ x, y }, radius) => ({ kind: 'circle', x, y, radius });

// The next of several: the first after a wind-up, the others in a steady beat
const nextOf = (a, every) => { const due = a.phase === 'windup' ? a.windup : every; return [Math.min(1, a.time / due), { left: due - a.time }]; };

// One strip of the floor, lit like the key it is
function key({ area, fill }, k, clock) {
  if (k.time < -0.5) return;
  const strip = keyStrip(k);
  const column = { kind: 'column', x: strip.x, halfWidth: strip.halfWidth };
  if (k.time < 0) return fill(column, tint(RED, 0.1 + (k.time + 0.5) * 0.24), -2);
  const p = k.time / k.warning;
  fill({ ...column, halfWidth: strip.halfWidth - 4 }, tint([255, 255, 255], 0.08 + p * p * 0.26));
  area(column, RED, 0, { clock, left: k.warning - k.time, faint: 0.55 + p * 0.45 });
  fill({ kind: 'box', x: strip.x, y: CONFIG.arena.top, halfWidth: strip.halfWidth - 1, halfHeight: (CONFIG.arena.bottom - CONFIG.arena.top) * p }, tint(RED, 0.42));
}

export function paintKjMarkers(tools, world, clock) {
  const { area, ring } = tools;
  const { kj, boss } = world;
  if (!kj) return;
  for (const k of kj.keys) key(tools, k, clock);
  for (const g of kj.grenades) { const all = g.air + g.fuse; area(blastSpot(g), RED, g.time / all, { clock, left: all - g.time }); }
  for (const c of kj.cannons) area(cannonLane(c), ORANGE, c.time / c.windup, { left: c.windup - c.time, faint: 0.6 + 0.4 * (c.time / c.windup) });
  for (const m of kj.minions) if (m.state === 'aim') area(stabLane(m), ORANGE, m.time / K.minion.aim, { left: K.minion.aim - m.time });
  for (const s of kj.shots) if (s.state === 'out') area(spot(s, s.radius), ORANGE, 0);
  const { shark } = kj;
  if (shark?.state === 'warn') { const w = boss.attack?.windup ?? K.attacks.shark.windup; area(sharkLane(shark), RED, shark.time / w, { clock, left: w - shark.time }); }
  if (shark?.state === 'charge' && !shark.whacked) area(sharkLane({ ...shark, from: shark, length: shark.left }), RED, 1, { clock });

  const a = boss.attack;
  if (!a) return;
  const A = K.attacks[a.name];
  const active = a.phase === 'active';
  const [progress, extra] = active ? [1, {}] : [Math.min(1, a.time / a.windup), { left: a.windup - a.time }];
  if (a.name === 'kick') area(a.punt ? throwLane(boss, K.shots.cannonball.radius) : kickArc(boss), ORANGE, progress, extra);
  if (a.name === 'stomp') { area(stompSpot(boss), RED, progress, { clock, ...extra }); ring(boss.x, boss.y, stompSpot(boss).radius * progress, 2, tint(RED, 0.9)); }
  if (a.name === 'sweep') area(sweepArc(boss), RED, progress, { clock, ...extra });
  if (['throw', 'five'].includes(a.name) && a.thrown < a.count) area(throwLane(boss), ORANGE, ...nextOf(a, A.every));
  if (a.name === 'rifle' && a.fired < a.count) area(throwLane(boss, K.shots.gel.radius), ORANGE, ...nextOf(a, A.every));
  if (a.name === 'ride') area(rideLane(boss), RED, progress, { clock, ...extra });
  if (a.name === 'tackle') area(tackleLane(boss), ORANGE, progress, extra);
  if (a.name === 'pushups' && a.index < a.count) {
    const { startRadius, thickness } = CONFIG.boss.attacks.note;
    area(spot(boss, startRadius + thickness / 2), RED, a.time / a.windup, { clock, left: a.windup - a.time });
  }
}
