"""Texte de la voix off prêt pour un générateur de voix (TTS), tiré du script v21 verrouillé.

Seule transformation : les nombres sont écrits en toutes lettres (le générateur les lit mal sinon) et les guillemets
sont retirés. Les mots dits sont identiques. Le script verrouillé n'est pas modifié (contrôle d'empreinte).
Écrit docs/stories/STO-20261127-001/VOIX_OFF_GENERATEUR.txt (texte brut, une séquence par bloc).
"""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
LOCK = ROOT / "docs/stories/STO-20261127-001/VERROU_VALIDATION.json"
SCRIPT = ROOT / "research/stories/mpesa/v2_2/script_v2_2.json"
OUT = ROOT / "docs/stories/STO-20261127-001/VOIX_OFF_GENERATEUR.txt"

# Ordre important : les formes les plus longues d'abord.
NOMBRES = [
    ("26,7 %", "vingt-six virgule sept pour cent"), ("82,9 %", "quatre-vingt-deux virgule neuf pour cent"),
    ("44,2 %", "quarante-quatre virgule deux pour cent"), ("7 %", "sept pour cent"), ("2 %", "deux pour cent"),
    ("1,2 million", "un virgule deux million"), ("1,25 dollar", "un dollar vingt-cinq"),
    ("194 000", "cent quatre-vingt-quatorze mille"), ("600 000", "six cent mille"), ("51 millions", "cinquante et un millions"),
    ("23 shillings", "vingt-trois shillings"), ("10 shillings", "dix shillings"), ("110 applications", "cent dix applications"),
    ("2005", "deux mille cinq"), ("2006", "deux mille six"), ("2007", "deux mille sept"), ("2008", "deux mille huit"),
    ("2016", "deux mille seize"), ("2017", "deux mille dix-sept"), ("2018", "deux mille dix-huit"),
    ("2019", "deux mille dix-neuf"), ("2020", "deux mille vingt"), ("2022", "deux mille vingt-deux"),
    ("2025", "deux mille vingt-cinq"), ("2028", "deux mille vingt-huit"),
]


def sha(o) -> str:
    return hashlib.sha256(json.dumps(o, ensure_ascii=False, sort_keys=True).encode()).hexdigest()


def main() -> int:
    lock = {v["etape"]: v for v in json.loads(LOCK.read_text(encoding="utf-8"))["validations"]}
    sc = json.loads(SCRIPT.read_text(encoding="utf-8"))
    if sha(sc) != lock["script"]["versions"]["script"]["sha256"]:
        raise SystemExit("ARRÊT : le script ne correspond pas au script v21 validé")
    blocs = []
    for q in sc["sequences"]:
        t = q["voix_off"]
        for a, b in NOMBRES:
            t = t.replace(a, b)
        t = t.replace("« ", "").replace(" »", "").replace("«", "").replace("»", "")
        if re.search(r"\d", t):
            raise SystemExit(f"ARRÊT : nombre non converti dans {q['id']} : {t}")
        blocs.append(f"[{q['id']} — fichier VO_{q['id']}.wav]\n{t}")
    OUT.write_text("\n\n".join(blocs) + "\n", encoding="utf-8")
    print(f"{len(blocs)} séquences écrites dans {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
