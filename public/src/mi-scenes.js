// Mi-Cuh's cutscenes. Works like scenes.js. Each song starts at its first second, early enough that it
// drops on the name card.

import { CONFIG } from './config.js';
import { girlfriend, micah } from './script-parts.js';

// When the song of `stage` has to start for its loud part to begin on the card at `card`
const songFor = (stage, card) => Math.round((card - CONFIG.music[stage].loop[0][0]) * 1000) / 1000;
const DONKEY = 15.5;
const WHEEL = 17.4;
const COUPLE = 20.2;
const RECITAL = 18.8;

export const MI_SCENES = {
  // Dawn on the farm. A magnificent mane in the wind. It belongs to a donkey.
  donkeyIntro: {
    into: 'donkey', seconds: 19.2, music: songFor('donkey', DONKEY),
    shots: { farm: 0, mane: 3, turn: 5.2, kick: 8.8, name: 11.4, eyes: 14.5, card: DONKEY },
    cues: [
      { at: 0.2, sound: 'nightWind' },
      { at: songFor('donkey', DONKEY), track: 'donkey' },
      { at: 5.7, say: micah('donkey', "What? You've never seen a donkey before?") },
      { at: 9.3, sound: 'wallSlam' }, { at: 9.4, sound: 'kickedAway' },
      { at: 11.8, say: micah('micuh', "It's pronounced Mi-CUH.") },
      { at: 14.6, sound: 'gallop' },
      { at: DONKEY, sound: 'nameCard' },
    ],
  },
  // Four legs were never going to be enough.
  toWheel: {
    into: 'wheel', seconds: 21, music: songFor('wheel', WHEEL),
    shots: { down: 0, stand: 2.2, change: 5.1, human: 8.2, wheel: 10, ride: 13.6, air: 15.4, card: WHEEL },
    cues: [
      { at: 0.2, sound: 'thud' },
      { at: 2.4, say: micah('legs', 'Okay. Time to stand on two legs.') },
      { at: songFor('wheel', WHEEL), track: 'wheel' },
      { at: 5.2, sound: 'growPulse' }, { at: 6, sound: 'growPulse' }, { at: 6.8, sound: 'growPulse' }, { at: 7.5, sound: 'growPulse' },
      { at: 8.2, sound: 'photoFlash' },
      { at: 10.1, sound: 'charged' },
      { at: 11.2, say: micah('onewheel', "It's not a skateboard. It's a Onewheel.") },
      { at: 13.7, sound: 'trick' },
      { at: 15.4, sound: 'bossSwing' },
      { at: WHEEL, sound: 'nameCard' },
    ],
  },
  // Face down in the skate park. Then, heels.
  toCouple: {
    into: 'couple', seconds: 23.8, music: songFor('couple', COUPLE),
    shots: { wreck: 0, heels: 2, shadow: 3.9, reveal: 6.4, sorry: 9, sniff: 11.9, leash: 14.7, orders: 17.8, card: COUPLE },
    cues: [
      { at: 0.1, sound: 'nosedive' },
      { at: songFor('couple', COUPLE), track: 'couple' },
      { at: 2.2, sound: 'click' }, { at: 2.8, sound: 'click' }, { at: 3.4, sound: 'click' },
      { at: 4.2, say: micah('her_here', "Oh no. My girlfriend's here.") },
      { at: 6.4, sound: 'jealous' },
      { at: 6.6, say: girlfriend('MICAH! Where have you been?', 2.2) },
      { at: 9.2, say: micah('babe', 'Hey, babe. You look... mad.') },
      { at: 12, say: girlfriend('Ew. Why do you smell like a donkey?', 2.5) },
      { at: 14.7, sound: 'gfYank' },
      { at: 14.95, say: micah('strap', "It's not a leash. It's a safety strap.") },
      { at: 17.9, say: girlfriend("We'll talk about this at home. Get him.", 2.2) },
      { at: COUPLE, sound: 'nameCard' },
    ],
  },
  // He spins so fast that his hair leaves without him.
  toRecital: {
    into: 'recital', seconds: 22.4, music: songFor('recital', RECITAL),
    shots: { spin: 0, fly: 1.4, land: 2.8, mirror: 5.2, resolve: 8, tutu: 11.2, stage: 13.6, card: RECITAL },
    cues: [
      { at: 0.1, sound: 'spinStart' },
      { at: 1.4, sound: 'gfYank' },
      { at: 2.8, sound: 'dizzy' },
      { at: 3, say: girlfriend("Oh my gosh. He's bald.", 1.9) },
      { at: songFor('recital', RECITAL), track: 'recital' },
      { at: 4.3, sound: 'click' },
      { at: 5.4, say: micah('hair', "My hair! Where'd it go?!") },
      { at: 8.4, say: micah('needit', "You know what? I don't need it.") },
      { at: 11.2, sound: 'photoFlash' }, { at: 12, sound: 'growPulse' }, { at: 12.8, sound: 'growPulse' },
      { at: 13.6, sound: 'spotlight' },
      { at: 13.9, say: micah('years', "I've trained eleven years for this recital.") },
      { at: RECITAL, sound: 'nameCard' },
    ],
  },
  // In the middle of the fight, at zero health. Its clock is boss.time.
  miEncore: {
    into: null, seconds: 7.4,
    shots: { dark: 0, hush: 1.2, spot: 2.4, rise: 3.5, blaze: 6 },
    cues: [
      { at: 0.1, sound: 'thud' },
      { at: 1.2, sound: 'crickets' },
      { at: 2.4, sound: 'spotlight' },
      { at: 3.6, say: micah('encore', "I'm not done. ENCORE!") },
      { at: 6, sound: 'ovation' },
    ],
  },
  miEnding: {
    into: null, seconds: 24,
    shots: { fall: 0, ask: 2.2, verdict: 5, hug: 9.8, home: 12.2, ears: 15.2, card: 18.4 },
    cues: [
      { at: 0.4, sound: 'thud' },
      { at: 2.6, say: micah('goodboy', 'Babe... was I a good boy?') },
      { at: 5.1, sound: 'crickets' },
      { at: 7, say: girlfriend('You did so good. You still stink.', 2.6) },
      { at: 8.65, sound: 'goodBoy' },
      { at: 9.8, sound: 'rosePickup' },
      { at: 12.2, sound: 'seagulls' },
      { at: 15.2, sound: 'growPulse' }, { at: 15.56, sound: 'growPulse' },
      { at: 16, say: micah('heehaw', 'Hee-haw!') },
      { at: 18.4, sound: 'nameCard' },
    ],
  },
};
