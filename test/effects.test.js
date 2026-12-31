import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { CONFIG } from '../public/src/config.js';
import { EFFECTS, effectFiles } from '../public/src/audio/effects.js';
import { SCENES } from '../public/src/scenes.js';
import { fight } from './setup.js';

const folder = new URL('../public/assets/sfx/', import.meta.url);

test('every recording is used, credited and there', () => {
  const used = effectFiles(Object.keys(CONFIG.fights)).sort();
  const files = readdirSync(folder).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)).sort();
  assert.deepEqual(used, files);
  const credits = readFileSync(new URL('CREDITS.md', folder), 'utf8');
  for (const file of files) assert.ok(credits.includes(`| \`${file}\` |`), file);
});

test('every event of a real fight, and every cutscene cue, that should be heard has a sound', () => {
  const silent = new Set();
  for (const name of Object.keys(CONFIG.fights)) {
    for (let seed = 1; seed <= 4; seed++) {
      fight(0.7, seed, (w) => w.events.forEach((e) => { if (!EFFECTS[e.type]?.(e, name)) silent.add(e.type); }), { fight: name });
    }
  }
  assert.deepEqual([...silent].sort(), ['callsMom', 'chargeStart', 'encoreOver', 'momOver', 'santa', 'santaOver', 'slowEnd']); // these are only seen
  for (const { cues } of Object.values(SCENES)) for (const { sound } of cues) if (sound) assert.ok(EFFECTS[sound], sound);
});
