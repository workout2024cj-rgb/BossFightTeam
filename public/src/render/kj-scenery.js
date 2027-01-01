// The parts of his arenas that take part in the fight: the cannons on the wall and the wall itself.

import { CONFIG, TICK } from '../config.js';
import { BALCONY, CANNONS, WEAK_WALL, drawRailing, masonry } from './kj-stages.js';
import { drawCannon } from './kj-props.js';
import { OUTLINE, disc, makeCanvas, rect } from './pixels.js';
import { chance, keep } from './scene-kit.js';

const { x: wx, y: wy, w: ww, h: wh } = WEAK_WALL;
const PLANK = ['#5f3a20', '#8a5a32', '#b98050'];

// 0 is whole, 3 nearly gone, 4 a hole. Every repair adds a plank and no skill.
function wallArt(level, repairs) {
  const { canvas, ctx } = makeCanvas(ww + 8, wh + 6);
  ctx.translate(4 - wx, 3 - wy);
  if (level === 4) {
    const edge = (y) => 5 + Math.round(chance(y >> 1, 3) * 5);
    for (let y = wy + 1; y < wy + wh; y++) { rect(ctx, wx + edge(y) - 1, y, ww - edge(y) - edge(y + 40) + 2, 1, OUTLINE); rect(ctx, wx + edge(y), y, ww - edge(y) - edge(y + 40), 1, y < wy + 5 ? '#0c0a18' : '#1a1630'); }
    for (const [x, w, c] of [[wx + 9, 8, '#8d7a78'], [wx + 19, 11, '#6f5f64'], [wx + 32, 9, '#a08d86'], [wx + 26, 6, '#8d7a78']]) { rect(ctx, x - 1, wy + wh - 5, w + 2, 6, OUTLINE); rect(ctx, x, wy + wh - 4, w, 4, c); rect(ctx, x, wy + wh - 4, w, 1, '#c9b8ae'); }
    return canvas;
  }
  if (repairs) masonry(ctx, wx, wy, wx + ww, wy + wh, ['#4e4650', '#7d6f72', '#a3928c'], { w: 9, h: 5, seed: repairs });
  for (let i = 0; i < Math.min(3, repairs); i++) { // nailed on, with feeling
    const y = wy + 3 + i * 5;
    const x = wx + 3 + ((i * 7) % 6);
    const w = 34 + ((i * 11) % 9);
    rect(ctx, x - 1, y - 1, w + 2, 6, OUTLINE); rect(ctx, x, y, w, 4, PLANK[1]); rect(ctx, x, y, w, 1, PLANK[2]); rect(ctx, x + 6, y + 2, w - 14, 1, PLANK[0]);
    for (const n of [2, w - 3]) rect(ctx, x + n, y + 1, 1, 1, '#dfe6ee');
  }
  for (let c = 0; c < level * 3 + 1; c++) { // cracks run up from where it is hit
    let x = wx + 8 + ((c * 17) % (ww - 14));
    let y = wy + wh - 1;
    for (let i = 0; i < 4 + level * 3 && y > wy; i++) { rect(ctx, x, y, 1, 2, '#1a1428'); if (level > 1) rect(ctx, x + 1, y, 1, 1, '#c9b8ae'); y -= 1 + (i % 2); x += chance(c, i) > 0.5 ? 1 : -1; }
  }
  for (let i = 0; i < level * 2; i++) { const x = wx + 5 + Math.floor(chance(i, 8) * (ww - 12)); const y = wy + 4 + Math.floor(chance(i, 9) * (wh - 8)); rect(ctx, x, y, 5, 4, '#1a1428'); rect(ctx, x, y + 3, 5, 1, '#c9b8ae'); }
  return canvas;
}

export function createScenery() {
  const kicks = CANNONS.map(() => 9); // seconds since each of them went off
  let shudder = 0;

  return {
    handle(event) {
      if (event.type === 'cannonFire' && event.index !== undefined) kicks[event.index] = 0;
      if (event.type === 'wallHit') shudder = 0.25;
    },
    step() {
      kicks.forEach((k, i) => { kicks[i] = k + TICK; });
      shudder = Math.max(0, shudder - TICK);
    },

    // Behind everyone
    drawBack(ctx, world, clock) {
      const { kj, boss } = world;
      if (!kj?.wall) return;
      const { hp, maxHp, broken } = kj.wall;
      const level = broken ? 4 : Math.min(3, Math.floor((1 - hp / maxHp) * 4));
      const repairs = Math.max(0, (boss.falls ?? 0) - (boss.perched ? 0 : 1));
      const dx = shudder > 0 ? Math.round(Math.sin(shudder * 90)) : 0;
      ctx.drawImage(keep(`wall/${level}/${Math.min(3, repairs)}`, () => wallArt(level, repairs)), wx - 4 + dx, wy - 3);
      if (boss.perched && !broken) hitHere(ctx, clock);
      CANNONS.forEach((x, i) => {
        const loaded = kj.cannons.find((c) => c.index === i);
        const since = kicks[i];
        drawCannon(ctx, x, 21, { angle: loaded?.angle ?? Math.PI / 2, heat: loaded ? Math.max(0.05, Math.min(1, loaded.time / loaded.windup)) : 0, kick: Math.max(0, 1 - since / 0.4), clock });
        if (since > 0.1 && since < 1.3) for (let k = 0; k < 3; k++) { const t = since - k * 0.18; if (t > 0) { ctx.globalAlpha = Math.max(0, 0.5 - t * 0.4); disc(ctx, Math.round(x + Math.sin(t * 6 + k) * 3), Math.round(30 - t * 26), 2 + Math.round(t * 3), '#d8dbe8'); } }
        ctx.globalAlpha = 1;
      });
    },
    // The railing stands in front of him.
    drawFront(ctx, { boss }) { if (boss.perched && boss.y <= BALCONY + 1) drawRailing(ctx); },
  };
}

// Two small arrows, until everybody knows
function hitHere(ctx, clock) {
  const bob = Math.round(Math.sin(clock * 6) * 1.5);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const x = s < 0 ? wx - 9 - bob + i : wx + ww + 8 + bob - i;
    rect(ctx, x, wy + 10 - (4 - i), 1, (4 - i) * 2 + 1, OUTLINE); if (i < 3) rect(ctx, x, wy + 10 - (3 - i), 1, (3 - i) * 2 + 1, '#ffd36b');
  }
}
// Everyone but Christian
export const isGuest = (fight) => isKj(fight) || Boolean(CONFIG.fights[fight].mi || CONFIG.fights[fight].cam);
export const isKj = (fight) => Boolean(CONFIG.fights[fight].kj);
