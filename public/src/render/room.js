// Cameron's bedroom, drawn once and reused every frame. Furniture stands along the
// back wall; what lies on the floor is flat, at the edges, and below the markers.

import { CONFIG } from '../config.js';
import { OUTLINE, disc, makeCanvas, rect as fill } from './pixels.js';

export function buildRoom() {
  const { width, height } = CONFIG.screen;
  const { left, top, right, bottom } = CONFIG.arena;
  const { canvas, ctx } = makeCanvas(width, height);
  const rect = (x, y, w, h, color) => fill(ctx, x, y, w, h, color);
  const box = (x, y, w, h, color) => { rect(x - 1, y - 1, w + 2, h + 2, OUTLINE); rect(x, y, w, h, color); };

  rect(0, 0, width, height, '#110e1a');

  // Back wall with an LED strip and its glow
  rect(left - 4, 0, right - left + 8, top, '#2a2342');
  for (let x = left; x < right; x += 28) rect(x, 0, 1, top, '#251f3a');
  for (let i = 0; i < 12; i++) rect(left - 4, 43 + i, right - left + 8, 1, `rgba(150,70,255,${0.28 - i * 0.022})`);
  rect(left - 4, 42, right - left + 8, 1, '#c79bff');
  rect(left - 4, 41, right - left + 8, 1, '#8d4dff');
  rect(left - 4, top - 4, right - left + 8, 4, '#191428');

  // Floorboards
  const board = 13;
  const shades = ['#453639', '#413336', '#48393b'];
  for (let y = top, row = 0; y < bottom; y += board, row++) {
    const h = Math.min(board, bottom - y);
    rect(left, y, right - left, h, shades[row % 3]);
    rect(left, y, right - left, 1, '#36292e');
    for (let x = left + ((row * 47) % 90); x < right; x += 90) rect(x, y, 1, h, '#36292e');
  }
  for (let i = 0; i < 16; i++) rect(left, top + i, right - left, 1, `rgba(141,77,255,${0.2 - i * 0.012})`);

  // Side walls and front edge
  rect(left - 4, top, 4, bottom - top + 4, '#2a2342');
  rect(right, top, 4, bottom - top + 4, '#2a2342');
  rect(left - 4, bottom, right - left + 8, 4, '#2a2342');
  rect(left - 1, top, 1, bottom - top, '#ff4fa3');
  rect(right, top, 1, bottom - top, '#ff4fa3');

  // Unmade bed
  box(22, 38, 78, 25, '#4a3326');
  rect(24, 40, 74, 21, '#d9d2e4');
  rect(26, 42, 18, 15, '#f2eef8');
  rect(26, 55, 18, 2, '#bdb5cc');
  rect(50, 40, 48, 21, '#35508a');
  rect(46, 44, 8, 17, '#4468ad');
  for (let i = 0; i < 6; i++) rect(56 + i * 7, 43 + (i % 3) * 4, 5, 1, '#2a4070');

  // Desk, three monitors, tower
  box(300, 55, 112, 5, '#5a4031');
  rect(302, 60, 4, 4, '#3f2c22');
  rect(406, 60, 4, 4, '#3f2c22');
  for (const [x, glow, bar] of [[304, '#5cc8ff', '#ffffff'], [340, '#8fe08a', '#24523a'], [376, '#ff5c8a', '#ffd36b']]) {
    box(x, 41, 32, 12, '#0e1420');
    rect(x + 1, 42, 30, 10, glow);
    rect(x + 3, 44, 14, 1, bar);
    rect(x + 3, 46, 20, 1, bar);
    rect(x + 3, 49, 10, 1, bar);
    rect(x + 21, 48, 8, 3, '#0e1420');
  }
  box(418, 36, 16, 27, '#1c1b26');
  for (let i = 0; i < 3; i++) disc(ctx, 426, 42 + i * 8, 2, ['#ff5c8a', '#a978ff', '#5cc8ff'][i]);

  // Dresser with clutter, laundry pile
  box(112, 47, 40, 16, '#5a4031');
  rect(113, 54, 38, 1, '#3f2c22');
  rect(130, 50, 4, 1, '#d9a441');
  rect(130, 58, 4, 1, '#d9a441');
  const can = (x, y, color) => { box(x, y, 3, 5, color); rect(x, y, 3, 1, '#dfe6ee'); };
  can(116, 41, '#2fd07a');
  can(122, 41, '#2fd07a');
  can(141, 41, '#e5484d');
  can(336, 49, '#2fd07a');
  can(372, 49, '#e5484d');
  disc(ctx, 172, 60, 4, '#7a4b6b');
  disc(ctx, 180, 59, 5, '#35508a');
  disc(ctx, 187, 61, 3, '#8a8296');

  // Flat rubbish at the edges
  const flatCan = (x, y, color) => { rect(x, y, 6, 3, OUTLINE); rect(x + 1, y + 1, 4, 1, color); };
  const pizza = (x, y, open) => {
    rect(x, y, 24, 18, '#2b2024');
    rect(x + 1, y + 1, 22, 16, '#8f6f4c');
    rect(x + 1, y + 1, 22, 1, '#a88560');
    if (open) { disc(ctx, x + 12, y + 9, 6, '#b5843c'); disc(ctx, x + 10, y + 8, 1, '#9c3b34'); disc(ctx, x + 14, y + 11, 1, '#9c3b34'); rect(x + 12, y + 3, 7, 6, '#8f6f4c'); }
    else { rect(x + 5, y + 6, 14, 5, '#7a3b38'); }
  };
  pizza(20, 208, true);
  pizza(434, 74, false);
  pizza(438, 86, false);
  flatCan(48, 236, '#2a9a5e');
  flatCan(56, 230, '#2a9a5e');
  flatCan(20, 120, '#a53a42');
  flatCan(452, 160, '#2a9a5e');
  flatCan(446, 238, '#a53a42');
  flatCan(400, 236, '#2a9a5e');
  rect(452, 200, 9, 4, '#77708c');
  rect(449, 203, 6, 4, '#77708c');
  rect(19, 150, 4, 9, '#77708c');
  return canvas;
}
