// Cutscenes as timelines: what is said and heard at which second. The pictures are in
// render/cutscenes.js and read the same times. Everything can be skipped.
// `into` is the stage a scene leads to, `music` the second its song has started by.

import { boss, knight } from './script-parts.js';

export const INTO = { chud: 'chudIntro', alpha: 'toAlpha', wolf: 'toWolf', bestie: 'toBestie' };
export const ENDING = 'ending';

export const SCENES = {
  // The phonk is quiet at first. Its drop lands on the name card, right after "gang".
  chudIntro: {
    into: 'chud', seconds: 15, music: 11.6,
    shots: { house: 0, stairs: 2.6, chair: 5.6, spin: 6.5, card: 11.6 },
    cues: [
      { at: 0, track: 'chud', early: 11.6 },
      { at: 0.4, sound: 'crickets' },
      { at: 2.7, sound: 'door' },
      { at: 3.3, say: knight('knight/smell', "I'm here about the smell.") },
      { at: 6.3, sound: 'introSpin' },
      { at: 7.0, say: boss('chud/lit', 'Oh yeah, you better play phonk for this one. This is about to get lit, gang.') },
      { at: 11.6, sound: 'nameCard' },
    ],
  },
  toAlpha: {
    into: 'alpha', seconds: 24, music: 20.4,
    shots: { glow: 5, grow: 11.1, reveal: 13.2, card: 20.4 },
    cues: [
      { at: 0.4, say: boss('chud/streak', 'No, my streak...') },
      { at: 2.3, say: knight('knight/bill', "I'm sending your mom the bill.") },
      { at: 4.8, say: boss('chud/pushup', 'Wait. I literally just did one push-up.') },
      { at: 5, sound: 'rumble' },
      { at: 7.3, say: knight('knight/glowing', 'Why is he glowing.') },
      { at: 9.1, say: boss('chud/cry_3', 'AAAAAAAAAAAH!') },
      { at: 11.1, sound: 'growPulse' },
      { at: 11.8, sound: 'growPulse' },
      { at: 12.5, sound: 'growPulse' },
      { at: 13.2, sound: 'nameCard' },
      { at: 13.8, say: { ...boss('alpha/lone_wolf', "Alright, the Alpha's starting to get angry, buddy."), then: [[3.8, "It's time for you to face the lone wolf."]] } },
      { at: 20.4, track: 'alpha' },
      { at: 20.4, sound: 'nameCard' },
    ],
  },
  toWolf: {
    into: 'wolf', seconds: 18.6, music: 15,
    shots: { glow: 5.4, grow: 7, reveal: 9.1, close: 11.7, card: 15 },
    cues: [
      { at: 0.4, say: boss('wolf/itchy', "I'm a lone wolf, that's why... Yo, why's my back itchy again?") },
      { at: 5.4, sound: 'rumble' },
      { at: 5.6, say: boss('wolf/growl', 'Grrrr...') },
      { at: 7, sound: 'growPulse' },
      { at: 7.7, sound: 'growPulse' },
      { at: 8.4, sound: 'growPulse' },
      { at: 9.1, sound: 'nameCard' },
      { at: 9.6, say: boss('wolf/howl', 'AWOOOO!') },
      { at: 11.8, say: knight('knight/dog', 'Oh good. A dog.') },
      { at: 13.6, say: boss('wolf/tear', "I'll tear you up!") },
      { at: 15, track: 'wolf' },
      { at: 15, sound: 'nameCard' },
    ],
  },
  toBestie: {
    into: 'bestie', seconds: 18.6, music: 14.9,
    shots: { glow: 5, grow: 6.4, reveal: 8.5, card: 14.9 },
    cues: [
      { at: 0.6, say: boss('wolf/was_i', 'W-was I... a good boy?') },
      { at: 3.5, say: knight('knight/best', 'The best.') },
      { at: 5, sound: 'rumble' },
      { at: 6.4, sound: 'growPulse' },
      { at: 7.1, sound: 'growPulse' },
      { at: 7.8, sound: 'growPulse' },
      { at: 8.5, sound: 'ovation' },
      { at: 9.1, say: boss('bestie/worried', "Okay, so I've been SO worried about you. Oh my gosh.") },
      { at: 13, say: boss('bestie/slay', 'And... slay.') },
      { at: 14.9, track: 'bestie' },
      { at: 14.9, sound: 'nameCard' },
    ],
  },
  // The disco from the last stage plays on
  ending: {
    into: null, seconds: 20,
    shots: { table: 7.4, bill: 10.4, card: 14.2 },
    cues: [
      { at: 0.6, say: boss('bestie/brunch', "I'm so proud of you. Brunch Sunday, maybe? Slay.") },
      { at: 5.1, say: knight('knight/sunday', 'Fine. Sunday.') },
      { at: 8.6, sound: 'clink' },
      { at: 12, say: knight('knight/regret', 'Regret.') },
      { at: 14.2, sound: 'nameCard' },
    ],
  },
};
