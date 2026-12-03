"""Son des vidéos courtes LUKOJI : musique de fond rythmée et effets « motion design », tout en synthèse (numpy).

Aucune banque de sons, aucun service, aucun droit tiers. Le style suit les vidéos de référence envoyées par
l'utilisateur, mesurées le 03/12/2026 :
- musique pop/électro brillante, environ 117 BPM, grosse caisse régulière, accords « pluck » qui pompent ;
- effets denses, 3 à 4 par seconde :
  - montées (risers) qui finissent sur la révélation ;
  - basses qui tombent (boom) ;
  - glitchs sur les mots forts ;
  - sons synthé qui glissent en hauteur ;
  - clics d'interface, frappe au clavier, scintillements.

La musique reste sous la voix (environ 10 dB plus bas, et un peu plus quand la voix parle) : présente et
entraînante, jamais forte.
"""
from __future__ import annotations

import numpy as np

SR = 48000
BPM = 116
BEAT = 60 / BPM
BAR = 4 * BEAT
rng = np.random.default_rng(117)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def _t(d):
    return np.arange(int(d * SR)) / SR


def _env(n, a=0.005, r=0.1):
    t = np.arange(n) / SR
    e = np.exp(-t / r)
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    return e


def _bande(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))


def _scie(f, t, kmax=40, decl=0.0):
    """dent de scie à bande limitée ; decl > 0 : les harmoniques aiguës s'éteignent plus vite (effet « pluck »)"""
    s = np.zeros_like(t)
    for k in range(1, min(kmax, int(9000 / f)) + 1):
        a = 1 / k
        if decl:
            a = a * np.exp(-t * decl * k)
        s += a * np.sin(2 * np.pi * f * k * t + k)
    return s


def poser(buf, s, t, g=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= buf.shape[-1] or i + len(s) <= 0:
        return
    if i < 0:
        s, i = s[-i:], 0
    j = min(buf.shape[-1], i + len(s))
    if buf.ndim == 1:
        buf[i:j] += s[: j - i] * g
    else:
        buf[0, i:j] += s[: j - i] * g * np.sqrt((1 - pan) / 2)
        buf[1, i:j] += s[: j - i] * g * np.sqrt((1 + pan) / 2)


# ============================================================ musique
# grille Em – C – G – D (mi mineur, comme la référence la plus longue), voicings serrés
GRILLE = [
    {"basse": 40, "accord": [64, 67, 71], "arp": [76, 79, 83, 79]},
    {"basse": 36, "accord": [64, 67, 72], "arp": [76, 79, 84, 79]},
    {"basse": 43, "accord": [62, 67, 71], "arp": [74, 79, 83, 79]},
    {"basse": 38, "accord": [62, 66, 69], "arp": [74, 78, 81, 78]},
]


def kick():
    t = _t(0.32)
    f = 48 + 110 * np.exp(-t * 32)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(len(t), 0.001, 0.11) + 0.25 * _bande(rng.standard_normal(len(t)), 1500, 6000) * _env(len(t), 0.0005, 0.004)


def clap():
    n = int(0.25 * SR)
    b = _bande(rng.standard_normal(n), 900, 7000)
    e = np.zeros(n)
    for k, d in enumerate((0, 0.011, 0.022)):
        i = int(d * SR)
        e[i:] += _env(n - i, 0.0005, 0.012 if k < 2 else 0.07)
    return b * e * 0.7


def hat(ouvert=False):
    n = int((0.16 if ouvert else 0.05) * SR)
    return _bande(rng.standard_normal(n), 7000, 16000) * _env(n, 0.0005, 0.05 if ouvert else 0.012)


def pluck(m, d=0.35):
    t = _t(d)
    return (_scie(hz(m), t, 30, 0.9) + 0.6 * _scie(hz(m) * 1.004, t, 30, 0.9)) * _env(len(t), 0.002, 0.16)


def pad(m, d):
    t = _t(d)
    s = sum(_scie(hz(m) * (1 + dt), t, 10) for dt in (-0.006, 0.0, 0.007))
    a = np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.3)
    return s * a / 3


def sub(m, d):
    t = _t(d)
    return np.sin(2 * np.pi * hz(m) * t) * np.minimum(1, (d - t) / 0.03) * np.minimum(1, t / 0.005) + 0.15 * np.sin(4 * np.pi * hz(m) * t)


def cloche(m, d=0.6):
    t = _t(d)
    f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 8)) * _env(len(t), 0.001, 0.22)


