// Cutscenes as timelines: what is said and heard at which second. The pictures are in
// render/cutscenes.js and read the same times. Everything can be skipped.
// `into` is the stage a scene leads to, `music` the second its song has started by.

import { CONFIG } from './config.js';
import { boss, knight, later } from './script-parts.js';

export const INTO = { chud: 'chudIntro', alpha: 'toAlpha', wolf: 'toWolf', bestie: 'toBestie' };
export const ENDING = 'ending';

// A moment some beats of a stage's song before `time`
const beatsBefore = (time, stage, beats) => Math.round((time - beats * CONFIG.music[stage].beat) * 1000) / 1000;

export const SCENES = {
  // The phonk is quiet at first. Its drop lands on the name card, right after "gang", and
  // the later cuts fall on its beat.
  chudIntro: {
    into: 'chud', seconds: 18.4, music: 15,
    shots: { house: 0, door: 2.8, room: beatsBefore(15, 'chud', 22), play: beatsBefore(15, 'chud', 16), spin: beatsBefore(15, 'chud', 12), close: beatsBefore(15, 'chud', 4), card: 15 },
    cues: [
      { at: 0, sound: 'crickets' },
      { at: 2.9, sound: 'door' },
      { at: 3.2, track: 'chud', early: 11.8 },
      { at: 3.9, say: knight("I'm here about the smell.") },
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
      { at: 2.35, say: knight("I'm sending your mom the bill.") },
      { at: 4.75, say: boss('chud/pushup', 'Wait. I literally just did one push-up.') },
      { at: 6.4, sound: 'healed' },
      { at: 7.3, sound: 'rumble' },
      { at: 7.4, say: knight('Why is he glowing.') },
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
      { at: 14.2, say: knight('Oh good. A dog.') },
      { at: 14.95, sound: 'ballAppears' },
      { at: 16.45, say: boss('wolf/tear', "I'll tear you up!") },
      { at: 17.6, sound: 'bossSwing' },
      { at: 17.9, sound: 'nameCard' },
    ],
  },
  toBestie: {
    into: 'bestie', seconds: 21.2, music: 17.8,
    shots: { pat: 3.4, float: 5.3, dress: 7.7, bell: 8.6, ears: 9.5, reveal: 10.8, hug: 13.05, kyun: 15.4, card: 17.8 },
    cues: [
      { at: 0.6, say: boss('wolf/was_i', 'W-was I... a good boy?') },
      { at: 3.65, say: knight('The best.') },
      { at: 3.95, sound: 'ballFetched' },
      { at: 5.3, sound: 'ovation' },
      { at: 6.4, sound: 'growPulse' },
      { at: 7.1, sound: 'growPulse' },
      { at: 7.92, sound: 'ballThrown' },
      { at: 8.2, track: 'bestie', early: 9.6 },
      { at: 8.82, sound: 'rosePickup' },
      { at: 9.72, sound: 'fullyCharged' },
      { at: 10.8, sound: 'victory' },
      { at: 11.3, say: later('maid/welcome', 'Welcome home, Master! Nyaa!', 3.4) },
      { at: 15.45, say: later('maid/kyun', 'Moe... moe... KYUN!', 2.3) },
      { at: 16.6, sound: 'photoFlash' },
      { at: 17.8, sound: 'nameCard' },
    ],
  },
  // The song from the last stage plays on
  ending: {
    into: null, seconds: 25.6,
    shots: { sunset: 0, close: 1.95, visor: 4.95, photos: 6.7, table: 9.9, bill: 12.2, regret: 14.7, card: 16.2, cardEnd: 20.7, chair: 21.7, reveal: 23.2 },
    cues: [
      { at: 0.6, say: later('maid/promise', 'You did so good, Master! Come back Sunday? Pinky promise?', 4.1) },
      { at: 5.1, say: knight('Fine. Sunday.') },
      { at: 6.7, sound: 'photoFlash' },
      { at: 7.5, sound: 'photoFlash' },
      { at: 8.3, sound: 'photoFlash' },
      { at: 9.1, sound: 'photoFlash' },
      { at: 10.8, sound: 'clink' },
      { at: 12.5, say: later('maid/bill', 'That will be three hundred dollars, nya!', 2.1) },
      { at: 14.7, sound: 'heavySwing' },
      { at: 14.9, say: knight('Regret.') },
      { at: 16.2, sound: 'nameCard' },
      { at: 20.8, sound: 'crickets' },
      { at: 22.3, sound: 'introSpin' },
      { at: 23.2, sound: 'enraged' },
      { at: 23.9, say: knight('Oh no.') },
    ],
  },
};
