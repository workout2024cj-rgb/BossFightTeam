// KJ SHARK. Half shark, half petty officer, all commitment. Sculpted at a set of angles, so that he can
// swim anywhere without his pixels coming apart.

import { SHADE, SKIN } from './kj-head.js';
import { blob, keep, oval, poly, sculpt, tube } from './scene-kit.js';

const HIDE = ['#1f5a80', '#2f7fa8', '#7fcbe4'];
const FIN = ['#174766', '#266c94', '#5fb0d0'];
const BELLY = '#cdeef2';
const MANY = 12; // tilts from straight up to straight down

// `tilt` turns him, `bend` curls him up like a banana, `wag` moves his tail; the middle of him is the origin
export function sharkArt({ size = 112, scale = 1, tilt = 0, bend = 0, wag = 0, face = 'grin', rim } = {}) {
  const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
  const warp = ([x, y]) => {
    const by = y - bend * ((x / 20) ** 2 - 1) * 3 + (x < -14 ? wag * ((x + 14) / 24) ** 2 * 7 : 0);
    return [x * cos - by * sin, x * sin + by * cos];
  };
  return sculpt(size, size, { scale, warp, rim }, ({ part, patch }) => {
    const flat = { deep: 2, shine: 1 };
    part(poly([[-33, 0], [-48, -17], [-41, 0], [-47, 13], [-33, 3]]), FIN, flat);
    part(blob([[-14, -8], [-15, -27], [-3, -14], [3, -9]]), FIN, flat);
    part(blob([[-38, 0], [-26, -8], [-8, -14], [12, -15], [22, -4], [18, 11], [2, 13], [-18, 9]]), HIDE, { deep: 4, shine: 2 });
    patch(blob([[-36, 3], [-20, 4], [0, 5], [20, 5], [18, 18], [-8, 18], [-26, 12]]), BELLY);
    for (const x of [-3, 0, 3]) patch(tube([[x, -5, 0.6], [x - 1, 2, 0.6]]), FIN[0]);
    patch(tube([[-22, -5, 0.6], [-10, -9, 0.6], [0, -11, 0.6]]), HIDE[2]);
    part(blob([[-7, 7], [-15, 21], [-8, 20], [4, 9]]), FIN, flat);
    // The front half is KJ
    const hx = 19;
    part(oval(hx, -2, 16, 16), [SHADE, SKIN, '#ffe2d2'], { deep: 3, shine: 1.5 });
    patch(blob([[hx - 18, -2], [hx - 17, -20], [hx + 17, -20], [hx + 16, -10], [hx + 5, -11], [hx - 10, -9], [hx - 12, -1]]), '#7a5c48');
    for (let i = 0; i < 16; i++) patch(oval(hx - 12 + ((i * 11) % 24), -17 + ((i * 5) % 6), 0.6, 0.6), '#a07d64');
    patch(oval(hx - 12, 1, 2.4, 3.4), SHADE); // ear
    const wide = face === 'gasp' ? 3.6 : 2.6;
    for (const e of [-3, 8]) {
      patch(oval(hx + e, -3, 3.4, wide), '#ffffff');
      patch(oval(hx + e + 1, -3 + (face === 'gasp' ? 0.6 : 0), 1.3, 1.7), '#22364f');
      patch(tube(face === 'gasp' ? [[hx + e - 3, -9, 0.7], [hx + e + 3, -8, 0.7]] : [[hx + e - 3, e > 0 ? -7 : -9, 0.8], [hx + e + 3, e > 0 ? -9 : -7, 0.8]]), '#5a3b28');
      for (const y of [2, 4.4]) patch(tube([[hx + e - 2.5, y, 0.6], [hx + e + 2, y, 0.6]]), '#2f3b2a');
    }
    patch(oval(hx + 4, 1.6, 1.4, 1), SHADE);
    if (face === 'gasp') { patch(oval(hx + 3, 8, 3.4, 4), '#5d1f27'); patch(oval(hx + 3, 10.5, 2, 1.4), '#e07f86'); return; }
    patch(blob([[hx - 9, 5], [hx + 3, 6.6], [hx + 14, 4], [hx + 11, 11], [hx + 2, 13], [hx - 6, 11]]), '#5d1f27');
    for (let i = 0; i < 7; i++) { // every tooth he has
      const x = hx - 8 + i * 3.1;
      patch(poly([[x, 5.4], [x + 3, 5.8], [x + 1.5, 9]]), '#ffffff');
      if (i && i < 6) patch(poly([[x - 1, 12.6], [x + 2, 12.6], [x + 0.6, 9.6]]), '#ffffff');
    }
  });
}

const cached = (tilt, bend, wag, face) => keep(`shark/${tilt}/${bend}/${wag}/${face}`, () => sharkArt({ tilt: (tilt / MANY) * Math.PI, bend, wag, face }));

function show(ctx, x, y, angle, bend, wag, face) {
  const left = Math.cos(angle) < 0;
  const tilt = Math.round((Math.asin(Math.max(-1, Math.min(1, Math.sin(angle)))) / Math.PI) * MANY);
  const art = cached(tilt, bend, wag, face);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (left) ctx.scale(-1, 1);
  ctx.drawImage(art, -art.width / 2, -art.height / 2);
  ctx.restore();
}

// On land. It gets worse before it gets better.
export function drawShark(ctx, { x, y, angle, state, time, length, whacked }, clock) {
  const wag = Math.round(Math.sin(clock * 30) * 1.4);
  if (state === 'warn') { // up out of the sand beside him, revving
    const up = Math.min(1, time / 0.25);
    const rev = Math.round(Math.sin(clock * 50) * Math.min(1.4, time * 2));
    return show(ctx, x - Math.cos(angle) * 10 * Math.min(1, time) + rev, y - 12 + (1 - up) * 24, angle, 0, wag, 'grin');
  }
  if (state === 'charge') return whacked ? show(ctx, x, y - 12, clock * 16, 0, 0, 'gasp') : show(ctx, x, y - 12, angle, 0, wag, 'grin');
  const heading = state === 'gone' ? angle : Math.cos(angle) < 0 ? Math.PI : 0;
  if (state === 'gone') { // a caterpillar now
    const beat = Math.sin(clock * 13);
    return show(ctx, x, y - 9 - Math.round(Math.max(0, beat) * 5), heading, Math.round(beat * 2), 0, 'gasp');
  }
  // Three big flops, a pause in which it looks at you, and three more
  const burst = time % 1.1;
  const flopping = burst < 0.72;
  const hop = flopping ? Math.abs(Math.sin((burst / 0.24) * Math.PI)) : 0;
  const curl = flopping ? (Math.floor(burst / 0.12) % 2 ? 3 : -2) : 1;
  show(ctx, x, y - 10 - Math.round(hop * 15), heading + (flopping ? (Math.floor(burst / 0.24) % 2 ? 0.35 : -0.35) : 0), curl, flopping ? wag : 0, 'gasp');
  if (!flopping && Math.floor(burst * 12) % 2) { ctx.fillStyle = '#8fd8ff'; ctx.fillRect(Math.round(x) + (Math.cos(heading) < 0 ? -26 : 24), Math.round(y) - 26, 2, 3); }
}
