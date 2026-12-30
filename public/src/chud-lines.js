// The script for Christian's fight. `CONVERSATIONS` are spoken with recorded clips;
// everything else is written, so it never pretends to be a recording.

import { CONFIG } from './config.js';

const boss = (clip, text) => ({ who: 'boss', clip, text });
const knight = (clip, text) => ({ who: 'knight', clip, text });
const written = (text, seconds = 1.8) => ({ who: 'boss', text, seconds });

const hit = (e) => e.type === 'bossHit';
const health = (world) => world.boss.hp / CONFIG.boss.maxHp;

// Each is played once per fight. `when` gets every event and the world. `within` is how many
// seconds it may wait for its turn; after that it no longer fits and can come up again.
export const CONVERSATIONS = [
  { id: 'death', urgent: true, within: 9, when: (e) => e.type === 'death', lines: [knight('socks', 'Beaten by a man in socks.')] },
  {
    id: 'subway', urgent: true, within: 1, when: (e) => e.type === 'staggered',
    lines: [boss('subway', "If I had Subway Surfers on my monitor, I'd be doing a lot better right now."), knight('wait', 'Should I wait while you set that up?')],
  },
  {
    id: 'longsword', within: 20, when: (e, world) => hit(e) && health(world) < 0.95,
    lines: [boss('longsword', "Um, actually, it's a longsword."), knight('greatsword', "It's a greatsword.")],
  },
  {
    id: 'kittens', within: 2, when: (e) => e.type === 'attack' && e.name === 'bingus',
    lines: [
      { ...boss('kittens', "I'm actually the top Discord mod on the server right now."), then: [[3.6, 'And we have, like, twelve kittens. So you know what? You\'re just, like, a loser.']] },
      knight('twelve', 'Twelve? I count three.'),
    ],
  },
  {
    id: 'pizza', within: 2, when: (e) => e.type === 'wallSlam',
    lines: [knight('pizza', "There's a pizza on your shirt."), written("That's ARMOR.")],
  },
  {
    id: 'banned', within: 20, when: (e, world) => hit(e) && health(world) < 0.6,
    lines: [boss('banned', "Uh, someone ban the guy who just said that I'm a chud in the Discord chat."), knight('typed', 'That was me. I typed that.')],
  },
  {
    id: 'mother', within: 12, when: (e) => e.type === 'enraged',
    lines: [knight('mother', 'Your mother let me in.'), written("MOM! I'm in RANKED!")],
  },
];

export const LINES = {
  attack: { mic: ['Get ratioed!'], note: ['Hydration check!'], entrance: ['Gamer chair, GO!'], sandbags: ['MOM! LAUNDRY!'], bingus: ['Kittens, assemble!'] },
  parry: ['LAG! That was LAG!', 'Reported.', 'My mouse slipped!', 'Hacker. Literal hacker.'],
  hurt: ['Skill issue.', 'Ratio.', 'Cope.', 'Touch grass? I touched YOU.'],
  critical: ['My POSTURE!', 'Not the good hoodie!'],
  wallSlam: ['The chair pulls left!', 'I MEANT to drift!'],
  divaMode: ['Plus one thousand aura.'],
  catDeath: ['She was a premium member!'],
  healed: ['Healing? That is so casual.'],
  bowPaid: ['Do NOT emote on me!'],
  ovation: ['MOM! Those are MY pizza rolls!'],
  victory: ['No... my streak...'],
};

// His stream chat, by what just happened. The quiet ones fill the gaps.
export const CHAT_NAMES = ['xX_Greg_Xx', 'KittenOfTheWeek', 'NotHisMom', 'mod_applicant9', 'BigToeTony', 'LurkerDave', 'pizza_rat', 'Sir_Types_Alot', 'HisActualMom'];
export const CHAT = {
  idle: ['first', 'is this ranked', 'why is there a knight', 'ad break when', 'who let him in', 'hi from work', 'your mic is on btw', 'do a backflip', 'is that a real sword', 'can you unban me'],
  parry: ['PARRIED LMAOO', 'clip it', 'he got parried by a TIN CAN', 'W knight'],
  hurt: ['L knight', 'gg go next', 'skill issue', 'rip bozo'],
  staggered: ['HE IS CRYING', 'kneel arc', 'down bad fr'],
  critical: ['OHHHHH', 'call his mom', 'that sword had WiFi'],
  wallSlam: ['bro hit the washing machine', 'DRIFT KING', 'chair diff'],
  catDeath: ['not the kitten', 'F', 'unsubbed'],
  enraged: ['HE TURNED ON RANKED MODE', 'its so over', 'we are so back'],
  bowPaid: ['HE EMOTED', 'the disrespect', 'W emote'],
  ovation: ['MOM CAME THROUGH', 'pizza rolls Pog', 'mom is MVP'],
  healed: ['bro is snacking', 'hydrate'],
  death: ['cooked', 'uninstall', 'same time tomorrow?'],
  victory: ['he lost to armor guy', 'refund my sub', 'wait why is he glowing'],
};

export const REVIEWS = [
  ['Cooked. Fried. Air fried.', 'xX_Greg_Xx'],
  ['He was sitting down for most of that.', 'LurkerDave'],
  ['Is he okay? Does he need a snack?', 'HisActualMom'],
  ['Lost to a laundry basket. Unsubscribed.', 'pizza_rat'],
  ['I have seen better swordplay at a buffet.', 'Sir_Types_Alot'],
  ['Zero stars. The kitten was good.', 'KittenOfTheWeek'],
];

export const TIPS = [
  'Orange can be parried. Red wants you to roll.',
  'Lure the gaming chair into a wall for a long opening.',
  'When he kneels, a heavy attack does the most.',
  'A full chat meter means Mom throws pizza rolls, and they heal.',
  'The energy drink shockwave is thin. Roll through it.',
  'The laundry can land on him too.',
  'Bow near him with E. Chat loves it. He does not.',
];
