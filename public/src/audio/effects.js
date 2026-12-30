// Which recordings play for each event. The files are in public/assets/sfx/, see CREDITS.md there.
// A layer is [file or list to pick from, volume, speed, delay in seconds, in tune]; slower is also deeper.
// `stage` is a name from CONFIG.fights.

const PUNCHES = ['punch_1', 'punch_2', 'punch_3'];
const BIG_PUNCHES = ['punch_big_1', 'punch_big_2'];
const WHOOSHES = ['whoosh_1', 'whoosh_2', 'whoosh_3'];

const RINGS = {
  chud: [['burp', 1.3], ['burp', 0.8, 0.6]],
  alpha: [['thud', 1.1], ['plate_1', 0.7, 0.7], ['boom', 0.6, 1.2]],
  wolf: [['roar', 0.8], ['thud', 0.6, 0.8]],
  bestie: [['splash', 1.1], ['ice', 0.9]],
  lord: [['wood_crack', 1], ['thud', 1]],
  juggler: [['drum_deep', 1.1]],
  seal: [['soft', 1.1], ['thud', 0.9]],
};
const LANDINGS = {
  chud: [['leather', 0.9, 0.8], ['cloth_2', 0.5, 0.8]],
  alpha: [[['plate_1', 'plate_2'], 0.9], ['soft', 0.8]],
  wolf: [['soft', 1.1]],
  bestie: [[['dishes', 'smash'], 0.7], ['splash', 0.4, 1.2]],
  lord: [], juggler: [], seal: [], // nothing falls on them
};
const LAUNCHES = { chud: 'skid', alpha: 'plate_2', wolf: 'growl', bestie: 'cloth_2', lord: 'skid', juggler: 'skid', seal: 'skid' };
const BALLS = ['pop_1', 'pop_2'];
const GEL = ['squish_1', 'squish_2'];
// C major, one key each
const SCALE = [0, 2, 4, 5, 7, 9, 11, 12].map((step) => 2 ** (step / 12));
const piano = (index = 0, volume = 0.8, delay = 0) => ['piano', volume, SCALE[index % 8], delay, true];

