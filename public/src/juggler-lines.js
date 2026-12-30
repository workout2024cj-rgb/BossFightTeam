// The Amazing Lark's script. See chud-lines.js for how it works.
import { hit, kj } from './script-parts.js';

const is = (type, name) => (e) => e.type === type && (!name || e.name === name);

export const CONVERSATIONS = [
  { id: 'death', urgent: true, within: 9, when: is('death'), lines: [kj("Thank you, I'm here all week!")] },
  { id: 'five', urgent: true, within: 0.5, when: is('attack', 'five'), lines: [kj('Now with FIVE balls!')] },
  { id: 'equipment', urgent: true, within: 1, when: is('shotHit'), lines: [kj("Hey! That's professional equipment!")] },
  { id: 'sing', urgent: true, within: 4, when: (e) => e.type === 'santaOver', lines: [kj('Everybody sing!')] },
  { id: 'wrong', urgent: true, within: 1, when: (e, w) => e.type === 'shotHit' && w.boss.piano, lines: [kj('Wrong note! WRONG NOTE!')] },
  { id: 'heckle', within: 2, when: is('parry'), lines: [kj('No heckling!')] },
  { id: 'applause', within: 6, when: (e, w) => hit(e) && w.boss.hp < w.boss.maxHp * 0.8, lines: [kj("Please hold your applause. No, seriously, I'm concentrating.")] },
];

export const LINES = {
  attack: {
    throw: ['Think fast!', 'Catch!', 'Heads up!'], five: ['FIVE! COUNT THEM!'], ride: ['No hands!', 'Beep beep!', 'How do I steer?!'],
    pins: ['These are SO hot!', 'Do not try this at home!'], piano: ['A little louder now!', 'And a one, and a two!'], scale: ['Do, re, mi, YOU!', 'Mind the keys!'],
  },
  shotHit: ['I meant to drop that.', 'That one was yours!'],
  parry: ['Hey, no volunteers!', 'That is MY trick!'],
  counter: ['That was not rehearsed!'],
  hurt: ['Ta-da!', 'And for my next trick...'],
  critical: ['MY GOOD HAT!', 'Is there a doctor in the tent?'],
  staggered: ['Everything is spinning! Even me!'],
  wallSlam: ['The tent is closed that way!'],
  airhorn: ['Hey, I do the honking!'],
  itemUsed: ['No outside snacks in the tent!'],
  highFive: ['I can do that with FIVE hands.'],
  healed: ['Is that my prop juice?'],
  divaMode: ['Watch THIS!'],
  bowPaid: ['Bowing is MY bit!'],
  ovation: ['Thank you! ...Oh. For them.'],
  encore: ['ALL FIVE?! That was MY encore!'],
  victory: ['Tough crowd.'],
};

export const CHAT = {
  idle: ['do a backflip', 'is this the whole show', 'i paid for lions', 'popcorn is 9 dollars', 'he dropped one', 'row 3 cant see him', 'my kid is crying (happy)'],
  ballThrow: ['OOOOH', 'he threw it'], shotReflect: ['VOLLEY', 'back at ya'], shotHit: ['BONK', 'right in the act'],
  rideLaunch: ['LOOK AT HIM GO', 'who gave him a ball that big'], wallSlam: ['missed the exit', 'honk'],
  santaOver: ['SANTA???', 'was that santa', 'he believes in himself'], keyStrike: ['banger', 'off key'],
  parry: ['swatted', 'no autographs'], hurt: ['front row problems', 'splash zone'], critical: ['STANDING OVATION', 'the HAT'],
  staggered: ['hes dizzy get him', 'NOW'], enraged: ['finale time', 'he is sweating'], bowPaid: ['encore', 'classy'],
  ovation: ['free cotton candy', 'MORE'], healed: ['sip'], death: ['refund please', 'show must go on'], victory: ['BRAVO', 'what a finish', 'encore'],
  counter: ['WHOOSH'], airhorn: ['clown horn clown horn'], highFive: ['audience participation'],
};

export const REVIEWS = [
  ['He dropped it. Twice.', 'Row 3'], ['I came for the lions.', 'A dad'], ['Naughty list. Great show.', 'S. Claus'], ['The popcorn was good.', 'Village Baker'],
];
export const TIPS = [
  'Parry a ball and it flies straight back at him.', 'Balls bounce off the walls. Watch where they are going, not where they are.',
  'The giant ball only rolls straight. Step aside.', 'Once he has the keyboard, only his own balls can hurt him.',
  'Lit keys on the floor are about to be played. Get off them.', 'Right after a perfect dodge, left click to dash back in.',
];
export const WORDS = { crowd: 'Crowd', drama: 'Show', diva: 'Showtime', acts: ['Warm-up', 'Grand finale'], ovation: 'Encore!' };
