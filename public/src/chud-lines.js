// The script for Christian's fight. `CONVERSATIONS` are spoken with recorded clips;
// everything else is written, so it never pretends to be a recording.

import { below, boss, hit, knight, mom } from './script-parts.js';

// Each is played once per fight. `when` gets every event and the world. `within` is how many
// seconds it may wait for its turn; after that it no longer fits and can come up again.
export const CONVERSATIONS = [
  {
    id: 'supps', interrupts: true, within: 2, when: (e) => e.type === 'callsMom',
    lines: [boss('chud/supps', 'MOM! Grab my Gamer Supps from upstairs! I need it NOW!')],
  },
  {
    id: 'mom', interrupts: true, within: 2, when: (e) => e.type === 'mom', // all of it lasts CONFIG.mom.time
    lines: [
      {
        ...mom('mom/shower', 'CHRISTIAN! Your butt rash cream just arrived!'),
        then: [[3.3, 'You need to get up here and get it RIGHT NOW!'], [5.0, 'Also, take a SHOWER! I can smell you all the way from up here,'], [7.85, 'you stinky little sh-']],
      },
      boss('chud/soap', "Mom! I told you, I can't shower until my Sydney Sweeney bathwater soap arrives!"),
      knight('I can come back later.'),
      { ...boss('chud/sorry', 'Sorry about that. Moms, am I right?'), then: [[2.7, '...'], [4.2, "Yeah, let's get back to fighting."]] },
    ],
  },
  { id: 'death', urgent: true, within: 9, when: (e) => e.type === 'death', lines: [boss('chud/gg', 'GG. Easy. Uninstall, bud.'), knight('Beaten by a man in socks.')] },
  {
    id: 'subway', urgent: true, within: 1, when: (e) => e.type === 'staggered',
    lines: [boss('chud/subway', "If I had Subway Surfers on my monitor, I'd be doing a lot better right now."), knight('Should I wait while you set that up?')],
  },
  {
    id: 'longsword', within: 20, when: (e, world) => hit(e) && below(world, 0.95),
    lines: [boss('chud/longsword', "Um, actually, it's a longsword."), knight("It's a greatsword.")],
  },
  {
    id: 'kittens', within: 2, when: (e) => e.type === 'attack' && e.name === 'bingus',
    lines: [
      { ...boss('chud/kittens', "I'm actually the top Discord mod on the server right now."), then: [[3.6, 'And we have, like, twelve kittens. So you know what? You\'re just, like, a loser.']] },
      knight('Twelve? I count three.'),
    ],
  },
  {
    id: 'pizza', within: 2, when: (e) => e.type === 'wallSlam',
    lines: [knight("There's a pizza on your shirt."), boss('chud/armor', 'This shirt is armor.')],
  },
  {
    id: 'banned', within: 20, when: (e, world) => hit(e) && below(world, 0.6),
    lines: [boss('chud/banned', "Uh, someone ban the guy who just said that I'm a chud in the Discord chat."), knight('That was me. I typed that.')],
  },
  {
    id: 'mother', within: 12, when: (e) => e.type === 'enraged',
    lines: [knight('Your mother let me in.'), boss('chud/church', 'She said you were from the church!')],
  },
  {
    id: 'rolls', within: 4, when: (e, world) => e.type === 'ovation' && world.boss.mom === null,
    lines: [boss('chud/laundry', "MOM! When's the laundry gonna be ready?"), knight('She likes me more.')],
  },
  { id: 'lag', within: 1.5, when: (e) => e.type === 'parry', lines: [boss('chud/lag', 'LAG! That was literally LAG!')] },
  { id: 'casual', within: 2, when: (e) => e.type === 'healStart', lines: [boss('chud/casual', 'Healing? Ha! So casual, bud.')] },
];

export const LINES = {
  attack: { mic: ['Get ratioed, buster!'], note: ['Hydration check!'], entrance: ['Gamer chair, GO!'], bingus: ['Kittens, assemble!'], lag: ['My ping! MY PING!', 'Lag spike!'], cans: ['Energy drinks! ENERGIZE!', 'Try the blue one!'] },
  canBurst: ['That one was sticky.'],
  airhorn: ['MY HEADPHONES!', 'MOM! They have an AIRHORN!'],
  counter: ['That is not in the patch notes!'],
  itemUsed: ['Hey! House rules! No items!'],
  highFive: ['Teaming is BANNABLE!'],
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
  callsMom: ['he said NOW', 'not the mom yell', 'bro has a butler'],
  mom: ['MOM???', 'BUTT RASH CREAM LMAOOO', 'CLIP IT CLIP IT CLIP IT', 'take a shower bro', 'HE IS IN HER BASEMENT'],
  momOver: ['ok where were we', 'the AWKWARD silence', 'fight resumed (sadly)'],
  momLeaves: ['never recovering from this', 'mom diff', 'she is the real boss'],
  lagBlink: ['his wifi', 'BRO IS BUFFERING', 'teleporting on 900 ping'],
  canBurst: ['that is his whole week of sleep', 'carpet: destroyed'],
  airhorn: ['MY EARS', 'AIRHORN DIFF', 'headphone users rip'],
  counter: ['COUNTERED', 'frame perfect??'],
  highFive: ['friendship arc', 'he has nobody to high five :('],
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
  ['Slipped on an energy drink. Unsubscribed.', 'pizza_rat'],
  ['I have seen better swordplay at a buffet.', 'Sir_Types_Alot'],
  ['Zero stars. The kitten was good.', 'KittenOfTheWeek'],
];

export const TIPS = [
  'Items on the floor go in your pocket. Q uses them.',
  'Dodge at the last moment, then left click for a counterattack.',
  'When he lags, watch where the orange circle pops up. That is where he will be.',
  'Spilled energy drink slows you down. Walk around the puddles.',
  'Orange can be parried. Red wants you to roll.',
  'Lure the gaming chair into a wall for a long opening.',
  'When he kneels, a heavy attack does the most.',
  'A full chat meter means Mom throws pizza rolls, and they heal.',
  'The energy drink shockwave is thin. Roll through it.',
  'Bow near him with E. Chat loves it. He does not.',
];
export const WORDS = { drama: 'Aura', diva: 'Aura farming', acts: ['Casual', 'Ranked'], ovation: 'Pizza rolls!' };
