// Cameron's face: the small one on his sprite and the big one next to his health bar.

import { OUTLINE, drawGrid, rect } from './pixels.js';

const COLORS = {
  o: OUTLINE, h: '#2c1d18', H: '#5a4137', W: '#a48c7d', s: '#ecb99c', S: '#cd8f76', p: '#e09a88',
  b: '#291a14', w: '#f4efe9', g: '#7e9aae', e: '#22303b', c: '#dfe6ee', C: '#8b96a3',
  k: '#1f1e29', K: '#35344a', l: '#b9545a', t: '#fbf6ea', m: '#5d1f27', n: '#a9654f',
  a: '#2f9f97', A: '#efe3bf', // scarf
};
export const SKIN = COLORS.s;
const TEAR = '#8fd8ff';
const MASK = '#f7f4ee';

// Left halves; the right side is mirrored.
const HEAD = [
  '....oooooo',
  '..oohhhhhh',
  '.ohhHHHhhh',
  '.ohHWWHhhs',
  'ohhHWHhhss',
  'ohHWWHhsss',
  'ohHWHhhsss',
  'ohHWHhbbbs',
  'ohHHhhbbss',
  'ohhhhsssss',
  'oohhhsssss',
  '.ohhssssss',
  '.oSosppsss',
  '..ooSpssss',
  '...ossssss',
  '...oSsssss',
  '....oSSsss',
  '.....ooooo',
];
const HEAD_BACK = HEAD.map((row) => row.replace(/[sSpb]/g, 'h'));

const PORTRAIT = [
  '........oooooooooo',
  '......oohhhhhhhhhh',
  '....oohhhhHHHhhhhh',
  '...ohhhhHHHHHhhhhs',
  '..ohhhHHHWWHhhhhss',
  '..ohhHHWWWHhhhhsss',
  '.ohhhHWWWHhhhhssss',
  '.ohhHHWWHhhhhsssss',
  '.ohhHWWHHhhhssssss',
  '.ohhHWWHhhhsssssss',
  '.ohHHWHhhhssssssss',
  '.ohHWWHhhsbbbbssss',
  '.ohHWHHhhbbbbbbbss',
  '.ohHWHhhsbbssbbbss',
  '.ohHHHhhssssssssss',
  '.ohhHhhhssssssssss',
  '..ohhhhhssssssssss',
  '..ohhhhsssssssssss',
  '..oohhhsssssssssss',
  '..oSohhssssssssssS',
  '..oSsohsppppsssssS',
  '...oSosspppppssssS',
  '....oosssppppsssnS',
  '......osssspssssSS',
  '......oSssssssssss',
  '......oSssssssssss',
  '.......oSsssssssss',
  '.......oSSssssssss',
  '........oSSsssssss',
  '......oaaooSSSssss',
  '....oaaaAAaokkkkkk',
  '...oaaAAaaakKkkkkk',
  '..koaaaaaAAcKkkkkk',
  '.kkkoAAaaaaaccckkk',
  '.kkkkoaaAAakkkcccc',
  '.kkkKkoaaaAAkkkkkc',
];

const CROWN = [
  'y.....y......y....',
  'yy...yyy....yyy..y',
  'yyy.yyyyy..yyyyyyy',
  'yryyyybyyyygyyyryy',
  'YYYYYYYYYYYYYYYYYY',
];
const CROWN_COLORS = { y: '#f7cf3d', Y: '#c98f1f', r: '#ff5fa8', b: '#5cc8ff', g: '#4fc06a' };

