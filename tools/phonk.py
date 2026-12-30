"""Composes the chud's song, public/assets/music/phonk.mp3: Brazilian phonk, 130 BPM, F sharp minor.

Everything is synthesised here except the vocal chops, which are Christian's own grunts from assets/voice.
Run it from the repository's root. Needs numpy, scipy and ffmpeg.
"""
import subprocess
import sys

import numpy as np
from scipy.signal import butter, lfilter, resample, sosfilt

SR = 44100
BPM = 130
STEP = 60 / BPM / 4  # a sixteenth note
BAR = 16 * STEP
rng = np.random.default_rng(7)

INTRO, DROP, BREAK = 8, 16, 4  # bars
SECTIONS = [('intro', INTRO), ('a', DROP), ('break', BREAK), ('b', DROP), ('break2', BREAK)]
BARS = sum(bars for _, bars in SECTIONS)
LENGTH = int((BARS * BAR + 2) * SR)

NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}


def hz(name):
    return 440 * 2 ** ((NOTE[name[:-1]] + 12 * int(name[-1]) - 57) / 12)


def band(x, low, high, order=2):
    if low and high:
        sos = butter(order, [low, high], 'bandpass', fs=SR, output='sos')
    elif low:
        sos = butter(order, low, 'highpass', fs=SR, output='sos')
    else:
        sos = butter(order, high, 'lowpass', fs=SR, output='sos')
    return sosfilt(sos, x)


def times(seconds):
    return np.arange(int(seconds * SR)) / SR


def square(f, t):
    # A handful of harmonics instead of a hard square: no aliasing.
    return sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 16, 2) if f * k < SR / 2.2)


def fade(x, seconds=0.004):
    n = min(int(seconds * SR), len(x))
    x[-n:] *= np.linspace(1, 0, n)
    return x


# --- instruments ---

def cowbell(f, length=0.32, drive=3.2):
    t = times(length)
    body = square(f, t) + 0.75 * square(f * 1.504, t) + 0.35 * square(f * 1.004, t)
    envelope = 0.65 * np.exp(-t * 24) + 0.35 * np.exp(-t * 7)
    return fade(np.tanh(drive * band(body * envelope, 380, 7200)) * 0.5)


def bass(f, length, drive=5.0):
    t = times(length)
    pitch = f * (1 + 1.6 * np.exp(-t * 45))
    phase = 2 * np.pi * np.cumsum(pitch) / SR
    tone = np.sin(phase) + 0.18 * np.sin(2 * phase)
    out = np.tanh(drive * tone * np.exp(-t * 2.2))
    return fade(band(out, 28, 2600), 0.012) * 0.75


def kick():
    t = times(0.3)
    phase = 2 * np.pi * np.cumsum(46 + 190 * np.exp(-t * 38)) / SR
    click = rng.standard_normal(len(t)) * np.exp(-t * 500) * 0.5
    return fade(np.tanh(3.5 * np.sin(phase) * np.exp(-t * 11) + click))


def clap():
    t = times(0.22)
    x = rng.standard_normal(len(t))
    envelope = sum(np.where(t >= d, np.exp(-(t - d) * 160), 0) for d in (0, 0.011, 0.022)) + 0.7 * np.exp(-t * 26)
    return fade(np.tanh(2.2 * band(x * envelope, 900, 7500)) * 0.7)


def tom(f=230):
    """The hollow 'tung' of a baile funk beat."""
    t = times(0.2)
    phase = 2 * np.pi * np.cumsum(f * (1 + 0.9 * np.exp(-t * 60))) / SR
    return fade(np.tanh(2.5 * np.sin(phase) * np.exp(-t * 19)) * 0.8)


def hat(length=0.05):
    t = times(length)
    return fade(band(rng.standard_normal(len(t)), 7500, None) * np.exp(-t * 4 / length) * 0.5)


def screech(f, length):
    """A distorted lead that slides up into its note."""
    t = times(length)
    pitch = f * 2 ** (-(5 / 12) * np.exp(-t * 28)) * (1 + 0.006 * np.sin(2 * np.pi * 6 * t))
    phase = np.cumsum(pitch) / SR
    saw = sum(np.sin(2 * np.pi * phase * k) / k for k in range(1, 12))
    return fade(np.tanh(4 * band(saw, 500, 5200)) * np.exp(-t * 3.2) * 0.45, 0.01)


def riser(length):
    t = times(length)
    grow = (t / length) ** 2
    noise = band(rng.standard_normal(len(t)), 1500, 9000) * grow * 0.4
    phase = 2 * np.pi * np.cumsum(180 * 2 ** (3 * grow)) / SR
    return noise + np.sin(phase) * grow * 0.18


