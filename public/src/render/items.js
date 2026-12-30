// The three things that turn up on the floor, and what they look like in a pocket.

import { CONFIG } from '../config.js';
import { drawText, textWidth } from './font.js';
import { drawShadow } from './player-view.js';
import { OUTLINE, makeCanvas, rect } from './pixels.js';
import { drawTwinkle } from './props.js';

const BLINK = 2.5; // seconds of warning before it is gone

const PAINT = {
  // One slice, still hot
  pizza(ctx) {
    for (let i = 0; i < 13; i++) { const half = Math.round(7 - i * 0.52); rect(ctx, 8 - half - 1, 3 + i, half * 2 + 3, 2, OUTLINE); }
    for (let i = 0; i < 12; i++) { const half = Math.round(7 - i * 0.55); rect(ctx, 8 - half, 4 + i, half * 2 + 1, 1, i < 2 ? '#c97f3d' : '#ffc23d'); }
    rect(ctx, 1, 2, 15, 1, OUTLINE);
    rect(ctx, 1, 3, 15, 2, '#e09a4c'); rect(ctx, 2, 3, 13, 1, '#ffc98a');
    for (const [x, y] of [[5, 7], [10, 8], [7, 11]]) { rect(ctx, x, y, 3, 2, '#d8432f'); rect(ctx, x, y, 1, 1, '#ff8a6b'); }
    rect(ctx, 11, 11, 1, 4, '#ffe08a'); // a string of cheese with plans of its own
  },
  // A tub with a lightning bolt and no list of ingredients
  preworkout(ctx) {
    rect(ctx, 2, 4, 13, 13, OUTLINE); rect(ctx, 3, 1, 11, 4, OUTLINE);
    rect(ctx, 4, 2, 9, 2, '#5b5f78'); rect(ctx, 4, 2, 9, 1, '#a7abc4');
    rect(ctx, 3, 5, 11, 11, '#6a3df0'); rect(ctx, 3, 5, 2, 11, '#9c7bff'); rect(ctx, 12, 5, 2, 11, '#4a26b8');
    for (const [x, y, w] of [[9, 6, 2], [8, 7, 2], [7, 8, 2], [6, 9, 5], [8, 10, 2], [7, 11, 2], [6, 12, 2], [6, 13, 1]]) rect(ctx, x, y, w, 1, '#f2ff5a');
  },
  // One button, no brakes
  airhorn(ctx) {
    rect(ctx, 1, 6, 7, 11, OUTLINE); rect(ctx, 2, 7, 5, 9, '#e8394f'); rect(ctx, 2, 7, 1, 9, '#ff8a94'); rect(ctx, 2, 11, 5, 2, '#ffffff');
    rect(ctx, 3, 3, 4, 4, OUTLINE); rect(ctx, 4, 4, 2, 2, '#c9cede');
    for (let i = 0; i < 10; i++) rect(ctx, 6 + i, 4 - (i >> 1) - 1, 1, 5 + (i >> 1) * 2, OUTLINE);
    for (let i = 0; i < 9; i++) rect(ctx, 6 + i, 4 - (i >> 1), 1, 3 + (i >> 1) * 2, i > 7 ? '#ffffff' : '#ffd36b');
    rect(ctx, 14, 2, 1, 5, '#a8742a');
  },
};
const ART = {};
for (const [kind, paint] of Object.entries(PAINT)) {
  const { canvas, ctx } = makeCanvas(18, 18);
  paint(ctx);
  ART[kind] = canvas;
}
const NAMES = { pizza: 'Pizza', preworkout: 'Preworkout', airhorn: 'Airhorn' };

// Bobs in a ring of light, with its name above. Cool white, which no attack uses.
export function drawFloorItem(ctx, item, clock) {
  if (!item || !ART[item.kind]) return;
  const left = (item.life ?? Infinity) - (item.time ?? 0);
  if (left < BLINK && Math.floor(left * (left < 1 ? 12 : 6)) % 2) return;
  const x = Math.round(item.x);
  const y = Math.round(item.y);
  const grow = Math.min(1, (item.time ?? 1) * 4);
  for (let i = 0; i < 5; i++) {
    const h = Math.round((34 - i * 5) * grow);
    rect(ctx, x - 9 + i * 2, y - h, 19 - i * 4, h, 'rgba(190,240,255,0.09)');
  }
  const reach = 12 + Math.round(Math.sin(clock * 5) * 1.5);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + clock * 1.6;
    rect(ctx, Math.round(x + Math.cos(a) * reach), Math.round(y + 1 + Math.sin(a) * reach * 0.55), i % 7 ? 1 : 2, i % 7 ? 1 : 2, i % 4 ? '#bff2ff' : '#ffffff');
  }
  drawShadow(ctx, x, y - 1, 6);
  const drop = (1 - grow) * 26;
  const bob = Math.round(Math.sin(clock * 4) * 2);
  ctx.drawImage(ART[item.kind], x - 8, Math.round(y - 17 + bob - drop));
  const glint = (clock * 0.9) % 1;
  if (glint < 0.3) drawTwinkle(ctx, x + 5, y - 13 + bob, glint > 0.1 && glint < 0.2 ? 3 : 1, '#ffffff');
  if ((item.time ?? 0) < 2.5) {
    const name = NAMES[item.kind];
    rect(ctx, x - Math.ceil(textWidth(name) / 2) - 2, y - 31, textWidth(name) + 4, 8, 'rgba(12,10,20,0.8)');
    drawText(ctx, name, x, y - 29, '#ffffff', { align: 'center' });
  }
}

// The pocket in the corner: what is in it, the key that uses it, and how long the boost lasts
export function drawPocket(ctx, x, y, player, pulse) {
  const { item } = player;
  const boost = player.boost > 0 ? player.boost / (CONFIG.items?.preworkout?.duration ?? 6) : 0;
  const ready = Boolean(ART[item]);
  const lit = ready && Math.sin(pulse * 6) > 0;
  rect(ctx, x - 1, y - 1, 21, 23, '#0b0a12');
  rect(ctx, x, y, 19, 21, ready ? (lit ? '#ffffff' : '#9fdcf0') : '#3a3350');
  rect(ctx, x + 1, y + 1, 17, 19, ready ? '#24304a' : '#1c1828');
  if (ready) ctx.drawImage(ART[item], x + 1, y + 1);
  else for (const [dx, dy] of [[6, 7], [11, 7], [6, 12], [11, 12]]) rect(ctx, x + dx, y + dy, 2, 2, '#332c48');
  if (boost) rect(ctx, x + 1, y + 20 - Math.round(19 * Math.min(1, boost)), 3, Math.round(19 * Math.min(1, boost)), '#f2ff5a');
  if (!ready) return;
  rect(ctx, x + 12, y + 13, 8, 9, '#0b0a12');
  rect(ctx, x + 13, y + 14, 6, 7, '#ffffff');
  drawText(ctx, 'Q', x + 14, y + 15, '#1c1828');
}
