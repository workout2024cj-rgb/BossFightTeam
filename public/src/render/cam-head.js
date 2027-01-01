// Cameron's face: curtain bangs parted in the middle, thick brows, grey-blue eyes and half a smile.
// On the battlefield, and 36 by 36 beside his health bar. Origin of a small head: its middle, 17 pixels above the chin.

import { OUTLINE, capsule, makeCanvas, rect } from './pixels.js';
import { keep } from './scene-kit.js';

export const SKIN = ['#b97a5c', '#dc9f7c', '#f3c4a0', '#ffe2c6']; // deep, shade, base, light
export const BROWN = ['#2a1a16', '#452b20', '#6b4530', '#94664a', '#c2906a'];
export const BLUE = ['#15246b', '#1f4fc4', '#2f86f5', '#6cc0ff', '#c9efff'];
export const GOLD = ['#a86a14', '#e0a024', '#ffd24a', '#fff2b0', '#ffffff'];
const LIT = ['#8a4a14', '#c9821e', '#f2b63a', '#ffe07a', '#ffffff']; // his hair in the last act
const BROW = '#33201a';
const IRIS = '#6f93b0';
const LIP = '#b8605c';
const MOUTH = '#54202a';
const TEETH = '#fffaf0';

// The left half: o outline, 0 to 4 hair from dark to shining, s skin, d shade, l light. Rows from 6 above the origin.
const HAIR = [
  '......ooooo.',
  '....oo22332o',
  '...o22333211',
  '..o223343221',
  '..o233432210',
  '.o2234332210',
  '.o233432210s',
  '.o23433210ss',
  '.o2333210dss',
  '.o223321dsss',
  '.o122321dsss',
  '.o12321dssss',
  '.o1232o.....',
  '.o1232o.....',
  '.o1232o.....',
  '.o1232o.....',
  '.o1121o.....',
  'o11221o.....',
  'o12210o.....',
  '.o210o......',
  '..ooo.......',
];
const BACK = [
  '......oooooo',
  '....oo223321',
  '...o22334321',
  '..o223343321',
  '..o223433221',
  '.o2234332211',
  '.o2334322121',
  '.o2343322121',
  '.o2333221211',
  '.o2233221221',
  '.o1233212221',
  '.o1223212321',
  '.o1223212321',
  '.o1122112321',
  '..o122112211',
  '..o122111211',
  '..o112101210',
  '..o11o010110',
  '...o1oo0oo1o',
  '....o..o...o',
];
// Act 3: gravity has stopped applying to it. [foot x, y, tip x, y, width], from the back to the front
const SPIKES = [[-8, 7, -14, 1, 3], [8, 7, 15, 2, 3], [-8, 3, -16, -5, 4], [8, 3, 16, -4, 4], [-6, 0, -12, -13, 4.5], [6, 0, 13, -12, 4.5], [3, -1, 8, -17, 4.5], [-3, -1, -5, -18, 4.5], [0, 1, 2, -13, 4]];
function spikes(ctx, x, y, tones, big = 1) {
  const tip = ([ax, ay, bx, by], t) => [x + (ax + (bx - ax) * t) * big, y + (ay + (by - ay) * t) * big];
  for (const k of SPIKES) capsule(ctx, ...tip(k, 0), ...tip(k, 1), k[4] * big + 1, 1, OUTLINE);
  SPIKES.forEach((k, i) => {
    capsule(ctx, ...tip(k, 0), ...tip(k, 1), k[4] * big, 0.3, tones[1]);
    capsule(ctx, tip(k, 0.1)[0] - 1, tip(k, 0.1)[1], tip(k, 0.9)[0] - 0.4, tip(k, 0.9)[1], k[4] * big - 1.6, 0.3, tones[2]);
    capsule(ctx, tip(k, 0.3)[0] - 1.4, tip(k, 0.3)[1], tip(k, 0.85)[0] - 0.4, tip(k, 0.85)[1], 0.7, 0.3, tones[i % 2 ? 4 : 3]);
  });
}
// The hairline, swept back from the parting, and the sides
function swept(ctx, x, y, tones) {
  for (const s of [-1, 1]) {
    const at = (d, w) => (s < 0 ? x - d - w : x + d);
    for (const [d, row, w, tone] of [[0, -1, 7, 2], [0, 0, 7, 2], [0, 1, 7, 1], [1, 2, 7, 1], [3, 3, 5, 1], [5, 4, 3, 1], [6, 5, 2, 0], [6, 6, 2, 1], [6, 7, 2, 1], [7, 8, 1, 1], [7, 9, 1, 0], [2, 1, 3, 2], [4, 2, 2, 3]]) rect(ctx, at(d, w), y + row, w, 1, tones[tone]);
    rect(ctx, at(8, 1), y + 3, 1, 8, OUTLINE);
  }
  rect(ctx, x - 1, y + 1, 2, 1, tones[0]);
}

