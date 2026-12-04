"""Short n° 1 — « Votre concurrent vend moins bien que vous » : montage vertical 1080 × 1920, 30 i/s.

- Animation : anim_short01.js (déterministe, calée sur la voix off), rendue image par image par rendre_images.mjs
  (4 processus Chromium en parallèle).
- Voix off : le fichier reçu est posé tel quel à t = 0 (ni coupe, ni vitesse, ni gain).
- Effets sonores et musique : synthétisés par ../son_shorts.py dans le style des références (aucun droit tiers) ;
  musique rythmée environ 10 dB sous la voix, effets denses calés sur chaque animation.
- Marque : filigrane animé LUKOJI en haut à gauche (blanc sur fond sombre, noir sur fond clair), puis carte
  verticale « INNOVER · CRÉER · IMPACTER » à la fin.

Usage : python3 research/production/shorts/SHORT_01/build_short01.py <voix_off.wav>
Sortie : research/production/shorts/SHORT_01/rendu/SHORT01_votre_concurrent.mp4 (non versionné) et montage_short01.json
Variable SANS_RENDU=1 : réutilise les images déjà rendues.
"""
from __future__ import annotations

import importlib.util
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import wave

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
_s = importlib.util.spec_from_file_location("v3", ROOT / "research/production/3_5/build_montage_v3.py")
v3 = importlib.util.module_from_spec(_s)
_s.loader.exec_module(v3)
mus = v3.mus

FPS, SR = 30, v3.SR
DUREE_ANIM = 45.5                       # fin de l'animation (la voix dure 45,08 s)
SLOGAN = ROOT / "brand/animations/intro_slogan_vertical_1080x1920.mp4"
DUREE_SLOGAN = 5.5
TOTAL = DUREE_ANIM + DUREE_SLOGAN
FILIGRANE = v3.FILIGRANE_ANIME
FILI_ECHELLE, FILI_X, FILI_Y = 0.75, 28, 36   # logo bien visible (≈ 300 px), affiché dès la 1re image
FILI_DEBUT = 1.25                              # le symbole est déjà dessiné à cet instant de l'animation
BLANC = [(0.0, 5.58), (30.55, 41.15)]   # fonds sombres : filigrane blanc ; ailleurs noir
FRAMES = HERE / "_frames"
TMP = HERE / "_clips"
OUT = HERE / "rendu"
WORKERS = 4

# ---------------------------------------------------------------- son (banque commune des Shorts : ../son_shorts.py)
_ss = importlib.util.spec_from_file_location("son", HERE.parent / "son_shorts.py")
son = importlib.util.module_from_spec(_ss)
_ss.loader.exec_module(son)
SFX_DB = -12.0          # crête des effets (dBFS), comme dans les références : bien audibles, sous la voix
MUSIQUE_LUFS = -28.0    # musique ≈ 10 dB sous la voix (−18 LUFS), puis atténuée un peu plus quand la voix parle

# effets placés à la main sur les animations (un riser finit exactement à l'instant donné, sur la révélation)
EFFETS = [
    # accroche
    (2.45, "whoosh_court"), (2.55, "bloop"), (2.75, "bloop"), (3.98, "caisse"), (4.18, "pop"), (4.38, "pop"),
    (4.78, ("riser", 1.6)), (4.78, "boom"),
    # pourquoi / on le voit
    (5.40, "whoosh"), (6.05, "whoosh_court"), (6.40, "pop"), (6.88, "clic"), (7.05, "retour"),
    # affiche barrée, fil qui défile, arrêt sur la vidéo
    (8.5, "whoosh_court"), (8.92, "glitch"), (9.25, "retour"), (9.45, "whoosh"), (10.05, ("compteur", 3.2)),
    (13.5, "scintille"), (14.25, "whoosh"),
    # produit, visage, voix
    (15.6, "whoosh_court"), (15.72, "bloop"), (15.95, "bloop"), (16.2, "pop"), (16.75, "retour"), (17.0, "whoosh_court"),
    (17.3, "clic"), (17.95, "whoosh_court"), (18.1, "bloop"), (19.1, "whoosh"),
    # quelques secondes, confiance, achat
    (19.5, ("compteur", 1.5)), (20.7, "whoosh_court"), (21.4, "retour"), (22.25, "whoosh"),
    (22.94, ("riser", 1.0)), (22.94, "boom"), (23.0, "scintille"), (24.15, "whoosh"), (24.35, "bloop"),
    (24.95, "clic"), (25.0, "caisse"), (26.45, "whoosh"),
    # une fois, jour et nuit, partout
    (28.3, ("riser", 1.2)), (28.3, "boom"), (28.62, "whoosh"), (28.75, "whoosh_court"), (29.96, "pop"),
    (30.45, "bloop_bas"), (30.54, "pop"), (30.98, "whoosh"), (31.28, "notif"), (31.96, "bloop"), (32.9, "bloop"),
    (33.7, "bloop"), (34.1, "bloop"), (34.7, "whoosh"),
    # la vraie question
    (35.6, "whoosh_court"), (36.12, ("frappe", 1.3)), (37.45, "glitch"), (37.75, ("frappe", 0.3)), (38.05, "retour"),
    (38.4, ("riser", 0.5)), (38.4, "boom"), (39.6, "whoosh"), (40.98, "whoosh"),
    # LUKOJI, appel à l'action, carte finale
    (41.15, ("riser", 0.9)), (41.15, "scintille"), (42.5, "pop"), (42.66, "pop"), (42.82, "pop"), (42.98, "pop"),
    (43.55, "whoosh_court"), (44.3, "clic"), (44.35, "notif"), (44.45, "scintille"), (45.45, "whoosh"), (45.55, "boom"),
]


