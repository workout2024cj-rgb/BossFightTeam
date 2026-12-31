// Cutscenes as timelines: what is said and heard at which second. The pictures are in
// render/cutscenes.js and read the same times. Everything can be skipped.
// `into` is the stage a scene leads to, `music` the second its song has started by.

import { CONFIG } from './config.js';
import { KJ_SCENES } from './kj-scenes.js';
import { MI_SCENES } from './mi-scenes.js';
import { boss } from './script-parts.js';

export const INTO = {
  chud: 'chudIntro', alpha: 'toAlpha', wolf: 'toWolf', bestie: 'toBestie',
  lord: 'lordIntro', juggler: 'toJuggler', seal: 'toSeal',
  donkey: 'donkeyIntro', wheel: 'toWheel', couple: 'toCouple', recital: 'toRecital',
};
export const ENDINGS = ['ending', 'kjEnding', 'miEnding'];
export const endingOf = (fight) => (CONFIG.fights[fight].mi ? 'miEnding' : CONFIG.fights[fight].kj ? 'kjEnding' : 'ending');

// Scenes in the middle of a fight, by the event that starts them. They last as long as his `state`, and
// the fight keeps the time, so everyone online sees the same.
export const IN_FIGHT = {
  santa: { name: 'kjSanta', state: 'santa', over: 'santaOver' },
  recitalEncore: { name: 'miEncore', state: 'wake', over: 'encoreOver' },
};
export const sceneInFight = (boss) => Object.values(IN_FIGHT).find(({ state }) => state === boss?.state);

// A moment some beats of a stage's song before `time`
const beatsBefore = (time, stage, beats) => Math.round((time - beats * CONFIG.music[stage].beat) * 1000) / 1000;

