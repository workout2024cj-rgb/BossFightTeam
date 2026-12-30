// The Alpha's script. See chud-lines.js for how it works.
import { below, boss, hit, knight } from './script-parts.js';

export const CONVERSATIONS = [
  { id: 'death', urgent: true, within: 9, when: (e) => e.type === 'death', lines: [boss('alpha/stayhard', 'Stay hard, little bro.'), knight('Beaten by pre-workout.')] },
  { id: 'gains', urgent: true, within: 1, when: (e) => e.type === 'staggered', lines: [boss('alpha/gains', "I don't have feelings. I have gains, bud."), knight('Your lip is shaking.')] },
  { id: '3am', within: 20, when: (e, w) => hit(e) && below(w, 0.95), lines: [boss('alpha/3am', 'I wake up at 3 AM, buster.'), knight('Does anyone ask?')] },
  { id: 'roll', within: 1.5, when: (e) => e.type === 'roll', lines: [boss('alpha/roll', "Hey. Alphas don't roll, bro.")] },
  { id: 'betas', within: 2, when: (e) => e.type === 'healStart', lines: [boss('alpha/betas', 'Healing is for betas, bud.')] },
  { id: 'routine', within: 20, when: (e, w) => hit(e) && below(w, 0.65), lines: [boss('alpha/routine', "What's your morning routine?"), knight('Regret.')] },
  { id: 'warmup', within: 10, when: (e) => e.type === 'enraged', lines: [boss('alpha/warmup', 'That was a warm-up set.')] },
];

export const LINES = {
  attack: { mic: ['Curl THIS.'], entrance: ['Yo, spot me, bro!'], sandbags: ['RE-RACK!'], protein: ['PROTEIN!'], slam: ['LEG DAY!', 'PERSONAL RECORD!', 'DEADLIFT!'], flex: ['Behold. The peak.', 'Free show, bro.'] },
  flexHurt: ['You did not even LOOK!', 'It is LEAN mass!', 'Fine. Bad lighting.'],
  airhorn: ['Bro! I was mid-SET!'],
  counter: ['Fast twitch fibers?!'],
  itemUsed: ['Is that MY pre-workout?'],
  highFive: ['...Can I get one?'],
  parry: ['My form was OFF.', 'That was a rest day.', 'Bro. My WRIST.'],
  hurt: ['One more rep.', 'Light weight, baby!', 'You skipped blocking day.'],
  critical: ['MY LATS!', 'Not the tank top!'],
  wallSlam: ['The wall needed a spotter.', 'New wall PR!'],
  proteinSpilled: ['That was TWO SCOOPS!', 'Do you know what whey COSTS?'],
  proteinDrunk: ['Chalky. Perfect.'],
  divaMode: ['The pump is HERE.'],
  bowPaid: ['Never bow. NEVER bow.'],
  ovation: ['Hey! Those are my macros!'],
  victory: ['Why is my back... itchy?'],
};

export const CHAT = {
  flexPulse: ['he is flexing at a knight', 'the oil budget', 'mirror check'],
  flexHurt: ['HIS CONFIDENCE', 'emotional damage', 'natty pride gone'],
  crackSlam: ['drop the weight why dont you', 'gym owner is typing'],
  airhorn: ['wrong kind of hype', 'spotter jumpscare'],
  counter: ['COUNTERED', 'cardio pays off'],
  highFive: ['gym bros', 'someone high five HIM'],
  idle: ['wait where are we', 'he moved the stream to a gym', 'does he have a membership', 'that mirror has seen things', 'form check pls', 'he said buster', 'who is spotting him', 'he is lifting the 5s'],
  parry: ['PARRIED THE DUMBBELL', 'gains cancelled', 'W knight'],
  hurt: ['light weight baby', 'knight skipped arm day', 'L cardio'],
  staggered: ['his lip is shaking', 'alpha down', 'is he crying or sweating'],
  critical: ['THAT WAS THE GOOD TANK TOP', 'ohhhhh'],
  wallSlam: ['wall diff', 'did not re-rack'],
  proteinSpilled: ['THE WHEY', 'that is $4 of powder', 'cleanup on leg press'],
  proteinDrunk: ['he chugged it', 'STOP HIM DRINKING'],
  enraged: ['his neck disappeared', 'WARM UP SET???'],
  bowPaid: ['the disrespect', 'bow = +1 rep'],
  ovation: ['protein bars Pog', 'free macros'],
  healed: ['beta potion', 'electrolytes'],
  death: ['cooked at 165 degrees', 'rest day'],
  victory: ['why is he growling', 'sir your BACK'],
};

export const REVIEWS = [
  ['Great workout. For him.', 'BigToeTony'], ['He counted that as cardio.', 'LurkerDave'],
  ['Sweetie, did you stretch?', 'HisActualMom'], ['Knight has no glutes. Sad.', 'pizza_rat'],
];
export const TIPS = [
  'Dodge at the last moment, then left click for a counterattack.',
  'Deadlift cracks run in lanes. Stand between them, then watch the second set.',
  'Parry his flex. It really hurts his feelings.',
  'When he drinks his protein, hit him. He drops it.', 'If he finishes the shake, he heals. Do not let him.',
  'Make him charge a wall. The wall always wins.', 'Falling plates can land on him too.',
];
export const WORDS = { drama: 'Pump', diva: 'Mega pump', acts: ['Warm-up', 'Max reps'], ovation: 'Protein bars!' };
