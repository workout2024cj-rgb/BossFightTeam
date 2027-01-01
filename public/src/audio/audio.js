// Sound: recorded lines, music and recorded effects.

import { CONFIG, storyOf } from '../config.js';
import { EFFECTS, effectFiles } from './effects.js';
import { createTrack } from './track.js';

const VOICE_DIR = new URL('../../assets/voice/', import.meta.url);
const SFX_DIR = new URL('../../assets/sfx/', import.meta.url);
const MUSIC_DIR = new URL('../../assets/music/', import.meta.url);
const CHUD = CONFIG.christian;
const STORY_CLIPS = new Set([...CHUD.grunts, ...CHUD.micahGrunts, ...[CHUD.attacks, CHUD.shouts].flatMap((book) => Object.values(book)).flatMap((lists) => Object.values(lists).flat()), ...Object.keys(CHUD.clips)]);
const STORY_FILES = [...STORY_CLIPS].map((clip) => `${clip}.mp3`);
const SFX_FILES = effectFiles(Object.keys(CONFIG.fights)).map((name) => `${name}.mp3`);
const LONG = 2.5; // seconds: effects this long end with their scene
const pickOne = (list) => list[Math.floor(Math.random() * list.length)];

// Fetched as soon as the page opens, so the opening scene has its sound ready.
async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.arrayBuffer();
}

