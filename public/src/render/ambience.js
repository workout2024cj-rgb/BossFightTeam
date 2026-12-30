// The small life of each place: screens, lamps, fireflies, a city waking up. `drawAmbience` goes
// on the wall and under the markers; `drawAtmosphere` floats above the fight, faint and near the edges.

import { CONFIG } from '../config.js';
import { OUTLINE, disc, makeCanvas, rect } from './pixels.js';
import { cityWindows } from './stages.js';

const { width } = CONFIG.screen;
const { left, top, right, bottom } = CONFIG.arena;
const noise = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const flickers = (clock, seed) => noise(Math.floor(clock * 9) + seed) < 0.06;

// Light on the floor, painted once per colour and stamped with a changing strength
function lamp(rx, ry, color) {
  const { canvas, ctx } = makeCanvas(rx * 2, ry * 2);
  for (let ring = 0; ring < 5; ring++) {
    const share = 1 - ring / 5;
    for (let y = -ry; y < ry; y++) {
      const inside = 1 - (y / (ry * share)) ** 2;
      if (inside > 0) { const half = Math.round(Math.sqrt(inside) * rx * share); rect(ctx, rx - half, y + ry, half * 2, 1, color); }
    }
  }
  return canvas;
}
const BLUE = lamp(90, 34, 'rgba(110,190,255,0.045)');
const PINK = lamp(70, 30, 'rgba(255,92,138,0.05)');
const WARM = lamp(72, 54, 'rgba(255,236,190,0.03)');
const FOG = lamp(110, 13, 'rgba(180,206,240,0.03)');
const spot = (ctx, art, x, y, alpha = 1) => {
  ctx.globalAlpha = alpha;
  ctx.drawImage(art, Math.round(x - art.width / 2), Math.round(y - art.height / 2));
  ctx.globalAlpha = 1;
};

