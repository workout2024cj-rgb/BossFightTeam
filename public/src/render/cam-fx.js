// What the effects of Cameron's fights share: what has just happened, lit letters, icons and beams.
// Only for drawing. Filled by the events (cam-effects.js), forgotten again within seconds.

import { CONFIG, TICK } from '../config.js';
import { drawText, textWidth } from './font.js';
import { OUTLINE, disc, makeCanvas, rect } from './pixels.js';
import { keep } from './scene-kit.js';

const { width, height } = CONFIG.screen;
export const { left: LEFT, top: TOP, right: RIGHT, bottom: BOTTOM } = CONFIG.arena;
export const GOLD = ['#ffffff', '#fff6d0', '#ffe08a', '#ffc23d'];

// `moments` are the big ones: { kind, x, y, time, life, ... }. `nod` is how hard the music hits right now.
export const now = { act: 1, nod: 0, x: width / 2, y: 120, moments: [] };
export function forget() { Object.assign(now, { act: 1, nod: 0, moments: [] }); }
export function remember(kind, e, life, more) {
  now.moments = now.moments.filter((m) => m.kind !== kind || m.many);
  now.moments.push({ kind, x: e.x ?? now.x, y: e.y ?? now.y, time: 0, life, ...more });
}
export const momentOf = (kind) => now.moments.find((m) => m.kind === kind);
export function stepMoments(world) {
  Object.assign(now, { act: world.cam.act ?? 1, x: world.boss.x, y: world.boss.y });
  for (const m of now.moments) m.time += TICK;
  now.moments = now.moments.filter((m) => m.time < m.life);
}

// Letters cast in metal: light from above, a dark edge all round
const METAL = { gold: ['#ffffff', '#fff3b8', '#ffd24a', '#ffb52e', '#d97e1c'], red: ['#ffffff', '#ffd0d4', '#ff6b7c', '#ff3048', '#b01230'], blue: ['#ffffff', '#dff6ff', '#8fe0ff', '#4fb4f5', '#2a78c8'] };
export const metalText = (text, scale, metal = 'gold') => keep(`metal/${text}/${scale}/${metal}`, () => {
  const w = textWidth(text, scale);
  const { canvas, ctx } = makeCanvas(w + 6, scale * 5 + 7);
  const edge = scale > 2 ? 2 : 1;
  for (let dx = -edge; dx <= edge; dx++) for (let dy = -edge; dy <= edge + 1; dy++) drawText(ctx, text, 3 + dx, 3 + dy, OUTLINE, { scale });
  const face = makeCanvas(w + 6, scale * 5 + 7);
  drawText(face.ctx, text, 3, 3, '#ffffff', { scale });
  face.ctx.globalCompositeOperation = 'source-atop';
  const rows = METAL[metal];
  for (let y = 0; y < scale * 5; y++) rect(face.ctx, 0, 3 + y, w + 6, 1, rows[Math.min(rows.length - 1, Math.floor((y / (scale * 5)) * rows.length))]);
  ctx.drawImage(face.canvas, 0, 0);
  return canvas;
});
export function drawMetal(ctx, text, x, y, scale, { metal, alpha = 1, grow = 1 } = {}) {
  const art = metalText(text, scale, metal);
  const [w, h] = [Math.round(art.width * grow), Math.round(art.height * grow)];
  ctx.globalAlpha = alpha;
  ctx.drawImage(art, Math.round(x - w / 2), Math.round(y - h / 2), w, h);
  ctx.globalAlpha = 1;
}

// Light that gets wider on its way. `paint` adds to whatever is below it.
export function beam(ctx, x1, y1, x2, y2, w1, w2, color, alpha) {
  const long = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [nx, ny] = [-(y2 - y1) / long, (x2 - x1) / long];
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1 + nx * w1, y1 + ny * w1); ctx.lineTo(x2 + nx * w2, y2 + ny * w2); ctx.lineTo(x2 - nx * w2, y2 - ny * w2); ctx.lineTo(x1 - nx * w1, y1 - ny * w1);
  ctx.fill();
  ctx.globalAlpha = 1;
}
export function glowing(ctx, paint) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  paint();
  ctx.restore();
}

// The same picture with one more edge around it
export function edged(art, color) {
  const { canvas, ctx } = makeCanvas(art.width + 2, art.height + 2);
  for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) ctx.drawImage(art, dx, dy);
  ctx.globalCompositeOperation = 'source-in';
  rect(ctx, 0, 0, canvas.width, canvas.height, color);
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(art, 1, 1);
  return canvas;
}

