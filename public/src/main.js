import { CONFIG, STAGES, TICK, storyOf } from './config.js';
import { createAudio } from './audio/audio.js';
import { createConversation } from './conversation.js';
import { createFeel } from './feel.js';
import { createLobbyForm } from './input/lobby-form.js';
import { createLocalInput } from './input/local-input.js';
import { createSession } from './net/session.js';
import { createRenderer, fitCanvas } from './render/renderer.js';
import { buttonsFor } from './render/screens.js';
import { ENDINGS, INTO, SCENES, endingOf, sceneInFight } from './scenes.js';
import { secondsOf } from './script-parts.js';
import { SCRIPTS } from './scripts.js';
import { loadSettings, saveSettings } from './settings.js';
import { rankOf } from './sim/style.js';
import { createWorld, step } from './sim/world.js';

const LOCAL_ID = 'p1';
const attackNames = () => {
  const { close, far } = CONFIG.fights[fight].weights;
  return Object.keys({ ...CONFIG.boss.attacks, ...CONFIG.kj.attacks, ...CONFIG.mi.attacks, ...CONFIG.cam.attacks }).filter((name) => name in close || name in far);
};

const canvas = document.getElementById('game');
const settings = loadSettings();
const audio = createAudio(settings);
const input = createLocalInput(canvas);
const renderer = createRenderer(canvas, LOCAL_ID);
const feel = createFeel();
const stats = { attempts: 0, time: 0, bossHealth: 1 };

let fight = CONFIG.story[0]; // a name from CONFIG.fights
let world = newWorld();
let conversation = null;
let scene = null; // the cutscene being shown: { ...SCENES[name], name, next, line }
let mode = 'title'; // title | online (join a game) | lobby | scene | fight | paused | lost | beaten | won
let modeTime = 0;
let debug = false;
let accumulator = 0;
let lastTime = performance.now();
let fps = 60;
let session = null; // the online game, see net/session.js
let story = CONFIG.story; // whose stages the title screen shows
let screenId = null; // the last screen the server put us on

function newWorld(act = 1) {
  return createWorld([LOCAL_ID], { boss: true, fight, act, seed: Math.floor(Math.random() * 2 ** 31) });
}

const form = createLobbyForm();
const inOnlineGame = () => Boolean(session?.room);

function setMode(next) {
  mode = next;
  modeTime = 0;
  input.clearPresses(); // what was pressed in a menu must not act in the fight
}

// Plays the sounds and lines of a cutscene when their time comes.
function startScene(name) {
  scene = { ...SCENES[name], name, next: 0, line: null };
  setMode('scene');
}

// The scene before a stage ends in that stage; the last one ends the story.
function finishScene() {
  const { into, music } = scene;
  const playing = into && modeTime >= music;
  audio.stopVoice();
  scene = null;
  if (into) {
    choose(into);
    return startFight(playing);
  }
  showVictory();
}

function showVictory() {
  setMode('won');
  modeTime = CONFIG.screens.victoryDelay; // no wait: the scene was the wait
}

// After a stage: the scene that leads on, or straight there if there is none
function goOn() {
  const next = storyOf(fight)[storyOf(fight).indexOf(fight) + 1];
  const scene = next ? INTO[next] : endingOf(fight);
  if (scene) return startScene(scene);
  if (!next) return showVictory();
  choose(next);
  startFight();
}

function stepScene(time = modeTime) {
  while (scene.next < scene.cues.length && time >= scene.cues[scene.next].at) {
    const cue = scene.cues[scene.next++];
    if (cue.sound) audio.play([{ type: cue.sound }]);
    if (cue.track) audio.playTrack(cue.track, CONFIG.music[cue.track].start - (cue.early ?? 0), true);
    if (cue.say) {
      scene.line = { ...cue.say, at: cue.at };
      audio.say(cue.say);
    }
  }
}

// Santa, or an encore. It follows his state and not the event, so whoever joins in the middle gets it too.
const inFight = ({ state }) => Boolean(state);

