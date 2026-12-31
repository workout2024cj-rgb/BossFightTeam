// Floor markers of Mi-Cuh's attacks, from the same shapes the hits use.

import { CONFIG } from '../config.js';
import { dueOf } from '../sim/micah/couple.js';
import { beamLine, dashLane, kickArc, landing, leashLine, purseSpot, roseSpot, sparkLane, spinSpot, stepSpot, swipeArc, throwLane } from '../sim/micah/shapes.js';
import { angleTo, distance } from '../sim/geometry.js';
import { ORANGE, RED, tint } from './floor-paint.js';

const M = CONFIG.mi;
const A = M.attacks;
const HOT = [255, 150, 60];
const SHIELD = [140, 210, 255];
const spot = ({ x, y }, radius) => ({ kind: 'circle', x, y, radius });
const { startRadius, thickness } = CONFIG.boss.attacks.note;

export function paintMiMarkers(tools, world, clock) {
  const { area, ring, fill, stripes } = tools;
  const { mi, boss } = world;
  if (!mi) return;
  for (const s of mi.sparks) {
    const left = M.spark.life - s.time;
    const lane = sparkLane(s);
    fill(lane, tint([60, 16, 10], 0.5), 1);
    fill(lane, tint(HOT, Math.min(1, left) * (0.42 + Math.sin(clock * 22 + s.id) * 0.1)));
    stripes(lane, tint([255, 236, 170], Math.min(1, left) * 0.85), { every: 7, wide: 2, drift: Math.floor(clock * 30) });
    area(lane, RED, 0, { clock, faint: Math.min(1, left) * 0.75 });
  }
  for (const rose of mi.roses) if (rose.bomb) { const all = M.roses.air + M.roses.fuse; area(roseSpot(rose), RED, rose.time / all, { clock, left: all - rose.time }); }
  for (const s of mi.shots) if (s.state === 'out') area(spot(s, s.radius), M.shots[s.kind].parryable ? ORANGE : RED, 0);

  const a = boss.attack;
  if (!a) return;
  const active = a.phase === 'active';
  const [progress, extra] = active ? [1, {}] : [Math.min(1, a.time / a.windup), { left: a.windup - a.time }];
  const red = { clock, ...extra };
  const next = (every) => { const due = a.phase === 'windup' ? a.windup : every; return [Math.min(1, a.time / due), { left: due - a.time }]; };

  if (a.name === 'backkick') area(kickArc(boss), ORANGE, progress, extra);
  if (['stampede', 'grind', 'glide'].includes(a.name)) area(dashLane(boss), RED, progress, red);
  if (a.name === 'kickflip') area(dashLane(boss), ORANGE, progress, extra);
  if (['heehaw', 'tap'].includes(a.name) && a.call === 'haw') area(spot(boss, startRadius + thickness / 2), RED, progress, red);
  if (a.name === 'bales' && a.thrown < a.count) area(throwLane(boss, a.angle, 'bale'), ORANGE, ...next(A.bales.every));
  if (a.name === 'shoes' && a.thrown < a.count) area(throwLane(mi.gf, a.angle, 'shoe'), ORANGE, ...next(A.shoes.every));
  if (a.name === 'sit') { // what he can block
    const shield = { kind: 'arc', x: boss.x, y: boss.y, range: 40, angle: a.angle, halfAngle: A.sit.guard };
    fill(shield, tint(SHIELD, 0.3)); stripes(shield, tint(SHIELD, 0.6), { every: 9, wide: 1 });
  }
  if (a.name === 'ollie') area(landing(boss), RED, progress, red);
  if (a.name === 'fetch') {
    const { halfWidth } = A.fetch;
    if (a.way === 'hang') area({ kind: 'lane', x: boss.x, y: boss.y, angle: angleTo(boss, mi.gf), length: Math.max(0, distance(boss, mi.gf) - 20), halfWidth }, ORANGE, a.time / A.fetch.wait, { left: A.fetch.wait - a.time });
    else area(dashLane(boss), ORANGE, progress, extra);
  }
  if (a.name === 'leash') {
    for (const r of [0.5, 1]) ring(mi.gf.x, mi.gf.y, M.leashLength * r, 1.4, tint(RED, active ? 0.3 : 0.25 + progress * 0.4));
    area([leashLine(boss, mi.gf), spot(boss, A.leash.body)], RED, progress, red);
    // Which way it goes round
    for (let i = 1; i < 9; i++) { const at = a.at + a.spin * (i * 0.16 + ((clock * 1.4) % 0.16)); fill(spot({ x: mi.gf.x + Math.cos(at) * M.leashLength, y: mi.gf.y + Math.sin(at) * M.leashLength }, 3.4 - i * 0.3), tint(RED, 0.95 - i * 0.1)); }
  }
  if (a.name === 'both') {
    const due = dueOf(a);
    if (a.time < due.him + A.both.active) area(swipeArc(boss), ORANGE, a.time / due.him, { left: due.him - a.time });
    if (a.time < due.her) area(purseSpot(boss), RED, a.time / due.her, { clock, left: due.her - a.time });
  }
  if (a.name === 'phrase' && a.phase !== 'show') area(stepSpot(boss), a.steps[a.index] === 'parry' ? ORANGE : RED, progress, red);
  if (a.name === 'beam') {
    const line = beamLine(boss);
    area(line, ORANGE, progress, extra);
    if (active) { fill({ ...line, halfWidth: 3 }, tint([255, 250, 214], 0.95)); return; }
    for (let i = 1; i < 10; i++) { const at = a.angle + a.spin * (i * 0.13 + ((clock * 1.6) % 0.13)); fill(spot({ x: boss.x + Math.cos(at) * 62, y: boss.y + Math.sin(at) * 62 }, 3.4 - i * 0.28), tint(ORANGE, 0.95 - i * 0.09)); }
  }
  if (a.name === 'pirouette') {
    area(spinSpot(boss), RED, progress, red);
    for (let i = 0; i < 5; i++) { const r = 190 - ((clock * (active ? 150 : 70) + i * 38) % 190); if (r > 30) ring(boss.x, boss.y, r, 1.4, tint([255, 170, 220], active ? 0.5 : 0.25)); }
  }
}