export const SCENES = {
  ...KJ_SCENES,
  ...MI_SCENES,
  // The phonk is quiet at first. Its drop lands on the name card, right after "gang", and
  // the later cuts fall on its beat.
  chudIntro: {
    into: 'chud', seconds: 18.4, music: 15,
    shots: { house: 0, door: 2.8, room: beatsBefore(15, 'chud', 22), play: beatsBefore(15, 'chud', 16), spin: beatsBefore(15, 'chud', 12), close: beatsBefore(15, 'chud', 4), card: 15 },
    cues: [
      { at: 0, sound: 'crickets' },
      { at: 2.9, sound: 'door' },
      { at: 3.2, track: 'chud', early: 11.8 },
      { at: beatsBefore(15, 'chud', 16) + 0.75, sound: 'click' },
      { at: beatsBefore(15, 'chud', 12), sound: 'introSpin' },
      { at: 10.3, say: boss('chud/lit', 'Oh yeah, you better play phonk for this one. This is about to get lit, gang.') },
      { at: 15, sound: 'nameCard' },
    ],
  },
  toAlpha: {
    into: 'alpha', seconds: 24, music: 20.7,
    shots: { bill: 2.35, pushup: 4.7, glow: 7.3, arm: 9.2, shoulders: 10.45, jaw: 11.45, shirt: 12.6, reveal: 13.5, look: 17.75, close: 18.3, card: 20.7 },
    cues: [
      { at: 0.4, say: boss('chud/streak', 'No, my streak...') },
      { at: 4.75, say: boss('chud/pushup', 'Wait. I literally just did one push-up.') },
      { at: 6.4, sound: 'healed' },
      { at: 7.3, sound: 'rumble' },
      { at: 9.2, say: boss('chud/cry_3', 'AAAAAAAAAAAH!') },
      { at: 9.32, sound: 'growPulse' },
      { at: 9.65, sound: 'growPulse' },
      { at: 10, sound: 'growPulse' },
      { at: 10.85, sound: 'growPulse' },
      { at: 11.45, sound: 'growPulse' },
      { at: 12.26, sound: 'growPulse' },
      { at: 12.6, sound: 'photoFlash' },
      { at: 13.5, sound: 'nameCard' },
      { at: 13.9, say: { ...boss('alpha/lone_wolf', "Alright, the Alpha's starting to get angry, buddy."), then: [[4.4, "It's time for you to face the lone wolf."]] } },
      { at: 20.7, track: 'alpha' },
      { at: 20.7, sound: 'nameCard' },
    ],
  },
  toWolf: {
    into: 'wolf', seconds: 21.2, music: 17.9,
    shots: { itch: 2.75, moon: 5.6, eye: 6.7, hand: 8.3, ears: 9.3, tail: 10.1, shadow: 10.9, reveal: 11.65, dog: 14.1, lunge: 16.4, card: 17.9 },
    cues: [
      { at: 0.4, say: boss('wolf/itchy', "I'm a lone wolf, that's why... Yo, why's my back itchy again?") },
      { at: 5.6, sound: 'rumble' },
      { at: 6.8, say: boss('wolf/growl', 'Grrrr...') },
      { at: 8.45, sound: 'growPulse' },
      { at: 8.8, sound: 'growPulse' },
      { at: 9.6, sound: 'growPulse' },
      { at: 10.35, sound: 'proteinSpilled' },
      { at: 10.9, sound: 'photoFlash' },
      { at: 11.65, sound: 'enraged' },
      { at: 12.05, say: boss('wolf/howl', 'AWOOOO!') },
      { at: 12.512, track: 'wolf', early: 5.388 },
      { at: 14.95, sound: 'ballAppears' },
      { at: 16.45, say: boss('wolf/tear', "I'll tear you up!") },
      { at: 17.6, sound: 'bossSwing' },
      { at: 17.9, sound: 'nameCard' },
    ],
  },
  toBestie: {
    into: 'bestie', seconds: 21.2, music: 17.8,
    shots: { pat: 3.4, float: 5.3, dress: 7.7, bell: 8.6, ears: 9.5, reveal: 10.8, hug: 13.05, slay: 15.6, card: 17.8 },
    cues: [
      { at: 0.6, say: boss('wolf/was_i', 'W-was I... a good boy?') },
      { at: 3.95, sound: 'ballFetched' },
      { at: 5.3, sound: 'ovation' },
      { at: 6.4, sound: 'growPulse' },
      { at: 7.1, sound: 'growPulse' },
      { at: 7.92, sound: 'ballThrown' },
      { at: 8.2, track: 'bestie', early: 9.6 },
      { at: 8.82, sound: 'rosePickup' },
      { at: 9.72, sound: 'fullyCharged' },
      { at: 10.8, sound: 'victory' },
      { at: 10.9, say: boss('maid/welcome', 'Welcome in. Sit anywhere. Just not there.') },
      { at: 13.72, say: boss('maid/outfit', 'Not a word about the outfit.') },
      { at: 15.65, say: boss('bestie/slay', 'And... slay.') },
      { at: 16.22, sound: 'photoFlash' },
      { at: 17.8, sound: 'nameCard' },
    ],
  },
  // The song from the last stage plays on
  ending: {
    into: null, seconds: 25.6,
    shots: { sunset: 0, close: 1.95, visor: 4.95, photos: 6.7, table: 9.9, bill: 12.2, regret: 14.7, card: 16.2, cardEnd: 20.7, chair: 21.7, reveal: 23.2 },
    cues: [
      { at: 0.6, say: boss('maid/fight', "Good fight. You're still paying, though.") },
      { at: 3, say: boss('maid/star', "You're getting one star.") },
      { at: 6.7, sound: 'photoFlash' },
      { at: 7.5, sound: 'photoFlash' },
      { at: 8.3, sound: 'photoFlash' },
      { at: 9.1, sound: 'photoFlash' },
      { at: 10.8, sound: 'clink' },
      { at: 12.3, say: boss('maid/bill', "It's three hundred. I don't make prices.") },
      { at: 14.7, sound: 'heavySwing' },
      { at: 16.2, sound: 'nameCard' },
      { at: 20.8, sound: 'crickets' },
      { at: 22.3, sound: 'introSpin' },
      { at: 23.2, sound: 'enraged' },
    ],
  },
};
