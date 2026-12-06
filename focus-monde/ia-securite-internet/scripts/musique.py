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

# Tout est calé sur une grille de tempo unique, comme dans les vidéos de référence : les accords changent
# sur les mesures, la pulsation ne flotte jamais. Chaque chapitre relance une section (après un silence
# de respiration créé dans audio.py) ; la fin se résout sur un accord tenu au lieu d'un fondu linéaire.
BPM = 100
TEMPS = 60 / BPM          # 0,6 s
MESURE = 4 * TEMPS        # 2,4 s

# (début, progression, mesures par accord, intensité, couches)
SECTIONS = [
    (0.0, ["Dm", "Dsus"], 4, 0.55, {"drone", "pad", "arp_doux"}),
    (25.5, ["Dm", "Bb", "Dm", "Gm9"], 2, 0.65, {"pad", "pulse_lent", "arp"}),
    (61.2, ["Dm", "Bb", "F", "C"], 2, 0.62, {"pad", "arp", "basse", "tic"}),
    (130.4, ["Dm", "Gm", "Bb", "A"], 2, 0.74, {"pad", "basse", "coeur", "arp"}),
    (231.0, ["Gm", "A", "Dm", "A"], 2, 0.8, {"pad", "basse", "coeur", "tension"}),
    (279.6, ["Dm", "Bb", "Gm9", "A"], 4, 0.64, {"pad", "cloches", "drone", "arp_doux"}),
    (360.0, ["Dm", "Bb", "F", "C"], 2, 0.72, {"pad", "basse", "arp", "tic"}),
    (412.7, ["Gm", "Dm", "Bb", "A"], 2, 0.78, {"pad", "basse", "arp", "tic", "coeur"}),
    (456.6, ["Dm", "Bb", "F", "C"], 2, 0.68, {"pad", "arp", "basse", "cloches"}),
    (485.2, ["Dm", "Gm", "Dm", "A"], 2, 0.78, {"pad", "basse", "tension", "coeur"}),
    (538.7, ["Bb", "F", "C", "Dm"], 2, 0.66, {"pad", "arp", "basse"}),
    (600.0, ["Bb", "F", "C", "F"], 2, 0.76, {"pad", "arp", "cloches", "basse", "coeur"}),
]
ACCORD_FINAL = 636.0      # « au-delà des titres » : accord de fa tenu, qui s'éteint seul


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
    bornes = [sec[0] for sec in SECTIONS[1:]] + [ACCORD_FINAL]
    for (a, prog, nb_mes, inten, couches), b in zip(SECTIONS, bornes):
        cd = nb_mes * MESURE
        t, k = a, 0
        while t < b - 0.05:
            nom = prog[k % len(prog)]
            notes = CH[nom]
            d = min(cd, b - t)
            over = min(1.2, 0.3 * cd)
            if "pad" in couches:
                add(buf, pad_chord(notes[1:], d + over, 900 + 1300 * inten), t, 0.55 * inten)
            if "basse" in couches:
                # basse pulsée en croches, accent sur les temps forts
                f = hz(notes[0]) * 2
                s, i = t, 0
                while s < t + d - 0.01:
                    nb = int(TEMPS / 2 * 0.9 * SR)
                    tt = np.arange(nb) / SR
                    v = lp(saw(f, tt) + 0.6 * np.sin(2 * np.pi * f / 2 * tt), 300 + 200 * inten)
                    v *= np.exp(-tt * 6) * np.minimum(1, tt / 0.006)
                    add(buf, v, s, (0.30 if i % 2 == 0 else 0.18) * inten)
                    s += TEMPS / 2
                    i += 1
            if "arp" in couches or "arp_doux" in couches:
                doux = "arp" not in couches
                pas = TEMPS / 2 if (inten < 0.72 or doux) else TEMPS / 4
                motif = [notes[2], notes[3], notes[4], notes[5], notes[4], notes[3]]
                s, i = t, 0
                while s < t + d - 0.05:
                    f = hz(motif[i % len(motif)]) * 2
                    g = (0.045 if doux else 0.07) * inten * (1.0 if i % 4 == 0 else 0.75)
                    add(buf, pluck(f, 1.2, 2000 + 1200 * inten), s, g, pan=0.3 + 0.4 * ((i * 0.37) % 1))
                    s += pas
                    i += 1
            if "cloches" in couches:
                for j, nt in enumerate([notes[3], notes[5], notes[4]]):
                    add(buf, bell(hz(nt) * 4, 5.0), t + j * MESURE * nb_mes / 3, 0.045, pan=0.2 + 0.3 * j)
            if "coeur" in couches:
                s = t
                while s < t + d - 0.01:   # temps 1 et 3, + double croche d'appui
                    add(buf, kick_soft(), s, 0.34 * inten)
                    add(buf, kick_soft(), s + 2 * TEMPS, 0.26 * inten)
                    add(buf, kick_soft(), s + 3.5 * TEMPS, 0.14 * inten)
                    s += MESURE
            if "pulse_lent" in couches:
                s = t
                while s < t + d - 0.01:
                    add(buf, kick_soft(1.4), s, 0.22)
                    s += MESURE
            if "tic" in couches:
                s, i = t, 0
                while s < t + d - 0.01:
                    add(buf, tick(), s, 0.045 if i % 2 else 0.07, pan=0.65)
                    s += TEMPS / 2
                    i += 1
            if "tension" in couches:
                nb = int((d + over) * SR)
                tt = np.arange(nb) / SR
                f = hz(notes[1]) * 4
                v = np.sin(2 * np.pi * f * tt) * np.sin(2 * np.pi * f * 1.06 * tt)
                add(buf, lp(v, 3000) * env_adsr(nb, d * 0.6, 1.0), t, 0.06)
            if "drone" in couches:
                add(buf, drone(d + over, "D1" if nom.startswith("D") else notes[0][:-1] + "1"), t, 0.45)
            t += d
            k += 1
    # résolution finale : accord de fa tenu + cloche, qui s'éteint naturellement
    reste = duree - ACCORD_FINAL + 1
    add(buf, pad_chord(CH["F"][1:], reste, 1500), ACCORD_FINAL, 0.5)
    add(buf, drone(reste, "F1"), ACCORD_FINAL, 0.4)
    for j, nt in enumerate(["F4", "A4", "C5"]):
        add(buf, bell(hz(nt), 5.0), ACCORD_FINAL + j * TEMPS, 0.06, pan=0.35 + 0.15 * j)
    add(buf, kick_soft(1.6), ACCORD_FINAL, 0.35)
    buf = reverb(buf, 4.0, 0.4)
    # la musique démarre avec la voix (attaque courte), la fin n'est qu'un léger fondu de la queue
    n_in, n_out = int(0.25 * SR), int(1.5 * SR)
    buf[:n_in] *= np.linspace(0, 1, n_in)[:, None]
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