function face(ctx, x, y, mood, look, lit) {
  // A jaw, not a box
  rect(ctx, x - 6, y - 1, 12, 5, SKIN[2]); rect(ctx, x - 5, y, 10, 1, SKIN[1]);
  const half = [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 4, 3];
  half.forEach((w, i) => rect(ctx, x - w - 1, y + 3 + i, w * 2 + 2, 1, OUTLINE)); rect(ctx, x - 3, y + 18, 6, 1, OUTLINE);
  half.forEach((w, i) => { rect(ctx, x - w, y + 3 + i, w * 2, 1, SKIN[2]); rect(ctx, x + w - 2, y + 3 + i, 2, 1, SKIN[1]); });
  rect(ctx, x - 3, y + 17, 6, 1, SKIN[1]); rect(ctx, x - 5, y + 11, 2, 2, SKIN[3]);
  const mad = mood === 'shout' || mood === 'stern';
  const high = mood === 'gasp' ? -1 : 0;
  // Thick brows, one of them never convinced
  rect(ctx, x - 6, y + 6 + high, 5, 2, BROW); rect(ctx, x + 1, y + (mood === 'smug' ? 5 : 6) + high, 5, 2, BROW);
  if (mad) { rect(ctx, x - 2, y + 8, 1, 1, BROW); rect(ctx, x + 1, y + 8, 1, 1, BROW); rect(ctx, x - 6, y + 6, 2, 1, SKIN[2]); rect(ctx, x + 4, y + 6, 2, 1, SKIN[1]); } else rect(ctx, x + 5, y + (mood === 'smug' ? 5 : 6) + high, 1, 1, SKIN[1]);
  for (const ex of [x - 5, x + 2]) {
    if (mood === 'dizzy') { for (const [a, b] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) rect(ctx, ex + a, y + 8 + b, 1, 1, OUTLINE); continue; }
    if (mood === 'happy') { rect(ctx, ex, y + 10, 1, 1, OUTLINE); rect(ctx, ex + 1, y + 9, 1, 1, OUTLINE); rect(ctx, ex + 2, y + 10, 1, 1, OUTLINE); continue; }
    if (mood === 'calm' || mood === 'yawn' || mood === 'cry') { rect(ctx, ex, y + 10, 3, 1, OUTLINE); rect(ctx, ex, y + 9, 3, 1, SKIN[1]); if (mood === 'cry') rect(ctx, ex + 1, y + 11, 1, 4, '#8fd8ff'); continue; }
    if (lit) { rect(ctx, ex, y + 8, 3, 1, OUTLINE); rect(ctx, ex, y + 9, 3, 2, '#fff2b0'); rect(ctx, ex + 1, y + 9, 1, 2, '#ffffff'); rect(ctx, ex, y + 11, 3, 1, '#e0a024'); continue; }
    const tall = mood === 'gasp' ? 3 : 2;
    rect(ctx, ex, y + 9, 3, tall, '#ffffff'); rect(ctx, ex + 1 + look, y + 9, 1, tall, IRIS); rect(ctx, ex + 1 + look, y + 10, 1, 1, '#3c5a78');
    rect(ctx, ex, y + 8, 3, 1, mood === 'gasp' ? SKIN[2] : OUTLINE);
  }
  rect(ctx, x, y + 10, 1, 3, SKIN[1]); rect(ctx, x - 1, y + 12, 1, 1, SKIN[1]);
  const m = y + 14;
  if (mood === 'shout') { rect(ctx, x - 4, m - 1, 8, 4, OUTLINE); rect(ctx, x - 3, m - 1, 6, 3, MOUTH); rect(ctx, x - 3, m - 1, 6, 1, TEETH); rect(ctx, x - 1, m + 1, 3, 1, '#e07f86'); } else if (mood === 'yawn') { rect(ctx, x - 2, m - 1, 5, 4, OUTLINE); rect(ctx, x - 1, m - 1, 3, 4, MOUTH); rect(ctx, x - 1, m + 2, 3, 1, '#e07f86'); } else if (mood === 'gasp' || mood === 'dizzy') { rect(ctx, x - 1, m, 3, 2, MOUTH); } else if (mood === 'cry') { rect(ctx, x - 2, m, 5, 1, MOUTH); rect(ctx, x - 3, m + 1, 1, 1, MOUTH); rect(ctx, x + 3, m + 1, 1, 1, MOUTH); } else if (mood === 'happy') { rect(ctx, x - 4, m - 1, 1, 1, LIP); rect(ctx, x + 3, m - 1, 1, 1, LIP); rect(ctx, x - 3, m, 6, 1, TEETH); rect(ctx, x - 2, m + 1, 4, 1, LIP); } else if (mood === 'stern') { rect(ctx, x - 2, m + 1, 5, 1, LIP); } else if (mood === 'calm') { rect(ctx, x - 2, m, 4, 1, LIP); rect(ctx, x + 2, m - 1, 1, 1, LIP); } else { // half a smile. The other half costs extra.
    rect(ctx, x - 2, m + 1, 4, 1, LIP); rect(ctx, x + 2, m, 2, 1, LIP); rect(ctx, x + 4, m - 1, 1, 1, '#8f4547');
  }
}

