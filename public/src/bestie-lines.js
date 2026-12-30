// The maid cafe's script. See chud-lines.js for how it works.
import { below, boss, hit, knight, later } from './script-parts.js';

export const CONVERSATIONS = [
  { id: 'death', urgent: true, within: 9, when: (e) => e.type === 'death', lines: [later('maid/oopsie', 'Oopsie woopsie! You died!'), knight('Killed by a headband.')] },
  { id: 'booboo', urgent: true, within: 1, when: (e) => e.type === 'staggered', lines: [later('maid/booboo', 'Owie! I have a boo-boo! Kiss it better!'), knight('No.')] },
  { id: 'loveyou', within: 6, when: (e) => e.type === 'hurt', lines: [boss('bestie/loveyou', "I'm hitting you because I LOVE you.")] },
  { id: 'apron', within: 20, when: (e, w) => hit(e) && below(w, 0.95), lines: [later('maid/apron', 'Nyaa! Not the apron! It is a RENTAL!'), knight('It has your name on it.')] },
  { id: 'speedy', within: 1.5, when: (e) => e.type === 'roll', lines: [later('maid/speedy', 'Uwaaa! So speedy, senpai!'), knight("Don't call me that.")] },
  { id: 'blow', within: 2, when: (e) => e.type === 'healStart', lines: [later('maid/blow', 'Careful, it is hot! Fuu, fuu!')] },
  {
    id: 'ketchup', within: 20, when: (e, w) => hit(e) && below(w, 0.75),
    lines: [later('maid/ketchup', 'Do you want ketchup on your omurice, Master?'), knight('Is it poisoned?'), later('maid/heart', 'I drew you a widdle heart!'), knight('...It is a good heart.')],
  },
  { id: 'uwu', within: 20, when: (e, w) => hit(e) && below(w, 0.4), lines: [later('maid/uwu', 'You made me do this. Uwu mode... ACTIVATED!'), knight('Please deactivate it.')] },
];

export const LINES = {
  attack: { mic: ['Order up, nya!', 'Table for ONE!'], note: ['Magical latte!'], entrance: ['Cleaning time!'], photo: ['Cheki time! Say nyaa!'], fans: ['Flying omurice!', 'Fresh from the kitchen!'], tea: ['Tea time, desu!', 'Say when! ...Too late!'] },
  fanReflect: ['You sent it BACK?!', 'No refunds! OW!'],
  airhorn: ['NYAAA! My sensitive ears!'],
  counter: ['Hidoi! OW!'],
  itemUsed: ['Itadakimasu!'],
  highFive: ['Friendship! So kawaii!'],
  parry: ['Sugoi!', 'Nani?!', 'Ara ara... OW.'],
  hurt: ['Gomen nasai!', 'Oopsie woopsie!', 'Service with a smile!'],
  critical: ['My frills!', 'I just ironed that!'],
  wallSlam: ['Wet floor. Classic.', 'I meant to dust there.'],
  photoFlash: ['Kawaii!', 'One more!', 'Ears up!'],
  divaMode: ['Moe... moe... KYUN!'],
  bowPaid: ['So polite! Ten out of ten, Master!'],
  ovation: ['Omurice, on the house!'],
  victory: ['Come again soon, Master...'],
};

export const CHAT = {
  fanThrow: ['EGG INCOMING', 'the omurice is airborne'],
  fanReflect: ['SENT IT BACK TO THE KITCHEN', 'one star review'],
  teaPour: ['TEA TIME DESU', 'that is NOT how you pour', 'refill?'],
  airhorn: ['the ears went flat', 'management is coming'],
  counter: ['COUNTERED', 'omae wa mou'],
  highFive: ['kawaii teamwork', 'bestie approved'],
  idle: ['uwu', 'UWU', 'who let him cook', 'the werewolf did this??', 'he ironed the apron himself', 'cover charge is 99 btw', 'i am never leaving this cafe', 'the ears are real right', 'mom is watching this one'],
  parry: ['NANI', 'parried the TRAY', 'sent back to the kitchen'],
  hurt: ['service with a smile', 'moe moe OW', 'rip master'],
  staggered: ['he has a boo-boo', 'kiss it better'],
  critical: ['THE FRILLS NOOO', 'not the rental'],
  wallSlam: ['wet floor sign diff', 'dusted himself'],
  photoFlash: ['that is 20 dollars', 'you blinked', 'framing this'],
  enraged: ['UWU MODE', 'IT GOT WORSE', 'moe moe NO'],
  bowPaid: ['manners uwu', 'ten out of ten master'],
  ovation: ['OMURICE', 'free food arc'],
  healed: ['fuu fuu', 'he blew on it for you'],
  death: ['oopsie woopsie', 'killed by a headband'],
  victory: ['KYUN', 'im sobbing', 'five stars', 'he deserves a tip'],
};

export const REVIEWS = [
  ['Died. Five stars. Cute ears.', 'Sir_Types_Alot'], ['Who ironed that? I did.', 'HisActualMom'],
  ['Finally, representation.', 'KittenOfTheWeek'], ['The egg came at me twice.', 'xX_Greg_Xx'],
];
export const TIPS = [
  'Dodge at the last moment, then left click for a counterattack.',
  'Parry an omurice and it flies back at him.',
  'The tea turns like clock hands. Walk the same way round.',
  'Cheki time: stand inside the frame when it flashes.', 'He will never attack you for healing. That would be rude to a guest.',
  'The latte is a thin wave. Roll through it.', 'The tray is orange. Parry it.', 'If his dusting ends at a wall, you get a long opening.',
];
export const WORDS = { drama: 'Moe', diva: 'Moe moe kyun', acts: ['Kawaii', 'Uwu mode'], ovation: 'Omurice!' };
