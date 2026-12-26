"""Builds every interaction sound in public/sounds from scratch.

The cues are synthesised here, so they are SunSharp's own and need no licence.
Each voice is a struck bar (marimba) or a small bell, modelled as a handful of
decaying partials, with a touch of room so nothing sounds dry or beepy.

    python3 scripts/make-sounds.py

Needs numpy. Run `npm run validate:audio` afterwards.
"""
import hashlib
import json
import wave
from pathlib import Path

import numpy as np

RATE = 32000
ROOT = Path(__file__).resolve().parent.parent / "public"
RNG = np.random.default_rng(7)

NOTES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def hz(note):
    """'A4' -> 440.0"""
    return 440.0 * 2 ** ((NOTES[note[0]] + 12 * (int(note[-1]) - 4) - 9) / 12)


def bar(freq, seconds=1.0, bright=1.0):
    """A marimba bar: warm body, a woody knock at the start."""
    t = np.arange(int(RATE * seconds)) / RATE
    ring = (freq / 440) ** 0.35
    out = np.zeros_like(t)
    for ratio, level, decay in [(1, 1.0, 5.2), (3.93, 0.34 * bright, 13), (9.5, 0.10 * bright, 34)]:
        if freq * ratio < RATE * 0.45:
            out += level * np.exp(-decay * ring * t) * np.sin(2 * np.pi * freq * ratio * t)
    knock = np.convolve(RNG.standard_normal(len(t)), np.ones(9) / 9, "same") * np.exp(-260 * t)
    return (out + 0.16 * knock) * np.minimum(1, t / 0.0015)


def bell(freq, seconds=1.2, decay=3.6):
    """A small glass bell, two slightly detuned strings so it shimmers."""
    t = np.arange(int(RATE * seconds)) / RATE
    out = np.zeros_like(t)
    for ratio, level, speed in [(1, 1.0, 1), (1.003, 0.5, 1.05), (2.0, 0.22, 1.7), (2.76, 0.26, 2.3), (5.4, 0.09, 4.5)]:
        if freq * ratio < RATE * 0.45:
            out += level * np.exp(-decay * speed * t) * np.sin(2 * np.pi * freq * ratio * t)
    return out * np.minimum(1, t / 0.002)


def mix(seconds, *events):
    """events: (start seconds, level, samples)"""
    out = np.zeros(int(RATE * seconds))
    release = np.linspace(1, 0, int(RATE * 0.05)) ** 2
    for start, level, sound in events:
        sound = np.concatenate([sound[: -len(release)], sound[-len(release):] * release])
        i = int(RATE * start)
        n = min(len(sound), len(out) - i)
        out[i:i + n] += level * sound[:n]
    return out


def room(dry, amount=0.16, seconds=0.7):
    t = np.arange(int(RATE * seconds)) / RATE
    tail = np.convolve(RNG.standard_normal(len(t)), np.ones(5) / 5, "same") * np.exp(-8.5 * t)
    tail[: int(0.011 * RATE)] = 0
    size = len(dry) + len(tail)
    wet = np.fft.irfft(np.fft.rfft(dry, size) * np.fft.rfft(tail, size), size)[: len(dry)]
    wet *= np.max(np.abs(dry)) / max(np.max(np.abs(wet)), 1e-9)
    return dry + amount * wet


def finish(sound, peak=0.82, fade=0.12):
    n = int(RATE * fade)
    sound = sound.copy()
    sound[-n:] *= np.linspace(1, 0, n) ** 2
    sound = np.tanh(sound / np.max(np.abs(sound)) * 1.15)
    return sound / np.max(np.abs(sound)) * peak


def success(first, second, sparkle=()):
    """The right-answer cue: a quick upward skip that lands on a ringing note."""
    parts = [
        (0.0, 0.62, bar(hz(first), 0.7)),
        (0.085, 1.0, bar(hz(second), 1.0)),
        (0.085, 0.42, bell(hz(second), 1.0, 4.2)),
        (0.085, 0.30, bar(hz(second) / 2, 0.9, 0.4)),
    ]
    for i, note in enumerate(sparkle):
        parts.append((0.17 + i * 0.065, 0.34, bell(hz(note), 0.8, 5.5)))
    return finish(room(mix(1.0, *parts)))


def slide(start, end, seconds, level_decay):
    t = np.arange(int(RATE * seconds)) / RATE
    freq = end + (start - end) * np.exp(-28 * t)
    return np.sin(2 * np.pi * np.cumsum(freq) / RATE) * np.exp(-level_decay * t) * np.minimum(1, t / 0.0015)


