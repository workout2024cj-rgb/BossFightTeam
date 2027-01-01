// Where Cameron's attacks will hit, from the same shapes the hits use (sim/cameron/shapes.js).

import { CONFIG } from '../config.js';
import { dangers, flexLanes, roomBox, shadows, spotLane, wallParts } from '../sim/cameron/shapes.js';
import { ORANGE, RED, tint } from './floor-paint.js';

const C = CONFIG.cam;
const A = C.attacks;
const { left, top, right, bottom } = CONFIG.arena;
const WHITE = [255, 255, 255];
const LIGHT = [255, 246, 214];
const GOLD = [255, 210, 90];
const SAFE = [150, 244, 255];
const INK = [14, 8, 20];
const spot = (x, y, radius) => ({ kind: 'circle', x, y, radius });
const noise = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const paintOf = (color) => (color === 'orange' ? ORANGE : RED);

export function paintCamMarkers(tools, world, clock) {
  const { area, ring, fill, stripes } = tools;
  const { cam, boss } = world;
  const a = boss.attack;
  for (const q of cam.slicks ?? []) coffee(tools, q, clock);
  for (const w of cam.walls ?? []) bubbles(tools, w, clock);

  // Of the eight pack, the other half is next. Under everything else, because it does not hurt yet.
  if (a?.name === 'flexline' && a.half + 1 < (a.halves ?? 2)) for (const s of flexLanes(boss, a.half + 1)) { fill(s, tint(RED, 0.13)); stripes(s, tint([255, 150, 160], 0.3), { every: 18, wide: 1, drift: Math.floor(clock * 12) }); }

  // Shapes that belong together get one common outline
  const groups = new Map();
  for (const d of dangers(world)) {
    // Until he throws him, the boy hangs over his head and does not know yet where he is going
    if (d.name === 'spotme' && a.phase === 'windup') d.shape = spotLane({ boss, cam: { boys: [] } });
    // What these count down from is not always the whole wind-up
    if (d.name === 'left' && d.left > 0) d.total = Math.min(d.total, A.left.flash);
    if (d.thrown && d.by === 'cameron' && a.phase !== 'windup') d.total = Math.min(d.total, A[d.name].every);
    const key = `${d.by}/${d.name}/${d.by === 'cameron' ? '' : d.id}`;
    if (groups.has(key)) groups.get(key).shapes.push(d.shape);
    else groups.set(key, { ...d, shapes: [d.shape] });
  }
  for (const d of groups.values()) {
    const progress = d.total > 0 ? Math.min(1, Math.max(0, 1 - d.left / d.total)) : 1;
    const look = { clock, left: d.left };
    if (d.name === 'fullflex') flex(tools, world, progress, d.left, clock);
    else if (d.name === 'photo') beat(tools, world, d, progress, clock);
    else if (d.name === 'left') half(tools, d.shapes[0], progress, d.left, clock);
    else if (d.thrown) { area(d.shapes, paintOf(d.color), progress, { ...look, faint: 0.72 }); for (const s of d.shapes) chevrons(tools, s, clock, paintOf(d.color)); } else area(d.shapes, paintOf(d.color), progress, look);
    EXTRA[d.name]?.(tools, world, d, progress, clock);
  }
  // Whatever is rolling or flying: the spot that hurts right now
  for (const s of cam.shots ?? []) if (s.state !== 'reflected') area(spot(s.x, s.y, s.radius), ORANGE, 0);

  if (a?.name === 'deadlift' && a.phase !== 'active') { // rings, like every other slam in this game
    const note = CONFIG.boss.attacks.note;
    const due = a.phase === 'windup' ? a.windup : A.deadlift.every ?? a.windup;
    for (let i = 0; i < 4; i++) { const r = ((clock * 90 + i * 60) % 240) + note.startRadius; ring(boss.x, boss.y, r, 2, tint(RED, 0.4 * (1 - r / 260))); }
    area(spot(boss.x, boss.y, note.startRadius + note.thickness / 2), RED, Math.min(1, a.time / due), { clock, left: due - a.time });
  }
  if (a?.name === 'left' && a.phase === 'show' && a.arrows?.[a.shown]) { // only a promise, so it is not red yet
    const s = halfOf(a.arrows[a.shown]);
    fill(s, tint([255, 120, 150], 0.2)); stripes(s, tint([255, 200, 210], 0.16), { every: 16, wide: 3, drift: Math.floor(clock * 30) });
  }
  if (a?.name === 'fullflex' && a.phase === 'gather') flex(tools, world, 0, 1, clock);
}

