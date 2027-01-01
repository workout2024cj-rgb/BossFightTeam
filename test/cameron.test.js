// Cameron, the final boss: both of his fights, and the three acts of the second.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, toTicks } from '../public/src/config.js';
import { diff, pack, patch } from '../public/src/net/delta.js';
import { angleTo, distance, touches } from '../public/src/sim/geometry.js';
import { launchBoy } from '../public/src/sim/cameron/boys.js';
import { cancel, lobCup, raiseWall } from '../public/src/sim/cameron/hazards.js';
import { dangers, halfBox, inShadow, isStanding, shadows, spotLane, wallParts } from '../public/src/sim/cameron/shapes.js';
import { createWorld, removePlayer, step } from '../public/src/sim/world.js';
import { seededBot } from './kj-setup.js';
import { CAM_ATTACKS, isTidy, playCam, stageCam } from './cameron-setup.js';
import { setup } from './setup.js';

const C = CONFIG.cam;
const A = C.attacks;
const { arena } = CONFIG;

// Lets the attack run and finish, and everything it left behind
const playOut = (s, name, input) => {
  s.until(() => s.b.attack?.name === name, input);
  s.until(() => s.world.outcome || s.b.state !== 'attack' && isTidy(s.world), (w) => {
    if (s.b.state !== 'attack') Object.assign(s.b, { time: 0, wait: 99 });
    return typeof input === 'function' ? input(w) : input;
  }, 3000);
};
const parryAt = (when) => (w) => ({ press: when(w) && w.players[0].state === 'move' ? ['parry'] : [] });
const soon = (w) => w.boss.attack?.phase === 'windup' && w.boss.attack.windup - w.boss.attack.time < 0.06;
const sum = (s) => s.seen.filter((e) => ['hurt', 'death'].includes(e.type)).reduce((all, e) => all + e.damage, 0);

test('cam: every attack can be survived with hardly a scratch by someone who only defends', () => {
  for (const name of Object.keys(CAM_ATTACKS)) {
    for (const rage of [false, true]) {
      let lost = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const s = stageCam(name, { rage, seed, x: 40 + (seed * 53) % 400, y: 80 + (seed * 37) % 150 });
        playOut(s, name, seededBot(seed, { pacifist: true }));
        lost += s.count('hurt') + s.count('death');
      }
      assert.ok(lost <= 2, `${name}${rage ? ' in a rage' : ''}: hit ${lost} times in 20 attacks`);
    }
  }
});

test('cam: everything at once is still fair to someone who only defends, in every act', () => {
  for (const [fight, act] of [['liberal', 1], ['daddy', 1], ['daddy', 2], ['daddy', 3]]) {
    let lost = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const s = setup({ fight, act, seed });
      Object.assign(s.b, { wait: 0, hp: s.b.maxHp * (seed % 2 ? 1 : 0.4) });
      const bot = seededBot(seed, { pacifist: true });
      s.run(60 * 60, (w) => { s.p.hp = Math.max(s.p.hp, 60); return bot(w); });
      lost += sum(s);
    }
    assert.ok(lost / 6 <= 110, `${fight} ${act}: ${Math.round(lost / 6)} damage a minute`);
  }
});

test('cam: standing still is punished by every attack', () => {
  for (const name of Object.keys(CAM_ATTACKS)) {
    const s = stageCam(name);
    playOut(s, name);
    assert.ok(s.count('hurt') + s.count('death') >= 1, name);
  }
});

test('cam: nobody is hurt by anything that was not marked first, and never at once', () => {
  for (const [fight, act] of [['liberal', 1], ['daddy', 1], ['daddy', 2], ['daddy', 3]]) {
    const s = setup({ fight, act, seed: 9 });
    s.b.wait = 0;
    const known = new Map(); // mark -> the tick it appeared
    for (let i = 0; i < 60 * 90; i++) {
      for (const d of dangers(s.world)) {
        const key = `${d.id}${d.by === 'cameron' ? s.b.attackCount : ''}`;
        if (!known.has(key)) known.set(key, s.world.tick);
        if (d.left === 0 && !['aura', 'left'].includes(d.name)) assert.ok(s.world.tick - known.get(key) > 14, `${key} came out of nowhere`);
      }
      s.p.hp = 100;
      if (i === 3000) s.b.hp = s.b.maxHp * 0.3;
      s.run(1, { move: { x: Math.sin(i / 50), y: Math.cos(i / 70) } });
    }
  }
});

