"""Vidéo longue n° 3 — « Warren Buffett : de vendeur de journaux à légende » : montage 1920 × 1080, 30 i/s.

- Animation : anim_vl03.js (déterministe, calée mot à mot sur la voix off), rendue image par image par
  rendre_images.mjs (4 processus Chromium en parallèle). Cartes : cartes.mjs (Natural Earth, domaine public), module commun LUKOJI.
- Style des références fournies (« Demandez à Studio », vidéo de marque Supahub) dans la charte LUKOJI.
- Voix off : le fichier reçu est posé tel quel à t = 0 (ni coupe, ni vitesse, ni gain).
- Effets sonores : déclarés dans l'animation (window.SFX), donc synchrones avec l'image ; synthétisés par
  ../../shorts/son_shorts.py (aucun droit tiers). Plus discrets que dans les Shorts.
- Musique : composition originale de son_shorts.py, environ 11 dB sous la voix, atténuée quand la voix parle,
  intensité qui suit les chapitres.
- Marque : filigrane animé LUKOJI en haut à gauche (blanc sur fond sombre, noir sur fond clair), puis carte
  « INNOVER · CRÉER · IMPACTER » 16:9 à la fin.

Usage : python3 research/production/longues/VL_02/build_vl03.py <voix_off.wav>
Sortie : research/production/longues/VL_02/rendu/VL03_buffett.mp4 (non versionné) et montage_vl03.json
Variable SANS_RENDU=1 : réutilise les images déjà rendues.
"""
from __future__ import annotations

import importlib.util
import json
import os
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
_s = importlib.util.spec_from_file_location("v3", ROOT / "research/production/3_5/build_montage_v3.py")
v3 = importlib.util.module_from_spec(_s)
_s.loader.exec_module(v3)
_ss = importlib.util.spec_from_file_location("son", ROOT / "research/production/shorts/son_shorts.py")
son = importlib.util.module_from_spec(_ss)
_ss.loader.exec_module(son)

FPS, SR = 30, v3.SR
VOIX_S = 446.07                         # durée de la voix off reçue le 05/12/2026
DUREE_ANIM = 446.6
SLOGAN = ROOT / "brand/animations/intro_slogan_1920x1080.mp4"
DUREE_SLOGAN = 5.5
TOTAL = DUREE_ANIM + DUREE_SLOGAN
FILIGRANE = v3.FILIGRANE_ANIME
FILI_ECHELLE, FILI_X, FILI_Y = 0.5, 36, 24     # logo bien visible (≈ 360 px), affiché dès la 1re image
FILI_DEBUT = 1.25                              # le symbole est déjà dessiné à cet instant de l'animation
FRAMES = HERE / "_frames"
TMP = HERE / "_clips"
OUT = HERE / "rendu"
WORKERS = 4
# (nom, début en s, nombre d'images) dans medias/video_maison_blanche_2011.mp4 (« Presidential Medal of Freedom Recipient -
# Warren Buffett », The White House, 2011 : œuvre du gouvernement fédéral américain, domaine public)
# logo « WH.GOV » (coin haut droit) flouté
FLOU_LOGO = ("fps=30,scale=960:-2,split[a][b];[b]crop=100:90:840:8,boxblur=12:3[f];[a][f]overlay=840:8")
EXTRAITS = [("a", 9.0, 84), ("b", 40.0, 160), ("c", 95.0, 160)]
SFX_DB = -16.0          # crête des effets : audibles mais plus discrets que dans les Shorts (−12)
MUSIQUE_LUFS = -30.0    # la voix est à −18,7 LUFS


def niveau(t):
    """intensité de chaque instrument, par chapitre (ton respectueux : décès récent)"""
    n = dict(pad=1.0, pluck=0.4, sub=0.3, kick=0.0, clap=0.0, hat=0.2, arp=0.3, filtre=0.35)   # accroche : recueilli
    if 34.3 <= t < 36.4:                                    # titre
        n.update(pad=0.8, pluck=0.9, sub=0.9, kick=0.8, clap=0.4, hat=0.8, arp=0.8, filtre=0.9)
    elif 36.4 <= t < 158.1:                                 # l'enfance, la patience, le maître : groove léger
        n.update(pad=0.8, pluck=0.8, sub=0.7, kick=0.5, clap=0.0, hat=0.6, arp=0.4, filtre=0.7)
    elif 158.1 <= t < 264.9:                                # Berkshire, Munger : plus d'élan
        n.update(pad=0.7, pluck=0.9, sub=0.9, kick=0.8, clap=0.4, hat=0.9, arp=0.5, filtre=0.85)
    elif 264.9 <= t < 336.4:                                # vie simple, succession : retenu
        n.update(pad=1.0, pluck=0.6, sub=0.6, kick=0.3, clap=0.0, hat=0.4, arp=0.4, filtre=0.55)
    elif 336.4 <= t < 398.2:                                # les règles pour vous : chaleureux
        n.update(pad=1.0, pluck=0.8, sub=0.8, kick=0.6, clap=0.3, hat=0.7, arp=0.6, filtre=0.75)
    elif 398.2 <= t < DUREE_ANIM:                           # récapitulatif et appel
        n.update(pad=0.8, pluck=1.0, sub=0.9, kick=0.8, clap=0.5, hat=0.9, arp=0.9, filtre=0.9)
    if t >= DUREE_ANIM:
        n.update(pad=0.9, pluck=0.4, sub=0.4, kick=0.0, clap=0.0, hat=0.0, arp=0.6, filtre=0.6)
    if t >= TOTAL - 3:
        n = {k: (v * max(0.0, (TOTAL - t) / 3) if k != "filtre" else v) for k, v in n.items()}
    return n


