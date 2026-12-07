"""Short n° 6 — « Votre page Facebook, c'est votre vitrine » : montage vertical 1080 × 1920, 30 i/s.

- Modèle de motion design : combinaison des deux références de l'utilisateur (Kolize par 1600.agency et la mise à
  jour du Programme Partenaire YouTube) ; page Facebook reconstituée d'après les captures de la page LUKOJI.
- Animation : anim_short06.js (déterministe, calée sur la voix off), rendue image par image par rendre_images.mjs
  (4 processus Chromium en parallèle).
- Voix off : le fichier reçu est posé tel quel à t = 0 (ni coupe, ni vitesse, ni gain).
- Effets sonores et musique : synthétisés par ../son_shorts.py dans le style des références (aucun droit tiers) ;
  musique rythmée environ 10 dB sous la voix, effets denses calés sur chaque animation.
- Marque : filigrane animé LUKOJI en haut à gauche (blanc sur fond sombre, noir sur fond clair), puis carte
  verticale « INNOVER · CRÉER · IMPACTER » à la fin.

Usage : python3 research/production/shorts/SHORT_06/build_short06.py <voix_off.wav>
Sortie : research/production/shorts/SHORT_06/rendu/SHORT06_page_vitrine.mp4 (non versionné) et montage_short06.json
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
DUREE_ANIM = 48.6                       # fin de l'animation (la voix dure 47,74 s)
SLOGAN = ROOT / "brand/animations/intro_slogan_vertical_1080x1920.mp4"
DUREE_SLOGAN = 5.5
TOTAL = DUREE_ANIM + DUREE_SLOGAN
FILIGRANE = v3.FILIGRANE_ANIME
FILI_ECHELLE, FILI_X, FILI_Y = 0.75, 28, 36   # logo bien visible (≈ 300 px), affiché dès la 1re image
FILI_DEBUT = 1.25                              # le symbole est déjà dessiné à cet instant de l'animation
BLANC = [(5.95, 9.4)]   # fond sombre : filigrane blanc ; ailleurs noir (fond orange compris)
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
    # la vitrine sale, votre page
    (0.0, "whoosh_court"), (0.3, "whoosh"), (2.18, "glitch"), (2.2, "boom"), (2.95, "whoosh_court"), (3.9, "whoosh"),
    (4.55, ("riser", 0.23)), (4.78, "boom"), (4.8, "pop"), (5.75, "whoosh"),
    # vitrine abandonnée (fond sombre)
    (6.0, "whoosh_court"), (7.02, "bloop_bas"), (7.14, "bloop_bas"), (7.26, "bloop_bas"), (8.0, ("riser", 0.34)),
    (8.34, "boom"), (8.36, "glitch"), (9.25, "whoosh"),
    # l'état des lieux
    (9.45, "whoosh"), (10.4, "bloop_bas"), (10.42, "glitch"), (11.2, "whoosh_court"), (12.62, "notif"),
    (13.4, "whoosh_court"), (13.98, "bloop_bas"), (14.76, "bloop_bas"), (15.7, "whoosh"),
    # le client se demande, et il passe
    (16.1, "pop"), (16.6, "whoosh_court"), (18.24, "bloop"), (18.95, "whoosh"), (19.1, "glitch"), (19.85, "whoosh"),
    # le ménage
    (20.05, "whoosh"), (20.5, "whoosh_court"), (20.9, "whoosh_court"), (21.25, "scintille"), (21.48, "boom"),
    (21.55, "pop"), (21.7, "pop"), (21.86, "pop"), (22.75, "whoosh"),
    # geste 1 : photo nette
    (22.98, "boom"), (23.1, "whoosh"), (24.58, "scintille"), (24.6, "pop"), (26.08, "clic"), (27.06, "clic"),
    (28.0, "caisse"),
    # geste 2 : quoi, où, comment
    (28.32, "boom"), (29.6, "whoosh_court"), (30.2, "clic"), (30.58, "clic"), (32.1, "clic"), (32.3, "notif"),
    (32.9, "caisse"),
    # geste 3 : publier régulièrement
    (33.2, "boom"), (33.3, "whoosh_court"), (34.0, "pop"), (34.32, "pop"), (34.64, "pop"), (34.96, "pop"),
    (35.28, "pop"), (35.6, "pop"), (34.3, "whoosh_court"), (35.44, "clic"), (36.54, "bloop"), (36.74, "bloop"),
    (36.94, "bloop"), (37.0, "caisse"), (37.75, "whoosh"),
    # propre / sale
    (38.0, "whoosh"), (38.52, "scintille"), (39.22, "caisse"), (39.48, "pop"), (40.2, "whoosh"), (40.94, "glitch"),
    (41.76, "whoosh_court"), (42.0, "whoosh_court"), (42.04, "boom"), (42.3, ("compteur", 0.85)), (43.1, "whoosh"),
    # LUKOJI, appel à l'action
    (43.3, ("riser", 0.3)), (43.6, "scintille"), (45.64, "pop"), (45.76, "pop"), (45.88, "pop"), (46.0, "pop"),
    (46.25, "whoosh_court"), (47.2, "clic"), (47.28, "notif"), (47.35, "scintille"), (48.5, "whoosh"),
]


def evenements():
    """effets à la main + effets tirés des textes animés : glitch sur chaque mot en dégradé, petit souffle à chaque
    début de ligne (instants lus dans anim_short06.js, donc toujours synchrones avec l'image)"""
    js = (HERE / "anim_short06.js").read_text(encoding="utf-8")
    evs = list(EFFETS)
    pris = [t for t, _ in EFFETS]
    for m in re.finditer(r'\["[^"]+", (-?[\d.]+), "(?:g|hl|hlg)"\]', js):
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
    n = dict(pad=0.8, pluck=1.0, sub=0.6, kick=0.0, clap=0.0, hat=0.7, arp=0.5, filtre=0.6)   # la vitrine : léger
    if 5.95 <= t < 9.45:                                  # vitrine abandonnée : nappe sombre, sans rythme
        n.update(pad=1.0, pluck=0.3, sub=0.5, hat=0.2, arp=0.3, filtre=0.35)
    if 9.45 <= t < 20.05:                                 # état des lieux : le rythme entre
        n.update(pad=0.7, pluck=1.0, sub=1.0, kick=0.8, clap=0.5, hat=1.0, arp=0.5, filtre=0.8)
    if 20.05 <= t < 43.3:                                 # le ménage et les trois gestes : tout joue
        n.update(pad=0.7, pluck=1.0, sub=1.0, kick=1.0, clap=0.8, hat=1.0, arp=0.8, filtre=1.0)
    if 43.3 <= t < DUREE_ANIM:                            # LUKOJI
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
    if not 47.4 < vo < 48.2:
        raise SystemExit(f"ARRÊT : voix off de {vo:.2f} s, l'animation est calée sur 47,74 s")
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

    final = OUT / "SHORT06_page_vitrine.mp4"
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
    (HERE / "montage_short06.json").write_text(json.dumps({
        "projet": "SHORT_06", "titre_de_travail": "Votre page Facebook, c'est votre vitrine", "modele_motion_design": "combinaison Kolize (1600.agency) + Programme Partenaire YouTube (références de l'utilisateur)", "medias": "captures de la page Facebook LUKOJI (publications), logo Facebook, symbole LUKOJI",
        "format": "1080x1920, 30 i/s", "duree_voix_s": round(vo, 2), "duree_animation_s": DUREE_ANIM,
        "duree_totale_s": TOTAL, "voix_off": "posée telle quelle à t = 0 (ni coupe, ni vitesse, ni gain)",
        "animation": "anim_short06.js, rendu image par image",
        "marque": {"filigrane": "brand/animations/filigrane_anime_fond_vert_720x240.mp4", "fonds_sombres_filigrane_blanc": BLANC,
                   "carte_finale": "brand/animations/intro_slogan_vertical_1080x1920.mp4"},
        "effets_sonores": {"origine": "research/production/shorts/son_shorts.py (synthèse)", "nombre": len(evs), "par_type": compte, "crete_dbfs": SFX_DB},
        "musique": {"origine": "research/production/shorts/son_shorts.py (composition originale, 116 BPM, mi mineur)", "niveau_lufs_avant_attenuation": MUSIQUE_LUFS},
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Short :", final, f"{TOTAL:.1f} s")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
