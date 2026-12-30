// KJ Lark's cutscenes. Works like scenes.js. The lines have no `clip` until he has recorded them.

const kj = (text, seconds) => ({ who: 'kj', text, seconds });
const santa = (text, seconds) => ({ who: 'santa', text, seconds });

export const KJ_SCENES = {
  // Night over the castle. A grand door opens on nobody. Look down.
  lordIntro: {
    into: 'lord', seconds: 21, music: 17.4,
    shots: { castle: 0, hall: 3, door: 5.2, nobody: 6.8, down: 8, boast: 10.6, balcony: 13.6, card: 17.4 },
    cues: [
      { at: 0.3, sound: 'nightWind' },
      { at: 5.2, sound: 'door' },
      { at: 6.9, sound: 'crickets' },
      { at: 8.1, say: kj('Who dares enter the kingdom of Lord Lark?', 2.4) },
      { at: 10.8, say: kj("I'm not short. The castle is just very big.", 2.6) },
      { at: 13.9, sound: 'lordClimbs' },
      { at: 15.3, say: kj("Haha! Can't get me up here!", 1.9) },
      { at: 17.4, track: 'lord' }, { at: 17.4, sound: 'nameCard' },
    ],
  },
  // The stilts snap, the hat goes, and the dungeon was a circus all along.
  toJuggler: {
    into: 'juggler', seconds: 20.6, music: 16.8,
    shots: { rubble: 0, face: 2, hat: 4.6, curtain: 6.6, spot: 8.6, juggle: 10.6, more: 13.4, card: 16.8 },
    cues: [
      { at: 0.2, sound: 'timber' },
      { at: 2.3, say: kj("Fine. You want a show? I'll give you a show.", 3) },
      { at: 6.6, sound: 'ovation' },
      { at: 8.6, sound: 'spotlight' },
      { at: 10.6, say: kj('Ladies and gentlemen! The Amazing Lark!', 2.8) },
      { at: 13.5, sound: 'ballThrow' }, { at: 14.1, sound: 'ballThrow' }, { at: 14.7, sound: 'ballThrow' },
      { at: 16.8, track: 'juggler' }, { at: 16.8, sound: 'nameCard' },
    ],
  },
  // In the middle of the fight. Its clock is boss.time.
  kjSanta: {
    into: null, seconds: 21,
    shots: { roof: 0, chimney: 2.2, santa: 4.6, face: 7.6, gift: 10.2, keyboard: 12.6, aside: 15.4, play: 18 },
    cues: [
      { at: 0.2, sound: 'sleighBells' },
      { at: 2.4, sound: 'rumble' },
      { at: 4.6, sound: 'wallSlam' },
      { at: 5.1, say: santa('Ho ho ho! Somebody order a keyboard?', 2.4) },
      { at: 7.8, say: kj('Santa?!', 1) },
      { at: 10.2, sound: 'rosePickup' },
      { at: 12.6, sound: 'pianoNote' },
      { at: 12.8, say: kj("You got me the keyboard! I've been SO good this year!", 2.5) },
      { at: 15.5, say: santa('He was on the naughty list. I just wanted to see this.', 2.4) },
      { at: 18, say: kj("This one's called... Your Funeral, in C major.", 2.9) },
    ],
  },
  // Clippers. Every lock of hair falls like a leaf.
  toSeal: {
    into: 'seal', seconds: 23, music: 19,
    shots: { bow: 0, enough: 2.2, mirror: 4.8, buzz: 7, hair: 9.6, paint: 11.4, boots: 13, shark: 14.4, reveal: 15.8, card: 19 },
    cues: [
      { at: 0.3, sound: 'crickets' },
      { at: 2.4, say: kj('Enough is enough.', 1.8) },
      { at: 4.9, say: kj('The hair... has to go.', 2) },
      { at: 7, sound: 'clippers' },
      { at: 11.4, sound: 'growPulse' }, { at: 12.2, sound: 'growPulse' },
      { at: 13, sound: 'thud' }, { at: 13.6, sound: 'thud' },
      { at: 14.5, sound: 'sharkGo' },
      { at: 15.9, say: kj('Lord Lark is dead. Call me Petty Officer Lark.', 2.9) },
      { at: 19, track: 'seal' }, { at: 19, sound: 'nameCard' },
    ],
  },
  kjEnding: {
    into: null, seconds: 24,
    shots: { sunset: 0, truce: 2.6, juggle: 5.6, shark: 8.6, carry: 11.4, santa: 14.8, card: 18.4 },
    cues: [
      { at: 0.4, sound: 'sharkFlop' },
      { at: 2.7, say: kj('Okay, okay, truce! I just wanted to juggle.', 2.7) },
      { at: 5.7, sound: 'ballThrow' }, { at: 6.4, sound: 'ballThrow' }, { at: 7.1, sound: 'ballThrow' },
      { at: 8.8, sound: 'sharkFlop' },
      { at: 11.5, say: kj('Can somebody carry me home? My legs are tired.', 2.7) },
      { at: 14.8, sound: 'sleighBells' },
      { at: 15.3, say: santa('Merry Christmas, short king.', 2) },
      { at: 18.4, sound: 'nameCard' },
    ],
  },
};
