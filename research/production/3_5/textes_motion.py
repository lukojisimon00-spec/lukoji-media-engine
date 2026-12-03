"""Atelier 3.5 — textes en motion design qui passent (pas de sous-titres).

Quand la voix prononce un mot clé (M-Pesa, Vodafone, Kenya, un chiffre, « agents », « SMS »…), ce mot passe
en grand à l'écran pendant ~2 s, en typographie animée (frappe au clavier, passage latéral avec échos, révélation
sur fond orange, lettres qui tombent), puis l'image du plan revient. Règles :
- au moins 1,6 s d'image en début de plan et 2 s entre deux textes ; le texte finit avant la fin du plan ;
- à défaut de mot clé, un mot plein du moment (au moins 7 lettres) ;
- un même mot n'est pas repris deux fois de suite.
Le calage mot à mot vient de sous_titres.py (voix off du script verrouillé alignée sur la voix reçue).

Sortie : research/production/3_5/textes_motion.json — par plan, liste {debut_s, fin_s, texte, style} (temps absolus).
"""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
MONTAGE = ROOT / "research/production/3_4/montage.json"
NBSP = " "
STYLES = ["frappe", "passage", "orange", "chute"]
AVANT_MIN, ENTRE, FIN_MARGE, ATTENTE = 1.6, 2.0, 0.3, 1.2
VIDES = {"pendant", "toujours", "quelques", "plusieurs", "beaucoup", "comment", "pourquoi", "seulement", "environ", "autres", "encore", "depuis", "raconte", "explique", "rapportent", "lorsque", "quelque", "aujourd'hui", "pouvait", "voudrait", "parfois", "devenue", "travaille", "capables", "comparent", "compare", "personne", "revient", "nouveau", "premieres", "prepare", "circuler", "concepteurs"}

# mots clés (plusieurs mots : le plus long d'abord) -> texte affiché
CLES = [
    "République démocratique du Congo", "Banque centrale", "Michael Joseph", "Tavneet Suri", "William Jack",
    "M-Pesa", "Vodafone", "Safaricom", "Kenya", "Nairobi", "Thika", "FinAccess", "SMS", "SIM", "microfinance",
    "commerçants", "boutiques", "agents", "argent", "téléphone", "banque", "prêts", "prêt", "clients", "transferts",
    "pauvreté", "ménages", "famille", "bus", "subvention", "pilote", "assurance", "frais", "transaction",
]


def sans_accents(t: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", t.lower()) if unicodedata.category(c) != "Mn")


def nettoie(t: str) -> str:
    return t.strip(".,;:?!«»\"'()").replace("’", "'")


def main() -> int:
    st = json.loads((HERE / "sous_titres.json").read_text(encoding="utf-8"))["plans"]
    plans = {p["scene"]: p for p in json.loads(MONTAGE.read_text(encoding="utf-8"))["plans"]}
    sortie, k, dernier = {}, 0, None
    for sc, phrases in st.items():
        p = plans[sc]
        mots = [m for ph in phrases for m in ph["mots"]]
        cands = []
        i = 0
        while i < len(mots):
            trouve = None
            for cle in CLES:
                n = len(cle.split())
                bloc = " ".join(nettoie(m["texte"]) for m in mots[i:i + n])
                if sans_accents(bloc).replace(NBSP, " ") == sans_accents(cle):
                    trouve = (cle, n)
                    break
            if not trouve:
                w = nettoie(mots[i]["texte"])
                if re.search(r"\d", w):
                    trouve = (w.replace(NBSP, " "), 1)
            if trouve:
                cands.append((mots[i]["t"], trouve[0], True))
                i += trouve[1]
            else:
                w = nettoie(mots[i]["texte"])
                # à défaut de mot clé : un mot plein du moment (au moins 7 lettres)
                if len(w) >= 7 and w.isalpha() and sans_accents(w) not in VIDES and not w[0].isupper():
                    cands.append((mots[i]["t"], w, False))
                i += 1
        liste, libre = [], p["debut_s"] + AVANT_MIN
        if sc in ("SC-38", "SC-50"):     # plan muet ; plan final (vidéo de Kinshasa et question finale) laissé tel quel
            cands = []
        while True:
            ok = [c for c in cands if c[0] >= libre and c[1] != dernier
                  and c[0] - 0.1 + min(2.4, max(1.6, 0.9 + 0.07 * len(c[1]))) <= p["fin_s"] - FIN_MARGE]
            if not ok:
                break
            cles = [c for c in ok if c[2] and c[0] <= ok[0][0] + ATTENTE]
            t, texte, _ = cles[0] if cles else ok[0]
            duree = min(2.4, max(1.6, 0.9 + 0.07 * len(texte)))
            debut, fin = t - 0.1, t - 0.1 + duree
            liste.append({"debut_s": round(debut, 3), "fin_s": round(fin, 3), "texte": texte.upper(), "style": STYLES[k % len(STYLES)]})
            k += 1
            dernier = texte
            libre = fin + ENTRE
        if liste:
            sortie[sc] = liste
    (HERE / "textes_motion.json").write_text(json.dumps({
        "regle": "mot clé prononcé (sinon mot plein du moment) -> texte animé ~2 s ; ≥ 1,6 s d'image en début de plan, ≥ 2 s entre deux textes", "plans": sortie},
        ensure_ascii=False, indent=1), encoding="utf-8")
    n = sum(len(v) for v in sortie.values())
    print(f"{n} textes animés sur {len(sortie)} plans :", ", ".join(x["texte"] for v in sortie.values() for x in v))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
