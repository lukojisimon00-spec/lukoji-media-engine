"""Short n° 2 — « Votre client vous cherche… et trouve votre concurrent » : montage vertical 1080 × 1920, 30 i/s.

- Animation : anim_short02.js (déterministe, calée sur la voix off), rendue image par image par rendre_images.mjs
  (4 processus Chromium en parallèle).
- Voix off : le fichier reçu est posé tel quel à t = 0 (ni coupe, ni vitesse, ni gain).
- Effets sonores et musique : synthétisés par ../son_shorts.py dans le style des références (aucun droit tiers) ;
  musique rythmée environ 10 dB sous la voix, effets denses calés sur chaque animation.
- Marque : filigrane animé LUKOJI en haut à gauche (blanc sur fond sombre, noir sur fond clair), puis carte
  verticale « INNOVER · CRÉER · IMPACTER » à la fin.

Usage : python3 research/production/shorts/SHORT_02/build_short02.py <voix_off.wav>
Sortie : research/production/shorts/SHORT_02/rendu/SHORT02_vous_existez_en_ligne.mp4 (non versionné) et montage_short02.json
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
DUREE_ANIM = 44.5                       # fin de l'animation (la voix dure 44,05 s)
SLOGAN = ROOT / "brand/animations/intro_slogan_vertical_1080x1920.mp4"
DUREE_SLOGAN = 5.5
TOTAL = DUREE_ANIM + DUREE_SLOGAN
FILIGRANE = v3.FILIGRANE_ANIME
FILI_ECHELLE, FILI_X, FILI_Y = 0.75, 28, 36   # logo bien visible (≈ 300 px), affiché dès la 1re image
FILI_DEBUT = 1.25                              # le symbole est déjà dessiné à cet instant de l'animation
BLANC = [(0.0, 9.95), (20.9, 27.15), (32.38, 37.5)]   # fonds sombres : filigrane blanc ; ailleurs noir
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
    # accroche : la recherche trouve le concurrent
    (0.6, "whoosh_court"), (0.9, ("frappe", 1.6)), (3.45, "bloop"), (3.6, "pop"), (3.75, "pop"), (4.6, "glitch"),
    (5.28, ("riser", 1.0)), (5.28, "boom"), (5.5, "clic"), (6.1, "whoosh"),
    # pourquoi ? vous n'existez pas
    (6.36, "glitch"), (6.8, "whoosh_court"), (8.58, ("riser", 0.9)), (8.62, "boom"), (8.75, "glitch"), (9.2, "glitch"),
    (9.75, "whoosh"),
    # avant d'acheter : page, avis, photos, vidéo
    (10.3, "whoosh_court"), (11.1, ("frappe", 0.6)), (11.75, "pop"), (11.85, "pop"), (11.95, "pop"), (12.05, "pop"),
    (12.38, "bloop"), (13.08, "bloop"), (13.76, "bloop"), (14.62, "scintille"), (15.15, "whoosh"),
    # rien trouvé : il passe au suivant
    (15.35, "whoosh_court"), (15.9, "bloop_bas"), (16.9, "pop"), (17.3, "glitch"), (17.95, "whoosh"), (18.54, "boom"),
    (19.55, "whoosh"),
    # la boutique ferme, la page reste ouverte
    (20.4, ("compteur", 0.6)), (20.95, "bloop_bas"), (21.6, "whoosh_court"), (23.02, "scintille"), (24.0, "pop"),
    (24.15, "pop"), (24.3, "pop"), (25.3, "bloop"), (25.95, "notif"), (26.35, "notif"), (26.75, "notif"),
    (26.95, "whoosh"),
    # pas célèbre : trouvable, donner envie
    (28.9, "bloop"), (29.35, "glitch"), (29.65, "retour"), (29.68, "whoosh"), (30.2, ("riser", 0.6)), (30.55, "boom"),
    (31.6, "scintille"), (32.2, "whoosh"),
    # faites le test
    (32.94, "boom"), (33.4, "whoosh_court"), (33.65, ("frappe", 0.7)), (34.7, ("compteur", 0.8)), (35.6, "glitch"),
    (35.62, "boom"), (37.35, "whoosh"),
    # LUKOJI, appel à l'action, carte finale
    (39.1, ("riser", 0.9)), (39.15, "scintille"), (41.0, "pop"), (41.16, "pop"), (41.32, "pop"), (41.48, "pop"),
    (42.35, "whoosh_court"), (43.15, "clic"), (43.2, "notif"), (43.3, "scintille"), (44.45, "whoosh"), (44.55, "boom"),
]


def evenements():
    """effets à la main + effets tirés des textes animés : glitch sur chaque mot en dégradé, petit souffle à chaque
    début de ligne (instants lus dans anim_short02.js, donc toujours synchrones avec l'image)"""
    js = (HERE / "anim_short02.js").read_text(encoding="utf-8")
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
    n = dict(pad=1.0, pluck=0.6, sub=0.3, kick=0.0, clap=0.0, hat=0.5, arp=0.0, filtre=0.35)
    if 6.3 <= t < 32.35:                                  # le rythme entre sur « Pourquoi ? »
        n.update(pad=0.7, pluck=1.0, sub=1.0, kick=1.0, clap=0.8, hat=1.0, arp=0.5, filtre=1.0)
        if 20.9 <= t < 27.1:                              # la nuit : plus doux, sans claquement
            n.update(clap=0.0, arp=0.8, filtre=0.6)
    if 32.35 <= t < 39.1:                                 # le test : pause sans batterie
        n.update(pad=1.0, pluck=0.6, sub=0.5, kick=0.0, clap=0.0, hat=0.3, arp=0.4, filtre=0.45)
    if 39.1 <= t < DUREE_ANIM:                            # LUKOJI : tout revient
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
    if not 43.5 < vo < DUREE_ANIM:
        raise SystemExit(f"ARRÊT : voix off de {vo:.2f} s, l'animation est calée sur 44,05 s")
    for d in (FRAMES, TMP, OUT):
        d.mkdir(exist_ok=True)
    # images de la vidéo Yaped fournie par l'utilisateur (montrée dans la carte « vidéo » et sur « votre page »)
    yap = TMP / "yaped"
    if not (yap / "y_0885.jpg").exists():
        yap.mkdir(parents=True, exist_ok=True)
        v3.run(["ffmpeg", "-v", "error", "-y", "-i", str(HERE / "medias/video_yaped.mp4"), "-vf", "fps=30,scale=960:540", "-q:v", "3", str(yap / "y_%04d.jpg")])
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

    final = OUT / "SHORT02_vous_existez_en_ligne.mp4"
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
    (HERE / "montage_short02.json").write_text(json.dumps({
        "projet": "SHORT_02", "titre_de_travail": "Votre client vous cherche… et trouve votre concurrent",
        "format": "1080x1920, 30 i/s", "duree_voix_s": round(vo, 2), "duree_animation_s": DUREE_ANIM,
        "duree_totale_s": TOTAL, "voix_off": "posée telle quelle à t = 0 (ni coupe, ni vitesse, ni gain)",
        "animation": "anim_short02.js, rendu image par image",
        "marque": {"filigrane": "brand/animations/filigrane_anime_fond_vert_720x240.mp4", "fonds_sombres_filigrane_blanc": BLANC,
                   "carte_finale": "brand/animations/intro_slogan_vertical_1080x1920.mp4"},
        "effets_sonores": {"origine": "research/production/shorts/son_shorts.py (synthèse)", "nombre": len(evs), "par_type": compte, "crete_dbfs": SFX_DB},
        "musique": {"origine": "research/production/shorts/son_shorts.py (composition originale, 116 BPM, mi mineur)", "niveau_lufs_avant_attenuation": MUSIQUE_LUFS},
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Short :", final, f"{TOTAL:.1f} s")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
