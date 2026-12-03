"""Atelier 3.2 — spécification des plans graphiques et cahier des charges de la voix off (pilote M-Pesa).

Lit, sans rien modifier : le verrou, le storyboard v10 et le script v21 (v2.2), tous deux contrôlés par empreinte.
Écrit :
- research/production/3_2/plans_spec.json       scènes graphiques à rendre (textes à l'écran repris du storyboard)
- docs/stories/STO-20261127-001/CAHIER_VOIX_OFF.md   texte exact par séquence et par scène, durées cibles, format de livraison

Usage : python3 research/production/3_2/build_spec_3_2.py   puis   node research/production/3_2/outils/render_plans.mjs
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
LOCK = ROOT / "docs/stories/STO-20261127-001/VERROU_VALIDATION.json"
SB = ROOT / "research/stories/mpesa/v2_6_2/storyboard_v2_6_2.json"
SCRIPT = ROOT / "research/stories/mpesa/v2_2/script_v2_2.json"
sys.path.insert(0, str(ROOT / "src"))
from lukoji_engine.story.text import speech_seconds, word_count  # noqa: E402  (même décompte que le moteur)

CAHIER = ROOT / "docs/stories/STO-20261127-001/CAHIER_VOIX_OFF.md"

# Plans fabriqués ici : cartes, graphiques, infographies, typographies, illustrations et animations au trait.
SCENES_GRAPHIQUES = [
    "SC-01", "SC-04", "SC-05", "SC-06", "SC-07", "SC-09", "SC-12", "SC-13", "SC-14", "SC-16", "SC-19", "SC-20",
    "SC-22", "SC-23", "SC-26", "SC-27", "SC-28", "SC-29", "SC-31", "SC-32", "SC-33", "SC-34", "SC-35", "SC-36",
    "SC-37", "SC-39", "SC-41", "SC-43", "SC-44", "SC-45", "SC-46", "SC-48", "SC-49",
]
CAPTURE_SC44 = "research/production/3_1/collecte/captures/R32_SC-44_couverture-72dpi.png"
MOTS_MIN = 150


def sha(o) -> str:
    return hashlib.sha256(json.dumps(o, ensure_ascii=False, sort_keys=True).encode()).hexdigest()


def load():
    lock = {v["etape"]: v for v in json.loads(LOCK.read_text(encoding="utf-8"))["validations"]}
    sb = json.loads(SB.read_text(encoding="utf-8"))
    sc = json.loads(SCRIPT.read_text(encoding="utf-8"))
    if sha(sb) != lock["storyboard"]["versions"]["storyboard"]["sha256"]:
        raise SystemExit("ARRÊT : le storyboard ne correspond pas au storyboard v10 validé")
    if sha(sc) != lock["script"]["versions"]["script"]["sha256"]:
        raise SystemExit("ARRÊT : le script ne correspond pas au script v21 validé")
    return lock, sb, sc


def mots(t: str) -> int:
    return word_count(t)


def main() -> int:
    lock, sb, sc = load()
    by = {s["id"]: s for s in sb["scenes"]}
    spec = {"projet": "STO-20261127-001", "storyboard": 10, "storyboard_sha256": sha(sb), "scenes": []}
    for sid in SCENES_GRAPHIQUES:
        s = by[sid]
        e = {k: s[k] for k in ("id", "sequence", "type_visuel", "texte_ecran", "description", "composition",
                               "mouvement_graphique", "transition_entree", "transition")}
        e["animation"] = s["animation"]
        e["motion_design"] = s.get("motion_design")
        if sid == "SC-44":
            e["capture_couverture"] = CAPTURE_SC44
        spec["scenes"].append(e)
    (HERE / "plans_spec.json").write_text(json.dumps(spec, ensure_ascii=False, indent=1), encoding="utf-8")

    # ---- cahier des charges voix off ----
    total = sum(mots(q["voix_off"]) for q in sc["sequences"])
    L = [f"# Cahier des charges — voix off", "",
         f"`STO-20261127-001` · « {sc['titre']} » · **script v21 verrouillé** (SHA-256 `{sha(sc)[:12]}…`)", "",
         "Ce cahier sert à enregistrer la voix off vous-même. **Le texte ne doit pas être modifié** : il est validé et verrouillé.",
         "Si une phrase est difficile à dire, signalez-la ; elle sera revue en procédure de modification, pas à l'enregistrement.", "",
         "## Consignes", "",
         f"- **Débit cible : {MOTS_MIN} mots/min** (le storyboard est calé dessus : {total} mots ≈ {total / MOTS_MIN * 60:.0f} s de parole, "
         "406,5 s de film avec les silences).",
         "- **Ton** : calme, posé, conteur ; jamais de ton publicitaire. Les phrases d'attribution (« selon Vodafone », "
         "« selon l'équipe projet ») sont dites clairement, sans les avaler : elles portent la prudence du récit.",
         "- **Chiffres** : « vingt-six virgule sept pour cent », « quatre-vingt-deux virgule neuf pour cent », "
         "« quarante-quatre virgule deux pour cent », « un virgule deux million », « cent quatre-vingt-quatorze mille ».",
         "- **Noms** : M-Pesa (« èm-pé-sa »), Safaricom, Thika (« ti-ka »), Tavneet Suri, William Jack, FinAccess, FSD Kenya.",
         "- **Silences** : laisser environ 0,6 s entre deux séquences ; ne pas couper les respirations naturelles.", "",
         "## Livraison", "",
         "- **Un fichier par séquence**, nommé `VO_SEQ-01.wav` … `VO_SEQ-10.wav` (WAV 48 kHz, 24 bits, mono).",
         "  À défaut, un seul fichier `VO_COMPLET.wav` avec 2 s de silence entre les séquences.",
         "- Pièce calme, micro à 15–20 cm, pas de musique ni de traitement (le mixage se fait au montage).",
         "- Les prises refaites : `VO_SEQ-04_prise2.wav` (la plus récente sera utilisée).", "",
         "## Texte par séquence", ""]
    scenes_par_seq: dict[str, list] = {}
    for s in sb["scenes"]:
        scenes_par_seq.setdefault(s["sequence"], []).append(s)
    for q in sc["sequences"]:
        n = mots(q["voix_off"])
        L += [f"### {q['id']} — {q['titre']}", "",
              f"{n} mots · durée cible ≈ **{speech_seconds(q['voix_off']):.1f} s** · intention : {q.get('emotion') or '—'}", "",
              "> " + q["voix_off"], "",
              "Découpage par plan (pour repérer où tombent les images) :", "",
              "| Plan | Texte dit | Durée du plan |", "|---|---|---|"]
        for s in scenes_par_seq.get(q["id"], []):
            L.append(f"| {s['id']} | {s['voix_off'] or '*(silence)*'} | {(s.get('motion_design') or {}).get('duree') or '—'} |")
        L.append("")
    CAHIER.write_text("\n".join(L), encoding="utf-8")
    print(f"spec : {len(spec['scenes'])} plans · cahier voix off : {len(sc['sequences'])} séquences, {total} mots")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
