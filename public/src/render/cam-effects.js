// Sparks, smoke and light for the events of Cameron's fights. `fx` are the tools from effects.js.
// What lasts longer than a spark is remembered in cam-fx.js and painted by cam-projectiles.js.

import { CONFIG } from '../config.js';
import { shadows } from '../sim/cameron/shapes.js';
import { BOTTOM, GOLD, LEFT, RIGHT, TOP, forget, momentOf, now, remember, stepMoments } from './cam-fx.js';

const S = CONFIG.shake;
const UP = -Math.PI / 2;
const STEEL = ['#ffffff', '#fff2b8', '#ffd36b', '#dfe8ff'];
const MARBLE = ['#ffffff', '#e4dcf4', '#b9b0d4', '#ffd36b'];
const WOOD = ['#8a5a38', '#b07a4a', '#5a3a28'];
const COFFEE = ['#c9935a', '#8a5a34', '#f3e2c4', '#ffffff'];
const PAPER = ['#fffaf0', '#8fe0ff', '#ffb0d4', '#ffe08a'];
const HOT = ['#ffffff', '#ffd0d4', '#ff6b7c', '#ff3048'];
const CYAN = ['#8ff0ff', '#ffffff'];
const BOY = { christian: ['#ffb52e', '#fff2b8', '#ffffff'], kj: ['#ff5a5f', '#ffd24a', '#ffffff'], micah: ['#7ad27a', '#e0ffd0', '#ffffff'] };
const MOVES = { light: 'Light attack', heavy: 'Heavy attack', heal: 'Healing' };
const ACTS = { 2: 'The Boys', 3: 'Final Form' };
const SCRAP = { sign: [...PAPER, '#8a5a38'], plate: ['#3a3d4c', '#8d95b0', '#ffffff'], ball: ['#ff5a5f', '#ffd24a', '#ffffff'] };