function stepSceneInFight() {
  const { boss } = world;
  const wanted = sceneInFight(boss);
  if (wanted && scene?.name !== wanted.name) {
    audio.stopTrack();
    audio.stopVoice();
    const { cues } = SCENES[wanted.name];
    scene = { ...SCENES[wanted.name], ...wanted, line: null, next: cues.filter(({ at }) => at < boss.time - 0.5).length };
  }
  if (!scene) return;
  if (wanted) return stepScene(boss.time);
  scene = null;
  audio.stopVoice();
  audio.playTrack(fight, CONFIG.music[fight].loop[0][0]); // straight back to the drop
}

function sceneLine() {
  if (!scene?.line) return null;
  const { who, clip, text, then = [], at } = scene.line;
  const time = (inFight(scene) ? world.boss.time : modeTime) - at;
  if (time > secondsOf(scene.line)) return null;
  return { who, clip, text: then.filter(([when]) => time >= when).at(-1)?.[1] ?? text };
}

function choose(name) {
  fight = name;
  world = newWorld();
  audio.setFight(fight);
  renderer.reset(fight);
}

// Begins the story at one of its stages, with the scene that leads there
function startStory(stage = story[0]) {
  story = storyOf(stage);
  Object.assign(stats, { attempts: 1, time: 0 });
  choose(stage);
  audio.stopTrack();
  if (INTO[stage]) startScene(INTO[stage]);
  else startFight();
}

// Where the song comes in: at its first second, or with Cameron's later acts at a drop
const songFrom = (act = 1) => (act > 1 && CONFIG.music[fight].acts?.[act - 1]) || CONFIG.music[fight].start;

// `act`: Cameron's last fight has three, and a retry starts at the one you reached
function startFight(musicPlaying = false, act = 1) {
  if (inOnlineGame()) return; // the server says when
  conversation = createConversation(SCRIPTS[fight].CONVERSATIONS);
  if (!musicPlaying) audio.playTrack(fight, songFrom(act));
  const { invincible } = world.cheats;
  world = newWorld(act);
  world.cheats.invincible = invincible;
  enterFight();
}

function enterFight() {
  scene = null;
  accumulator = 0;
  audio.stopVoice();
  feel.reset();
  renderer.reset(fight, session?.me ?? LOCAL_ID);
  setMode('fight');
}

function joinOnline(code) {
  if (session) return;
  form.remember();
  form.message = 'Connecting...';
  screenId = null;
  const url = new URL('/play', location.href);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  session = createSession({
    connect: () => new WebSocket(url),
    onRoom: followServer,
    onEnd(reason) {
      session = null;
      ACTIONS.title();
      openOnline(reason);
    },
  });
  try {
    session.join(form.name, code);
  } catch { // the page isn't allowed to connect at all
    session = null;
    form.message = 'No game server here. Online play needs the Render site';
  }
}

function openOnline(message = '') {
  form.message = message;
  setMode('online');
}

// The server decides which screen everyone is on. This moves there.
function followServer(room) {
  if (room.id === screenId) return;
  screenId = room.id;
  form.code = session.code;
  form.showInAddress(session.code);
  Object.assign(stats, room.stats);
  const from = scene;
  if (room.phase !== 'scene') scene = null;
  switch (room.phase) {
    case 'lobby':
      audio.stopVoice();
      audio.stopTrack();
      conversation = null;
      choose(CONFIG.story[0]);
      setMode('lobby');
      break;
    case 'scene':
      audio.stopVoice();
      if (!ENDINGS.includes(room.scene) || storyOf(fight) !== storyOf(room.fight)) {
        choose(room.fight);
        if (room.fight === storyOf(room.fight)[0]) audio.stopTrack();
      }
      startScene(room.scene);
      break;
    case 'fight': {
      const playing = from?.into === room.fight && modeTime >= from.music;
      if (fight !== room.fight) choose(room.fight);
      if (!playing) audio.stopTrack();
      world = session.world;
      if (!playing) audio.playTrack(fight, songFrom(world.cam?.act));
      conversation = createConversation(SCRIPTS[fight].CONVERSATIONS);
      enterFight();
      break;
    }
    default: // beaten | lost | won
      if (session.ready && !world.coop) { // just arrived
        choose(room.fight);
        world = session.world;
        renderer.reset(fight, session.me);
      }
      if (room.phase === 'won') audio.stopVoice();
      setMode(room.phase);
      if (room.phase === 'won') modeTime = CONFIG.screens.victoryDelay;
  }
}