const halfOf = (side) => ({ left: box(left, top, 240, bottom), right: box(240, top, right, bottom), up: box(left, top, right, 154), down: box(left, 154, right, bottom) }[side]);
const box = (l, t, r, b) => ({ kind: 'box', x: (l + r) / 2, y: (t + b) / 2, halfWidth: (r - l) / 2, halfHeight: (b - t) / 2 });

// Small arrows that run along a lane, in the direction the thing will take
function chevrons({ dot }, s, clock, color) {
  if (s.kind !== 'lane') return;
  const [cos, sin] = [Math.cos(s.angle), Math.sin(s.angle)];
  const wide = Math.min(6, s.halfWidth - 2);
  for (let d = (clock * 70) % 26; d < s.length; d += 26) for (let k = -wide; k <= wide; k++) {
    const along = d - Math.abs(k) * 0.8;
    if (along > 0) dot(s.x + cos * along - sin * k - 1, s.y + sin * along + cos * k - 1, 2, tint(color === RED ? WHITE : LIGHT, 0.75));
  }
}

const EXTRA = {
  // Which way he spins
  twirl({ dot }, { boss }, { shapes: [s] }, progress, clock) {
    for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 22; i++) { const at = clock * 9 + (arm / 3) * Math.PI * 2 - i * 0.05; const r = s.radius - 5; dot(boss.x + Math.cos(at) * r - 1, boss.y + Math.sin(at) * r - 1, i < 4 ? 3 : 2, tint(LIGHT, 0.9 - i * 0.038)); }
  },
  // A cross-hair that tightens
  cancel({ dot, ring }, world, { shapes: [s] }, progress) {
    const r = s.radius + (1 - progress) * 30;
    ring(s.x, s.y, r, 1.5, tint(ORANGE, 0.35 + progress * 0.5));
    for (let i = 0; i < 4; i++) for (let k = 0; k < 9; k++) { const at = (i / 4) * Math.PI * 2 + progress * 2.2; dot(s.x + Math.cos(at) * (r + 4 - k) - 1, s.y + Math.sin(at) * (r + 4 - k) - 1, 2, tint(LIGHT, 0.9)); }
  },
  latte({ ring }, world, { shapes: [s] }, progress) { ring(s.x, s.y, s.radius * (2 - progress), 1.4, tint(RED, 0.3 + progress * 0.4)); },
  // Sound travels
  megaphone({ dot }, world, { shapes: [s], left: wait }, progress, clock) {
    const loud = wait <= 0;
    for (let n = 0; n < 7; n++) {
      const r = ((clock * (loud ? 260 : 70) + n * (s.range / 7)) % s.range);
      const steps = Math.ceil(r * s.halfAngle * 2);
      for (let i = 1; i < steps; i++) { const at = s.angle - s.halfAngle + (i / steps) * s.halfAngle * 2; dot(s.x + Math.cos(at) * r - 1, s.y + Math.sin(at) * r - 1, loud ? 2 : 1, tint(loud ? WHITE : [255, 200, 205], (loud ? 0.75 : 0.5) * (1 - r / s.range * 0.6))); }
    }
  },
  // Dots that run the way the beams are about to turn
  aura({ fill }, { boss }, { shapes, left: wait }, progress, clock) {
    const a = boss.attack;
    const turning = a.turning !== null && a.turning !== undefined && a.turning < (A.aura.warn ?? 0.5);
    const spin = (a.spin ?? 1) * (turning ? -1 : 1);
    const color = turning && Math.floor(clock * 10) % 2 ? WHITE : GOLD;
    for (const s of shapes) {
      if (wait <= 0) fill({ ...s, halfWidth: 2.5 }, tint([255, 250, 214], 0.9));
      for (const reach of [58, 110]) for (let i = 1; i < 8; i++) { const at = s.angle + spin * (i * (7.4 / reach) + ((clock * 1.2) % (7.4 / reach))); if (reach < s.length) fill(spot(s.x + Math.cos(at) * reach, s.y + Math.sin(at) * reach, 3.3 - i * 0.34), tint(color, 0.95 - i * 0.11)); }
    }
  },
  flexline({ fill }, world, { shapes, left: wait }) { if (wait <= 0) for (const s of shapes) fill({ ...s, halfWidth: 6 }, tint([255, 250, 214], 0.95)); },
  ride({ dot }, world, d, progress, clock) { for (const s of d.shapes) chevrons({ dot }, s, clock, RED); },
  charge({ dot }, world, d, progress, clock) { for (const s of d.shapes) chevrons({ dot }, s, clock * 1.6, RED); },
  spotme({ dot }, world, d, progress, clock) { for (const s of d.shapes) chevrons({ dot }, s, clock * 1.4, ORANGE); },
};

