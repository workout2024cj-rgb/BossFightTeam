import { CONFIG, TICK } from './config.js';
import { createAudio } from './audio/audio.js';
import { createConversation } from './conversation.js';
import { createLobbyForm } from './input/lobby-form.js';
import { createLocalInput } from './input/local-input.js';
import { createSession } from './net/session.js';
import { createRenderer, fitCanvas } from './render/renderer.js';
import { buttonsFor } from './render/screens.js';
import { ENDING, INTO, SCENES } from './scenes.js';
import { secondsOf } from './script-parts.js';
import { SCRIPTS } from './scripts.js';
import { loadSettings, saveSettings } from './settings.js';
import { createWorld, step } from './sim/world.js';

const LOCAL_ID = 'p1';
const attackNames = () => {
  const { close, far } = CONFIG.fights[fight].weights ?? CONFIG.boss.weights;
  return Object.keys(CONFIG.boss.attacks).filter((name) => name in close || name in far);
};
const inStory = () => CONFIG.story.includes(fight);

const canvas = document.getElementById('game');
const settings = loadSettings();
const audio = createAudio(settings);
const input = createLocalInput(canvas);
const renderer = createRenderer(canvas, LOCAL_ID);
const stats = { attempts: 0, time: 0, bossHealth: 1 };

let fight = CONFIG.story[0]; // a name from CONFIG.fights
let world = newWorld();
let conversation = null;
let scene = null; // the cutscene being shown: { ...SCENES[name], name, next, line }
let mode = 'title'; // title | online (join a game) | lobby | intro (Cameron's) | scene | fight | paused | lost | beaten | won
let modeTime = 0;
let nameCardShown = false;
let debug = false;
let accumulator = 0;
let lastTime = performance.now();
let fps = 60;
let session = null; // the online game, see net/session.js
let screenId = null; // the last screen the server put us on

function newWorld() {
  return createWorld([LOCAL_ID], { boss: true, fight, seed: Math.floor(Math.random() * 2 ** 31) });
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
  setMode('won');
  modeTime = CONFIG.screens.victoryDelay; // no wait: the scene was the wait
}

function stepScene() {
  while (scene.next < scene.cues.length && modeTime >= scene.cues[scene.next].at) {
    const cue = scene.cues[scene.next++];
    if (cue.sound) audio.play([{ type: cue.sound }]);
    if (cue.track) audio.playTrack(cue.track, CONFIG.music[cue.track].start - (cue.early ?? 0));
    if (cue.say) {
      scene.line = { ...cue.say, at: cue.at };
      audio.say(cue.say);
    }
  }
}