const ACTIONS = {
  online: () => openOnline(),
  create: () => joinOnline(),
  join() {
    if (form.code.length === 4) joinOnline(form.code);
    else form.message = 'A game code has 4 letters';
  },
  copy: () => form.copyLink(session.code),
  leave() {
    session?.leave();
    session = null;
    form.showInAddress(null);
    ACTIONS.title();
  },
  start: () => startStory(),
  resume: () => setMode('fight'),
  restart() {
    if (inOnlineGame()) return session.send({ t: 'again' });
    if (mode === 'won') return startStory(storyOf(fight)[0]);
    stats.attempts++;
    startFight(false, world.cam?.act);
  },
  title() {
    session?.leave();
    session = null;
    audio.stopVoice();
    audio.stopTrack();
    scene = null;
    conversation = null;
    choose(story[0]);
    setMode('title');
  },
};
// The title screen turns to the other boss.
const showStory = (stages) => () => {
  story = stages;
  choose(story[0]);
  setMode('title');
};
Object.assign(ACTIONS, { 'story:christian': showStory(CONFIG.story), 'story:kj': showStory(CONFIG.kjStory), 'story:mi': showStory(CONFIG.miStory), 'story:cam': showStory(CONFIG.camStory) });
for (const stage of STAGES) {
  ACTIONS[`stage:${stage}`] = () => startStory(stage);
  ACTIONS[`go:${stage}`] = () => session.send({ t: 'start', stage });
}

// The death and victory screens fade in, and their buttons with them.
const buttonsReady = () => mode !== 'won' || modeTime > CONFIG.screens.victoryDelay;

addEventListener('keydown', (e) => {
  audio.unlock();
  if (mode === 'online' && form.type(e)) return;
  if (e.repeat) return;
  if (e.code === 'Enter' || e.code === 'NumpadEnter') {
    if (mode === 'title') startStory();
    else if (mode === 'online') ACTIONS[form.code ? 'join' : 'create']();
    else if (inOnlineGame() && mode === 'scene') session.send({ t: 'skip' });
    else if (mode === 'scene') finishScene();
    else if ((mode === 'lost' || mode === 'won') && buttonsReady()) ACTIONS.restart();
  }
  if (e.code === 'Escape') {
    if (mode === 'fight') setMode('paused');
    else if (mode === 'paused') setMode('fight');
    else if (mode === 'online') ACTIONS.title();
  }
  if (e.code === 'Backquote') debug = !debug;
  if (!debug || inOnlineGame()) return; // no cheating in front of friends
  if (e.code === 'KeyI') world.cheats.invincible = !world.cheats.invincible;
  const digit = /^Digit(\d)$/.exec(e.code)?.[1];
  if (attackNames()[digit - 1]) world.cheats.nextAttack = attackNames()[digit - 1];
  if (digit === '9') world.boss.hp = Math.min(world.boss.hp, world.boss.maxHp * CONFIG.boss.enragedBelow - 1);
});