test('cam: he announces every attack, uses all of his own, and leaves an opening', () => {
  for (const [fight, act] of [['liberal', 1], ['daddy', 1], ['daddy', 2], ['daddy', 3]]) {
    const used = new Set();
    let rested = 0;
    let world;
    for (let i = 0; i < 60 * 400; i++) {
      if (i % 6000 === 0) world = Object.assign(createWorld(['p1'], { boss: true, seed: i + 4, fight, act }), { cheats: { invincible: true } });
      step(world, { p1: { aim: { ...world.players[0] }, move: { x: Math.sin(i / 70), y: Math.cos(i / 90) } } });
      if (i % 6000 === 1800) world.boss.hp = world.boss.maxHp * 0.3;
      for (const e of world.events) if (e.type === 'attack') { used.add(e.name); assert.ok(['orange', 'red'].includes(e.color)); }
      if (world.boss.state === 'recover') rested++;
    }
    const { close, far } = fight === 'liberal' ? CONFIG.fights.liberal.weights : C.acts[act - 1].weights;
    assert.deepEqual([...used].sort(), [...new Set([...Object.keys(close), ...Object.keys(far)])].sort(), `${fight} ${act}`);
    assert.ok(rested > 600, `${fight} ${act}`);
  }
});

// --- The coffee shop ---

test('liberal: the stamp takes one move away for a while, never the roll, the parry or everything', () => {
  const taken = new Set();
  for (let seed = 1; seed <= 12; seed++) {
    const s = stageCam('cancel', { seed });
    s.until(() => s.count('cancelled'));
    const { move } = s.world.cam.cancelled.p1;
    taken.add(move);
    assert.ok(s.count('hurt') === 1);
    Object.assign(s.b, { state: 'stalk', attack: null, wait: 99, time: 0 });
    s.until(() => s.p.state === 'move');
    s.p.hp = 50;
    s.run(1, { press: [move], hold: { heavy: true } });
    assert.equal(s.p.state, 'move', move);
    assert.deepEqual(s.seen.findLast((e) => e.type === 'noMove')?.move, move);
    s.run(1, { press: [move === 'light' ? 'heavy' : 'light'] });
    assert.notEqual(s.p.state, 'move');
    s.until(() => s.p.state === 'move');
    s.run(2, { press: ['roll'] });
    assert.equal(s.p.state, 'roll');
    s.until(() => s.count('uncancelled'), () => { Object.assign(s.b, { time: 0 }); return {}; });
    s.until(() => s.p.state === 'move');
    s.run(1, { press: [move] });
    assert.notEqual(s.p.state, 'move', `${move} is back`);
  }
  assert.deepEqual([...taken].sort(), ['heal', 'heavy', 'light']);
});

test('liberal: a second stamp swaps the move, and an empty flask is never cancelled', () => {
  const s = setup({ fight: 'liberal' });
  s.p.heals = 0;
  for (let i = 0; i < 20; i++) {
    const before = s.world.cam.cancelled.p1?.move;
    cancel(s.world, s.p);
    const { move } = s.world.cam.cancelled.p1;
    assert.notEqual(move, before);
    assert.notEqual(move, 'heal');
  }
  assert.equal(Object.keys(s.world.cam.cancelled).length, 1);
});

test('liberal: a parried stamp cancels HIM, and his next attack fizzles into a long stun', () => {
  const s = stageCam('cancel');
  s.until(() => s.count('heCancelled'), parryAt(soon));
  assert.equal(s.world.cam.fizzle, true);
  assert.equal(s.count('hurt'), 0);
  s.until(() => s.count('fizzle'));
  assert.equal(s.b.state, 'recover');
  assert.equal(s.b.stunned, true);
  assert.equal(s.b.wait, C.fizzle.stun);
  s.until(() => s.b.state === 'attack');
  s.run(40);
  assert.equal(s.count('fizzle'), 1);
});

