"""Outils communs du kit « chaînes YouTube ».

Chaque vidéo = un dossier projet (PROJET) qui contient :
  plan.py                 le plan de la vidéo (chaîne, parties, textes animés, cartes, musique…)
  assets/voix/voix_off.wav, assets/videos/src/, assets/photos/, assets/drapeaux/, assets/licences*.csv
  scenes/  renders/  exports/  documentation/
Tous les scripts se lancent avec le chemin du projet :  python3 outils/<script>.py PROJET [options]
"""
import importlib.util, sys
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent          # dossier chaines-youtube/
MOTEUR = KIT / "moteur"
MUSIQUE = KIT / "musique"

# Thèmes : nom du thème → réglages communs aux scripts Python (les dessins sont dans moteur/themes/*.js)
CHAINES = {
    "les-presidents": dict(nom="LES PRÉSIDENTS", slogan="Derrière chaque pouvoir, une histoire.",
                           flash="0xFFEFD6", musique=[("impact-prelude.ogg", 198), ("earth-prelude.oga", 226), ("impact-lento.ogg", 210)],
                           etiquette="DÉFI N°"),
    "focus-monde": dict(nom="FOCUS MONDE", slogan="Derrière chaque grande fortune, une histoire.",
                        flash="0xDDEBFF", musique=[("stay-the-course.mp3", 270), ("unanswered-questions.ogg", 165), ("undaunted.mp3", 212)],
                        etiquette="PARTIE "),
    "vedettes-maintenant": dict(nom="LES VEDETTES MAINTENANT", slogan="Les stars, leur histoire, maintenant.",
                                flash="0xFFE3F1", musique=[("undaunted.mp3", 212), ("stay-the-course.mp3", 270), ("impact-moderato.ogg", 75)],
                                etiquette="CHAPITRE "),
    "le-vedettes": dict(nom="LE VEDETTES", slogan="Les stars, leur histoire, maintenant.",
                        flash="0xFFE3F1", musique=[("undaunted.mp3", 212), ("stay-the-course.mp3", 270), ("impact-moderato.ogg", 75)],
                        etiquette="DUEL N° "),
}

FULL = (0, 0, 1, 1)
VOA = (0, 0, 1, .78)           # recadrage type : logo en bas à gauche + bandeaux de noms (reportages VOA)
SOUS = (0, 0, 1, .8)           # sous-titres incrustés en bas


def V(src, ss, crop=None):
    """Plan vidéo imposé : fichier dans assets/videos/src, départ en secondes, recadrage (x, y, largeur, hauteur) en 0–1."""
    return ("v", src, ss, crop or FULL)


def F(pid, fx=.5, fy=.42, k=1.10):
    """Plan photo imposé : id de la photo (assets/photos/<id>.jpg), centre du zoom (fx, fy), zoom final k."""
    return ("p", pid, fx, fy, k)


def C(cid):
    """Plan carte animée (renders/cartes/<cid>.mp4), défini dans CARTES du plan."""
    return ("c", cid)


def arc(a, b, h=.25, n=40):
    """Trajet courbe de a=(lon, lat) vers b (liaisons internationales, voyages)."""
    mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    dx, dy = b[0] - a[0], b[1] - a[1]
    cx, cy = mx - dy * h, my + dx * h
    return [[(1 - s) ** 2 * a[0] + 2 * (1 - s) * s * cx + s * s * b[0],
             (1 - s) ** 2 * a[1] + 2 * (1 - s) * s * cy + s * s * b[1]] for s in (i / n for i in range(n + 1))]


def projet(argv=None):
    """Lit le dossier projet (1er argument) et charge son plan.py. Renvoie (chemin, module plan, réglages chaîne)."""
    argv = sys.argv if argv is None else argv
    args = [a for a in argv[1:] if not a.startswith("--")]
    if not args:
        sys.exit("Usage : python3 %s DOSSIER_PROJET [options]" % Path(argv[0]).name)
    P = Path(args[0]).resolve()
    f = P / "plan.py"
    if not f.exists(): sys.exit(f"plan.py introuvable dans {P}")
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    spec = importlib.util.spec_from_file_location("plan", f)
    plan = importlib.util.module_from_spec(spec); spec.loader.exec_module(plan)
    if plan.CHAINE not in CHAINES: sys.exit(f"CHAINE inconnue : {plan.CHAINE} (choix : {', '.join(CHAINES)})")
    return P, plan, CHAINES[plan.CHAINE]


def opt(plan, nom, defaut):
    return getattr(plan, nom, defaut)


def dossier(argv=None):
    """Dossier projet seul (pour les étapes qui précèdent plan.py : transcription, téléchargements, segments)."""
    argv = sys.argv if argv is None else argv
    args = [a for a in argv[1:] if not a.startswith("--")]
    if not args: sys.exit("Usage : python3 %s DOSSIER_PROJET ..." % Path(argv[0]).name)
    P = Path(args[0]).resolve()
    for d in ("assets/voix", "assets/videos/src", "assets/photos", "assets/drapeaux", "scenes", "renders", "exports",
              "documentation"):
        (P / d).mkdir(parents=True, exist_ok=True)
    return P, args[1:]