export const EFFECTS = {
  // The warning: one bell for a parry, two drums for a dodge
  attack: (e) => (e.color === 'orange' ? [['bell', 0.7]] : [['drum', 0.75], ['drum', 0.75, 1, 0.2]]),
  swing: () => [[WHOOSHES, 0.65], [['blade_1', 'blade_2'], 0.3]],
  heavySwing: () => [['whoosh_big', 0.9, 0.85], [['blade_1', 'blade_2'], 0.35, 0.8]],
  fullyCharged: () => [['blade_draw', 0.6, 1.1]],
  mom: () => [['skid', 1.3, 1.5], ['door_creak', 1.1, 1, 0.1]],
  momLeaves: () => [['door_shut', 1.5], ['slam', 0.5]],
  slowStart: () => [['whoosh_big', 1.1, 0.5], ['drum_deep', 1, 0.6], ['swish', 0.6, 0.5, 0.05]],
  cut: (e) => [[WHOOSHES, 0.7, 1.2 + (e.index ?? 0) * 0.12], ['blade_1', 0.5, 1.2 + (e.index ?? 0) * 0.15]],
  rushFinish: () => [['boom', 1.2], ['slam', 0.9], ['clang', 0.7, 0.75], ['whoosh_big', 0.8, 1.5, 0.1]],
  rankUp: (e) => (e.rank > 1 ? [['chime', 0.25 + e.rank * 0.06, 0.8 + e.rank * 0.18]] : []),
  bossHit: (e) => [
    ...(e.onBeat ? [['tambourine', 0.45, 1.3], ['drum', 0.5, 1.2]] : []),
    ...(e.heavy ? [[BIG_PUNCHES, 1.1], ['blade_1', 0.4, 0.8]] : [[PUNCHES, 0.9], ['blade_2', 0.25]]),
    ...(e.critical ? [['thud', 1.1], ['boom', 0.8], ['clang', 0.4, 0.8]] : []),
  ],
  parryStart: () => [['cloth_1', 0.2, 1.3]],
  parry: (e, stage, streak = 0) => [['clang_bright', 1, 1 + streak * 0.09], ['metal_hit', 0.8], ['clang', 0.8, 1.25 + streak * 0.11], ['punch_big_1', 0.6]],
  lastMomentDodge: () => [['swish', 0.6, 1.3]],
  roll: () => [[['cloth_1', 'cloth_2'], 0.6], ['leather', 0.35, 0.9, 0.18]],
  noStamina: () => [['breath', 0.6]],
  hurt: () => [[['armor_1', 'armor_2'], 0.7], [BIG_PUNCHES, 0.9]],
  death: () => [['punch_big_2', 1, 0.8], ['armor_fall', 1, 1, 0.12], ['armor_2', 0.6, 0.8, 0.5], ['slide_down', 0.6, 0.8, 0.9]],
  healStart: () => [['cork', 0.6], ['gulp', 0.6, 1, 0.22], ['gulp', 0.6, 0.94, 0.62]],
  healed: () => [['chime', 0.45]],
  bossSwing: () => [['whoosh_big', 1, 1.1], [WHOOSHES, 0.6, 0.8]],
  entranceLaunch: (e, stage) => [[LAUNCHES[stage], 0.7], ['whoosh_big', 0.9, 0.7]],
  wallSlam: () => [['slam', 1], ['rubble', 0.7]],
  ring: (e, stage) => RINGS[stage],
  sandbagDrop: () => [['swish', 0.5, 0.7]],
  sandbagLand: (e, stage) => LANDINGS[stage],
  catSpawn: () => [[['meow_1', 'meow_2', 'meow_3'], 0.6, 0.95 + Math.random() * 0.2]],
  catAim: () => [['hiss', 0.45]],
  catLeap: () => [['meow_3', 0.6, 1.25]],
  catDeath: () => [[PUNCHES, 0.5, 1.2], ['meow_1', 0.6, 1.35]],
  staggered: () => [['armor_fall', 0.5, 0.7], ['thud', 0.8], ['boing', 0.45]],
  divaMode: () => [['tambourine', 0.4], ['drum_deep', 0.8, 1, 0.1], ['drum_deep', 0.9, 1.1, 0.35]],
  enraged: (e, stage) => [['thunder', 1], ...(stage === 'wolf' ? [['howl', 0.7]] : [])],
  // The next scene starts talking soon, so the fanfare is short.
  victory: () => [['boom', 1.2], ['trumpet', 0.6, 1, 0.3]],
  reviveStart: () => [['cloth_2', 0.6, 0.8], ['armor_1', 0.35, 0.9, 0.15]],
  revived: () => [['chime', 0.6], ['armor_2', 0.5], ['breath', 0.6, 1, 0.1]],
  bow: () => [['cloth_2', 0.4, 0.8]],
  bowPaid: () => [['applause', 0.4]],
  ovation: () => [['chime', 0.4]],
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

  // KJ Lark
  cannonFire: () => [['cannon', 1.1], ['boom', 0.9, 1.2]],
  cannonLand: ({ kind }) => {
    if (kind === 'cannonball') return [['blast', 0.6, 1.2], ['rubble', 0.5]];
    return kind === 'gel' ? [[GEL, 0.35, 1.2]] : [[BALLS, 0.4, 0.9]];
  },
  ballBat: () => [[PUNCHES, 0.6, 1.2], [BALLS, 0.4]],
  encore: () => [['trumpet', 0.7], ['applause', 0.8, 1, 0.2]],
  strike: () => [['bonk', 1], ['wood_crack', 0.8, 1.3], ['applause', 0.5, 1, 0.2]],
  minionTrip: () => [['bonk', 0.5, 1.4], ['armor_fall', 0.4, 1.5]],
  sharkGulp: () => [['squish_2', 1, 0.7], ['ice', 0.5, 0.8]],
  sharkWhack: () => [['slap', 1], ['squish_1', 0.7]],
  sharkHit: () => [['bonk', 1], ['splash', 0.8], [PUNCHES, 0.8]],
  shotReflect: () => [['whoosh_3', 0.7, 1.3], ['spring', 0.4, 1.2]],
  shotHit: (e, stage) => (stage === 'lord' ? [['blast', 0.8], ['bonk', 0.9]] : [['bonk', 1.1], [BALLS, 0.6]]),
  wallHit: (e) => (e.broken ? [['blast', 1], ['rubble', 1.1], ['slam', 0.8]] : [['rubble', 0.7, 1.2], ['thud', 0.7]]),
  lordFalls: () => [['slide_down', 0.8]],
  lordLands: () => [['thud', 1.2], ['armor_fall', 0.5, 1.3], ['bonk', 0.8, 0.9, 0.1]],
  lordClimbs: () => [['cloth_1', 0.6], ['twig', 0.5, 1, 0.25], ['cloth_2', 0.6, 1.1, 0.5]],
  minionSpawn: () => [['creak_2', 0.4, 1.3], ['armor_1', 0.35, 1.4]],
  minionAim: () => [['blade_draw', 0.4, 1.5]],
  minionStab: () => [['whoosh_1', 0.5, 1.5]],
  minionDeath: () => [[PUNCHES, 0.6, 1.3], ['armor_fall', 0.4, 1.6]],
  stiltsOn: () => [['wood_crack', 0.7, 1.2], ['creak_1', 0.7], ['trumpet', 0.5, 1.2, 0.5]],
  stiltStomp: () => [['wood_crack', 1], ['thud', 1.1]],
  timber: () => [['creak_1', 0.8, 0.7], ['wood_crack', 1.2, 0.8, 0.3], ['slide_down', 0.6, 1, 0.3], ['slam', 1, 1, 1.1]],
  spotlight: () => [['light_on', 1.1], ['drumroll', 0.6, 1, 0.3]],
  ballThrow: () => [['whoosh_2', 0.6, 1.3], [BALLS, 0.5]],
  ballBounce: () => [[['bounce', 'pop_1'], 0.4, 1.1]],
  rideLaunch: () => [['drumroll', 0.5], ['clown_horn', 0.7]],
  pinLand: () => [['wood_crack', 0.6, 1.4], ['hiss', 0.4, 0.8]],
  sleighBells: () => [0, 0.27, 0.54, 0.81, 1.08].map((at) => ['tambourine', 0.4, 1.6, at]),
  pianoNote: (e) => [piano(e.index)],
  keyStrike: (e) => [piano(e.index, 0.6), ['thud', 0.4, 1.4]],
  rifleFire: () => [['spray', 0.7, 1.4], ['pop_1', 0.8, 0.8]],
  grenadeThrow: () => [['click', 0.6], ['whoosh_1', 0.6]],
  grenadeBounce: () => [['metal_hit', 0.25, 1.4]],
  grenadeBurst: () => [['blast', 0.9], [GEL, 0.8, 0.8]],
  sharkGo: () => [['wave', 0.8], ['drum_deep', 0.9], ['drum_deep', 0.9, 1.06, 0.25]],
  sharkLaunch: () => [['roar', 0.7, 1.3], ['splash', 1], ['whoosh_big', 0.9]],
  sharkFlop: () => [['slap', 0.9], [GEL, 0.7, 0.7], ['slap', 0.7, 1.1, 0.22]],
  sharkGone: () => [['splash', 0.7]],
  blasterAppears: () => [['bounce', 0.6], ['chime', 0.3]],
  blasterTaken: () => [['click', 0.8, 0.8], ['metal_hit', 0.3, 1.3], ['chime', 0.4, 1.3]],
  gelFire: () => [['pop_2', 0.8, 1.2], ['spray', 0.35, 1.8]],
  gelHit: () => [[GEL, 0.8]],
  gelEmpty: () => [['click', 0.6], ['click', 0.5, 1, 0.1]],
  swordBounces: () => [['clang', 0.6, 1.3], ['spring', 0.4]],

  // Cutscenes and menus
  nightWind: () => [['wind', 0.8]],
  seagulls: () => [['wave', 0.5], ['seagull', 0.4], ['seagull', 0.3, 1.2, 1.1]],
  clippers: () => [['clippers', 0.8], ['clippers', 0.8, 0.95, 1.5], ['clippers', 0.7, 1.05, 3]],
  thud: () => [['thud', 1]],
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
  const events = [{ color: 'orange' }, { color: 'red' }, { heavy: true, critical: true }];
  const files = new Set();
  for (const effect of Object.values(EFFECTS)) {
    for (const stage of stages) for (const event of events) for (const [file] of effect(event, stage)) [file].flat().forEach((f) => files.add(f));
  }
  return [...files];
}