test('liberal: coffee on the floor is slippery, until it dries up', () => {
  const slide = (wet) => {
    const s = setup({ fight: 'liberal', x: 200, y: 200 });
    if (wet) { lobCup(s.world, s.b, s.p); s.world.cam.cups[0].time = 0.9; s.world.cheats.invincible = true; }
    s.run(20);
    assert.equal(s.world.cam.slicks.length, wet ? 1 : 0);
    s.p.vx = 92;
    s.run(12);
    return { far: s.p.x - 200, s };
  };
  const wet = slide(true);
  assert.ok(wet.far > slide(false).far * 2);
  assert.equal(wet.s.count('slip'), 1);
  wet.s.run(toTicks(C.slick.life));
  assert.equal(wet.s.world.cam.slicks.length, 0);
});

test('liberal: his opinions have a gap, and the gap is safe', () => {
  for (const [y, hurt] of [[150, 0], [90, 1]]) {
    const s = setup({ fight: 'liberal', x: 300, y });
    raiseWall(s.world, 1, 150);
    assert.equal(wallParts(s.world.cam.walls[0]).length, 2);
    s.until(() => !s.world.cam.walls.length);
    assert.equal(s.count('hurt'), hurt);
  }
});

test('liberal: a wall always leaves enough time to reach its gap from the one before', () => {
  for (let seed = 1; seed <= 15; seed++) {
    const s = stageCam('hottake', { rage: true, seed, x: 60 + seed * 24 });
    s.world.cheats.invincible = true;
    const gaps = [];
    const ticks = [];
    s.until(() => s.b.state !== 'attack', (w) => { if (w.events.some((e) => e.type === 'wallStart')) ticks.push(w.tick); for (const e of w.events) if (e.type === 'wallStart') gaps.push(e.y); return {}; });
    assert.equal(gaps.length, A.hottake.enragedCount);
    for (let i = 1; i < gaps.length; i++) assert.ok(Math.abs(gaps[i] - gaps[i - 1]) <= ((ticks[i] - ticks[i - 1]) / 60) * CONFIG.player.walkSpeed * 0.9, `${gaps}`);
  }
});

test('liberal: the halves of the room go up in the order of the arrows, and the other half is safe', () => {
  const s = stageCam('left', { rage: true });
  const { arrows } = s.b.attack;
  const away = { left: [300, 154], right: [180, 154], up: [240, 200], down: [240, 100] };
  s.until(() => s.b.state !== 'attack', (w) => {
    const a = w.boss.attack;
    if (a?.phase === 'windup') [s.p.x, s.p.y] = away[a.arrows[a.index]];
    return {};
  });
  assert.deepEqual(s.seen.filter((e) => e.type === 'arrow').map((e) => e.side), arrows);
  assert.deepEqual(s.seen.filter((e) => e.type === 'halfBoom').map((e) => e.side), arrows);
  assert.equal(s.count('hurt'), 0);
  for (const side of arrows) assert.ok(!touches(halfBox(side), ...away[side], 4));
});

test('liberal: the megaphone blows you away in front, and does nothing behind him', () => {
  const s = stageCam('megaphone', { y: 180 });
  s.until(() => s.count('megaphoneShout'));
  const before = distance(s.p, s.b);
  s.run(15);
  assert.ok(distance(s.p, s.b) > before + 20);
  assert.equal(s.seen.filter((e) => e.type === 'megaphoneCount').length, 3);
  const behind = stageCam('megaphone', { y: 180 });
  behind.until(() => soon(behind.world));
  behind.p.y = 90;
  behind.until(() => behind.b.state !== 'attack');
  assert.equal(behind.count('hurt'), 0);
});

test('liberal: his group chat only wakes up below 40%', () => {
  const calm = setup({ fight: 'liberal' });
  calm.b.hp = calm.b.maxHp * 0.45;
  calm.world.cheats.invincible = true;
  calm.b.wait = 0;
  calm.run(60 * 60);
  assert.equal(calm.count('commentDrop'), 0);
});

// --- The temple ---

const swing = (s, n = 30) => s.run(n, (w) => ({ press: w.tick % 30 ? [] : ['light'] }));

test('daddy: his abs block the front but not the back, and nothing while he is open', () => {
  const s = setup({ fight: 'daddy', y: 150 });
  s.b.facing = Math.PI / 2;
  const { hp } = s.b;
  s.run(30, { press: ['light'] });
  assert.equal(s.b.hp, hp);
  assert.ok(s.count('absBlock') >= 1);
  s.world.cam.guardBroken = 2;
  s.until(() => s.p.state === 'move');
  s.run(30, { press: ['light'] });
  assert.ok(s.b.hp < hp);
  const back = setup({ fight: 'daddy', y: 90 });
  back.b.facing = Math.PI / 2;
  back.run(12, { press: ['light'] });
  assert.ok(back.b.hp < back.b.maxHp);
  const boys = setup({ fight: 'daddy', act: 2, y: 90 });
  boys.world.cam.boyIn = 1e9;
  boys.b.facing = Math.PI / 2;
  boys.run(12, { press: ['light'] });
  assert.equal(boys.b.hp, boys.b.maxHp);
});

