// What flies, lies and glows in Cameron's fights.

import { auraBeams, flexLanes, shadows, wallParts } from '../sim/cameron/shapes.js';
import { paintBack } from './cam-ambience.js';
import { BOTTOM, LEFT, RIGHT, TOP, beam, bigArrow, crossOut, drawMetal, edged, glowing, momentOf, moveIcon, now, soft } from './cam-fx.js';
import { drawText, textWidth } from './font.js';
import { drawCannonball } from './kj-props.js';
import { OUTLINE, disc, makeCanvas, rect } from './pixels.js';
import { drawShadow } from './player-view.js';
import { chance, clamp01, ease, easeIn, keep, mix } from './scene-kit.js';

const TURN = Math.PI * 2;
const BACK = '#8ff0ff'; // the colour of anything on its way back to him
const PARRY = '#ff9a28';
const ABS = 26; // pixels above his feet

// ---- Protest signs ----
const SLOGANS = [['ME'], ['NO'], ['OAT MILK', 'NOW'], ['HONK'], ['MORE', 'NAPS'], ['SNACKS', 'FOR ALL'], ['I MADE', 'THIS'], ['UGH'], ['DOWN WITH', 'UP'], ['FREE', 'REFILLS'], ['VIBES', 'ONLY'], ['ASK ME', 'WHY']];
const BOARDS = [['#fffaf0', '#e5263c'], ['#ffd0e4', '#8d2fa0'], ['#c8f0ff', '#1f5aa8'], ['#fff0a8', '#3a2a4a'], ['#d6f5c8', '#1f6a4a']];
const signArt = (i, edge) => keep(`cam/sign/${i}/${edge}`, () => {
  const rows = SLOGANS[i % SLOGANS.length];
  const [paper, ink] = BOARDS[i % BOARDS.length];
  const scale = rows.length === 1 ? 2 : 1;
  const w = Math.max(...rows.map((r) => textWidth(r, scale))) + 8;
  const h = rows.length * (5 * scale + 2) + 5;
  const { canvas, ctx } = makeCanvas(w + 2, h + 17);
  const mid = (w >> 1) + 1;
  rect(ctx, mid - 2, h - 2, 5, 18, OUTLINE); rect(ctx, mid - 1, h, 3, 15, '#b07a4a'); rect(ctx, mid - 1, h, 1, 15, '#d9a873');
  rect(ctx, 0, 0, w + 2, h + 2, OUTLINE); rect(ctx, 1, 1, w, h, paper); rect(ctx, 1, 1, w, 1, '#ffffff'); rect(ctx, 1, h, w, 1, mix(paper, '#3a2a4a', 0.25));
  rows.forEach((row, k) => drawText(ctx, row, mid, 4 + k * (5 * scale + 2), ink, { scale, align: 'center' }));
  rect(ctx, 2, 2, 2, 1, '#9a93b0'); rect(ctx, w - 1, 2, 2, 1, '#9a93b0'); // staples
  return edged(canvas, edge);
});
// It spins round its own stick, so you can still read it
function drawSign(ctx, s, clock) {
  const back = s.state === 'reflected';
  const art = signArt(s.id % SLOGANS.length, back ? BACK : PARRY);
  const spin = Math.sqrt(Math.abs(Math.cos(clock * (back ? 18 : 8) + s.id))); // longest when it faces you
  const w = Math.max(5, Math.round(art.width * spin));
  for (let i = 3; i >= 0; i--) {
    ctx.globalAlpha = i ? 0.34 - i * 0.08 : 1;
    ctx.save();
    ctx.translate(Math.round(s.x - s.vx * 0.024 * i), Math.round(s.y - 12 - s.vy * 0.024 * i));
    ctx.rotate(Math.sin(clock * 6 + s.id) * 0.2 + Math.sign(s.vx || 1) * 0.16);
    ctx.drawImage(art, -(w >> 1), -(art.height >> 1), w, art.height);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

// ---- Weight plates ----
const KILOS = ['#d8344f', '#2f7ad0', '#35a860', '#8d5cff'];
const plateArt = (i, frame, edge) => keep(`cam/plate/${i % KILOS.length}/${frame}/${edge}`, () => {
  const { canvas, ctx } = makeCanvas(25, 25);
  const color = KILOS[i % KILOS.length];
  disc(ctx, 12, 12, 12, edge); disc(ctx, 12, 12, 11, OUTLINE); disc(ctx, 12, 12, 10, mix(color, '#14101c', 0.35)); disc(ctx, 12, 11, 9, color); disc(ctx, 12, 12, 7, mix(color, '#14101c', 0.3)); disc(ctx, 12, 12, 4, '#c9cfe0'); disc(ctx, 12, 12, 3, '#8d95b0'); disc(ctx, 12, 12, 1, OUTLINE);
  const a = (frame / 12) * TURN;
  for (const [t, r, c] of [[0, 8, '#ffffff'], [Math.PI, 8, '#ffffff'], [Math.PI / 2, 8, mix(color, '#ffffff', 0.5)], [-Math.PI / 2, 8, mix(color, '#ffffff', 0.5)]]) { const [x, y] = [12 + Math.cos(a + t) * r, 12 + Math.sin(a + t) * r]; rect(ctx, Math.round(x) - 1, Math.round(y) - 1, 3, 3, c); }
  rect(ctx, 6, 4, 5, 1, mix(color, '#ffffff', 0.6)); rect(ctx, 4, 6, 1, 3, mix(color, '#ffffff', 0.6));
  return canvas;
});
function drawPlate(ctx, s, clock) {
  const back = s.state === 'reflected';
  const way = Math.atan2(s.vy, s.vx);
  const frame = ((Math.floor(clock * (back ? 34 : 20) * (s.vx < 0 ? -1 : 1) + s.id * 3) % 12) + 12) % 12;
  const art = plateArt(s.id, frame, back ? BACK : PARRY);
  const w = Math.round(25 * (0.42 + 0.58 * Math.abs(Math.cos(way)))); // rolling away, you see it from the front
  const hop = Math.abs(Math.sin(clock * 15 + s.id)) * 2;
  for (let i = 4; i > 0; i--) { ctx.globalAlpha = 0.34 - i * 0.07; disc(ctx, Math.round(s.x - s.vx * 0.022 * i), Math.round(s.y - 9 - s.vy * 0.022 * i), 9 - i, back ? BACK : KILOS[s.id % KILOS.length]); }
  ctx.globalAlpha = 1;
  ctx.drawImage(art, Math.round(s.x) - (w >> 1), Math.round(s.y - 21 - hop), w, 25);
}

function drawBall(ctx, s) {
  const back = s.state === 'reflected';
  const [x, y] = [Math.round(s.x), Math.round(s.y - 8)];
  for (let i = 6; i > 0; i--) { ctx.globalAlpha = 0.48 - i * 0.07; disc(ctx, Math.round(x - s.vx * 0.018 * i), Math.round(y - s.vy * 0.018 * i), 8 - i, back ? BACK : i % 2 ? '#ffd36b' : PARRY); }
  ctx.globalAlpha = 1;
  disc(ctx, x, y, 9, back ? BACK : PARRY); disc(ctx, x, y, 8, '#ffffff');
  drawCannonball(ctx, x, y, !back);
}

// ---- Iced coffee ----
const cupArt = (frame) => keep(`cam/cup/${frame}`, () => {
  const { canvas, ctx } = makeCanvas(32, 32);
  ctx.translate(16, 16); ctx.rotate((frame / 12) * TURN);
  rect(ctx, 2, -16, 4, 10, OUTLINE); rect(ctx, 3, -15, 2, 9, '#5fc08a');
  rect(ctx, -6, -9, 13, 4, OUTLINE); rect(ctx, -5, -8, 11, 2, '#f4fbff');
  for (let y = 0; y < 15; y++) { const half = 6 - Math.floor(y / 5); rect(ctx, -half - 1, -6 + y, half * 2 + 3, 1, OUTLINE); if (y < 14) { rect(ctx, -half, -6 + y, half * 2 + 1, 1, y < 2 ? '#dff4ff' : y < 5 ? '#f3e2c4' : y < 8 ? '#d9ae7c' : '#9a6238'); rect(ctx, -half + 1, -6 + y, 1, 1, '#ffffff'); } }
  for (const [x, y] of [[-1, -3], [2, 0], [-2, 3]]) { rect(ctx, x, y, 3, 3, '#eafaff'); rect(ctx, x, y, 2, 1, '#ffffff'); }
  rect(ctx, -2, 5, 5, 2, '#ffffff'); rect(ctx, -1, 5, 1, 1, '#ff8ab0'); rect(ctx, 1, 5, 1, 1, '#ff8ab0');
  return canvas;
});
const arc = (c, t) => ({ x: c.from.x + (c.to.x - c.from.x) * t, y: c.from.y + (c.to.y - c.from.y) * t - 26 * (1 - t) - Math.sin(t * Math.PI) * 72 });
function drawCup(ctx, c, clock) {
  const t = clamp01(c.time / (c.air || 1));
  for (let i = 6; i > 0; i--) { // what it loses on the way
    const p = arc(c, Math.max(0, t - i * 0.04));
    if (t > i * 0.04) { rect(ctx, Math.round(p.x + Math.sin(i * 5 + c.id) * 3), Math.round(p.y + i), i % 3 ? 2 : 3, i % 3 ? 2 : 3, ['#dff4ff', '#c9935a', '#f3e2c4'][i % 3]); }
  }
  const { x, y } = arc(c, t);
  ctx.drawImage(cupArt(Math.floor(clock * 20 + c.id * 5) % 12), Math.round(x) - 16, Math.round(y) - 16);
}

// ---- Hot takes ----
const TAKES = ['ACTUALLY', 'HOT TAKE', 'UM', 'RATIO', 'WELL', 'PER MY LAST POST', 'NO OFFENSE', 'SOURCE?', 'BUT', 'AS A POET', 'THREAD 1/47', 'LET ME FINISH', 'BRO', 'YIKES', 'WRONG'];
const TAKE_INKS = [['#ffffff', '#c2183a'], ['#ffe3e8', '#a01030'], ['#ffd0d8', '#7a0c24']];
const takeArt = (text, ink, w, h) => keep(`cam/take/${text}/${ink}/${w}/${h}`, () => {
  const [paper, color] = TAKE_INKS[ink];
  const { canvas, ctx } = makeCanvas(w, h);
  const box = (g, c) => { rect(ctx, 2 + g, g, w - 4 - g * 2, h - 3 - g * 2, c); rect(ctx, g, 2 + g, w - g * 2, h - 7 - g * 2, c); rect(ctx, 1 + g, 1 + g, w - 2 - g * 2, h - 5 - g * 2, c); };
  box(0, OUTLINE); box(1, '#ff3048'); box(2, paper);
  rect(ctx, 5, h - 4, 5, 2, '#ff3048'); rect(ctx, 5, h - 2, 3, 1, '#ff3048'); rect(ctx, 5, h - 1, 2, 1, OUTLINE);
  drawText(ctx, text, w >> 1, (h - 4) >> 1, color, { align: 'center' });
  return canvas;
});
// The bubbles fill everything but the gap.
function drawWall(ctx, wall, parts, clock) {
  let n = wall.id * 7;
  for (const part of parts) {
    const p = { x: part.x - part.halfWidth, y: part.y - part.halfHeight, w: part.halfWidth * 2, h: part.halfHeight * 2 };
    const x1 = Math.max(LEFT, p.x);
    const x2 = Math.min(RIGHT, p.x + p.w);
    const y1 = Math.max(TOP, p.y);
    const y2 = Math.min(BOTTOM, p.y + p.h);
    if (x2 - x1 < 1 || y2 - y1 < 1) continue;
    // Along a wall that stands upright they are turned on their side: no wider than what hurts
    const upright = wall.axis === 'x';
    const [from, to] = upright ? [p.y, p.y + p.h] : [p.x, p.x + p.w];
    for (let at = from; at < to - 4;) {
      const text = TAKES[n++ % TAKES.length];
      const long = to - at;
      const fits = textWidth(text) + 12 <= long;
      const w = Math.round(fits ? Math.min(long, textWidth(text) + 14) : long);
      const last = long - w < 12 ? Math.round(long) : w;
      const art = takeArt(fits ? text : last > 20 ? 'UM' : '!', n % 3, last, 19);
      const wobble = Math.round(Math.sin(clock * 7 + n) * 1.2);
      if (upright) { ctx.save(); ctx.translate(Math.round(p.x + p.w / 2) + 9 + wobble, Math.round(at)); ctx.rotate(Math.PI / 2); ctx.drawImage(art, 0, 0); ctx.restore(); } else ctx.drawImage(art, Math.round(at), Math.round(p.y + p.h / 2 - 15) + wobble);
      at += last;
    }
  }
}

// ---- His group chat ----
const CHATS = ['this you?', 'lol', 'first', 'bruh', 'who asked', 'L', 'ok and?', 'oof', 'blocked', 'yikes'];
const chatArt = (i) => keep(`cam/chat/${i}`, () => {
  const text = CHATS[i % CHATS.length];
  const color = ['#5c7cff', '#35b8f0', '#c46cff'][i % 3];
  const w = textWidth(text) + 20;
  const { canvas, ctx } = makeCanvas(w, 19);
  const box = (g, c) => { rect(ctx, 2 + g, g, w - 4 - g * 2, 15 - g * 2, c); rect(ctx, g, 2 + g, w - g * 2, 11 - g * 2, c); };
  box(0, OUTLINE); box(1, color); rect(ctx, 3, 1, w - 6, 1, mix(color, '#ffffff', 0.5)); rect(ctx, 6, 14, 5, 3, OUTLINE); rect(ctx, 7, 13, 3, 3, color);
  disc(ctx, 8, 7, 4, '#ffffff'); disc(ctx, 8, 6, 1, color); rect(ctx, 6, 9, 5, 2, color);
  drawText(ctx, text, 15, 5, '#ffffff');
  return canvas;
});
function drawComment(ctx, c) {
  const t = clamp01(c.time / (c.fuse || 1));
  const art = chatArt(c.id);
  const up = (1 - easeIn(t) * 0.5 - t * 0.5) * 210;
  if (c.time > (c.fuse || 1)) return;
  for (let i = 1; i < 4; i++) { ctx.globalAlpha = 0.3 - i * 0.07; ctx.drawImage(art, Math.round(c.x - art.width / 2), Math.round(c.y - 14 - up - i * 7)); }
  ctx.globalAlpha = 1;
  ctx.drawImage(art, Math.round(c.x - art.width / 2), Math.round(c.y - 14 - up));
}

// ---- Cancelled ----
const stampArt = () => keep('cam/stamp', () => { // as big as a fridge
  const { canvas, ctx } = makeCanvas(76, 84);
  const block = (x, y, w, h, [dark, base, lit]) => { rect(ctx, x - 1, y - 1, w + 2, h + 2, OUTLINE); rect(ctx, x, y, w, h, base); rect(ctx, x, y, w, 2, lit); rect(ctx, x, y, 3, h, lit); rect(ctx, x, y + h - 3, w, 3, dark); rect(ctx, x + w - 3, y, 3, h, dark); };
  disc(ctx, 38, 13, 12, OUTLINE); disc(ctx, 38, 13, 11, '#a5623a'); disc(ctx, 36, 11, 7, '#d08a56'); disc(ctx, 34, 8, 3, '#f0b888');
  block(32, 22, 13, 24, ['#6e3a22', '#a5623a', '#d08a56']);
  block(4, 46, 68, 16, ['#6e3a22', '#a5623a', '#d08a56']);
  block(1, 63, 74, 18, ['#8a0c24', '#e5263c', '#ff7a8a']);
  drawText(ctx, 'CANCELLED', 38, 69, '#fff3e0', { align: 'center' });
  rect(ctx, 14, 66, 48, 1, '#fff3e0'); rect(ctx, 14, 76, 48, 1, '#fff3e0');
  return canvas;
});
const inkArt = () => keep('cam/ink', () => {
  const { canvas, ctx } = makeCanvas(92, 30);
  const w = 92;
  for (const [x, y, a, b] of [[0, 0, w, 2], [0, 28, w, 2], [0, 0, 2, 30], [w - 2, 0, 2, 30]]) rect(ctx, x, y, a, b, '#e5263c');
  drawText(ctx, 'CANCELLED', w / 2, 10, '#e5263c', { scale: 2, align: 'center' });
  for (let i = 0; i < 170; i++) ctx.clearRect(Math.floor(chance(i) * w), Math.floor(chance(i, 2) * 30), 1 + (i % 2), 1); // it was not a good stamp
  return canvas;
});
function drawStamp(ctx, boss) {
  const a = boss.attack;
  if (a?.name !== 'cancel' || a.x === undefined) return;
  const left = a.phase === 'active' ? 0 : (a.windup ?? 1) - a.time;
  const art = stampArt();
  const t = clamp01(1 - left / 0.16);
  // It hangs there, out of the light, and then it does not
  const up = a.phase === 'active' ? 0 : 128 * (1 - easeIn(t)) + Math.sin(a.time * 9) * 2;
  const shown = a.phase === 'active' ? clamp01(1 - a.time / 0.16) : clamp01(a.time * 4);
  ctx.globalAlpha = shown * (t > 0 || a.phase === 'active' ? 1 : 0.85);
  ctx.drawImage(art, Math.round(a.x - 38), Math.round(a.y - 74 - up));
  ctx.globalAlpha = 1;
}
const tagArt = () => keep('cam/tag', () => {
  const { canvas, ctx } = makeCanvas(46, 11);
  rect(ctx, 0, 0, 46, 11, OUTLINE); rect(ctx, 1, 1, 44, 9, '#e5263c'); rect(ctx, 2, 2, 42, 7, '#fff3e0');
  drawText(ctx, 'CANCELLED', 23, 3, '#c2183a', { align: 'center' });
  return canvas;
});
function drawTag(ctx, p, { move, left }, clock) {
  const fading = left < 1.2 && Math.floor(left * 10) % 2;
  if (fading) return;
  const [x, y] = [Math.round(p.x), Math.round(p.y - 46 + Math.sin(clock * 5) * 1.5)];
  ctx.drawImage(tagArt(), x - 23, y - 6);
  ctx.drawImage(moveIcon(move), x - 6, y + 4);
  crossOut(ctx, x - 5, y + 5, 11);
}

// ---- Light from his abs ----
function drawBeams(ctx, lanes, strength, clock) {
  glowing(ctx, () => {
    for (const l of lanes) {
      const [cos, sin] = [Math.cos(l.angle), Math.sin(l.angle)];
      const from = { x: l.x + cos * 4, y: l.y - ABS + sin * 3 };
      const knee = Math.min(64, l.length * 0.5); // from here on it lies on the floor
      const k = { x: l.x + cos * knee, y: l.y + sin * knee };
      const end = { x: l.x + cos * l.length, y: l.y + sin * l.length };
      const flicker = 1 + Math.sin(clock * 31 + l.angle * 3) * 0.12;
      for (const [share, color, alpha] of [[1, '#ffb52e', 0.24], [0.62, '#ffe08a', 0.3], [0.24, '#ffffff', 0.55]]) {
        beam(ctx, from.x, from.y, k.x, k.y, 2 * share + 0.5, l.halfWidth * share, color, alpha * strength * flicker);
        beam(ctx, k.x, k.y, end.x, end.y, l.halfWidth * share, l.halfWidth * share, color, alpha * strength * flicker);
      }
    }
  });
}

function drawAbLight(ctx, boss, clock) {
  const a = boss.attack;
  if (boss.state !== 'attack' || !['aura', 'flexline'].includes(a?.name)) return;
  const lanes = a.name === 'aura' ? auraBeams(boss) : flexLanes(boss);
  if (a.phase === 'active') return drawBeams(ctx, lanes, a.name === 'aura' ? Math.min(1, a.time * 5) : 1.5, clock);
  drawBeams(ctx, lanes, 0.22 * clamp01(a.time / (a.windup || 1)), clock);
}
// Somewhere safe, pointed out from above
function drawHere(ctx, world, clock) {
  for (const s of shadows(world)) {
    const x = Math.round(Math.max(LEFT + 8, Math.min(RIGHT - 8, s.x + Math.cos(s.angle) * s.length * 0.6)));
    const y = Math.round(Math.max(TOP + 6, Math.min(BOTTOM - 4, s.y + Math.sin(s.angle) * s.length * 0.6)) - 24 + Math.sin(clock * 9) * 3);
    for (const [g, c] of [[1, OUTLINE], [0, '#8ff0ff']]) { rect(ctx, x - 2 - g, y - 8 - g, 5 + g * 2, 7 + g * 2, c); for (let i = 0; i < 6 + g; i++) rect(ctx, x - 5 - g + i, y - 2 + i, 11 + g * 2 - i * 2, 1, c); }
  }
}

// ---- Called by renderer.js ----
export const drawCamBack = (ctx, world, clock, mood) => paintBack(ctx, world, clock, mood); // against the back wall, under everything

// On the floor, under the fighters
export function drawCamFloor(ctx, world, clock) {
  const { cam, boss } = world;
  for (const m of now.moments) if (m.kind === 'ink') { ctx.globalAlpha = Math.min(0.85, (m.life - m.time) * 0.8); ctx.save(); ctx.translate(Math.round(m.x), Math.round(m.y)); ctx.rotate(-0.12); ctx.drawImage(inkArt(), -46, -15); ctx.restore(); ctx.globalAlpha = 1; }
  for (const s of cam.shots ?? []) drawShadow(ctx, Math.round(s.x), Math.round(s.y) + 1, s.kind === 'sign' ? 9 : 7);
  for (const c of cam.cups ?? []) { const t = clamp01(c.time / (c.air || 1)); drawShadow(ctx, Math.round(c.from.x + (c.to.x - c.from.x) * t), Math.round(c.from.y + (c.to.y - c.from.y) * t), 3 + Math.round(t * 3)); }
  const a = boss.attack;
  if (a?.name === 'cancel' && a.x !== undefined && a.phase !== 'active') { ctx.globalAlpha = 0.25 + 0.35 * clamp01(a.time / (a.windup || 1)); disc(ctx, Math.round(a.x), Math.round(a.y), 4 + Math.round(20 * clamp01(a.time / (a.windup || 1))), '#14101c'); ctx.globalAlpha = 1; }
  // Final form: the floor under him is never quite dark
  if (world.fight === 'daddy' && boss.state !== 'dead') {
    const act = cam.act ?? 1;
    const strength = [0.5, 0.75, 1.25][act - 1] ?? 0.5;
    glowing(ctx, () => soft(ctx, boss.x, boss.y - 4, act === 3 ? 58 : 40, '#c98a30', strength * (0.5 + now.nod * 0.16)));
  }
  drawBoom(ctx, 1);
  flexFloor(ctx);
}

// The wave of a full flex. Where somebody stood in the way it stays dark, and that is the whole point.
const waveShape = (ctx, m, paint) => {
  const r = ease(m.time / 0.42) * 560;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 480, 270); ctx.clip();
  if (m.shadows?.length) { // everything but the shadows
    for (const s of m.shadows) {
      ctx.beginPath(); ctx.rect(0, -64, 480, 400);
      outline(ctx, s);
      ctx.clip('evenodd');
    }
  }
  paint(r);
  ctx.restore();
};
function outline(ctx, s) { // as a path, for cutting out
  if (s.kind === 'lane') {
    const [nx, ny] = [-Math.sin(s.angle) * s.halfWidth, Math.cos(s.angle) * s.halfWidth];
    const end = { x: s.x + Math.cos(s.angle) * s.length, y: s.y + Math.sin(s.angle) * s.length };
    ctx.moveTo(s.x + nx, s.y + ny); ctx.arc(s.x, s.y, s.halfWidth, s.angle + Math.PI / 2, s.angle + Math.PI * 1.5); ctx.lineTo(end.x - nx, end.y - ny); ctx.arc(end.x, end.y, s.halfWidth, s.angle - Math.PI / 2, s.angle + Math.PI / 2); ctx.closePath();
  } else if (s.kind === 'arc') { ctx.moveTo(s.x, s.y); ctx.arc(s.x, s.y, s.range, s.angle - s.halfAngle, s.angle + s.halfAngle); ctx.closePath(); } else if (s.kind === 'circle') { ctx.moveTo(s.x + s.radius, s.y); ctx.arc(s.x, s.y, s.radius, 0, TURN); ctx.closePath(); } else if (s.points) { s.points.forEach((p, i) => (i ? ctx.lineTo(p.x ?? p[0], p.y ?? p[1]) : ctx.moveTo(p.x ?? p[0], p.y ?? p[1]))); ctx.closePath(); }
}
function flexFloor(ctx) {
  const m = momentOf('flex');
  if (!m) return;
  const fade = clamp01((m.life - m.time) / 0.85);
  ctx.fillStyle = `rgba(16,14,44,${(0.62 * fade).toFixed(2)})`;
  for (const s of m.shadows ?? []) { ctx.beginPath(); outline(ctx, s); ctx.fill(); } // what hiding looks like
  waveShape(ctx, m, (r) => {
    const fill = (radius, color, alpha) => { ctx.globalAlpha = alpha * fade; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(m.x, m.y - 6, radius, 0, TURN); ctx.fill(); };
    fill(r, '#ffb52e', 0.9); fill(r * 0.82, '#ffd24a', 0.7); fill(r * 0.5, '#fff6d0', 0.75 * clamp01(1.4 - m.time * 1.6));
    ctx.globalAlpha = fade; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(m.x, m.y - 6, r, 0, TURN); ctx.stroke();
  });
  ctx.globalAlpha = 1;
}
function flexAir(ctx, clock) {
  const m = momentOf('flex');
  if (!m) return;
  const fade = clamp01(1 - m.time / 0.9);
  waveShape(ctx, m, (r) => glowing(ctx, () => {
    for (let i = 0; i < 20; i++) { const a = (i / 20) * TURN + Math.sin(i * 7) * 0.1 + clock * 0.4; beam(ctx, m.x, m.y - ABS, m.x + Math.cos(a) * r, m.y - ABS + Math.sin(a) * r, 3, 14 + (i % 3) * 8, i % 2 ? '#ffb52e' : '#ffe9b0', 0.3 * fade); }
  }));
}

// Light from above, when an act begins
function drawPillar(ctx, clock) {
  const m = momentOf('pillar') ?? momentOf('gather');
  if (!m) return;
  const t = m.time / m.life;
  const x = Math.round(m.kind === 'gather' ? now.x : m.x);
  const y = Math.round(m.kind === 'gather' ? now.y : m.y);
  glowing(ctx, () => {
    if (m.kind === 'gather') { // a thin thread of it, before the rest arrives
      beam(ctx, x, -64, x, y, 2 + t * 7, 1 + t * 4, '#ffe08a', 0.25 + t * 0.5);
      for (let i = 0; i < 18; i++) { const p = (clock * 1.2 + chance(i)) % 1; const a = chance(i, 4) * TURN; const r = (1 - p) * 90; rect(ctx, Math.round(x + Math.cos(a) * r), Math.round(y - ABS + Math.sin(a) * r * 0.7), 2, 2, '#ffd24a'); }
      return;
    }
    const wide = Math.sin(Math.min(1, t * 6) * Math.PI / 2) * (1 - easeIn(t));
    for (const [w, color, alpha] of [[62, '#b06a10', 0.4], [42, '#ffb52e', 0.45], [24, '#ffe9b0', 0.6], [9, '#ffffff', 0.9]]) { const half = Math.max(0, Math.round(w * wide)); beam(ctx, x, -64, x, y + 2, half * 0.8, half, color, alpha); ctx.globalAlpha = alpha * wide; ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y + 2, half * 1.5, half * 0.5, 0, 0, TURN); ctx.fill(); }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 26; i++) { const p = (clock * 1.5 + chance(i)) % 1; rect(ctx, Math.round(x + Math.sin(p * 9 + i) * 46 * wide), Math.round(y - p * 210), 1 + (i % 2), 3 + (i % 3) * 3, i % 3 ? '#ffe08a' : '#ffffff'); }
  });
}

