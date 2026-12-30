// Christian's basement, drawn once and reused every frame. Furniture stands along the
// back wall; what lies on the floor is flat, at the edges, and below the markers.

import { CONFIG } from '../config.js';
import { drawText } from './font.js';
import { OUTLINE, disc, makeCanvas, rect as fill } from './pixels.js';

export function buildBasement() {
  const { width, height } = CONFIG.screen;
  const { left, top, right, bottom } = CONFIG.arena;
  const { canvas, ctx } = makeCanvas(width, height);
  const rect = (x, y, w, h, color) => fill(ctx, x, y, w, h, color);
  const box = (x, y, w, h, color) => { rect(x - 1, y - 1, w + 2, h + 2, OUTLINE); rect(x, y, w, h, color); };
  rect(0, 0, width, height, '#0d0c14');

  // Cinder block wall with an LED strip
  rect(left - 4, 0, right - left + 8, top, '#2b2a3a');
  for (let y = 0, row = 0; y < top; y += 9, row++) {
    rect(left, y, right - left, 1, '#22212e');
    for (let x = left + (row % 2) * 11; x < right; x += 22) rect(x, y, 1, 9, '#22212e');
  }
  for (let i = 0; i < 14; i++) rect(left - 4, 42 + i, right - left + 8, 1, `rgba(255,30,90,${0.3 - i * 0.021})`);
  rect(left - 4, 41, right - left + 8, 1, '#ff9fb8');
  rect(left - 4, 40, right - left + 8, 1, '#ff2d62');

  // Concrete floor, stained, with a drain nobody asks about
  rect(left, top, right - left, bottom - top, '#3b3b46');
  for (let i = 0; i < 260; i++) rect(left + ((i * 97) % (right - left)), top + ((i * 53) % (bottom - top)), 2 - (i % 2), 1, i % 3 ? '#36363f' : '#42424e');
  for (const x of [128, 240, 352]) rect(x, top, 1, bottom - top, '#32323c');
  rect(left, 154, right - left, 1, '#32323c');
  for (let i = 0; i < 18; i++) rect(left, top + i, right - left, 1, `rgba(255,45,98,${0.17 - i * 0.009})`);
  rect(left - 4, top - 3, right - left + 8, 3, '#17161f');
  rect(left - 4, top, 4, bottom - top + 4, '#24232f');
  rect(right, top, 4, bottom - top + 4, '#24232f');
  rect(left - 4, bottom, right - left + 8, 4, '#24232f');
  rect(left - 1, top, 1, bottom - top, '#a978ff');
  rect(right, top, 1, bottom - top, '#a978ff');

  // Stairs up to Mom
  for (let i = 0; i < 7; i++) { rect(20 + i * 6, 56 - i * 8, 30, 8, OUTLINE); rect(21 + i * 6, 57 - i * 8, 28, 6, '#6b4a34'); rect(21 + i * 6, 57 - i * 8, 28, 1, '#8a6246'); }
  box(66, 0, 22, 12, '#ffdf9a');
  // Mattress on the floor. The frame is a lifestyle choice.
  box(92, 48, 66, 14, '#d9d2e4');
  rect(92, 58, 66, 4, '#a9a2b8');
  rect(95, 49, 15, 8, '#f2eef8');
  rect(116, 47, 42, 12, '#4a2f6b');
  for (let i = 0; i < 5; i++) rect(120 + i * 8, 50 + (i % 2) * 4, 5, 1, '#3a2356');
  // Washing machine and a full basket
  box(170, 38, 24, 25, '#d5d7e2');
  rect(170, 38, 24, 4, '#aeb2c4');
  rect(172, 39, 4, 2, '#5cc8ff');
  disc(ctx, 182, 52, 8, '#8b90a6');
  disc(ctx, 182, 52, 6, '#26324a');
  rect(178, 52, 9, 3, '#4468ad');
  box(200, 53, 18, 10, '#e8e6f0');
  disc(ctx, 205, 51, 4, '#7a4b6b');
  disc(ctx, 212, 50, 4, '#35508a');
  rect(207, 47, 5, 4, '#f4efe9');
  // A house rule, clear of the health bars
  box(388, 10, 40, 20, '#e8e0c8');
  drawText(ctx, 'No moms', 408, 14, '#8f2c3b', { align: 'center' });
  drawText(ctx, 'allowed', 408, 21, '#8f2c3b', { align: 'center' });
  // Desk with three monitors and the tower
  box(300, 55, 116, 5, '#5a4031');
  rect(302, 60, 4, 4, '#3f2c22');
  rect(410, 60, 4, 4, '#3f2c22');
  for (const [x, glow, line] of [[304, '#5cc8ff', '#ffffff'], [342, '#7289da', '#ffffff'], [380, '#ff5c8a', '#ffd36b']]) {
    box(x, 39, 33, 14, '#0e1420');
    rect(x + 1, 40, 31, 12, glow);
    for (const [dy, w] of [[2, 14], [4, 20], [6, 9], [8, 17]]) rect(x + 3, 40 + dy, w, 1, line);
  }
  const can = (x, y, color) => { box(x, y, 3, 5, color); rect(x, y, 3, 1, '#dfe6ee'); };
  for (const [x, c] of [[338, '#2fd07a'], [376, '#2fd07a'], [382, '#e5484d'], [299, '#2fd07a']]) can(x, 49, c);
  box(422, 34, 16, 29, '#1c1b26');
  for (let i = 0; i < 3; i++) disc(ctx, 430, 41 + i * 8, 2, ['#ff5c8a', '#a978ff', '#5cc8ff'][i]);
  // Water heater
  box(446, 14, 15, 49, '#8f8a86');
  rect(446, 14, 3, 49, '#b8b2ac');
  rect(451, 0, 4, 13, '#a8643c');
  rect(452, 52, 4, 4, '#ff9b3d');

  // Flat rubbish at the edges
  const flatCan = (x, y, color) => { rect(x, y, 6, 3, OUTLINE); rect(x + 1, y + 1, 4, 1, color); };
  const pizza = (x, y, open) => {
    rect(x, y, 24, 18, '#241c22');
    rect(x + 1, y + 1, 22, 16, '#8f6f4c');
    rect(x + 1, y + 1, 22, 1, '#a88560');
    if (!open) return rect(x + 5, y + 6, 14, 5, '#7a3b38');
    disc(ctx, x + 12, y + 9, 6, '#b5843c');
    rect(x + 12, y + 3, 7, 6, '#8f6f4c');
  };
  pizza(20, 210, true);
  pizza(436, 74, false);
  pizza(438, 88, false);
  for (const [x, y, c] of [[48, 236, '#2a9a5e'], [56, 230, '#2a9a5e'], [20, 120, '#a53a42'], [452, 160, '#2a9a5e'], [446, 238, '#a53a42'], [400, 236, '#2a9a5e'], [19, 96, '#2a9a5e']]) flatCan(x, y, c);
  for (const [x, y] of [[452, 204], [18, 160]]) { rect(x, y, 9, 4, '#8f8c9c'); rect(x - 1, y + 3, 6, 4, '#8f8c9c'); }
  return canvas;
}