test('daddy: a perfect dodge still gets through his abs', () => {
  const s = setup({ fight: 'daddy', act: 2, y: 160 });
  s.world.cam.boyIn = 1e9;
  s.p.counterTicks = 50;
  s.run(20, (w) => ({ press: w.tick === 1 ? ['light'] : [] }));
  assert.ok(s.b.hp < s.b.maxHp);
});

test('daddy: a parried plate breaks his guard', () => {
  const s = stageCam('plates', { y: 215 });
  s.until(() => s.count('guardBreak'), parryAt((w) => w.cam.shots.some((k) => k.state === 'out' && distance(k, w.players[0]) < k.radius + 5 + 0.07 * 235)));
  assert.ok(s.b.hp < s.b.maxHp && s.world.cam.guardBroken > 3 && s.world.cam.abs === null);
});

test('daddy: plates come back from the wall once', () => {
  const s = stageCam('plates', { x: 240, y: 220 });
  s.until(() => s.b.attack?.thrown === 1);
  s.p.x = 60;
  s.until(() => s.count('plateBounce') === 1);
  const [plate] = s.world.cam.shots;
  s.until(() => plate.gone);
  assert.equal(plate.bounces, -1);
});

test('daddy: the charge ends in a wall, and the wall wins', () => {
  const s = stageCam('charge');
  s.world.cheats.invincible = true;
  s.until(() => s.b.state === 'recover');
  assert.equal(s.b.stunned, true);
  assert.equal(s.count('wallSlam'), A.charge.runs);
});

test('daddy: a heavy sends a boy into Cameron, which opens him up', () => {
  const s = setup({ fight: 'daddy', act: 2, x: 240, y: 200 });
  s.world.cam.boyIn = 1e9;
  const [boy] = s.world.cam.boys;
  s.until(() => s.p.state === 'move' && boy.state === 'roam');
  Object.assign(s.p, { x: 240, y: 200 });
  const hold = () => { if (boy.state === 'roam') Object.assign(boy, { x: 240, y: 172 }); return { aim: { x: 240, y: 172 } }; };
  s.run(1, () => ({ ...hold(), press: ['heavy'] }));
  s.until(() => s.count('boyCrash'), hold, 90);
  assert.equal(boy.state, 'down');
  assert.equal(s.b.stunned, true);
  assert.ok(s.world.cam.guardBroken > 2 && s.b.hp < s.b.maxHp);
  assert.ok(s.count('boyHit') >= 1 && s.count('boyLaunched') === 1 && s.count('guardBreak') === 1);
  s.world.cheats.invincible = true;
  s.run(toTicks(C.boys.down) - 60);
  assert.equal(boy.state, 'down');
  s.run(70);
  assert.ok(isStanding(boy) && boy.hp === boy.maxHp);
});

test('daddy: every boy can be answered: Christian and a thrown friend parried, a cannonball sent on, a Onewheel dodged', () => {
  for (const id of ['christian', 'kj', 'micah']) {
    const s = setup({ fight: 'daddy', act: 2, x: 240, y: 210, seed: 5 });
    const boy = s.world.cam.boys.find((b) => b.id === id);
    for (const other of s.world.cam.boys) if (other !== boy) Object.assign(other, { state: 'down', time: -99 });
    Object.assign(boy, { x: 330, y: 200, state: 'roam', fighting: true, time: 1 });
    s.world.cam.boyIn = 0;
    const bot = seededBot(3, { pacifist: true });
    s.until(() => s.count('boyAttack') === 1, bot);
    s.world.cam.boyIn = 1e9;
    s.run(150, bot);
    assert.equal(s.count('hurt'), 0, id);
    if (id === 'christian') assert.equal(s.count('boyCrash'), 1);
    if (id === 'kj') assert.equal(s.seen.filter((e) => e.type === 'camReflect' && e.kind === 'ball').length, 1);
  }
  const s = stageCam('spotme', { y: 220 });
  s.until(() => s.count('boyCrash'), seededBot(3, { pacifist: true }));
  assert.equal(s.count('hurt'), 0);
});

