"""Short n° 2 : montage vertical conforme à la charte, vidéo Yaped de l'utilisateur et photos du Short n° 1."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
D = ROOT / "research/production/shorts/SHORT_02"


def test_charte_voix_son():
    b = (D / "build_short02.py").read_text(encoding="utf-8")
    assert "v3.FILIGRANE_ANIME" in b and "intro_slogan_vertical_1080x1920.mp4" in b
    assert "[3:a]aresample=48000,apad" in b and "atempo" not in b
    assert "son_shorts.py" in b and "MUSIQUE_LUFS = -28.0" in b
    m = json.loads((D / "montage_short02.json").read_text(encoding="utf-8"))
    assert m["effets_sonores"]["nombre"] >= 90


def test_medias_utilisateur():
    a = (D / "anim_short02.js").read_text(encoding="utf-8")
    assert (D / "medias/video_yaped.mp4").exists() and "window.YAPED" in a
    for n in (2, 4, 5, 6, 7):          # photos reprises du Short n° 1
        assert (D / "medias" / f"produit_{n}.jpg").read_bytes() == (ROOT / "research/production/shorts/SHORT_01/medias" / f"produit_{n}.jpg").read_bytes()
