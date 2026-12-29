// The school theatre, drawn once and reused every frame. The set stands along the back
// wall; the boards themselves stay plain, so floor markers are easy to read.

import { CONFIG } from '../config.js';
import { drawText } from './font.js';
import { OUTLINE, disc, makeCanvas, pixelLine, rect as fill } from './pixels.js';

const VELVET = ['#5a1226', '#74182f', '#8c2039', '#a32a45', '#8c2039', '#74182f'];
const GOLD = '#d9a441';
const GOLD_LIGHT = '#ffe08a';
const CARD = '#b08a5c';
const TAPE = '#cfc8b8';

export function buildRoom() {
  const { width, height } = CONFIG.screen;
  const { left, top, right, bottom } = CONFIG.arena;
  const { canvas, ctx } = makeCanvas(width, height);
  const rect = (x, y, w, h, color) => fill(ctx, x, y, w, h, color);
  const box = (x, y, w, h, color) => { rect(x - 1, y - 1, w + 2, h + 2, OUTLINE); rect(x, y, w, h, color); };

  rect(0, 0, width, height, '#110b16');
  paintBackdrop();
  paintCastle(388, 63);
  paintMoon(62, 27);
  paintTree(96, 63);
  paintSheep(150, 63);
  paintPropBox(176, 48);
  paintBushes();
  paintGhostLight(296, 63);
  paintLadder(352, 63);
  paintBoards();
  paintCurtains();
  paintApron();
  return canvas;

  // A bedsheet painted as a night sky, with a visible hem
  function paintBackdrop() {
    const bands = ['#1d1f4a', '#232656', '#2b2f64', '#343a73', '#434a85', '#57588f'];
    bands.forEach((color, i) => rect(left, i * 10, right - left, 10, color));
    rect(left, 60, right - left, 4, '#241a28');
    for (let i = 0; i < 46; i++) rect(left + ((i * 97) % (right - left)), 12 + ((i * 41) % 40), 1, 1, i % 4 ? '#8d93c9' : '#fff2b8');
    for (const x of [130, 246, 372]) rect(x, 10, 1, 50, 'rgba(10,8,30,0.35)'); // creases
    // Clouds on strings
    for (const [x, y] of [[128, 24], [396, 15]]) {
      rect(x + 10, 0, 1, y, '#8a86a8');
      disc(ctx, x + 5, y + 4, 5, OUTLINE); disc(ctx, x + 12, y + 2, 7, OUTLINE); disc(ctx, x + 19, y + 4, 5, OUTLINE);
      disc(ctx, x + 5, y + 4, 4, '#cfd3ea'); disc(ctx, x + 12, y + 2, 6, '#e6e8f6'); disc(ctx, x + 19, y + 4, 4, '#cfd3ea');
    }
  }

  // Leaning, because the props department ran out of time
  function paintCastle(x, floor) {
    const tower = (tx, w, h, slant) => {
      for (let i = 0; i < h; i++) {
        const dx = Math.round((i / h) * slant);
        rect(tx + dx - 1, floor - i, w + 2, 1, OUTLINE);
        rect(tx + dx, floor - i, w, 1, '#8b8798');
        if (i % 6 === 5) rect(tx + dx, floor - i, w, 1, '#6d697c');
        else rect(tx + dx + ((Math.floor(i / 6) * 5) % w), floor - i, 1, 1, '#6d697c');
      }
      for (let c = 0; c < w; c += 6) box(tx + slant + c, floor - h - 3, 3, 4, '#8b8798');
    };
    tower(x + 14, 34, 26, 0);
    tower(x, 14, 44, 3);
    tower(x + 44, 13, 38, -4);
    box(x + 26, floor - 14, 11, 14, '#3a2530');
    for (let i = 0; i < 3; i++) rect(x + 28 + i * 3, floor - 13, 1, 13, '#7a5a3a');
    box(x + 8, floor - 33, 3, 6, '#ffd36b');
    box(x + 45, floor - 28, 3, 6, '#ffd36b');
    rect(x + 20, floor - 23, 11, 3, TAPE);
    pixelLine(ctx, x + 4, floor - 20, 0.7, 0, 9, 2, TAPE);
    // A flag, and the cardboard showing where paint is missing
    rect(x + 10, floor - 57, 1, 10, OUTLINE);
    rect(x + 11, floor - 57, 9, 5, '#b04a9c');
    rect(x + 50, floor - 12, 6, 7, CARD);
  }

  function paintMoon(x, y) {
    rect(x - 5, 0, 1, y - 10, '#8a86a8');
    rect(x + 5, 0, 1, y - 10, '#8a86a8');
    disc(ctx, x, y, 13, OUTLINE);
    disc(ctx, x, y, 12, '#f2dc8a');
    disc(ctx, x - 5, y - 4, 2, '#d9bd62');
    disc(ctx, x + 6, y + 6, 2, '#d9bd62');
    // It has a face. Nobody asked for that.
    rect(x - 4, y, 2, 2, OUTLINE);
    rect(x + 3, y, 2, 2, OUTLINE);
    rect(x - 2, y + 5, 5, 1, OUTLINE);
    rect(x + 3, y + 4, 1, 1, OUTLINE);
    rect(x + 4, y - 12, 7, 3, TAPE);
  }

  function paintTree(x, floor) {
    box(x - 4, floor - 24, 8, 24, '#7a5236');
    rect(x - 2, floor - 22, 1, 20, '#5e3d27');
    for (const [dx, dy, r] of [[-9, -30, 8], [9, -30, 8], [0, -38, 10]]) disc(ctx, x + dx, floor + dy, r + 1, OUTLINE);
    for (const [dx, dy, r] of [[-9, -30, 8], [9, -30, 8], [0, -38, 10]]) disc(ctx, x + dx, floor + dy, r, '#3f8a56');
    for (const [dx, dy] of [[-8, -33], [3, -41], [10, -31]]) disc(ctx, x + dx, floor + dy, 2, '#5cb070');
    rect(x - 6, floor - 14, 12, 3, TAPE);
    rect(x - 12, floor - 2, 24, 2, CARD); // the stand
  }

  // Plywood sheep on wheels, plainly worried
  function paintSheep(x, floor) {
    for (const [dx, r] of [[-6, 5], [0, 6], [6, 5]]) disc(ctx, x + dx, floor - 10, r + 1, OUTLINE);
    for (const [dx, r] of [[-6, 5], [0, 6], [6, 5]]) disc(ctx, x + dx, floor - 10, r, '#e8e4da');
    box(x + 9, floor - 17, 6, 8, '#3a3444');
    rect(x + 10, floor - 15, 2, 2, '#ffffff');
    rect(x + 13, floor - 15, 2, 2, '#ffffff');
    rect(x + 11, floor - 14, 1, 1, OUTLINE);
    rect(x + 13, floor - 14, 1, 1, OUTLINE);
    rect(x - 10, floor - 4, 20, 2, CARD);
    disc(ctx, x - 7, floor - 1, 2, OUTLINE);
    disc(ctx, x + 7, floor - 1, 2, OUTLINE);
  }

  function paintPropBox(x, y) {
    rect(x + 4, y - 7, 2, 8, '#aeb8cc'); // a foil sword, a mask and somebody's wig
    rect(x + 2, y - 1, 6, 1, GOLD);
    disc(ctx, x + 13, y - 2, 4, OUTLINE);
    disc(ctx, x + 13, y - 2, 3, '#f7f4ee');
    rect(x + 11, y - 3, 1, 1, OUTLINE);
    rect(x + 14, y - 3, 1, 1, OUTLINE);
    disc(ctx, x + 23, y - 1, 4, '#d98a3a');
    box(x, y, 28, 14, '#7a5236');
    rect(x, y + 4, 28, 1, '#5e3d27');
    rect(x + 3, y + 5, 22, 7, '#e8dcc0');
    drawText(ctx, 'Props', x + 5, y + 6, '#3a2530');
  }

  function paintBushes() {
    for (const x of [222, 238, 256, 274, 318, 334]) {
      disc(ctx, x, 62, 9, OUTLINE);
      disc(ctx, x, 62, 8, '#2f6b48');
      disc(ctx, x - 2, 58, 3, '#3f8a56');
    }
    rect(214, 60, 130, 4, '#241a28');
    rect(262, 55, 10, 3, TAPE);
  }

  // Left burning so the theatre's ghosts have something to act by
  function paintGhostLight(x, floor) {
    for (const [r, alpha] of [[17, 0.1], [12, 0.14], [8, 0.2]]) disc(ctx, x, floor - 20, r, `rgba(255,226,150,${alpha})`);
    rect(x - 1, floor - 14, 3, 14, OUTLINE);
    rect(x, floor - 14, 1, 14, '#aeb4c2');
    rect(x - 5, floor - 2, 11, 2, '#6b6f80');
    disc(ctx, x, floor - 19, 4, '#fff2b8');
    rect(x - 4, floor - 20, 9, 1, '#8b8798');
    rect(x, floor - 24, 1, 10, '#8b8798');
  }

  function paintLadder(x, floor) {
    rect(x, floor - 26, 3, 26, OUTLINE);
    rect(x + 11, floor - 26, 3, 26, OUTLINE);
    for (let y = 4; y < 26; y += 5) rect(x + 1, floor - y, 12, 2, '#c9a060');
    rect(x + 1, floor - 26, 1, 26, '#c9a060');
    rect(x + 12, floor - 26, 1, 26, '#c9a060');
  }

  // Polished boards, with the stage lights reflected faintly near the front and back
  function paintBoards() {
    const board = 12;
    const shades = ['#4b352d', '#46312a', '#4f3830', '#483229'];
    for (let y = top, row = 0; y < bottom; y += board, row++) {
      const h = Math.min(board, bottom - y);
      rect(left, y, right - left, h, shades[row % 4]);
      rect(left, y, right - left, 1, '#3a2721');
      rect(left, y + 1, right - left, 1, 'rgba(255,214,170,0.05)');
      for (let x = left + ((row * 53) % 96); x < right; x += 96) {
        rect(x, y, 1, h, '#3a2721');
        rect(x + 2, y + 3, 1, 1, '#2f1f1a');
        rect(x - 2, y + 3, 1, 1, '#2f1f1a');
      }
    }
    for (let i = 0; i < 12; i++) {
      rect(left, top + i, right - left, 1, `rgba(20,10,24,${0.42 - i * 0.034})`);
      rect(left, bottom - 1 - i, right - left, 1, `rgba(255,206,130,${0.15 - i * 0.012})`);
    }
    // Soft pools under the two follow spots
    for (const cx of [150, 330]) {
      for (const grow of [0, 14, 28]) {
        for (let y = -62 - grow; y <= 62 + grow; y++) {
          const half = Math.round(Math.sqrt(1 - (y / (63 + grow)) ** 2) * (92 + grow));
          const row = 154 + y;
          if (row >= top && row < bottom) rect(Math.max(left, cx - half), row, Math.min(right, cx + half) - Math.max(left, cx - half), 1, 'rgba(255,224,180,0.025)');
        }
      }
    }
    // Marking tape, a dropped script page and a lost glove, all at the edges
    const mark = (x, y) => { rect(x - 3, y, 7, 1, '#7d6a55'); rect(x, y - 3, 1, 7, '#7d6a55'); };
    mark(34, 226);
    mark(446, 226);
    for (const [x, y] of [[22, 180], [24, 186], [446, 96]]) {
      rect(x, y, 10, 8, '#6f6055');
      for (let i = 2; i < 7; i += 2) rect(x + 2, y + i, 6, 1, '#55483f');
    }
    rect(449, 170, 7, 4, '#6a4d6a');
    rect(454, 167, 2, 4, '#6a4d6a');
  }

  function paintCurtains() {
    const fold = (x, y, h) => rect(x, y, 1, h, VELVET[Math.floor(x / 2) % VELVET.length]);
    // Legs at both sides, gathered with a gold rope
    for (let x = 0; x < left; x++) {
      fold(x, 0, bottom);
      rect(width - 1 - x, 0, 1, bottom, VELVET[Math.floor(x / 2) % VELVET.length]);
    }
    for (let i = 0; i < 15; i++) { // draped wider up high
      const h = 58 - i * 3;
      fold(left + i, 0, h);
      rect(right - 1 - i, 0, 1, h, VELVET[Math.floor((width - right + i) / 2) % VELVET.length]);
      rect(left + i, h, 1, 2, GOLD);
      rect(right - 1 - i, h, 1, 2, GOLD);
    }
    for (const x of [left - 2, right]) { rect(x, 58, 2, bottom - 58, GOLD); rect(x, 58, 1, bottom - 58, GOLD_LIGHT); }
    for (const x of [0, right + 2]) {
      rect(x, 128, 14, 4, GOLD);
      rect(x, 128, 14, 1, GOLD_LIGHT);
      rect(x + 5, 132, 4, 8, GOLD);
      for (let i = 0; i < 4; i += 2) rect(x + 5 + i, 138, 1, 4, GOLD_LIGHT);
    }
    // Swags along the top
    const swag = 48;
    for (let x = 0; x < width; x++) {
      const t = ((x % swag) / swag) * 2 - 1;
      const drop = Math.round(6 + 7 * (1 - t * t));
      rect(x, 0, 1, drop, VELVET[(Math.floor(Math.abs(t) * 11) + 1) % VELVET.length]);
      rect(x, drop, 1, 2, GOLD);
      if (x % 3 === 0) rect(x, drop + 2, 1, 2, GOLD_LIGHT);
    }
  }

  // Front edge with its row of footlights, then the dark house
  function paintApron() {
    rect(0, bottom, width, 5, '#2b1c1a');
    rect(0, bottom, width, 1, GOLD);
    rect(0, bottom + 1, width, 1, '#7a5230');
    for (let x = 30; x < width - 20; x += 30) {
      disc(ctx, x, bottom + 3, 3, OUTLINE);
      rect(x - 2, bottom + 1, 5, 3, GOLD);
      rect(x - 1, bottom, 3, 2, '#fff2b8');
      for (let i = 0; i < 5; i++) rect(x - 6 + i, bottom - 1 - i, 13 - i * 2, 1, 'rgba(255,226,150,0.12)');
    }
    rect(0, bottom + 5, width, height - bottom - 5, '#150d1b');
  }
}