test('daddy: a cannonball goes to whoever you were looking at', () => {
  for (const who of ['christian', 'cameron']) {
    const s = setup({ fight: 'daddy', act: 2, x: 120, y: 200 });
    s.world.cam.boyIn = 1e9;
    const [boy] = s.world.cam.boys;
    s.run(5);
    Object.assign(boy, { x: 120, y: 90 });
    s.world.cam.shots.push({ id: 1, kind: 'ball', x: 200, y: 200, vx: -215, vy: 0, radius: 7, state: 'out', by: null, time: 0, bounces: 0, done: [] });
    const aim = who === 'cameron' ? { x: 240, y: 120 } : { x: 120, y: 90 };
    s.until(() => s.count('camShotHit'), (w) => ({ aim, press: w.cam.shots.some((k) => k.state === 'out' && k.x < 142) && s.p.state === 'move' ? ['parry'] : [] }), 200);
    assert.equal(s.count('boyLaunched'), who === 'cameron' ? 0 : 1);
    assert.equal(s.b.hp < s.b.maxHp, who === 'cameron' || s.count('boyCrash') === 1);
  }
});

test('daddy: two of them fight while the third one cheers, and they take turns', () => {
  const s = setup({ fight: 'daddy', act: 2 });
  s.world.cheats.invincible = true;
  const fought = new Set();
  let most = 0;
  s.run(60 * 50, (w) => {
    const up = w.cam.boys.filter((b) => b.fighting);
    for (const b of up) fought.add(b.id);
    most = Math.max(most, w.tick > 60 ? up.length : 0);
    return {};
  });
  assert.equal(most, 2);
  assert.equal(fought.size, 3);
});

test('daddy: full flex spares whoever stands behind a boy, and a roll does not help', () => {
  for (const how of ['shadow', 'open', 'roll']) {
    const s = stageCam('fullflex', { y: 220 });
    s.until(() => s.b.attack.phase === 'windup' && s.b.attack.windup - s.b.attack.time < 0.03);
    const [shade] = shadows(s.world);
    if (how === 'shadow') Object.assign(s.p, { x: shade.x + Math.cos(shade.angle) * 22, y: shade.y + Math.sin(shade.angle) * 22 });
    else Object.assign(s.p, { x: 30, y: 230 });
    assert.equal(inShadow(s.world, s.p), how === 'shadow');
    s.until(() => s.b.state !== 'attack', (w) => ({ press: how === 'roll' && w.tick % 2 ? ['roll'] : [] }));
    assert.equal(s.count('hurt'), how === 'shadow' ? 0 : 1, how);
    assert.equal(s.count('flexCount'), 3);
  }
});

test('daddy: there is always a shadow within reach, even when every boy lies on the floor', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const s = setup({ fight: 'daddy', act: 3, seed, x: 20 + (seed * 61) % 430, y: 70 + (seed * 41) % 170 });
    s.world.cam.boyIn = 1e9;
    for (const boy of s.world.cam.boys) Object.assign(boy, { state: 'down', time: boy.id === 'kj' ? 3 : 1 });
    s.b.wait = 0;
    s.world.cheats.nextAttack = 'fullflex';
    s.until(() => s.b.attack?.name === 'fullflex', seededBot(seed, { pacifist: true }));
    assert.ok(s.world.cam.boys.find((b) => b.id === 'kj').state === 'pose');
    s.until(() => s.b.state !== 'attack', seededBot(seed, { pacifist: true }));
    assert.equal(s.count('hurt'), 0, `seed ${seed}`);
  }
});