function sceneLine() {
  if (!scene?.line) return null;
  const { who, clip, text, then = [], at } = scene.line;
  const time = modeTime - at;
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
function startStory(stage = CONFIG.story[0]) {
  Object.assign(stats, { attempts: 1, time: 0 });
  choose(stage);
  audio.stopTrack();
  startScene(INTO[stage]);
}

function startCameron() {
  Object.assign(stats, { attempts: 1, time: 0 });
  choose('cameron');
  audio.stopTrack();
  nameCardShown = false;
  audio.play([{ type: 'introSpin' }]);
  setMode('intro');
}

function startFight(musicPlaying = false) {
  if (inOnlineGame()) return; // the server says when
  conversation = inStory() ? createConversation(SCRIPTS[fight].CONVERSATIONS) : null;
  if (inStory() && !musicPlaying) audio.playTrack(fight, CONFIG.music[fight].start);
  const { invincible } = world.cheats;
  world = newWorld();
  world.cheats.invincible = invincible;
  enterFight();
}

function enterFight() {
  accumulator = 0;
  audio.stopVoice();
  audio.restartMusic();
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
      if (room.scene !== ENDING) {
        choose(room.fight);
        if (room.scene === INTO.chud) audio.stopTrack();
      }
      startScene(room.scene);
      break;
    case 'intro':
      choose('cameron');
      audio.stopTrack();
      nameCardShown = false;
      audio.play([{ type: 'introSpin' }]);
      setMode('intro');
      break;
    case 'fight': {
      const playing = from?.into === room.fight && modeTime >= from.music;
      if (fight !== room.fight) choose(room.fight);
      if (!playing) audio.stopTrack();
      if (!playing && inStory()) audio.playTrack(fight, CONFIG.music[fight].start);
      conversation = inStory() ? createConversation(SCRIPTS[fight].CONVERSATIONS) : null;
      world = session.world;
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
      if (room.phase === 'won' && room.fight !== 'cameron') modeTime = CONFIG.screens.victoryDelay;
      if (room.phase === 'beaten' && fight !== CONFIG.story.at(-1)) audio.stopTrack();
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
  cameron: startCameron,
  resume: () => setMode('fight'),
  restart() {
    if (inOnlineGame()) return session.send({ t: 'again' });
    if (mode === 'won') return inStory() ? startStory() : startCameron();
    stats.attempts++;
    startFight();
  },
  title() {
    session?.leave();
    session = null;
    audio.stopVoice();
    audio.stopTrack();
    scene = null;
    conversation = null;
    choose(CONFIG.story[0]);
    setMode('title');
  },
};
for (const stage of CONFIG.story) ACTIONS[`stage:${stage}`] = () => startStory(stage);
for (const stage of [...CONFIG.story, 'cameron']) ACTIONS[`go:${stage}`] = () => session.send({ t: 'start', stage });

// The death and victory screens fade in, and their buttons with them.
const buttonsReady = () => mode !== 'won' || modeTime > CONFIG.screens.victoryDelay;

addEventListener('keydown', (e) => {
  audio.unlock();
  if (mode === 'online' && form.type(e)) return;
  if (e.repeat) return;
  if (e.code === 'Enter' || e.code === 'NumpadEnter') {
    if (mode === 'title') startStory();
    else if (mode === 'online') ACTIONS[form.code ? 'join' : 'create']();
    else if (inOnlineGame() && (mode === 'scene' || mode === 'intro')) session.send({ t: 'skip' });
    else if (mode === 'intro') startFight();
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
  if (inOnlineGame() && (mode === 'scene' || mode === 'intro')) return session.send({ t: 'skip' });
  if (mode === 'intro') return startFight();
  if (mode === 'scene') return finishScene();
  const { x, y } = input.pointer;
  const button = buttonsReady() && buttonsFor(mode, onlineView()).find((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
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

function tick() {
  renderer.beforeStep(world);
  const message = mode === 'fight' ? input.read() : null;
  if (inOnlineGame()) world = session.step(message);
  else step(world, { [LOCAL_ID]: message });
  const line = conversation?.step(world);
  renderer.afterStep(world, conversation?.busy);
  audio.play(world.events);
  if (line) audio.say(line);
  if (mode === 'fight' && world.outcome && !inOnlineGame()) {
    if (world.outcome === 'win') stats.time += world.tick * TICK; // all stages together
    stats.bossHealth = world.boss.hp / world.boss.maxHp;
    setMode(world.outcome === 'lose' ? 'lost' : inStory() ? 'beaten' : 'won');
    if (mode === 'beaten' && fight !== CONFIG.story.at(-1)) audio.stopTrack(); // he has earned his disco
  }
}

function musicMood() {
  const { state, attack } = world.boss;
  if (mode === 'title' || mode === 'paused' && inOnlineGame()) return 'fight';
  if (mode !== 'fight' || state === 'fakeDeath' || state === 'encore') return 'silent';
  return attack?.name === 'monologue' ? 'speech' : 'fight';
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
    accumulator += Math.min(elapsed, CONFIG.sim.maxCatchUp) * (session?.rate ?? 1);
    while (accumulator >= TICK) {
      tick();
      accumulator -= TICK;
    }
  }
  if (mode === 'beaten' && !inOnlineGame() && modeTime > CONFIG.christian.beaten) {
    const next = CONFIG.story[CONFIG.story.indexOf(fight) + 1];
    startScene(next ? INTO[next] : ENDING);
  }
  if (scene) {
    stepScene();
    if (modeTime > scene.seconds && !inOnlineGame()) finishScene();
  } else if (mode === 'intro') {
    if (!nameCardShown && modeTime > 1.7) {
      nameCardShown = true;
      audio.play([{ type: 'nameCard' }]);
    }
    if (modeTime > CONFIG.screens.intro) startFight();
  }
  const line = mode === 'paused' && !inOnlineGame() ? null : sceneLine() ?? conversation?.line;
  audio.updateMusic(scene ? 'fight' : musicMood(), world.boss.encore ? 3 : world.boss.enraged ? 2 : 1, line?.who === 'boss');
  renderer.draw(world, accumulator / TICK, {
    mode, modeTime, scene: scene?.name, debug, fps, pointer: input.pointer, settings, stats, line,
    online: onlineView(), names: inOnlineGame() ? namesOf(session.room) : null, reconnecting: session?.reconnecting,
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