addEventListener('mousedown', (e) => {
  audio.unlock();
  if (e.button !== 0) return;
  if (inOnlineGame() && mode === 'scene') return session.send({ t: 'skip' });
  if (mode === 'scene') return finishScene();
  const { x, y } = input.pointer;
  const button = buttonsReady() && buttonsFor(mode, onlineView(), story).find((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
  if (!button) return;
  if (button.field) {
    form.focus = button.field;
    return;
  }
  if (button.setting) {
    settings[button.setting] = button.value;
    saveSettings(settings);
    audio.applyVolume();
  }
  audio.play([{ type: 'click' }]);
  ACTIONS[button.id]?.();
});

addEventListener('paste', (e) => { if (mode === 'online') form.paste(e.clipboardData.getData('text')); });
addEventListener('blur', () => { if (mode === 'fight' && !inOnlineGame()) setMode('paused'); });
addEventListener('resize', () => fitCanvas(canvas));
fitCanvas(canvas);

if (form.invited) openOnline("You're invited! Type your name, then press Join");

// The mouse points at the picture, but the knight aims in the room.
function readInput() {
  const message = input.read();
  message.aim = renderer.aimAt(message.aim);
  message.beat = message.press.length > 0 && audio.pulse().off <= CONFIG.style.beatWindow;
  return message;
}

function tick() {
  renderer.beforeStep(world);
  const message = mode === 'fight' ? readInput() : null;
  if (inOnlineGame()) world = session.step(message);
  else step(world, { [LOCAL_ID]: message });
  if (mode === 'fight' || mode === 'paused') stepSceneInFight();
  const line = scene ? null : conversation?.step(world);
  renderer.afterStep(world, conversation?.busy);
  audio.play(world.events, conversation?.busy);
  feel.handle(world.events, { me: session?.me ?? LOCAL_ID, online: inOnlineGame() });
  if (line) audio.say(line);
  if (world.events.some((e) => e.type === 'mom')) audio.stopTrack(); // even the music is scared of her
  const resumed = world.events.find((e) => e.type === 'momOver');
  if (resumed?.skipped) audio.stopVoice();
  if (resumed) audio.playTrack(fight, CONFIG.music[fight].start);
  const act = world.events.find((e) => e.type === 'actStart')?.act;
  if (act > 1 && world.tick > 1) audio.playTrack(fight, songFrom(act));
  if (mode === 'fight' && world.outcome && !inOnlineGame()) {
    if (world.outcome === 'win') stats.time += world.tick * TICK; // all stages together
    stats.bossHealth = world.boss.hp / world.boss.maxHp;
    setMode(world.outcome === 'lose' ? 'lost' : 'beaten');
  }
}

// The song goes quiet in the pause menu and after a fight.
function isMuffled() {
  if (scene || mode === 'title') return false;
  if (world.boss.state === 'ascend') return true; // between two acts, until the drop
  return mode !== 'fight' && !(mode === 'paused' && inOnlineGame());
}

// What the online screens and names need to know
function onlineView() {
  if (!inOnlineGame()) return { form };
  const { room, me, code, ping } = session;
  return { form, room, me, code, ping, isHost: room.host === me };
}

const namesOf = (room) => Object.fromEntries(room.members.map((m) => [m.id, m.away ? 'Lost' : m.name]));

function frame(now) {
  session?.upkeep();
  const elapsed = Math.max(0, (now - lastTime) / 1000);
  lastTime = now;
  modeTime += elapsed;
  if (elapsed > 0) fps += (1 / elapsed - fps) * 0.05;

  // The room keeps moving behind the death and victory screens.
  if (['fight', 'lost', 'beaten', 'won'].includes(mode) || mode === 'paused' && inOnlineGame()) {
    accumulator += Math.min(elapsed, CONFIG.sim.maxCatchUp) * (inOnlineGame() ? session.rate : feel.timeScale);
    feel.step(elapsed, world);
    while (accumulator >= TICK) {
      tick();
      accumulator -= TICK;
    }
  }
  // The song sinks away with him. The last one has earned his.
  if (mode === 'beaten' && modeTime > 1.1 && fight !== storyOf(fight).at(-1)) audio.stopTrack();
  if (mode === 'beaten' && !inOnlineGame() && modeTime > CONFIG.christian.beaten) {
    goOn();
  }
  if (scene && !inFight(scene)) {
    stepScene();
    if (modeTime > scene.seconds && !inOnlineGame()) finishScene();
  }
  const inRoom = ['fight', 'beaten', 'lost'].includes(mode);
  const me = world.players.find((p) => p.id === (session?.me ?? LOCAL_ID));
  const line = mode === 'paused' && !inOnlineGame() ? null : scene ? sceneLine() : conversation?.line;
  audio.updateMusic({ talking: Boolean(line?.clip), muffled: isMuffled(), enraged: world.boss.enraged, slow: !scene && inRoom && feel.slowed, rank: me && inRoom ? rankOf(me) : 0 });
  renderer.draw(world, accumulator / TICK, {
    mode, modeTime, story, scene: scene?.name, debug, fps, pointer: input.pointer, settings, stats, line,
    online: onlineView(), names: inOnlineGame() ? namesOf(session.room) : null, reconnecting: session?.reconnecting,
    music: audio.pulse(), slowed: inRoom && feel.slowed, impact: inRoom ? feel.impact : null, holding: feel.holding,
  }, elapsed);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