test('daddy: three acts, and in between nobody can be hurt and everybody gets their heals back', () => {
  const s = setup({ fight: 'daddy' });
  Object.assign(s.p, { heals: 0, hp: 30 });
  for (const act of [1, 2]) {
    s.world.rings.push({ kind: 'ring', x: s.p.x, y: s.p.y, radius: 0, thickness: 10, done: [] });
    s.b.hp = 0;
    s.run(1);
    assert.equal(s.b.state, 'ascend');
    assert.equal(s.world.outcome, null);
    assert.equal(s.world.cam.act, act + 1);
    assert.equal(s.p.heals, CONFIG.player.heal.charges);
    const { hp } = s.p;
    assert.ok(act === 2 || hp === 30 + C.ascend.heal);
    Object.assign(s.p, { x: s.b.x, y: s.b.y + 30 });
    s.until(() => s.b.state !== 'ascend', { press: ['light'] });
    assert.equal(s.b.hp, s.b.maxHp);
    assert.equal(s.b.maxHp, C.acts[act].maxHp);
    assert.equal(s.p.hp, hp);
    assert.equal(s.world.cam.boys.length, 3);
    s.b.wait = 1e9;
  }
  assert.deepEqual(s.seen.filter((e) => e.type === 'actStart').map((e) => e.act), [2, 3]);
  assert.deepEqual(s.seen.filter((e) => e.type === 'actOver').map((e) => e.act), [1, 2]);
  assert.equal(s.count('victory'), 0);
});

test('daddy: a retry begins at the act you reached, with the boys already there', () => {
  for (const act of [1, 2, 3]) {
    const world = createWorld(['p1'], { boss: true, fight: 'daddy', act });
    assert.equal(world.cam.act, act);
    assert.equal(world.boss.maxHp, C.acts[act - 1].maxHp);
    assert.equal(world.boss.hp, world.boss.maxHp);
    assert.equal(world.cam.boys.length, act > 1 ? 3 : 0);
  }
  assert.equal(createWorld(['p1'], { boss: true, fight: 'daddy', act: 'nine' }).cam.act, 1);
  assert.equal(createWorld(['p1'], { boss: true, fight: 'daddy', act: 9 }).cam.act, 3);
  assert.equal(createWorld(['p1'], { boss: true, fight: 'liberal', act: 3 }).cam.act, 1);
  assert.equal(CONFIG.fights.daddy.maxHp, C.acts[0].maxHp);
});

const atPhoto = (seed = 3) => {
  const s = setup({ fight: 'daddy', act: 3, x: 240, y: 190, seed });
  s.world.cam.boyIn = 1e9;
  s.b.hp = 0;
  s.until(() => s.b.attack?.name === 'photo');
  return s;
};
const poser = (s) => (w) => {
  const a = w.boss.attack;
  const { poses } = w.cam;
  return { press: poses?.phase === 'go' && a?.phase === 'windup' && a.windup - a.time < 0.05 && s.p.state === 'move' ? [poses.steps[poses.index] === 'parry' ? 'parry' : 'roll'] : [] };
};

test('daddy: the photo shows its poses on the beat and then wants them in the same order', () => {
  const s = atPhoto();
  const { steps } = s.world.cam.poses;
  assert.ok(steps.length === C.photo.poses[0] && steps.includes('parry') && steps.includes('dodge'));
  let at = 0;
  const ticks = { pose: [], poseGo: [] };
  s.until(() => s.b.state === 'bow', (w) => { at++; for (const e of w.events) ticks[e.type]?.push(at); return poser(s)(w); });
  const { beat } = CONFIG.music.daddy;
  for (const [type, beats] of [['pose', 1], ['poseGo', 2]]) for (let i = 1; i < ticks[type].length; i++) assert.ok(Math.abs(ticks[type][i] - ticks[type][0] - i * beats * beat * 60) <= 1.5, `${type} ${ticks[type]}`);
  assert.deepEqual(s.seen.filter((e) => e.type === 'poseGo').map((e) => e.step), steps);
  assert.equal(s.count('hurt'), 0);
  assert.equal(s.world.cam.poses, null);
});

test('daddy: only a heavy ends it, and it always does', () => {
  const s = atPhoto();
  s.until(() => s.b.state === 'bow', poser(s));
  assert.equal(s.b.criticalReady, true);
  Object.assign(s.p, { x: s.b.x, y: s.b.y + 30 });
  swing(s, 60);
  assert.ok(s.b.hp >= 1 && !s.world.outcome);
  s.until(() => s.p.state === 'move');
  s.p.stamina = 100;
  s.run(1, { press: ['heavy'] });
  s.until(() => s.world.outcome, {}, 60);
  assert.equal(s.world.outcome, 'win');
  assert.equal(s.count('victory'), 1);
});