export function createAudio(settings) {
  let ac = null;
  let master;
  let band; // volume of the music alone
  let voicePlaying = null;
  let loudVoice = false; // the one playing is one of the `louder` ones, and the music makes more room
  let saying = false; // it is a line of a conversation, not a shout
  const clips = {};
  const effects = {};
  const longEffects = new Set(); // still playing
  const tracks = {}; // songs by the name of their stage
  let wantedTrack = null; // { name, from, asked, inStep } while a song should be playing
  let fightName = CONFIG.story[0];
  let slowed = false; // bullet time: effects play lower and slower
  let parries = { count: 0, at: 0 };
  const downloads = new Map();
  const fetchEarly = (url) => {
    const promise = download(url);
    promise.catch(() => {}); // reported where it is used
    downloads.set(url.href, promise);
  };
  for (const file of STORY_FILES) fetchEarly(new URL(file, VOICE_DIR));
  for (const file of SFX_FILES) fetchEarly(new URL(file, SFX_DIR));
  // The songs of one boss at a time, when he is chosen
  const wanted = new Set();
  function wantSongs(stages) {
    for (const name of stages) {
      if (wanted.has(name)) continue;
      wanted.add(name);
      fetchEarly(new URL(CONFIG.music[name].file, MUSIC_DIR));
      if (ac) loadTrack(name);
    }
  }
  wantSongs(CONFIG.story);

  // Browsers only allow sound after a click or key press.
  function unlock() {
    if (ac) {
      if (ac.state === 'suspended') ac.resume();
      return;
    }
    const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Context) return;
    ac = new Context();
    master = ac.createGain();
    const limiter = ac.createDynamicsCompressor();
    master.connect(limiter).connect(ac.destination);
    band = ac.createGain();
    band.connect(master);
    applyVolume();
    for (const file of STORY_FILES) load(clips, VOICE_DIR, file);
    for (const file of SFX_FILES) load(effects, SFX_DIR, file);
    for (const name of wanted) loadTrack(name);
  }

  async function load(into, directory, file) {
    try {
      const url = new URL(file, directory);
      into[file] = await ac.decodeAudioData(await (downloads.get(url.href) ?? download(url)));
    } catch (error) {
      console.warn(`The sound ${file} is unavailable:`, error.message);
    }
  }

  async function loadTrack(name) {
    try {
      const url = new URL(CONFIG.music[name].file, MUSIC_DIR);
      tracks[name] = createTrack(ac, band, await ac.decodeAudioData(await downloads.get(url.href)), { ...CONFIG.music, ...CONFIG.music[name] });
      if (wantedTrack?.name === name) tracks[name].play(wantedTrack.from + (wantedTrack.inStep ? ac.currentTime - wantedTrack.asked : 0));
    } catch (error) {
      console.warn(`The music for ${name} is unavailable:`, error.message);
    }
  }

  function applyVolume() {
    if (!ac) return;
    master.gain.value = (settings.volume / 10) ** 1.5;
    band.gain.value = (settings.music / 10) ** 1.5 * 1.6;
  }

  function playLayer([names, volume, speed = 1, delay = 0, inTune = false]) {
    const buffer = effects[`${pickOne([names].flat())}.mp3`];
    if (!buffer) return;
    const source = ac.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = speed * (slowed ? 0.78 : 1) * (inTune ? 1 : 0.96 + Math.random() * 0.08); // never exactly the same twice
    const gain = ac.createGain();
    gain.gain.value = volume;
    source.connect(gain).connect(master);
    if (buffer.duration > LONG) {
      const playing = { source, gain };
      longEffects.add(playing);
      source.onended = () => longEffects.delete(playing);
    }
    source.start(ac.currentTime + delay);
  }

  // Parries in quick succession ring higher and higher.
  function parryStreak() {
    const now = ac.currentTime;
    parries = { count: now - parries.at < 5 ? Math.min(6, parries.count + 1) : 0, at: now };
    return parries.count;
  }

  function endLongEffects() {
    for (const { source, gain } of longEffects) {
      gain.gain.setTargetAtTime(0, ac.currentTime, 0.12);
      source.stop(ac.currentTime + 0.6);
    }
    longEffects.clear();
  }

  // One line at a time: a new one is skipped while another is still playing.
  // Except for what must be heard: the HAW is a warning, and his last words are his last.
  function speak(attack, talking) {
    if (attack === 'victory') stopVoice();
    if ((attack === 'hee' || attack === 'haw') && !saying) stopVoice();
    if (voicePlaying || talking) return;
    const options = (CHUD.attacks[fightName] ?? CHUD.shouts[fightName])?.[attack];
    if (options) playClip(`${pickOne(options)}.mp3`, 1.3);
  }

  function stopVoice() {
    voicePlaying?.stop();
    voicePlaying = null;
  }

  function playClip(file, volume, line = false) {
    if (!clips[file]) return;
    saying = line;
    const source = ac.createBufferSource();
    source.buffer = clips[file];
    const gain = ac.createGain();
    const louder = CHUD.louder[file.split('/')[0]];
    gain.gain.value = volume * (louder ?? 1);
    loudVoice = Boolean(louder) && source.buffer.duration > 0.6; // the music doesn't duck for a grunt
    source.connect(gain).connect(master);
    source.onended = () => { if (voicePlaying === source) voicePlaying = null; };
    source.start();
    voicePlaying = source;
  }

  // He grunts when he is hit, if he isn't talking.
  function grunt(e) {
    const grunts = CHUD.attacks[fightName] ? CHUD.grunts : CHUD.shouts[fightName] && !e.girlfriend ? CHUD.micahGrunts : null;
    if (voicePlaying || !grunts) return;
    if (Math.random() < (e.heavy ? 1 : CHUD.hitGruntChance)) playClip(`${pickOne(grunts)}.mp3`, 1.2);
  }

  return {
    unlock,
    applyVolume,
    // `talking`: a conversation is going on
    play(events, talking = false) {
      if (!ac || settings.volume === 0) return;
      const played = new Set(); // nine sandbags landing at once are one sound, not nine
      for (const event of events) {
        if (played.has(event.type)) continue;
        EFFECTS[event.type]?.(event, fightName, event.type === 'parry' ? parryStreak() : 0).forEach(playLayer);
        speak(event.type === 'attack' ? event.name : event.type, talking);
        if (event.type === 'bossHit') grunt(event);
        played.add(event.type);
      }
    },
    setFight(name) {
      fightName = name;
      wantSongs(storyOf(name));
      endLongEffects();
    },
    // One line of a conversation or cutscene. It ends any grunt that is still going.
    say(line) {
      if (!ac || !line.clip) return;
      stopVoice();
      playClip(`${line.clip}.mp3`, 1.6, true);
    },
    updateMusic({ talking, muffled, enraged, slow, rank }) {
      slowed = slow;
      const rate = (enraged ? CONFIG.music.ragedRate : 1) * (slow ? CONFIG.feel.slowRate : 1);
      if (ac) tracks[wantedTrack?.name]?.mix({ talking, loudVoice: Boolean(voicePlaying && loudVoice), muffled, slowed: slow, rate, boost: rank * CONFIG.feel.bassPerRank });
    },
    // { beats, bass, off }: where the music is right now. `off` is seconds from the nearest beat.
    pulse() {
      const silent = { beats: 0, bass: 0, off: Infinity };
      if (!ac || ac.state !== 'running') return silent;
      return tracks[wantedTrack?.name]?.pulse(ac.outputLatency || ac.baseLatency || 0) ?? silent;
    },
    // `from` is the second of the song to start at. If it is still loading it starts there a little later,
    // or, `inStep` with a cutscene, where it would have been by then.
    playTrack(name, from, inStep = false) {
      if (!ac) return;
      this.stopTrack();
      wantedTrack = { name, from, asked: ac.currentTime, inStep };
      tracks[name]?.play(from);
    },
    stopTrack() {
      tracks[wantedTrack?.name]?.stop();
      wantedTrack = null;
    },
    stopVoice,
  };
}
