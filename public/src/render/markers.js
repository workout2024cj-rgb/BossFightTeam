// Floor markers, painted with the same shapes the hits use. Orange can be parried, red has to
// be dodged. Red also has moving stripes, so the two never depend on colour alone.

import { CONFIG } from '../config.js';
import { entranceLane, micArc } from '../sim/attacks.js';
import { pounceLane } from '../sim/cats.js';
import { angleDiff } from '../sim/geometry.js';
import { swingShape } from '../sim/player.js';
import { pounceSpot } from '../sim/stages/wolf.js';
import { paintNewAttacks, paintPuddles } from './attack-markers.js';
import { ORANGE, RED, createFloorPaint, tint } from './floor-paint.js';
import { swingProgress, swingSide } from './player-view.js';
import { rect } from './pixels.js';
import { drawNote } from './props.js';

const { width, height } = CONFIG.screen;
const { left, top, right, bottom } = CONFIG.arena;
const A = CONFIG.boss.attacks;
const WHITE = [255, 255, 255];
const HOT = [255, 236, 190];
const LIGHT = [255, 246, 214];
const NIGHT = [12, 6, 30];
const BLOOD = [96, 4, 22];
const INK = [14, 8, 20];
const WHOLE_FLOOR = { kind: 'column', x: width / 2, halfWidth: width };
const LAST_CALL = 0.1; // seconds before the hit in which the edge turns white

// How much of a shape is filled when an attack is `progress` on its way
function partOf(s, progress) {
  if (s.kind === 'lane') return { ...s, length: s.length * progress };
  if (s.kind === 'arc') return { ...s, range: s.range * progress };
  return { ...s, radius: s.radius * progress };
}

