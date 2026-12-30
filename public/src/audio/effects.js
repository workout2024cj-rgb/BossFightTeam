// Which recordings play for each event. The files are in public/assets/sfx/, see CREDITS.md there.
// A layer is [file or list to pick from, volume, speed, delay in seconds]; slower is also deeper.
// `stage` is a name from CONFIG.fights. Only Cameron's show has an audience.

const crowd = (stage, ...layers) => (stage === 'cameron' ? layers : []);
const PUNCHES = ['punch_1', 'punch_2', 'punch_3'];
const BIG_PUNCHES = ['punch_big_1', 'punch_big_2'];
const WHOOSHES = ['whoosh_1', 'whoosh_2', 'whoosh_3'];

const RINGS = {
  cameron: [['whistle', 0.6], ['boom', 0.5]], // his high note
  chud: [['burp', 1.3], ['burp', 0.8, 0.6]],
  alpha: [['thud', 1.1], ['plate_1', 0.7, 0.7], ['boom', 0.6, 1.2]],
  wolf: [['roar', 0.8], ['thud', 0.6, 0.8]],
  bestie: [['splash', 1.1], ['ice', 0.9]],
};
const LANDINGS = {
  cameron: [['soft', 1.2], ['leather', 0.6, 0.8]],
  chud: [['leather', 0.9, 0.8], ['cloth_2', 0.5, 0.8]],
  alpha: [[['plate_1', 'plate_2'], 0.9], ['soft', 0.8]],
  wolf: [['soft', 1.1]],
  bestie: [[['dishes', 'smash'], 0.7], ['splash', 0.4, 1.2]],
};
const LAUNCHES = { cameron: 'skid', chud: 'skid', alpha: 'plate_2', wolf: 'growl', bestie: 'cloth_2' };

