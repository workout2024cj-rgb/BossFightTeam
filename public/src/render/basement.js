// Christian's basement, drawn once and reused every frame. Furniture stands along the
// back wall; what lies on the floor is flat, at the edges, and below the markers.

import { CONFIG } from '../config.js';
import { drawText } from './font.js';
import { OUTLINE, disc } from './pixels.js';
import { createStage } from './stage-kit.js';

const { left, top, right, bottom } = CONFIG.arena;

export function buildBasement() {
  const stage = createStage('#0d0c14');
  const { canvas, ctx, rect, box, blend, pool } = stage;

  // Cinder block wall with an LED strip
  rect(0, 0, 480, top, '#2b2a3a');
  for (let y = 0, row = 0; y < top; y += 9, row++) {
    for (let x = (row % 2) * 11 - 22; x < 480; x += 22) {
      const tone = (row * 5 + x) % 7;
      if (tone < 2) rect(x, y, 22, 9, tone ? '#2e2d3f' : '#282736');
      rect(x + 1, y + 1, 20, 1, '#34334a');
      rect(x, y, 1, 9, '#201f2b');
    }
    rect(0, y, 480, 1, '#201f2b');
  }
  // Pipes that knock at night
  rect(0, 3, 480, 3, '#4a4152'); rect(0, 3, 480, 1, '#6d6078'); rect(0, 6, 480, 1, '#17151f');
  for (const x of [98, 380, 440]) { rect(x, 2, 4, 5, '#5d5168'); rect(x, 2, 4, 1, '#857694'); }
  blend([255, 45, 98], (x, y) => 0.55 * (1 - Math.abs(y - 42) / 22), { area: [0, 20, 480, 44] });
  rect(0, 41, 480, 1, '#ffc2d2');
  rect(0, 40, 480, 1, '#ff2d62');

  paintFloor();
  // Side walls
  for (const x of [0, right + 4]) for (let y = top; y < 270; y += 9) { rect(x, y, 12, 8, (y / 9) & 1 ? '#1a1924' : '#171620'); }
  stage.frame('#24232f', '#a978ff');
  paintFurniture();
  paintRubbish();
  return canvas;

  // Concrete, stained, under the only rug he owns
  function paintFloor() {
    stage.floor('#3b3b46', ['#36363f', '#42424e', '#36363f']);
    for (const x of [128, 352]) rect(x, top, 1, bottom - top, '#32323c');
    rect(left, 154, right - left, 1, '#32323c');
    const inside = (x, y, grow = 0) => ((x - 240) / (118 + grow)) ** 2 + ((y - 160) / (58 + grow)) ** 2;
    blend([72, 58, 98], (x, y) => (inside(x, y) < 1 ? 0.42 : 0), { steps: 20 });
    blend([128, 92, 176], (x, y) => (Math.abs(inside(x, y, -5) - 1) < 0.035 ? 0.4 : 0), { steps: 20 });
    blend([28, 22, 40], (x, y) => { // hexagons, for speed
      const row = Math.floor(y / 9);
      const u = (x + (row & 1) * 8) % 16;
      return inside(x, y, -8) < 1 && (y % 9 === 0 && u > 4 || u === 0 && y % 9 > 2 || u === 2 && y % 9 < 3) ? 0.3 : 0;
    }, { steps: 20 });
    pool(410, 60, 130, 92, [110, 150, 255], 0.34);
    pool(330, 58, 90, 70, [92, 200, 255], 0.26);
    pool(62, 60, 104, 76, [255, 214, 140], 0.3);
    blend([255, 45, 98], (x, y) => 0.24 * (1 - (y - top) / 26));
    stage.corners([14, 12, 26], 0.5);
    disc(ctx, 176, 226, 4, '#23222c'); for (const x of [173, 175, 177, 179]) rect(x, 224, 1, 5, '#4b4b58'); // a drain nobody asks about
  }

  function paintFurniture() {
    // Stairs up to Mom
    for (let i = 0; i < 7; i++) { rect(20 + i * 6, 56 - i * 8, 30, 8, OUTLINE); rect(21 + i * 6, 57 - i * 8, 28, 6, '#6b4a34'); rect(21 + i * 6, 57 - i * 8, 28, 1, '#a87a56'); rect(21 + i * 6, 62 - i * 8, 28, 1, '#4d3425'); }
    rect(17, 12, 2, 50, '#8a6246'); for (let i = 0; i < 7; i++) rect(18 + i * 6, 40 - i * 8 + 4, 7, 2, '#8a6246');
    box(66, 0, 22, 12, '#ffdf9a');
    // A flag he won for taking part
    for (let i = 0; i < 9; i++) rect(94 + i, 12 + (i >> 1), 1, 12 - i, i > 1 ? '#7289da' : '#e8e6f0');
    // Mattress on the floor. The frame is a lifestyle choice.
    box(92, 48, 66, 14, '#d9d2e4');
    rect(92, 58, 66, 4, '#a9a2b8'); rect(92, 57, 66, 1, '#efeaf6');
    rect(95, 49, 15, 8, '#f2eef8'); rect(96, 54, 13, 2, '#cfc7dd');
    rect(116, 47, 42, 12, '#4a2f6b'); rect(116, 47, 42, 1, '#7a55a8'); rect(116, 47, 2, 12, '#62428a');
    for (let i = 0; i < 5; i++) rect(120 + i * 8, 50 + (i % 2) * 4, 5, 1, '#3a2356');
    // Washing machine and a full basket
    box(170, 38, 24, 25, '#d5d7e2');
    rect(170, 38, 24, 4, '#aeb2c4'); rect(192, 42, 2, 21, '#b3b6c8');
    rect(172, 39, 4, 2, '#5cc8ff');
    disc(ctx, 182, 52, 8, '#8b90a6');
    disc(ctx, 182, 52, 6, '#26324a');
    box(200, 53, 18, 10, '#e8e6f0');
    disc(ctx, 205, 51, 4, '#7a4b6b');
    disc(ctx, 212, 50, 4, '#35508a');
    rect(207, 47, 5, 4, '#f4efe9');
    for (let i = 0; i < 5; i++) rect(202 + i * 3, 56, 1, 6, '#b7b3c9');
    // Trophies and figures he will not call toys
    box(230, 58, 44, 4, '#5a4031');
    for (const [x, c, h] of [[234, '#ff5c8a', 9], [243, '#5cc8ff', 11], [252, '#ffd36b', 8], [262, '#8fe08a', 10]]) { rect(x - 1, 57 - h, 6, h + 1, OUTLINE); rect(x, 58 - h, 4, h - 1, c); rect(x + 1, 58 - h, 2, 2, '#f0c3a8'); }
    // A house rule, clear of the health bars
    box(388, 10, 40, 20, '#e8e0c8'); rect(388, 28, 40, 2, '#c9bf9f');
    drawText(ctx, 'No moms', 408, 13, '#8f2c3b', { align: 'center' });
    drawText(ctx, 'allowed', 408, 21, '#8f2c3b', { align: 'center' });
    // Desk with three monitors and the tower. What is on the screens is in ambience.js.
    box(300, 55, 116, 5, '#5a4031'); rect(300, 55, 116, 1, '#7c5a45');
    rect(302, 60, 4, 4, '#3f2c22');
    rect(410, 60, 4, 4, '#3f2c22');
    for (const x of [304, 342, 380]) { box(x, 39, 33, 14, '#0e1420'); rect(x + 14, 53, 5, 2, '#0e1420'); }
    const can = (x, y, color) => { box(x, y, 3, 5, color); rect(x, y, 3, 1, '#dfe6ee'); };
    for (const [x, c] of [[338, '#2fd07a'], [376, '#2fd07a'], [382, '#e5484d'], [299, '#2fd07a']]) can(x, 49, c);
    box(422, 34, 16, 29, '#1c1b26'); rect(422, 34, 1, 29, '#4a4860');
    // Water heater
    box(446, 14, 15, 49, '#8f8a86');
    rect(446, 14, 3, 49, '#c6c0ba'); rect(458, 14, 3, 49, '#6e6a68'); for (const y of [24, 44]) rect(446, y, 15, 1, '#6e6a68');
    rect(451, 0, 4, 13, '#a8643c');
    rect(451, 51, 6, 6, OUTLINE);
  }

  // Flat, at the edges
  function paintRubbish() {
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
    for (let i = 0; i < 40; i++) rect(300 - i * 3, 66 + Math.round(Math.sin(i * 0.4) * 2), 3, 1, '#1d1c26'); // the cable to the only socket
  }
}