// The floor of one half goes off
function half({ area, stripes, fill }, s, progress, wait, clock) {
  area(s, RED, wait <= 0 ? 1 : 0, { clock, left: wait });
  if (wait > 0) fill({ ...s, halfWidth: s.halfWidth * progress, halfHeight: s.halfHeight * progress }, tint(RED, 0.5));
  stripes(s, tint(WHITE, 0.3), { grow: -2, every: 24, wide: 3, drift: Math.floor(clock * 60) });
}

// Everything is red. Behind each of the boys it is not.
function flex({ fill, stripes, ring, dot }, world, progress, wait, clock) {
  const { boss } = world;
  const room = roomBox();
  const now = wait <= 0;
  fill(room, tint(INK, 0.35));
  fill(room, tint(now ? GOLD : RED, now ? 0.75 : 0.34));
  if (!now) {
    stripes(room, tint(RED, 0.42), { every: 14, wide: 3, drift: Math.floor(clock * (16 + progress * 30)) });
    const reach = 460 * progress;
    fill(spot(boss.x, boss.y, reach), tint(RED, 0.58));
    ring(boss.x, boss.y, reach, 3, tint([255, 220, 150], 0.95));
  }
  const list = shadows(world);
  const pulse = 0.5 + 0.5 * Math.sin(clock * 9);
  for (const s of list) fill(s, tint(INK, 0.8), 3);
  for (const s of list) fill(s, tint(SAFE, 1), 2);
  for (const s of list) fill(s, 0);
  for (const s of list) {
    fill(s, tint([20, 30, 70], 0.34)); // it is a shadow, after all
    fill(s, tint(SAFE, 0.16 + pulse * 0.16), -2);
    chevrons({ dot }, s, clock * 0.6, RED);
  }
}

// One pose of the group photo. Nowhere to run, so it is all about when.
function beat({ fill, stripes, ring }, world, d, progress, clock) {
  const { boss } = world;
  const color = paintOf(d.color);
  const room = roomBox();
  fill(room, tint(color, 0.2));
  if (color === RED) stripes(room, tint(RED, 0.3), { every: 16, wide: 3, drift: Math.floor(clock * 24) });
  const reach = 460 * progress;
  fill(spot(boss.x, boss.y, reach), tint(color, 0.3));
  ring(boss.x, boss.y, reach, 3, tint(color === RED ? [255, 190, 200] : LIGHT, 0.9));
  for (const p of world.players) if (p.state !== 'dead') { // closes round you; when it is shut, it is now
    const r = 11 + d.left * 62;
    ring(p.x, p.y, r + 1, 4.5, tint(INK, 0.55));
    ring(p.x, p.y, r, 2.5, tint(d.left < 0.16 ? WHITE : color, 1));
    ring(p.x, p.y, 11, 1.5, tint(WHITE, 0.8));
  }
}

