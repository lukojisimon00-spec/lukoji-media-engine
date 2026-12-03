"""Atelier 3.2 (pilote M-Pesa) : plans graphiques rendus et cahier des charges de la voix off."""
from __future__ import annotations

import hashlib
import json
import struct
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
P32 = ROOT / "research/production/3_2"
pytestmark = pytest.mark.skipif(not (P32 / "registre_plans.json").exists(), reason="atelier 3.2 absent")


def _load(p: Path):
    return json.loads(p.read_text(encoding="utf-8"))


def _sha(o) -> str:
    return hashlib.sha256(json.dumps(o, ensure_ascii=False, sort_keys=True).encode()).hexdigest()


def test_spec_fidele_au_storyboard_verrouille():
    lock = {v["etape"]: v for v in _load(ROOT / "docs/stories/STO-20261127-001/VERROU_VALIDATION.json")["validations"]}
    sb = _load(ROOT / "research/stories/mpesa/v2_6_2/storyboard_v2_6_2.json")
    assert _sha(sb) == lock["storyboard"]["versions"]["storyboard"]["sha256"]
    spec = _load(P32 / "plans_spec.json")
    assert spec["storyboard_sha256"] == _sha(sb)
    by = {s["id"]: s for s in sb["scenes"]}
    for s in spec["scenes"]:
        assert s["texte_ecran"] == by[s["id"]]["texte_ecran"], s["id"]  # aucun texte réécrit


def test_plans_png_1080p_empreintes_et_cadrage():
    reg = _load(P32 / "registre_plans.json")
    assert len(reg["plans"]) == 33 and set(reg["themes"]) == {"sombre", "chaine"}
    for p in reg["plans"]:
        for r in p["rendus"].values():
            f = P32 / r["fichier"]
            b = f.read_bytes()
            assert b[:8] == b"\x89PNG\r\n\x1a\n"
            assert struct.unpack(">II", b[16:24]) == (1920, 1080), r["fichier"]
            assert hashlib.sha256(b).hexdigest() == r["sha256"], r["fichier"]
            assert r["alertes_cadrage"] == [], (p["scene"], r["alertes_cadrage"])


def test_aucun_chiffre_ajoute_hors_storyboard():
    """Les nombres écrits par le moteur de rendu (hors axes 0/25/50/75/100 %) doivent figurer dans le storyboard."""
    import re
    src = (P32 / "outils/render_plans.mjs").read_text(encoding="utf-8")
    sb = json.dumps(_load(ROOT / "research/stories/mpesa/v2_6_2/storyboard_v2_6_2.json"), ensure_ascii=False)
    affiches = re.findall(r'"([0-9 ,]+%|[0-9]{4})"', src)
    assert {"7 %", "44,2 %", "2008", "2014"} <= set(affiches)
    for t in affiches:
        assert t in sb, t


def test_cahier_voix_off_reprend_le_script_verrouille():
    sc = _load(ROOT / "research/stories/mpesa/v2_2/script_v2_2.json")
    cahier = (ROOT / "docs/stories/STO-20261127-001/CAHIER_VOIX_OFF.md").read_text(encoding="utf-8")
    for q in sc["sequences"]:
        assert "> " + q["voix_off"] in cahier, q["id"]
    assert "VO_SEQ-01.wav" in cahier and "150 mots/min" in cahier
    assert not [p for p in P32.rglob("*") if "node_modules" not in p.parts and p.suffix.lower() in (".html", ".htm", ".pdf", ".txt")]
