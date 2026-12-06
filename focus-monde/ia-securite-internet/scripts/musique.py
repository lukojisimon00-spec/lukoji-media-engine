"""Musique originale de FOCUS MONDE — « L'IA peut-elle menacer Internet ? ».

Composition entièrement synthétisée (aucun échantillon tiers) : nappes de dents de scie
désaccordées et filtrées, basse pulsée, arpèges en cloche, réverbération par convolution.
Les sections suivent les actes de la narration (temps en secondes).

usage : python3 scripts/musique.py sortie.wav [duree]
"""
import sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
RNG = np.random.default_rng(7)

NOTE = {n: i for i, n in enumerate("C C# D D# E F F# G G# A A# B".split())}


def hz(n):  # "D3"
    nom, octv = n[:-1], int(n[-1])
    return 440.0 * 2 ** ((NOTE[nom] + 12 * (octv + 1) - 69) / 12)


# Accords (graves -> aigus) — ré mineur, conclusion vers fa majeur
CH = {
    "Dm": ["D2", "A2", "D3", "F3", "A3", "E4"],
    "Bb": ["A#1", "F2", "A#2", "D3", "F3", "C4"],
    "F": ["F1", "C2", "F2", "A2", "C3", "G3"],
    "C": ["C2", "G2", "C3", "E3", "G3", "D4"],
    "Gm": ["G1", "D2", "G2", "A#2", "D3", "A3"],
    "A": ["A1", "E2", "A2", "C#3", "E3", "B3"],
    "Dsus": ["D2", "A2", "D3", "G3", "A3", "E4"],
    "Gm9": ["G1", "D2", "A#2", "D3", "F3", "A3"],
}

# (début, fin, progression, durée d'un accord, intensité, couches)
SECTIONS = [
    (0, 25, ["Dm", "Dsus"], 12.5, 0.55, {"drone"}),
    (25, 67, ["Dm", "Bb", "Dm", "Gm9"], 10.5, 0.65, {"drone", "pad", "pulse_lent"}),
    (67, 130, ["Dm", "Bb", "F", "C"], 7.875, 0.62, {"pad", "arp", "basse"}),
    (130, 231, ["Dm", "Gm", "Bb", "A"], 8.4, 0.75, {"pad", "basse", "coeur", "arp"}),
    (231, 280, ["Gm", "A", "Dm", "A"], 6.1, 0.82, {"pad", "basse", "coeur", "tension"}),
    (280, 360, ["Dm", "Bb", "Gm9", "A"], 10.0, 0.66, {"pad", "cloches", "drone"}),
    (360, 412, ["Dm", "Bb", "F", "C"], 6.5, 0.74, {"pad", "basse", "arp", "tic"}),
    (412, 485, ["Gm", "Dm", "Bb", "A"], 6.0, 0.8, {"pad", "basse", "arp", "tic", "coeur"}),
    (485, 542, ["Dm", "Gm", "Dm", "A"], 7.1, 0.72, {"pad", "basse", "tension", "coeur"}),
    (542, 600, ["Bb", "F", "C", "Dm"], 7.25, 0.7, {"pad", "arp", "basse"}),
    (600, 645, ["Bb", "F", "C", "F"], 8.0, 0.78, {"pad", "arp", "cloches", "basse"}),
]


def lp(x, fc, order=2):
    return sosfilt(butter(order, fc / (SR / 2), "low", output="sos"), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc / (SR / 2), "high", output="sos"), x)


def saw(f, t, phase=0.0):
    return 2.0 * ((f * t + phase) % 1.0) - 1.0


def env_adsr(n, a, r):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    na, nr = min(na, n // 2), min(nr, n // 2)
    e[:na] = np.linspace(0, 1, na) ** 2
    e[n - nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def pad_chord(notes, dur, bright=1400):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for k, nt in enumerate(notes):
        f = hz(nt)
        for det, pan in ((-0.07, 0.25), (0.0, 0.5), (0.08, 0.75)):
            ff = f * 2 ** (det / 12)
            v = saw(ff, t, RNG.random())
            out[:, 0] += v * (1 - pan)
            out[:, 1] += v * pan
    # filtre qui « respire »
    out = np.stack([lp(out[:, c], bright) for c in range(2)], 1)
    out *= env_adsr(n, dur * 0.35, dur * 0.4)[:, None]
    return out / (len(notes) * 3)


def drone(dur, root="D1"):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(root)
    v = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t + 0.3) + 0.25 * saw(f * 1.5, t)
    v = lp(v, 300) * (0.75 + 0.25 * np.sin(2 * np.pi * t / 9.0))
    noise = lp(hp(RNG.standard_normal(n), 2500), 6000) * 0.04 * (0.5 + 0.5 * np.sin(2 * np.pi * t / 13.0))
    return np.stack([v * 0.5 + noise, v * 0.5 + np.roll(noise, 900)], 1)


def pluck(f, dur=1.6, bright=3000):
    n = int(dur * SR)
    t = np.arange(n) / SR
    v = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t)
    return lp(v, bright) * np.exp(-t * 3.2) * np.minimum(1, t / 0.004)


