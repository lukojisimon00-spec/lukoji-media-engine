"""Atelier 3.3 : voix off reçue (découpe, calage) et registre des médias reçus."""
from __future__ import annotations

import json
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
P33 = ROOT / "research/production/3_3"
pytestmark = pytest.mark.skipif(not (P33 / "voix_off/calage.json").exists(), reason="atelier 3.3 absent")


def test_voix_off_decoupee_et_calee_sur_les_50_plans():
    cal = json.loads((P33 / "voix_off/calage.json").read_text(encoding="utf-8"))
    assert [q["sequence"] for q in cal["sequences"]] == [f"SEQ-{i:02d}" for i in range(1, 11)]
    for i, q in enumerate(cal["sequences"]):
        assert (P33 / f"voix_off/VO_{q['sequence']}.flac").read_bytes()[:4] == b"fLaC"
        if i:
            assert q["coupe_debut_s"] == cal["sequences"][i - 1]["coupe_fin_s"]  # découpe contiguë, rien de perdu
    assert len(cal["scenes"]) == 50 and cal["mots_reconnus_alignes"] >= 0.85
    parle = [s for s in cal["scenes"] if not s["muet"]]
    assert all(a["debut_s"] <= b["debut_s"] for a, b in zip(parle, parle[1:]))  # plans dans l'ordre du script


def test_registre_medias_aucun_media_sans_licence_accepte():
    reg = json.loads((P33 / "registre_medias_recus.json").read_text(encoding="utf-8"))["medias"]
    for m in reg:
        assert m["verdict"] in ("ACCEPTÉE", "REFUSÉE", "EN ATTENTE", "NON NÉCESSAIRE", "UTILISÉE SUR DÉCISION DE L'UTILISATEUR (LICENCE NON VÉRIFIÉE)")
        if m["verdict"] == "ACCEPTÉE":
            assert "vous" in m["source_ou_droits"], m["fichier_recu"]
    fichiers = {p.name for p in (P33 / "medias").iterdir()}
    assert {"SC-50_kinshasa_A.mp4", "SC-50_kinshasa_B.mp4"} <= fichiers
    # les autres médias copiés sont ceux que l'utilisateur a demandé d'utiliser : ils doivent être tracés comme non vérifiés
    autres = fichiers - {"SC-50_kinshasa_A.mp4", "SC-50_kinshasa_B.mp4"}
    utilises = {m.get("fichier_projet") for m in reg if m.get("fichier_projet")}
    assert autres <= utilises, autres - utilises