const WALLS = {
  chud(ctx, t) {
    // Three screens: a game, a chat, and a video about someone else playing the game
    rect(ctx, 305, 40, 31, 12, '#2a7fc4'); rect(ctx, 305, 48, 31, 4, '#2fae6a');
    const run = Math.floor(t * 14) % 31;
    for (let i = 0; i < 3; i++) rect(ctx, 305 + ((i * 11 + 31 - run) % 29), 45 + (i % 2), 3, 3, '#ffd36b');
    rect(ctx, 312, 44 - Math.round(Math.abs(Math.sin(t * 5)) * 3), 3, 4, '#ff5c8a');
    rect(ctx, 343, 40, 31, 12, '#4a57a8');
    for (let i = 0; i < 4; i++) { const row = i + Math.floor(t * 1.5); rect(ctx, 345, 41 + i * 3, 2, 2, ['#ff8ab0', '#8fe08a', '#ffd36b'][row % 3]); rect(ctx, 349, 41 + i * 3, 6 + Math.floor(noise(row) * 16), 1, '#ffffff'); }
    const cut = Math.floor(t * 0.7);
    rect(ctx, 381, 40, 31, 12, ['#ff5c8a', '#a978ff', '#ff9a5c'][cut % 3]);
    disc(ctx, 390 + (cut * 5) % 12, 47, 3, '#2a1626'); rect(ctx, 382, 50, Math.floor((t * 2) % 29), 1, '#ffffff');
    spot(ctx, BLUE, 338, 74, 0.75 + noise(Math.floor(t * 8)) * 0.25);
    spot(ctx, PINK, 398, 72, 0.7 + noise(Math.floor(t * 6) + 9) * 0.3);
    // The tower breathes in three colours
    ['#ff5c8a', '#a978ff', '#5cc8ff'].forEach((c, i) => {
      disc(ctx, 430, 41 + i * 8, 3, '#2a2838');
      const a = t * 9 + i;
      for (const turn of [0, 2.1, 4.2]) rect(ctx, Math.round(430 + Math.cos(a + turn) * 2) - 0, Math.round(41 + i * 8 + Math.sin(a + turn) * 2), 1, 1, c);
      rect(ctx, 430, 41 + i * 8, 1, 1, c);
    });
    // Laundry goes round; the pilot light wavers
    const turn = t * 3;
    for (const [d, c] of [[0, '#4468ad'], [2.1, '#c24a5c'], [4.2, '#e8e6f0']]) rect(ctx, Math.round(181 + Math.cos(turn + d) * 3), Math.round(51 + Math.sin(turn + d) * 3), 3, 2, c);
    rect(ctx, 453, 53 - (Math.floor(t * 9) % 2), 2, 3, '#ff9b3d'); rect(ctx, 453, 55, 2, 1, '#5cc8ff');
    // Someone upstairs walks past the door now and then. Do you need anything, sweetie?
    const walk = (t % 23) * 14 - 20;
    if (walk < 26) { const x = 66 + Math.round(walk); for (let y = 1; y < 12; y++) { const w = y < 5 ? 5 : 9; const from = Math.max(66, x - (w >> 1)); const to = Math.min(88, x + (w >> 1) + 1); if (to > from) rect(ctx, from, y, to - from, 1, '#7a5a34'); } }
  },

  alpha(ctx, t) {
    // Strip lights, one of which has been about to die since 2019
    [[60, 0], [240, 1], [410, 2]].forEach(([x, i]) => {
      const off = i === 2 && (flickers(t, 3) || t % 7 < 0.12);
      if (i !== 1) rect(ctx, x - 22, 0, 44, 3, OUTLINE); // the middle one would be behind his name
      if (i !== 1) rect(ctx, x - 20, 0, 40, 2, off ? '#5b5966' : '#fff6da');
      if (!off) spot(ctx, WARM, 90 + i * 150, 120);
    });
    // The belt still runs and the display still counts
    for (let i = 0; i < 6; i++) rect(ctx, 262 + ((i * 7 + 40 - Math.floor(t * 20) % 40) % 39), 60, 2, 1, '#6b6f80');
    const hop = Math.floor(t * 6) % 2;
    rect(ctx, 266, 53 - hop, 9, 5, '#7a4b6b'); rect(ctx, 272, 51 + hop, 8, 7 - hop, '#4468ad');
    rect(ctx, 294, 44, 2 + Math.floor(t * 2) % 8, 2, '#8fe08a');
    // Punching bag, still upset
    const swing = Math.round(Math.sin(t * 1.7) * 2);
    rect(ctx, 405, 40, 1, 3, '#c4c9d6');
    rect(ctx, 399 + swing, 43, 13, 20, OUTLINE); rect(ctx, 400 + swing, 44, 11, 18, '#a8323f'); rect(ctx, 400 + swing, 44, 2, 18, '#d15767'); rect(ctx, 400 + swing, 49, 11, 1, '#5d1f27');
    // Cooler, humming
    rect(ctx, 434, 46, 20, 14, '#22384a');
    for (let i = 0; i < 6; i++) { rect(ctx, 435 + (i % 3) * 7, 47 + (i > 2 ? 7 : 0), 4, 5, ['#8fd8ff', '#8fe08a', '#ffb52e'][i % 3]); }
    if (!flickers(t, 40)) rect(ctx, 434, 46, 20, 1, '#dff4ff');
    // A gleam crosses the mirrors
    const gleam = (t * 40) % 260;
    for (let x = 18; x < 104; x += 30) for (let i = 0; i < 28; i++) { const gx = Math.round(gleam + 14 - i * 0.5); if (gx >= x && gx < x + 25) rect(ctx, gx, 6 + i, 2, 1, 'rgba(220,240,255,0.5)'); }
  },

  wolf(ctx, t) {
    for (let i = 0; i < 9; i++) if (Math.sin(t * (1 + i * 0.13) + i * 2) > 0.75) { const x = (i * 83 * 4) % width; const y = (i * 29 * 4) % 34; rect(ctx, x - 1, y, 3, 1, '#c9d2f4'); rect(ctx, x, y - 1, 1, 3, '#ffffff'); }
    const fall = (t % 17) * 260;
    if (fall < 170) for (let i = 0; i < 9; i++) rect(ctx, Math.round(6 + fall * 0.6 - i * 2), Math.round(3 + fall * 0.16 - i * 0.5), 2, 1, `rgba(255,255,255,${1 - i / 9})`);
    // The neighbours are watching. They blink one at a time.
    [[112, 55], [252, 56], [340, 54], [382, 57]].forEach(([x, y], i) => {
      if (Math.sin(t * 0.5 + i * 1.7) < 0.1 || (t + i) % 3.3 < 0.12) return;
      rect(ctx, x, y, 2, 1, '#ffd84a'); rect(ctx, x + 4, y, 2, 1, '#ffd84a');
    });
    const lamplight = flickers(t, 12) ? 0.35 : 0;
    if (lamplight) rect(ctx, 52, 46, 22, 18, `rgba(60,40,30,${lamplight})`);
  },

  bestie(ctx, t) {
    // Clouds, birds, and windows as people get home
    for (const [i, y, w] of [[0, 9, 34], [1, 20, 26], [2, 14, 42]]) {
      const x = Math.round((i * 190 + t * (3 + i)) % (width + 80)) - 60;
      rect(ctx, x, y, w, 3, '#ffd9cf'); rect(ctx, x + 6, y - 2, w - 16, 3, '#ffe9df'); rect(ctx, x + 3, y + 3, w - 9, 1, '#f7b3b0');
    }
    for (let i = 0; i < 4; i++) { const x = Math.round((t * 13 + i * 9) % 620) - 40; const y = 16 + (i % 3) * 4; const flap = Math.floor(t * 6 + i) % 2; rect(ctx, x - 2, y - flap, 2, 1, '#8a5a78'); rect(ctx, x, y, 1, 1, '#8a5a78'); rect(ctx, x + 1, y - flap, 2, 1, '#8a5a78'); }
    cityWindows.forEach(([x, y], i) => {
      if (noise(i + Math.floor(t * 0.12 + noise(i)) * 13) > 0.45) rect(ctx, x, y, 2, 2, '#fff0b8');
    });
    // String lights sway, and take turns being bright
    for (let i = 0; i < 5; i++) for (let k = 0; k < 24; k++) {
      const u = k / 24;
      const x = i * 96 + k * 4;
      const y = Math.round(3 + Math.sin(u * Math.PI) * (10 + Math.sin(t * 1.3 + i) * 1.5));
      rect(ctx, x, y, 4, 1, '#6b4a6b');
      if (k % 3 !== 1) continue;
      const on = Math.sin(t * 2.2 + i * 2 + k) > -0.5;
      if (on) rect(ctx, x, y, 5, 5, 'rgba(255,240,170,0.35)');
      rect(ctx, x + 1, y + 1, 3, 3, on ? '#fff8d0' : '#e8b878'); rect(ctx, x + 2, y + 4, 1, 1, '#ffd36b');
    }
  },
};

