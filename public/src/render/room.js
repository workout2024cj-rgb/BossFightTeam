// The empty room, drawn once and reused every frame.

import { CONFIG } from '../config.js';

export function buildRoom() {
  const { width, height } = CONFIG.screen;
  const { left, top, right, bottom } = CONFIG.arena;
  const room = document.createElement('canvas');
  room.width = width;
  room.height = height;
  const ctx = room.getContext('2d');
  const rect = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };

  rect(0, 0, width, height, '#15121f');
  rect(left - 4, 0, right - left + 8, top, '#2b2540');
  for (let x = left; x < right; x += 28) rect(x, 0, 1, top - 6, '#272139');
  rect(left - 4, top - 6, right - left + 8, 6, '#1d192c');
  rect(left - 4, top - 7, right - left + 8, 1, '#7b4dff');

  // Floorboards
  const board = 13;
  const shades = ['#4a3a3c', '#463739', '#4d3d3e'];
  for (let y = top, row = 0; y < bottom; y += board, row++) {
    const h = Math.min(board, bottom - y);
    rect(left, y, right - left, h, shades[row % 3]);
    rect(left, y, right - left, 1, '#392c30');
    for (let x = left + ((row * 47) % 90); x < right; x += 90) rect(x, y, 1, h, '#392c30');
  }

  rect(left - 4, top, 4, bottom - top + 4, '#2b2540');
  rect(right, top, 4, bottom - top + 4, '#2b2540');
  rect(left - 4, bottom, right - left + 8, 4, '#2b2540');
  return room;
}
