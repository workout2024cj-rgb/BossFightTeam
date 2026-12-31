// What the pictures take from the sound: the beat, and his lips.

import { CONFIG } from '../config.js';

// 1 on every beat of the stage's song, then falling. `card` is when the song hits.
export const kickAt = (stage, t, card) => {
  const { beat } = CONFIG.music[stage];
  return Math.max(0, 1 - ((((t - card) % beat) + beat) % beat) / 0.16);
};

// How wide his mouth is open while he talks, 15 times a second, 0 to 3. Measured from the
// loudness of the recordings, so his lips fit his voice.

const PER_SECOND = 15;
const LIPS = {
  'chud/lit': '000023333211000331332022032122122211221000311203221211210022210000',
  'chud/streak': '0013321000002121023301100',
  'chud/pushup': '013300002331112322111121111101100',
  'chud/cry_3': '0333322333223332211222222222233222222111122221111122100000',
  'alpha/lone_wolf': '0000000233332210000000033332132133222113233211111111100000000011233112333103321122221111110000000',
  'wolf/itchy': '0232222133322332000331113310000000000231000000001231131220232110100111000',
  'wolf/growl': '0001233100000023200',
  'wolf/howl': '0012333333333322221101000',
  'wolf/tear': '0120123322233100000',
  'wolf/was_i': '00001220000000001212333210330033331000',
  'maid/welcome': '123302233210001132222221100000131121012110',
  'maid/outfit': '1332321333202221021220011010',
  'maid/fight': '0310233200000012213022100000',
  'maid/star': '0231333211332111221000',
  'maid/bill': '32110332321311000023322102311211100',
  'bestie/slay': '012221100111333331100000',
  'micah/donkey': '012223333333333223332333222220233222210',
  'micah/micuh': '0332023333332212133333210000011332110',
  'micah/legs': '03222000001333221233221233333100121',
  'micah/onewheel': '012332221321210000021221233211110',
  'micah/her_here': '0233332100001322321232223210',
  'micah/babe': '000023233332100001333202000023322220',
  'micah/strap': '0221333322332332100212222333122323232210',
  'micah/hair': '0133333321133321000003333201233310',
  'micah/needit': '033333331000133332233332000000000000',
  'micah/years': '0332133233332100033333333333223310113332320002232332210',
  'micah/encore': '000023211110111000000033332322210',
  'micah/goodboy': '023320000022333231233210',
  'micah/heehaw': '023210023211000013333110',
};

// `line` is what is being said, `cues` the scene it is said in
export function mouthAt(cues, line, t) {
  if (!['boss', 'micah'].includes(line?.who)) return 0;
  const cue = cues.find((c) => c.say?.clip === line.clip);
  return Number(LIPS[line.clip]?.[Math.floor((t - (cue?.at ?? 0)) * PER_SECOND)] ?? 0);
}
