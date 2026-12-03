"""Short n° 1 : montage vertical conforme à la charte (logo, carte slogan, voix non modifiée, logos des réseaux)."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
D = ROOT / "research/production/shorts/SHORT_01"


def test_charte_et_voix():
    b = (D / "build_short01.py").read_text(encoding="utf-8")
    assert "filigrane_anime_fond_vert_720x240.mp4" in (ROOT / "research/production/3_5/build_montage_v3.py").read_text(encoding="utf-8")
    assert "v3.FILIGRANE_ANIME" in b and "intro_slogan_vertical_1080x1920.mp4" in b
    assert "[3:a]aresample=48000,apad" in b          # voix posée telle quelle : aucun filtre de gain ni de vitesse
    assert "atempo" not in b and "rubberband" not in b


def test_medias_et_reseaux():
    a = (D / "anim_short01.js").read_text(encoding="utf-8")
    for n in ("whatsapp", "facebook", "tiktok", "youtube", "instagram"):
        assert f"logo_{n}.png" in a and (D / "medias" / f"logo_{n}.png").exists()
    for i in range(1, 8):
        assert (D / "medias" / f"produit_{i}.jpg").exists()
    assert "window.LK = function" in a


def test_son_comme_les_references():
    b = (D / "build_short01.py").read_text(encoding="utf-8")
    assert "son_shorts.py" in b and "MUSIQUE_LUFS = -28.0" in b
    import json
    m = json.loads((D / "montage_short01.json").read_text(encoding="utf-8"))
    assert m["effets_sonores"]["nombre"] >= 90
    for k in ("riser", "boom", "glitch", "whoosh", "clic", "frappe"):
        assert k in m["effets_sonores"]["par_type"]
