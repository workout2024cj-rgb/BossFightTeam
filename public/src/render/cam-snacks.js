// What chat throws in during Cameron's fights, 12 by 12.
import { OUTLINE, rect } from './pixels.js';

export const CAM_SNACKS = {
  // A croissant, seven dollars
  liberal(ctx, x, y) {
    for (const [dx, dy, w, h] of [[-3, -4, 6, 3], [-5, -2, 10, 3], [-6, 0, 4, 4], [2, 0, 4, 4]]) rect(ctx, x + dx, y + dy, w, h, OUTLINE);
    rect(ctx, x - 2, y - 3, 4, 2, '#f2b35c'); rect(ctx, x - 4, y - 1, 8, 1, '#d98a3a');
    rect(ctx, x - 5, y, 2, 3, '#d98a3a'); rect(ctx, x + 3, y, 2, 3, '#b56a28');
    rect(ctx, x - 1, y - 3, 2, 1, '#ffe0a0'); rect(ctx, x - 3, y - 1, 1, 1, '#a35c22'); rect(ctx, x + 1, y - 2, 1, 2, '#a35c22');
  },
  // A golden shaker of something
  daddy(ctx, x, y) {
    rect(ctx, x - 3, y - 6, 6, 12, OUTLINE); rect(ctx, x - 4, y - 4, 8, 9, OUTLINE);
    rect(ctx, x - 1, y - 5, 3, 1, '#ffffff'); rect(ctx, x - 3, y - 3, 6, 2, '#b8801e');
    rect(ctx, x - 3, y - 1, 6, 5, '#ffd34a'); rect(ctx, x - 3, y - 1, 1, 5, '#fff2b0'); rect(ctx, x + 2, y - 1, 1, 5, '#c9921e');
    rect(ctx, x - 1, y, 2, 1, '#8a5a10'); rect(ctx, x - 1, y + 2, 2, 1, '#8a5a10');
  },
};
