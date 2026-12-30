// Petty Officer Lark's script. See chud-lines.js for how it works.
import { kj } from './script-parts.js';

const is = (type, name) => (e) => e.type === type && (!name || e.name === name);

export const CONVERSATIONS = [
  { id: 'death', urgent: true, within: 9, when: is('death'), lines: [kj('Mission accomplished.')] },
  { id: 'swords', urgent: true, within: 1, when: is('swordBounces'), lines: [kj("Swords don't work on me, civilian.")] },
  { id: 'shark', urgent: true, interrupts: true, within: 0.4, when: is('sharkGo'), lines: [kj('KJ SHARK, GO!')] },
  { id: 'buddy', urgent: true, within: 0.6, when: (e, w) => e.type === 'hurt' && Boolean(w.kj?.shark), lines: [kj('Yes! Get him, buddy!')] },
  { id: 'land', urgent: true, within: 1, when: is('sharkFlop'), lines: [kj("He's... not great on land.")] },
  { id: 'blaster', urgent: true, within: 1, when: is('blasterTaken'), lines: [kj('Is that... a gel blaster?')] },
  { id: 'sting', urgent: true, within: 2, when: (e, w) => e.type === 'gelHit' && w.boss.stagger > 40, lines: [kj('Ow! Ow! Those really sting!')] },
  { id: 'down', urgent: true, interrupts: true, within: 1, when: is('staggered'), lines: [kj("Man down! I'm the man! I'm down!")] },
  { id: 'trained', within: 6, when: is('enraged'), lines: [kj('I trained for this. For two weekends.')] },
];

export const LINES = {
  attack: {
    rifle: ['Light him up!', 'Pew. PEW.'], grenades: ['Grenade out!', 'Fire in the hole!'], tackle: ['Moving in!', 'HOOAH!'],
    pushups: ['Drop and give me twenty!', 'One! Two! Skip a few!'], shark: ['KJ SHARK, GO!'],
  },
  sharkFlop: ['Walk it off, buddy!', 'Good hustle, buddy!'],
  swordBounces: ['Nice stick.', 'Ha! Tickles.'],
  gelHit: ['Ow!', 'Hey!', 'Not cool!'],
  blasterTaken: ['Put that down, civilian!', 'That is ISSUED equipment!'],
  gelEmpty: ['Ha! Empty!'],
  parry: ['That is not in the manual!', 'Who trained you?!'],
  counter: ['Behind me?!'],
  hurt: ['Target tagged.', 'Hydrate, civilian!'],
  critical: ['MEDIC!', 'Right in the training!'],
  airhorn: ['ABANDON SHIP!'],
  itemUsed: ['Are those RATIONS?'],
  highFive: ['Unit cohesion. Respect.'],
  healed: ['Hydration. Respect.'],
  divaMode: ['BEAST MODE! I mean... SEA mode!'],
  bowPaid: ['At ease.'],
  ovation: ['They brought orange slices?'],
  sharkHit: ['Buddy! Friendly fire!'],
  sharkGulp: ['Do not EAT that, buddy!'],
  victory: ['Truce! TRUCE!'],
};

export const CHAT = {
  idle: ['who let him in the navy', 'the haircut goes hard', 'sir this is a public beach', 'he is wearing sunscreen paint', 'two weekends', 'lifeguard on break'],
  sharkGo: ['KJ SHARK', 'HE CALLED THE SHARK'], sharkLaunch: ['SHAAAARK', 'GO BUDDY'], sharkFlop: ['flop flop flop', 'somebody help him', 'poor buddy'], sharkGone: ['bye buddy', 'he waved'],
  gelHit: ['splat', 'that stings'], blasterTaken: ['ARMED', 'light him up'], swordBounces: ['use the blaster', 'sword is a pool noodle here'],
  grenadeBurst: ['BOOM', 'sand everywhere'], parry: ['denied', 'return fire'], hurt: ['man overboard', 'tagged'], critical: ['MEDIC', 'demoted'],
  staggered: ['HE IS DOWN GO GO', 'SWORD NOW'], enraged: ['tide is turning', 'high tide'], bowPaid: ['salute'], ovation: ['orange slices', 'go team'],
  healed: ['hydrated'], death: ['walk the plank', 'mission failed'], victory: ['MISSION COMPLETE', 'he just wanted to juggle', 'carry him home'],
  counter: ['WHOOSH'], airhorn: ['ship horn'], highFive: ['go navy'],
};

export const REVIEWS = [
  ['Great hustle. Wrong uniform.', 'An actual SEAL'], ['*flop*', 'KJ Shark'], ['Please stop digging trenches.', 'Lifeguard'], ['Still owes us soup.', 'Gary'],
];
export const TIPS = [
  'Your sword bounces off him. Find a gel blaster on the sand.', 'With a blaster, left click fires where you aim.',
  'Fill the bar with gel and he drops to his knees. Then use the sword.', 'The shark only swims straight. Step out of the lane.',
  'Parry his gel shots and they fly right back.', 'Red circles are grenades. Do not stand in them.',
];
export const WORDS = { crowd: 'Beach', drama: 'Hype', diva: 'Beast mode', acts: ['Boot camp', 'High tide'], ovation: 'Orange slices!' };
