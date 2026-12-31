// The small life of Mi-Cuh's four places. Same layers as ambience.js: walls under the fight, air above it.

import { CONFIG } from '../config.js';
import { light } from './kj-ambience.js';
import { OUTLINE, disc, limb, rect } from './pixels.js';
import { chance } from './scene-kit.js';

const { width } = CONFIG.screen;
const { left, top, bottom } = CONFIG.arena;

export const MI_WALLS = {
  // A weather vane, a chicken with nowhere to be, and clouds
  donkey(ctx, t) {
    limb(ctx, 404, 12, 404, 1, 1, OUTLINE); const w = Math.round(Math.cos(t * 0.7) * 7); limb(ctx, 404 - w, 3, 404 + w, 3, 1, '#ffcf5a'); disc(ctx, 404 + w, 3, 1, '#ffcf5a');
    const step = (t * 9) % 104;
    const hx = Math.round(step < 52 ? 158 + step : 262 - step);
    const peck = t % 2 < 0.35 ? 2 : 0;
    const dir = step < 52 ? 1 : -1;
    disc(ctx, hx, 8, 4, OUTLINE); disc(ctx, hx, 8, 3, '#fffaf0'); disc(ctx, hx + dir * 4, 4 + peck, 2, OUTLINE); rect(ctx, hx + dir * 4 - 1, 3 + peck, 2, 2, '#fffaf0'); rect(ctx, hx + dir * 4, 1 + peck, 1, 1, '#e5263c'); rect(ctx, hx + dir * 6, 4 + peck, 2, 1, '#ff9a28'); rect(ctx, hx - 1, 12, 1, 2, '#ff9a28');
    for (let i = 0; i < 3; i++) { const cx = ((t * (3 + i) + i * 170) % 560) - 40; if (cx > 40 && cx < 430) continue; rect(ctx, Math.round(cx), 14 + i * 5, 26, 3, 'rgba(240,236,224,0.5)'); }
  },
  // The city turns its lights on, birds go home
  wheel(ctx, t) {
    for (let i = 0; i < 26; i++) if (Math.sin(t * 0.6 + i * 2.3) > 0.1) rect(ctx, 6 + ((i * 53) % 470), 30 + ((i * 7) % 8), 1, 2, '#ffd98a');
    for (let i = 0; i < 4; i++) { const x = Math.round((t * 11 + i * 15) % 560) - 40; const y = 10 + (i % 2) * 4 + Math.round(Math.sin(t + i) * 2); const f = Math.sin(t * 8 + i) > 0 ? 1 : -1; rect(ctx, x, y, 1, 1, '#2c1836'); rect(ctx, x - 2, y - f, 2, 1, '#2c1836'); rect(ctx, x + 1, y - f, 2, 1, '#2c1836'); }
  },
  // Fairy lights and candles
  couple(ctx, t) {
    for (let i = 0; i <= 44; i++) { const x = 6 + i * 10.6; const y = 14 + Math.round(Math.abs(Math.sin(i * 0.36)) * 7); rect(ctx, Math.round(x), y - 1, 1, 1, '#0f0c1e'); const on = Math.sin(t * 2.4 + i * 1.7) > -0.5; rect(ctx, Math.round(x) - 1, y, 3, 3, on ? ['#ffe08a', '#ff9fcb', '#8ff0ff'][i % 3] : '#4a4266'); }
    for (const [x, y] of [[9, 90], [9, 158], [469, 90], [469, 158]]) light(ctx, x, y, 20, 16, '#ffb35c', 0.5 + Math.sin(t * 9 + x + y) * 0.12);
    for (const post of CONFIG.mi.posts) light(ctx, post.x, post.y - 6, 58, 40, '#ffd08a', 0.34);
  },
  // Spotlights that look for him, and the lights at his feet
  recital(ctx, t) {
    for (let i = 0; i < 17; i++) light(ctx, 24 + i * 27, bottom, 15, 12, '#ffe6a8', 0.55 + Math.sin(t * 3 + i) * 0.1);
    for (const s of [-1, 1]) light(ctx, 240 + s * 110 + Math.sin(t * 0.8 + s) * 44, 150 + Math.cos(t * 0.6 + s) * 34, 56, 26, s < 0 ? '#ffb0dc' : '#a8c8ff', 0.4);
  },
};

export const MI_AIR = {
  donkey(ctx, t) { // chaff and one fly that will not leave
    for (let i = 0; i < 18; i++) rect(ctx, Math.round(left + ((chance(i) * 448 + t * (8 + (i % 4) * 3)) % 448)), Math.round(top + chance(i, 2) * 176 + Math.sin(t * 1.3 + i) * 6), 2, 1, 'rgba(240,208,120,0.55)');
    rect(ctx, Math.round(240 + Math.sin(t * 1.7) * 120 + Math.sin(t * 9) * 6), Math.round(130 + Math.cos(t * 2.3) * 50 + Math.cos(t * 11) * 5), 1, 1, '#1c1420');
  },
  wheel(ctx, t) { for (let i = 0; i < 20; i++) { const p = (t * 0.08 + chance(i)) % 1; rect(ctx, Math.round(left + chance(i, 3) * 440 + Math.sin(t + i) * 9), Math.round(bottom - p * 178), 1, 1, `rgba(255,${190 + (i % 3) * 20},130,${(0.5 * Math.sin(p * Math.PI)).toFixed(2)})`); } },
  couple(ctx, t) { for (let i = 0; i < 12; i++) { const p = (t * 0.07 + chance(i)) % 1; rect(ctx, Math.round(left + chance(i, 4) * 440 + Math.sin(t * 1.4 + i) * 14), Math.round(top + p * 178), 2, Math.sin(t * 5 + i) > 0 ? 2 : 1, `rgba(255,110,140,${(0.55 * Math.sin(p * Math.PI)).toFixed(2)})`); } },
  recital(ctx, t) { for (let i = 0; i < 26; i++) { const p = (t * 0.06 + chance(i)) % 1; rect(ctx, Math.round((width / 2) + (chance(i, 5) - 0.5) * 300 + Math.sin(t * 0.9 + i) * 8), Math.round(top + 6 + p * 170), 1, 1, `rgba(255,244,214,${(0.6 * Math.sin(p * Math.PI)).toFixed(2)})`); } },
};
