"""Atelier 3.5 — montage v3 du pilote M-Pesa : motion design sur tous les plans + effets sonores.

Rien de fixe à l'écran : chaque plan est rendu image par image (30 i/s) par le moteur d'animation
(research/production/3_2/outils/moteur_anim.js) : textes mot à mot, chiffres qui défilent, cartes et dessins
qui se tracent, points qui surgissent, documents qui glissent, photos en lent zoom, léger travelling continu.

La timeline est celle du montage v2 (research/production/3_4/montage.json, calée sur la voix off à l'atelier 3.3).
La voix off reçue est posée telle quelle à t = 0 : ni coupée, ni accélérée, ni ralentie, ni retouchée en volume.
Les effets sonores sont synthétisés ici (numpy, aucune banque de sons, aucun droit tiers) et mixés sous la voix.

Usage : python3 research/production/3_5/build_montage_v3.py <voix_off.wav>
Sortie : research/production/3_5/rendu/MPESA_montage_v3.mp4, research/production/3_5/montage_v3.json.
"""
from __future__ import annotations

import importlib.util
import json
import math
import os
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
P34 = ROOT / "research/production/3_4"
_spec = importlib.util.spec_from_file_location("bm", P34 / "build_montage.py")
bm = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(bm)

RENDER = bm.RENDER
# charte de marque (fournie par l'utilisateur le 03/12/2026) : filigrane animé en haut à gauche, carte slogan en fin de vidéo
FILIGRANE_ANIME = ROOT / "brand/animations/filigrane_anime_fond_vert_720x240.mp4"
CARTE_SLOGAN = ROOT / "brand/animations/intro_slogan_1920x1080.mp4"
FILI_ECHELLE, FILI_X, FILI_Y = 0.4, 59, 26        # symbole + LUKOJI ≈ 212 × 68 px, coin haut gauche (zone filigrane)
_sm = importlib.util.spec_from_file_location("mus", HERE / "musique.py")
mus = importlib.util.module_from_spec(_sm)
_sm.loader.exec_module(mus)
FRAMES = HERE / "_frames"      # ignoré par git
TMP = HERE / "_clips"          # ignoré par git
OUT = HERE / "rendu"           # ignoré par git
VERSION = "v3"
FPS = 30
SR = 48000
WORKERS = 4
INSERTS = json.loads((HERE / "textes_motion.json").read_text(encoding="utf-8"))["plans"]
MUSIQUE_DB = -19.0             # gain appliqué à la musique (moyenne ≈ −35 dBFS avant l'atténuation sous la voix)
SFX_DB = -20.0                 # niveau de crête des effets (dBFS) ; la voix reste à son niveau d'origine


def run(cmd, **kw):
    subprocess.run(cmd, check=True, **kw)


# ---------------------------------------------------------------- effets sonores (synthèse)
rng = np.random.default_rng(2026)


def _t(d):
    return np.arange(int(d * SR)) / SR


def _env(n, a=0.005, r=None):
    """enveloppe attaque linéaire + décroissance exponentielle"""
    t = np.arange(n) / SR
    r = r or (n / SR) / 5
    e = np.exp(-t / r)
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    return e


def _passe_bande(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))


def whoosh(d=0.45, montant=True):
    n = int(d * SR)
    bruit = rng.standard_normal(n)
    # balayage de filtre : somme de bandes dont le poids glisse dans le temps
    out = np.zeros(n)
    bandes = [(200, 600), (600, 1500), (1500, 3500), (3500, 8000)]
    t = np.linspace(0, 1, n)
    for i, (lo, hi) in enumerate(bandes):
        c = i / (len(bandes) - 1)
        pos = t if montant else 1 - t
        poids = np.exp(-((pos - c) ** 2) / 0.08)
        out += _passe_bande(bruit, lo, hi) * poids
    env = np.sin(np.pi * t) ** 1.5
    return out * env