def evenements(brut):
    """effets déclarés par l'animation, nettoyés : pas deux effets du même type à moins de 0,12 s,
    et pas de petit « texte » collé à un autre effet (on garde le plus marquant)"""
    evs = sorted(((t, tuple(n) if isinstance(n, list) else n) for t, n in brut if 0 <= t < DUREE_ANIM), key=lambda e: e[0])
    gardes = []
    for t, n in evs:
        k = n[0] if isinstance(n, tuple) else n
        if any(abs(t - u) < 0.12 and (m[0] if isinstance(m, tuple) else m) == k for u, m in gardes):
            continue
        if k == "texte" and any(abs(t - u) < 0.25 for u, _ in gardes):
            continue
        gardes.append((t, n))
    return gardes


def lufs(f):
    o = subprocess.run(["ffmpeg", "-i", str(f), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", o)[-1])


def main(wav: str) -> int:
    vo = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]))
    if abs(vo - VOIX_S) > 0.2:
        raise SystemExit(f"ARRÊT : voix off de {vo:.2f} s, l'animation est calée sur {VOIX_S} s")
    for d in (FRAMES, TMP, OUT):
        d.mkdir(exist_ok=True)
    # extraits de la vidéo de la Maison-Blanche (domaine public) : images 30 i/s pour l'animation
    for nom, debut, n in EXTRAITS:
        d = TMP / "vframes" / nom
        if not (d / ".flou").exists():
            d.mkdir(parents=True, exist_ok=True)
            v3.run(["ffmpeg", "-v", "error", "-y", "-ss", str(debut), "-i", str(HERE / "medias/video_maison_blanche_2011.mp4"),
                    "-vf", FLOU_LOGO, "-frames:v", str(n), "-q:v", "3", str(d / "f_%04d.jpg")])
            (d / ".flou").touch()
    if not (HERE / "cartes.js").exists():
        v3.run(["node", str(HERE / "cartes.mjs")])
    n = round(DUREE_ANIM * FPS)
    if not os.environ.get("SANS_RENDU"):
        bornes = [round(n * k / WORKERS) for k in range(WORKERS + 1)]
        ps = [subprocess.Popen(["node", str(HERE / "rendre_images.mjs"), str(FRAMES), str(a), str(b)]) for a, b in zip(bornes, bornes[1:])]
        if any(p.wait() for p in ps):
            raise SystemExit("ARRÊT : rendu des images en échec")
    if len(list(FRAMES.glob("f_*.jpg"))) < n:
        raise SystemExit("ARRÊT : images manquantes")
    infos = json.loads((TMP / "anim_infos.json").read_text())
    if abs(infos["duree"] - DUREE_ANIM) > 0.01:
        raise SystemExit("ARRÊT : durée de l'animation différente de DUREE_ANIM")
    blancs = infos["sombres"]

    evs = evenements(infos["sfx"])
    sfx = TMP / "sfx.wav"
    v3.ecrire_wav(son.piste_effets(evs, TOTAL, SFX_DB), sfx)
    musique = TMP / "musique.wav"
    x = son.musique(TOTAL, niveau)
    with wave.open(str(musique), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x.T, -1, 1) * 32767).astype("<i2").tobytes())
    gain = MUSIQUE_LUFS - lufs(musique)

    final = OUT / "VL03_buffett.mp4"
    blanc = "+".join(f"between(t,{a},{b})" for a, b in blancs)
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
            "-map", "[v]", "-map", "[au]", "-t", f"{TOTAL}", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
            "-pix_fmt", "yuv420p", "-r", str(FPS), "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(final)])

    compte = {}
    for _, nom in evs:
        k = nom[0] if isinstance(nom, tuple) else nom
        compte[k] = compte.get(k, 0) + 1
    (HERE / "montage_vl03.json").write_text(json.dumps({
        "projet": "VL_03", "titre_de_travail": "Warren Buffett : de vendeur de journaux à légende",
        "format": "1920x1080, 30 i/s", "duree_voix_s": round(vo, 2), "duree_animation_s": DUREE_ANIM,
        "duree_totale_s": TOTAL, "voix_off": "posée telle quelle à t = 0 (ni coupe, ni vitesse, ni gain)",
        "animation": "anim_vl03.js, rendu image par image ; cartes Natural Earth (domaine public) via cartes.mjs ; extraits muets de la vidéo de la Maison-Blanche (2011, domaine public)",
        "photos": sorted(p.name for p in (HERE / "medias").glob("*.jpg")),
        "marque": {"filigrane": "brand/animations/filigrane_anime_fond_vert_720x240.mp4", "fonds_sombres_filigrane_blanc": blancs,
                   "carte_finale": "brand/animations/intro_slogan_1920x1080.mp4"},
        "effets_sonores": {"origine": "research/production/shorts/son_shorts.py (synthèse)", "nombre": len(evs), "par_type": compte, "crete_dbfs": SFX_DB},
        "musique": {"origine": "research/production/shorts/son_shorts.py (composition originale)", "niveau_lufs_avant_attenuation": MUSIQUE_LUFS},
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Vidéo :", final, f"{TOTAL:.1f} s")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
