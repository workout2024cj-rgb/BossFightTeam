// The best friend's script. See chud-lines.js for how it works.
import { below, boss, hit, knight } from './script-parts.js';

export const CONVERSATIONS = [
  { id: 'death', urgent: true, within: 9, when: (e) => e.type === 'death', lines: [boss('bestie/again', "Oh, babe, no. We'll try again."), knight('Killed with kindness.')] },
  { id: 'loveyou', within: 6, when: (e) => e.type === 'hurt', lines: [boss('bestie/loveyou', "I'm hitting you because I LOVE you.")] },
  { id: 'castle', within: 20, when: (e, w) => hit(e) && below(w, 0.95), lines: [boss('bestie/castle', 'Who let you leave the castle in that?'), knight("It's armor.")] },
  { id: 'athletic', within: 1.5, when: (e) => e.type === 'roll', lines: [{ ...boss('bestie/athletic', 'Not the dodge roll! Okay, athletic!'), then: [[2.4, 'I see you. Slay.']] }] },
  { id: 'hydrate', within: 2, when: (e) => e.type === 'healStart', lines: [boss('bestie/hydrate', 'Healing? Good. You better hydrate too, babe.')] },
  {
    id: 'foryou', within: 20, when: (e, w) => hit(e) && below(w, 0.75),
    lines: [boss('bestie/foryou', 'Babe, when did you last do something for YOU?'), knight('I killed a guy in a basement.'), boss('bestie/feel', 'And how did that make you FEEL?'), knight('Damp.')],
  },
  { id: 'address', within: 20, when: (e, w) => hit(e) && below(w, 0.4), lines: [boss('bestie/address', "Drop your ex's address. I have time."), knight("She's a dragon.")] },
];

export const LINES = {
  attack: { mic: ['Tote bag!', 'It was a GIFT with purchase!'], note: ['ICED COFFEE!'], entrance: ['And... SLAY.'], photo: ['Group photo! Everybody in!'], fans: ['Fan service!', 'And they come BACK!'], tea: ['Okay so, the TEA...', 'You did not hear this from me.'] },
  fanReflect: ['Oh, she RETURNED it!', 'Give me my fan b- OW.'],
  airhorn: ['Who invited the DJ?!'],
  counter: ['Love that for you! OW!'],
  itemUsed: ['Snacks! Self-care!'],
  highFive: ['Healthy friendships! I am CRYING.'],
  parry: ['Okay, REFLEXES!', 'Yes! Set that boundary!', 'So proud. Also, ow.'],
  hurt: ['That was tough love!', 'Growth hurts, babe.', 'I say this with love.'],
  critical: ['Okay, POWER!', 'You are HEALING!'],
  wallSlam: ['The runway ended.', 'I meant to pose there.'],
  photoFlash: ['Cute!', 'One more!', 'Work with me!'],
  divaMode: ['Main character moment.'],
  bowPaid: ['Manners?! I am OBSESSED.'],
  ovation: ['Avocado toast, on ME!'],
  victory: ["I'm so proud of you."],
};

export const CHAT = {
  fanThrow: ['boomerang but make it fashion', 'clack clack'],
  fanReflect: ['RETURN TO SENDER', 'clapped back literally'],
  teaPour: ['spill it', 'the tea is SCALDING', 'who is Jessica'],
  airhorn: ['brunch is ruined', 'IBIZA'],
  counter: ['COUNTERED', 'she is quick'],
  highFive: ['bestie approved', 'this is so healthy'],
  idle: ['ok this one is nice', 'I want a friend like that', 'the outfit is a serve', 'who is paying for brunch', 'he moisturizes', 'the glow up is real', 'is the knight ok emotionally', 'love this for them'],
  parry: ['boundaries!!', 'she ate', 'parried the tote'],
  hurt: ['killed with compliments', 'that was tough love', 'babe get up'],
  staggered: ['give him a sec', 'happy tears'],
  critical: ['CHARACTER GROWTH', 'therapy is working'],
  wallSlam: ['still served', 'runway diff'],
  photoFlash: ['tag me', 'you blinked', 'print this one'],
  enraged: ['MAIN CHARACTER MODE', 'he took off the earring'],
  bowPaid: ['manners slay', 'iconic'],
  ovation: ['AVOCADO TOAST', 'brunch arc'],
  healed: ['hydration queen', 'he said hydrate'],
  death: ['we will try again', 'text me when you respawn'],
  victory: ['BRUNCH', 'im sobbing', 'he deserved better and so do you'],
};

export const REVIEWS = [
  ['Lost, but felt supported.', 'Sir_Types_Alot'], ['That is my boy!', 'HisActualMom'],
  ['The knight blinked in every photo.', 'KittenOfTheWeek'], ['Hydrate. Then try again.', 'xX_Greg_Xx'],
];
export const TIPS = [
  'Dodge at the last moment, then left click for a counterattack.',
  'Parry a fan and it flies back at him.',
  'The tea turns like clock hands. Walk the same way round.',
  'Group photo: stand inside the frame when it flashes.', 'He will never attack you for healing. He is supportive.',
  'Iced coffee is a thin wave. Roll through it.', 'The tote bag is orange. Parry it.', 'If his runway ends at a wall, you get a long opening.',
];
export const WORDS = { drama: 'Slay', diva: 'Main character', acts: ['Brunch', 'Bottomless'], ovation: 'Avocado toast!' };