def pop(f0=520, d=0.09):
    t = _t(d)
    f = f0 * (1 - 0.45 * t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(len(t), 0.002, d / 4)


def tic(f0=2400, d=0.025):
    t = _t(d)
    return (np.sin(2 * np.pi * f0 * t) + 0.3 * rng.standard_normal(len(t))) * _env(len(t), 0.0005, d / 5)


def ding(f0=1320, d=0.9):
    t = _t(d)
    s = sum(a * np.sin(2 * np.pi * f0 * k * t) * np.exp(-t * (3 + 2 * k)) for k, a in ((1, 1), (2.01, 0.35), (2.76, 0.18)))
    return s * _env(len(t), 0.002, d)


def sms(d=0.55):
    a = ding(1568, 0.3)
    b = ding(2093, 0.35)
    out = np.zeros(int(d * SR))
    out[: len(a)] += a
    k = int(0.13 * SR)
    out[k: k + len(b)] += b
    return out


def impact(d=0.7):
    t = _t(d)
    f = 95 * np.exp(-t * 3) + 38
    corps = np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(len(t), 0.002, 0.22)
    claque = _passe_bande(rng.standard_normal(len(t)), 80, 2500) * _env(len(t), 0.001, 0.03)
    return corps + 0.4 * claque


def thump(d=0.35):
    t = _t(d)
    return np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 20)) * t) * _env(len(t), 0.002, 0.08)


def swish(d=0.4):
    return whoosh(d, montant=False) * 0.55


def montee(d=0.7):
    t = _t(d)
    f = 300 + 500 * (t / d) ** 1.5
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.35


def papier(d=0.35):
    n = int(d * SR)
    return _passe_bande(rng.standard_normal(n), 900, 6000) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2 * 0.6


def billets(d=0.9):
    out = np.zeros(int(d * SR))
    for k in range(5):
        s = papier(0.12)
        i = int((0.05 + k * 0.13) * SR)
        out[i: i + len(s)] += s * (1 - k * 0.1)
    c = ding(3100, 0.4) * 0.4
    i = int(0.62 * SR)
    out[i: i + len(c)] += c[: len(out) - i]
    return out


def compteur(d):
    out = np.zeros(int((d + 0.05) * SR))
    t, k = 0.0, 0
    while t < d:
        s = tic(1800 + 1400 * t / max(d, 0.1), 0.02) * 0.7
        i = int(t * SR)
        out[i: i + len(s)] += s[: len(out) - i]
        k += 1
        t += 0.05 + 0.06 * (t / d) ** 2      # ralentit comme le compteur
    return out


def frappe(d):
    """touches de clavier, une par lettre"""
    out = np.zeros(int((d + 0.1) * SR))
    n = int(0.03 * SR)
    for t in np.linspace(0, d, max(2, int(d / 0.06))):
        s = _passe_bande(rng.standard_normal(n), 1500, 7000) * _env(n, 0.0005, 0.006)
        i = int(t * SR)
        out[i: i + n] += s[: len(out) - i]
    return out


def cascade(d=0.5):
    out = np.zeros(int(d * SR))
    for k in range(9):
        s = tic(1500 + 120 * k, 0.018) * 0.5
        i = int(k * d / 10 * SR)
        out[i: i + len(s)] += s
    return out


def drapeau_son():
    s = papier(0.3)
    p = pop(640, 0.08) * 0.6
    s[: len(p)] += p
    return s


def norm(x, db):
    m = np.max(np.abs(x)) or 1
    return x / m * 10 ** (db / 20)


# relative à SFX_DB
SONS = {
    "whoosh": (lambda: whoosh(), -2), "texte": (lambda: pop(700, 0.07), -10), "titre": (lambda: pop(480, 0.11), -6),
    "pop": (lambda: pop(900, 0.06), -9), "trace": (lambda: swish(0.45), -8), "surgit": (lambda: thump(), -4),
    "impact_chiffre": (lambda: ding(1760, 0.5), -9), "cascade": (lambda: cascade(), -8), "montee": (lambda: montee(), -9),
    "carte": (lambda: papier(), -7), "trait": (lambda: swish(0.3), -11), "drapeau": (lambda: drapeau_son(), -6),
    "passage": (lambda: whoosh(0.35, montant=True), -4), "sortie": (lambda: whoosh(0.3, montant=False), -7),
    "sms": (lambda: sms(), -1), "billets": (lambda: billets(), -2), "impact": (lambda: impact(), 0),
}
# effets propres au récit (placés sur le plan, au décalage indiqué)
SPECIAUX = {"SC-03": [(0.35, "sms")], "SC-19": [(0.5, "sms")], "SC-18": [(0.2, "billets")],
            "SC-04": [(0.1, "impact")], "SC-28": [(0.1, "impact")], "SC-37": [(0.1, "impact")]}
PRIORITE = ["drapeau", "titre", "surgit", "carte", "trace", "pop", "cascade", "montee", "texte", "trait"]