export function createMarkers() {
  const paint = createFloorPaint();
  const scars = new Map(); // cracks that have run their course stay visible a little longer

  // Outline plus a fill that grows from the attacker. When it reaches the edge, it hits.
  // Several shapes together get one common outline.
  function area(shapes, color, progress, { clock = 0, left: seconds = 1, faint = 1 } = {}) {
    const list = Array.isArray(shapes) ? shapes : [shapes];
    const edge = seconds < LAST_CALL && progress < 1 ? HOT : color;
    for (const s of list) paint.fill(s, tint(INK, 0.6 * faint), 1);
    for (const s of list) paint.fill(s, tint(edge, faint));
    for (const s of list) paint.fill(s, tint(color, 0.2 * faint), -1.1);
    if (color === RED) for (const s of list) paint.stripes(s, tint(color, 0.38 * faint), { grow: -1.1, drift: Math.floor(clock * 16) });
    if (progress > 0) for (const s of list) paint.fill(partOf(s, Math.min(1, progress)), tint(color, 0.52 * faint), -1.1);
  }
  const tools = { ...paint, area, scars };

  // What an attack with a plain wind-up looks like at this moment
  const windup = (a) => (a.phase === 'active' ? [1, {}] : [a.time / a.windup, { left: a.windup - a.time }]);

  // The Monologue: inside the light is safe, everywhere else is the attack.
  function spotlight({ x, y, radius, time, windup: length }, clock) {
    const pool = { kind: 'circle', x, y, radius };
    const active = time >= length;
    const fade = Math.min(1, time / 0.3);
    if (active) {
      paint.fillOutside(pool, tint(BLOOD, 0.68));
      paint.stripes(WHOLE_FLOOR, tint(RED, 0.5), { every: 16, wide: 3, drift: Math.floor(clock * 14) });
    } else paint.fillOutside(pool, tint(NIGHT, 0.58 * fade));
    paint.fill(pool, tint(LIGHT, 0.95));
    paint.fill(pool, tint(LIGHT, 0.24), -2);
    // Closes in on the pool; when it arrives, the dark starts to hurt.
    if (active) paint.ring(x, y, radius + 1.5, 3, tint(RED, 0.95));
    else paint.ring(x, y, radius + 2 + (1 - time / length) * 80, 3, tint(RED, 0.85 * fade));
  }

  // Group Photo: the frame is safe, the rest of the room is the attack.
  function photo({ x, y, progress }, flashing, clock) {
    const { halfWidth, halfHeight } = A.photo;
    const frame = { kind: 'box', x, y, halfWidth, halfHeight };
    if (flashing) paint.fillOutside(frame, tint(RED, 0.62));
    else {
      // Red closes in on the frame; when it arrives, the camera goes off.
      const away = (1 - progress) * 170;
      paint.fillOutside(frame, tint(RED, 0.4));
      paint.fill({ ...frame, halfWidth: halfWidth + away, halfHeight: halfHeight + away }, tint(RED, 0.12));
      paint.stripes(WHOLE_FLOOR, tint(RED, 0.5), { every: 14, wide: 3, drift: Math.floor(clock * 18) });
    }
    paint.fill(frame, tint(WHITE, 0.6));
    for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
      paint.fill({ ...frame, x: x + dx * (halfWidth - 7), y: y + dy * (halfHeight - 6), halfWidth: 7, halfHeight: 6 }, tint(WHITE, 1));
    }
    paint.fill({ ...frame, halfWidth: halfWidth - 2, halfHeight: halfHeight - 2 }, 0);
    paint.fill({ ...frame, halfWidth: halfWidth - 2, halfHeight: halfHeight - 2 }, tint(LIGHT, 0.16));
  }

  // A sound wave: bright edges with a wobbling line between them
  function soundWave({ x, y, radius, thickness }, clock) {
    paint.ring(x, y, radius, thickness, tint(RED, 0.7));
    const bright = tint([255, 200, 200], 0.95);
    paint.ring(x, y, radius + thickness / 2 - 0.8, 1.6, bright);
    if (radius > thickness) paint.ring(x, y, radius - thickness / 2 + 0.8, 1.6, bright);
    const steps = Math.ceil(radius * 6);
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const r = radius + Math.sin(angle * 24 + clock * 20) * thickness * 0.25;
      paint.dot(x + Math.cos(angle) * r - 0.5, y + Math.sin(angle) * r - 0.5, 1, bright);
    }
  }

  function bossAreas(world, clock) {
    const { boss } = world;
    const a = boss?.attack;
    if (!a) return;
    if (world.frame && a.name === 'photo') photo(world.frame, a.phase === 'active', clock);
    const [progress, extra] = windup(a);
    if (a.name === 'pounce') area(pounceSpot(boss), RED, progress, { clock, ...extra });
    if (a.name === 'mic') area(micArc(boss), ORANGE, progress, extra);
    if (a.name === 'entrance') area(entranceLane(boss), RED, progress, { clock, ...extra });
    if (a.name === 'note') {
      // Ripples across the whole room: nowhere is out of reach.
      for (let i = 0; i < 4; i++) {
        const radius = ((clock * 90 + i * 60) % 240) + A.note.startRadius;
        paint.ring(boss.x, boss.y, radius, 2, tint(RED, 0.4 * (1 - radius / 260)));
      }
      const [time, length] = [a.time, a.phase === 'second' ? a.gap : a.windup];
      area({ kind: 'circle', x: boss.x, y: boss.y, radius: A.note.startRadius + A.note.thickness / 2 }, RED, time / length, { clock });
    }
  }

  return {
    // Everything that lies flat on the floor
    drawFloor(target, world, clock) {
      paint.clear();
      paintPuddles(tools, world, clock);
      if (world.spotlight) spotlight(world.spotlight, clock);
      bossAreas(world, clock);
      paintNewAttacks(tools, world, clock);
      const { warning } = A.sandbags;
      for (const bag of world.sandbags) area(bag, RED, bag.time / warning, { clock, left: warning - bag.time });
      for (const cat of world.cats) {
        if (cat.state === 'aim' && cat.length) area(pounceLane(cat), ORANGE, cat.time / CONFIG.cat.aim, { left: CONFIG.cat.aim - cat.time });
      }
      for (const ring of world.rings) soundWave(ring, clock);
      for (const p of world.players) if (['light', 'heavy', 'counter'].includes(p.state) && p.swing) slash(p);
      paint.show(target);
      if (world.fight === 'cameron') for (const ring of world.rings) rideNotes(target, ring);
      if (world.spotlight) dimHouse(target, world.spotlight);
    },
  };

  // Notes surf along the middle of the wave and fit inside its thickness.
  function rideNotes(target, ring) {
    const count = Math.max(4, Math.round(ring.radius / 9));
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + 0.3;
      const x = Math.round(ring.x + Math.cos(angle) * ring.radius);
      const y = Math.round(ring.y + Math.sin(angle) * ring.radius);
      if (x > left + 4 && x < right - 4 && y > top + 4 && y < bottom - 4) drawNote(target, x, y, '#ffffff', '#7a0f22');
    }
  }

  // House lights down, with the beam showing against the backdrop
  function dimHouse(target, light) {
    const fade = Math.min(1, light.time / 0.3);
    const dark = `rgba(8,4,20,${0.6 * fade})`;
    rect(target, 0, 0, width, top, dark);
    rect(target, 0, top, left, height - top, dark);
    rect(target, right, top, width - right, height - top, dark);
    const lampX = 240 + (light.x - 240) * 0.3;
    for (let y = 0; y < top; y++) {
      const t = y / light.y;
      const half = Math.round(4 + (light.radius - 4) * t);
      rect(target, Math.round(lampX + (light.x - lampX) * t) - half, y, half * 2, 1, `rgba(255,240,196,${0.2 * fade})`);
    }
  }

  // The trail behind the player's sword: thin where it began, bright at the blade
  function slash(p) {
    const progress = swingProgress(p);
    const fade = 1 - Math.max(0, p.stateTicks - p.swing.activeEnd) / 7;
    if (progress <= 0 || fade <= 0) return;
    const side = swingSide(p);
    const { halfAngle } = p.swing;
    const shape = swingShape(p);
    const color = p.state === 'counter' ? [140, 232, 255] : p.swing.damage >= 90 ? [255, 220, 120] : p.swing.heavy ? [255, 236, 200] : WHITE;
    paint.eachRow({ ...shape, kind: 'circle', radius: shape.range }, 0, (y, first, end) => {
      const dy = y + 0.5 - p.y;
      for (let x = first; x < end; x++) {
        const dx = x + 0.5 - p.x;
        const d = Math.sqrt(dx * dx + dy * dy) / shape.range;
        if (d < 0.45) continue;
        const along = (angleDiff(Math.atan2(dy, dx), p.facing) * side + halfAngle) / (halfAngle * 2);
        if (along < 0 || along > progress || d < 0.94 - along * 0.46) continue; // a crescent
        const tip = d > 0.9 || along > progress - 0.12;
        paint.put(x, y, tint(tip ? WHITE : color, Math.max(0, fade * (0.12 + 0.75 * along) * (tip ? 1.15 : 0.75))));
      }
    });
  }
}