function portraitEyes(ctx, x, y, face) {
  const eye = (ex, outward) => {
    if (face === 'staggered') {
      rect(ctx, ex, y + 15, 5, 4, COLORS.o);
      rect(ctx, ex + 1, y + 16, 3, 2, COLORS.w);
      rect(ctx, ex + 2, y + 16, 1, 1, COLORS.e);
      return;
    }
    if (face === 'crying' || face === 'singing') {
      const up = face === 'singing' ? -1 : 1; // shut tight, or shut in ecstasy
      rect(ctx, ex, y + 17, 5, 1, COLORS.o);
      rect(ctx, ex - 1, y + 17 - up, 1, 1, COLORS.o);
      rect(ctx, ex + 5, y + 17 - up, 1, 1, COLORS.o);
      if (face === 'singing') return;
      rect(ctx, ex + 1 + outward, y + 18, 3, 13, TEAR);
      rect(ctx, ex + 2 + outward, y + 18, 1, 13, '#e4f6ff');
      return;
    }
    const half = face === 'taunting' ? 1 : 0;
    rect(ctx, ex, y + 15 + half, 5, 1, COLORS.o);
    rect(ctx, ex, y + 16 + half, 5, 2 - half, COLORS.w);
    rect(ctx, ex + 1, y + 16 + half, 3, 2 - half, COLORS.g);
    rect(ctx, ex + 2, y + 16 + half, 1, 1, COLORS.e);
    rect(ctx, ex, y + 18, 5, 1, COLORS.S);
    if (half) rect(ctx, ex, y + 15, 5, 1, COLORS.S);
  };
  eye(x + 10, -1);
  eye(x + 21, 1);
}

function portraitMouth(ctx, x, y, face) {
  if (face === 'singing') {
    rect(ctx, x + 12, y + 20, 12, 11, COLORS.o);
    rect(ctx, x + 13, y + 21, 10, 9, COLORS.m);
    rect(ctx, x + 13, y + 21, 10, 2, COLORS.t);
    rect(ctx, x + 14, y + 27, 8, 3, '#e07f86');
    rect(ctx, x + 17, y + 23, 2, 2, '#e07f86');
  } else if (face === 'crying') {
    rect(ctx, x + 13, y + 24, 10, 1, COLORS.o);
    rect(ctx, x + 12, y + 25, 12, 4, COLORS.o);
    rect(ctx, x + 13, y + 25, 10, 3, COLORS.m);
    rect(ctx, x + 14, y + 25, 8, 1, COLORS.t);
    rect(ctx, x + 15, y + 29, 6, 1, COLORS.S); // wobbling chin
  } else if (face === 'staggered') {
    rect(ctx, x + 14, y + 25, 8, 4, COLORS.o);
    rect(ctx, x + 15, y + 26, 6, 2, COLORS.m);
    rect(ctx, x + 15, y + 25, 6, 1, COLORS.t);
    rect(ctx, x + 29, y + 13, 2, 4, TEAR);
    rect(ctx, x + 29, y + 12, 1, 1, '#d8f3ff');
  } else {
    // The smirk: closed, higher on one side, with the top teeth showing.
    const wide = face === 'taunting' ? 1 : 0;
    rect(ctx, x + 12 - wide, y + 25, 13 + wide, 1, COLORS.l);
    rect(ctx, x + 24, y + 24 - wide, 2, 1 + wide, COLORS.n);
    rect(ctx, x + 14 - wide, y + 26, 9 + wide * 2, 1 + wide, COLORS.t);
    rect(ctx, x + 17, y + 26, 1, 1 + wide, '#d9d0c0');
    rect(ctx, x + 20, y + 26, 1, 1 + wide, '#d9d0c0');
    rect(ctx, x + 13, y + 27 + wide, 10, 1, COLORS.l);
    if (wide) rect(ctx, x + 21, y + 10, 7, 1, COLORS.b); // raised eyebrow
  }
}

const FRAME = {
  taunting: ['#8d5cff', '#2f2750'], staggered: ['#ffd36b', '#4c3140'],
  crying: ['#5cc8ff', '#24364f'], singing: ['#ff5fa8', '#4a2347'],
};

