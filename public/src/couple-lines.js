// Mi-Cuh and his girlfriend. She is mad at him. HERS are her speech bubbles, the rest is his.
// When she throws, praises or scolds him, she has the bubble and he answers out loud.
import { girlfriend, hit, micah } from './script-parts.js';

const is = (type, name) => (e) => e.type === type && (!name || e.name === name);

export const CONVERSATIONS = [
  { id: 'death', urgent: true, within: 9, when: is('death'), lines: [girlfriend('Good boy. Now go take a bath.')] },
  { id: 'tangled', urgent: true, interrupts: true, within: 1, when: is('tangled'), lines: [girlfriend("You're wrapping it around the pole. Again."), micah('tangled', "We're tangled, babe. Go left. No, YOUR left!")] },
  { id: 'argue', urgent: true, interrupts: true, within: 1, when: is('argue'), lines: [girlfriend("You forgot our anniversary, didn't you?"), girlfriend('Name one thing I said today. One.')] },
  { id: 'interrupted', urgent: true, interrupts: true, within: 1, when: is('interrupted'), lines: [girlfriend("Excuse me, we're in the middle of something.")] },
  { id: 'good', urgent: true, within: 1, when: is('goodBoy'), lines: [girlfriend("Who's a good boy? You are!"), micah('didgood', 'She said I did good!')] },
  { id: 'treat', within: 3, when: is('goodBoy'), lines: [micah('treat', 'Do I get a treat?'), girlfriend('Aww, you did it! You still stink, though.')] },
  { id: 'purse', urgent: true, within: 0.8, when: is('attack', 'both'), lines: [girlfriend('Hold my purse.')] },
  { id: 'jealous', urgent: true, within: 1.5, when: (e) => e.type === 'jealous' && e.who === 'him', lines: [micah('hither', "Hey! Don't hit her!")] },
  { id: 'smell', within: 9, when: hit, lines: [micah('babe', 'Hey, babe. You look... mad.'), girlfriend('Ew. Why do you smell like a donkey?'), micah('showered', 'I showered yesterday!'), girlfriend('When was that, Micah?'), micah('tuesday', 'Okay. It was Tuesday.')] },
  { id: 'leash', within: 9, when: is('attack', 'leash'), lines: [micah('strap', "It's not a leash. It's a safety strap.")] },
  { id: 'normal', within: 9, when: is('enraged'), lines: [girlfriend('I told my mom you were normal.')] },
];

export const LINES = {
  attack: { both: ['Teamwork!', 'Together, babe!'] },
  coupleCrash: ['Sorry, babe!'],
  parry: ['Babe, they hit me!', 'Ow!'], counter: ['Not in the tux!'], critical: ['MY BACKPACK!'], staggered: ['Babe? Which one are you?'], victory: ['Noooooo!'], bowPaid: ['So polite!'], itemUsed: ['Is there a dessert menu?'], highFive: ['We should do that, babe.'],
};
export const HERS = {
  attack: { fetch: ['Fetch!', 'Go get it!'], leash: ['Come back here!', 'Sit!'], shoes: ['Hold still!', 'These were on SALE!'], both: ['Micah, NOW!'] },
  gfYank: ['Come back here!'], scold: ['Bad! Bad Micah!', 'What was THAT?', 'You stink!', 'Did you even shower?'], goodBoy: ['Good boy!', 'Okay, that one was actually good.'], jealous: ['Hello? I am fighting you too.'],
  parry: ['MICAH!', 'He can do THAT?'], coupleCrash: ['MICAH! My HAIR!'], hurt: ['Good boy!', 'And stay down!'], airhorn: ['I have a headache already.'], healed: ['At least someone drinks water, Micah.'], ovation: ['Clap for ME.'], divaMode: ['Now I am MAD mad.'],
};
export const CHAT = {
  idle: ['shes so mad', 'he does stink', 'nice bow tie', 'is that a toddler leash', 'blink twice micah', 'good boy micah', 'where do you want to eat', 'i dont care you pick'],
  tangled: ['TANGLED', 'the pole wins', 'again??'], coupleCrash: ['INTO HER', 'he is sleeping outside'], argue: ['get the popcorn', 'he forgot the anniversary', 'free hits lol'], interrupted: ['do not interrupt her'], goodBoy: ['GOOD BOY', 'who is a good boy'], scold: ['bad micah', 'oof'], jealous: ['jealous much', 'hit them both'], purseSlam: ['what is IN there'],
  parry: ['clang', 'clean'], hurt: ['fetched', 'purse to the face'], critical: ['HUGE'], staggered: ['get them'], enraged: ['uh oh'], bowPaid: ['manners'], ovation: ['free breadsticks'], healed: ['sip'], death: ['third wheel', 'they had a reservation'], victory: ['his HAIR??', 'wait is he bald'], counter: ['WHOOSH'], airhorn: ['rude'], highFive: ['cute'],
};
export const REVIEWS = [['He is my boyfriend. Unfortunately.', 'Girlfriend'], ['They never picked a restaurant.', 'The waiter'], ['Please stop bending me.', 'Lamp post'], ['He ordered from the kids menu.', 'Table 4']];
export const TIPS = ['Lead them around a lamp post and the leash gets tangled.', 'Orange fist first, red purse second. Or the other way round. Look!', 'Parry him when she throws him and he lands on her.', 'Hit only one of them and the other gets jealous.', 'The leash swings around her. Roll through it as it comes.', 'When she calls him a good boy he gets faster. When he misses, he mopes.'];
export const WORDS = { crowd: 'Diners', drama: 'Tension', diva: 'Big fight', acts: ['The date', 'The argument'], ovation: 'Free breadsticks!' };