export const EFFECTS = {
  // The warning: one bell for a parry, two drums for a dodge
  attack: (e, stage) => {
    if (e.name === 'monologue') return [['gasp', 0.8], ['drum_deep', 0.8, 0.8, 0.3]];
    const warning = e.color === 'orange' ? [['bell', 0.7]] : [['drum', 0.75], ['drum', 0.75, 1, 0.2]];
    return e.name === 'entrance' && stage === 'cameron' ? [...warning, ['trumpet', 0.5, 1, 0.3]] : warning;
  },
  swing: () => [[WHOOSHES, 0.65], [['blade_1', 'blade_2'], 0.3]],
  heavySwing: () => [['whoosh_big', 0.9, 0.85], [['blade_1', 'blade_2'], 0.35, 0.8]],
  fullyCharged: () => [['blade_draw', 0.6, 1.1]],
  bossHit: (e, stage) => [
    ...(e.heavy ? [[BIG_PUNCHES, 1.1], ['blade_1', 0.4, 0.8]] : [[PUNCHES, 0.9], ['blade_2', 0.25]]),
    ...(e.critical ? [['thud', 1.1], ['boom', 0.8], ['clang', 0.4, 0.8], ...crowd(stage, ['gasp', 0.8])] : []),
  ],
  parryStart: () => [['cloth_1', 0.2, 1.3]],
  parry: () => [['clang_bright', 1], ['metal_hit', 0.8], ['clang', 0.8, 1.25], ['punch_big_1', 0.6]],
  lastMomentDodge: () => [['swish', 0.6, 1.3]],
  roll: () => [[['cloth_1', 'cloth_2'], 0.6], ['leather', 0.35, 0.9, 0.18]],
  noStamina: () => [['breath', 0.6]],
  hurt: () => [[['armor_1', 'armor_2'], 0.7], [BIG_PUNCHES, 0.9]],
  death: () => [['punch_big_2', 1, 0.8], ['armor_fall', 1, 1, 0.12], ['armor_2', 0.6, 0.8, 0.5], ['slide_down', 0.6, 0.8, 0.9]],
  healStart: () => [['cork', 0.6], ['gulp', 0.6, 1, 0.22], ['gulp', 0.6, 0.94, 0.62]],
  healed: () => [['chime', 0.45]],
  bossSwing: () => [['whoosh_big', 1, 1.1], [WHOOSHES, 0.6, 0.8]],
  entranceLaunch: (e, stage) => [[LAUNCHES[stage], 0.7], ['whoosh_big', 0.9, 0.7]],
  wallSlam: (e, stage) => [['slam', 1], ['rubble', 0.7], ...crowd(stage, ['laugh', 0.8, 1, 0.3])],
  ring: (e, stage) => RINGS[stage],
  sandbagDrop: () => [['swish', 0.5, 0.7]],
  sandbagLand: (e, stage) => LANDINGS[stage],
  catSpawn: () => [[['meow_1', 'meow_2', 'meow_3'], 0.6, 0.95 + Math.random() * 0.2]],
  catAim: () => [['hiss', 0.45]],
  catLeap: () => [['meow_3', 0.6, 1.25]],
  catDeath: () => [[PUNCHES, 0.5, 1.2], ['meow_1', 0.6, 1.35]],
  staggered: (e, stage) => [['armor_fall', 0.5, 0.7], ['thud', 0.8], ['boing', 0.45], ...crowd(stage, ['laugh', 0.8, 1, 0.3])],
  divaMode: () => [['tambourine', 0.4], ['drum_deep', 0.8, 1, 0.1], ['drum_deep', 0.9, 1.1, 0.35]],
  enraged: (e, stage) => [['thunder', 1], ...(stage === 'wolf' ? [['howl', 0.7]] : [])],
  // In the story the next scene starts talking soon, so its fanfare is short.
  victory: (e, stage) => [
    ['boom', 1.2],
    ...(stage === 'cameron' ? [['trumpet_long', 0.6, 1, 0.7], ['applause', 0.8, 1, 0.5], ['crowd', 0.6, 1, 0.5]] : [['trumpet', 0.6, 1, 0.3]]),
  ],
  monologueInterrupted: () => [['whistle', 0.4, 0.6], ['gasp', 0.7, 1, 0.1], ['laugh', 0.8, 1, 0.5]],
  monologueFinished: () => [['applause', 0.25]],
  outOfLight: () => [['cow', 0.45, 0.8]], // booed, by a cow
  fakeDeath: () => [['gasp', 0.9], ['slide_down', 0.6, 0.8, 0.5]],
  encore: () => [['trumpet', 0.7], ['applause', 0.8, 1, 0.2], ['crowd', 0.6, 1, 0.2]],
  reviveStart: () => [['cloth_2', 0.6, 0.8], ['armor_1', 0.35, 0.9, 0.15]],
  revived: () => [['chime', 0.6], ['armor_2', 0.5], ['breath', 0.6, 1, 0.1]],
  bow: () => [['cloth_2', 0.4, 0.8]],
  bowPaid: (e, stage) => crowd(stage, ['applause', 0.6], ['laugh', 0.6]),
  ovation: (e, stage) => [['chime', 0.4], ...(stage === 'cameron' ? [['applause', 0.9], ['crowd', 0.7]] : [])],
  roseLand: () => [['twig', 0.2]],
  rosePickup: () => [['chime', 0.3, 1.5]],
  photoFlash: () => [['camera', 1]],
  proteinSpilled: () => [['splash', 1], ['bounce', 0.5], ['slide_down', 0.5, 0.9, 0.35]],
  proteinDrunk: () => [['gulp', 0.8], ['gulp', 0.8, 0.95, 0.35], ['gulp', 0.8, 0.9, 0.7], ['burp_small', 0.8, 1, 1.15]],
  pounceLeap: () => [['growl', 0.8], ['whoosh_big', 0.9, 0.9]],
  pounceLand: () => [['thud', 1.2], ['soft', 0.8]],
  ballAppears: () => [['bounce', 1]],
  ballThrown: () => [['whoosh_1', 0.8], ['bounce', 0.35, 1.2, 0.35]],
  ballFetched: () => [['bark_1', 0.8], ['bark_2', 0.7, 1, 0.3], ['bark_1', 0.8, 1.1, 0.6]],
  lagBlink: () => [['click', 0.6, 0.6], ['click', 0.6, 0.6, 0.06], ['click', 0.6, 0.6, 0.12], ['swish', 0.7, 1.6, 0.1]],
  lagSwipe: () => [['whoosh_big', 1, 1.15]],
  canThrow: () => [['whoosh_1', 0.5, 1.2], ['cork', 0.35, 1.2]],
  canBurst: () => [['cork', 0.6, 0.8], ['splash', 0.6, 1.2], ['hiss', 0.3, 1.3]],
  crackSlam: () => [['slam', 1, 0.8], ['plate_1', 0.9], ['plate_2', 0.6, 0.9, 0.12]],
  crackRun: () => [['rubble', 0.8, 1.2]],
  flexPulse: () => [['drum_deep', 1, 0.9], ['boom', 0.4, 1.4]],
  flexHurt: () => [['slide_down', 0.6, 1.1, 0.1], ['boing', 0.4]],
  digDown: () => [['rubble', 0.6, 1.4], ['soft', 0.9]],
  digErupt: () => [['rubble', 0.9], ['punch_big_1', 0.9, 0.8], ['growl', 0.6]],
  moonRise: () => [['howl', 0.6, 1.1], ['chime', 0.35, 0.6]],
  beamPass: () => [['chime', 0.12, 0.8]],
  fanThrow: () => [['leather', 0.7, 1.4], ['whoosh_2', 0.6, 1.3]],
  fanReflect: () => [['whoosh_3', 0.6, 1.4]],
  fanHit: () => [[PUNCHES, 0.9], ['leather', 0.8, 1.2]],
  teaPour: () => [['dishes', 0.6], ['splash', 0.7, 0.9, 0.2]],
  counter: () => [['swish', 0.8, 1.2], ['blade_draw', 0.7, 1.3], ['metal_hit', 0.4]],
  itemAppears: () => [['bounce', 0.5, 1.2], ['chime', 0.25, 1.2]],
  itemTaken: () => [['chime', 0.4, 1.3]],
  itemUsed: (e) => ({ pizza: [['gulp', 0.7], ['burp_small', 0.6, 1.1, 0.4]], preworkout: [['gulp', 0.8], ['gulp', 0.8, 0.9, 0.3]] })[e.kind] ?? [],
  // A trumpet played badly, four times, as is tradition
  airhorn: () => [['trumpet', 0.9, 1.5], ['trumpet', 0.9, 1.5, 0.22], ['trumpet', 0.9, 1.5, 0.4], ['trumpet', 1, 1.5, 0.58]],
  highFive: () => [['clang_bright', 0.6, 1.3], ['punch_1', 0.8, 1.4], ['chime', 0.4, 1.2, 0.1]],

  // Cutscenes and menus
  introSpin: () => [['creak_1', 0.5], ['creak_2', 0.5, 0.9, 0.5], ['creak_1', 0.4, 0.8, 1.2]],
  nameCard: () => [['slam', 0.9, 0.8], ['boom', 1.1]],
  crickets: () => [['crickets', 0.25]],
  door: () => [['door_creak', 0.5], ['door_shut', 0.8, 1, 0.85]],
  rumble: () => [['rumble', 1.1]],
  growPulse: () => [['drum_deep', 1.1, 0.7], ['thud', 0.8, 0.8]],
  clink: () => [['glasses', 0.6]],
  click: () => [['click', 0.5]],
};

// Every file the table can ask for, found by reading it for every stage
export function effectFiles(stages) {
  const events = [{ color: 'orange' }, { color: 'red', name: 'entrance' }, { name: 'monologue' }, { heavy: true, critical: true }];
  const files = new Set();
  for (const effect of Object.values(EFFECTS)) {
    for (const stage of stages) for (const event of events) for (const [file] of effect(event, stage)) [file].flat().forEach((f) => files.add(f));
  }
  return [...files];
}
