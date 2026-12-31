// Mi-Cuh on his Onewheel. See chud-lines.js for how it works.
import { hit, micah } from './script-parts.js';

const is = (type, name) => (e) => e.type === type && (!name || e.name === name);

export const CONVERSATIONS = [
  { id: 'death', urgent: true, within: 9, when: is('death'), lines: [micah('bought', "Should've bought a Onewheel.")] },
  { id: 'nosedive', urgent: true, interrupts: true, within: 1, when: is('nosedive'), lines: [micah('meant', "I'm good! I meant to do that!")] },
  { id: 'low', urgent: true, within: 1.5, when: is('lowBattery'), lines: [micah('battery', 'Low battery? No, no, no, no, no!')] },
  { id: 'backflip', urgent: true, interrupts: true, within: 1, when: is('backflip'), lines: [micah('backflip', "Everybody back up. I'm doing a backflip.")] },
  { id: 'helmet', urgent: true, within: 1.5, when: is('critical'), lines: [micah('helmet', "I should've worn a helmet.")] },
  { id: 'wheel', within: 8, when: hit, lines: [micah('onewheel', "It's not a skateboard. It's a Onewheel.")] },
  { id: 'saw', within: 4, when: is('hurt'), lines: [micah('nobody', 'Did you see that? Nobody ever sees it.')] },
];

export const LINES = {
  attack: { kickflip: ['Kickflip!'], grind: ['Grind!'], ollie: ['Up, up...', 'Look up!'] },
  charged: ['Try and keep up!'], ollieLand: ['Stuck it.', 'Clean.'],
  parry: ['Hey! Watch the wheel!', 'My trick!'], counter: ['No skitching!'], hurt: ['On your left!'], critical: ['MY BOARD!'], staggered: ['The ground is moving...'],
  airhorn: ['Is that a cop?!'], itemUsed: ['No snacks on the ramp!'], highFive: ['Low five! I am going too fast!'], healed: ['Energy drink? Same.'], divaMode: ['SEND IT!'], bowPaid: ['Respect the wheel.'], ovation: ['Sponsor me!'], victory: ["Oh no. My girlfriend's here."],
};
export const CHAT = {
  idle: ['its a onewheel', 'do a kickflip', 'wheres his helmet', 'mom said no', 'sunset is nice tho', 'he tells everyone about it', 'float life'],
  nosedive: ['NOSEDIVE', 'he ate it', 'classic onewheel'], lowBattery: ['LOW BATTERY', 'keep dodging', '3 percent'], charged: ['nooo he charged'], backflip: ['BACKFLIP', 'no way'], flipLanding: ['HE LANDED IT', 'ok that was sick'], trick: ['sick', 'gnarly'],
  parry: ['denied', 'clean'], hurt: ['on your left', 'run over'], critical: ['HUGE', 'the board!!'], staggered: ['get him'], enraged: ['uh oh', 'backflip time'], bowPaid: ['classy'], ovation: ['free wax'], healed: ['sip'], death: ['outskated', 'try walking'], victory: ['who is that girl', 'uh oh its her'], counter: ['WHOOSH'], airhorn: ['BWAAAP'], highFive: ['nice'],
};
export const REVIEWS = [['He told me about it for an hour.', 'A bench'], ['I am not a skateboard.', 'The Onewheel'], ['No helmet. No comment.', 'His dentist'], ['He landed it once. Once.', 'Traffic cone']];
export const TIPS = ['Every trick drains his battery. At zero he falls on his face.', 'Roll late, right before he reaches you, and his battery drops faster.', 'Sparks stay on the floor. Do not get boxed in.', 'Parry the kickflip to stop him dead.', 'He charges up when he rides around. Stay on him.', 'He can not steer in the air. Watch the red circle.'];
export const WORDS = { crowd: 'Skaters', drama: 'Clout', diva: 'Sending it', acts: ['Warm-up lap', 'Low battery'], ovation: 'Free wax!' };