def grunt(name, semitones=0, length=None):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'public/assets/voice/chud/{name}.mp3',
                          '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float)
    loud = np.abs(x) > 0.08 * np.abs(x).max()
    x = x[np.argmax(loud):]
    x = resample(x, int(len(x) / 2 ** (semitones / 12)))
    if length:
        x = x[:int(length * SR)].copy()
    x = band(x, 180, 6500)
    return fade(np.tanh(3 * x / np.abs(x).max()) * 0.75, 0.01)


# --- arrangement ---

class Mix:
    def __init__(self):
        self.tracks = {}

    def add(self, track, bar, step, sound, gain=1.0, pan=0.0):
        out = self.tracks.setdefault(track, np.zeros((LENGTH, 2)))
        at = int((bar * BAR + step * STEP) * SR)
        sound = sound[:LENGTH - at]
        out[at:at + len(sound), 0] += sound * gain * min(1, 1 - pan)
        out[at:at + len(sound), 1] += sound * gain * min(1, 1 + pan)


# (step, note) over two bars each. The second half of a four-bar phrase answers the first.
HOOK = [
    [(0, 'F#5'), (3, 'F#5'), (6, 'A5'), (8, 'F#5'), (11, 'G5'), (14, 'F#5')],
    [(0, 'E5'), (3, 'F#5'), (6, 'C#5'), (11, 'C#5'), (13, 'D5'), (14, 'E5')],
    [(0, 'F#5'), (3, 'F#5'), (6, 'A5'), (8, 'C6'), (11, 'B5'), (14, 'A5')],
    [(0, 'G5'), (2, 'G5'), (3, 'A5'), (6, 'G5'), (8, 'F#5'), (11, 'E5'), (12, 'F5'), (14, 'E5')],
]
ANSWER = [
    [(0, 'F#5'), (2, 'F#6'), (3, 'F#5'), (6, 'E6'), (8, 'F#5'), (10, 'C#6'), (11, 'C6'), (14, 'A5')],
    [(0, 'F#5'), (2, 'F#6'), (3, 'F#5'), (6, 'A6'), (8, 'G5'), (10, 'G6'), (11, 'F#6'), (14, 'E6')],
    [(0, 'F#5'), (2, 'F#6'), (3, 'F#5'), (6, 'E6'), (8, 'A5'), (10, 'C#6'), (11, 'C6'), (14, 'B5')],
    [(0, 'G5'), (3, 'G5'), (6, 'G5'), (8, 'F5'), (9, 'F5'), (10, 'F5'), (11, 'E5'), (12, 'E5'), (13, 'E5')],
]
ROOTS = ['F#1', 'F#1', 'A1', 'G1']
CLAPS = (3, 6, 11, 14)
BASS = (0, 3, 6, 8, 11, 14)


def melody(mix, bar, phrase, gain, drive=3.2, length=0.32):
    for step, note in phrase[bar % 4]:
        mix.add('bell', bar, step, cowbell(hz(note), length, drive), gain, 0.12)
        mix.add('bell', bar, step, cowbell(hz(note) * 1.006, length, drive), gain * 0.7, -0.25)


def beat(mix, bar, hard):
    for step in ((0, 4, 8, 12) if hard else (0, 6, 8)):
        mix.add('kick', bar, step, kick(), 1.0 if step in (0, 8) else 0.8)
    for step in CLAPS:
        mix.add('perc', bar, step, clap(), 0.62)
        mix.add('perc', bar, step, tom(250 if step in (3, 11) else 200), 0.5, 0.2)
    if bar % 4 == 3:
        for step in (12, 13, 15):
            mix.add('perc', bar, step, tom(300 - 25 * (step - 12)), 0.55, -0.2)
    for step in range(0, 16, 1 if hard else 2):
        mix.add('hats', bar, step, hat(0.12 if step % 8 == 4 else 0.04), 0.3 if step % 2 == 0 else 0.17, 0.3)


def low_end(mix, bar, first_bar):
    f = hz(ROOTS[(bar - first_bar) % 4])
    for step, after in zip(BASS, BASS[1:] + (16,)):
        slide = 1.122 if (bar % 4 == 3 and step == 14) else 1
        mix.add('bass', bar, step, bass(f * slide, (after - step) * STEP * 0.96), 0.85)


def intro(mix, first):
    for bar in range(first, first + INTRO):
        n = bar - first
        phrase = [[note for note in b] for b in HOOK]
        if n < INTRO - 1:
            melody(mix, bar, phrase, 0.35 + 0.05 * n, 1.6 + 0.2 * n)
        if n >= 4 and n < INTRO - 1:
            for step in ((0, 8) if n < 6 else range(0, 16, 4)):
                mix.add('kick', bar, step, kick(), 0.6)
    mix.add('fx', first, 0, bass(hz('F#1'), 3.5, 3), 0.7)
    mix.add('fx', first + 4, 0, bass(hz('F#1'), 3.5, 3), 0.7)
    mix.add('voice', first + 1, 8, grunt('grunt_2', -5), 0.5)
    mix.add('voice', first + 3, 8, grunt('grunt_4', -5), 0.6)
    build(mix, first + INTRO - 2)