// 11 by 11: what he can cancel
const GRIDS = {
  light: ['.........##', '........###', '.......###.', '......###..', '.....###...', '#...###....', '##.###.....', '.####......', '..###......', '.##.##.....', '##...#.....'],
  heavy: ['...######..', '..########.', '..########.', '...######..', '.....##....', '.....##....', '.....##....', '.....##....', '.....##....', '.....##....', '....####...'],
  heal: ['....###....', '....###....', '.....#.....', '....###....', '...#...#...', '..#.....#..', '..#######..', '..#######..', '..#######..', '..#######..', '...#####...'],
};
const INKS = { light: '#dfe8ff', heavy: '#ffd36b', heal: '#ff9b3d' };
export const moveIcon = (move) => keep(`cam/move/${move}`, () => {
  const { canvas, ctx } = makeCanvas(13, 13);
  const rows = GRIDS[move] ?? GRIDS.light;
  for (const [grow, color] of [[1, OUTLINE], [0, INKS[move] ?? '#ffffff']]) rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') rect(ctx, x + 1 - grow, y + 1 - grow, 1 + grow * 2, 1 + grow * 2, color); }));
  return canvas;
});
// Not any more
export function crossOut(ctx, x, y, size) {
  for (const [grow, color] of [[1, OUTLINE], [0, '#ff3048']]) for (let i = 0; i < size; i++) { rect(ctx, x + i - grow, y + i - grow, 2 + grow * 2, 1 + grow * 2, color); rect(ctx, x + size - 1 - i - grow, y + i - grow, 2 + grow * 2, 1 + grow * 2, color); }
}

// Parry or dodge, as a tile to remember. `state`: hidden | dim | lit | done
export const stepTile = (step, state) => keep(`cam/step/${step}/${state}`, () => {
  const { canvas, ctx } = makeCanvas(26, 26);
  const parry = step === 'parry';
  const [base, high, low] = state === 'hidden' ? ['#3a3050', '#524670', '#282038'] : parry ? ['#ff9a28', '#ffc878', '#c9661a'] : ['#ff3048', '#ff8a98', '#b01230'];
  rect(ctx, 1, 0, 24, 26, OUTLINE); rect(ctx, 0, 1, 26, 24, OUTLINE);
  if (state === 'lit') { rect(ctx, 1, 1, 24, 24, '#ffffff'); rect(ctx, 3, 3, 20, 20, base); } else { rect(ctx, 2, 2, 22, 22, base); rect(ctx, 2, 2, 22, 2, high); rect(ctx, 2, 22, 22, 2, low); }
  if (state === 'hidden') drawText(ctx, '?', 14, 6, '#8a80ac', { scale: 3, align: 'center' });
  else for (const [grow, color] of [[1, parry ? '#8a3f0c' : '#7a0c24'], [0, '#ffffff']]) {
    const put = (x, y, w, h) => rect(ctx, x - grow, y - grow, w + grow * 2, h + grow * 2, color);
    if (parry) { put(7, 6, 12, 7); put(8, 13, 10, 3); put(9, 16, 8, 2); put(11, 18, 4, 2); if (!grow) { rect(ctx, 13, 7, 4, 6, '#ffe2b8'); rect(ctx, 12, 6, 1, 13, '#ffb35c'); } }
    else { put(5, 11, 8, 4); for (let i = 0; i < 7; i++) put(13 + i, 6 + i, 1, 14 - i * 2); }
  }
  if (state === 'done') { ctx.globalAlpha = 0.6; rect(ctx, 1, 1, 24, 24, '#14101c'); ctx.globalAlpha = 1; }
  return canvas;
});

// An arrow you can read from the back row. Points `side`: left | right | up | down
export const bigArrow = (side, lit) => keep(`cam/arrow/${side}/${lit}`, () => {
  const { canvas, ctx } = makeCanvas(46, 46);
  ctx.translate(23, 23);
  ctx.rotate({ right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[side] ?? 0);
  const body = (grow, color) => { rect(ctx, -18 - grow, -5 - grow, 20 + grow, 10 + grow * 2, color); for (let i = 0; i < 18 + grow; i++) rect(ctx, 1 + i, -17 - grow + i, 1, (17 + grow - i) * 2, color); };
  body(3, OUTLINE); body(2, lit ? '#ffffff' : '#7a0c24'); body(0, lit ? '#ff3048' : '#8f2c44');
  if (lit) { rect(ctx, -18, -5, 20, 3, '#ff8a98'); }
  return canvas;
});

export const soft = (ctx, x, y, r, color, alpha) => {
  const art = keep(`cam/soft/${r}/${color}`, () => {
    const made = makeCanvas(r * 2 + 1, r * 2 + 1);
    made.ctx.globalAlpha = 0.14;
    for (let i = 0; i < 7; i++) disc(made.ctx, r, r, Math.round(r * (1 - i / 7)), color);
    return made.canvas;
  });
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.drawImage(art, Math.round(x - r), Math.round(y - r));
  ctx.globalAlpha = 1;
};
export const screenSize = { width, height };
