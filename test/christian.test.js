import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CONFIG, TICK } from '../public/src/config.js';
import { CONVERSATIONS } from '../public/src/chud-lines.js';
import { createConversation } from '../public/src/conversation.js';
import { SCENES } from '../public/src/scenes.js';
import { fight, setup } from './setup.js';

const C = CONFIG.christian;
const asset = (file) => new URL(`../public/assets/${file}`, import.meta.url);

test('Christian goes down for real, without the fake death', () => {
  const s = setup({ fight: 'christian' });
  s.b.hp = 0;
  s.run(2);
  assert.equal(s.b.state, 'dead');
  assert.equal(s.world.outcome, 'win');
  assert.equal(s.count('fakeDeath'), 0);
});

test('Christian never performs the Monologue and uses all five other attacks', () => {
  const names = new Set();
  for (let seed = 1; seed <= 6; seed++) {
    fight(0.8, seed, (w) => w.events.forEach((e) => e.type === 'attack' && names.add(e.name)), { fight: 'christian' });
  }
  assert.deepEqual([...names].sort(), ['bingus', 'entrance', 'mic', 'note', 'sandbags']);
});

test('spoken lines never overlap and each conversation happens once', () => {
  for (let seed = 1; seed <= 8; seed++) {
    const talk = createConversation(CONVERSATIONS);
    const started = [];
    let busyUntil = 0;
    let time = 0;
    fight(0.8, seed, (world) => {
      time += TICK;
      const line = talk.step(world);
      if (!line) return;
      const cut = world.events.some((e) => e.type === 'death');
      assert.ok(cut || time >= busyUntil - TICK, `${line.clip ?? line.text} started too early`);
      busyUntil = time + (line.seconds ?? C.clips[line.clip].seconds);
      started.push(line.text);
    }, { fight: 'christian' });
    assert.equal(new Set(started).size, started.length);
    assert.ok(started.length >= 2);
  }
});

test('dying interrupts the conversation and gets the last word', () => {
  const talk = createConversation(CONVERSATIONS);
  const world = { events: [{ type: 'attack', name: 'bingus' }], boss: { hp: 1500 } };
  for (let i = 0; i < 300; i++) { talk.step(world); if (talk.busy) break; world.events = i % 60 ? [] : [{ type: 'attack', name: 'bingus' }]; }
  assert.equal(talk.line.who, 'boss');
  world.events = [{ type: 'death' }];
  assert.equal(talk.step(world).clip, 'socks');
});

test('cutscene lines fit between each other and before the end', () => {
  for (const scene of Object.values(SCENES)) {
    const lines = scene.cues.filter((c) => c.say);
    lines.forEach(({ at, say }, i) => {
      const end = at + C.clips[say.clip].seconds;
      assert.ok(end <= (lines[i + 1]?.at ?? scene.seconds), `${say.clip} runs into the next line`);
    });
    assert.deepEqual(scene.cues.map((c) => c.at), scene.cues.map((c) => c.at).toSorted((a, b) => a - b));
  }
});

test('every sound file in the config exists', () => {
  const voice = [...C.grunts, ...Object.values(C.attacks), ...Object.values(C.clips).map((c) => c.file), ...Object.values(CONFIG.voice)];
  for (const file of voice) assert.ok(existsSync(asset(`voice/${file}`)), file);
  assert.ok(existsSync(asset(`music/${C.music.file}`)));
});