def bell(f, dur=4.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    v = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 2)
         + 0.3 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 4))
    return v * np.exp(-t * 1.1) * np.minimum(1, t / 0.003)


def kick_soft(dur=0.9):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 42 + 50 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6.0)


def tick(dur=0.06):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return hp(RNG.standard_normal(n), 5000) * np.exp(-t * 90)


def add(buf, sig, t0, gain=1.0, pan=0.5):
    i = int(t0 * SR)
    if i >= len(buf):
        return
    if sig.ndim == 1:
        sig = np.stack([sig * (1 - pan) * 1.4, sig * pan * 1.4], 1)
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def reverb(x, secs=3.5, mix=0.35):
    n = int(secs * SR)
    t = np.arange(n) / SR
    ir = RNG.standard_normal((n, 2)) * np.exp(-t * 2.2)[:, None]
    ir = np.stack([lp(ir[:, c], 5000) for c in range(2)], 1)
    ir /= np.sqrt((ir ** 2).sum(0))
    wet = np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], 1)
    return x * (1 - mix) + wet * mix


def composer(duree):
    buf = np.zeros((int((duree + 1) * SR), 2))
    for (a, b, prog, cd, inten, couches) in SECTIONS:
        if a >= duree:
            continue
        b = min(b, duree + 1)
        t = a
        k = 0
        while t < b:
            nom = prog[k % len(prog)]
            notes = CH[nom]
            d = min(cd, b - t)
            over = max(1.6, 0.45 * d)  # recouvrement entre accords
            if "pad" in couches:
                bright = 900 + 1300 * inten
                add(buf, pad_chord(notes[1:], d + over, bright), t, 0.55 * inten)
            if "basse" in couches:
                f = hz(notes[0]) * 2
                nb = int((d + over) * SR)
                tt = np.arange(nb) / SR
                v = lp(saw(f, tt) + 0.6 * np.sin(2 * np.pi * f / 2 * tt), 380) * env_adsr(nb, 0.6, 1.2)
                add(buf, v, t, 0.32 * inten)
            if "arp" in couches:
                pas = 0.375 if inten > 0.7 else 0.5
                motif = [notes[2], notes[3], notes[4], notes[5], notes[4], notes[3]]
                s = t
                i = 0
                while s < t + d - 0.05:
                    f = hz(motif[i % len(motif)]) * 2
                    add(buf, pluck(f, 1.4, 2200 + 1200 * inten), s, 0.07 * inten, pan=0.3 + 0.4 * ((i * 0.37) % 1))
                    s += pas
                    i += 1
            if "cloches" in couches:
                for j, nt in enumerate([notes[3], notes[5], notes[4]]):
                    add(buf, bell(hz(nt) * 4, 5.0), t + j * d / 3, 0.045, pan=0.2 + 0.3 * j)
            if "coeur" in couches:
                s = t
                while s < t + d:
                    add(buf, kick_soft(), s, 0.38 * inten)
                    add(buf, kick_soft(), s + 0.32, 0.22 * inten)
                    s += 1.75
            if "pulse_lent" in couches:
                s = t
                while s < t + d:
                    add(buf, kick_soft(1.4), s, 0.22)
                    s += 3.5
            if "tic" in couches:
                s = t
                i = 0
                while s < t + d:
                    add(buf, tick(), s, 0.05 if i % 4 else 0.08, pan=0.65)
                    s += 0.375
                    i += 1
            if "tension" in couches:
                nb = int((d + over) * SR)
                tt = np.arange(nb) / SR
                f = hz(notes[1]) * 4
                v = np.sin(2 * np.pi * f * tt) * np.sin(2 * np.pi * f * 1.06 * tt)
                v = lp(v, 3000) * env_adsr(nb, d * 0.6, 1.0)
                add(buf, v, t, 0.06)
            if "drone" in couches:
                add(buf, drone(d + over, "D1" if nom.startswith("D") else notes[0][:-1] + "1"), t, 0.45)
            t += d
            k += 1
    buf = reverb(buf, 4.0, 0.4)
    # fondus
    n_in, n_out = int(4 * SR), int(6 * SR)
    buf[:n_in] *= np.linspace(0, 1, n_in)[:, None] ** 2
    end = int(duree * SR)
    buf[end - n_out:end] *= np.linspace(1, 0, n_out)[:, None] ** 1.5
    buf[end:] = 0
    buf = hp(buf.T, 30).T
    buf /= np.abs(buf).max() + 1e-9
    return buf[: end] * 0.89


if __name__ == "__main__":
    import wave
    out = sys.argv[1]
    duree = float(sys.argv[2]) if len(sys.argv) > 2 else 642.0
    x = composer(duree)
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(out, x.shape[0] / SR, "s")
