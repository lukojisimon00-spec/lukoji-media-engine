"""Atelier 3.2 — registre des plans graphiques rendus (à lancer après outils/render_plans.mjs).

Relie chaque image-clé à sa scène du storyboard v10, à ses textes à l'écran, à son empreinte SHA-256 et au contrôle
des zones réservées (logo en haut à gauche, réserve bas droit, zone sûre). Écrit registre_plans.json et registre_plans.md.
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent

# Choix de fabrication à faire relire (aucun ne change un fait, un chiffre ou une voix off).
NOTES = {
    "SC-01": "Autocar au trait sans marque ni personne ; destination non nommée (ouest du pays, choix graphique).",
    "SC-13": "Cadrage régional Nairobi–Thika ; le trait Nairobi→Thika relie les deux lieux, il ne représente pas un trajet documenté.",
    "SC-14": "9 fils vers des points tirés au hasard (graine fixe) dans le Kenya : aucune ville ni flux réel n'est représenté.",
    "SC-19": "Le montant inscrit dans la SIM est figuré par des tirets : aucun chiffre inventé.",
    "SC-20": "La main qui reçoit les billets n'est pas dessinée (billets posés sur le comptoir) : à compléter par l'illustrateur si souhaité.",
    "SC-28": "Sous-titre « UTILISATEURS À LA FIN DE LA PREMIÈRE ANNÉE » repris de la description du plan (absent de texte_ecran).",
    "SC-29": "Pays : Kenya, Tanzanie, Mozambique, RDC, Lesotho, Ghana, Égypte (liste Vodafone 2022) ; RDC en jaune (état final).",
    "SC-32": "Hachures sur toute la barre : la part de l'argent mobile n'est pas chiffrée par la source, aucune proportion n'est suggérée.",
    "SC-33": "Points d'agents illustratifs (6, position aléatoire à graine fixe) : pas un décompte.",
    "SC-35": "Deux carrés sur cent allumés (2 %) ; leur position dans la grille est arbitraire.",
    "SC-44": "Couverture du rapport FSD Kenya : capture R32 de l'atelier 3.1 (citation courte, droits non confirmés).",
    "SC-48": "46 fils vers des points aléatoires (graine fixe) : densité illustrative, pas une donnée.",
    "SC-49": "Seule la RDC est éclairée, sans donnée comparative.",
}


def sha_file(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main() -> int:
    spec = json.loads((HERE / "plans_spec.json").read_text(encoding="utf-8"))
    ctrl = json.loads((HERE / "rendu_controle.json").read_text(encoding="utf-8"))
    themes = sorted({c["theme"] for c in ctrl})
    plans = []
    for s in spec["scenes"]:
        e = {"scene": s["id"], "sequence": s["sequence"], "type_visuel": s["type_visuel"], "texte_ecran": s["texte_ecran"],
             "mouvement_a_animer": s["mouvement_graphique"], "note_fabrication": NOTES.get(s["id"]), "rendus": {}}
        for t in themes:
            c = next(c for c in ctrl if c["theme"] == t and c["scene"] == s["id"])
            f = HERE / c["fichier"]
            e["rendus"][t] = {"fichier": c["fichier"], "sha256": sha_file(f), "alertes_cadrage": c["problemes"]}
        plans.append(e)
    out = {"projet": spec["projet"], "storyboard": spec["storyboard"], "storyboard_sha256": spec["storyboard_sha256"],
           "format": "PNG 1920×1080, image-clé (état final du plan)", "themes": themes,
           "outils": "Node + d3-geo 3.1.0 + topojson-client 3.1.0 + world-atlas 2.0.2 (Natural Earth 1:50m) + Playwright/Chromium",
           "plans": plans}
    (HERE / "registre_plans.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    L = ["# Registre des plans graphiques — atelier 3.2", "",
         f"Storyboard v10 (SHA-256 `{spec['storyboard_sha256'][:16]}…`) · {len(plans)} plans × {len(themes)} thèmes ({', '.join(themes)})", "",
         "| Scène | Séq. | Type | Textes à l'écran | Alertes | Note de fabrication |", "|---|---|---|---|---|---|"]
    for p in plans:
        al = sum(len(r["alertes_cadrage"]) for r in p["rendus"].values())
        L.append(f"| {p['scene']} | {p['sequence']} | {p['type_visuel']} | {' / '.join(p['texte_ecran']) or '—'} | {al or '0'} | {p['note_fabrication'] or '—'} |")
    (HERE / "registre_plans.md").write_text("\n".join(L) + "\n", encoding="utf-8")
    print(f"registre : {len(plans)} plans, thèmes {themes}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