// face: normal | taunting | staggered | crying | singing. act: 1 to 3, picks the costume.
export function drawPortrait(ctx, x, y, face, act = 1) {
  const [border, back] = FRAME[face] ?? ['#c99a3a', '#3b2433'];
  rect(ctx, x - 2, y - 2, 40, 40, OUTLINE);
  rect(ctx, x - 1, y - 1, 38, 38, border);
  rect(ctx, x, y, 36, 36, back);
  drawPortraitOnly(ctx, x, y, face, act);
}

export function drawPortraitOnly(ctx, x, y, face, act = 1) {
  drawGrid(ctx, PORTRAIT, COLORS, x, y, true);
  if (act === 2) {
    drawGrid(ctx, CROWN, CROWN_COLORS, x, y, true);
    for (let i = 0; i < 9; i++) {
      rect(ctx, x + i * 4, y + 30 + (i % 2), 4, 6, i % 2 ? '#d5d0dc' : MASK);
      rect(ctx, x + i * 4, y + 31, 1, 5, '#a9a4bd');
    }
  }
  if (act === 3) {
    rect(ctx, x + 18, y + 11, 11, 11, MASK);
    rect(ctx, x + 19, y + 9, 8, 2, MASK);
    rect(ctx, x + 21, y + 22, 7, 2, MASK);
    rect(ctx, x + 18, y + 20, 1, 2, '#cfc8d8');
    rect(ctx, x + 20, y + 12, 7, 1, '#cfc8d8');
  }
  portraitEyes(ctx, x, y, face);
  portraitMouth(ctx, x, y, face);
}

// The eyes of the small face. `ex` is the left edge, three pixels wide.
const EYES = {
  open(ctx, ex, y, look) {
    rect(ctx, ex, y + 9, 3, 1, COLORS.o);
    rect(ctx, ex, y + 10, 3, 1, COLORS.w);
    rect(ctx, ex + 1 + look, y + 10, 1, 1, '#4d6b80');
  },
  wide(ctx, ex, y) {
    rect(ctx, ex, y + 8, 3, 1, COLORS.o);
    rect(ctx, ex, y + 9, 3, 3, COLORS.w);
    rect(ctx, ex + 1, y + 10, 1, 1, COLORS.e);
  },
  crossed(ctx, ex, y) {
    for (const [dx, dy] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) rect(ctx, ex + dx, y + 8 + dy, 1, 1, COLORS.o);
  },
  shut(ctx, ex, y) {
    rect(ctx, ex, y + 10, 3, 1, COLORS.o);
    rect(ctx, ex + 1, y + 11, 1, 1, COLORS.o);
  },
  happy(ctx, ex, y) {
    rect(ctx, ex, y + 10, 1, 1, COLORS.o);
    rect(ctx, ex + 1, y + 9, 1, 1, COLORS.o);
    rect(ctx, ex + 2, y + 10, 1, 1, COLORS.o);
  },
};

const FACES = {
  smirk: { eyes: 'open' }, shout: { eyes: 'open' }, dizzy: { eyes: 'crossed' }, cry: { eyes: 'happy' },
  swoon: { eyes: 'shut' }, inhale: { eyes: 'shut' }, gasp: { eyes: 'wide' }, peek: { eyes: 'shut' },
};

