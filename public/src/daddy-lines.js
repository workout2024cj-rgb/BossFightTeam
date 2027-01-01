// The final boss. Everybody worships him, and three of them fight for him. See chud-lines.js for how it works.
import { cameron, christian, hit, kj, micahToo } from './script-parts.js';

const is = (type, key) => (e) => e.type === type && (!key || Object.values(e).includes(key));

// Written until they are recorded. The numbers are in the files the four of them were given.
export const CONVERSATIONS = [
  { id: 'death', urgent: true, within: 9, when: is('death'), lines: [cameron('Come back when you can bench me.')] },
  { id: 'home', within: 12, when: (e, w) => w.tick > 50 && w.cam?.act === 1, lines: [cameron('So you beat my boys.'), cameron('Daddy Cameron is home.')] },
  { id: 'abs', within: 2, when: is('absBlock'), lines: [cameron('Go ahead. Hit the abs. I will wait.')] },
  { id: 'boys', urgent: true, interrupts: true, within: 2, when: is('actStart', 2), lines: [cameron('Boys. Assemble.'), christian('The boss called. I am back.'), kj('This time it IS part of the plan!'), micahToo('I brought the wheel!')] },
  { id: 'final', urgent: true, interrupts: true, within: 2, when: is('actStart', 3), lines: [cameron('Enough. Final set.')] },
  { id: 'glaze', within: 10, when: (e, w) => w.cam?.act === 2 && hit(e), lines: [micahToo('He has more abs than I have wheels.'), kj('My castle had walls. His abs ARE walls.')] },
  { id: 'flex', urgent: true, interrupts: true, within: 1, when: is('fullFlex'), lines: [cameron('FULL FLEX!')] },
  { id: 'photo', urgent: true, interrupts: true, within: 2, when: is('posesStart'), lines: [cameron('Everybody pose!')] },
  { id: 'scratched', urgent: true, interrupts: true, within: 2, when: is('finalBow'), lines: [cameron('Impossible. You scratched an ab.')] },
];

export const LINES = {
  attack: { reps: ['One more rep.', 'And again.'], plates: ['Spot these.', 'Light weight.'], deadlift: ['Lift. Drop. Repeat.'], charge: ['Shoulder day.'], aura: ['You may look.'], flexline: ['Look upon the eight pack!'], spotme: ['Spot me.'], fullflex: ['Kneel.'], photo: ['Pose!'] },
  flexCount: ['...'], absBlock: ['That tickled.', 'Cute sword.', 'Is that all?'], guardBreak: ['My plate!'], boyCrash: ['Watch the abs!'], boyUp: ['Good work, boys.'],
  hurt: ['These? I woke up like this.', 'Is that all?'], parry: ['Hm.', 'Not bad.'], counter: ['You are fast. I am famous.'], critical: ['MY ABS!'], staggered: ['Leg day... was yesterday.'],
  airhorn: ['I heard nothing.'], itemUsed: ['Is that protein?'], highFive: ['Form is good.'], healed: ['Hydrate. I respect it.'], divaMode: ['Now you have made me sweat.'], bowPaid: ['Lower.'], ovation: ['They always clap.'], victory: ['You have earned my respect.'],
};
// What the boys say about it
export const OTHERS = {
  christian: { boyUp: ['Round two, buddy!'], boyDown: ['Tell Cameron... I tried.'], boyAttack: ['Watch this, boss!', 'Cameron, did you see that?'], boyThrown: ['Worth it!'], boyCrash: ['Not in front of Cameron!'], cheer: ['The aura...', 'I was his favorite first!'] },
  kj: { boyUp: ['Lord Lark, at your service!'], boyDown: ['This was NOT part of the plan!'], boyAttack: ['Catch this!', 'That was for the abs!'], boyThrown: ['Tell them I am tall!'], boyCrash: ['Go on without me!'], cheer: ['Protect the eight pack!', 'Great tacos!'] },
  micah: { boyUp: ['The boss needs me! Hee-haw!'], boyDown: ['I want to go home.'], boyAttack: ['Coming through!', 'I am helping!'], boyThrown: ['Notice me!'], boyCrash: ['Cameron, they are being mean!'], cheer: ['Was that good, boss?', 'Do I have abs yet?'] },
};
export const CHAT = {
  idle: ['the abs have abs', 'one million viewers', 'CAM-ER-ON', 'is he even trying', 'i counted eight', 'he woke up like that', 'the statue is him'],
  absBlock: ['CLANG', 'hit him from BEHIND', 'the abs said no'], guardBreak: ['GUARD BROKEN', 'now now now'], actOver: ['THERES MORE??', 'he has another bar'], boyCrash: ['FRIENDLY FIRE', 'strike'], boyDown: ['bro is down'], flexCount: ['HIDE', 'get behind someone'], fullFlex: ['THE FLEX'], posesStart: ['EVERYBODY POSE', 'remember the order'], finalBow: ['FINISH HIM', 'HEAVY. NOW.'],
  parry: ['clean', 'on beat'], hurt: ['skill issue', 'do you even lift'], critical: ['NOT THE ABS'], staggered: ['get him'], enraged: ['he is mad'], bowPaid: ['classy'], ovation: ['CAM-ER-ON'], healed: ['protein'], death: ['folded', 'he didnt even sweat'], victory: ['HE DID IT', 'im crying', 'new boss'], counter: ['WHOOSH'], airhorn: ['BWAAAA'], highFive: ['the boys'],
};
export const REVIEWS = [['I counted eight. Then I lost count.', 'Christian'], ['You could grate cheese on those.', 'KJ Lark'], ['The sun isn\'t up yet. That\'s just him.', 'Mi-Cuh'], ['Somebody get this knight a protein shake.', 'Daddy Cameron']];
export const TIPS = ['His abs block everything from the front. Get behind him, or send a plate back.', 'After a big swing even abs need a break. That is your moment.', 'Knock one of the boys into him.', 'When he counts down, hide behind one of the boys.', 'There is always one more rep.', 'You keep the act you reached.'];
export const WORDS = { crowd: 'Temple', drama: 'Pump', diva: 'Full pump', acts: ['', 'Angry'], ovation: 'CAM-ER-ON!' };