def paper():
    """A page turning: soft noise that swells, brightens and settles."""
    n = int(RATE * 0.34)
    t = np.linspace(0, 1, n)
    noise = np.fft.rfft(RNG.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / RATE)
    low = np.fft.irfft(noise * np.exp(-((f - 1500) / 1100) ** 2), n)
    high = np.fft.irfft(noise * np.exp(-((f - 4200) / 1900) ** 2), n)
    shape = np.sin(np.pi * t ** 0.62) ** 2
    return (low * (1 - t) + 0.8 * high * t) * shape


def fanfare():
    run = [("C5", 0.0), ("E5", 0.11), ("G5", 0.22), ("C6", 0.33)]
    parts = [(at, 0.62, bar(hz(note), 0.9)) for note, at in run]
    parts += [(at, 0.2, bell(hz(note), 0.7, 5)) for note, at in run]
    for note, level in [("C4", 0.5), ("G4", 0.42), ("C5", 0.6), ("E5", 0.6), ("G5", 0.62), ("C6", 0.5)]:
        parts.append((0.52, level * 0.8, bar(hz(note), 1.3)))
    for note, level in [("C6", 0.4), ("E6", 0.34)]:
        parts.append((0.52, level, bell(hz(note), 1.35, 2.9)))
    for i, note in enumerate(["G6", "C7", "E7", "G6", "C7"]):
        parts.append((0.70 + i * 0.075, 0.15, bell(hz(note), 0.8, 5.5)))
    return finish(room(mix(1.9, *parts), 0.22, 0.9), 0.86, 0.4)


SOUNDS = {
    # Answering: each correct answer in a row lands one step higher.
    "correct-1": success("G5", "C6"),
    "correct-2": success("A5", "D6"),
    "correct-3": success("C6", "E6", ["G6"]),
    "correct-4": success("D6", "G6", ["B6"]),
    "correct-5": success("G5", "C6", ["E6", "G6", "C7", "E7"]),
    # A miss is two soft low notes: "hmm, look again", never a buzzer.
    "answer-retry": finish(room(mix(0.62, (0, 0.8, bar(hz("G4"), 0.5, 0.3)), (0.13, 0.8, bar(hz("E4"), 0.5, 0.3)))), 0.7),
    # Rounds
    "round-start": finish(room(mix(0.85, (0, 0.7, bar(hz("C5"), 0.6)), (0.1, 0.8, bar(hz("G5"), 0.7)), (0.1, 0.25, bell(hz("G5"), 0.7, 5))))),
    "round-win": fanfare(),
    "star": finish(room(mix(0.42, (0, 0.8, bell(hz("E6"), 0.4, 9)), (0, 0.3, bar(hz("E5"), 0.3)))), 0.75),
    # Rewards
    "reward-purchase": finish(room(mix(1.15, (0, 0.5, bell(hz("B5"), 0.5, 9)), (0.08, 0.9, bell(hz("E6"), 1.0, 4)), (0.2, 0.5, bar(hz("G5"), 0.7)), (0.28, 0.5, bar(hz("B5"), 0.7)), (0.36, 0.7, bar(hz("E6"), 0.7))))),
    "reward-move": finish(mix(0.2, (0, 0.9, bar(hz("C5"), 0.2, 0.8)), (0.06, 0.6, bar(hz("G5"), 0.14, 0.8))), 0.7, 0.05),
    "reward-sell": finish(room(mix(0.55, (0, 0.8, bell(hz("E6"), 0.4, 9)), (0.09, 0.7, bell(hz("B5"), 0.45, 8)))), 0.75),
    # Everyday touches
    "ui-click": finish(slide(980, 430, 0.075, 58), 0.7, 0.02),
    "page-turn": finish(paper(), 0.6, 0.05),
}


def main():
    manifest_path = ROOT / "audio/licenses/asset-manifest.json"
    entries = [e for e in json.loads(manifest_path.read_text()) if not e["file"].startswith("/sounds/")]
    for old in (ROOT / "sounds").glob("*.wav"):
        old.unlink()
    for name, sound in SOUNDS.items():
        path = ROOT / "sounds" / f"{name}.wav"
        with wave.open(str(path), "wb") as out:
            out.setnchannels(1)
            out.setsampwidth(2)
            out.setframerate(RATE)
            out.writeframes((np.clip(sound, -1, 1) * 32767).astype("<i2").tobytes())
        data = path.read_bytes()
        entries.append({
            "file": f"/sounds/{name}.wav",
            "source": "scripts/make-sounds.py",
            "sha256": hashlib.sha256(data).hexdigest(),
            "bytes": len(data),
            "duration": round(len(sound) / RATE, 3),
        })
    manifest_path.write_text(json.dumps(entries, indent=2) + "\n")


if __name__ == "__main__":
    main()
