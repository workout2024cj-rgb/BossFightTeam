// The recital. She watches from her box and has opinions. See chud-lines.js for how it works.
import { girlfriend, hit, micah } from './script-parts.js';

const is = (type, name) => (e) => e.type === type && (!name || e.name === name);

export const CONVERSATIONS = [
  { id: 'death', urgent: true, within: 9, when: is('death'), lines: [micah('Please, no flash photography.')] },
  { id: 'encore', urgent: true, interrupts: true, within: 1, when: is('recitalEncore'), lines: [micah("I'm not done. ENCORE!")] },
  { id: 'count', urgent: true, within: 0.6, when: is('attack', 'phrase'), lines: [micah('Five, six, seven, eight!')] },
  { id: 'turn', urgent: true, within: 0.8, when: is('attack', 'pirouette'), lines: [micah('And turn, and turn, and turn!')] },
  { id: 'shine', urgent: true, within: 0.8, when: is('attack', 'beam'), lines: [micah('Behold! The shine!')] },
  { id: 'bow', urgent: true, interrupts: true, within: 1, when: is('takesABow'), lines: [girlfriend("TEN! That's my good boy!")] },
  { id: 'tutu', urgent: true, within: 2, when: is('critical'), lines: [micah('Do not touch the tutu.')] },
  { id: 'bald', within: 9, when: hit, lines: [girlfriend("Oh my gosh. He's bald."), micah("You know what? I don't need it.")] },
  { id: 'years', within: 12, when: is('hurt'), lines: [micah('I have trained eleven years for this recital.')] },
  { id: 'mine', within: 12, when: is('enraged'), lines: [girlfriend("That's my boyfriend. Unfortunately.")] },
  { id: 'kinda', within: 12, when: (e, w) => hit(e) && w.boss.hp < w.boss.maxHp * 0.3, lines: [girlfriend("Wait. He's kind of good?")] },
];

export const LINES = {
  attack: { phrase: ['Watch closely.', 'Follow me!', 'And one, and two!'], glide: ['Grand jete!', 'Make way for art!'], tap: ['Tap tap... TAP!', 'Listen to the shoes!'], beam: ['Let there be light!'] },
  blinded: ['MY EYES!', 'Too shiny!'], dizzy: ['How many of you are there?'],
  parry: ['Do not improvise!', 'That was not in the steps!'], counter: ['No partner work!'], hurt: ["You're off the beat!", 'Two left feet!'], critical: ['THE TUTU!'], staggered: ['Is the stage spinning?'],
  airhorn: ['We have an ORCHESTRA.'], itemUsed: ['No eating in the theater!'], highFive: ['Hands softer. Like a swan.'], healed: ['Hydration. Good form.'], divaMode: ['I AM the swan!'], bowPaid: ['Lower. Chin up.'], ovation: ['Is that for ME?'],
};
export const HERS = {
  score: ['Point your toes!', "I'm giving that a two.", 'Shoulders, Micah!'], gfRose: ['Catch!', 'This one is for you!'], roseBoom: ['Oops.'], blinded: ['Wear a hat!'], parry: ['Boo!'], hurt: ['Good boy!'],
};
export const CHAT = {
  idle: ['his head is so shiny', 'eleven years', 'is that a real tutu', 'cultured', 'shhh', 'who let him cook', 'row 3 is blind'],
  phrase: ['remember the steps'], pose: ['orange', 'red'], beamOn: ['MY EYES', 'the shine'], blinded: ['own goal', 'sunglasses'], spinStart: ['WEEE'], dizzy: ['hes dizzy get him'], score: ['harsh', 'fair', 'robbed'], recitalEncore: ['ENCORE??', 'he got UP', 'no way'], takesABow: ['FINISH IT', 'NOW'], roseBoom: ['that was a bomb', 'boom'],
  parry: ['on beat', 'clean'], hurt: ['off beat', 'two left feet'], critical: ['THE TUTU'], staggered: ['get him'], enraged: ['second act'], bowPaid: ['classy'], ovation: ['flowers'], healed: ['sip'], death: ['bravo i guess', 'he bows to nobody'], victory: ['TEN OUT OF TEN', 'im crying', 'good boy micah'], counter: ['WHOOSH'], airhorn: ['philistine'], highFive: ['arts and crafts'],
};
export const REVIEWS = [['Blinding.', 'Row 3'], ["I'm giving that a two.", 'Girlfriend'], ['The tutu carried the show.', 'The tutu'], ['I miss the donkey.', 'A farmer']];
export const TIPS = ['He shows you the steps once. Orange is parry, red is dodge. Same order.', 'Parry the light off his head and he blinds himself.', 'When he spins he pulls you in. Run away early, then roll.', 'Some roses heal you. The black ones explode.', 'Tap, tap, TAP. Roll on the loud one.', 'At zero he gets up again. Survive the encore, then finish him.'];
export const WORDS = { crowd: 'Theater', drama: 'Drama', diva: 'Prima mode', acts: ['Act 1', 'Act 2'], ovation: 'Standing ovation!' };
