"""Atelier 3.5 — montage v3 animé : timeline inchangée, voix off intacte, effets sonores d'origine maison."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
P35 = ROOT / "research/production/3_5"


def test_montage_v3_reprend_la_timeline_v2_et_la_voix_intacte():
    v2 = json.loads((ROOT / "research/production/3_4/montage.json").read_text(encoding="utf-8"))
    v3 = json.loads((P35 / "montage_v3.json").read_text(encoding="utf-8"))
    assert v3["plans"] == v2["plans"]
    assert v3["duree_totale_s"] == v2["duree_totale_s"]
    assert "non modifié" in v3["voix_off"]
    assert len(v3["plans"]) == 50


def test_effets_sonores_synthetises_et_cales_dans_la_video():
    v3 = json.loads((P35 / "montage_v3.json").read_text(encoding="utf-8"))
    fx = v3["effets_sonores"]
    assert "synthèse" in fx["origine"]
    assert fx["niveau_crete_dbfs"] <= -12
    ts = [e["t"] for e in fx["liste"]]
    assert ts == sorted(ts) and ts[0] >= 0 and ts[-1] < v3["duree_totale_s"]
    # un « whoosh » par changement de plan (hors plan muet SC-38)
    assert fx["nombre_par_type"]["whoosh"] == 48
    assert fx["nombre_par_type"]["sms"] == 2


def test_moteur_anim_present_et_branche():
    moteur = (ROOT / "research/production/3_2/outils/moteur_anim.js").read_text(encoding="utf-8")
    assert "window.LK" in moteur and "render" in moteur
    rendu = (ROOT / "research/production/3_2/outils/render_plans.mjs").read_text(encoding="utf-8")
    assert "moteur_anim.js" in rendu and "LK.render" in rendu