// He is his own light source in the last act
function drawHalo(ctx, world, clock) {
  const { boss, cam } = world;
  if (world.fight !== 'daddy' || ['dead', 'kneel'].includes(boss.state)) return;
  const glow = momentOf('glow');
  const strength = (cam.act === 3 ? 0.5 + now.nod * 0.12 : 0) + (glow ? 1 - glow.time / glow.life : 0) + (boss.attack?.name === 'aura' ? 0.35 : 0);
  if (strength <= 0.02) return;
  const [x, y] = [boss.x, boss.y - ABS];
  glowing(ctx, () => {
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TURN + clock * 0.25; const r = 46 + Math.sin(clock * 2.1 + i * 2) * 12; beam(ctx, x + Math.cos(a) * 14, y + Math.sin(a) * 14, x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 5, i % 2 ? '#ffb52e' : '#ffe08a', 0.15 * strength); }
    // The eight of them, one by one
    for (let i = 0; i < 8; i++) { const on = Math.sin(clock * 5 - i * 0.8); if (on > 0.3) { ctx.globalAlpha = Math.min(1, strength * on); rect(ctx, Math.round(x + (i % 2 ? 1 : -4)), Math.round(y - 5 + (i >> 1) * 3), 3, 2, '#ffe9b0'); } }
    ctx.globalAlpha = 1;
  });
}

