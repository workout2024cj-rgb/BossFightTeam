import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, toTicks } from '../public/src/config.js';
import { secondsOf } from '../public/src/script-parts.js';
import { SCRIPTS } from '../public/src/scripts.js';
import { fight, setup } from './setup.js';

const M = CONFIG.mom;

test('mom: he yells for her once, she comes when he is between attacks, and he takes it', () => {
  const s = setup({ fight: 'chud' });
  s.b.hp = s.b.maxHp * M.below - 1;
  s.run(2);
  assert.deepEqual([s.count('callsMom'), s.count('mom')], [1, 0]);
  s.run(toTicks(M.after) + 2);
  assert.deepEqual([s.count('mom'), s.b.state], [1, 'mom']);
  const { x, y } = s.b;
  s.p.y = s.b.y + 25;
  s.run(toTicks(M.time) - 10, (w) => ({ press: w.tick % 8 ? [] : ['light'] }));
  assert.deepEqual([s.b.state, s.b.x, s.b.y, s.count('attack'), s.b.stagger], ['mom', x, y, 0, 0]);
  assert.ok(s.count('bossHit') > 3, 'free hits');
  s.run(2 * toTicks(M.time), { move: { x: -1, y: 0 } });
  assert.deepEqual([s.count('mom'), s.count('momLeaves'), s.count('callsMom')], [1, 1, 1]);
});

test('mom: her part and his answer fit in the time he stands there', () => {
  const [hers, his] = SCRIPTS.chud.CONVERSATIONS.find((c) => c.id === 'mom').lines;
  assert.equal(secondsOf(hers), M.talks);
  assert.ok(Math.abs(secondsOf(hers) + secondsOf(his) + CONFIG.christian.talk.pause - M.time) < 0.3);
  assert.ok(secondsOf(SCRIPTS.chud.CONVERSATIONS.find((c) => c.id === 'supps').lines[0]) < M.after);
});

test('mom: only lives in the basement', () => {
  for (const stage of ['alpha', 'wolf', 'bestie']) fight(0.9, 1, (w) => assert.ok(!w.events.some((e) => e.type === 'mom')), { fight: stage });
});
