// The donkey's script. See chud-lines.js for how it works. What he shouts is in config.js, under `shouts`.
import { hit, micah } from './script-parts.js';

const is = (type, name) => (e) => e.type === type && (!name || e.name === name);

export const CONVERSATIONS = [
  { id: 'death', urgent: true, within: 9, when: is('death'), lines: [micah('lost', 'You just lost to a donkey.')] },
  { id: 'stuck', urgent: true, interrupts: true, within: 1, when: is('barnStuck'), lines: [micah('stuck', "I'm stuck. This is not my barn.")] },
  { id: 'sit', urgent: true, within: 1, when: is('attack', 'sit'), lines: [micah('nope', 'Nope. Not moving.')] },
  { id: 'carrot', urgent: true, interrupts: true, within: 1, when: is('carrotThrown'), lines: [micah('carrot', 'Is that a carrot?')] },
  { id: 'behind', urgent: true, within: 1, when: is('attack', 'backkick'), lines: [micah('behind', "Don't stand behind me. Seriously.")] },
  { id: 'before', within: 8, when: hit, lines: [micah('donkey', "What? You've never seen a donkey before?"), micah('micuh', "It's pronounced Mi-CUH.")] },
  { id: 'bite', within: 3, when: is('enraged'), lines: [micah('bite', "I'll bite you. I've done it before.")] },
];

export const LINES = {
  attack: { backkick: ['Behind me? Bad idea!', 'Kick time!'], stampede: ['Coming through!', 'No brakes!'], heehaw: ['Hee...', 'Listen to this one.'], bales: ['Hay! Get it?', 'Hay there!'], sit: ['I live here now.', 'My legs are off duty.'] },
  haw: ['HAW!', 'HEE-HAW!'],
  blocked: ['Did you knock?', 'Not even close.', 'Try the back door.'],
  carrotEaten: ['Worth it.', 'Mmm. Organic.'], kickedAway: ['WHEEE!'], miShotHit: ['My own breakfast?!'],
  parry: ['Watch the hooves!', 'Rude!'], counter: ['Where did you come from?!'], hurt: ['Donkey one, you zero.', 'That is what the back is for.'],
  critical: ['MY GOOD EAR!'], staggered: ['Everything smells like hay...'], airhorn: ['That is not even a real hee-haw.'], itemUsed: ['Is that a sugar cube?'],
  highFive: ['I only do high hooves.'], healed: ['Hey, share that!'], divaMode: ['I am ALL ears!'], bowPaid: ['Finally. Respect.'], ovation: ['Do they have carrots?'], victory: ['Okay. Time to stand on two legs.'],
};

export const CHAT = {
  idle: ['is that a donkey', 'why does he have curls', 'nice chain', 'someone feed him', 'i can smell this stream', 'its pronounced mi-cuh', 'his eyebrows tho'],
  barnStuck: ['HES STUCK', 'free hits free hits', 'barn 1 donkey 0'], blocked: ['go behind him', 'he said nope'], carrotThrown: ['CARROT', 'get the carrot'], carrotEaten: ['nom', 'hes so happy'],
  haw: ['HAW', 'my ears', 'HEE HAW'], kickedAway: ['YEET THE DONKEY', 'bye'], miReflect: ['return to sender', 'HAY'], parry: ['clang', 'clean'], hurt: ['kicked', 'hoof to the face'], critical: ['HUGE'], staggered: ['get him', 'NOW NOW'],
  enraged: ['mad donkey', 'uh oh'], bowPaid: ['manners', 'he liked that'], ovation: ['sugar cubes incoming'], healed: ['sip'], death: ['lost to a donkey', 'never live this down'], victory: ['HES STANDING UP', 'wait what'], counter: ['WHOOSH'], airhorn: ['honk vs hee haw'], highFive: ['hoof five'],
};
export const REVIEWS = [['He is not a horse. I asked.', 'A horse'], ['Smells accurate.', 'A farmer'], ['He ate my carrot and my hat.', 'Snowman'], ['Kicked me twice. Four stars.', 'The barn']];
export const TIPS = ['When his ears go back, he is about to kick.', 'Make him charge into the barn wall and he gets stuck.', 'Hee, hee, HAW. Roll on the HAW, not on the hee.', 'When he sits, hit him from behind or walk over the carrot.', 'Parry a hay bale and he gets it back.', 'Orange can be parried. Red has to be dodged.'];
export const WORDS = { crowd: 'Farm', drama: 'Stubborn', diva: 'Full donkey', acts: ['Hee', 'Haw'], ovation: 'Free carrots!' };
