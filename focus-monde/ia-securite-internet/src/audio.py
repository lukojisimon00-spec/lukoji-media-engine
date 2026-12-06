"""Effets sonores originaux (synthèse) calés sur le montage, puis mixage final.

usage : python3 src/audio.py
  -> audio/effets.wav, audio/mixage_final.wav (48 kHz stéréo, −14 LUFS intégrés, crête ≤ −1,5 dBTP)

La voix off est prioritaire : la musique est atténuée par compression latérale (sidechain) dès que la voix parle.

Grammaire sonore tirée des trois vidéos de référence :
- une musique continue, sur une pulsation régulière, environ 20 dB sous la voix, qui remonte doucement dans les pauses ;
- avant chaque chapitre, la musique s'arrête net environ 0,5 s (silence de respiration), une montée y conduit, puis un
  impact grave relance une nouvelle section ; avant les questions clés (beats `drop=True`), la musique se creuse
  au lieu de s'arrêter ;
- des effets discrets qui suivent le mouvement du texte : petit souffle quand les mots arrivent en fouetté, « pop »
  sur les mots en or et les capsules, touches de clavier sur la barre de recherche, tic sur le compteur ;
- un souffle court à chaque transition d'image, dont le sommet tombe sur la coupe.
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


def pop(f=900, d=0.09):
    """« Pop » d'interface : sinus dont la hauteur tombe très vite (bulle)."""
    n = int(d * SR)
    t = np.arange(n) / SR
    fr = f * (1 + 0.8 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 40) * np.minimum(1, t / 0.002)


def fouet(d=0.18):
    """Petit souffle aigu pour un mot qui arrive en fouetté."""
    n = int(d * SR)
    t = np.linspace(0, 1, n)
    return hp(bp(RNG.standard_normal(n), 1800, 9000), 1500) * np.sin(np.pi * t) ** 2 * (0.4 + 0.6 * t)


def touche(d=0.035):
    n = int(d * SR)
    t = np.arange(n) / SR
    return (hp(RNG.standard_normal(n), 2500) * 0.6 + np.sin(2 * np.pi * RNG.uniform(1500, 2200) * t)) * np.exp(-t * 160)


def montee(d=1.2):
    """Montée (riser) : bruit et sinus qui grimpent jusqu'au point d'arrivée, coupés net."""
    n = int(d * SR)
    t = np.linspace(0, 1, n)
    x = RNG.standard_normal(n)
    out = np.zeros(n)
    for k in range(12):
        a, b = k * n // 12, (k + 1) * n // 12
        f = 400 + 6000 * t[a] ** 2
        out[a:b] = bp(x, max(100, f * 0.6), min(16000, f * 1.5))[a:b]
    ton = np.sin(2 * np.pi * np.cumsum(180 + 520 * t ** 2) / SR) * 0.35
    return (out + ton) * t ** 2.2


def _temps_mot(o):
    if "t_mot" in o:
        return o["t_mot"]
    if o.get("dit"):
        return KI.t_mot(o["dit"], o["t"])
    return o["t"] + 0.4


def silences_musique():
    """(début, fin, gain) : silences avant les chapitres, creux avant les questions clés."""
    z = []
    for o in BEATS:
        if "chapitre" in o:
            z.append((o["t"] - 0.55, o["t"] + 0.05, 0.0))
        elif o.get("drop"):
            tm = KI._quand(o["swap"][0], o["t"]) if o.get("swap") else _temps_mot(o)
            z.append((tm - 0.5, tm, 0.12))
    return z


def evenements():
    """Sons calés sur l'image (voir la grammaire sonore en tête de fichier)."""
    ev = []  # (t, type)
    for j, p in enumerate(PLANS):
        tr = p.get("transition") or ("glisse" if j % 3 == 2 else "zoom")
        if j == 0:
            continue
        if tr in ("zoom", "glisse"):
            ev.append((p["t0"] - 0.36, "souffle_court"))
        if p["type"] == "flux":
            ev.append((p["t_faille"], "glitch"))
        if p["type"] == "analyse":
            ev.append((p["t0"] + p["t_trouve"], "carillon"))
        if p["type"] == "globe" and p.get("variante") == "fissure":
            ev.append((p["t0"] + p["t_fissure"], "glitch"))
        if p["type"] == "chiffrement":
            ev.append((p["t0"] + 6.4, "brouillage"))
            ev.append((p["t0"] + 10.3, "carillon"))
    for o in BEATS:
        t0 = o["t"]
        if "chapitre" in o:
            ev.append((t0 - 1.25, "montee"))
            ev.append((t0, "impact"))
            ev.append((t0 + 0.3, "pop_grave"))
            ev.append((t0 + 0.65, "fouet"))
            continue
        if o.get("mot"):
            tm = _temps_mot(o)
            dits = o.get("dits")
            for i, lig in enumerate(o["mot"].split("\n")):
                tli = KI.t_mot(dits[i], t0) if dits else tm + i * 0.16
                ev.append((tli - 0.05, "fouet"))
                for jj, mot in enumerate(lig.split()):
                    if "*" in mot:
                        ev.append((tli + jj * 0.07 + 0.08, "pop"))
                        break
            if o.get("drop"):
                ev.append((tm - 1.2, "montee"))
                ev.append((tm, "impact_doux"))
        if o.get("swap"):
            ts = KI._quand(o["swap"][0], t0)
            if o.get("drop"):
                ev.append((ts - 1.2, "montee"))
                ev.append((ts + 0.05, "impact_doux"))
            ev.append((ts - 0.15, "fouet"))
            ev.append((ts + 0.12, "pop"))
        for it in o.get("pills", []) or []:
            ev.append((KI._quand(it[0], t0), "pop_bulle"))
        if o.get("pill_haut"):
            ev.append((KI._quand(o["pill_haut"][0], t0), "pop_bulle"))
        if o.get("icone"):
            ev.append((KI._quand(o["icone"][1], t0), "pop_grave"))
        if o.get("bulles"):
            for tb in o.get("t_bulles", []):
                ev.append((tb, "pop_bulle"))
        if o.get("recherche"):
            tr0 = KI._quand(o["recherche"][0], t0)
            ev.append((tr0, "pop_bulle"))
            for k, c in enumerate(o["recherche"][1]):
                if c != " ":
                    ev.append((tr0 + 0.45 + 0.045 * k, "touche"))
        if o.get("chiffre"):
            tc = o.get("t_chiffre") or KI.t_mot(o["dit_chiffre"], t0) if (o.get("t_chiffre") or o.get("dit_chiffre")) else t0
            for k in range(len(str(o["chiffre"]))):
                ev.append((tc + 0.11 * k, "pop"))
            ev.append((tc, "impact_doux"))
    # fin : petit impact sur le logo
    for p in PLANS:
        if p["type"] == "fin":
            ev.append((p["t0"] + 1.0, "impact_doux"))
    return sorted(e for e in ev if 0 <= e[0] < DUREE_TOTALE)


