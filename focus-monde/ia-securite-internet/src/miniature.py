"""Miniature YouTube (1280×720) — FOCUS MONDE.

usage : python3 src/miniature.py  -> exports/miniature_youtube.jpg (+ version 1920×1080 PNG)
"""
import os
import sys

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fm_anims import logo_focus  # noqa: E402
from fm_globe import Calque, Globe, VILLES, cadenas, dessine_arc_globe, noeud_globe  # noqa: E402
from fm_style import H, IVOIRE, NUIT_PROFOND, OR, RACINE, W, blit, filet, fond_anim, rect, texte, vignette  # noqa: E402


def main():
    f = fond_anim(0, grille=True, derive=False)
    g = Globe(560, 560, 520, 18, 12)
    g.dessine(f, eclat=1.15)
    cal = Calque()
    for a, b in [("kinshasa", "bruxelles"), ("washington", "londres"), ("nairobi", "dubai"), ("lagos", "sao_paulo"),
                 ("le_caire", "mumbai"), ("johannesburg", "londres"), ("dakar", "marseille"), ("shanghai", "singapour")]:
        dessine_arc_globe(cal, g, VILLES[a], VILLES[b], 1.0, intens=235, ep=3)
    for v in ("kinshasa", "bruxelles", "nairobi", "lagos", "le_caire", "dakar", "johannesburg", "londres"):
        noeud_globe(cal, g, v, 0.2, r=7)
    cadenas(cal, 560, 560, 260, prog=1.0, fissure=1.0)
    cal.compose(f, 1.0, halo=1.3)
    # voile à droite pour le texte
    grad = np.clip(np.linspace(-0.4, 1.0, W, dtype=np.float32), 0, 1)[None, :, None] * 0.85
    f = f * (1 - grad) + NUIT_PROFOND * grad
    x = 1010
    blit(f, texte("L'IA PEUT-ELLE", "titre_noir", 84, tuple(IVOIRE), ombre=8), x, 250)
    blit(f, texte("MENACER", "titre_noir", 116, tuple(IVOIRE), ombre=8), x, 370)
    blit(f, texte("INTERNET ?", "titre_noir", 116, tuple(OR), ombre=8), x, 530)
    filet(f, x + 10, 735, 140, 1.0, 6)
    logo_focus(f, x + 46, 850, 0.55, 1.0, 0)
    blit(f, texte("FOCUS MONDE", "sans_b", 36, tuple(IVOIRE), esp=8), x + 100, 828)
    f = f * vignette(0.35)
    img = cv2.cvtColor((np.clip(f, 0, 1) * 255 + 0.5).astype(np.uint8), cv2.COLOR_RGB2BGR)
    dossier = os.path.join(RACINE, "exports")
    os.makedirs(dossier, exist_ok=True)
    cv2.imwrite(os.path.join(dossier, "miniature_youtube_1920x1080.png"), img)
    petit = cv2.resize(img, (1280, 720), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(dossier, "miniature_youtube.jpg"), petit, [cv2.IMWRITE_JPEG_QUALITY, 92])
    print("ok")


if __name__ == "__main__":
    main()
