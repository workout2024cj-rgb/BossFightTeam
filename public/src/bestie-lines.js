// The best friend's script, in a maid cafe. See chud-lines.js for how it works.
import { below, boss, hit } from './script-parts.js';

export const CONVERSATIONS = [
  { id: 'death', urgent: true, within: 9, when: (e) => e.type === 'death', lines: [boss('maid/closed', "Kitchen's closed, buddy.")] },
  { id: 'paid', urgent: true, within: 1, when: (e) => e.type === 'staggered', lines: [boss('maid/paid', "I don't get paid enough for this.")] },
  { id: 'loveyou', within: 6, when: (e) => e.type === 'hurt', lines: [boss('bestie/loveyou', "I'm hitting you because I LOVE you.")] },
  { id: 'college', within: 20, when: (e, w) => hit(e) && below(w, 0.95), lines: [boss('maid/college', 'I went to college for this.')] },
  { id: 'mopped', within: 1.5, when: (e) => e.type === 'roll', lines: [boss('maid/mopped', 'Hey! I just mopped!')] },
  { id: 'refills', within: 2, when: (e) => e.type === 'healStart', lines: [boss('maid/refills', 'We charge for refills.')] },
  { id: 'tip', within: 2, when: (e) => e.type === 'parry', lines: [boss('maid/tip', 'This is coming out of your tip.')] },
  { id: 'wall', within: 2, when: (e) => e.type === 'wallSlam', lines: [boss('maid/wall', 'Who put a wall there?')] },
  { id: 'dessert', within: 20, when: (e, w) => hit(e) && below(w, 0.75), lines: [boss('maid/dessert', 'Do you want to see the dessert menu?')] },
  { id: 'clock', within: 20, when: (e, w) => hit(e) && below(w, 0.4), lines: [boss('maid/clock', "Okay, NOW I'm off the clock.")] },
];

export const LINES = {
  attack: { mic: ['Order up!'], note: ['Hot coffee, behind you!'], entrance: ['Table for one!'], photo: ['Group photo! Everybody in!'], fans: ['Who had the omelette?'], tea: ['Okay so, the TEA...', 'Say when. Too late!'] },
  fanReflect: ['You sent it BACK?!', 'No refunds! OW!'],
  airhorn: ['Who invited the DJ?!'],
  counter: ['Love that for you! OW!'],
  itemUsed: ['Snacks! Self-care!'],
  highFive: ['Healthy friendships! I am CRYING.'],
  parry: ['Okay, REFLEXES!', 'Hey, I just polished that!', 'So proud. Also, ow.'],
  hurt: ['That was tough love!', 'Service with a smile!', 'I say this with love.'],
  critical: ['My frills!', 'I just ironed that!'],
  wallSlam: ['Wet floor. Classic.', 'I meant to dust there.'],
  photoFlash: ['Cute!', 'One more!', 'Work with me!'],
  divaMode: ['Employee of the MONTH.'],
  bowPaid: ['Manners?! I am OBSESSED.'],
  ovation: ['Omurice, on the house!'],
  victory: ['Thanks for dining with us.'],
};

export const CHAT = {
  fanThrow: ['EGG INCOMING', 'the omurice is airborne'],
  fanReflect: ['SENT IT BACK TO THE KITCHEN', 'one star review'],
  teaPour: ['TEA TIME', 'that is NOT how you pour', 'refill?'],
  airhorn: ['the ears went flat', 'management is coming'],
  counter: ['COUNTERED', 'he is quick'],
  highFive: ['bestie approved'],
  idle: ['who let him cook', 'the werewolf did this??', 'he ironed the apron himself', 'cover charge is 99 btw', 'i am never leaving this cafe', 'the ears are real right', 'mom is watching this one'],
  parry: ['parried the TRAY', 'sent back to the kitchen'],
  hurt: ['service with a smile', 'tough love', 'rip'],
  staggered: ['give him a sec', 'who is watching table four'],
  critical: ['THE FRILLS NOOO', 'not the rental'],
  wallSlam: ['wet floor sign diff', 'dusted himself'],
  photoFlash: ['that is 20 dollars', 'you blinked', 'framing this'],
  enraged: ['HE TOOK OFF THE NAME TAG', 'IT GOT WORSE', 'lunch rush mode'],
  bowPaid: ['manners slay', 'ten out of ten'],
  ovation: ['OMURICE', 'free food arc'],
  healed: ['he said hydrate', 'free refill'],
  death: ['we will try again', 'killed by a man in a headband'],
  victory: ['SLAY', 'im sobbing', 'five stars', 'he deserves a tip'],
};

export const REVIEWS = [
  ['Died. Five stars. Cute ears.', 'Sir_Types_Alot'], ['Who ironed that? I did.', 'HisActualMom'],
  ['Finally, representation.', 'KittenOfTheWeek'], ['The egg came at me twice.', 'xX_Greg_Xx'],
];
export const TIPS = [
  'Dodge at the last moment, then left click for a counterattack.',
  'Parry an omurice and it flies back at him.',
  'The tea turns like clock hands. Walk the same way round.',
  'Group photo: stand inside the frame when it flashes.', 'He will never attack you for healing. That would be rude to a guest.',
  'The latte is a thin wave. Roll through it.', 'The tray is orange. Parry it.', 'If his dusting ends at a wall, you get a long opening.',
];
export const WORDS = { drama: 'Slay', diva: 'Employee of the month', acts: ['Table service', 'Off the clock'], ovation: 'Omurice!' };
