// What the events of Mi-Cuh's four fights look like. `fx` are the tools from effects.js.

import { CONFIG } from '../config.js';
import { SEQUINS } from './micah-props.js';

const S = CONFIG.shake;
const UP = -Math.PI / 2;
const WOOD = ['#a83a34', '#7f2a2a', '#d8625a', '#e8dcc8'];
const STRAW = ['#d9a83e', '#f3d070', '#a87a28'];
const SPARKS = ['#ffffff', '#fff2b8', '#ffd36b', '#ff9a28'];
const PETALS = ['#e5263c', '#ff8a9c', '#ff5fa8'];

export function createMiHandlers(fx, smoke) {
  const { burst, streaks, dust, chunks, star, number, wave, shout, flash, kick, celebrate, glitter } = fx;
  const cry = (e, lift, ...rest) => (e.y - lift > 62 ? shout(e.x, e.y - lift, ...rest) : shout(e.x + (e.x < 240 ? 96 : -96), e.y - 30, ...rest));

  return {
    // The donkey
    hee(e) { number(e.x, e.y - 74, 'Hee', '#ffe9b0', 2); burst(e.x, e.y - 44, 4, ['#ffffff'], { speed: 60, life: 0.3 }); },
    ring(e) { chunks(e.x, e.y, 10, smoke, { speed: 130 }); dust(e.x, e.y, 14, smoke, { speed: 150, size: 5 }); wave(e.x, e.y, 26, '#ffffff', 0.18); kick(S.heavy); },
    haw(e) { cry(e, 76, 'Haw', '#ff3048', '#ffe08a', 0.7); wave(e.x, e.y - 30, 70, '#ffe08a', 0.3); dust(e.x, e.y, 14, smoke, { speed: 130, size: 6 }); kick(S.critical); },
    gallop(e) { dust(e.x, e.y, 12, smoke, { speed: 90, size: 6 }); chunks(e.x, e.y, 6, ['#6b4d38', '#8a6a4c'], { speed: 120 }); kick(S.light); },
    barnStuck(e) { chunks(e.x, e.y - 30, 26, WOOD, { speed: 230 }); dust(e.x, e.y - 10, 20, smoke, { speed: 150, size: 7 }); star(e.x, e.y - 26, 34, '#fff2b8'); shout(e.x + (e.x < 240 ? 90 : -90), e.y + 10, 'Stuck', '#e5263c', '#ffe08a', 1.1); kick(S.critical * 1.3); flash(0.3); },
    kickedAway(e) { streaks(e.x, e.y - 12, 16, ['#8ff0ff', '#ffffff'], { angle: e.angle, spread: 0.8, speed: 320 }); dust(e.x, e.y, 14, smoke, { speed: 120 }); number(e.x, e.y - 70, 'Wheee!', '#8ff0ff', 2); kick(S.critical); },
    blocked(e) { star(e.x, e.y, 14, '#9fd8ff'); streaks(e.x, e.y, 6, ['#9fd8ff', '#ffffff'], { angle: e.angle + Math.PI, spread: 1.6, speed: 160 }); number(e.x, e.y - 50, 'Nope', '#9fd8ff', 2); },
    stoodUp(e) { number(e.x, e.y - 70, 'Fine!', '#ffd36b', 2); dust(e.x, e.y, 12, smoke, { speed: 100 }); kick(S.heavy); },
    napped(e) { number(e.x, e.y - 60, `+${CONFIG.mi.attacks.sit.heal}`, '#5fe07a', 2); glitter(e.x, e.y, 10); },
    carrotThrown(e) { burst(e.x, e.y - 6, 10, ['#ff8a2a', '#5fc05a'], { speed: 90 }); },
    carrotEaten(e) { burst(e.x, e.y - 38, 18, ['#ff8a2a', '#ffb35c', '#5fc05a'], { speed: 110, gravity: 200, life: 0.6, size: 2 }); number(e.x, e.y - 74, 'Nom nom', '#ff9a4a', 2); },
    miThrow(e) { if (e.kind === 'sequin') return; dust(e.x, e.y, 5, smoke, { speed: 50 }); if (e.kind === 'bale') burst(e.x, e.y - 10, 8, STRAW, { angle: e.angle, spread: 1.2, speed: 140 }); },
    miReflect(e) { star(e.x, e.y - 8, 24, '#8ff0ff'); streaks(e.x, e.y - 8, 16, ['#8ff0ff', '#ffffff'], { speed: 320 }); number(e.x, e.y - 34, 'Return to sender!', '#8ff0ff'); kick(S.parry); },
    miShotHit(e) { star(e.x, e.y - 24, 26, '#ffffff'); wave(e.x, e.y - 20, 34, '#8ff0ff', 0.25); burst(e.x, e.y - 24, 20, e.kind === 'bale' ? STRAW : ['#e5486a', '#ffffff'], { speed: 170, gravity: 200, life: 0.7, size: 2 }); kick(S.heavy); },
    miShotLand(e) { if (e.kind === 'sequin') { burst(e.x, e.y - 4, 3, SEQUINS, { speed: 50, life: 0.25 }); return; } chunks(e.x, e.y - 4, 8, e.kind === 'bale' ? STRAW : ['#e5486a', '#ffffff'], { speed: 110 }); dust(e.x, e.y, 4, smoke, { speed: 50 }); },

    // The Onewheel
    trick(e) { streaks(e.x, e.y - 6, 14, SPARKS, { angle: e.angle + Math.PI, spread: 0.7, speed: 260 }); dust(e.x, e.y, 6, smoke, { speed: 70 }); number(e.x, e.y - 74, { kickflip: 'Kickflip!', grind: 'Grind!', glide: 'Jete!' }[e.name], e.name === 'kickflip' ? '#ff9a28' : '#ff5a6a', 2); kick(S.light); },
    ollieLand(e) { dust(e.x, e.y, 14, smoke, { speed: 120, size: 5 }); wave(e.x, e.y, 38, '#ffffff', 0.22); burst(e.x, e.y, 10, SPARKS, { angle: UP, spread: 2.6, speed: 150, gravity: 300 }); kick(S.heavy); },
    lowBattery(e) { number(e.x, e.y - 74, 'Low battery', '#ff5a6a'); },
    nosedive(e) { star(e.x, e.y - 8, 32, '#fff2b8'); streaks(e.x, e.y, 24, SPARKS, { angle: e.angle, spread: 1.1, speed: 330 }); dust(e.x, e.y, 18, smoke, { speed: 150, size: 6 }); cry(e, 70, 'Nosedive', '#e5263c', '#ffe08a', 1.1); kick(S.critical * 1.3); flash(0.25); },
    charged(e) { wave(e.x, e.y - 6, 40, '#6dff9a', 0.35); burst(e.x, e.y - 6, 14, ['#6dff9a', '#ffffff'], { speed: 130 }); },
    backflip(e) { cry(e, 80, 'Backflip', '#8d2fd0', '#ffe08a', 1.2); dust(e.x, e.y, 12, smoke, { speed: 90 }); },
    flipLanding(e) { chunks(e.x, e.y, 30, ['#8a829c', '#6f6884', '#a098b0'], { speed: 260 }); dust(e.x, e.y, 26, smoke, { speed: 200, size: 7 }); wave(e.x, e.y, 120, '#ffffff', 0.4); flash(0.5); kick(S.critical * 1.8); },

    // The two of them
    gfThrow(e) { streaks(e.x, e.y - 20, 14, ['#ff9a86', '#ffffff'], { angle: e.angle, spread: 0.6, speed: 280 }); number(e.x, e.y - 66, 'Fetch!', '#ff9a28', 2); kick(S.light); },
    gfYank(e) { streaks(e.x, e.y - 20, 8, ['#ff9a86', '#ffffff'], { speed: 180 }); },
    leashSpin(e) { wave(e.x, e.y, CONFIG.mi.leashLength, '#ff5a6a', 0.4); },
    purseSlam(e) { star(e.x, e.y - 4, 18, '#ffcf5a'); dust(e.x, e.y, 12, smoke, { speed: 110, size: 5 }); chunks(e.x, e.y - 4, 9, ['#ffcf5a', '#ff5fa8', '#ffffff', '#8fd8ff'], { speed: 160 }); wave(e.x, e.y, 34, '#ffcf5a', 0.2); kick(S.heavy); }, // lipstick, keys, his wallet
    tangled(e) { cry(e, 76, 'Tangled', '#2f7ad0', '#ffe08a', 1.2); star(e.x, e.y - 24, 30, '#ffffff'); wave(e.x, e.y - 10, 50, '#ff9a86', 0.35); kick(S.critical); },
    coupleCrash(e) { cry(e, 72, 'Ouch, babe', '#e5263c', '#ffe08a', 1); star(e.x, e.y - 22, 30, '#ffffff'); burst(e.x, e.y - 24, 26, ['#ff5fa8', '#ffffff', '#ffd36b'], { speed: 200, life: 0.7, size: 2 }); kick(S.critical * 1.2); flash(0.25); },
    jealous(e) { number(e.x, e.y - 74, 'Jealous!', '#ff5a4a', 2); wave(e.x, e.y - 20, 54, '#ff5a4a', 0.4); burst(e.x, e.y - 40, 16, ['#ff5a4a', '#ffb35c'], { angle: UP, spread: 1.6, speed: 130, life: 0.6, size: 2 }); },
    goodBoy(e) { burst(e.x, e.y - 40, 12, ['#ff5fa8', '#ffc2de'], { angle: UP, spread: 1.8, speed: 90, life: 0.8, size: 2 }); },
    argue(e) { cry(e, 84, 'Time out', '#d8344f', '#ffffff', 1.2); },
    interrupted(e) { dust(e.x, e.y, 16, smoke, { speed: 140 }); number(e.x, e.y - 74, 'Excuse me?', '#ff5a4a', 2); kick(S.heavy); },

    // The recital
    pose(e) { wave(e.x, e.y - 26, 34, e.step === 'parry' ? '#ff9a28' : '#ff3048', 0.25); star(e.x, e.y - 30, 16, e.step === 'parry' ? '#ffcf8a' : '#ff8a9c'); },
    danceStep(e) { wave(e.x, e.y, CONFIG.mi.attacks.phrase.radius, '#ffffff', 0.2); dust(e.x, e.y, 8, smoke, { speed: 90 }); glitter(e.x, e.y, 5); streaks(e.x, e.y - 8, 10, SEQUINS, { speed: 180 }); kick(S.heavy); },
    beamOn(e) { flash(0.4); star(e.x, e.y - 46, 26, '#ffffff'); streaks(e.x, e.y - 40, 18, ['#ffffff', '#fff2b8'], { angle: e.angle, spread: 0.3, speed: 420 }); kick(S.light); },
    blinded(e) { flash(0.6); star(e.x, e.y - 44, 40, '#ffffff'); cry(e, 80, 'My eyes', '#e5263c', '#fff2b8', 1.1); kick(S.critical); },
    spinStart(e) { wave(e.x, e.y, 90, '#ff9fd6', 0.5); dust(e.x, e.y, 14, smoke, { speed: 120 }); },
    dizzy(e) { number(e.x, e.y - 74, 'Dizzy', '#ffd36b', 2); },
    gfRose(e) { burst(e.x, e.y - 6, 6, e.bomb ? ['#7b7490', '#ffd36b'] : PETALS, { speed: 70 }); },
    roseBoom(e) { star(e.x, e.y - 4, 26, '#fff2b8'); burst(e.x, e.y - 4, 26, [...PETALS, '#ffd36b'], { speed: 190, gravity: 120, life: 0.7, size: 2 }); dust(e.x, e.y, 8, smoke, { speed: 90 }); wave(e.x, e.y, 30, '#ff8a9c', 0.25); kick(S.heavy); },
    recitalEncore(e) { celebrate(70); glitter(e.x, e.y, 30); shout(e.x, Math.max(80, e.y - 60), 'Encore', '#8d2fd0', '#ffe08a', 1.6); flash(0.5); kick(S.critical * 1.4); },
    takesABow(e) { celebrate(40); wave(e.x, e.y - 10, 80, '#ffe08a', 0.5); },
  };
}
