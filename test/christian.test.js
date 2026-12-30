import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CONFIG, TICK } from '../public/src/config.js';
import { createConversation } from '../public/src/conversation.js';
import { INTO, SCENES } from '../public/src/scenes.js';
import { knight, secondsOf } from '../public/src/script-parts.js';
import { SCRIPTS } from '../public/src/scripts.js';
import { fight, setup } from './setup.js';

const C = CONFIG.christian;
const asset = (file) => new URL(`../public/assets/${file}`, import.meta.url);

test('he goes down for good, and it counts as a win', () => {
  const s = setup();
  s.b.hp = 0;
  s.run(2);
  assert.equal(s.b.state, 'dead');
  assert.equal(s.world.outcome, 'win');
  assert.equal(s.count('victory'), 1);
});

test('every stage uses exactly the attacks it lists', () => {
  for (const stage of CONFIG.story) {
    const names = new Set();
    for (let seed = 1; seed <= 8; seed++) {
      fight(0.8, seed, (w) => w.events.forEach((e) => e.type === 'attack' && names.add(e.name)), { fight: stage });
    }
    assert.deepEqual([...names].sort(), Object.keys(CONFIG.fights[stage].weights.far).sort(), stage);
  }
});

test('spoken lines never overlap and each conversation happens once, in every stage', () => {
  for (const stage of CONFIG.story) {
    for (let seed = 1; seed <= 6; seed++) {
      const talk = createConversation(SCRIPTS[stage].CONVERSATIONS);
      const started = [];
      let busyUntil = 0;
      let time = 0;
      fight(0.8, seed, (world) => {
        time += TICK;
        const line = talk.step(world);
        if (!line) return;
        const cut = world.events.some((e) => ['death', 'callsMom', 'mom', 'momOver'].includes(e.type));
        assert.ok(cut || time >= busyUntil - TICK, `${line.text} started too early`);
        busyUntil = time + secondsOf(line);
        started.push(line.text);
      }, { fight: stage });
      assert.equal(new Set(started).size, started.length);
      assert.ok(started.length >= 2, `${stage} is too quiet`);
    }
  }
});

test('the knight is silent, and his longer lines stay up longer', () => {
  const [short, long] = [knight('Damp.'), knight('Should I wait while you set that up?')];
  assert.equal(short.clip, undefined);
  assert.ok(short.seconds >= 1.2 && long.seconds > short.seconds);
});

test('dying interrupts the conversation and gets the last word', () => {
  const talk = createConversation(SCRIPTS.chud.CONVERSATIONS);
  const world = { events: [{ type: 'attack', name: 'bingus' }], boss: { hp: 1500, maxHp: 1500 } };
  for (let i = 0; i < 300; i++) { talk.step(world); if (talk.busy) break; world.events = i % 60 ? [] : [{ type: 'attack', name: 'bingus' }]; }
  assert.equal(talk.line.who, 'boss');
  world.events = [{ type: 'death' }];
  assert.equal(talk.step(world).clip, 'chud/gg');
});

test('cutscene lines fit between each other and before the end', () => {
  for (const scene of Object.values(SCENES)) {
    const lines = scene.cues.filter((c) => c.say);
    lines.forEach(({ at, say }, i) => {
      const end = at + secondsOf(say);
      assert.ok(end <= (lines[i + 1]?.at ?? scene.seconds), `${say.text} runs into the next line`);
    });
    assert.deepEqual(scene.cues.map((c) => c.at), scene.cues.map((c) => c.at).toSorted((a, b) => a - b));
  }
});

test('the scenes lead through all four stages, and each starts the song of the next', () => {
  for (const stage of CONFIG.story) {
    const scene = SCENES[INTO[stage]];
    assert.equal(scene.into, stage);
    assert.ok(scene.cues.some((c) => c.track === stage && c.at <= scene.music));
  }
  assert.equal(SCENES.ending.into, null);
});