// He counts down, and everything in the room leans towards him
function drawCharge(ctx, { boss }, clock) {
  const a = boss.attack;
  if (a?.name !== 'fullflex' || a.phase === 'active') return;
  const t = clamp01(a.time / (a.windup || 1));
  const [x, y] = [boss.x, boss.y - ABS];
  glowing(ctx, () => {
    for (let i = 0; i < 44; i++) {
      const p = (clock * (0.7 + t) + chance(i)) % 1;
      const angle = chance(i, 3) * TURN;
      const r = (1 - p) * (150 + chance(i, 5) * 90);
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      beam(ctx, x + cos * r, y + sin * r, x + cos * (r + 10 + t * 18), y + sin * (r + 10 + t * 18), 1, 0.4, i % 3 ? '#ffc23d' : '#ffffff', 0.25 + t * 0.5);
    }
    soft(ctx, x, y, 44, '#ffb52e', 0.5 + t * 1.1 + Math.sin(clock * 20) * 0.1);
    soft(ctx, x, y, 20, '#ffffff', t * 1.2);
  });
}

function drawBoom(ctx, share) {
  const m = momentOf('boom');
  if (!m) return;
  const [x, y, w, h] = m.box;
  const left = 1 - m.time / m.life;
  glowing(ctx, () => { ctx.globalAlpha = 0.55 * left * left * share; rect(ctx, x, y, w, h, '#ff6b7c'); ctx.globalAlpha = 0.8 * left ** 4 * share; rect(ctx, x, y, w, h, '#fff0d0'); });
  ctx.globalAlpha = 1;
}