const AIR = {
  // Dust in the light from the stairs
  chud(ctx, t) {
    for (let i = 0; i < 14; i++) {
      const x = left + 6 + ((i * 37 + t * (2 + i % 3)) % 120);
      const y = top + ((i * 53 + t * 5) % 90);
      if (Math.sin(t + i * 2) > 0) rect(ctx, Math.round(x), Math.round(y), 1, 1, 'rgba(255,226,170,0.4)');
    }
  },
  alpha(ctx, t) {
    for (let i = 0; i < 16; i++) {
      const x = left + ((i * 61 + t * 4) % (right - left));
      const y = top + ((i * 47 + t * (4 + i % 4)) % (bottom - top));
      rect(ctx, Math.round(x), Math.round(y), 1, 1, 'rgba(255,246,218,0.22)');
    }
  },
  // Fog in two layers and fireflies that mostly keep to the edges
  wolf(ctx, t) {
    for (let i = 0; i < 6; i++) spot(ctx, FOG, ((i * 131 + t * (5 + (i % 3) * 3)) % 700) - 110, 82 + ((i * 67) % 150), 0.8);
    for (let i = 0; i < 18; i++) {
      const side = i % 3;
      const home = side === 0 ? 40 : side === 1 ? 440 : 90 + ((i * 59) % 300);
      const x = Math.round(home + Math.sin(t * 0.7 + i * 2.1) * 22 + Math.sin(t * 1.9 + i) * 5);
      const y = Math.round((side === 2 ? 76 : 90 + ((i * 41) % 140)) + Math.cos(t * 0.9 + i * 1.3) * 9);
      const glow = Math.sin(t * 2.3 + i * 1.7);
      if (glow < 0) continue;
      if (glow > 0.5) { rect(ctx, x - 1, y, 3, 1, 'rgba(210,255,120,0.35)'); rect(ctx, x, y - 1, 1, 3, 'rgba(210,255,120,0.35)'); }
      rect(ctx, x, y, 1, 1, '#eaff8a');
    }
  },
  // Petals from the planters
  bestie(ctx, t) {
    for (let i = 0; i < 12; i++) {
      const x = ((i * 73 + t * (11 + (i % 4) * 3)) % (width + 20)) - 10;
      const y = 50 + ((i * 59 + t * (7 + (i % 3) * 3)) % 194);
      const edge = Math.sin(t * 4 + i) > 0 ? 2 : 1;
      rect(ctx, Math.round(x + Math.sin(t * 1.5 + i) * 5), Math.round(y), edge, 1, i % 3 ? 'rgba(255,170,200,0.6)' : 'rgba(255,240,200,0.6)');
    }
  },
};

export const drawAmbience = (ctx, fight, clock) => WALLS[fight]?.(ctx, clock);
export const drawAtmosphere = (ctx, fight, clock) => AIR[fight]?.(ctx, clock);

// Copies of the rooms that keep moving, for the cutscenes
export function createLiveRooms(rooms) {
  const live = Object.fromEntries(Object.keys(rooms).map((name) => [name, makeCanvas(width, CONFIG.screen.height)]));
  return {
    canvases: Object.fromEntries(Object.entries(live).map(([name, { canvas }]) => [name, canvas])),
    refresh(clock) {
      for (const [name, { ctx }] of Object.entries(live)) {
        ctx.drawImage(rooms[name], 0, 0);
        drawAmbience(ctx, name, clock);
      }
    },
  };
}