def musique(duree, niveau):
    """niveau(t) -> dict d'intensités 0..1 : pad, pluck, sub, kick, clap, hat, arp, filtre (0 = étouffé)"""
    L = np.zeros((2, int((duree + 3) * SR)))      # batterie, basse
    M = np.zeros_like(L)                          # partie mélodique (pompée par la grosse caisse)
    pompe = np.ones(L.shape[1])
    for b in range(int(duree / BAR) + 1):
        t0 = b * BAR
        ch = GRILLE[b % 4]
        n0 = niveau(t0)
        if n0["pad"]:
            for m in ch["accord"]:
                poser(M, pad(m - 12, BAR + 0.3), t0, 0.05 * n0["pad"], -0.4 + 0.4 * (m % 3))
        for k in range(16):                           # doubles croches
            t = t0 + k * BEAT / 4
            n = niveau(t)
            if k % 4 == 0 and n["kick"]:
                poser(L, kick(), t, 0.75 * n["kick"])
                i = int(t * SR)
                e = 1 - 0.6 * n["kick"] * np.exp(-np.arange(int(BEAT * SR)) / SR / 0.11)
                pompe[i: i + len(e)] = np.minimum(pompe[i: i + len(e)], e[: len(pompe) - i])
            if k in (4, 12) and n["clap"]:
                poser(L, clap(), t, 0.42 * n["clap"], 0.05)
            if n["hat"] and k % 2 == 0:
                poser(L, hat(ouvert=k % 4 == 2), t, (0.16 if k % 4 == 2 else 0.07) * n["hat"], 0.4)
            if n["sub"] and k in (2, 6, 10, 14, 0, 8):
                poser(L, sub(ch["basse"], BEAT / 2 * 0.9), t, 0.30 * n["sub"])
            if n["pluck"] and k in (0, 3, 6, 10, 12):          # rythme syncopé de la référence
                for j, m in enumerate(ch["accord"]):
                    poser(M, pluck(m, 0.3), t, 0.045 * n["pluck"], (-0.5, 0, 0.5)[j])
            if n["arp"] and k % 2 == 1:
                poser(M, cloche(ch["arp"][(k // 2) % 4], 0.4), t, 0.05 * n["arp"], -0.6 if k % 4 == 1 else 0.6)
    M *= pompe
    # étouffement (passe-bas) pour les intros et la pause : appliqué par blocs selon niveau()["filtre"]
    out = L + M
    bloc = int(BAR * SR)
    for i in range(0, out.shape[1], bloc):
        f = niveau(i / SR).get("filtre", 1.0)
        if f < 1:
            for c in range(2):
                X = np.fft.rfft(out[c, i: i + bloc])
                fr = np.fft.rfftfreq(len(out[c, i: i + bloc]), 1 / SR)
                X *= 1 / (1 + (fr / (300 + 6000 * f)) ** 4)
                out[c, i: i + bloc] = np.fft.irfft(X, len(out[c, i: i + bloc]))
    # écho croisé
    d = int(BEAT * 0.75 * SR)
    ec = np.zeros_like(out)
    ec[0, d:] = out[1, :-d] * 0.15
    ec[1, d:] = out[0, :-d] * 0.15
    out = (out + ec)[:, : int(duree * SR)]
    k = int(0.02 * SR)
    out[:, :k] *= np.linspace(0, 1, k)
    return out / (np.max(np.abs(out)) or 1) * 0.89


# ============================================================ effets sonores
def whoosh(d=0.45, monte=True):
    n = int(d * SR)
    b = rng.standard_normal(n)
    t = np.linspace(0, 1, n)
    out = np.zeros(n)
    for i, (lo, hi) in enumerate([(150, 500), (500, 1300), (1300, 3200), (3200, 9000)]):
        pos = t if monte else 1 - t
        out += _bande(b, lo, hi) * np.exp(-((pos - i / 3) ** 2) / 0.07)
    return out * np.sin(np.pi * t) ** 1.4


def riser(d=1.0):
    """montée : souffle qui s'ouvre + note qui glisse vers l'aigu, avec trémolo qui accélère ; coupe net à la fin"""
    t = _t(d)
    u = t / d
    souffle = whoosh(d, True) * u ** 1.5
    f = 220 * 2 ** (3 * u ** 1.6)
    ton = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35 * u ** 2
    trem = 0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(4 + 26 * u ** 2) / SR)
    s = (souffle + ton) * trem
    s[-int(0.01 * SR):] *= np.linspace(1, 0, int(0.01 * SR))
    return s


def boom(d=1.3):
    t = _t(d)
    f = 34 + 70 * np.exp(-t * 5)
    corps = np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(len(t), 0.002, 0.45)
    souffle = _bande(rng.standard_normal(len(t)), 60, 900) * _env(len(t), 0.002, 0.18) * 0.5
    return corps + souffle


def glitch(d=0.28):
    out = np.zeros(int(d * SR))
    i = 0
    while i < len(out):
        n = int(rng.uniform(0.014, 0.04) * SR)
        f = rng.choice([220, 330, 440, 660, 880, 1320, 1760])
        t = np.arange(n) / SR
        s = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 if rng.random() < 0.5 else _bande(rng.standard_normal(n), 2000, 9000)
        if rng.random() < 0.25:
            s = s * 0
        out[i: i + n] += s[: len(out) - i] * np.linspace(1, 0.4, n)[: len(out) - i]
        i += n
    return out * np.linspace(1, 0.3, len(out))


def bloop(f0=500, f1=1300, d=0.32):
    """note synthé qui glisse (courbes de la référence)"""
    t = _t(d)
    u = t / d
    f = f0 + (f1 - f0) * np.sin(np.pi / 2 * np.minimum(1, u * 1.6)) + 25 * np.sin(2 * np.pi * 9 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.3 * np.sin(2 * ph)) * _env(len(t), 0.004, d / 2.5)


def scintille(d=0.9):
    out = np.zeros(int(d * SR))
    for k, m in enumerate([88, 91, 95, 100, 103, 107]):
        poser(out, cloche(m, 0.5), k * 0.055, 0.6 - k * 0.06)
    return out


def clic():
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    return (_bande(rng.standard_normal(n), 2500, 12000) * 0.7 + np.sin(2 * np.pi * 3200 * t)) * _env(n, 0.0003, 0.004)


def tic_texte():
    """petit souffle aigu pour l'apparition d'un mot"""
    n = int(0.16 * SR)
    return _bande(rng.standard_normal(n), 3500, 12000) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2 * 0.5


def pop(f0=700, d=0.08):
    t = _t(d)
    f = f0 * (1 - 0.5 * t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(len(t), 0.001, d / 4)


def frappe(d):
    out = np.zeros(int((d + 0.1) * SR))
    n = int(0.03 * SR)
    for t in np.arange(0, d, 0.055) + rng.uniform(0, 0.012, len(np.arange(0, d, 0.055))):
        s = _bande(rng.standard_normal(n), 1500, 8000) * _env(n, 0.0005, 0.006) * rng.uniform(0.6, 1)
        poser(out, s, t)
    return out


def notif():
    out = np.zeros(int(0.6 * SR))
    poser(out, cloche(91, 0.4), 0.0, 0.8)
    poser(out, cloche(96, 0.45), 0.12, 0.8)
    return out


def caisse():
    """tiroir-caisse : deux clics, puis une clochette"""
    out = np.zeros(int(0.9 * SR))
    poser(out, clic(), 0.0)
    poser(out, clic(), 0.06, 0.7)
    poser(out, cloche(100, 0.6), 0.1, 0.8)
    poser(out, cloche(96, 0.6), 0.1, 0.5)
    return out


def compteur(d):
    out = np.zeros(int((d + 0.1) * SR))
    t = 0.0
    while t < d:
        poser(out, clic() * 0.6, t)
        t += 0.045 + 0.07 * (t / d) ** 2
    poser(out, cloche(96, 0.5), d, 0.7)
    return out


# nom -> (fabrique, crête relative en dB par rapport à SFX_DB)
SONS = {
    "whoosh": (lambda: whoosh(0.45), -1), "whoosh_court": (lambda: whoosh(0.28), -4), "retour": (lambda: whoosh(0.35, False), -4),
    "boom": (lambda: boom(), 0), "glitch": (lambda: glitch(), -9), "bloop": (lambda: bloop(), -9),
    "bloop_bas": (lambda: bloop(900, 380, 0.3), -9), "scintille": (lambda: scintille(), -7), "clic": (lambda: clic(), -4),
    "texte": (lambda: tic_texte(), -13), "pop": (lambda: pop(), -8), "notif": (lambda: notif(), -4), "caisse": (lambda: caisse(), -4),
}


def norm(x, db):
    m = np.max(np.abs(x)) or 1
    return x / m * 10 ** (db / 20)


def piste_effets(evenements, duree, sfx_db=-12.0):
    """evenements : [(t, nom) | (t, (\"riser\"|\"frappe\"|\"compteur\", durée))] ; un riser finit exactement à t"""
    piste = np.zeros(int((duree + 2) * SR))
    cache = {}
    for t, nom in evenements:
        if isinstance(nom, tuple):
            genre, d = nom
            if genre == "riser":
                s, t = norm(riser(d), sfx_db - 4), t - d
            elif genre == "frappe":
                s = norm(frappe(d), sfx_db - 7)
            else:
                s = norm(compteur(d), sfx_db - 8)
        else:
            if nom not in cache:
                f, rel = SONS[nom]
                cache[nom] = norm(f(), sfx_db + rel)
            s = cache[nom]
        poser(piste, s, t)
    piste = piste[: int(duree * SR)]
    k = int(1.5 * SR)
    piste[-k:] *= np.linspace(1, 0, k)
    return np.tanh(piste * 1.1) / 1.1