def evenements():
    """effets à la main + effets tirés des textes animés : glitch sur chaque mot en dégradé, petit souffle à chaque
    début de ligne (instants lus dans anim_short01.js, donc toujours synchrones avec l'image)"""
    js = (HERE / "anim_short01.js").read_text(encoding="utf-8")
    evs = list(EFFETS)
    pris = [t for t, _ in EFFETS]
    for m in re.finditer(r'\["[^"]+", (-?[\d.]+), "g"\]', js):
        t = float(m.group(1))
        if all(abs(t - x) > 0.2 for x in pris):
            evs.append((t, "glitch"))
            pris.append(t)
    for m in re.finditer(r'\[\d+, \[\["[^"]+", (-?[\d.]+)', js):
        t = max(0.0, float(m.group(1)))
        if all(abs(t - x) > 0.25 for x in pris):
            evs.append((t, "texte"))
            pris.append(t)
    return sorted(evs, key=lambda e: e[0])


def niveau(t):
    """intensité de chaque instrument de la musique, calée sur le Short"""
    n = dict(pad=1.0, pluck=0.6, sub=0.3, kick=0.0, clap=0.0, hat=0.0, arp=0.0, filtre=0.25)
    if t >= 2.5:
        n.update(hat=0.5, filtre=0.4)
    if 4.78 <= t < 34.9:                                  # le rythme entre sur « Pourquoi ? »
        n.update(pad=0.7, pluck=1.0, sub=1.0, kick=1.0, clap=0.8, hat=1.0, arp=0.5, filtre=1.0)
        if 7.3 <= t < 14.4:
            n["arp"] = 0.0
    if 34.9 <= t < 41.15:                                 # la vraie question : pause sans batterie
        n.update(pad=1.0, pluck=0.6, sub=0.5, kick=0.0, clap=0.0, hat=0.3, arp=0.4, filtre=0.45)
    if 41.15 <= t < DUREE_ANIM:                           # LUKOJI : tout revient
        n.update(pad=0.8, pluck=1.0, sub=1.0, kick=1.0, clap=0.8, hat=1.0, arp=1.0, filtre=1.0)
    if t >= DUREE_ANIM:                                   # carte slogan : nappe et cloches, fondu
        n.update(pad=0.9, pluck=0.4, sub=0.4, kick=0.0, clap=0.0, hat=0.0, arp=0.6, filtre=0.6)
    if t >= TOTAL - 3:
        n = {k: (v * max(0.0, (TOTAL - t) / 3) if k != "filtre" else v) for k, v in n.items()}
    return n