test('daddy: missing every pose hurts but goes on, and whoever is too slow gets a shorter photo', () => {
  const s = atPhoto();
  s.until(() => s.b.state === 'bow', () => { s.p.hp = 100; return {}; });
  assert.equal(s.count('hurt'), C.photo.poses[0]);
  s.until(() => s.b.attack?.name === 'photo', () => { s.p.hp = 100; return {}; });
  assert.equal(s.world.cam.poses.steps.length, C.photo.poses[1]);
  for (let i = 0; i < 3; i++) {
    s.until(() => s.b.state === 'bow', poser(s));
    s.until(() => s.b.attack?.name === 'photo');
  }
  assert.equal(s.world.cam.poses.steps.length, C.photo.poses.at(-1));
  assert.equal(s.world.outcome, null);
  assert.ok(s.b.hp > 0);
});

test('daddy: the lane of a thrown boy is there from the start, and then flies with him', () => {
  const s = stageCam('spotme', { y: 220 });
  s.run(20);
  const held = spotLane(s.world);
  assert.ok(held.length > 80 && Math.abs(held.angle - angleTo(s.b, s.p)) < 0.01 && held.x === s.b.x && held.y === s.b.y);
  assert.ok(touches(held, s.p.x, s.p.y, 0));
  s.until(() => s.count('boyThrown'));
  s.run(5);
  const flying = spotLane(s.world);
  assert.ok(flying.length < held.length && flying.y > s.b.y + 10);
});

// --- Everything ---

test('cam: knees, death and an airhorn stop whatever they were doing, in every attack', () => {
  for (const name of Object.keys(CAM_ATTACKS)) {
    for (const how of ['kneel', 'dead', 'horn']) {
      for (const wait of [5, 70, 110]) {
        const s = stageCam(name, { y: 215, boys: true });
        s.world.cheats.invincible = true;
        s.run(wait);
        if (s.b.state !== 'attack') continue;
        if (how === 'kneel') s.b.stagger = 100;
        if (how === 'dead') s.b.hp = 0;
        if (how === 'horn') s.p.item = 'airhorn';
        s.run(2, { press: how === 'horn' ? ['item'] : [] });
        if (how === 'horn') s.until(() => s.b.state !== 'attack', {}, 60);
        assert.notEqual(s.b.attack?.name, name, `${name} ${how}`);
        const { cam } = s.world;
        assert.equal(cam.shots.length + cam.cups.length + cam.walls.length + cam.comments.length, 0, `${name} ${how}`);
        assert.ok(!cam.boys.some((b) => b.state === 'thrown'), `${name} ${how}`);
      }
    }
  }
});

test('cam: whatever anyone presses, everybody stays in the room and nothing gets stuck', () => {
  const keys = ['light', 'heavy', 'parry', 'roll', 'heal', 'item', 'bow'];
  for (const [fight, act] of [['liberal', 1], ['daddy', 1], ['daddy', 2], ['daddy', 3]]) {
    for (let seed = 1; seed <= 3; seed++) {
      const world = createWorld(['p1', 'p2'], { boss: true, seed, fight, act });
      let k = seed * 991;
      const rand = () => { k = (k * 16807 + 11) % 2147483647; return k / 2147483647; };
      const input = () => ({ aim: { x: rand() * 480, y: rand() * 270 }, move: { x: rand() * 2 - 1, y: rand() * 2 - 1 }, press: rand() < 0.2 ? [keys[Math.floor(rand() * 7)]] : [], hold: { heavy: rand() < 0.5 } });
      let since = 0;
      for (let i = 0; i < 60 * 60 && !world.outcome; i++) {
        for (const p of world.players) p.hp = Math.max(p.hp, 60);
        if (i % 900 === 899) world.boss.hp = Math.min(world.boss.hp, 1);
        step(world, { p1: input(), p2: input() });
        since = world.events.some((e) => e.type === 'attack') ? 0 : since + 1;
        assert.ok(since < 60 * 20, `${fight} ${world.cam.act} ${world.boss.state}: he does nothing any more`);
        for (const body of [world.boss, ...world.cam.boys, ...world.players]) {
          assert.ok(body.x >= arena.left && body.x <= arena.right && body.y >= arena.top && body.y <= arena.bottom, `${fight} ${body.id} ${world.boss.attack?.name} ${body.x} ${body.y}`);
        }
        if (i % 60 === 0) assert.ok(!/null,"y"|"[xy]":null|"hp":null/.test(JSON.stringify(world)));
      }
    }
  }
});

