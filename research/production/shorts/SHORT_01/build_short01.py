"""Short n° 1 — « Votre concurrent vend moins bien que vous » : montage vertical 1080 × 1920, 30 i/s.

- Animation : anim_short01.js (déterministe, calée sur la voix off), rendue image par image par rendre_images.mjs
  (4 processus Chromium en parallèle).
- Voix off : le fichier reçu est posé tel quel à t = 0 (ni coupe, ni vitesse, ni gain).
- Effets sonores et musique : synthétisés (mêmes générateurs que le montage M-Pesa v3, aucun droit tiers),
  atténués sous la voix.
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
import subprocess
import sys
from pathlib import Path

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
FILI_ECHELLE, FILI_X, FILI_Y = 0.5, 46, 58
BLANC = [(0.0, 5.58), (30.55, 41.15)]   # fonds sombres : filigrane blanc ; ailleurs noir
FRAMES = HERE / "_frames"
TMP = HERE / "_clips"
OUT = HERE / "rendu"
WORKERS = 4

# ---------------------------------------------------------------- effets sonores, calés sur les animations
CLIC = lambda: v3.tic(1700, 0.035) + 0.6 * v3.pop(900, 0.04)[: int(0.035 * SR)]
v3.SONS.update({"clic": (CLIC, -5), "ding": (lambda: v3.ding(1320, 0.8), -8), "logo": (lambda: v3.drapeau_son(), -5), "tic": (lambda: v3.tic(), -10)})
EVENEMENTS = [
    # accroche
    (0.38, "titre"), (2.45, "sortie"), (2.55, "surgit"), (2.75, "pop"), (3.98, "ding"), (4.18, "pop"), (4.38, "pop"),
    (4.5, "whoosh"),
    # pourquoi / on le voit
    (4.78, "impact"), (5.35, "passage"), (6.12, "titre"), (6.40, "surgit"), (6.05, "trace"), (6.88, "tic"), (7.0, "whoosh"),
    # affiche barrée, fil qui défile, arrêt sur la vidéo
    (8.5, "carte"), (8.92, "trace"), (9.25, "sortie"), (9.42, "whoosh"), (10.0, ("compteur", 2.6)), (13.28, "ding"),
    (13.5, "surgit"), (14.22, "whoosh"),
    # produit, visage, voix
    (15.6, "cascade"), (15.74, "pop"), (16.2, "pop"), (16.75, "sortie"), (17.0, "trace"), (17.22, "pop"),
    (17.95, "sortie"), (18.05, "montee"), (18.3, "pop"), (19.08, "whoosh"),
    # quelques secondes, confiance, achat
    (19.5, ("compteur", 1.5)), (21.0, "impact_chiffre"), (21.4, "carte"), (22.25, "sortie"), (22.6, "trace"),
    (22.95, "impact_chiffre"), (23.0, "cascade"), (24.12, "whoosh"), (24.95, "clic"), (25.05, "billets"),
    (26.42, "whoosh"),
    # une fois, jour et nuit, partout
    (27.08, "titre"), (28.3, "impact"), (28.6, "sortie"), (28.75, "trace"), (29.96, "pop"), (30.45, "montee"),
    (30.54, "pop"), (30.98, "whoosh"), (31.28, "sms"), (31.96, "logo"), (32.9, "logo"), (33.7, "logo"), (34.1, "logo"),
    (34.7, "whoosh"),
    # la vraie question
    (35.6, "passage"), (36.12, ("frappe", 1.3)), (37.45, "trait"), (37.75, ("frappe", 0.3)), (38.05, "sortie"),
    (38.4, "impact"), (38.86, "cascade"), (39.6, "sortie"), (40.98, "whoosh"),
    # LUKOJI, appel à l'action
    (41.15, "titre"), (42.5, "pop"), (42.66, "pop"), (42.82, "pop"), (42.98, "pop"), (43.55, "passage"),
    (44.3, "clic"), (44.38, "sms"), (45.45, "whoosh"), (45.6, "montee"),
]


def piste_sfx(duree):
    piste = np.zeros(int((duree + 1) * SR))
    cache = {}
    for t, nom in EVENEMENTS:
        if isinstance(nom, tuple):
            genre, d = nom
            s = v3.norm(v3.compteur(d), v3.SFX_DB - 12) if genre == "compteur" else v3.norm(v3.frappe(d), v3.SFX_DB - 6)
        else:
            if nom not in cache:
                f, rel = v3.SONS[nom]
                cache[nom] = v3.norm(f(), v3.SFX_DB + rel)
            s = cache[nom]
        i = max(0, int(t * SR))
        j = min(len(piste), i + len(s))
        piste[i:j] += s[: j - i]
    piste = piste[: int(duree * SR)]
    k = int(1.5 * SR)
    piste[-k:] *= np.linspace(1, 0, k)
    return np.tanh(piste * 1.2) / 1.2


# ---------------------------------------------------------------- musique : même synthèse, intensité calée sur ce Short
def sections(_cal, duree):
    def niveau(t):
        n = {"nappe": 1.0, "basse": 0.0, "arp": 0.4, "kick": 0.0, "hat": 0.0, "clap": 0.0}
        if 4.7 <= t < 7.3:                                   # « pourquoi ? on le voit » : montée
            n.update(basse=0.6, arp=0.6, kick=0.6)
        if 7.3 <= t < 26.6:
            n.update(basse=0.8, arp=0.6, kick=0.8, hat=0.6)
        if 26.6 <= t < 34.9:
            n.update(basse=1.0, arp=0.9, kick=1.0, hat=0.8, clap=0.6)
        if 34.9 <= t < 41.1:                                 # la vraie question : tension, sans batterie
            n.update(basse=0.7, arp=0.3, kick=0.0, hat=0.3, clap=0.0)
        if t >= 41.1:
            n.update(basse=1.0, arp=0.9, kick=1.0, hat=0.8, clap=0.6)
        if t >= duree - 4:
            n = {k: v * max(0.0, (duree - t) / 4) for k, v in n.items()}
        return n
    return niveau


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

    sfx = TMP / "sfx.wav"
    v3.ecrire_wav(piste_sfx(TOTAL), sfx)
    mus.sections = sections
    musique = mus.main(TMP / "musique.wav", TOTAL)

    final = OUT / "SHORT01_votre_concurrent.mp4"
    blanc = "+".join(f"between(t,{a},{b})" for a, b in BLANC)
    w = round(720 * FILI_ECHELLE)
    vf = (f"[0:v]fps={FPS},format=yuv420p,setsar=1[an];[1:v]fps={FPS},format=yuv420p,setsar=1[sl];[an][sl]concat=n=2:v=1:a=0[base];"
          f"[2:v]fps={FPS},chromakey=0x00FF00:0.28:0.06,despill=type=green,format=rgba,scale={w}:-1,"
          f"tpad=stop_mode=clone:stop_duration={TOTAL},colorchannelmixer=aa=0.92,split[lb][l0];[l0]lutrgb=r=0:g=0:b=0[ln];"
          f"[base][ln]overlay={FILI_X}:{FILI_Y}:enable='not({blanc})*lt(t,{DUREE_ANIM})'[a];"
          f"[a][lb]overlay={FILI_X}:{FILI_Y}:enable='({blanc})*lt(t,{DUREE_ANIM})'[v];"
          f"[3:a]aresample=48000,apad=whole_dur={TOTAL},asplit=3[vo][cle][cle2];[4:a]aresample=48000[fx0];"
          f"[5:a]aresample=48000,volume={v3.MUSIQUE_DB + 3}dB[mu0];[mu0][cle2]sidechaincompress=threshold=0.03:ratio=4:attack=30:release=450[mu];"
          f"[fx0][cle]sidechaincompress=threshold=0.06:ratio=5:attack=5:release=180[fx];"
          f"[vo][fx][mu]amix=inputs=3:duration=first:normalize=0[au]")
    v3.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", str(FRAMES / "f_%05d.jpg"), "-i", str(SLOGAN),
            "-i", str(FILIGRANE), "-i", wav, "-i", str(sfx), "-i", str(musique), "-filter_complex", vf,
            "-map", "[v]", "-map", "[au]", "-t", f"{TOTAL}", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
            "-pix_fmt", "yuv420p", "-r", str(FPS), "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(final)])

    compte = {}
    for _, nom in EVENEMENTS:
        k = nom[0] if isinstance(nom, tuple) else nom
        compte[k] = compte.get(k, 0) + 1
    (HERE / "montage_short01.json").write_text(json.dumps({
        "projet": "SHORT_01", "titre_de_travail": "Votre concurrent vend moins bien que vous",
        "format": "1080x1920, 30 i/s", "duree_voix_s": round(vo, 2), "duree_animation_s": DUREE_ANIM,
        "duree_totale_s": TOTAL, "voix_off": "posée telle quelle à t = 0 (ni coupe, ni vitesse, ni gain)",
        "animation": "anim_short01.js, rendu image par image",
        "marque": {"filigrane": "brand/animations/filigrane_anime_fond_vert_720x240.mp4", "fonds_sombres_filigrane_blanc": BLANC,
                   "carte_finale": "brand/animations/intro_slogan_vertical_1080x1920.mp4"},
        "effets_sonores": {"nombre": len(EVENEMENTS), "par_type": compte, "crete_dbfs": v3.SFX_DB},
        "musique": {"origine": "research/production/3_5/musique.py (synthèse originale)", "gain_db": v3.MUSIQUE_DB + 3},
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Short :", final, f"{TOTAL:.1f} s")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
