import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, STAGES } from '../public/src/config.js';

test('songs: every part of a loop is a whole number of 8-beat phrases, so the beat never stumbles', () => {
  for (const stage of STAGES) {
    const { loop, beat, start } = CONFIG.music[stage];
    assert.ok(start < loop[0][1], stage);
    for (const [from, to] of loop) {
      const phrases = (to - from) / (beat * 8);
      assert.ok(Math.abs(phrases - Math.round(phrases)) * beat * 8 < 0.02, `${stage} ${from}: ${phrases}`);
    }
  }
});
