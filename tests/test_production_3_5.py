"""Atelier 3.5 — montage v3 animé : timeline inchangée, voix off intacte, effets sonores d'origine maison."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
P35 = ROOT / "research/production/3_5"


def test_montage_v3_reprend_la_timeline_v2_et_la_voix_intacte():
    v2 = json.loads((ROOT / "research/production/3_4/montage.json").read_text(encoding="utf-8"))
    v3 = json.loads((P35 / "montage_v3.json").read_text(encoding="utf-8"))
    assert v3["plans"] == v2["plans"]
    assert v3["duree_recit_s"] == v2["duree_totale_s"]
    assert v3["duree_totale_s"] == round(v2["duree_totale_s"] + v3["marque"]["duree_fin_s"], 3)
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
    assert fx["nombre_par_type"]["whoosh"] == 49
    assert fx["nombre_par_type"]["sms"] == 2


def test_moteur_anim_present_et_branche():
    moteur = (ROOT / "research/production/3_2/outils/moteur_anim.js").read_text(encoding="utf-8")
    assert "window.LK" in moteur and "render" in moteur
    rendu = (ROOT / "research/production/3_2/outils/render_plans.mjs").read_text(encoding="utf-8")
    assert "moteur_anim.js" in rendu and "LK.render" in rendu


def test_textes_voix_off_synchronises():
    st = json.loads((P35 / "sous_titres.json").read_text(encoding="utf-8"))["plans"]
    plans = {p["scene"]: p for p in json.loads((ROOT / "research/production/3_4/montage.json").read_text(encoding="utf-8"))["plans"]}
    assert set(st) == {s for s in plans if s not in ("SC-38",)} - {s for s in plans if not st.get(s)}
    mots = 0
    for sc, phrases in st.items():
        p = plans[sc]
        for ph in phrases:
            assert p["debut_s"] - 0.01 <= ph["debut_s"] < ph["fin_s"] <= p["fin_s"] + 0.01
            ts = [m["t"] for m in ph["mots"]]
            assert ts == sorted(ts)
            assert len(" ".join(m["texte"] for m in ph["mots"])) <= 40
            mots += len(ph["mots"])
    assert mots >= 900
    # les chiffres de la voix off apparaissent en chiffres
    tout = " ".join(m["texte"] for v in st.values() for ph in v for m in ph["mots"])
    for n in ("26,7 %", "51 millions", "600 000"):
        assert n in tout


def test_textes_motion_qui_passent_sans_sous_titres():
    ins = json.loads((P35 / "textes_motion.json").read_text(encoding="utf-8"))["plans"]
    plans = {p["scene"]: p for p in json.loads((ROOT / "research/production/3_4/montage.json").read_text(encoding="utf-8"))["plans"]}
    n = 0
    for sc, liste in ins.items():
        p = plans[sc]
        fin_prec = p["debut_s"]
        for x in liste:
            assert x["debut_s"] - fin_prec >= 1.49          # l'image du plan se voit avant chaque texte
            assert 1.5 <= x["fin_s"] - x["debut_s"] <= 2.5 and x["fin_s"] <= p["fin_s"]
            assert x["style"] in ("frappe", "passage", "orange", "chute")
            fin_prec = x["fin_s"]
            n += 1
    assert n >= 40 and "SC-50" not in ins
    # plus de sous-titres dans le rendu animé
    build = (P35 / "build_montage_v3.py").read_text(encoding="utf-8")
    assert '"inserts"' in build and '"sous"' not in build


def test_musique_de_fond_originale():
    v3 = json.loads((P35 / "montage_v3.json").read_text(encoding="utf-8"))
    assert "originale" in v3["musique"]["origine"] and v3["musique"]["gain_db"] <= -15
    src = (P35 / "musique.py").read_text(encoding="utf-8")
    assert "aucun droit tiers" in src and "BPM" in src
