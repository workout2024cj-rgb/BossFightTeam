// Cameron: full-body sprite, health bar portrait and gaming chair.
// Origin (0, 0) is the floor between his feet.

import { CONFIG } from '../config.js';
import { OUTLINE, disc, drawGrid, limb, pixelLine, rect } from './pixels.js';

const COLORS = {
  o: OUTLINE, h: '#2c1d18', H: '#5a4137', W: '#a48c7d', s: '#ecb99c', S: '#cd8f76', p: '#e09a88',
  b: '#291a14', w: '#f4efe9', g: '#7e9aae', e: '#22303b', c: '#dfe6ee', C: '#8b96a3',
  k: '#1f1e29', K: '#35344a', l: '#b9545a', t: '#fbf6ea', m: '#5d1f27', n: '#a9654f',
};
const HOODIE = COLORS.k;
const HOODIE_LIGHT = COLORS.K;
const PANTS = '#5c5f6e';
const PANTS_DARK = '#44464f';

// Left halves; the right side is mirrored.
const HEAD = [
  '....oooooo',
  '..oohhhhhh',
  '.ohhHHHhhh',
  '.ohHWWHhhs',
  'ohhHWHhhss',
  'ohHWWHhsss',
  'ohHWHhhsss',
  'ohHWHhbbbs',
  'ohHHhhbbss',
  'ohhhhsssss',
  'oohhhsssss',
  '.ohhssssss',
  '.oSosppsss',
  '..ooSpssss',
  '...ossssss',
  '...oSsssss',
  '....oSSsss',
  '.....ooooo',
];
const HEAD_BACK = HEAD.map((row) => row.replace(/[sSpb]/g, 'h'));

const PORTRAIT = [
  '........oooooooooo',
  '......oohhhhhhhhhh',
  '....oohhhhHHHhhhhh',
  '...ohhhhHHHHHhhhhs',
  '..ohhhHHHWWHhhhhss',
  '..ohhHHWWWHhhhhsss',
  '.ohhhHWWWHhhhhssss',
  '.ohhHHWWHhhhhsssss',
  '.ohhHWWHHhhhssssss',
  '.ohhHWWHhhhsssssss',
  '.ohHHWHhhhssssssss',
  '.ohHWWHhhsbbbbssss',
  '.ohHWHHhhbbbbbbbss',
  '.ohHWHhhsbbssbbbss',
  '.ohHHHhhssssssssss',
  '.ohhHhhhssssssssss',
  '..ohhhhhssssssssss',
  '..ohhhhsssssssssss',
  '..oohhhsssssssssss',
  '..oSohhssssssssssS',
  '..oSsohsppppsssssS',
  '...oSosspppppssssS',
  '....oosssppppsssnS',
  '......osssspssssSS',
  '......oSssssssssss',
  '......oSssssssssss',
  '.......oSsssssssss',
  '.......oSSssssssss',
  '........oSSsssssss',
  '.........ooSSSssss',
  '......kkkkoSSSSSSS',
  '...kkkkKKkcSSsssss',
  '..kkkkkKkkkcSsssss',
  '.kkkkkKKkkkkcSssss',
  '.kkkkkKkkkkkkccSss',
  '.kkkkKKkkkkkkkkccc',
];