export function createCamHandlers(tools, smoke) {
  forget();
  // Some events only say that something happened. Then it happened where he stands.
  const at = (e) => ({ ...e, x: e.x ?? now.x, y: e.y ?? now.y });
  const fx = tools;
  const { burst, streaks, dust, chunks, star, number, wave, shout, flash, kick, celebrate, glitter, twinkle } = fx;
  const cry = (e, lift, ...rest) => (e.y - lift > 62 ? shout(e.x, e.y - lift, ...rest) : shout(e.x + (e.x < 240 ? 96 : -96), e.y - 30, ...rest));
  const boyColors = (e) => BOY[e.boy] ?? STEEL;
  // People with cameras, all round the room
  const cameras = (n) => { for (let i = 0; i < n; i++) { const side = Math.random() < 0.5; twinkle(side ? (Math.random() < 0.5 ? 4 : 476) + Math.random() * 8 - 4 : LEFT + Math.random() * (RIGHT - LEFT), side ? TOP + Math.random() * 180 : Math.random() < 0.7 ? 50 + Math.random() * 12 : BOTTOM - 2, 5 + Math.random() * 5, '#ffffff'); } };
  const slab = (e, size = 1) => {
    chunks(e.x, e.y, Math.round(18 * size), smoke.concat(MARBLE), { speed: 210 * size });
    dust(e.x, e.y, Math.round(16 * size), smoke, { speed: 150 * size, size: 6 });
  };

  const H = {
    // ---- The coffee shop ----
    camThrow(e) {
      if (e.kind === 'plate') { streaks(e.x, e.y - 8, 8, STEEL, { angle: e.angle, spread: 1, speed: 190 }); dust(e.x, e.y, 6, smoke, { speed: 70 }); kick(S.light); return; }
      burst(e.x, e.y - 24, 8, SCRAP[e.kind] ?? PAPER, { angle: e.angle, spread: 1.4, speed: 130, life: 0.4 });
      dust(e.x, e.y, 4, smoke, { speed: 50 });
    },
    camReflect(e) { star(e.x, e.y - 8, 26, '#8ff0ff'); streaks(e.x, e.y - 8, 18, CYAN, { speed: 340 }); wave(e.x, e.y - 8, 30, '#8ff0ff', 0.25); number(e.x, e.y - 34, e.kind === 'sign' ? 'Counterpoint!' : 'Return to sender!', '#8ff0ff'); kick(S.parry); },
    camShotHit(e) { star(e.x, e.y - 24, 30, '#ffffff'); wave(e.x, e.y - 20, 40, '#8ff0ff', 0.28); streaks(e.x, e.y - 22, 14, [...CYAN, '#ffd36b'], { speed: 290 }); burst(e.x, e.y - 24, 22, SCRAP[e.kind] ?? STEEL, { speed: 180, gravity: 220, life: 0.8, size: 2 }); kick(S.heavy); },
    camShotLand(e) { chunks(e.x, e.y - 4, e.kind === 'plate' ? 5 : 8, SCRAP[e.kind] ?? STEEL, { speed: 120 }); if (e.kind === 'plate') { star(e.x, e.y - 6, 12, '#ffffff'); wave(e.x, e.y - 4, 18, '#ffd36b', 0.2); kick(S.light); } dust(e.x, e.y, 5, smoke, { speed: 60 }); },
    twirl(e) { fx.whirl(e.x, e.y - 6, 50, '#ffffff', '#8fd8ff'); dust(e.x, e.y, 6, smoke, { speed: 90 }); },

    cancelStamp(e) {
      remember('ink', e, 2.6, { many: true });
      wave(e.x, e.y, 54, '#ff3048', 0.28); wave(e.x, e.y, 38, '#ffffff', 0.2);
      star(e.x, e.y, 34, '#ffffff'); dust(e.x, e.y, 20, smoke, { speed: 170, size: 7 });
      chunks(e.x, e.y, 14, [...WOOD, '#ff3048'], { speed: 190 });
      burst(e.x, e.y, 18, ['#ff3048', '#b01230'], { angle: UP, spread: 2.8, speed: 170, gravity: 380, life: 0.6, size: 2 }); // ink
      kick(S.critical);
    },
    cancelled(e) { shout(e.x, e.y - 56, 'Cancelled', '#e5263c', '#fff3e0', 1.1); number(e.x, e.y - 24, `${MOVES[e.move] ?? e.move} is off`, '#ff8a98'); burst(e.x, e.y - 10, 16, HOT, { speed: 120 }); },
    uncancelled(e) { wave(e.x, e.y - 8, 26, '#8fe08a', 0.35); burst(e.x, e.y - 10, 16, ['#8fe08a', '#ffffff'], { angle: UP, spread: 2, speed: 90, life: 0.6 }); number(e.x, e.y - 30, `${MOVES[e.move] ?? 'It'} is back!`, '#8fe08a'); },
    heCancelled(e) { cry(e, 78, 'Self cancelled', '#e5263c', '#fff3e0', 1.3); star(e.x, e.y - 24, 34, '#ffffff'); wave(e.x, e.y - 10, 70, '#ff3048', 0.4); streaks(e.x, e.y - 24, 20, HOT, { speed: 300 }); flash(0.25); kick(S.critical); },

    cupLand(e) {
      wave(e.x, e.y, e.radius ?? 24, '#f3e2c4', 0.25); star(e.x, e.y - 2, 14, '#ffffff');
      burst(e.x, e.y - 2, 26, COFFEE, { angle: UP, spread: 2.9, speed: 180, gravity: 380, life: 0.65, size: 2 });
      burst(e.x, e.y - 2, 10, COFFEE, { speed: 120, life: 0.3 });
      chunks(e.x, e.y - 4, 6, ['#dff4ff', '#bfe4f8', '#ffffff', '#5fc08a'], { speed: 130, size: 2 }); // ice, and the straw
      kick(S.light);
    },
    // The stamp came back to him. He hears about it in the middle of a sentence.
    fizzle(e) { cry(e, 78, 'Cancelled', '#e5263c', '#fff3e0', 1.1); star(e.x, e.y - 24, 24, '#ffffff'); wave(e.x, e.y - 20, 46, '#ff3048', 0.35); dust(e.x, e.y - 16, 16, smoke, { speed: 90, size: 7 }); burst(e.x, e.y - 24, 18, PAPER, { speed: 130, gravity: 180, life: 0.8 }); kick(S.heavy); },
    slip(e) { number(e.x, e.y - 28, 'Whoops!', '#f3e2c4'); burst(e.x, e.y, 9, COFFEE, { angle: UP, spread: 2.6, speed: 90, gravity: 260, life: 0.5 }); },
    wallStart(e) { const x = e.x < 60 ? LEFT : e.x > 420 ? RIGHT : e.x; for (let i = 0; i < 6; i++) burst(x, TOP + 16 + i * 29, 3, ['#ffffff', '#ff8a98'], { speed: 90 }); kick(S.light); },
    arrow(e) { remember('arrow', e, 0.45, { side: e.side }); kick(S.key); },
    halfBoom(e) {
      const sideways = e.side === 'left' || e.side === 'right';
      const [x1, x2] = sideways ? (e.side === 'left' ? [LEFT, 240] : [240, RIGHT]) : [LEFT, RIGHT];
      const [y1, y2] = sideways ? [TOP, BOTTOM] : e.side === 'up' ? [TOP, 154] : [154, BOTTOM];
      remember('boom', e, 0.5, { box: [x1, y1, x2 - x1, y2 - y1], side: e.side });
      for (let i = 0; i < 7; i++) {
        const [x, y] = [x1 + Math.random() * (x2 - x1), y1 + 14 + Math.random() * (y2 - y1 - 18)];
        chunks(x, y, 4, [...WOOD, '#ff6b7c'], { speed: 200 });
        burst(x, y, 7, ['#ffffff', '#ffd36b', '#ff6b7c', '#ff3048'], { angle: UP, spread: 1.6, speed: 230, gravity: 260, life: 0.6, size: 2 });
        if (i < 4) { star(x, y, 24, i % 2 ? '#fff2b8' : '#ffffff', 0.18); dust(x, y, 5, smoke, { speed: 90, size: 7 }); }
      }
      kick(S.critical);
    },
    megaphoneCount(e) { const left = e.left ?? 0; if (left > 0) remember('count', e, 0.55, { text: String(left), metal: 'red' }); wave(e.x, e.y - 34, 20, '#ff8a98', 0.25); },
    megaphoneShout(e) { for (let i = 0; i < 3; i++) wave(e.x, e.y - 26, 40 + i * 36, i ? '#ff6b7c' : '#ffffff', 0.3 + i * 0.1); star(e.x, e.y - 30, 24, '#ffffff'); cry(e, 82, 'Listen', '#e5263c', '#ffe08a', 0.7); kick(S.wall); },
    commentDrop(e) { if (e.x !== undefined) burst(e.x, 58, 3, ['#8fd8ff', '#ffffff'], { angle: -UP, spread: 1, speed: 80, life: 0.3 }); },
    commentLand(e) { wave(e.x, e.y, e.radius ?? 18, '#8fd8ff', 0.22); star(e.x, e.y - 2, 12, '#ffffff'); burst(e.x, e.y - 2, 12, ['#ffffff', '#8fd8ff', '#5c7cff'], { angle: UP, spread: 2.6, speed: 130, gravity: 280, life: 0.5, size: 2 }); kick(S.light); },

    // ---- The temple ----
    // Nothing in this game is harder than these
    absBlock(e) {
      const back = (e.angle ?? 0) + Math.PI;
      const y = e.y - (e.y > now.y - 12 ? 14 : 0);
      star(e.x, y, 26, '#ffffff'); star(e.x, y, 15, '#ffd24a', 0.2);
      streaks(e.x, y, 22, STEEL, { angle: back, spread: 2.1, speed: 360 });
      burst(e.x, y, 18, STEEL, { angle: back, spread: 2.4, speed: 210, gravity: 420, life: 0.7 });
      wave(e.x, y, 46, '#ffd24a', 0.32); wave(e.x, y, 26, '#ffffff', 0.18);
      number(e.x + (e.x < now.x ? -16 : 16), y - 26, 'Clang!', '#ffe08a', 2);
      kick(S.heavy);
    },
    guardBreak(e) {
      star(e.x, e.y - 26, 52, '#ffffff', 0.22); wave(e.x, e.y - 24, 110, '#ffd24a', 0.45); wave(e.x, e.y - 24, 64, '#ffffff', 0.3);
      chunks(e.x, e.y - 22, 30, ['#ffd24a', '#fff3b8', '#ffb52e', '#ffffff'], { speed: 280, size: 2, floor: e.y + 6 });
      streaks(e.x, e.y - 24, 24, GOLD, { speed: 400, life: 0.45 });
      cry(e, 82, 'Guard broken', '#c9661a', '#fff3b8', 1.2);
      flash(0.4); kick(S.critical * 1.2);
    },
    deadliftSlam(e) { star(e.x, e.y - 2, 36, '#ffffff'); wave(e.x, e.y, 60, '#ffd36b', 0.35); slab(e, 1.1); for (const s of [-1, 1]) burst(e.x + s * 26, e.y, 8, STEEL, { angle: UP, spread: 1.8, speed: 170, gravity: 320, life: 0.5 }); kick(S.critical); },
    wallSlam(e) { slab({ x: e.x, y: e.y - 8 }, 1.2); star(e.x, e.y - 18, 34, '#ffffff'); wave(e.x, e.y, 56, '#ffffff', 0.3); cry(e, 74, 'Thud', '#7a5fb0', '#fff3b8', 0.8); kick(S.critical); },
    auraOn(e) { remember('glow', e, 0.8); wave(e.x, e.y - 26, 80, '#ffe08a', 0.5); streaks(e.x, e.y - 26, 18, GOLD, { speed: 260 }); glitter(e.x, e.y, 12); kick(S.light); },
    auraTurn(e) { wave(e.x, e.y - 26, 46, '#ffffff', 0.3); star(e.x, e.y - 26, 20, '#ffffff'); number(e.x, e.y - 74, 'Turn!', '#ffe08a', 2); },
    eightPack(e) { remember('glow', e, 0.5); star(e.x, e.y - 26, 38, '#ffffff', 0.2); wave(e.x, e.y - 26, 90, '#ffd24a', 0.35); streaks(e.x, e.y - 26, 24, GOLD, { speed: 430, life: 0.4 }); flash(0.15); kick(S.wall); },

    actOver(e) {
      star(e.x, e.y - 24, 50, '#ffffff', 0.3); streaks(e.x, e.y - 24, 30, GOLD, { speed: 420, life: 0.6 });
      wave(e.x, e.y - 14, 130, '#ffd24a', 0.5); wave(e.x, e.y - 14, 80, '#ffffff', 0.35);
      chunks(e.x, e.y - 20, 18, MARBLE, { speed: 240 });
      remember('gather', e, 1.6);
      flash(0.5); kick(S.critical);
    },
    actStart(e) {
      if ((e.act ?? 1) < 2) return;
      remember('pillar', e, e.act === 3 ? 2.2 : 1.7, { act: e.act });
      remember('act', e, 2.4, { text: ACTS[e.act] ?? '', number: e.act });
      for (let i = 0; i < 4; i++) wave(e.x, e.y, 110 + i * 75, i % 2 ? '#ffffff' : '#ffd24a', 0.5 + i * 0.16);
      streaks(e.x, e.y - 20, 44, GOLD, { speed: 480, life: 0.7 }); slab(e, 1.4);
      burst(e.x, e.y, 40, GOLD, { angle: UP, spread: 0.9, speed: 330, life: 1.1, size: 2 });
      if (e.act === 3) celebrate(36);
      flash(0.9); kick(S.critical * 1.6);
    },

    oneMoreRep(e) { number(e.x, e.y - 76, 'One more!', '#ffb347', 2); star(e.x, e.y - 48, 16, '#ffb347'); wave(e.x, e.y - 20, 34, '#ffb347', 0.35); },
    chargeStarts(e) { dust(e.x, e.y, 16, smoke, { speed: 130, size: 6 }); streaks(e.x, e.y - 16, 16, GOLD, { angle: (e.angle ?? 0) + Math.PI, spread: 0.9, speed: 280 }); kick(S.heavy); },
    plateBounce(e) { star(e.x, e.y - 6, 16, '#ffffff'); streaks(e.x, e.y - 6, 9, STEEL, { speed: 210 }); wave(e.x, e.y - 4, 22, '#ffd36b', 0.22); kick(S.light); },

    boySwap(e) { twinkle(e.x, e.y - 44, 7, boyColors(e)[0]); wave(e.x, e.y, 24, boyColors(e)[0], 0.35); },
    boyAct(e) { dust(e.x, e.y, 6, smoke, { speed: 80 }); streaks(e.x, e.y - 14, 8, boyColors(e), { angle: e.angle, spread: e.name === 'mic' ? 1.8 : 0.7, speed: 220 }); kick(S.light); },
    boyAttack(e) { twinkle(e.x, e.y - 46, 6, '#ffb347'); },
    boyHit(e) { star(e.x, e.y - 18, 14, '#ffffff'); streaks(e.x, e.y - 18, 9, STEEL, { angle: e.angle, spread: e.angle === undefined ? Math.PI * 2 : 1.6, speed: 220 }); if (e.damage) number(e.x, e.y - 36, Math.round(e.damage), '#ffe9b0', e.damage > 50 ? 2 : 1); kick(S.light); },
    boyLaunched(e) { star(e.x, e.y - 16, 24, '#ffffff'); streaks(e.x, e.y - 16, 20, CYAN, { angle: e.angle, spread: 0.8, speed: 380 }); wave(e.x, e.y - 10, 36, '#8ff0ff', 0.25); dust(e.x, e.y, 10, smoke, { speed: 110 }); number(e.x, e.y - 54, 'Yeet!', '#8ff0ff', 2); kick(S.critical); },
    boyCrash(e) {
      star(e.x, e.y - 24, 54, '#ffffff', 0.24); star(e.x, e.y - 24, 34, '#ffd24a', 0.3);
      wave(e.x, e.y - 16, 110, '#ffffff', 0.4); wave(e.x, e.y - 16, 70, '#ffd24a', 0.3);
      burst(e.x, e.y - 24, 34, [...boyColors(e), '#ffd24a'], { speed: 260, gravity: 160, life: 0.9, size: 2 });
      chunks(e.x, e.y - 20, 16, ['#ffd24a', '#ffffff'], { speed: 250 });
      cry(e, 84, 'Strike', '#c2374a', '#ffe08a', 1.1); flash(0.35); kick(S.critical * 1.4);
    },
    boyDown(e) { dust(e.x, e.y, 14, smoke, { speed: 110, size: 5 }); wave(e.x, e.y, 32, '#ffffff', 0.25); for (let i = 0; i < 5; i++) twinkle(e.x + Math.cos(i * 1.26) * 16, e.y - 20 + Math.sin(i * 1.26) * 7, 4, '#ffe08a'); number(e.x, e.y - 40, 'Down!', '#ffd36b', 2); kick(S.heavy); },
    boyUp(e) { wave(e.x, e.y, 30, boyColors(e)[0], 0.4); burst(e.x, e.y - 10, 18, boyColors(e), { angle: UP, spread: 1.8, speed: 120, life: 0.7, size: 2 }); },
    boyThrown(e) { streaks(e.x, e.y - 24, 16, STEEL, { angle: e.angle, spread: 0.8, speed: 290 }); dust(e.x, e.y, 10, smoke, { speed: 90 }); number(e.x, e.y - 76, 'Spot me!', '#ff9a28', 2); kick(S.heavy); },

    flexCount(e) { remember('count', e, 0.75, { text: String(e.left ?? ''), metal: 'gold', big: true }); wave(e.x, e.y - 26, 64, '#ffd24a', 0.4); kick(S.heavy); },
    // Nothing else in the game is this bright
    fullFlex(e) {
      remember('flex', e, 1.15);
      for (let i = 0; i < 4; i++) wave(e.x, e.y - 10, 180 + i * 100, i % 2 ? '#ffd24a' : '#ffffff', 0.5 + i * 0.14);
      streaks(e.x, e.y - 26, 60, GOLD, { speed: 620, life: 0.7 }); slab(e, 1.5);
      star(e.x, e.y - 26, 90, '#ffffff', 0.35);
      flash(0.55); kick(S.critical * 2);
    },

    posesStart(e) { remember('act', e, 1.7, { text: 'Group photo!', number: 0 }); cameras(14); glitter(e.x, e.y, 16); },
    pose(e) { star(e.x, e.y - 30, 18, e.step === 'parry' ? '#ffcf8a' : '#ff8a9c'); wave(e.x, e.y - 24, 34, e.step === 'parry' ? '#ff9a28' : '#ff3048', 0.25); cameras(5); },
    poseGo(e) { cameras(12); wave(e.x, e.y - 10, 90, '#ffffff', 0.3); kick(S.heavy); },
    finalBow(e) { flash(0.5); wave(e.x, e.y - 10, 120, '#ffe08a', 0.6); celebrate(50); glitter(e.x, e.y, 24); kick(S.heavy); },
    gong(e) { wave(e.x, e.y, 40, '#ffd24a', 0.3); },
  };
  return Object.fromEntries(Object.entries(H).map(([type, run]) => [type, (e) => run(at(e))]));
}