def build(mix, bar):
    """Two bars that end in half a bar of nothing but a voice: the drop lands after it."""
    mix.add('fx', bar, 0, riser(1.5 * BAR), 0.9)
    for step in list(range(0, 16, 2)) + list(range(16, 24)):
        mix.add('perc', bar, step, clap(), 0.2 + 0.016 * step)
    mix.add('voice', bar + 1, 10, grunt('grunt_8', -3, 0.55), 1.0)


def drop(mix, first, phrase, hard):
    mix.add('fx', first, 0, band(rng.standard_normal(int(1.6 * SR)), 2500, None) * np.exp(-times(1.6) * 3), 0.35)
    for bar in range(first, first + DROP):
        n = bar - first
        beat(mix, bar, hard or n >= DROP // 2)
        low_end(mix, bar, first)
        melody(mix, bar, phrase, 0.62)
        if n % 4 == 1:
            mix.add('voice', bar, 8, grunt('grunt_1', -4, 0.3), 0.7)
            mix.add('voice', bar, 11, grunt('grunt_1', -2, 0.3), 0.7)
            mix.add('voice', bar, 14, grunt('grunt_1', 0, 0.2), 0.7)
        if n % 8 == 7:
            for i, step in enumerate((8, 10, 11, 12, 14)):
                mix.add('voice', bar, step, grunt('grunt_3', -6 + 2 * i, 0.16), 0.75)
        if hard and n % 2 == 1:
            for step, note in ((3, 'F#4'), (6, 'A4'), (11, 'G4')):
                mix.add('lead', bar, step, screech(hz(note), 0.33), 0.4, -0.15)


def breakdown(mix, first):
    for bar in range(first, first + BREAK):
        if bar < first + BREAK - 1:
            melody(mix, bar, HOOK, 0.4, 1.7, 0.5)
        if bar < first + 2:
            mix.add('bass', bar, 0, bass(hz('F#1' if bar == first else 'G1'), 1.6, 3), 0.7)
            for step in (4, 12):
                mix.add('perc', bar, step, clap(), 0.5)
    build(mix, first + BREAK - 2)


def echo(x, seconds, amount, repeats=3):
    out = x.copy()
    for i in range(1, repeats + 1):
        d = int(seconds * i * SR)
        out[d:] += np.roll(x[:-d], 0, axis=0)[:, ::-1 if i % 2 else 1] * amount ** i
    return out


def duck(kicks):
    """How far everything else steps aside for the kick."""
    level = np.abs(kicks).max(axis=1)
    smooth = lfilter([0.004], [1, -0.996], level)
    return 1 - 0.55 * np.clip(smooth / (smooth.max() + 1e-9) * 1.4, 0, 1)[:, None]


def main(path):
    mix = Mix()
    bar = 0
    for name, bars in SECTIONS:
        if name == 'intro':
            intro(mix, bar)
        elif name.startswith('break'):
            breakdown(mix, bar)
        else:
            drop(mix, bar, HOOK if name == 'a' else ANSWER, name == 'b')
        bar += bars
    t = mix.tracks
    t['bell'] = echo(t['bell'], 3 * STEP, 0.22)
    t['voice'] = echo(t['voice'], 3 * STEP, 0.25)
    # The held breath before each drop is dry, so the loop has no seam.
    gate = np.ones((LENGTH, 1))
    for end in (INTRO, INTRO + DROP + BREAK, BARS):
        a, b = int((end * BAR - 6.5 * STEP) * SR), int(end * BAR * SR)
        gate[a:b] = 0
    for name in t:
        if name != 'voice':
            t[name] = t[name] * gate
    quiet = duck(t['kick'])
    out = t['kick'] * 0.85 + quiet * (t['bass'] * 0.8 + t['bell'] * 0.8 + t['lead'] * 0.55 + t['voice'] * 0.75)
    out += t['perc'] * 0.8 + t['hats'] * 1.0 + t['fx'] * 0.5 * quiet
    out = np.tanh(1.5 * out / np.percentile(np.abs(out), 99.5))
    n = int(BARS * BAR * SR)
    out = out[:n + int(0.5 * SR)] * 0.52 / np.abs(out).max()  # as loud as the other songs
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-',
                    '-b:a', '128k', path], input=out.astype(np.float32).tobytes(), check=True)
    print(f'start {INTRO * BAR:.3f}  loopStart {INTRO * BAR:.3f}  loopEnd {BARS * BAR:.3f}  beat {4 * STEP:.4f}')


main(sys.argv[1] if len(sys.argv) > 1 else 'public/assets/music/phonk.mp3')
