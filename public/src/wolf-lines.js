// The werewolf's script. See chud-lines.js for how it works.
import { below, boss, hit, knight } from './script-parts.js';

export const CONVERSATIONS = [
  { id: 'death', urgent: true, within: 9, when: (e) => e.type === 'death', lines: [boss('wolf/howl', 'AWOOOO!'), knight('I should have brought a leash.')] },
  { id: 'ball', urgent: true, within: 1, when: (e) => e.type === 'ballAppears', lines: [boss('wolf/ball', "Don't you DARE throw that ball.")] },
  { id: 'fetch', urgent: true, within: 1, when: (e) => e.type === 'ballThrown', lines: [knight('Fetch.')] },
  { id: 'whimper', urgent: true, within: 1, when: (e) => e.type === 'staggered', lines: [boss('wolf/whimper', '*whimpers*')] },
  { id: 'goodboy', within: 15, when: (e, w) => hit(e) && below(w, 0.4), lines: [boss('wolf/goodboy', "Who's a good boy? No. Stop. ...Is it me?")] },
];

export const LINES = {
  attack: { mic: ['GRRRR!'], note: ['AWOOOO!'], entrance: ['MAILMAN!'], pounce: ["I'll tear you up!", 'POUNCE!'], dig: ['I smell a BONE!', 'DIG DIG DIG!'], moon: ['The moon! It is so ROUND!'] },
  digErupt: ['SURPRISE!', 'Found you!'],
  airhorn: ['*howls in confusion*', 'LOUD! LOUD NOISE!'],
  counter: ['Hey! No nipping!'],
  itemUsed: ['Are you gonna finish that?'],
  highFive: ['I can do PAW!'],
  parry: ['*confused head tilt*', 'My PAW!', 'Bad knight. BAD.'],
  hurt: ['Bark. I mean, ha!', 'You smell like a vet.'],
  critical: ['YIPE!', 'Not the newspaper!'],
  wallSlam: ['That tree MOVED.', 'Who put a forest here?'],
  ballAppears: ['Is that... a BALL?'],
  ballThrown: ['BALL! BALL! BALL!'],
  ballFetched: ['Best day of my LIFE.', 'I got it! I GOT it!'],
  divaMode: ['ZOOMIES!'],
  bowPaid: ['Is that a play bow?!'],
  ovation: ['STEAK?!'],
  healed: ['Is that a treat?'],
  victory: ['Was I... a good boy?'],
};

export const CHAT = {
  digDown: ['the LAWN', 'he is gone', 'groundskeeper is furious'],
  digErupt: ['WHACK A WOLF', 'hello???'],
  moonRise: ['who turned on the moon', 'spooky lighting budget'],
  airhorn: ['poor ears', 'he thinks its a big dog'],
  counter: ['COUNTERED', 'tail stepped on'],
  highFive: ['he wants a paw shake so bad'],
  idle: ['HE HAS A TAIL', 'is he housebroken', 'who is filming this', 'the hair survived lol', 'can we pet him', 'somebody check if he is chipped', 'full moon arc', 'the tank top stretched'],
  parry: ['bopped on the snoot', 'NO. BAD.', 'parried a werewolf ok'],
  hurt: ['chewed up', 'knight is a squeaky toy', 'L kibble'],
  staggered: ['THE WHIMPER', 'aww', 'rub his belly now'],
  critical: ['rolled up newspaper dmg', 'YIPE'],
  wallSlam: ['tree 1 wolf 0', 'he chased a car once too'],
  ballAppears: ['THE BALL', 'THROW THE BALL', 'knight please'],
  ballThrown: ['LMAOOO', 'he cannot help it'],
  ballFetched: ['best boy', 'look at the tail', 'HIT HIM NOW'],
  enraged: ['zoomies incoming', 'he saw a squirrel'],
  bowPaid: ['PLAY BOW', 'he wants to play'],
  ovation: ['mom sent steak', 'treats Pog'],
  healed: ['sip', 'moon juice'],
  death: ['buried in the yard', 'dog 1 knight 0'],
  victory: ['yes you were buddy', 'im crying', 'why is he sparkling'],
};

export const REVIEWS = [
  ['Two paws up.', 'KittenOfTheWeek'], ['He buried the knight. Literally.', 'LurkerDave'],
  ['Is he eating enough?', 'HisActualMom'], ['Knight tasted like tin.', 'pizza_rat'],
];
export const TIPS = [
  'Dodge at the last moment, then left click for a counterattack.',
  'When he digs, keep moving. The mound stops just before he pops out.',
  'Moonbeams have gaps. Walk with them.',
  'Walk over the tennis ball. Trust me.', 'He tracks you until the pounce circle locks. Then roll.',
  'He pounces three times when he is angry.', 'While he holds the ball, he forgets you exist. Hit him.', 'Roll through the howl, not away from it.',
];
export const WORDS = { drama: 'Moon', diva: 'Zoomies', acts: ['Leashed', 'Off leash'], ovation: 'Steak!' };
