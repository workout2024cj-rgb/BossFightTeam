// The final stage. Eleven years of training. Everything the other three taught, in time with the music.

import { CONFIG } from '../../config.js';
import { bossSpeed } from '../boss.js';
import { hitPlayers, inTurn, living } from '../combat.js';
import { angleTo, distance, keepInArena } from '../geometry.js';
import { byDistance, interrupt, rest, setState } from '../guest.js';
import { between, random } from '../random.js';
import { startDash } from './dash.js';
import { enrage, startCall, stepCall } from './donkey.js';
import { inRoom, throwShot } from './hazards.js';
import { beamLine, spinSpot, stepSpot } from './shapes.js';
import { stepGrind } from './wheel.js';

const M = CONFIG.mi;
const A = M.attacks;

export const recital = {
  enter(world, boss) { Object.assign(boss, { wait: 1.6, danced: false }); world.mi.roseIn = between(world, M.roses.every); },

  phase(world, boss) {
    // I'm not done.
    if (!boss.danced && boss.hp <= 0) {
      boss.danced = true;
      interrupt(world);
      setState(boss, 'wake', { hp: M.encore.health * world.toughness, enraged: true, encore: [...M.encore.dance], stagger: 0, chained: false, skips: [] });
      world.events.push({ type: 'recitalEncore', x: boss.x, y: boss.y });
      return true;
    }
    if (boss.hp > 0) enrage(world, boss);
    return false;
  },

  weights: byDistance,

  // Her box keeps score.
  after(world, boss, end) {
    const { attack } = boss;
    world.events.push({ type: 'score', points: attack.scored ? 10 : end.stunned ? 1 : 3 + Math.floor(random(world) * 4), ...M.box });
    if (!boss.encore) return end;
    if (boss.encore.length) return { recover: 0.35 };
    boss.encore = null;
    setState(boss, 'bow', { stunned: true, criticalReady: true, chained: false });
    world.events.push({ type: 'takesABow', x: boss.x, y: boss.y });
    return end;
  },

  states: {
    // A cutscene, like Santa's. See isScene in world.js.
    wake(world, boss) {
      const skipped = living(world).every((p) => boss.skips.includes(p.id));
      if (boss.time < M.encore.time && !skipped) return;
      takePlaces(world, boss);
      world.events.push({ type: 'encoreOver', skipped, x: boss.x, y: boss.y });
      const breath = M.encore.breath * bossSpeed(boss); // real seconds, however angry he is
      rest(world, boss, [breath, breath]);
    },
    // Nothing left. One hit ends it, and if nobody dares he dances again.
    bow(world, boss) { if (boss.time >= M.encore.bow) rest(world, boss); },
  },

  attacks: {
    // First he shows you. Then he means it, in the same order.
    phrase: {
      start(world, boss, target) {
        const count = boss.enraged ? A.phrase.enragedSteps : A.phrase.steps;
        const steps = Array.from({ length: count }, () => (random(world) < 0.55 ? 'parry' : 'dodge'));
        if (steps.every((s) => s === steps[0])) steps[1 + Math.floor(random(world) * (count - 1))] = steps[0] === 'parry' ? 'dodge' : 'parry';
        return { phase: 'show', windup: A.phrase.windup + count * A.phrase.show + A.phrase.ready, steps, index: 0, shown: -1, x: target.x, y: target.y, done: [] };
      },
      step(world, boss, target) {
        const a = boss.attack;
        const P = A.phrase;
        if (a.phase === 'show') {
          const shown = Math.floor((a.time - P.windup) / P.show);
          if (shown !== a.shown && shown < a.steps.length) {
            a.shown = shown;
            if (shown >= 0) world.events.push({ type: 'pose', step: a.steps[shown], index: shown, x: boss.x, y: boss.y });
          }
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'windup', time: 0, windup: boss.enraged ? P.enragedStep : P.step, from: { x: boss.x, y: boss.y } });
        }
        if (a.phase === 'windup') {
          const prey = inTurn(world, target, a.index);
          if (a.time < a.windup - P.lock) {
            // He lands just short of you
            const angle = angleTo(prey, a.from);
            const off = Math.min(20, distance(prey, a.from));
            Object.assign(a, inRoom({ x: prey.x + Math.cos(angle) * off, y: prey.y + Math.sin(angle) * off }, 12));
          }
          const t = Math.min(1, a.time / a.windup) ** 1.6;
          Object.assign(boss, { x: a.from.x + (a.x - a.from.x) * t, y: a.from.y + (a.y - a.from.y) * t });
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0, done: [] });
          world.events.push({ type: 'danceStep', step: a.steps[a.index], index: a.index, x: boss.x, y: boss.y });
        }
        const parryable = a.steps[a.index] === 'parry';
        hitPlayers(world, a, stepSpot(boss), { damage: P.damage, parryable, staggerOnParry: P.stagger });
        if (a.time < P.active) return;
        if (++a.index >= a.steps.length) return { recover: P.punish };
        Object.assign(a, { phase: 'windup', time: 0, windup: boss.enraged ? P.enragedStep : P.step, from: { x: boss.x, y: boss.y } });
      },
    },

    // Behold. Parry it and he gets his own light in his eyes.
    beam: {
      start(world, boss, target) {
        const spin = random(world) < 0.5 ? -1 : 1;
        return { phase: 'windup', windup: A.beam.windup, spin, angle: angleTo(boss, target) - spin * 1.3, turned: 0, index: 0, passes: boss.enraged ? A.beam.enragedPasses : A.beam.passes, done: [] };
      },
      step(world, boss, target, dt) {
        const a = boss.attack;
        const B = A.beam;
        if (a.phase === 'windup') {
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0, turned: 0, done: [] });
          world.events.push({ type: 'beamOn', x: boss.x, y: boss.y, angle: a.angle });
        }
        a.angle += a.spin * B.spin * dt;
        a.turned += B.spin * dt;
        const [parrier] = hitPlayers(world, a, beamLine(boss), { damage: B.damage, parryable: true, staggerOnParry: B.stagger });
        if (parrier) {
          world.events.push({ type: 'blinded', player: parrier.id, x: boss.x, y: boss.y });
          return { recover: B.blind, stunned: true };
        }
        if (a.turned < B.sweep) return;
        if (++a.index >= a.passes) return { recover: B.punish };
        a.spin *= -1;
        a.angle = angleTo(boss, inTurn(world, target, a.index)) - a.spin * 1.3;
        Object.assign(a, { phase: 'windup', time: 0, windup: B.nextWindup, done: [] });
      },
    },

    // And turn, and turn, and turn. The wind pulls you in.
    pirouette: {
      start: () => ({ phase: 'windup', windup: A.pirouette.windup, thrown: 0, turn: 0, done: [] }),
      step(world, boss, target, dt) {
        const a = boss.attack;
        const P = A.pirouette;
        if (a.phase === 'windup') {
          const step = Math.min(distance(boss, { x: 240, y: 146 }), 150 * dt); // the middle of the stage is his
          const home = angleTo(boss, { x: 240, y: 146 });
          boss.x += Math.cos(home) * step;
          boss.y += Math.sin(home) * step;
          if (a.time < a.windup) return;
          Object.assign(a, { phase: 'active', time: 0, turn: random(world) * 6 });
          world.events.push({ type: 'spinStart', x: boss.x, y: boss.y });
        }
        for (const p of world.players) {
          if (p.state === 'dead' || p.state === 'roll') continue;
          const angle = angleTo(p, boss);
          p.x += Math.cos(angle) * P.pull * dt;
          p.y += Math.sin(angle) * P.pull * dt;
          keepInArena(p, CONFIG.player.bodyRadius);
        }
        hitPlayers(world, a, spinSpot(boss), { damage: P.damage, parryable: false });
        if (a.thrown * P.every <= a.time) {
          const arms = boss.enraged ? P.enragedArms : P.arms;
          for (let i = 0; i < arms; i++) throwShot(world, 'sequin', boss, a.turn + (i / arms) * Math.PI * 2, { color: (a.thrown + i) % 4 });
          a.turn += P.turn;
          a.thrown++;
          world.events.push({ type: 'miThrow', kind: 'sequin', x: boss.x, y: boss.y });
        }
        if (a.time < P.time) return;
        world.events.push({ type: 'dizzy', x: boss.x, y: boss.y });
        return { recover: P.dizzy, stunned: true };
      },
    },

    glide: {
      start: (world, boss) => startDash('glide', { runs: boss.enraged ? A.glide.enragedRuns : A.glide.runs }),
      step: (world, boss, target, dt) => stepGrind(world, boss, target, dt, 'glide'),
    },

    tap: { start: (world, boss) => startCall(world, boss, 'tap'), step: (world, boss) => stepCall(world, boss, 'tap') },
  },
};

// Wherever he fell, the encore starts with room between them. The fallen are carried along, within reach of a friend.
function takePlaces(world, boss) {
  const { x, y, row, gap } = M.encore;
  Object.assign(boss, { x, y, facing: Math.PI / 2 });
  world.players.forEach((p, i) => {
    Object.assign(p, { x: x + (i - (world.players.length - 1) / 2) * gap, y: row, vx: 0, vy: 0, facing: -Math.PI / 2 });
    if (!['dead', 'heal'].includes(p.state)) Object.assign(p, { state: 'move', stateTicks: 0 }); // a drink is paid for, so he may finish it
  });
}
