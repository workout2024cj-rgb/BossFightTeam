// Lord Lark's script. See chud-lines.js for how it works.
import { hit, kj } from './script-parts.js';

const is = (type) => (e) => e.type === type;

export const CONVERSATIONS = [
  { id: 'death', urgent: true, within: 9, when: is('death'), lines: [kj('Back to the village, peasant.')] },
  { id: 'falls', urgent: true, interrupts: true, within: 1, when: is('lordFalls'), lines: [kj("Hey, no! This isn't part of the plan!")] },
  { id: 'climbs', urgent: true, within: 1.5, when: is('lordClimbs'), lines: [kj('Okay, back up I go. Nobody look.')] },
  { id: 'stilts', urgent: true, interrupts: true, within: 2, when: is('stiltsOn'), lines: [kj('Bring me... the STILTS.'), kj("How's the weather down there?")] },
  { id: 'timber', urgent: true, interrupts: true, within: 1, when: is('timber'), lines: [kj('Whoa, whoa, whoa... TIMBER!')] },
  { id: 'reflect', urgent: true, within: 1, when: is('shotReflect'), lines: [kj("Hey! You can't hit those back!")] },
  { id: 'hurt', within: 3, when: is('hurt'), lines: [kj("Some of you may get hurt. I'm fine with that.")] },
  { id: 'face', within: 2, when: (e, w) => hit(e) && !w.boss.stilts, lines: [kj('Not the face! Not the haircut!')] },
];

export const LINES = {
  attack: {
    cannons: ['Fire the cannons!', 'Reload! Reload!', 'Aim for the tall one!'], minions: ['Minions! Get him!', 'You! And you! Earn your soup!'],
    kick: ['Lord Lark KICK!', 'Tiny foot, big boot!'], stomp: ['I can see my house from here!', 'Feel my height!'], sweep: ['Mind the legs!', 'So much LEG!'],
  },
  shotHit: ['My own cannonball?!', 'That was a RENTAL!'],
  wallHit: ['Stop touching my castle!', 'That wall is historic!'],
  minionDeath: ['That was Gary!', 'He had a family! Of minions!', 'Get up, Gary.'],
  swordBounces: ["You can't reach!", 'Lower. LOWER.'],
  parry: ['How rude!', 'Guards! He is parrying!'],
  counter: ['No flying in the castle!'],
  hurt: ['Bow lower.', 'Ha! Peasant.'],
  critical: ['MY TUNIC!', 'Tell my hat I love it!'],
  staggered: ['I meant to do that!'],
  airhorn: ['Is that the royal trumpet?'],
  itemUsed: ['Is that food from OUTSIDE?'],
  highFive: ['No friendship in my castle!'],
  healed: ['That is a tavern drink!'],
  divaMode: ['I feel... TALLER!'],
  bowPaid: ['Finally, some manners!'],
  ovation: ['They love me! ...You?!'],
  strike: ['My minions are not bowling pins!'],
  victory: ['Somebody get me a stool.'],
};

export const CHAT = {
  idle: ['is he standing', 'why is the door that big', 'nice bangs', 'gary deserves a raise', 'the castle is a rental', 'somebody get him a stool', 'he pays us in soup'],
  lordFalls: ['HE FELL', 'timber lite', 'wall 0 lord 0'], lordClimbs: ['look at him go', 'dont look he said', 'little legs'],
  stiltsOn: ['HE GOT TALLER', 'this is legal??', 'finally eye level'], timber: ['TIMBERRRR', 'long way down'],
  shotReflect: ['RETURN TO SENDER', 'nice swing'], wallHit: ['hit the crack', 'that wall is load bearing'],
  minionDeath: ['RIP GARY', 'not gary', 'gary no'], parry: ['clang', 'cleanest parry in the kingdom'],
  hurt: ['ow', 'off to the dungeon', 'peasant moment'], critical: ['THE HAIRCUT', 'huge'], staggered: ['get him', 'NOW NOW NOW'],
  enraged: ['he wants the stilts', 'oh no hes mad'], bowPaid: ['good manners', 'he LOVED that'], ovation: ['the village sends bread', 'freedom bread'],
  healed: ['tavern juice', 'sip'], death: ['back to the village', 'moat inspection'], victory: ['the king is short', 'we are free', 'who gets the castle'],
  counter: ['WHOOSH', 'outta nowhere'], airhorn: ['royal honk'], highFive: ['peasant high five'],
};

export const REVIEWS = [
  ['The castle is very big. He is not.', 'Royal Architect'], ['Five stars. He made me write this.', 'Gary'],
  ['We were promised soup.', 'The minions'], ['I have seen taller bread.', 'Village Baker'],
];
export const TIPS = [
  'Parry a cannonball and it flies straight back at the castle.', 'Hit the cracked wall under his balcony to knock him down.',
  'When he lies there dizzy, use everything you have.', 'Minions go down in one hit. Sorry, Gary.',
  'On stilts he is tall, not stable. Fill the stagger bar.', 'Orange can be parried. Red has to be dodged.',
];
export const WORDS = { crowd: 'Village', drama: 'Ego', diva: 'Royal rage', acts: ['Your Highness', 'Your Highest'], ovation: 'Free bread!' };
