"""Génère SOURCES-VISUELS.md à partir de ressources/manifeste_visuels.json et du montage réellement rendu."""
import json
import os
import sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(BASE, "src"))
import rendu  # noqa: E402  (applique les substitutions éventuelles)
from montage import PLANS  # noqa: E402


def tc(s):
    return f"{int(s // 60):02d}:{s % 60:04.1f}"


def usages():
    u = {}
    for p in PLANS:
        refs = [p["img"]] if p["type"] == "photo" else [q["img"] for q in p.get("panneaux", [])] if p["type"] == "mosaique" else []
        for r in refs:
            u.setdefault(r, []).append(f"{tc(p['t0'])}–{tc(p['t1'])}")
    return u


def attribution(lic):
    l = (lic or "").lower()
    if "cc0" in l or "public domain" in l or "domaine public" in l or "no restrictions" in l:
        return "Non requise (crédit indiqué par courtoisie)"
    return "Oui — auteur + licence + lien (crédit affiché à l'écran pendant le plan)"


def main():
    man = json.load(open(os.path.join(BASE, "ressources", "manifeste_visuels.json")))
    us = usages()
    L = ["# SOURCES DES VISUELS — FOCUS MONDE", "",
         "Documentaire : **« L'IA peut-elle menacer Internet ? »** — fichier généré par `scripts/sources_visuels.py`.", "",
         "Règles appliquées :",
         "- uniquement des ressources sous licence libre (domaine public, CC0, CC BY, CC BY-SA) ou du domaine public fédéral américain (NASA) ;",
         "- aucune image générée par IA ; aucun contournement de restriction d'accès ;",
         "- chaque photographie montre ce que dit sa légende (lieu, personne, objet) ; aucune n'est présentée comme une image de l'annonce du 5 décembre 2026 ;",
         "- les schémas, globes, cartes et animations sont des **créations originales** du projet, signalées « ILLUSTRATION » à l'écran quand ils représentent un principe.",
         "", "## 1. Photographies (Wikimedia Commons)", "",
         "| Fichier | Sujet / passage du documentaire | Utilisé à | Auteur | Licence | Attribution | Source |",
         "|---|---|---|---|---|---|---|"]
    n_utilises = 0
    for k, v in sorted(man.items()):
        quand = ", ".join(us.get(k, [])) or ("texture du globe et des cartes" if k == "terre_nuit_2016" else "non utilisé dans le montage final")
        if k in us or k == "terre_nuit_2016":
            n_utilises += 1
        aut = (v.get("auteur") or "").replace("|", "/").strip()
        L.append(f"| `{v['fichier']}` | {v.get('usage', '')} | {quand} | {aut} | {v.get('licence', '')} | "
                 f"{attribution(v.get('licence'))} | [page Commons]({v['url_page']}) · [fichier]({v['url_telechargee']}) |")
    L += ["", f"{len(man)} photographies téléchargées, {n_utilises} utilisées dans le montage.", "",
          "Résolution : les fichiers sont des vignettes officielles Wikimedia (1920 ou 3840 px de large) ; la largeur de "
          "l'original figure dans `ressources/manifeste_visuels.json` (`w_original`).", "",
          "## 2. Séquences vidéo", "",
          "| Fichier | Sujet | Utilisé à | Auteur | Licence | Source |", "|---|---|---|---|---|---|",
          "| `ressources/videos/nasa_iss_extrait_600s.mp4`, `…_1500s.mp4`, `…_1600s.mp4` (extraits de 16 s, aux minutes 10:00, 25:00 et 26:40 de l'original) | « Earth Views from the ISS – No Music » (vues de la Terre depuis la "
          "Station spatiale internationale) | 00:20.7–00:25.5, 08:58.6–09:03.0, 10:25.3–10:33.6 | NASA | Domaine public (œuvre du "
          "gouvernement fédéral américain) | https://images.nasa.gov/details/NHQ_2020_1221_Earth%20Views |", "",
          "## 3. Données cartographiques", "",
          "- **Natural Earth** 1:50m et 1:110m, pays (`ressources/cartes/`) — domaine public — https://www.naturalearthdata.com/ "
          "(copie : https://github.com/nvkelso/natural-earth-vector). Sert au globe et à toutes les cartes : les frontières et les "
          "positions des villes (coordonnées réelles, `src/fm_globe.py`) sont exactes.",
          "- **NASA Black Marble 2016** (lumières nocturnes) — domaine public — superposé en or sur le globe.", "",
          "## 4. Typographies", "",
          "- Montserrat (grands titres) — SIL Open Font License (`ressources/polices/OFL-Montserrat.txt`) — https://github.com/google/fonts/tree/main/ofl/montserrat",
          "- Inter / Inter Display (textes secondaires) — SIL Open Font License (`ressources/polices/LICENCE-Inter.txt`)",
          "- DejaVu Sans Mono — licence libre Bitstream Vera / DejaVu (`ressources/polices/LICENCE-DejaVu.txt`)",
          "- IBM Plex Mono — SIL Open Font License (`ressources/polices/OFL-IBMPlexMono.txt`)", "",
          "## 5. Audio", "",
          "- **Voix off** : fichier fourni par FOCUS MONDE (`audio/voix_off.wav`), utilisé tel quel (ni coupé, ni modifié dans son texte).",
          "- **Musique** : composition originale générée par synthèse (`scripts/musique.py`) — aucun échantillon tiers, aucun droit à payer.",
          "- **Effets sonores** : synthèse originale (`src/audio.py`) — souffles, impacts, clics d'interface, glitch.", "",
          "## 6. Animations originales (sans données inventées)", "",
          "Globe connecté, cadenas fissuré, principe du chiffrement, factorisation (exemple RSA avec deux vrais nombres premiers : "
          "104 723 × 104 729 = 10 967 535 067), analyse par IA, réseau d'acteurs, vérification des affirmations, chronologie "
          "(dates issues de la narration), bit/qubit, comparaison IA/quantique, cryptographie post-quantique (réseau euclidien), "
          "facteurs du marché du bitcoin, cartes. Aucun graphique chiffré n'a été créé : la narration ne fournit pas de chiffres "
          "vérifiables sur le cours du bitcoin.", "",
          "Ajout factuel hors narration (vérifié) : l'étiquette « Normes post-quantiques · NIST, août 2024 » (FIPS 203, 204 et 205 "
          "publiées par le NIST le 13 août 2024).", ""]
    if rendu.SUBST:
        L += ["## 7. Substitutions appliquées au rendu", ""] + [f"- {s}" for s in rendu.SUBST] + [""]
    open(os.path.join(BASE, "SOURCES-VISUELS.md"), "w", encoding="utf-8").write("\n".join(L))
    print("SOURCES-VISUELS.md :", len(man), "photos")


if __name__ == "__main__":
    main()
