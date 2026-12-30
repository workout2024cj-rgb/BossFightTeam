// Balls that really roll: a small globe is turned, lit and kept as pictures, a few steps per turn.

import { BALLS } from './kj-props.js';
import { OUTLINE, makeCanvas, rect } from './pixels.js';
import { mix } from './scene-kit.js';

const TURNS = 12;
const WAYS = 8; // directions it can roll in, over half a circle
const TWO_PI = Math.PI * 2;
const kept = new Map();

// `skin(along, around)` colours the globe: from pole to pole (-1 to 1) and once round it (0 to 1)
function globe(r, way, turn, skin) {
  const size = r * 2 + 3;
  const { canvas, ctx } = makeCanvas(size, size);
  const [dx, dy] = [Math.cos(way), Math.sin(way)];
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
    const d = Math.hypot(x, y);
    if (d > r + 0.4) continue;
    if (d > r - 0.6) { rect(ctx, x + r + 1, y + r + 1, 1, 1, OUTLINE); continue; }
    const [nx, ny] = [x / r, y / r];
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const ahead = nx * dx + ny * dy;
    const pole = -nx * dy + ny * dx;
    const around = (Math.atan2(ahead * cos - nz * sin, ahead * sin + nz * cos) / TWO_PI + 1) % 1;
    const light = -nx * 0.55 - ny * 0.65 + nz * 0.5 + ((x + y) % 2 ? 0.05 : -0.05);
    const color = skin(pole, around);
    rect(ctx, x + r + 1, y + r + 1, 1, 1, light > 0.88 ? mix(color, '#ffffff', 0.6) : light < -0.12 ? mix(color, '#1a1030', 0.42) : light < 0.2 ? mix(color, '#1a1030', 0.18) : color);
  }
  return canvas;
}

function draw(ctx, name, r, x, y, way, turn, skin) {
  const flat = ((way % Math.PI) + Math.PI) % Math.PI; // rolling back is the same picture, turned the other way
  const w = Math.round((flat / Math.PI) * WAYS) % WAYS;
  const backwards = Math.abs(Math.cos(way - (w / WAYS) * Math.PI) + 1) < 1 ? -1 : 1;
  const t = ((Math.floor((turn * backwards / TWO_PI) * TURNS) % TURNS) + TURNS) % TURNS;
  const key = `${name}/${r}/${w}/${t}`;
  if (!kept.has(key)) kept.set(key, globe(r, (w / WAYS) * Math.PI, (t / TURNS) * TWO_PI, skin));
  const art = kept.get(key);
  ctx.drawImage(art, Math.round(x) - r - 1, Math.round(y) - r - 1);
}

const striped = (color) => (pole, around) => (Math.abs(pole) < 0.2 || Math.abs(pole) > 0.86 ? '#ffffff' : Math.abs(pole) < 0.34 && around % 0.25 < 0.05 ? '#ffffff' : color);
const SKINS = BALLS.map(striped);
const PANELS = ['#e5364a', '#fff2dc', '#2f6fe0', '#fff2dc', '#ffc62e', '#fff2dc'];
const circus = (pole, around) => (Math.abs(pole) > 0.88 ? '#ffc62e' : Math.abs(pole) < 0.09 ? '#7a1f36' : PANELS[Math.floor(around * 6) % 6]);

export const drawRollingBall = (ctx, x, y, i, r, way, turn) => draw(ctx, `ball${i % 5}`, r, x, y, way, turn, SKINS[i % 5]);
export const RIDE_RADIUS = 17;
export const drawRideBall = (ctx, x, y, way, turn) => draw(ctx, 'ride', RIDE_RADIUS, x, y, way, turn, circus);