const MOUTHS = {
  smirk(ctx, x, y) {
    rect(ctx, x - 3, y + 13, 6, 1, COLORS.t);
    rect(ctx, x - 3, y + 14, 6, 1, COLORS.l);
    rect(ctx, x + 3, y + 12, 1, 2, COLORS.n);
  },
  shout(ctx, x, y) {
    rect(ctx, x - 3, y + 12, 7, 4, COLORS.m);
    rect(ctx, x - 2, y + 12, 5, 1, COLORS.t);
    rect(ctx, x - 1, y + 15, 3, 1, '#e07f86');
  },
  dizzy(ctx, x, y) {
    rect(ctx, x - 2, y + 13, 4, 3, COLORS.m);
    rect(ctx, x, y + 14, 2, 3, '#e07f86');
  },
  cry(ctx, x, y) {
    rect(ctx, x - 3, y + 12, 6, 1, COLORS.o);
    rect(ctx, x - 4, y + 13, 8, 3, COLORS.m);
    rect(ctx, x - 3, y + 13, 6, 1, COLORS.t);
    for (const side of [-5, 3]) {
      rect(ctx, x + side, y + 11, 2, 6, TEAR);
      rect(ctx, x + side, y + 12, 1, 3, '#e4f6ff');
    }
  },
  swoon(ctx, x, y) { rect(ctx, x - 1, y + 13, 3, 2, COLORS.m); },
  inhale(ctx, x, y) {
    rect(ctx, x - 1, y + 14, 2, 1, COLORS.m);
    rect(ctx, x - 8, y + 11, 3, 4, COLORS.p); // puffed cheeks
    rect(ctx, x + 5, y + 11, 3, 4, COLORS.p);
  },
  gasp(ctx, x, y) {
    rect(ctx, x - 2, y + 13, 4, 4, COLORS.o);
    rect(ctx, x - 1, y + 14, 2, 2, COLORS.m);
  },
  peek(ctx, x, y) { MOUTHS.smirk(ctx, x, y); },
};

// Head thrown back, so the face slides up and the mouth takes over.
function drawBeltingFace(ctx, x, y) {
  rect(ctx, x - 6, y + 5, 12, 12, COLORS.s);
  for (const ex of [x - 5, x + 2]) {
    rect(ctx, ex, y + 4, 3, 1, COLORS.b);
    rect(ctx, ex, y + 6, 3, 1, COLORS.o);
    rect(ctx, ex + (ex < x ? 0 : 2), y + 7, 1, 1, COLORS.o);
  }
  rect(ctx, x - 1, y + 7, 1, 1, COLORS.n);
  rect(ctx, x + 1, y + 7, 1, 1, COLORS.n);
  rect(ctx, x - 6, y + 9, 12, 10, COLORS.o);
  rect(ctx, x - 5, y + 9, 10, 9, COLORS.m);
  rect(ctx, x - 4, y + 9, 8, 2, COLORS.t);
  rect(ctx, x - 4, y + 15, 8, 3, '#e07f86');
  rect(ctx, x - 1, y + 11, 2, 3, '#e07f86');
}

export function drawHead(ctx, x, y, { back, look, face, act = 1 }) {
  drawGrid(ctx, back ? HEAD_BACK : HEAD, COLORS, x - 10, y, true);
  if (back) {
    rect(ctx, x - 6, y + 4, 2, 6, COLORS.H);
    rect(ctx, x + 3, y + 3, 2, 7, COLORS.H);
  } else if (face === 'belt') {
    drawBeltingFace(ctx, x, y);
  } else {
    if (act === 3) {
      rect(ctx, x, y + 6, 6, 7, MASK);
      rect(ctx, x + 1, y + 5, 4, 1, MASK);
      rect(ctx, x + 2, y + 13, 3, 1, '#cfc8d8');
    }
    const eyes = EYES[FACES[face].eyes];
    eyes(ctx, x - 5, y, look);
    (face === 'peek' ? EYES.open : eyes)(ctx, x + 2, y, look);
    MOUTHS[face](ctx, x, y);
  }
  if (act === 2) drawPaperCrown(ctx, x, y);
}

const SMALL_CROWN = [
  'oo.....o',
  'oyo...oy',
  'oyyo.oyy',
  'oyyyoyyy',
  'oyryyyyb',
  'oYYYYYYY',
];

// Cut from yellow card and held on with tape
function drawPaperCrown(ctx, x, y) {
  drawGrid(ctx, SMALL_CROWN, { ...CROWN_COLORS, o: OUTLINE }, x - 8, y - 4, true);
  rect(ctx, x + 3, y, 4, 2, '#dfe6ee');
}
