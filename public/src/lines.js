// The script: everything Cameron and the critics say in writing.
// Attacks with a voice clip have no line here, so text never talks over his real voice.

export const LINES = {
  parry: ['That was NOT in the blocking!', 'Who gave them a sword?', "You're stepping on my lines!", 'We rehearsed this!', 'Improv? In MY show?'],
  hurt: ['And... scene.', 'Feel that? That was ACTING.', "Don't look at me, look at the audience.", 'Projection! From the diaphragm!', 'My understudy hits harder. Kidding. Nobody does.', 'You call that stage combat?'],
  staggered: ['MY KNEES! My tap career!', "I'm not crying, it's method.", 'LINE! What is my LINE?', 'Is there a doctor in the house?'],
  critical: ['NOT THE FACE! I have headshots Tuesday!', 'My INSTRUMENT!', "That's going in my memoir!"],
  wallSlam: ['Who moved the SET?!', 'The set was load-bearing!', 'I meant to do that.', 'Budget cuts...'],
  divaMode: ['I am the MOMENT.', 'Bring up my key light!', 'Hold your applause. Actually, do not.'],
  enraged: ['COSTUME CHANGE! Act Two, people!'],
  catDeath: ['He was off book!', 'My understudy!', 'Bingus had a SOLO!'],
  monologueInterrupted: ['I was in the middle of a PAUSE!', 'You do NOT interrupt a soliloquy!', 'How dare you. I was peaking.'],
  monologueFinished: ['Thank you. I will be signing playbills.', 'You may weep now.'],
  fakeDeath: ['Farewell... cruel... matinee...'],
  encore: ['You thought I would skip my ENCORE?!'],
  bowPaid: ['Excuse me? That is MY bow.', 'They are clapping for ME.', 'Upstaged?! ME?!'],
  ovation: ['Those roses are MINE!', 'Sit DOWN! I have three more songs!'],
  healed: ['No refreshments in the theater!', 'Was that a concession stand drink?'],
  death: ['And THAT is why I got the lead.', 'Tell the critics I was luminous.'],
  victory: ['Tell... the drama club...'],
};

// One is performed per Monologue, a line at a time.
export const MONOLOGUES = [
  ['To parry, or not to parry...', 'That was the line. They gave it to KEVIN.', 'I played Tree Number Two.', 'But that tree had an ARC.'],
  ['Friends! Classmates! People with phones out!', 'I once held a high C for nine minutes.', 'The fire department came.', 'They CLAPPED.'],
  ['Alas, poor Bingus. I knew him.', 'He is fine. He is right over there.', 'But IMAGINE if he were not.', 'See? Range.'],
  ['What light through yonder window breaks?', 'It is my ring light.', 'Do not touch my ring light.', 'It was forty dollars.'],
];

export const REVIEWS = [
  ['The knight was wooden.', 'The School Paper'],
  ['Brave. Brief. Mostly brief.', 'Front Row, Seat 4'],
  ['I came for my son. I stayed for the sandbags.', "Somebody's mom"],
  ['Died in the first act. No notes.', 'Theater Weekly'],
  ['Two stars, both for the cat.', 'Bingus Monthly'],
  ['The dodge roll lacked motivation.', 'Drama Teacher'],
  ['I clapped, but only out of concern.', 'Balcony Bob'],
];

export const TIPS = [
  'Orange can be parried. Red wants you to roll.',
  'During a Monologue, stay in the light. Or hit him until he stops.',
  'Bow near Cameron. The crowd loves it. He does not.',
  'Lure his Grand Entrance into a wall for a long opening.',
  'When he kneels, a heavy attack does the most.',
  'A full crowd meter means roses, and roses heal.',
  'His third swing has a dramatic pause. Of course it does.',
];

let last = null;
// Random, but never the same thing twice running.
export function pick(options) {
  const fresh = options.length > 1 ? options.filter((o) => o !== last) : options;
  last = fresh[Math.floor(Math.random() * fresh.length)];
  return last;
}

export const WORDS = { crowd: 'Crowd', drama: 'Drama', diva: 'Diva mode', acts: ['Act I', 'Act II', 'Act III'], ovation: 'Ovation!' };