def lufs(f):
    o = subprocess.run(["ffmpeg", "-i", str(f), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", o)[-1])


def main(wav: str) -> int:
    vo = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]))
    if not 44.5 < vo < DUREE_ANIM:
        raise SystemExit(f"ARRÊT : voix off de {vo:.2f} s, l'animation est calée sur 45,08 s")
    for d in (FRAMES, TMP, OUT):
        d.mkdir(exist_ok=True)
    n = round(DUREE_ANIM * FPS)
    if not os.environ.get("SANS_RENDU"):
        bornes = [round(n * k / WORKERS) for k in range(WORKERS + 1)]
        ps = [subprocess.Popen(["node", str(HERE / "rendre_images.mjs"), str(FRAMES), str(a), str(b)]) for a, b in zip(bornes, bornes[1:])]
        if any(p.wait() for p in ps):
            raise SystemExit("ARRÊT : rendu des images en échec")
    if len(list(FRAMES.glob("f_*.jpg"))) < n:
        raise SystemExit("ARRÊT : images manquantes")

    evs = evenements()
    sfx = TMP / "sfx.wav"
    v3.ecrire_wav(son.piste_effets(evs, TOTAL, SFX_DB), sfx)
    musique = TMP / "musique.wav"
    x = son.musique(TOTAL, niveau)
    with wave.open(str(musique), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x.T, -1, 1) * 32767).astype("<i2").tobytes())
    gain = MUSIQUE_LUFS - lufs(musique)

    final = OUT / "SHORT01_votre_concurrent.mp4"
    blanc = "+".join(f"between(t,{a},{b})" for a, b in BLANC)
    w = round(720 * FILI_ECHELLE)
    vf = (f"[0:v]fps={FPS},format=yuv420p,setsar=1[an];[1:v]fps={FPS},format=yuv420p,setsar=1[sl];[an][sl]concat=n=2:v=1:a=0[base];"
          f"[2:v]trim=start={FILI_DEBUT},setpts=PTS-STARTPTS,fps={FPS},chromakey=0x00FF00:0.28:0.06,despill=type=green,format=rgba,scale={w}:-1,"
          f"tpad=stop_mode=clone:stop_duration={TOTAL},colorchannelmixer=aa=0.92,split[lb][l0];[l0]lutrgb=r=0:g=0:b=0[ln];"
          f"[base][ln]overlay={FILI_X}:{FILI_Y}:enable='not({blanc})*lt(t,{DUREE_ANIM})'[a];"
          f"[a][lb]overlay={FILI_X}:{FILI_Y}:enable='({blanc})*lt(t,{DUREE_ANIM})'[v];"
          f"[3:a]aresample=48000,apad=whole_dur={TOTAL},asplit=3[vo][cle][cle2];[4:a]aresample=48000[fx0];"
          f"[5:a]aresample=48000,volume={gain:.2f}dB[mu0];[mu0][cle2]sidechaincompress=threshold=0.04:ratio=2.5:attack=40:release=500[mu];"
          f"[fx0][cle]sidechaincompress=threshold=0.1:ratio=2:attack=5:release=200[fx];"
          f"[vo][fx][mu]amix=inputs=3:duration=first:normalize=0[au]")
    v3.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", str(FRAMES / "f_%05d.jpg"), "-i", str(SLOGAN),
            "-i", str(FILIGRANE), "-i", wav, "-i", str(sfx), "-i", str(musique), "-filter_complex", vf,
            "-map", "[v]", "-map", "[au]", "-t", f"{TOTAL}", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
            "-pix_fmt", "yuv420p", "-r", str(FPS), "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(final)])

    compte = {}
    for _, nom in evs:
        k = nom[0] if isinstance(nom, tuple) else nom
        compte[k] = compte.get(k, 0) + 1
    (HERE / "montage_short01.json").write_text(json.dumps({
        "projet": "SHORT_01", "titre_de_travail": "Votre concurrent vend moins bien que vous",
        "format": "1080x1920, 30 i/s", "duree_voix_s": round(vo, 2), "duree_animation_s": DUREE_ANIM,
        "duree_totale_s": TOTAL, "voix_off": "posée telle quelle à t = 0 (ni coupe, ni vitesse, ni gain)",
        "animation": "anim_short01.js, rendu image par image",
        "marque": {"filigrane": "brand/animations/filigrane_anime_fond_vert_720x240.mp4", "fonds_sombres_filigrane_blanc": BLANC,
                   "carte_finale": "brand/animations/intro_slogan_vertical_1080x1920.mp4"},
        "effets_sonores": {"origine": "research/production/shorts/son_shorts.py (synthèse)", "nombre": len(evs), "par_type": compte, "crete_dbfs": SFX_DB},
        "musique": {"origine": "research/production/shorts/son_shorts.py (composition originale, 116 BPM, mi mineur)", "niveau_lufs_avant_attenuation": MUSIQUE_LUFS},
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Short :", final, f"{TOTAL:.1f} s")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