// A wall of opinions. Red where it stands, and a lit path that leads to the hole in it.
function bubbles({ area, fill, dot }, w, clock) {
  const parts = wallParts(w);
  const along = w.axis === 'x';
  const forward = Math.sign(along ? w.vx : w.vy) || 1;
  const far = 92;
  const from = along ? (forward > 0 ? w.x : w.x + w.w) : forward > 0 ? w.y : w.y + w.h;
  const ends = [Math.min(from, from + forward * far), Math.max(from, from + forward * far)];
  const path = along ? box(ends[0], w.gap.from, ends[1], w.gap.to) : box(w.gap.from, ends[0], w.gap.to, ends[1]);
  fill(path, tint(SAFE, 0.17));
  for (const edge of [w.gap.from, w.gap.to - 1]) for (let d = 0; d < far; d += 6) { const at = from + forward * d; dot(along ? at : edge, along ? edge : at, 2, tint(SAFE, 0.95 * (1 - d / far))); }
  const mid = (w.gap.from + w.gap.to) / 2;
  for (let n = 0; n < 3; n++) { const d = far - ((clock * 50 + n * 30) % far); for (let k = -7; k <= 7; k++) { const at = from + forward * (d + Math.abs(k) * 0.9); dot((along ? at : mid + k) - 1, (along ? mid + k : at) - 1, 2, tint(WHITE, 0.75 * (1 - d / far))); } }
  area(parts, RED, 0, { clock });
  for (const p of parts) fill(p, tint(RED, 0.4), -1);
}

// Iced coffee. Slippery, but it does not hurt: brown, with a shine that moves.
function coffee({ fill, ring, dot }, q, clock) {
  const grown = Math.min(1, 0.4 + (q.time ?? 1) * 4);
  const fade = Math.min(1, ((q.life ?? 6) - (q.time ?? 0)) / 0.9);
  if (fade <= 0) return;
  const r = q.radius * grown;
  const body = spot(q.x, q.y, r);
  fill(body, tint([44, 24, 14], 0.8 * fade), 1);
  for (let i = 0; i < 6; i++) { const at = noise(q.id + i * 3.1) * Math.PI * 2; fill(spot(q.x + Math.cos(at) * (r + 1), q.y + Math.sin(at) * (r + 1), 2 + noise(q.id * 2 + i) * 2.4), tint([122, 74, 42], 0.8 * fade)); }
  fill(body, tint([122, 74, 42], 0.86 * fade));
  fill(spot(q.x, q.y - 1, r - 3), tint([176, 118, 72], 0.8 * fade));
  // Milk that has not made up its mind
  for (let i = 0; i < 40; i++) { const at = i * 0.19 + q.id + clock * 0.25; const d = (i / 40) * (r - 5); dot(q.x + Math.cos(at) * d, q.y + Math.sin(at) * d, i % 3 ? 2 : 1, tint([243, 226, 196], 0.75 * fade)); }
  ring(q.x, q.y, r - 1.5, 1.2, tint([255, 236, 208], 0.55 * fade));
  const shine = ((clock * 0.5 + noise(q.id)) % 1.6) * r * 2.4 - r * 1.2;
  for (let y = -r + 3; y < r - 3; y++) { const x = shine - y * 0.6; if (x * x + y * y < (r - 4) ** 2) dot(q.x + x, q.y + y, 2, tint(WHITE, 0.55 * fade)); }
  for (let i = 0; i < 3; i++) { const at = noise(q.id + i * 9) * 6.3; const d = r * (0.3 + noise(q.id + i) * 0.35); const [x, y] = [q.x + Math.cos(at) * d, q.y + Math.sin(at) * d]; dot(x - 1, y - 1, 5, tint([60, 34, 20], 0.5 * fade)); dot(x, y - 1, 4, tint([214, 242, 255], 0.9 * fade)); dot(x, y - 1, 2, tint(WHITE, fade)); } // ice
}