function portraitFace(ctx, x, y, face) {
  const eye = (ex, inner) => {
    if (face === 'staggered') {
      rect(ctx, ex, y + 15, 5, 4, COLORS.o);
      rect(ctx, ex + 1, y + 16, 3, 2, COLORS.w);
      rect(ctx, ex + 2, y + 16, 1, 1, COLORS.e);
      return;
    }
    const half = face === 'taunting' ? 1 : 0;
    rect(ctx, ex, y + 15 + half, 5, 1, COLORS.o);
    rect(ctx, ex, y + 16 + half, 5, 2 - half, COLORS.w);
    rect(ctx, ex + inner, y + 16 + half, 3, 2 - half, COLORS.g);
    rect(ctx, ex + inner + 1, y + 16 + half, 1, 1, COLORS.e);
    rect(ctx, ex, y + 18, 5, 1, COLORS.S);
    if (half) rect(ctx, ex, y + 15, 5, 1, COLORS.S);
  };
  eye(x + 10, 1);
  eye(x + 21, 1);

  if (face === 'staggered') {
    rect(ctx, x + 14, y + 25, 8, 4, COLORS.o);
    rect(ctx, x + 15, y + 26, 6, 2, COLORS.m);
    rect(ctx, x + 15, y + 25, 6, 1, COLORS.t);
    rect(ctx, x + 29, y + 13, 2, 4, '#8fd8ff');
    rect(ctx, x + 29, y + 12, 1, 1, '#d8f3ff');
  } else {
    // The smirk: closed, higher on one side, with the top teeth showing.
    const wide = face === 'taunting' ? 1 : 0;
    rect(ctx, x + 12 - wide, y + 25, 13 + wide, 1, COLORS.l);
    rect(ctx, x + 24, y + 24 - wide, 2, 1 + wide, COLORS.n);
    rect(ctx, x + 14 - wide, y + 26, 9 + wide * 2, 1 + wide, COLORS.t);
    rect(ctx, x + 17, y + 26, 1, 1 + wide, '#d9d0c0');
    rect(ctx, x + 20, y + 26, 1, 1 + wide, '#d9d0c0');
    rect(ctx, x + 13, y + 27 + wide, 10, 1, COLORS.l);
    if (wide) rect(ctx, x + 21, y + 10, 7, 1, COLORS.b); // raised eyebrow
  }
}

export function drawPortrait(ctx, x, y, face) {
  rect(ctx, x - 2, y - 2, 40, 40, OUTLINE);
  rect(ctx, x - 1, y - 1, 38, 38, face === 'taunting' ? '#8d5cff' : face === 'staggered' ? '#ffd36b' : '#574b78');
  rect(ctx, x, y, 36, 36, face === 'staggered' ? '#4c3140' : '#2f2750');
  drawPortraitOnly(ctx, x, y, face);
}

export function drawPortraitOnly(ctx, x, y, face) {
  drawGrid(ctx, PORTRAIT, COLORS, x, y, true);
  portraitFace(ctx, x, y, face);
}

function drawHead(ctx, x, y, { back, look, face }) {
  drawGrid(ctx, back ? HEAD_BACK : HEAD, COLORS, x - 10, y, true);
  if (back) {
    rect(ctx, x - 6, y + 4, 2, 6, COLORS.H);
    rect(ctx, x + 3, y + 3, 2, 7, COLORS.H);
    return;
  }
  for (const ex of [x - 5, x + 2]) {
    if (face === 'staggered') {
      rect(ctx, ex, y + 9, 3, 1, COLORS.o);
      rect(ctx, ex + 1, y + 8, 1, 3, COLORS.o);
      continue;
    }
    rect(ctx, ex, y + 9, 3, 1, COLORS.o);
    rect(ctx, ex, y + 10, 3, 1, COLORS.w);
    rect(ctx, ex + 1 + look, y + 10, 1, 1, '#4d6b80');
  }
  if (face === 'shout') {
    rect(ctx, x - 3, y + 13, 7, 3, COLORS.m);
    rect(ctx, x - 2, y + 13, 5, 1, COLORS.t);
  } else if (face === 'staggered') {
    rect(ctx, x - 2, y + 13, 4, 3, COLORS.m);
  } else {
    rect(ctx, x - 3, y + 13, 6, 1, COLORS.t);
    rect(ctx, x - 3, y + 14, 6, 1, COLORS.l);
    rect(ctx, x + 3, y + 12, 1, 2, COLORS.n);
  }
}

