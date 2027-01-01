// Shapes used for hits. The renderer paints floor markers with `depth`, which
// describes the same area as `touches`, so a marker can't disagree with its hit.
//
//   circle { x, y, radius }
//   ring   { x, y, radius, thickness }
//   arc    { x, y, range, angle, halfAngle }
//   lane   { x, y, angle, length, halfWidth }   a line with round ends
//   outside { x, y, halfWidth, halfHeight }     everywhere except this box
//   box    { x, y, halfWidth, halfHeight }      only this box, x and y are its middle

import { CONFIG } from '../config.js';

export const angleDiff = (a, b) => {
  const d = (a - b) % (Math.PI * 2);
  return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d;
};
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const angleTo = (from, to) => Math.atan2(to.y - from.y, to.x - from.x);
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function laneDistance(s, x, y) {
  const cos = Math.cos(s.angle);
  const sin = Math.sin(s.angle);
  const along = clamp((x - s.x) * cos + (y - s.y) * sin, 0, s.length);
  return { along, off: Math.hypot(x - s.x - cos * along, y - s.y - sin * along) };
}

// Does a circle of radius r at (x, y) touch the shape?
export function touches(s, x, y, r) {
  const d = Math.hypot(x - s.x, y - s.y);
  switch (s.kind) {
    case 'circle': return d <= s.radius + r;
    case 'ring': return Math.abs(d - s.radius) <= s.thickness / 2 + r;
    case 'arc':
      if (d > s.range + r) return false;
      return d <= r || Math.abs(angleDiff(Math.atan2(y - s.y, x - s.x), s.angle)) <= s.halfAngle + Math.asin(r / d);
    case 'lane': return laneDistance(s, x, y).off <= s.halfWidth + r;
    case 'outside': return Math.abs(x - s.x) > s.halfWidth || Math.abs(y - s.y) > s.halfHeight; // the feet decide
    case 'box': return Math.abs(x - s.x) <= s.halfWidth + r && Math.abs(y - s.y) <= s.halfHeight + r;
  }
  return false;
}

// -1 outside the shape, otherwise 0 (where the attack begins) to 1 (its far end).
export function depth(s, x, y) {
  if (!touches(s, x, y, 0)) return -1;
  const d = Math.hypot(x - s.x, y - s.y);
  if (s.kind === 'arc') return d / s.range;
  if (s.kind === 'circle') return d / s.radius;
  if (s.kind === 'lane') return laneDistance(s, x, y).along / (s.length || 1);
  return 0;
}

export function keepInArena(body, radius) {
  const { left, top, right, bottom } = CONFIG.arena;
  body.x = clamp(body.x, left + radius, right - radius);
  body.y = clamp(body.y, top + radius, bottom - radius);
}

// Distance from a body to the wall it would hit when moving at `angle`.
export function wallDistance(body, angle, radius) {
  const { left, top, right, bottom } = CONFIG.arena;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const tx = cos > 1e-6 ? (right - radius - body.x) / cos : cos < -1e-6 ? (left + radius - body.x) / cos : Infinity;
  const ty = sin > 1e-6 ? (bottom - radius - body.y) / sin : sin < -1e-6 ? (top + radius - body.y) / sin : Infinity;
  return Math.max(0, Math.min(tx, ty));
}
