"""Vidéo longue n° 2 (cobalt) : montage 16:9 conforme à la charte, voix intacte, photos de l'utilisateur."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
D = ROOT / "research/production/longues/VL_02"


def test_charte_voix_son():
    b = (D / "build_vl02.py").read_text(encoding="utf-8")
    assert "v3.FILIGRANE_ANIME" in b and "intro_slogan_1920x1080.mp4" in b
    assert "[3:a]aresample=48000,apad" in b and "atempo" not in b and "normalize=0" in b
    assert "son_shorts.py" in b
    m = json.loads((D / "montage_vl02.json").read_text(encoding="utf-8"))
    assert m["format"].startswith("1920x1080") and m["duree_animation_s"] > m["duree_voix_s"]
    assert m["effets_sonores"]["nombre"] >= 150


def test_photos_et_pas_de_chiffre_invente():
    a = (D / "anim_vl02.js").read_text(encoding="utf-8")
    for n in ("photo_1_minerai_main", "photo_2_mains_creuseur", "photo_3_minerai_tas", "photo_4_cobalt_metal"):
        assert (D / "medias" / f"{n}.jpg").exists() and n in a
    # seuls les chiffres du script figurent à l'écran (dates, quotas, 3/4, 4 mois)
    for v in ("18125", "96600", "3/4", "4 MOIS", "30 NOV. 2026", "22 FÉV. 2025", "MARS 2027"):
        assert v in a
    assert not re.search(r"\$\s?\d|\d+\s?\$|USD", a)          # aucun prix en dollars (sources contradictoires)


def test_cartes_style_commun_lukoji():
    """règle du 04/12/2026 : toutes les cartes passent par le module commun, au style du pilote M-Pesa"""
    c = (ROOT / "research/production/commun/carte_lukoji.js").read_text(encoding="utf-8")
    for v in ('autre: "#E2E1DC"', 'frontiere: "#BDBDBD"', 'jaune: "#FFD23F"', 'rouge: "#FF5A00"', "trait: 3.5", "flag-icons"):
        assert v in c
    a = (D / "anim_vl02.js").read_text(encoding="utf-8")
    assert "CarteLukoji.creer" in a and "../../commun/cartes_lukoji.mjs" in (D / "cartes.mjs").read_text(encoding="utf-8")
    assert "carte_lukoji.js" in (D / "rendre_images.mjs").read_text(encoding="utf-8")


def test_epingle_symbole_officiel():
    """l'épingle des lieux est le symbole officiel LUKOJI, géométrie intacte"""
    import re
    svg = (ROOT / "brand/originals/symbole_officiel.svg").read_text()
    js = (ROOT / "research/production/commun/carte_lukoji.js").read_text()
    officiel = re.search(r'd="([^"]+)"', svg).group(1)
    assert f'const SYMBOLE = "{officiel}"' in js
    assert "CarteLukoji" in js and "lieu(" in js
