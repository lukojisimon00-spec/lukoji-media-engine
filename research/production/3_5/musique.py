"""Atelier 3.5 — musique de fond originale du pilote M-Pesa (composée et synthétisée ici, aucun droit tiers).

Style « explainer » calme : la mineur, 96 BPM, grille Am – F – C – G (une mesure par accord).
Instruments synthétisés (numpy) : nappe (accords doux), basse ronde, arpège « pluck », batterie légère
(grosse caisse, charleston, claquement). L'intensité suit le récit (séquences du calage 3.3) :
- SEQ-01 (accroche) : nappe + arpège clairsemé ;
- SEQ-02 à SEQ-05 : groove léger (basse, grosse caisse, charleston) ;
- SEQ-06 à SEQ-08 : arpège complet, claquement (croissance de M-Pesa) ;
- autour de la pause muette SC-38 : tout s'arrête, puis reprise ;
- SEQ-09 : retour au groove léger ; SEQ-10 : nappe seule, fondu final.
Le niveau final (et l'atténuation sous la voix) est réglé au mixage dans build_montage_v3.py.

Usage : python3 research/production/3_5/musique.py  → research/production/3_5/_clips/musique_fond.wav (48 kHz stéréo)
"""
from __future__ import annotations

import json
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SR = 48000
BPM = 96
BEAT = 60 / BPM
BAR = 4 * BEAT
rng = np.random.default_rng(7)

# grille : la mineur – fa majeur – do majeur – sol majeur (notes MIDI)
GRILLE = [
    {"basse": 45, "accord": [57, 60, 64], "arp": [69, 72, 76, 72]},   # Am
    {"basse": 41, "accord": [57, 60, 65], "arp": [69, 72, 77, 72]},   # F
    {"basse": 48, "accord": [55, 60, 64], "arp": [67, 72, 76, 72]},   # C
    {"basse": 43, "accord": [55, 59, 62], "arp": [67, 71, 74, 71]},   # G
]


def hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def env_adsr(n, a, r):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def nappe(note, d, detune=0.0):
    t = np.arange(int(d * SR)) / SR
    f = hz(note) * (1 + detune)
    s = sum(np.sin(2 * np.pi * f * k * t + k) / k ** 1.6 for k in range(1, 7))
    trem = 1 + 0.05 * np.sin(2 * np.pi * 0.25 * t)
    return s * trem * env_adsr(len(t), 0.6, 0.8)


def basse(note, d):
    t = np.arange(int(d * SR)) / SR
    f = hz(note)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    return s * env_adsr(len(t), 0.01, 0.12) * np.exp(-t * 1.2)


def pluck(note, d=0.5):
    t = np.arange(int(d * SR)) / SR
    f = hz(note)
    mod = np.sin(2 * np.pi * f * 2 * t) * 1.2 * np.exp(-t * 9)
    return np.sin(2 * np.pi * f * t + mod) * np.exp(-t * 6) * env_adsr(len(t), 0.003, 0.05)


def kick():
    t = np.arange(int(0.35 * SR)) / SR
    return np.sin(2 * np.pi * (48 + 90 * np.exp(-t * 30)) * t) * np.exp(-t * 9)


def hat():
    n = int(0.05 * SR)
    x = rng.standard_normal(n)
    x = np.diff(np.concatenate([[0], x]))          # passe-haut simple
    return x * np.exp(-np.arange(n) / SR * 70) * 0.35


def clap():
    n = int(0.18 * SR)
    x = rng.standard_normal(n)
    X = np.fft.rfft(x)
    fr = np.fft.rfftfreq(n, 1 / SR)
    X[(fr < 900) | (fr > 5000)] = 0
    x = np.fft.irfft(X, n)
    e = np.exp(-np.arange(n) / SR * 25)
    for k in (0.008, 0.016):
        e[int(k * SR):] += 0.6 * np.exp(-(np.arange(n - int(k * SR))) / SR * 25)
    return x * e