export function drawChairBack(ctx, x, y, behind) {
  rect(ctx, x - 12, y - 40, 25, 32, OUTLINE);
  rect(ctx, x - 11, y - 39, 23, 30, '#23222e');
  rect(ctx, x - 11, y - 39, 4, 30, '#d1364b');
  rect(ctx, x + 8, y - 39, 4, 30, '#d1364b');
  if (behind) {
    rect(ctx, x - 5, y - 35, 11, 5, '#d1364b');
    rect(ctx, x - 3, y - 24, 7, 8, '#3b3a4b');
  }
}

export function drawChairSeat(ctx, x, y) {
  rect(ctx, x - 13, y - 12, 27, 6, OUTLINE);
  rect(ctx, x - 12, y - 11, 25, 4, '#d1364b');
  rect(ctx, x - 1, y - 6, 3, 5, '#6b6f80');
  rect(ctx, x - 11, y - 1, 23, 2, '#4b4e5c');
  for (const wx of [-12, -1, 10]) disc(ctx, x + wx, y + 2, 1, OUTLINE);
}

function drawController(ctx, x, y) {
  rect(ctx, x - 6, y - 3, 12, 6, OUTLINE);
  rect(ctx, x - 6, y + 2, 4, 3, OUTLINE);
  rect(ctx, x + 2, y + 2, 4, 3, OUTLINE);
  rect(ctx, x - 5, y - 2, 10, 4, '#e8e6f0');
  rect(ctx, x - 5, y + 2, 2, 2, '#c6c3d6');
  rect(ctx, x + 3, y + 2, 2, 2, '#c6c3d6');
  rect(ctx, x - 4, y - 1, 2, 1, '#4b4e5c');
  rect(ctx, x + 2, y - 1, 1, 1, '#54c96b');
  rect(ctx, x + 3, y, 1, 1, '#e5484d');
}

function drawKeyboard(ctx, x, y) {
  rect(ctx, x - 14, y - 4, 28, 8, OUTLINE);
  rect(ctx, x - 13, y - 3, 26, 6, '#2d2c3a');
  const hues = ['#ff5c8a', '#ffb45c', '#8fe08a', '#5cc8ff', '#a978ff'];
  for (let i = 0; i < 24; i++) rect(ctx, x - 12 + (i % 12) * 2, y - 2 + Math.floor(i / 12) * 3, 1, 1, hues[(i % 12) % 5]);
}

function drawCan(ctx, x, y) {
  rect(ctx, x - 3, y - 5, 6, 9, OUTLINE);
  rect(ctx, x - 2, y - 4, 4, 7, '#2fd07a');
  rect(ctx, x - 2, y - 4, 4, 1, '#dfe6ee');
  rect(ctx, x - 1, y - 2, 2, 3, '#0f3d2a');
}

const TWO_PI = Math.PI * 2;

// Where the controller is at the end of its cord, relative to the floor point.
function controllerSpot(boss, clock) {
  const a = boss.attack;
  const reach = CONFIG.boss.attacks.swing.range - 6;
  const side = a.index % 2 ? -1 : 1;
  if (a.phase === 'active') {
    const progress = Math.min(1, a.time / CONFIG.boss.attacks.swing.active);
    const angle = a.angle + side * CONFIG.boss.attacks.swing.halfAngle * (progress * 2 - 1);
    return [Math.cos(angle) * reach, Math.sin(angle) * reach - 8 * (1 - progress)];
  }
  // Whirls overhead, then pulls back right before the hit.
  const left = a.windup - a.time;
  if (left < 0.16) {
    const angle = a.angle - side * CONFIG.boss.attacks.swing.halfAngle * 1.3;
    return [Math.cos(angle) * 26, Math.sin(angle) * 22 - 26];
  }
  const spin = clock * TWO_PI * 2.6;
  return [Math.cos(spin) * 24, Math.sin(spin) * 7 - 54];
}