def effets():
    buf = np.zeros((int((DUREE_TOTALE + 2) * SR), 2))
    for t, typ in evenements():
        pan = 0.5 + RNG.uniform(-0.15, 0.15)
        if typ == "souffle_court":
            ajoute(buf, souffle(RNG.uniform(0.42, 0.55)), t, 0.075, pan)
        elif typ == "montee":
            ajoute(buf, montee(1.2), t, 0.07)
        elif typ == "impact":
            ajoute(buf, impact(), t, 0.40)
        elif typ == "impact_doux":
            ajoute(buf, impact(1.2, 62), t, 0.17)
        elif typ == "fouet":
            ajoute(buf, fouet(RNG.uniform(0.15, 0.2)), t, 0.05, pan)
        elif typ == "pop":
            ajoute(buf, pop(RNG.uniform(850, 1050)), t, 0.06, pan)
        elif typ == "pop_bulle":
            ajoute(buf, pop(RNG.uniform(600, 760), 0.11), t, 0.075, pan)
        elif typ == "pop_grave":
            ajoute(buf, pop(380, 0.14), t, 0.09)
        elif typ == "touche":
            ajoute(buf, touche(), t, 0.035, 0.5 + RNG.uniform(-0.1, 0.1))
        elif typ == "carillon":
            ajoute(buf, carillon(), t, 0.05, 0.6)
        elif typ == "glitch":
            ajoute(buf, glitch(), t, 0.13)
        elif typ == "brouillage":
            ajoute(buf, brouillage(), t, 0.045)
    return buf[: int(DUREE_TOTALE * SR)]


def lire(chemin):
    with wave.open(chemin) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels())
    return x.astype(np.float32) / 32768


def automatiser_musique(src, dst):
    """Applique les silences et les creux à la musique (rampes courtes, sans clic)."""
    x = lire(src).copy()
    g = np.ones(len(x), np.float32)
    for (a, b, niv) in silences_musique():
        ia, ib = int(a * SR), int(b * SR)
        r_in, r_out = int(0.09 * SR), int(0.03 * SR)
        if ia - r_in < 0 or ib + r_out > len(g):
            continue
        g[ia - r_in:ia] = np.minimum(g[ia - r_in:ia], np.linspace(1, niv, r_in))
        g[ia:ib] = np.minimum(g[ia:ib], niv)
        g[ib:ib + r_out] = np.minimum(g[ib:ib + r_out], np.linspace(niv, 1, r_out))
    ecrire(dst, x * g[:, None])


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
    brute = os.path.join(AUDIO, "musique_originale.wav")
    if not os.path.exists(brute) or "--musique" in sys.argv:
        subprocess.run([sys.executable, os.path.join(RACINE, "scripts", "musique.py"), brute, str(DUREE_TOTALE)], check=True)
    musique = os.path.join(AUDIO, "_musique_auto.wav")
    automatiser_musique(brute, musique)
    pre = os.path.join(AUDIO, "_premix.wav")
    # voix : nettoyage léger (passe-haut 70 Hz), mono -> stéréo centré ;
    # musique : allégée dans les graves et les médiums de la voix, puis compressée par la voix (sidechain).
    graph = (
        "[0:a]aresample=48000,highpass=f=70,pan=stereo|c0=c0|c1=c0,volume=1.0,apad,asplit=2[v][vsc];"
        "[1:a]aresample=48000,highpass=f=45,equalizer=f=2500:t=q:w=1.2:g=-4,volume=0.34[m];"
        # compression douce : la musique s'efface sous la voix (≈ −8 dB) et remonte sans à-coup dans les pauses
        "[m][vsc]sidechaincompress=threshold=0.025:ratio=4:knee=6:attack=60:release=900:makeup=1[md];"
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
    os.remove(musique)
    print("mixage :", final)


if __name__ == "__main__":
    main()
