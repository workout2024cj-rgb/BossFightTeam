// What the events of KJ Lark's three fights look like. `fx` are the tools from effects.js.

import { CONFIG } from '../config.js';
import { BALLS } from './kj-props.js';

const S = CONFIG.shake;
const A = CONFIG.kj.attacks;
const UP = -Math.PI / 2;
const STONE = ['#737993', '#9097b2', '#565b78', '#b39f94'];
const SMOKE = ['#d8dbe8', '#a9aec2', '#8a8fa6'];
const FIRE = ['#ffffff', '#fff2b8', '#ffd36b', '#ff9a28'];
const GEL = ['#35d07a', '#7dffb0', '#d6ffe6'];
const BLUE = ['#35a8f0', '#9fe6ff', '#ffffff'];
const SAND = ['#c9a878', '#e6cb9a', '#a08560'];
const WATER = ['#ffffff', '#bff2f0', '#5fc8d0', '#2f7fa8'];
const BRASS = ['#ffcf5a', '#ffffff', '#b81f33', '#2444b8'];

export function createKjHandlers(fx, smoke) {
  const { burst, streaks, dust, chunks, star, number, wave, shout, flash, kick, celebrate, glitter, strip } = fx;

  // Fire out of the front, smoke after it
  function muzzle(x, y, angle, size) {
    star(x, y, 12 * size, '#fff2b8', 0.1);
    streaks(x, y, Math.round(9 * size), FIRE, { angle, spread: 0.7, speed: 260 });
    burst(x, y, Math.round(10 * size), FIRE, { angle, spread: 0.9, speed: 170, life: 0.3, size: 2 });
    dust(x + Math.cos(angle) * 8, y + Math.sin(angle) * 8, Math.round(7 * size), SMOKE, { speed: 60, size: 5 * size });
  }
  const splat = (x, y, colors, n = 16) => {
    burst(x, y, n, colors, { angle: UP, spread: 3.2, speed: 130, gravity: 340, life: 0.55, size: 2 });
    burst(x, y, n >> 1, colors, { speed: 80, life: 0.3 });
  };

  // Over his head, or beside him when the health bars are in the way
  const cry = (e, lift, ...rest) => (e.y - lift > 62 ? shout(e.x, e.y - lift, ...rest) : shout(e.x + (e.x < 240 ? 96 : -96), e.y - 30, ...rest));

  return {
    // Lord Lark
    cannonFire(e) {
      if (e.punt) { muzzle(e.x + Math.cos(e.angle) * 14, e.y - 6, e.angle, 0.8); dust(e.x, e.y, 8, smoke, { speed: 90 }); kick(S.heavy); return; }
      muzzle(e.x + Math.cos(e.angle) * 8, 38, e.angle, 1.4);
      chunks(e.x, 46, 4, STONE, { speed: 90 });
      kick(S.heavy);
    },
    cannonLand(e) {
      if (e.kind === 'gel') { splat(e.x, e.y - 5, BLUE, 12); wave(e.x, e.y, 14, '#9fe6ff', 0.2); return; }
      if (e.kind === 'note') { burst(e.x, e.y - 6, 12, BALLS, { speed: 110, life: 0.4, size: 2 }); wave(e.x, e.y - 4, 16, '#c77dff', 0.2); return; }
      if (e.kind === 'ball') { star(e.x, e.y - 6, 12, '#ffffff'); burst(e.x, e.y - 6, 14, ['#ff5a5f', '#ffffff', '#ffd24a'], { speed: 140, gravity: 160, life: 0.5, size: 2 }); return; }
      star(e.x, e.y - 4, 18, '#fff2b8');
      chunks(e.x, e.y - 2, 9, STONE, { speed: 150 });
      dust(e.x, e.y, 9, smoke, { speed: 90, size: 5 });
      wave(e.x, e.y, 22, '#ffffff', 0.2);
      kick(S.light);
    },
    shotReflect(e) {
      star(e.x, e.y - 8, 26, '#8ff0ff');
      streaks(e.x, e.y - 8, 16, ['#8ff0ff', '#ffffff'], { speed: 320 });
      number(e.x, e.y - 34, 'Return to sender!', '#8ff0ff');
      kick(S.parry);
    },
    shotHit(e) {
      star(e.x, e.y - 24, 28, '#ffffff');
      wave(e.x, e.y - 20, 36, '#8ff0ff', 0.25);
      streaks(e.x, e.y - 24, 16, ['#8ff0ff', '#ffffff', '#ffd36b'], { speed: 300 });
      if (e.kind === 'gel') splat(e.x, e.y - 24, BLUE, 22);
      else burst(e.x, e.y - 24, 18, BALLS, { speed: 170, gravity: 160, life: 0.8, size: 2 });
      if (e.rally) cry(e, 70, 'Rally', '#e5263c', '#ffe08a', 0.7);
      kick(S.heavy);
    },
    ballBat(e) { star(e.x, e.y - 14, 22, '#ff5a5f'); streaks(e.x, e.y - 14, 12, ['#ff5a5f', '#ffd36b'], { speed: 260 }); number(e.x, e.y - 74, 'Nope!', '#ff8a8a', 2); kick(S.parry); },
    encore(e) { celebrate(50); glitter(e.x, e.y, 24); cry(e, 74, 'Encore', '#8d2fd0', '#ffe08a', 1.1); kick(S.critical); },
    wallHit(e) {
      const big = e.broken ? 30 : e.damage > 25 ? 14 : 6;
      chunks(e.x, e.y + 4, big, STONE, { speed: e.broken ? 230 : 140 });
      dust(e.x, e.y + 8, e.broken ? 18 : 6, ['#b39f94', '#8d7a78', '#d9cbbf'], { speed: e.broken ? 130 : 70, size: e.broken ? 7 : 4 });
      star(e.x, e.y + 2, e.broken ? 40 : big + 6, '#ffffff');
      if (e.damage) number(e.x, e.y - 8, e.damage, '#d8dbe8', e.damage > 25 ? 2 : 1);
      if (e.broken) { wave(e.x, e.y, 70, '#ffffff', 0.35); wave(e.x, e.y, 46, '#ffd36b', 0.3); flash(0.4); shout(e.x, 108, 'Crumble', '#8a4a2c', '#ffe0b0', 0.55); }
      kick(e.broken ? S.critical : e.damage > 25 ? S.heavy : S.light);
    },
    lordFalls(e) { dust(e.x, e.y, 10, ['#b39f94', '#d9cbbf'], { speed: 80, size: 5 }); number(e.x, e.y - 40, 'Aaaah!', '#ffffff', 2); },
    lordLands(e) {
      star(e.x, e.y - 6, 26, '#ffffff'); wave(e.x, e.y, 40, '#ffd36b', 0.3);
      dust(e.x, e.y, 14, smoke, { speed: 110, size: 6 }); chunks(e.x, e.y, 8, BRASS, { speed: 150 });
      number(e.x, e.y - 56, 'Get him!', '#ffd36b', 2);
      kick(S.wall);
    },
    lordClimbs(e) { dust(e.x, e.y, 8, smoke, { speed: 80 }); },
    minionSpawn(e) { dust(e.x, e.y, 6, smoke, { speed: 60 }); },
    minionAim(e) { fx.twinkle(e.x, e.y - 30, 5, '#ffb347'); },
    minionStab(e) { streaks(e.x, e.y - 9, 5, ['#ffffff', '#dfe6ee'], { speed: 160 }); },
    minionTrip(e) { dust(e.x, e.y, 8, smoke, { speed: 80 }); number(e.x, e.y - 26, 'Oof!', '#ffffff'); },
    minionDeath(e) { chunks(e.x, e.y - 8, 10, ['#aeb6ca', '#8f98b0', '#ffcf5a', '#b81f33'], { speed: 190 }); star(e.x, e.y - 10, 16, '#ffffff'); dust(e.x, e.y, 6, smoke, { speed: 70 }); kick(S.light); },
    strike(e) { shout(e.x, e.y - 40, 'Strike', '#2444b8', '#ffe08a', 0.9); celebrate(24); kick(S.heavy); },
    stiltsOn(e) { wave(e.x, e.y, 34, '#ffcf5a', 0.35); dust(e.x, e.y, 10, smoke, { speed: 90 }); for (const s of [-1, 1]) fx.twinkle(e.x + s * 12, e.y - 40, 5, '#ffffff'); kick(S.heavy); },
    stiltStomp(e) {
      const { radius = 30 } = A.stomp;
      star(e.x, e.y, 26, '#ffffff'); wave(e.x, e.y, radius, '#ffd36b', 0.22);
      chunks(e.x, e.y, 14, STONE, { speed: 180 }); dust(e.x, e.y, 14, smoke, { speed: 130, size: 6 });
      kick(S.wall);
    },
    timber(e) {
      const x = e.x + (Math.cos(e.angle ?? 0) < 0 ? -14 : 14);
      chunks(e.x, e.y - 10, 20, ['#b87a40', '#e3a765', '#7d4f28', '#b81f33'], { speed: 220 });
      dust(x, e.y, 16, smoke, { speed: 130, size: 6 });
      cry(e, 78, 'Timber', '#8a4a2c', '#ffe0b0', 1);
      kick(S.critical);
    },

    // The Amazing Lark
    ballThrow(e) { burst(e.x, e.y - 34, 8, [BALLS[(e.color ?? 0) % 5], '#ffffff'], { speed: 110, life: 0.35, size: 2 }); wave(e.x, e.y - 32, 14, '#ffffff', 0.15); },
    ballBounce(e) { const c = BALLS[(e.color ?? 0) % 5]; wave(e.x, e.y - 6, 14, c, 0.2); burst(e.x, e.y - 6, 7, [c, '#ffffff'], { speed: 90, life: 0.3 }); },
    rideLaunch(e) { dust(e.x, e.y, 16, smoke, { speed: 130, size: 6 }); wave(e.x, e.y, 34, '#ffffff', 0.25); streaks(e.x, e.y - 8, 14, BALLS, { speed: 240 }); kick(S.heavy); },
    pinLand(e) {
      const { radius = 21 } = A.pins;
      wave(e.x, e.y, radius, '#ffd36b', 0.22);
      burst(e.x, e.y - 3, 16, ['#fff2b8', '#ffd36b', '#ff9b3d', '#ff5a1f'], { angle: UP, spread: 2.2, speed: 150, gravity: 60, life: 0.55, size: 2 });
      dust(e.x, e.y, 5, ['#5a4048', '#3a2c38'], { speed: 60 });
      kick(S.light);
    },
    santaOver(e) { flash(0.7); celebrate(40); glitter(e.x, e.y + 20, 20); kick(S.heavy); },
    pianoNote(e) { burst(e.x, e.y - 10, 7, [BALLS[(e.index ?? 0) % 5], '#ffffff'], { angle: Math.PI / 2, spread: 1.6, speed: 90, life: 0.4, size: 2 }); wave(e.x, e.y - 8, 16, BALLS[(e.index ?? 0) % 5], 0.22); },
    keyStrike(e) {
      const half = (CONFIG.arena.right - CONFIG.arena.left) / (CONFIG.kj.keys ?? 8) / 2;
      strip(e.x, half, BALLS[(e.index ?? 0) % 5]);
      for (let i = 0; i < 4; i++) burst(e.x + (Math.random() - 0.5) * half, 90 + i * 42, 4, [BALLS[(e.index ?? 0) % 5], '#ffffff'], { angle: UP, spread: 1.4, speed: 110, life: 0.5, size: 2 });
      kick(S.light);
    },

    // Petty Officer Lark
    rifleFire(e) {
      const [x, y] = [e.x + Math.cos(e.angle) * 28, e.y - 25 + Math.sin(e.angle) * 24];
      star(x, y, 13, '#ffffff', 0.09); streaks(x, y, 8, BLUE, { angle: e.angle, spread: 0.8, speed: 230 }); burst(x, y, 6, BLUE, { angle: e.angle, spread: 1.4, speed: 100, life: 0.3, size: 2 });
      kick(S.light);
    },
    grenadeThrow(e) { dust(e.x, e.y + 2, 4, SAND, { speed: 50 }); },
    grenadeBounce(e) { burst(e.x, e.y, 6, SAND, { angle: UP, spread: 2, speed: 70, gravity: 260, life: 0.4 }); },
    grenadeBurst(e) {
      const { radius = 32 } = A.grenades;
      star(e.x, e.y - 4, 34, '#ffffff'); wave(e.x, e.y, radius, '#7dffb0', 0.25); wave(e.x, e.y, radius * 0.7, '#ffffff', 0.18);
      splat(e.x, e.y - 4, [...GEL, '#ffffff'], 34); chunks(e.x, e.y, 8, SAND, { speed: 170 }); dust(e.x, e.y, 10, SAND, { speed: 120, size: 6 });
      kick(S.wall);
    },
    ring(e) { chunks(e.x, e.y, 12, SAND, { speed: 130 }); dust(e.x, e.y, 14, smoke, { speed: 150, size: 5 }); wave(e.x, e.y, 26, '#ffffff', 0.18); kick(S.heavy); },
    sharkGo(e) { burst(e.x, e.y, 24, [...SAND, ...WATER], { angle: UP, spread: 1.6, speed: 190, gravity: 380, life: 0.7, size: 2 }); cry(e, 300, 'Shark', '#1f5a80', '#bff2f0', 0.9); kick(S.heavy); },
    sharkLaunch(e) { wave(e.x, e.y, 44, '#bff2f0', 0.3); burst(e.x, e.y - 4, 30, WATER, { angle: e.angle + Math.PI, spread: 1.4, speed: 260, gravity: 200, life: 0.6, size: 2 }); dust(e.x, e.y, 14, SAND, { speed: 140, size: 6 }); kick(S.wall); },
    sharkFlop(e) { dust(e.x, e.y, 14, SAND, { speed: 110, size: 6 }); burst(e.x, e.y - 6, 18, WATER, { angle: UP, spread: 2.4, speed: 150, gravity: 340, life: 0.6, size: 2 }); number(e.x, e.y - 36, 'Flop.', '#bff2f0', 2); kick(S.heavy); },
    sharkGone(e) { dust(e.x, e.y, 6, SAND, { speed: 60 }); },
    sharkWhack(e) { star(e.x, e.y - 10, 30, '#ffffff'); streaks(e.x, e.y - 10, 16, WATER, { angle: e.angle, spread: 1.2, speed: 320 }); splat(e.x, e.y - 10, WATER, 20); number(e.x, e.y - 40, 'Slap!', '#ffffff', 2); kick(S.critical); },
    sharkHit(e) { star(e.x, e.y - 20, 34, '#ffd36b'); splat(e.x, e.y - 20, WATER, 34); wave(e.x, e.y, 50, '#bff2f0', 0.3); cry(e, 74, 'Betrayed', '#1f5a80', '#bff2f0', 0.9); kick(S.critical); },
    sharkGulp(e) { burst(e.x, e.y - 6, 12, GEL, { speed: 90, life: 0.4 }); number(e.x, e.y - 24, 'Gulp!', '#7dffb0', 2); },
    blasterAppears(e) { wave(e.x, e.y, 30, '#7dffb0', 0.5); glitter(e.x, e.y + 14, 8); number(e.x, e.y - 26, 'Blaster!', '#7dffb0'); },
    blasterTaken(e) { wave(e.x, e.y - 6, 24, '#7dffb0'); burst(e.x, e.y - 8, 16, GEL, { angle: UP, spread: 2, speed: 90, life: 0.6, size: 2 }); number(e.x, e.y - 30, 'Loaded!', '#7dffb0', 2); kick(S.light); },
    gelFire(e) { streaks(e.x, e.y - 8, 3, GEL, { angle: e.angle, spread: 0.5, speed: 160 }); },
    gelHit(e) { splat(e.x, e.y - 16, GEL, e.player ? 6 : 26); },
    gelEmpty(e) { number(e.x, e.y - 30, 'Empty!', '#ffffff'); },
    swordBounces(e) { star(e.x, e.y, 14, '#ffffff'); streaks(e.x, e.y, 10, ['#ffffff', '#ffd36b', '#c9d2ff'], { angle: (e.angle ?? 0) + Math.PI, spread: 1.4, speed: 220 }); number(e.x, e.y - 18, 'Clink', '#c9d2ff'); kick(S.light); },
  };
}