export function drawBoss(ctx, boss, walkCycle, clock) {
  const { state, attack, time } = boss;
  const name = attack?.name;

  if (state === 'dead') {
    ctx.rotate(-Math.PI / 2);
    drawBody(ctx, { lift: 0, stride: 0, left: [-13, -16], right: [13, -14], face: 'staggered', look: 0 });
    return;
  }

  const breathing = Math.sin(clock * 3) > 0.3 ? 1 : 0;
  const pose = {
    lift: breathing,
    stride: Math.round(Math.sin(walkCycle) * 3),
    left: [-12, -11],
    right: [12, -11],
    back: Math.sin(boss.facing) < -0.55,
    look: Math.round(Math.cos(boss.facing)),
    face: 'smirk',
  };
  let front = () => {}; // drawn over the body
  let chair = false;

  if (name === 'swing') {
    const [cx, cy] = controllerSpot(boss, clock);
    pose.right = [Math.round(Math.max(-14, Math.min(16, cx * 0.35))), Math.round(cy < -30 ? -42 : -22 + cy * 0.2)];
    front = () => {
      limb(ctx, pose.right[0], pose.right[1], cx, cy, 1, '#0d0b14');
      drawController(ctx, Math.round(cx), Math.round(cy));
    };
  } else if (name === 'bingus') {
    const wave = Math.round(Math.sin(clock * 24) * 2);
    pose.left = [-14, -42 + wave];
    pose.right = [14, -42 - wave];
    pose.face = 'shout';
    pose.back = false;
  } else if (name === 'drink') {
    const raised = attack.phase !== 'windup' || time > 0.45;
    pose.right = raised ? [5, -31] : [6, -20];
    pose.left = raised ? pose.left : [2, -20];
    pose.back = false;
    front = () => {
      drawCan(ctx, pose.right[0], pose.right[1] - 1);
      if (!raised || attack.phase !== 'windup') {
        for (let i = 0; i < 4; i++) rect(ctx, 4 + Math.round(Math.sin(clock * 50 + i * 2) * 4), -28 - i * 2, 1, 1, '#d8ffe9');
      }
    };
  } else if (name === 'charge') {
    chair = true;
    pose.back = false;
    pose.face = 'shout';
    pose.left = [-13, -14];
    pose.right = [13, -14];
    if (attack.phase === 'windup') pose.shake = Math.round(Math.sin(clock * 70));
  } else if (name === 'rage') {
    const smash = attack.phase === 'windup' ? 0 : Math.max(0, Math.sin(clock * TWO_PI * 4));
    const y = Math.round(-50 + smash * 34);
    pose.left = [-9, y + 2];
    pose.right = [9, y + 2];
    pose.face = 'shout';
    pose.back = false;
    if (attack.phase === 'windup') pose.shake = Math.round(Math.sin(clock * 60));
    front = () => drawKeyboard(ctx, 0, y);
  } else if (state === 'kneel' || boss.stunned) {
    pose.kneel = true;
    pose.face = 'staggered';
    pose.back = false;
    pose.left = [-9, -4];
    pose.right = [10, -4];
    front = () => {
      for (let i = 0; i < 3; i++) {
        const angle = clock * 5 + (i / 3) * TWO_PI;
        const sx = Math.round(Math.cos(angle) * 12);
        const sy = Math.round(Math.sin(angle) * 3) - 44;
        rect(ctx, sx - 1, sy, 3, 1, '#ffd36b');
        rect(ctx, sx, sy - 1, 1, 3, '#ffd36b');
      }
    };
  } else if (state === 'recover') {
    pose.left = [-11, -8];
    pose.right = [11, -8];
    pose.lift = Math.sin(clock * 12) > 0 ? 1 : 0;
  } else if (state === 'taunt') {
    const wave = Math.round(Math.sin(clock * 9) * 3);
    pose.left = [-15, -30 + wave];
    pose.right = [15, -30 - wave];
    pose.back = false;
  } else if (state === 'stalk' || state === 'approach') {
    front = () => drawController(ctx, pose.right[0], pose.right[1] + 2);
  }

  ctx.translate(pose.shake ?? 0, 0);
  if (chair) {
    drawChairBack(ctx, 0, 0, false);
    drawSitting(ctx, pose);
  } else {
    drawBody(ctx, pose);
  }
  front();
}