test('cam: whole fights end, are sometimes won by the very skilled and never by the careless', () => {
  for (const fight of ['liberal', 'daddy']) {
    let good = 0;
    let bad = 0;
    for (let seed = 1; seed <= 10; seed++) {
      if (playCam({ fight, skill: 0.97, seed }).outcome === 'win') good++;
      const careless = playCam({ fight, skill: 0.4, seed });
      assert.ok(careless.outcome);
      if (careless.outcome === 'win') bad++;
    }
    assert.ok(good >= 3, `${fight}: ${good} of 10 for the skilled`);
    assert.equal(bad, 0, fight);
  }
});

test('cam: two, three and four friends can win together', () => {
  for (const [fight, act] of [['liberal', 1], ['daddy', 1], ['daddy', 2], ['daddy', 3]]) {
    for (const players of [2, 3, 4]) {
      let wins = 0;
      for (let seed = 1; seed <= 5; seed++) {
        const world = playCam({ fight, act, players, seed, skill: 0.95, oneAct: true });
        if (world.outcome === 'win' || world.cam.act > act) wins++;
      }
      assert.ok(wins >= 2, `${fight} ${act} with ${players}: ${wins} of 5`);
    }
  }
});

test('cam: friends who fell get up for the next act, and the numbers follow when one leaves', () => {
  const world = createWorld(['p1', 'p2'], { boss: true, fight: 'daddy', coop: true });
  Object.assign(world.players[1], { hp: 0, state: 'dead' });
  world.boss.hp = 0;
  step(world, {});
  assert.equal(world.players[1].hp, C.ascend.revive);
  assert.equal(world.players[1].state, 'move');
  removePlayer(world, 'p2');
  while (world.boss.state === 'ascend') step(world, {});
  assert.equal(world.boss.maxHp, C.acts[1].maxHp);
  assert.equal(world.boss.hp, world.boss.maxHp);
});

test('cam: online, a browser that gets only the changes sees the same fight', () => {
  for (const [fight, act] of [['liberal', 1], ['daddy', 1], ['daddy', 3]]) {
    const world = createWorld(['p1'], { boss: true, seed: 2, fight, act });
    const bot = seededBot(3);
    let sent = pack(world);
    let seen = JSON.parse(JSON.stringify(sent));
    for (let i = 0; i < 2400 && !world.outcome; i++) {
      if (i === 1200) world.boss.hp = 0;
      step(world, { p1: bot(world) });
      const now = pack(world);
      const change = diff(sent, now);
      if (change !== undefined) seen = patch(seen, JSON.parse(JSON.stringify(change)));
      sent = JSON.parse(JSON.stringify(now));
      assert.deepEqual(seen, sent);
    }
  }
});

test('cam: a world sent as JSON at any moment plays on exactly the same', () => {
  for (const act of [1, 2, 3]) {
    let one = createWorld(['p1'], { boss: true, seed: 8, fight: act === 1 ? 'liberal' : 'daddy', act });
    let two = structuredClone(one);
    for (let i = 0; i < 2400 && !one.outcome; i++) {
      if (i % 200 === 0) two = JSON.parse(JSON.stringify(two));
      if (i === 1500) one.boss.hp = two.boss.hp = 0;
      const input = { p1: { move: { x: Math.sin(i / 40), y: Math.cos(i / 55) }, aim: { x: one.boss.x, y: one.boss.y }, press: i % 50 ? [] : [['light', 'parry', 'roll'][(i / 50) % 3]] } };
      step(one, input);
      step(two, input);
    }
    assert.deepEqual(JSON.parse(JSON.stringify(two)), JSON.parse(JSON.stringify(one)));
  }
});

test('cam: a boy who flies past takes his friend with him', () => {
  const s = setup({ fight: 'daddy', act: 2, x: 60, y: 200 });
  s.world.cam.boyIn = 1e9;
  const [one, two] = s.world.cam.boys;
  Object.assign(one, { x: 100, y: 200 });
  Object.assign(two, { x: 160, y: 200 });
  launchBoy(s.world, one, 0, 'p1');
  one.sent = false;
  s.until(() => one.state === 'down', {}, 120);
  assert.equal(two.state, 'down');
  assert.ok(Math.abs(angleTo(one, two)) < 7);
});
