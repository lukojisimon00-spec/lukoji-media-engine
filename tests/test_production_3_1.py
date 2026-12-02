"""Atelier 3.1 (pilote M-Pesa) : intégrité des registres de production et de la collecte documentaire."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
P31 = ROOT / "research/production/3_1"
pytestmark = pytest.mark.skipif(not (P31 / "collecte/manifeste_collecte.json").exists(), reason="atelier 3.1 absent")


def _load(p: Path):
    return json.loads(p.read_text(encoding="utf-8"))


def _sha(o) -> str:
    return hashlib.sha256(json.dumps(o, ensure_ascii=False, sort_keys=True).encode()).hexdigest()


def test_storyboard_v10_inchange_et_verrouille():
    lock = {v["etape"]: v for v in _load(ROOT / "docs/stories/STO-20261127-001/VERROU_VALIDATION.json")["validations"]}
    sb = _load(ROOT / "research/stories/mpesa/v2_6_2/storyboard_v2_6_2.json")
    assert _sha(sb) == lock["storyboard"]["versions"]["storyboard"]["sha256"]
    reg = _load(P31 / "registres/registre_ressources_production.json")
    assert reg["storyboard_sha256"] == _sha(sb) and reg["storyboard"] == 10


def test_captures_existent_et_aucun_texte_integral():
    man = _load(P31 / "collecte/manifeste_collecte.json")
    scenes = {s["id"] for s in _load(ROOT / "research/stories/mpesa/v2_6_2/storyboard_v2_6_2.json")["scenes"]}
    n = 0
    for d in man["documents"]:
        assert d["statut"] in ("obtenu", "partiel", "echec"), d["id"]
        for c in d.get("captures") or []:
            f = P31 / "collecte" / c["fichier"]
            assert f.exists() and f.read_bytes()[:8] == b"\x89PNG\r\n\x1a\n", c["fichier"]
            assert c["citation_exacte"] and c["page_ou_zone"]
            for sc in c["scene"].replace("(référence)", "").replace("référence", "").split(","):
                sc = sc.strip()
                if sc:
                    assert sc in scenes, (c["fichier"], sc)
            n += 1
        if d["statut"] == "echec":
            assert not d.get("captures")
    assert n >= 20
    interdits = [p for p in (ROOT / "research/production").rglob("*") if p.suffix.lower() in (".pdf", ".txt", ".html", ".htm")]
    assert not interdits, interdits


def test_registre_couvre_toutes_les_ressources_des_scenes():
    sb = _load(ROOT / "research/stories/mpesa/v2_6_2/storyboard_v2_6_2.json")
    reg = {r["id"]: r for r in _load(P31 / "registres/registre_ressources_production.json")["ressources"]}
    for s in sb["scenes"]:
        for r in s["ressources"]:
            assert r in reg and s["id"] in reg[r]["scenes_v10"], (s["id"], r)
    for rid in ("R01", "R02", "R03", "R14", "R28"):
        assert reg[rid]["scenes_v10"] == [], rid
    etat = _load(P31 / "registres/etat_par_scene.json")
    assert len(etat) == 50 and [e["scene"] for e in etat] == [s["id"] for s in sb["scenes"]]


def test_photos_credits_et_statuts_honnetes():
    ph = {p["id"]: p for p in _load(P31 / "photos/manifeste_photos.json")["photos"]}
    assert set(ph) == {"R04", "R06", "R11"}
    for p in ph.values():
        assert p["auteur"] and p["LicenseShortName"] and p["auteur"] in p["credit_a_afficher"]
        if not p["fichier_local"]:
            assert p["statut_fichier"].startswith("a_telecharger")
    assert all(ph[i]["sha1_attendu"] for i in ("R04", "R06", "R11"))
    assert "INSUFFISANTE" in ph["R06"]["aptitude_1080p"]
    reg = {r["id"]: r for r in _load(P31 / "registres/registre_ressources_production.json")["ressources"]}
    assert all(reg[i]["statut_production"] != "photo_obtenue" for i in ph if not ph[i]["fichier_local"])