test('every line and song that is used exists and has a length', () => {
  const spoken = [
    ...Object.values(SCRIPTS).flatMap((script) => script.CONVERSATIONS).flatMap((c) => c.lines),
    ...Object.values(SCENES).flatMap((scene) => scene.cues).filter((c) => c.say).map((c) => c.say),
  ];
  for (const line of spoken) assert.ok(secondsOf(line) > 0, `${line.text} has no length`);
  for (const { who, clip } of spoken) if (who === 'knight') assert.ok(!clip, 'the knight is never heard');
  // Only the maid still has lines to record. They show as subtitles until then.
  const maid = new Set(SCRIPTS.bestie.CONVERSATIONS.flatMap((c) => c.lines).concat(SCENES.toBestie.cues, SCENES.ending.cues).map((c) => c.say ?? c));
  for (const line of spoken) if (line.who !== 'knight' && !line.clip) assert.ok(maid.has(line), `${line.text} has no recording`);
  const shouts = Object.values(C.attacks).flatMap((stage) => Object.values(stage).flat());
  for (const clip of [...C.grunts, ...shouts, ...Object.keys(C.clips)]) assert.ok(existsSync(asset(`voice/${clip}.mp3`)), clip);
  for (const stage of CONFIG.story) assert.ok(existsSync(asset(`music/${CONFIG.music[stage].file}`)), stage);
});

test('hitting the Alpha enough spills his protein and leaves him open', () => {
  const s = setup({ fight: 'alpha', attack: 'protein', y: 142 });
  s.b.hp = 600;
  s.until(() => s.count('proteinSpilled') === 1, (w) => ({ press: w.tick % 6 === 1 ? ['light'] : [] }));
  assert.equal(s.b.state, 'recover');
  assert.ok(s.b.stunned);
  assert.equal(s.count('proteinDrunk'), 0);
});

test('left alone, the Alpha finishes his protein and heals, never above full', () => {
  const s = setup({ fight: 'alpha', attack: 'protein' });
  s.b.hp = s.b.maxHp - 30;
  s.until(() => s.count('proteinDrunk') === 1);
  assert.equal(s.b.hp, s.b.maxHp);
});

test('the pounce stops following you before it lands, and leaving the circle is enough', () => {
  const s = setup({ fight: 'wolf', attack: 'pounce' });
  s.until(() => s.b.attack?.phase === 'windup' && s.b.attack.time > CONFIG.boss.attacks.pounce.windup - CONFIG.boss.attacks.pounce.lock + TICK);
  const { x, y } = s.b.attack;
  s.p.x = x + CONFIG.boss.attacks.pounce.radius + CONFIG.player.hurtRadius + 2;
  s.until(() => s.count('pounceLand') === 1);
  assert.equal(s.count('hurt'), 0);
  assert.ok(Math.hypot(s.b.x - x, s.b.y - y) < 1);
});

test('standing in the pounce circle hurts, and it cannot be parried', () => {
  const s = setup({ fight: 'wolf', attack: 'pounce' });
  s.until(() => s.count('hurt') === 1, (w) => ({ press: w.tick % 20 === 1 ? ['parry'] : [] }));
  assert.equal(s.count('parry'), 0);
});

test('Group Photo: inside the frame is safe, outside is not', () => {
  for (const inside of [true, false]) {
    const s = setup({ fight: 'bestie', attack: 'photo' });
    s.until(() => s.world.frame);
    assert.ok(Math.abs(s.p.x - s.world.frame.x) > CONFIG.boss.attacks.photo.halfWidth || Math.abs(s.p.y - s.world.frame.y) > CONFIG.boss.attacks.photo.halfHeight, 'he never starts inside');
    if (inside) Object.assign(s.p, { x: s.world.frame.x, y: s.world.frame.y });
    s.until(() => s.count('photoFlash') === 1);
    assert.equal(s.count('hurt'), inside ? 0 : 1);
  }
});

test('the photo frame can always be walked to in time', () => {
  const { windup, nextWindup, halfHeight, reach } = CONFIG.boss.attacks.photo;
  const fastest = CONFIG.boss.enragedSpeed * CONFIG.boss.drama.divaSpeed;
  assert.ok(reach[1] - halfHeight < (CONFIG.player.walkSpeed * Math.min(windup, nextWindup)) / fastest);
});

test('the werewolf drops everything for the ball', () => {
  const s = setup({ fight: 'wolf', attack: 'pounce' });
  s.until(() => s.b.attack);
  Object.assign(s.world.ball, { state: 'lying', x: s.p.x, y: s.p.y });
  s.run(1);
  assert.equal(s.b.state, 'fetch');
  assert.equal(s.count('ballThrown'), 1);
  s.until(() => s.count('ballFetched') === 1);
  assert.ok(s.b.stunned);
  assert.equal(s.count('hurt'), 0);
  s.until(() => s.b.state !== 'fetch');
});

test('the best friend never punishes healing', () => {
  assert.equal(CONFIG.fights.bestie.healPunish, 0);
});
