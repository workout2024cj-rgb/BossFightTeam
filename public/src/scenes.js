// Cutscenes as timelines: what is said and heard at which second. The pictures are in
// render/cutscenes.js and read the same times. Everything can be skipped.

const boss = (clip, text) => ({ who: 'boss', clip, text });
const knight = (clip, text) => ({ who: 'knight', clip, text });

export const SCENES = {
  // The phonk is quiet at first. Its drop lands on the name card, right after "gang".
  chudIntro: {
    seconds: 15, drop: 11.6,
    shots: { house: 0, stairs: 2.6, chair: 5.6, spin: 6.5, card: 11.6 },
    cues: [
      { at: 0.4, sound: 'crickets' },
      { at: 2.7, sound: 'door' },
      { at: 3.3, say: knight('smell', "I'm here about the smell.") },
      { at: 6.3, sound: 'introSpin' },
      { at: 7.0, say: boss('lit', 'Oh yeah, you better play phonk for this one. This is about to get lit, gang.') },
      { at: 11.6, sound: 'nameCard' },
    ],
  },
  chudEnd: {
    seconds: 23.5,
    shots: { beaten: 0, glow: 3.2, grow: 9.2, moon: 12.2, card: 19.4 },
    cues: [
      { at: 0.7, say: knight('bill', "I'm sending your mom the bill.") },
      { at: 3.2, sound: 'rumble' },
      { at: 3.4, say: boss('transform', 'AAAAAAAAAAAH!') },
      { at: 7.4, say: knight('glowing', 'Why is he glowing.') },
      { at: 9.2, sound: 'growPulse' },
      { at: 9.9, sound: 'growPulse' },
      { at: 10.6, sound: 'growPulse' },
      { at: 10.9, say: boss('howl', 'AWOOO!') },
      { at: 12.2, sound: 'nameCard' },
      { at: 12.8, say: { ...boss('loneWolf', "Alright, the Alpha's starting to get angry, buddy."), then: [[3.8, "It's time for you to face the lone wolf."]] } },
      { at: 19.4, sound: 'nameCard' },
    ],
  },
};