def evenements_sonores(plans):
    evs = []
    for i, p in enumerate(plans):
        sc, t0 = p["scene"], p["debut_s"]
        if i > 0 and sc != "SC-38":
            evs.append((t0 - 0.22, "whoosh", None))
        for dt, nom in SPECIAUX.get(sc, []):
            evs.append((t0 + dt, nom, None))
        ins = INSERTS.get(sc, [])
        for x in ins:
            evs.append((x["debut_s"] - 0.05, "passage", None))
            if x["style"] == "frappe":
                evs.append((x["debut_s"] + 0.2, "frappe", min(0.9, 0.06 * len(x["texte"]))))
            elif x["style"] in ("orange", "chute"):
                evs.append((x["debut_s"] + 0.3, "titre", None))
            evs.append((x["fin_s"] - 0.3, "sortie", None))
        dans_insert = lambda t: any(x["debut_s"] - 0.2 <= t0 + t <= x["fin_s"] for x in ins)
        f = FRAMES / sc / "evenements.json"
        if not f.exists():
            continue
        brut = json.loads(f.read_text())
        # compteurs : toujours gardés (ce sont les chiffres du récit)
        for e in brut:
            if e["type"].startswith("compteur:"):
                evs.append((t0 + e["t"], "compteur", float(e["type"].split(":")[1])))
            elif e["type"] == "impact":
                evs.append((t0 + e["t"], "impact_chiffre", None))
        # autres : au plus 3 par plan, espacés d'au moins 0,3 s, par priorité, sans doubler un effet spécial
        autres = [e for e in brut if e["type"] in PRIORITE and e["t"] < p["duree_s"] - 0.3 and not dans_insert(e["t"])]
        autres.sort(key=lambda e: (PRIORITE.index(e["type"]), e["t"]))
        gardes = []
        for e in autres:
            if len(gardes) >= 3:
                break
            if all(abs(e["t"] - g["t"]) >= 0.3 for g in gardes) and not (sc in SPECIAUX and e["t"] < 0.8):
                gardes.append(e)
        evs += [(t0 + e["t"], e["type"], None) for e in gardes]
    return sorted(evs)


def piste_sfx(evs, duree):
    piste = np.zeros(int((duree + 1) * SR))
    cache = {}
    for t, nom, arg in evs:
        if nom == "compteur":
            s = norm(compteur(arg), SFX_DB - 12)
        elif nom == "frappe":
            s = norm(frappe(arg), SFX_DB - 6)
        else:
            if nom not in cache:
                f, rel = SONS[nom]
                cache[nom] = norm(f(), SFX_DB + rel)
            s = cache[nom]
        i = max(0, int(t * SR))
        j = min(len(piste), i + len(s))
        piste[i:j] += s[: j - i]
    # fondu de sortie sur les 2 dernières secondes, limiteur doux
    piste = piste[: int(duree * SR)]
    k = int(2 * SR)
    piste[-k:] *= np.linspace(1, 0, k)
    return np.tanh(piste * 1.2) / 1.2