const toned = (tones) => ({ o: OUTLINE, 0: tones[0], 1: tones[1], 2: tones[2], 3: tones[3], 4: tones[4], s: SKIN[2], d: SKIN[1], l: SKIN[3] });

function paintHead(ctx, x, y, { form, back, look, mood, hair, lit }) {
  const tones = form === 'liberal' ? BLUE : hair === 'up' && lit ? LIT : BROWN;
  if (hair === 'up') spikes(ctx, x, y, tones);
  if (hair === 'up' && !back) { face(ctx, x, y, mood, look, lit); swept(ctx, x, y, tones); return; }
  const shape = back ? BACK : HAIR;
  if (!back) face(ctx, x, y, mood, look, lit); else { rect(ctx, x - 5, y + 8, 10, 11, OUTLINE); rect(ctx, x - 4, y + 8, 8, 11, SKIN[1]); rect(ctx, x - 4, y + 14, 3, 5, SKIN[2]); }
  const top = y - 6;
  const pal = toned(tones);
  shape.forEach((row, i) => {
    if (hair === 'up' && i < 6) return; // the spikes are there
    for (const mirror of [false, true]) {
      for (let k = 0; k < row.length; k++) {
        let c = pal[row[k]];
        if (!c || ('sdl'.includes(row[k]))) continue; // the face is already there
        if (mirror && '234'.includes(row[k])) c = tones[row[k] - 1]; // the far side is darker
        const root = form === 'liberal' && '1234'.includes(row[k]) ? 2.6 - (11 - k) * 0.45 - i : 0; // a thin line of honesty along the parting
        if (root > 0.6) c = '#3a2a40';
        rect(ctx, mirror ? x + 11 - k : x - 12 + k, top + i, 1, 1, c);
      }
    }
  });
  if (back) return;
  const [dark, , base, light] = tones;
  // It has been like this all day
  for (const [a, b, w, c] of [[2, -7, 2, OUTLINE], [4, -6, 1, base], [-8, -6, 2, OUTLINE], [-4, 4, 1, light], [-3, 5, 1, base], [-4, 5, 1, base], [-2, 6, 1, dark], [5, 6, 1, dark], [5, 7, 1, base], [-12, 2, 1, OUTLINE], [11, 7, 1, OUTLINE]]) rect(ctx, x + a, y + b, w, 1, c);
  if (form === 'liberal') { rect(ctx, x + 6, y + 4, 3, 3, OUTLINE); rect(ctx, x + 6, y + 4, 2, 2, '#ffd24a'); rect(ctx, x + 6, y + 4, 1, 1, '#ffffff'); } // a hair clip
}

