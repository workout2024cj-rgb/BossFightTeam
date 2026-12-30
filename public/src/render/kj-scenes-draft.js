// Stand-ins until the real scenes are painted.

import { drawKj } from './kj-view.js';
import { rect } from './pixels.js';

const plain = (form, color) => (ctx) => { rect(ctx, 0, 0, 480, 270, color); ctx.save(); ctx.translate(240, 180); ctx.scale(2, 2); drawKj(ctx, form); ctx.restore(); };
export const lordIntro = plain('lord', '#1d2350');
export const toJuggler = plain('juggler', '#4a1030');
export const kjSanta = plain('juggler', '#4a1030');
export const toSeal = plain('seal', '#3a2a4c');
export const kjEnding = plain('seal', '#b25f86');