def ecrire_wav(x, f):
    with wave.open(str(f), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


# ---------------------------------------------------------------- montage
def main(wav: str) -> int:
    m = json.loads((P34 / "montage.json").read_text(encoding="utf-8"))
    lock = {v["etape"]: v for v in json.loads(bm.LOCK.read_text(encoding="utf-8"))["validations"]}
    sb = json.loads(bm.SB.read_text(encoding="utf-8"))
    if bm.sha(sb) != lock["storyboard"]["versions"]["storyboard"]["sha256"]:
        raise SystemExit("ARRÊT : storyboard non conforme au verrou")
    duree_audio = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]))
    if abs(duree_audio - m["voix_off_duree_s"]) > 0.01:
        raise SystemExit("ARRÊT : ce fichier audio n'est pas la voix off calée")
    plans = m["plans"]
    fin_totale = m["duree_totale_s"]

    # 1. rendu animé, en parallèle
    FRAMES.mkdir(exist_ok=True)
    durees = {p["scene"]: p["duree_s"] for p in plans}
    # textes en motion design qui passent (textes_motion.py), en temps relatif au début de chaque plan
    anim = {}
    for p in plans:
        t0 = p["debut_s"]
        anim[p["scene"]] = {"duree": p["duree_s"], "inserts": [
            {"debut": round(x["debut_s"] - t0, 3), "fin": round(x["fin_s"] - t0, 3), "texte": x["texte"], "style": x["style"]}
            for x in INSERTS.get(p["scene"], [])]}
    (FRAMES / "durees.json").write_text(json.dumps(anim, ensure_ascii=False))
    a_rendre = [p["scene"] for p in plans if p["scene"] != "SC-38"]
    if os.environ.get("SANS_RENDU") != "1":
        a_rendre.sort(key=lambda s: -durees[s])
        lots = [[] for _ in range(WORKERS)]
        charge = [0.0] * WORKERS
        for s in a_rendre:
            k = charge.index(min(charge))
            lots[k].append(s)
            charge[k] += durees[s]
        procs = []
        for k, lot in enumerate(lots):
            env = dict(os.environ, SPEC=str(P34 / "spec_montage.json"), OUT=str(FRAMES / f"_controle{k}"), THEMES="chaine", LOGO="0",
                       ANIM=str(FRAMES / "durees.json"), FRAMES=str(FRAMES), SCENES=",".join(lot))
            procs.append(subprocess.Popen(["node", str(RENDER)], env=env, cwd=RENDER.parent))
        if any(p.wait() for p in procs):
            raise SystemExit("ARRÊT : rendu animé en échec")

    # 2. un clip par plan
    TMP.mkdir(exist_ok=True)
    enc = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-pix_fmt", "yuv420p"]
    liste = []
    for p in plans:
        sc = p["scene"]
        n = max(1, round(p["duree_s"] * FPS))
        f = TMP / f"{sc}.mp4"
        if sc == "SC-38":
            run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=c=0x0B0B0B:s=1920x1080:r={FPS}", "-frames:v", str(n), *enc, str(f)])
        elif sc in bm.VIDEOS:
            fichier, t0 = bm.VIDEOS[sc]
            fondu = f",fade=t=out:st={p['duree_s'] - 1.5:.3f}:d=1.5" if sc == "SC-50" else ""
            if sc == "SC-50":
                base = f"[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1,fps={FPS}[v];"
            else:
                base = (f"[0:v]fps={FPS},split[a][b];[a]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,boxblur=30:2,eq=brightness=-0.15[bg];"
                        f"[b]scale=-2:1080:force_original_aspect_ratio=decrease[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1[v];")
            vf = base + f"[v][1:v]overlay=0:0:eof_action=repeat,trim=end_frame={n}{fondu}[o]"
            run(["ffmpeg", "-v", "error", "-y", "-ss", str(t0), "-i", str(bm.MED / fichier), "-framerate", str(FPS), "-i", str(FRAMES / sc / "%05d.png"),
                 "-filter_complex", vf, "-map", "[o]", "-an", "-frames:v", str(n), *enc, str(f)])
        else:
            run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", str(FRAMES / sc / "%05d.jpg"), "-frames:v", str(n), *enc, str(f)])
        liste.append(f"file '{f.name}'")
        print(sc, f"{p['debut_s']:.2f}→{p['fin_s']:.2f}", flush=True)
    # fin de vidéo : carte slogan « INNOVER · CRÉER · IMPACTER » (animation de marque)
    outro = TMP / "ZZ_carte_slogan.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-i", str(CARTE_SLOGAN), "-vf", f"fps={FPS},scale=1920:1080,setsar=1", "-an", *enc, str(outro)])
    duree_outro = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(outro)]))
    liste.append(f"file '{outro.name}'")
    fin_video = round(fin_totale + duree_outro, 3)
    (TMP / "liste.ffconcat").write_text("\n".join(liste) + "\n")

    # 3. effets sonores
    evs = evenements_sonores(plans)
    sfx = TMP / "effets.wav"
    evs = sorted(evs + [(fin_totale - 0.22, "whoosh", None)])      # passage vers la carte slogan
    ecrire_wav(piste_sfx(evs, fin_video), sfx)
    # 3 bis. musique de fond originale (musique.py)
    musique = mus.main(TMP / "musique_fond.wav", fin_video)

    # 4. assemblage : logo, voix d'origine (gain 1), effets dessous
    OUT.mkdir(exist_ok=True)
    final = OUT / f"MPESA_montage_{VERSION}.mp4"
    k0 = next(p["debut_s"] for p in plans if p["scene"] == "SC-50")
    noirs = [(p["debut_s"], p["fin_s"]) for p in plans if p["scene"] in ("SC-38", *bm.PHOTOS, *bm.VIDEOS)]
    cond_photo = "+".join([f"between(t,{k0},{fin_totale})"] + [f"between(t,{a},{b})" for a, b in noirs])
    ins_abs = [(x["debut_s"], x["fin_s"]) for v in INSERTS.values() for x in v]
    cond_blanc = f"({cond_photo})*not(" + "+".join(f"between(t,{a},{b})" for a, b in ins_abs) + ")" if ins_abs else cond_photo
    # filigrane animé : fond vert incrusté, le symbole se dessine au début puis le logo reste ; version blanche sur les
    # photos / vidéos, noire sur les fonds clairs ; absent pendant la carte slogan finale (qui porte déjà le logo)
    w = round(720 * FILI_ECHELLE)
    vf = (f"[1:v]fps={FPS},chromakey=0x00FF00:0.28:0.06,despill=type=green,format=rgba,scale={w}:-1,"
          f"tpad=stop_mode=clone:stop_duration={fin_video},colorchannelmixer=aa=0.9,split[lb][l0];"
          f"[l0]lutrgb=r=0:g=0:b=0[ln];"
          f"[0:v][ln]overlay={FILI_X}:{FILI_Y}:enable='not({cond_blanc})*lt(t,{fin_totale})'[a];"
          f"[a][lb]overlay={FILI_X}:{FILI_Y}:enable='({cond_blanc})*lt(t,{fin_totale})'[v];"
          f"[2:a]aresample=48000,apad=pad_dur={bm.QUEUE + duree_outro},asplit=3[vo][cle][cle2];[3:a]aresample=48000[fx0];"
          # musique : bien en dessous de la voix, et elle se creuse encore quand la voix parle
          f"[4:a]aresample=48000,volume={MUSIQUE_DB}dB[mu0];[mu0][cle2]sidechaincompress=threshold=0.03:ratio=4:attack=30:release=450[mu];"
          # les effets s'effacent quand la voix parle fort (la voix, elle, n'est pas traitée)
          f"[fx0][cle]sidechaincompress=threshold=0.06:ratio=5:attack=5:release=180[fx];"
          f"[vo][fx][mu]amix=inputs=3:duration=first:normalize=0[au]")
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(TMP / "liste.ffconcat"), "-i", str(FILIGRANE_ANIME),
         "-i", wav, "-i", str(sfx), "-i", str(musique), "-filter_complex", vf, "-map", "[v]", "-map", "[au]",
         "-t", f"{fin_video}", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-r", str(FPS),
         "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(final)])

    compte = {}
    for _, nom, _ in evs:
        compte[nom] = compte.get(nom, 0) + 1
    (HERE / "montage_v3.json").write_text(json.dumps({
        "projet": "STO-20261127-001", "version": f"montage {VERSION}", "base": "research/production/3_4/montage.json (timeline inchangée)",
        "animation": "moteur_anim.js — rendu image par image, 30 i/s, aucun plan fixe",
        "voix_off": "fichier reçu le 03/12/2026, non modifié (gain 1, aucune coupe)",
        "effets_sonores": {"origine": "synthèse numpy dans ce script (aucune banque de sons, aucun droit tiers)",
                           "niveau_crete_dbfs": SFX_DB, "nombre_par_type": compte,
                           "liste": [{"t": round(t, 3), "effet": nom} for t, nom, _ in evs]},
        "musique": {"origine": "composition originale synthétisée par musique.py (aucun droit tiers)", "gain_db": MUSIQUE_DB,
                    "style": "la mineur, 96 BPM, Am-F-C-G ; intensité calée sur les séquences ; atténuée sous la voix"},
        "medias_licence_non_verifiee": m["medias_licence_non_verifiee"],
        "marque": {"logo": "brand/animations/filigrane_anime_fond_vert_720x240.mp4 (incrusté, haut gauche)",
                   "fin": "brand/animations/intro_slogan_1920x1080.mp4 — INNOVER · CRÉER · IMPACTER", "debut_fin_s": fin_totale,
                   "duree_fin_s": round(duree_outro, 3)},
        "duree_recit_s": fin_totale, "duree_totale_s": fin_video, "fps": FPS, "plans": plans}, ensure_ascii=False, indent=1), encoding="utf-8")
    print("montage :", final, f"{fin_video:.1f} s · {len(evs)} effets sonores")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1]))