// Words as big as the moment. None of them while there is something to dodge, except the countdown.
function drawWords(ctx) {
  const count = momentOf('count');
  if (count) {
    const t = count.time / count.life;
    // Beside him, on the side he is not shouting at. The big one has all the room it wants.
    const x = count.big ? now.x : now.x + (Math.cos(now.angle ?? 0) > 0 ? -40 : 40);
    const y = !count.big ? now.y - 34 : now.y > 150 ? now.y - 96 : now.y + 40;
    drawMetal(ctx, count.text, x, y, count.big ? 9 : 6, { metal: count.metal, grow: t < 0.12 ? 1.6 - t * 5 : 1, alpha: t > 0.7 ? (1 - t) / 0.3 : 1 });
  }
  const snap = momentOf('arrow');
  if (snap) { const t = snap.time / snap.life; const art = bigArrow(snap.side, true); const size = Math.round(46 * (t < 0.15 ? 1.5 - t * 3 : 1)); ctx.globalAlpha = t > 0.75 ? (1 - t) * 4 : 1; ctx.drawImage(art, Math.round(240 - size / 2 + (snap.side === 'left' ? -1 : snap.side === 'right' ? 1 : 0) * 74), Math.round(154 - size / 2 + (snap.side === 'up' ? -1 : snap.side === 'down' ? 1 : 0) * 40), size, size); ctx.globalAlpha = 1; }
}

// Over the fighters
export function drawCamProjectiles(ctx, world, clock) {
  const { cam, boss } = world;
  drawHalo(ctx, world, clock);
  drawCharge(ctx, world, clock);
  drawAbLight(ctx, boss, clock);
  if (boss.attack?.name === 'fullflex' && boss.attack.phase !== 'active') drawHere(ctx, world, clock);
  for (const s of cam.shots ?? []) (s.kind === 'sign' ? drawSign : s.kind === 'plate' ? drawPlate : drawBall)(ctx, s, clock);
  for (const c of cam.cups ?? []) drawCup(ctx, c, clock);
  for (const w of cam.walls ?? []) drawWall(ctx, w, wallParts(w), clock);
  for (const c of cam.comments ?? []) drawComment(ctx, c);
  drawStamp(ctx, boss);
  for (const p of world.players) { const c = cam.cancelled?.[p.id]; if (c && c.left > 0 && p.state !== 'dead') drawTag(ctx, p, c, clock); }
  drawPillar(ctx, clock);
  flexAir(ctx, clock);
  drawBoom(ctx, 0.2);
  drawWords(ctx);
}