def poser(buf, s, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= buf.shape[1]:
        return
    j = min(buf.shape[1], i + len(s))
    buf[0, i:j] += s[: j - i] * g * np.sqrt((1 - pan) / 2)
    buf[1, i:j] += s[: j - i] * g * np.sqrt((1 + pan) / 2)


def sections(cal, duree):
    """intensité (0..1) par instrument, en fonction du temps"""
    seq = {q["sequence"]: q for q in cal["sequences"]}
    pause = next(s for s in cal["scenes"] if s["scene"] == "SC-38")
    p0 = next(s for s in cal["scenes"] if s["scene"] == "SC-37")["fin_s"]
    p1 = next(s for s in cal["scenes"] if s["scene"] == "SC-39")["debut_s"]
    del pause

    def niveau(t):
        n = {"nappe": 1.0, "basse": 0.0, "arp": 0.35, "kick": 0.0, "hat": 0.0, "clap": 0.0}
        if t >= seq["SEQ-02"]["coupe_debut_s"]:
            n.update(basse=0.8, arp=0.5, kick=0.8, hat=0.6)
        if t >= seq["SEQ-06"]["coupe_debut_s"]:
            n.update(basse=1.0, arp=0.9, kick=1.0, hat=0.8, clap=0.6)
        if p0 - BAR <= t < p1:                       # silence autour de la pause muette
            n = {k: (0.0 if k != "nappe" else 0.5) for k in n}
            if p0 <= t < p1:
                n["nappe"] = 0.0
        if t >= seq["SEQ-09"]["coupe_debut_s"] and t >= p1:
            n.update(basse=0.8, arp=0.6, kick=0.8, hat=0.6, clap=0.0)
        if t >= seq["SEQ-10"]["coupe_debut_s"]:
            n.update(basse=0.5, arp=0.4, kick=0.0, hat=0.3, clap=0.0)
        if t >= duree - 8:
            n = {k: v * max(0.0, (duree - t) / 8) for k, v in n.items()}
        return n
    return niveau


def composer(duree: float, cal: dict) -> np.ndarray:
    buf = np.zeros((2, int((duree + 2) * SR)))
    niveau = sections(cal, duree)
    nb = int(duree / BAR) + 1
    for b in range(nb):
        t0 = b * BAR
        ch = GRILLE[b % 4]
        n = niveau(t0)
        # nappe : accord tenu (deux voix légèrement désaccordées gauche/droite)
        if n["nappe"]:
            for note in ch["accord"]:
                poser(buf, nappe(note, BAR + 0.8, -0.003), t0, 0.10 * n["nappe"], -0.5)
                poser(buf, nappe(note, BAR + 0.8, +0.003), t0, 0.10 * n["nappe"], +0.5)
        for k in range(8):                       # croches
            t = t0 + k * BEAT / 2
            nk = niveau(t)
            if k % 4 == 0 and nk["kick"]:
                poser(buf, kick(), t, 0.55 * nk["kick"])
            if k in (2, 6) and nk["clap"]:
                poser(buf, clap(), t, 0.18 * nk["clap"], 0.1)
            if k % 2 == 1 and nk["hat"]:
                poser(buf, hat(), t, (0.22 if k % 4 == 3 else 0.15) * nk["hat"], 0.35)
            if k in (0, 3, 5) and nk["basse"]:
                poser(buf, basse(ch["basse"], BEAT * (1.4 if k == 0 else 0.9)), t, 0.32 * nk["basse"])
            # arpège : complet en section haute, une note sur deux sinon
            if nk["arp"] and (nk["arp"] > 0.6 or k % 2 == 0):
                note = ch["arp"][k % 4] + (12 if (b // 8) % 2 and k == 7 else 0)
                vel = 0.8 + 0.2 * rng.random()
                poser(buf, pluck(note), t, 0.09 * nk["arp"] * vel, -0.45 if k % 2 else 0.45)
    buf = buf[:, : int(duree * SR)]
    # écho léger (stéréo croisé) pour l'espace
    d = int(BEAT * 0.75 * SR)
    ec = np.zeros_like(buf)
    ec[0, d:] = buf[1, :-d] * 0.18
    ec[1, d:] = buf[0, :-d] * 0.18
    buf += ec
    buf /= np.max(np.abs(buf)) or 1
    return buf * 0.89


def main(sortie: Path | None = None, duree: float | None = None) -> Path:
    cal = json.loads((ROOT / "research/production/3_3/voix_off/calage.json").read_text(encoding="utf-8"))
    if duree is None:
        duree = json.loads((ROOT / "research/production/3_4/montage.json").read_text(encoding="utf-8"))["duree_totale_s"]
    sortie = sortie or HERE / "_clips" / "musique_fond.wav"
    sortie.parent.mkdir(parents=True, exist_ok=True)
    x = composer(duree, cal)
    with wave.open(str(sortie), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x.T, -1, 1) * 32767).astype("<i2").tobytes())
    print("musique :", sortie, f"{duree:.1f} s")
    return sortie


if __name__ == "__main__":
    main()
