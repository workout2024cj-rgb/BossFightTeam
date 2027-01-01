// Open mic night. See chud-lines.js for how it works.
import { cameron, hit } from './script-parts.js';

const is = (type, name) => (e) => e.type === type && (!name || e.name === name);

// Written until he records his own.
export const CONVERSATIONS = [
  { id: 'death', urgent: true, within: 9, when: is('death'), lines: [cameron('Thank you. I have been rehearsing that.')] },
  { id: 'hello', within: 12, when: (e, w) => w.tick > 60, lines: [cameron('Welcome to open mic. The mic is open. You are closed.')] },
  { id: 'cancelled', urgent: true, within: 1, when: is('cancelled'), lines: [cameron('CANCELLED. There will be no apology video.')] },
  { id: 'self', urgent: true, within: 1, when: is('heCancelled'), lines: [cameron('Wait. Did I just cancel myself?')] },
  { id: 'chat', urgent: true, within: 4, when: is('enraged'), lines: [cameron('That is it. I am telling the group chat.')] },
  { id: 'low', within: 12, when: (e, w) => hit(e) && w.boss.hp < w.boss.maxHp * 0.2, lines: [cameron('This is a safe space. For ME.')] },
];

export const LINES = {
  attack: { twirl: ['Watch the skirt!', 'Twirl!'], signs: ['Read the sign!', 'I made these myself.'], cancel: ['You are SO cancelled.'], latte: ['Oat milk incoming!', 'Extra ice.'], hottake: ['Hot take!', 'Unpopular opinion!'], left: ['Far left!', 'Further left!'], megaphone: ['Can everybody HEAR me?'], comments: ['Chat, get them.'] },
  hurt: ['Educate yourself.', 'That was a microaggression. From me.'], parry: ['Okay, rude.', 'Agree to disagree!'], counter: ['That was problematic!'], critical: ['MY NAILS!'], staggered: ['I need an iced coffee.'], slip: ['Wet floor! I said wet floor!'],
  airhorn: ['That is MY thing!'], itemUsed: ['Is that fair trade?'], highFive: ['Consent was asked. Good.'], healed: ['Self care. Respect.'], divaMode: ['I am speaking!'], bowPaid: ['Thank you for listening.'], ovation: ['Snaps only, please.'], victory: ['I feel... stronger.'],
};
export const CHAT = {
  idle: ['the thigh highs go hard', 'is this poetry', 'seven dollar latte', 'what is his major', 'snap snap snap', 'the nails are matching'],
  cancelled: ['LMAO', 'ratio', 'cancelled'], heCancelled: ['HE CANCELLED HIMSELF', 'apology video when'], slip: ['wet floor'], halfBoom: ['wrong side', 'left. LEFT'], megaphoneShout: ['my ears'], camReflect: ['return to sender'], commentLand: ['first', 'this you?'],
  parry: ['clean', 'debate won'], hurt: ['ratio', 'skill issue'], critical: ['NOT THE NAILS'], staggered: ['get him'], enraged: ['hes typing', 'the group chat is here'], bowPaid: ['classy'], ovation: ['snaps'], healed: ['sip'], death: ['cancelled for real', 'he wrote a poem about you'], victory: ['W', 'wait why is he glowing'], counter: ['WHOOSH'], airhorn: ['BWAAAA'], highFive: ['allies'],
};
export const REVIEWS = [['Two stars. The poem had no ending.', 'Open mic night'], ['You brought a sword to a discussion.', 'The barista'], ['I said oat milk.', 'Table 4'], ['Ratio.', 'The group chat']];
export const TIPS = ['If he stamps you, one of your moves is gone for a while. Parry the stamp and he cancels himself.', 'Remember the arrows. The room blows up in that order.', 'Every hot take has a hole in it. Stand there.', 'Coffee on the floor is slippery. Roll to stop.', 'Signs come back. Parry them on either trip.'];
export const WORDS = { crowd: 'Cafe', drama: 'Discourse', diva: 'Speaking!', acts: ['Set 1', 'Set 2'], ovation: 'Snaps!' };
