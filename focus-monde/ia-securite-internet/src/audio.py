"""Effets sonores originaux (synthèse) calés sur le montage, puis mixage final.

usage : python3 src/audio.py
  -> audio/effets.wav, audio/mixage_final.wav (48 kHz stéréo, −14 LUFS intégrés, crête ≤ −1,5 dBTP)

La voix off est prioritaire : la musique est atténuée par compression latérale (sidechain) dès que la voix parle.
"""
import json
import os
import subprocess
import sys
import wave

import numpy as np
from scipy.signal import butter, sosfilt

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fm_style import RACINE  # noqa: E402
from montage import BEATS, DUREE_TOTALE, PLANS  # noqa: E402
import fm_kinetic as KI  # noqa: E402

SR = 48000
RNG = np.random.default_rng(5)
AUDIO = os.path.join(RACINE, "audio")


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo / (SR / 2), hi / (SR / 2)], "band", output="sos"), x)


def lp(x, fc):
    return sosfilt(butter(2, fc / (SR / 2), "low", output="sos"), x)


def hp(x, fc):
    return sosfilt(butter(2, fc / (SR / 2), "high", output="sos"), x)


def souffle(d=1.2, montee=True):
    """Whoosh : bruit filtré dont la bande balaie le spectre."""
    n = int(d * SR)
    t = np.linspace(0, 1, n)
    x = RNG.standard_normal(n)
    out = np.zeros(n)
    for k in range(8):
        a, b = k * n // 8, (k + 1) * n // 8
        f = 300 + (3000 if montee else 2000) * (t[a] if montee else 1 - t[a])
        out[a:b] = bp(x, max(80, f * 0.6), min(15000, f * 1.6))[a:b]
    env = np.sin(np.pi * t) ** 2 * (t if montee else 1 - t * 0.5)
    return out * env


def impact(d=1.6, f0=55):
    n = int(d * SR)
    t = np.arange(n) / SR
    f = f0 + 70 * np.exp(-t * 18)
    corps = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    queue = lp(RNG.standard_normal(n), 900) * np.exp(-t * 5) * 0.25
    return (corps + queue) * np.minimum(1, t / 0.003)


def clic(f=2400, d=0.09):
    n = int(d * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) * 0.6 + np.sin(2 * np.pi * f * 1.5 * t) * 0.3) * np.exp(-t * 55)


def carillon(d=1.2):
    n = int(d * SR)
    t = np.arange(n) / SR
    a = np.sin(2 * np.pi * 1318.5 * t) * np.exp(-t * 4)
    b = np.zeros(n)
    k = int(0.09 * SR)
    b[k:] = np.sin(2 * np.pi * 1760 * t[: n - k]) * np.exp(-t[: n - k] * 3.5)
    return (a + b) * 0.5


def glitch(d=0.7):
    n = int(d * SR)
    x = RNG.standard_normal(n)
    porte = (RNG.random(n // 600 + 1) > 0.45).repeat(600)[:n]
    craq = hp(x, 1500) * porte
    t = np.arange(n) / SR
    grave = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 4)
    return craq * np.exp(-t * 3) * 0.6 + grave * 0.7


def brouillage(d=1.6):
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    pas = int(0.045 * SR)
    for i in range(0, n - pas, pas):
        f = RNG.uniform(900, 3200)
        x[i:i + pas] += np.sin(2 * np.pi * f * t[:pas]) * np.exp(-t[:pas] * 60)
    return x * np.sin(np.pi * t / d)


def ajoute(buf, sig, t0, gain, pan=0.5):
    i = int(t0 * SR)
    if i < 0 or i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j, 0] += sig[: j - i] * gain * np.sqrt(1 - pan)
    buf[i:j, 1] += sig[: j - i] * gain * np.sqrt(pan)


