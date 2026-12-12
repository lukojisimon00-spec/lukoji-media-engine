"""Démonstration du style vedettes-maintenant (aucune voix off : sert seulement à voir les textes animés et les cartes)."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "demo"))
from plan_commun import *  # noqa
CHAINE = "vedettes-maintenant"
MOTION = motion("v")
CARTES = cartes(globe=False)