const roll = (share) => Math.random() < share;
// Every tick, whatever he gives off just by being himself
export function camTrail(effects, world, clock) {
  stepMoments(world);
  const wave = momentOf('flex');
  if (wave && !wave.shadows) wave.shadows = shadows(world); // where they stood when it went off
  const { boss, cam, fight } = world;
  const a = boss.attack;
  const busy = a?.phase === 'active';
  if (fight === 'liberal') {
    // Steam in the shape of hearts would be too much. A sparkle from the straw is not.
    if (boss.state !== 'dead' && roll(0.035)) effects.burst(boss.x + (Math.cos(boss.facing) < 0 ? -12 : 12), boss.y - 34, 1, ['#ffd0e4', '#ffffff', '#bfe9ff'], { angle: UP, spread: 0.6, speed: 26, life: 1.1, gravity: -18, size: 1 });
    if (a?.name === 'twirl' && busy) effects.burst(boss.x, boss.y - 12, 2, ['#8fe0ff', '#ffb0d4', '#ffffff'], { speed: 150, life: 0.35 });
    if (a?.name === 'megaphone' && busy) effects.burst(boss.x + Math.cos(a.angle ?? 0) * 18, boss.y - 22 + Math.sin(a.angle ?? 0) * 12, 3, ['#ffffff', '#ff8a98'], { angle: a.angle ?? 0, spread: 1.1, speed: 300, life: 0.4 });
  } else {
    const act = cam.act ?? 1;
    const gone = ['dead', 'kneel'].includes(boss.state);
    if (!gone && roll([0.05, 0.14, 0.34][act - 1] ?? 0.05)) effects.glitter(boss.x, boss.y - 4, 1);
    if (act === 3 && !gone) effects.burst(boss.x + (Math.random() - 0.5) * 30, boss.y - 2, 1, GOLD, { angle: UP, spread: 0.3, speed: 74, life: 1, gravity: -50, size: roll(0.3) ? 2 : 1 });
    if (boss.state === 'ascend') { const t = clock * 7; for (const k of [0, Math.PI]) effects.burst(boss.x + Math.cos(t + k) * 24, boss.y - 4 + Math.sin(t + k) * 8, 1, GOLD, { angle: UP, spread: 0.2, speed: 150, life: 0.8, size: 2 }); }
    if (a?.name === 'charge' && busy) { effects.dust(boss.x, boss.y, 1, ['#f4f0ff', '#cfc8ea'], { speed: 70, size: 7 }); effects.burst(boss.x, boss.y - 20, 3, GOLD, { angle: (a.angle ?? 0) + Math.PI, spread: 0.9, speed: 200, life: 0.4, size: 2 }); }
    if (cam.guardBroken > 0 && roll(0.25)) effects.burst(boss.x + (Math.random() - 0.5) * 14, boss.y - 24, 1, ['#8fe0ff', '#ffffff'], { angle: UP, spread: 2.4, speed: 60, gravity: 180, life: 0.5 });
  }
  for (const s of cam.shots ?? []) {
    if (s.kind === 'plate' && roll(0.5)) effects.burst(s.x, s.y + 1, 1, s.state === 'reflected' ? CYAN : STEEL, { angle: Math.atan2(-s.vy, -s.vx), spread: 1, speed: 90, gravity: 160, life: 0.35 });
  }
  for (const b of cam.boys ?? []) if (['thrown', 'launched'].includes(b.state)) { effects.burst(b.x, b.y - 14, 2, b.state === 'launched' ? CYAN : STEEL, { speed: 50, life: 0.45, size: 2 }); if (roll(0.4)) effects.dust(b.x, b.y, 1, ['#f4f0ff', '#cfc8ea'], { speed: 30, size: 4 }); }
}