def evenements():
    """Sons calés sur l'image : souffle à chaque transition, impact au mot-clé, clics sur les capsules."""
    ev = []  # (t, type)
    for j, p in enumerate(PLANS):
        tr = p.get("transition") or ("glisse" if j % 3 == 2 else "zoom")
        if j == 0:
            continue
        if tr == "noir":
            ev.append((p["t0"] - 0.9, "souffle"))
            ev.append((p["t0"] + 0.15, "impact"))
        elif tr in ("zoom", "glisse"):
            ev.append((p["t0"] - 0.3, "souffle_court"))
        if p["type"] == "flux":
            ev.append((p["t_faille"], "glitch"))
        if p["type"] == "analyse":
            ev.append((p["t0"] + p["t_trouve"], "carillon"))
        if p["type"] == "globe" and p.get("variante") == "fissure":
            ev.append((p["t0"] + p["t_fissure"], "glitch"))
        if p["type"] == "chiffrement":
            ev.append((p["t0"] + 6.4, "brouillage"))
            ev.append((p["t0"] + 10.3, "carillon"))
        if p["type"] == "fin":
            ev.append((p["t0"] + 1.0, "impact"))
    for o in BEATS:
        t0 = o["t"]
        if "chapitre" in o:
            ev.append((t0 + 0.35, "clic_grave"))
            continue
        if o.get("mot"):
            if "t_mot" in o:
                tm = o["t_mot"]
            elif o.get("dit"):
                tm = KI.t_mot(o["dit"], t0)
            else:
                tm = t0 + 0.4
            ev.append((tm, "impact_doux"))
        if o.get("swap"):
            ev.append((KI._quand(o["swap"][0], t0), "impact_doux"))
        for it in o.get("pills", []) or []:
            ev.append((KI._quand(it[0], t0), "clic"))
        if o.get("pill_haut") or o.get("icone"):
            ev.append((t0 + 0.1, "clic_grave"))
        if o.get("recherche"):
            ev.append((KI._quand(o["recherche"][0], t0), "clic"))
    ev.append((0.1, "souffle_long"))
    return sorted(e for e in ev if 0 <= e[0] < DUREE_TOTALE)


def effets():
    buf = np.zeros((int((DUREE_TOTALE + 2) * SR), 2))
    for t, typ in evenements():
        pan = 0.5 + RNG.uniform(-0.15, 0.15)
        if typ == "souffle":
            ajoute(buf, souffle(1.1), t, 0.20, pan)
        elif typ == "souffle_court":
            ajoute(buf, souffle(0.55), t, 0.09, pan)
        elif typ == "souffle_long":
            ajoute(buf, souffle(2.6), t, 0.16)
        elif typ == "impact":
            ajoute(buf, impact(), t, 0.42)
        elif typ == "impact_doux":
            ajoute(buf, impact(1.2, 62), t, 0.20)
        elif typ == "clic":
            ajoute(buf, clic(RNG.uniform(2000, 2800)), t, 0.07, pan)
        elif typ == "clic_grave":
            ajoute(buf, clic(1100, 0.12), t, 0.08, pan)
        elif typ == "carillon":
            ajoute(buf, carillon(), t, 0.06, 0.6)
        elif typ == "glitch":
            ajoute(buf, glitch(), t, 0.16)
        elif typ == "brouillage":
            ajoute(buf, brouillage(), t, 0.05)
    return buf[: int(DUREE_TOTALE * SR)]


def ecrire(chemin, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(chemin, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def run(cmd):
    print(" ".join(cmd[:6]), "…", flush=True)
    return subprocess.run(cmd, check=True, capture_output=True, text=True)


def main():
    fx = effets()
    ecrire(os.path.join(AUDIO, "effets.wav"), fx)
    voix = os.path.join(AUDIO, "voix_off.wav")
    musique = os.path.join(AUDIO, "musique_originale.wav")
    if not os.path.exists(musique):
        subprocess.run([sys.executable, os.path.join(RACINE, "scripts", "musique.py"), musique, str(DUREE_TOTALE)], check=True)
    pre = os.path.join(AUDIO, "_premix.wav")
    # voix : nettoyage léger (passe-haut 70 Hz), mono -> stéréo centré ;
    # musique : allégée dans les graves et les médiums de la voix, puis compressée par la voix (sidechain).
    graph = (
        "[0:a]aresample=48000,highpass=f=70,pan=stereo|c0=c0|c1=c0,volume=1.0,asplit=2[v][vsc];"
        "[1:a]aresample=48000,highpass=f=45,equalizer=f=2500:t=q:w=1.2:g=-4,volume=0.30[m];"
        "[m][vsc]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=700:makeup=1[md];"
        "[2:a]aresample=48000,volume=1.0[fx];"
        "[v][md][fx]amix=inputs=3:duration=first:normalize=0,apad=whole_dur=" + f"{DUREE_TOTALE}" + "[out]"
    )
    run(["ffmpeg", "-y", "-v", "error", "-i", voix, "-i", musique, "-i", os.path.join(AUDIO, "effets.wav"),
         "-filter_complex", graph.replace("duration=first", "duration=longest"), "-map", "[out]", "-t", f"{DUREE_TOTALE}",
         "-c:a", "pcm_s24le", pre])
    # normalisation EBU R128 en deux passes (YouTube : ≈ −14 LUFS)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", pre, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f",
                        "null", "-"], capture_output=True, text=True)
    js = json.loads(r.stderr[r.stderr.rindex("{"):r.stderr.rindex("}") + 1])
    af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:"
          f"measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
    final = os.path.join(AUDIO, "mixage_final.wav")
    run(["ffmpeg", "-y", "-v", "error", "-i", pre, "-af", af + ",aresample=48000", "-c:a", "pcm_s24le", final])
    os.remove(pre)
    print("mixage :", final)


if __name__ == "__main__":
    main()