/** form 'liberal' | 'daddy'; face: smug, happy, shout, gasp, dizzy, calm, yawn, cry, stern; hair: 'up'; lit: his eyes glow */
export function drawCamHead(ctx, x, y, { form = 'daddy', back = false, look = 0, face: mood = 'smug', hair = '', lit = false } = {}) {
  const sprite = keep(`cam-head/${form}${back}${look}${mood}${hair}${lit}`, () => { const made = makeCanvas(44, 46); paintHead(made.ctx, 22, 24, { form, back, look, mood, hair, lit }); return made.canvas; });
  ctx.drawImage(sprite, x - 22, y - 24);
}

// --- 36 by 36, for the health bar and the title ---

const MOODS = { normal: 'smug', taunting: 'happy', singing: 'shout', staggered: 'dizzy', crying: 'cry', happy: 'happy' };
const STAGE = { liberal: ['#ff9fd0', '#8a5a78', '#a8708e', '#f0a8c8'], daddy: ['#ffd24a', '#5a4a8a', '#7a68ae', '#e0a024'] }; // border, backdrop, its light

// Half of his hair: how far it reaches out and where the face begins, for every row from the top
const OUTER = [0, 5, 8, 10, 11, 12, 13, 13, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 15, 15, 15, 16, 16, 15, 14, 12];
const INNER = [0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10];
const LOCKS = [1, 2, 3, 3, 2, 1, 2, 3, 2, 1, 0]; // from the parting outwards
function curtains(ctx, c, y, tones, liberal) {
  for (const s of [-1, 1]) {
    const put = (d, row, color) => rect(ctx, s < 0 ? c - 1 - d : c + d, y + row, 1, 1, color);
    OUTER.forEach((out, row) => {
      if (!row) return;
      const from = INNER[row];
      for (let d = from; d <= out; d++) {
        const v = (d - from) / Math.max(1, out - from);
        let tone = LOCKS[Math.min(10, Math.floor(v * 11))];
        const shine = row > 3 && row < 11 && Math.abs(d - (row - 1) * 0.95) < 1.3; // the light runs along the lock
        if (shine && tone > 1) tone = 4;
        if (row > 20 && tone > 1) tone -= 1;
        if (s > 0 && tone > 1) tone -= 1;
        put(d, row, d === out ? OUTLINE : d === from && row > 5 ? tones[0] : tones[tone]);
      }
    });
    for (let d = 0; d <= 5; d++) put(d, 0, OUTLINE);
    for (let d = 10; d <= 12; d++) put(d, 30, OUTLINE);
  }
  // The one lock that will not be told
  for (const [a, b, w, tone] of [[-5, 9, 1, 2], [-6, 10, 2, 2], [-7, 11, 2, 3], [-7, 12, 1, 1], [5, 9, 1, 1], [5, 10, 1, 1], [6, 11, 2, 1], [7, 12, 1, 0]]) rect(ctx, c + a, y + b, w, 1, tones[tone]);
  rect(ctx, c + 3, y - 1, 3, 1, OUTLINE); rect(ctx, c + 3, y, 2, 1, tones[2]);
  rect(ctx, c - 1, y + 1, 2, 4, liberal ? '#3a2a40' : tones[0]);
  if (liberal) { rect(ctx, c + 9, y + 10, 5, 4, OUTLINE); rect(ctx, c + 9, y + 10, 4, 3, '#ffd24a'); rect(ctx, c + 9, y + 10, 2, 1, '#ffffff'); }
}