export function drawSitting(ctx, pose = {}) {
  drawTorso(ctx, -3, pose);
  drawChairSeat(ctx, 0, 0);
  for (const side of [-1, 1]) {
    rect(ctx, side * 6 - 4, -13, 8, 10, OUTLINE);
    rect(ctx, side * 6 - 3, -12, 6, 8, PANTS);
    drawSlide(ctx, side * 6, -2);
  }
}

function drawSlide(ctx, x, y) {
  rect(ctx, x - 4, y - 1, 8, 4, OUTLINE);
  rect(ctx, x - 3, y, 6, 2, '#e8e6f0');
  rect(ctx, x - 3, y, 6, 1, '#4b4e5c');
}

function drawBody(ctx, pose) {
  if (pose.kneel) {
    rect(ctx, -11, -8, 23, 11, OUTLINE);
    rect(ctx, -10, -7, 21, 8, PANTS);
    rect(ctx, -10, -1, 21, 2, PANTS_DARK);
    drawTorso(ctx, 6, pose);
    return;
  }
  for (const side of [-1, 1]) {
    const step = Math.max(0, side * (pose.stride ?? 0));
    drawSlide(ctx, side * 5, 1 - step);
    rect(ctx, side * 5 - 5, -13, 10, 14 - step, OUTLINE);
    rect(ctx, side * 5 - 4, -13, 8, 13 - step, PANTS);
    rect(ctx, side * 5 + (side > 0 ? 2 : -4), -13, 2, 13 - step, PANTS_DARK);
    rect(ctx, side * 5 - 4, -2 - step, 8, 1, PANTS_DARK);
  }
  drawTorso(ctx, pose.lift ?? 0, pose);
}

function drawTorso(ctx, drop, { left = [-12, -11], right = [12, -11], back = false, look = 0, face = 'smirk' }) {
  const arm = (side, [hx, hy]) => {
    const sx = side * 9;
    const sy = -25 + drop;
    limb(ctx, sx, sy, hx, hy + drop, 8, OUTLINE);
    limb(ctx, sx, sy, hx, hy + drop, 6, HOODIE);
    limb(ctx, sx - 1, sy - 1, hx - 1, hy + drop - 1, 2, HOODIE_LIGHT);
    disc(ctx, hx, hy + drop, 3, OUTLINE);
    disc(ctx, hx, hy + drop, 2, COLORS.s);
  };
  const raised = (hand) => hand[1] < -30;
  if (!raised(left)) arm(-1, left);
  if (!raised(right)) arm(1, right);

  // Baggy hoodie
  const top = -30 + drop;
  rect(ctx, -11, top, 23, 20, OUTLINE);
  rect(ctx, -12, top + 4, 25, 15, OUTLINE);
  rect(ctx, -10, top + 1, 21, 18, HOODIE);
  rect(ctx, -11, top + 5, 23, 13, HOODIE);
  rect(ctx, -11, top + 5, 2, 12, HOODIE_LIGHT);
  rect(ctx, -9, top + 17, 19, 1, HOODIE_LIGHT);
  if (back) {
    rect(ctx, -7, top + 1, 15, 8, HOODIE_LIGHT);
    rect(ctx, -5, top + 1, 11, 6, HOODIE);
  } else {
    rect(ctx, -6, top + 11, 13, 6, HOODIE_LIGHT);
    rect(ctx, -5, top + 12, 11, 5, HOODIE);
    // Silver chain
    for (const [cx, cy] of [[-6, 1], [-5, 3], [-4, 4], [-2, 5], [0, 6], [2, 5], [4, 4], [5, 3], [6, 1]]) {
      rect(ctx, cx, top + cy, 1, 1, cx % 2 ? COLORS.C : COLORS.c);
      rect(ctx, cx, top + cy + 1, 1, 1, COLORS.c);
    }
  }
  drawHead(ctx, 0, -46 + drop, { back, look, face });
  if (raised(left)) arm(-1, left);
  if (raised(right)) arm(1, right);
}
