// A recorded song with a clean loop. It gets quieter while someone talks, and muffled when paused.

export function createTrack(ac, output, buffer, { loopStart, loopEnd, volume, underVoice }) {
  const gain = ac.createGain();
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  gain.gain.value = 0;
  filter.connect(gain).connect(output);
  let source = null;

  return {
    get playing() { return source !== null; },
    play(from) {
      source?.stop();
      source = ac.createBufferSource();
      Object.assign(source, { buffer, loop: true, loopStart, loopEnd });
      source.connect(filter);
      source.start(0, Math.max(0, from));
    },
    stop() {
      source?.stop();
      source = null;
    },
    mix({ talking, muffled, rate = 1 }) {
      const now = ac.currentTime;
      gain.gain.setTargetAtTime(volume * (talking ? underVoice : 1) * (muffled ? 0.6 : 1), now, 0.08);
      filter.frequency.setTargetAtTime(muffled ? 420 : 20000, now, 0.08);
      source?.playbackRate.setTargetAtTime(rate, now, 0.2);
    },
  };
}
