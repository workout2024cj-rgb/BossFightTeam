// A recorded song with a clean loop. It gets quieter while someone talks, muffled when paused,
// and sinks under water when time slows down. It also knows which beat it is on.

const RATE_GLIDE = 0.12; // seconds, time constant

export function createTrack(ac, output, buffer, { loopStart, loopEnd, volume, underVoice, beat, beatAt = loopStart }) {
  const gain = ac.createGain();
  const filter = ac.createBiquadFilter();
  const bassBoost = ac.createBiquadFilter();
  const ear = ac.createAnalyser(); // hears the song as recorded, however muffled it is played
  filter.type = 'lowpass';
  bassBoost.type = 'lowshelf';
  bassBoost.frequency.value = 130;
  ear.fftSize = 1024;
  ear.smoothingTimeConstant = 0.35;
  gain.gain.value = 0;
  filter.connect(bassBoost).connect(gain).connect(output);
  const spectrum = new Uint8Array(ear.frequencyBinCount);
  const bassBins = Math.max(2, Math.round(130 / (ac.sampleRate / ear.fftSize)));
  let source = null;
  let loudest = 0.4;
  // The song's position follows from its speed, which glides from one value to the next.
  let position = 0;
  let measuredAt = 0;
  let rate = 1;
  let goal = 1;

  function measure() {
    const now = Math.max(measuredAt, ac.currentTime);
    const passed = now - measuredAt;
    const glide = Math.exp(-passed / RATE_GLIDE);
    position += goal * passed + (rate - goal) * RATE_GLIDE * (1 - glide);
    rate = goal + (rate - goal) * glide;
    measuredAt = now;
    if (position >= loopEnd) position = loopStart + ((position - loopStart) % (loopEnd - loopStart));
  }

  return {
    get playing() { return source !== null; },
    play(from) {
      source?.stop();
      source = ac.createBufferSource();
      Object.assign(source, { buffer, loop: true, loopStart, loopEnd });
      source.connect(filter);
      source.connect(ear);
      source.start(0, Math.max(0, from));
      [position, measuredAt, rate, goal] = [Math.max(0, from), ac.currentTime, 1, 1];
    },
    stop() {
      source?.stop();
      source = null;
    },
    mix({ talking, muffled, slowed, rate: speed = 1, boost = 0 }) {
      const now = ac.currentTime;
      measure();
      goal = speed;
      gain.gain.setTargetAtTime(volume * (talking ? underVoice : 1) * (muffled ? 0.6 : slowed ? 1.25 : 1), now, 0.08);
      // Down in a swoop, back up with a snap
      filter.frequency.setTargetAtTime(muffled ? 420 : slowed ? 340 : 20000, now, slowed ? 0.07 : 0.05);
      filter.Q.setTargetAtTime(slowed ? 7 : 0.7, now, 0.05);
      bassBoost.gain.setTargetAtTime(boost, now, 0.3);
      source?.playbackRate.setTargetAtTime(speed, now, RATE_GLIDE);
    },
    // Beats since the grid began, as they reach the ears, and how hard the bass hits from 0 to 1
    pulse(delay = 0) {
      if (!source) return { beats: 0, bass: 0, off: Infinity };
      measure();
      const beats = (position - delay - beatAt) / beat;
      ear.getByteFrequencyData(spectrum);
      let sum = 0;
      for (let i = 1; i <= bassBins; i++) sum += spectrum[i];
      const level = sum / bassBins / 255;
      loudest = Math.max(0.4, level, loudest * 0.9995);
      return { beats: beats + 400, bass: (level / loudest) ** 3, off: Math.abs(beats - Math.round(beats)) * beat };
    },
  };
}
