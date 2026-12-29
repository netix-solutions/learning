"""Turns the generated originals (ElevenLabs) into the files the app plays.

    python3 scripts/prepare-audio.py <folder with the original mp3 files>

Sounds lose their leading silence and are brought to one loudness. Music is cut
where the tune repeats itself, so it loops without a stumble. Needs ffmpeg and numpy.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

SOURCE = Path(sys.argv[1])
PUBLIC = Path(__file__).resolve().parent.parent / "public"
SOUNDS = ["bell", "boing", "bubbles", "cast", "chest", "chug", "correct", "firework", "frog", "frost", "gate", "hop", "poof", "pop", "ready", "roar", "rocket", "sparkle", "splash", "tap", "unlock", "whistle", "whoosh", "win", "wrong"]
MUSIC = ["home", "park", "trains", "beach", "dinos", "candy", "snow", "space", "wizard"]


def load(path, rate, channels):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", str(channels), "-ar", str(rate), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, channels).copy()


def save(samples, rate, path, *options):
    samples = np.clip(samples, -1, 1).astype(np.float32)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", str(samples.shape[1]), "-ar", str(rate), "-i", "-", *options, str(path)], input=samples.tobytes(), check=True)


for name in SOUNDS:
    rate = 32000
    x = load(SOURCE / f"{name}.mp3", rate, 1)[:, 0]
    loud = np.flatnonzero(np.abs(x) > np.abs(x).max() * 0.02)
    x = x[max(0, loud[0] - 64):min(len(x), loud[-1] + rate // 20)]
    window = rate // 20
    power = np.sqrt(np.convolve(x**2, np.ones(window) / window, "same").max())
    x = x * min(0.25 / power, 0.92 / np.abs(x).max())
    fade = min(len(x) // 4, rate // 25)
    x[-fade:] *= np.linspace(1, 0, fade)
    save(x[:, None], rate, PUBLIC / "sounds" / f"{name}.wav", "-c:a", "pcm_s16le")

for name in MUSIC:
    rate = 44100
    x = load(SOURCE / f"m-{name}.mp3", rate, 2)
    # Compare how each moment sounds: the spectrum in bands, forty times a second.
    hop = rate // 40
    mono = x.mean(1)
    frames = np.lib.stride_tricks.sliding_window_view(mono, 4096)[::hop]
    spectrum = np.abs(np.fft.rfft(frames * np.hanning(4096), axis=1))[:, 3:700]
    bands = np.log1p(np.add.reduceat(spectrum, np.unique(np.geomspace(1, 690, 60).astype(int)), axis=1))
    bands -= bands.mean(1, keepdims=True)
    best = (-1.0, 0, 0)
    for start in range(40, 40 * 14, 2):
        a = bands[start:start + 160]
        for end in range(start + 40 * 52, len(bands) - 200):
            b = bands[end:end + 160]
            if abs(len(a) - len(b)):
                break
            score = float((a[::4] * b[::4]).sum() / (np.linalg.norm(a[::4]) * np.linalg.norm(b[::4])))
            if score > best[0]:
                best = (score, start, end)
    score, start, end = best
    s, e, blend = start * hop, end * hop, int(rate * 0.12)
    loop = x[s:e].copy()
    ramp = np.linspace(0, 1, blend)[:, None]
    loop[-blend:] = loop[-blend:] * np.sqrt(1 - ramp) + x[s - blend:s] * np.sqrt(ramp)
    loop *= min(0.1 / np.sqrt((loop**2).mean()), 0.92 / np.abs(loop).max())
    print(f"{name}: {len(loop) / rate:.1f}s, repeat match {score:.3f}")
    save(loop, rate, PUBLIC / "music" / f"{name}.m4a", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart")