/** In the temple his portrait keeps up with the acts: laurels, a headband, and then gold. `bare` leaves out the picture frame. */
export function drawCamPortrait(ctx, x, y, mood, form, act = 1, bare = false) {
  const liberal = form === 'liberal';
  const look = MOODS[mood] ?? 'smug';
  const art = keep(`cam-portrait/${form}/${look}/${liberal ? 1 : act}/${bare}`, () => { const made = makeCanvas(40, 40); made.ctx.translate(2, 2); paintPortrait(made.ctx, liberal, look, liberal ? 1 : act, bare); return made.canvas; });
  ctx.drawImage(art, x - 2, y - 2);
}

function paintPortrait(ctx, liberal, mood, act, bare) {
  const final = act >= 3;
  const [border, back, lit, rim] = STAGE[liberal ? 'liberal' : 'daddy'];
  if (!bare) { rect(ctx, -2, -2, 40, 40, OUTLINE); rect(ctx, -1, -1, 38, 38, border); rect(ctx, 0, 0, 36, 36, back); }
  ctx.beginPath(); ctx.rect(0, 0, 36, 36); ctx.clip();
  const [c, top] = [18, 3];
  for (let i = 0; i < 12 && !bare; i++) { const a = (i / 12) * Math.PI * 2; for (let d = 14; d < 28; d++) rect(ctx, Math.round(c + Math.cos(a) * d), Math.round(17 + Math.sin(a) * d), 2, 2, lit); }
  const tones = liberal ? BLUE : final ? LIT : BROWN;
  if (final) spikes(ctx, c, 10, LIT, 1.25);
  // Hair behind the neck, the neck, and what he wears
  if (!final) { rect(ctx, c - 13, 22, 26, 11, OUTLINE); rect(ctx, c - 12, 22, 24, 10, tones[0]); }
  rect(ctx, c - 5, 27, 10, 8, SKIN[1]); rect(ctx, c - 5, 30, 10, 1, SKIN[0]); rect(ctx, c - 4, 32, 4, 3, SKIN[2]);
  if (liberal) {
    rect(ctx, c - 15, 32, 30, 5, OUTLINE); rect(ctx, c - 14, 33, 28, 4, '#ffb3da'); rect(ctx, c - 14, 33, 6, 1, '#ffd3ea'); rect(ctx, c + 8, 33, 6, 4, '#e58fc0');
    rect(ctx, c - 6, 32, 12, 2, OUTLINE); rect(ctx, c - 5, 32, 10, 1, '#fff4e2'); rect(ctx, c + 9, 33, 3, 3, '#ffd24a'); rect(ctx, c + 10, 34, 1, 1, '#e5364f');
  } else {
    rect(ctx, c - 17, 32, 34, 5, OUTLINE); rect(ctx, c - 16, 33, 32, 4, SKIN[2]); rect(ctx, c - 16, 33, 9, 1, SKIN[3]); rect(ctx, c + 8, 33, 8, 4, SKIN[1]); rect(ctx, c, 34, 1, 2, SKIN[0]);
    for (const s of [-1, 1]) { rect(ctx, s < 0 ? 0 : c + 12, 32, 6, 4, OUTLINE); rect(ctx, s < 0 ? 0 : c + 13, 33, 5, 3, GOLD[1]); rect(ctx, s < 0 ? 0 : c + 13, 33, 4, 1, GOLD[3]); }
  }
  for (const [d, row] of [[5, 31], [4, 32], [3, 33], [1, 34]]) for (const s of [-1, 1]) { rect(ctx, c + (s < 0 ? -d - 1 : d), row, 2, 1, '#7a84a0'); rect(ctx, c + (s < 0 ? -d - 1 : d), row, 1, 1, '#ffffff'); } // the chain
  // The face: cheekbones, a jaw, a chin
  const half = (row) => (row < 22 ? 10 : row < 24 ? 9 : row < 26 ? 8 : row < 28 ? 7 : row < 29 ? 5 : 4);
  for (let row = 5; row < 31; row++) rect(ctx, c - half(row) - 1, row, half(row) * 2 + 2, 1, OUTLINE);
  for (let row = 5; row < 30; row++) { const w = half(row); rect(ctx, c - w, row, w * 2, 1, SKIN[2]); rect(ctx, c + w - 3, row, 3, 1, SKIN[1]); rect(ctx, c - w, row, 1, 1, row > 21 ? SKIN[1] : SKIN[3]); }
  rect(ctx, c - 3, 29, 6, 1, SKIN[1]); rect(ctx, c - 8, 20, 3, 2, SKIN[3]); rect(ctx, c - 2, 8, 4, 3, SKIN[3]); rect(ctx, c - 1, 27, 2, 1, SKIN[3]);
  const mad = mood === 'shout';
  const sad = mood === 'cry';
  for (const s of [-1, 1]) {
    const ex = s < 0 ? c - 8 : c + 3;
    // Brows with a personality of their own
    const by = 13 + (mood === 'happy' ? -1 : 0) - (mood === 'smug' && s > 0 ? 2 : 0);
    for (let k = 0; k < 7; k++) { const inward = s < 0 ? k : 6 - k; const dip = mad ? (inward > 3 ? 1 : 0) : sad ? (inward > 3 ? -1 : 0) : inward < 2 ? 1 : 0; rect(ctx, ex - (s < 0 ? 1 : 1) + k, by + dip, 1, inward < 1 ? 1 : 2, BROW); }
    if (mood === 'dizzy') { for (let i = 0; i < 4; i++) { rect(ctx, ex + i, 16 + i, 1, 1, OUTLINE); rect(ctx, ex + 3 - i, 16 + i, 1, 1, OUTLINE); } continue; }
    if (mood === 'happy') { rect(ctx, ex, 18, 1, 2, OUTLINE); rect(ctx, ex + 1, 17, 3, 1, OUTLINE); rect(ctx, ex + 4, 18, 1, 2, OUTLINE); rect(ctx, ex + 1, 19, 3, 1, SKIN[1]); continue; }
    if (sad) { rect(ctx, ex, 17, 5, 1, OUTLINE); rect(ctx, ex, 16, 1, 1, OUTLINE); rect(ctx, ex + 4, 16, 1, 1, OUTLINE); rect(ctx, ex + 1, 18, 3, 9, '#5fb8f0'); rect(ctx, ex + 1, 18, 1, 9, '#c8f0ff'); continue; }
    if (final) { rect(ctx, ex, 16, 5, 1, OUTLINE); rect(ctx, ex - 1, 17, 7, 3, '#ffd24a'); rect(ctx, ex, 17, 5, 3, '#fff2b0'); rect(ctx, ex + 1, 17, 3, 2, '#ffffff'); rect(ctx, ex + 1, 20, 3, 1, '#e0a024'); continue; }
    rect(ctx, ex, 16, 5, 1, OUTLINE); rect(ctx, s < 0 ? ex - 1 : ex + 5, 17, 1, 1, OUTLINE);
    rect(ctx, ex, 17, 5, 3, '#ffffff'); rect(ctx, ex + 1, 17, 3, 3, '#7f9db8'); rect(ctx, ex + 1, 19, 3, 1, '#a9c6da'); rect(ctx, ex + 2, 17, 1, 2, '#22303e'); rect(ctx, ex + 1, 17, 1, 1, '#ffffff');
    if (mood === 'smug') rect(ctx, ex, 17, 5, 1, SKIN[1]), rect(ctx, ex + 2, 18, 1, 1, '#22303e'); // lids at half past unimpressed
    rect(ctx, ex + 1, 20, 3, 1, SKIN[1]);
  }
  rect(ctx, c, 16, 1, 5, SKIN[1]); rect(ctx, c - 1, 16, 1, 5, SKIN[3]); rect(ctx, c - 2, 22, 4, 1, SKIN[0]); rect(ctx, c - 1, 21, 2, 1, SKIN[3]);
  if (mad) { rect(ctx, c - 5, 24, 10, 5, OUTLINE); rect(ctx, c - 4, 24, 8, 4, MOUTH); rect(ctx, c - 4, 24, 8, 1, TEETH); rect(ctx, c - 2, 26, 5, 2, '#e07f86'); } else if (mood === 'happy') { rect(ctx, c - 6, 23, 1, 1, LIP); rect(ctx, c + 5, 23, 1, 1, LIP); rect(ctx, c - 5, 24, 10, 2, TEETH); rect(ctx, c - 5, 24, 10, 1, '#ffffff'); rect(ctx, c - 4, 26, 8, 1, LIP); } else if (mood === 'dizzy') { rect(ctx, c - 2, 24, 4, 3, OUTLINE); rect(ctx, c - 1, 25, 2, 1, '#e07f86'); } else if (sad) { rect(ctx, c - 4, 24, 8, 3, OUTLINE); rect(ctx, c - 3, 25, 6, 2, MOUTH); rect(ctx, c - 5, 26, 1, 1, OUTLINE); rect(ctx, c + 4, 26, 1, 1, OUTLINE); } else { // he knows
    rect(ctx, c - 4, 25, 7, 1, '#8f4547'); rect(ctx, c + 3, 24, 2, 1, '#8f4547'); rect(ctx, c + 5, 23, 1, 1, '#8f4547'); rect(ctx, c - 2, 26, 4, 1, '#d98a80'); rect(ctx, c + 6, 22, 1, 2, SKIN[0]);
  }
  if (final) {
    for (const s of [-1, 1]) for (const [d, row, w, tone] of [[0, 4, 11, 2], [0, 5, 11, 2], [0, 6, 11, 1], [1, 7, 10, 1], [3, 8, 8, 1], [5, 9, 6, 1], [7, 10, 4, 1], [8, 11, 3, 0], [9, 12, 2, 1], [9, 13, 2, 1], [9, 14, 2, 1], [10, 15, 1, 1], [10, 16, 1, 0], [2, 5, 4, 3], [5, 7, 3, 3], [7, 9, 2, 3]]) rect(ctx, s < 0 ? c - d - w : c + d, row, w, 1, tones[tone]);
    if (!bare) rect(ctx, 0, 35, 36, 1, rim);
    return;
  }
  curtains(ctx, c, top - 2, tones, liberal);
  if (act === 2) { rect(ctx, c - 15, 6, 30, 6, OUTLINE); rect(ctx, c - 14, 7, 28, 4, GOLD[1]); rect(ctx, c - 14, 7, 26, 1, GOLD[3]); rect(ctx, c - 14, 8, 19, 2, GOLD[2]); rect(ctx, c - 2, 7, 5, 4, '#ffffff'); rect(ctx, c - 1, 8, 3, 1, GOLD[0]); rect(ctx, c - 1, 8, 1, 2, GOLD[0]); rect(ctx, c - 1, 10, 3, 1, GOLD[0]); } else if (!liberal) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { // the laurels he rests on
    const [lx, ly] = [c + s * (4 + i * 2) - (s < 0 ? 2 : 0), [1, 1, 2, 4, 6, 9][i]];
    rect(ctx, lx - 1, ly - 2, 5, 4, OUTLINE); rect(ctx, lx, ly - 1, 3, 2, i % 2 ? '#3f7a34' : '#5fa844'); rect(ctx, lx + (s < 0 ? 0 : 1), ly - 1, 2, 1, '#a6e070');
  }
  if (!bare) rect(ctx, 0, 35, 36, 1, rim);
}
