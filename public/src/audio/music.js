// The pit band: a small original villain's tango, generated as it plays.
// It speeds up with each act and falls silent when Cameron wants the attention.

const BEAT_AHEAD = 0.15; // seconds scheduled in advance, so slow frames can't stutter it
const CHORDS = [[57, 60, 64], [57, 60, 64], [62, 65, 69], [57, 60, 64], [56, 59, 64], [56, 62, 64], [57, 60, 64], [56, 59, 64]];
const ROOTS = [45, 45, 50, 45, 40, 40, 45, 40];
const MELODY = [
  [76, 0, 75, 76, 0, 72, 69, 0], [71, 72, 74, 72, 0, 69, 0, 0], [77, 0, 76, 77, 0, 74, 69, 0], [76, 74, 72, 71, 69, 0, 0, 0],
  [68, 0, 71, 74, 0, 76, 0, 74], [72, 71, 0, 68, 0, 71, 0, 0], [69, 72, 76, 81, 0, 80, 81, 0], [80, 0, 76, 0, 71, 0, 68, 0],
];
const TEMPO = { 1: 126, 2: 146, 3: 164 };
const pitch = (note) => 440 * 2 ** ((note - 69) / 12);

export function createMusic(ac, output) {
  let eighth = 0;
  let nextAt = 0;

  function note(midi, at, length, gain, type) {
    const osc = ac.createOscillator();
    const envelope = ac.createGain();
    osc.type = type;
    osc.frequency.value = pitch(midi);
    envelope.gain.setValueAtTime(0.0001, at);
    envelope.gain.exponentialRampToValueAtTime(gain, at + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(envelope).connect(output);
    osc.start(at);
    osc.stop(at + length + 0.02);
  }

  function playEighth(at, length, act, mood) {
    const bar = Math.floor(eighth / 8) % 8;
    const step = eighth % 8;
    if (mood === 'speech') {
      // A nervous tremolo under the Monologue
      note((eighth % 2 ? 52 : 45) + (bar % 2), at, length * 0.9, 0.05, 'triangle');
      return;
    }
    const key = act - 1; // each act is a semitone higher
    if (step === 0 || step === 3 || step === 4 || step === 6) note(ROOTS[bar] + key + (step === 6 ? 7 : 0), at, length * 1.4, 0.2, 'triangle');
    if (step === 2 || step === 6) for (const n of CHORDS[bar]) note(n + key, at, length * 0.6, 0.035, 'square');
    // The melody rests for the first round, then returns every other one
    const melody = MELODY[bar][step];
    if (melody && Math.floor(eighth / 64) % 2 === 1) note(melody + key, at, length * 0.95, 0.045, 'sawtooth');
    if (act === 3 && step % 2) note(CHORDS[bar][step % 3] + 24 + key, at, length * 0.4, 0.025, 'square');
  }

  return {
    // `mood`: 'fight' | 'speech' | 'silent'
    update(mood, act) {
      if (mood === 'silent') {
        nextAt = 0;
        return;
      }
      if (nextAt < ac.currentTime) nextAt = ac.currentTime + 0.05;
      const length = 30 / TEMPO[act];
      while (nextAt < ac.currentTime + BEAT_AHEAD) {
        playEighth(nextAt, length, act, mood);
        nextAt += length;
        eighth++;
      }
    },
    restart() { eighth = 0; nextAt = 0; },
  };
}
