"""Crédits des sources VRAIMENT utilisées (d'après scenes/decoupage.md) + musique + cartes.
Écrit documentation/credits_youtube.md (bloc court + liste complète). Si documentation/youtube_publication.md
contient la balise {{CREDITS}}, elle est remplacée par le bloc court. Usage : python3 credits.py PROJET"""
import csv, re
from collections import defaultdict
from kit import projet, opt, MUSIQUE

P, PLAN, CH = projet()
dec = (P / "scenes/decoupage.md").read_text()
utilises = set(re.findall(r"vidéo ([^.\s@]+)\.", dec)) | set(re.findall(r"photo (\S+) \|", dec))
lignes = []
for f in ["assets/licences_videos.csv", "assets/licences.csv"]:
    if (P / f).exists():
        lignes += [r for r in csv.DictReader(open(P / f, encoding="utf-8")) if r["id"] in utilises]


def auteur(r):
    a = (r["auteur"].split("|")[-1].strip() or "auteur inconnu")
    return re.sub(r" from .*$", "", a)


par = defaultdict(set)
for r in lignes:
    lic = "Domaine public" if r["licence"].lower().startswith(("public", "pd")) else r["licence"]
    par[lic].add(auteur(r))
mus = opt(PLAN, "MUSIQUE", CH["musique"])
lm = {r["fichier"]: r for r in csv.DictReader(open(MUSIQUE / "licences_musique.csv", encoding="utf-8"))}
titres = [re.sub(r"^Kevin MacLeod - (\d+ - )?|\.(ogg|oga|mp3)$| \(.*", "", lm[f]["titre"]) for f, _ in mus if f in lm]
lics = sorted({lm[f]["licence"].replace(" us", "") for f, _ in mus if f in lm})
ordre = sorted(par, key=lambda l: (l != "Domaine public", l))
bloc = [f"Musique : {', '.join('« ' + t + ' »' for t in titres)}, Kevin MacLeod (incompetech.com), {' / '.join(lics)}.",
        "Vidéos et photos : Wikimedia Commons (commons.wikimedia.org), recadrées et coupées, logos et bandeaux retirés.",
        *[f"{l} : {', '.join(sorted(par[l]))}." for l in ordre],
        "Cartes : dessinées pour la vidéo à partir des données Natural Earth (domaine public). Drapeaux : domaine public.",
        "Licences : creativecommons.org/licenses",
        "Aucune image générée par IA d'une personne réelle."]
md = [f"# Crédits — {CH['nom']} : {PLAN.TITRE}", "", "## Bloc court (fin de la description YouTube)", "", "```", *bloc, "```", "",
      "## Liste complète des sources utilisées", "", "| Id | Fichier Commons | Licence | Auteur | Lien |", "|---|---|---|---|---|"]
md += [f"| {r['id']} | {r['fichier_commons']} | {r['licence']} | {auteur(r)} | {r['source']} |" for r in sorted(lignes, key=lambda r: r["id"])]
md += ["", "| Musique | Fichier | Licence | Lien |", "|---|---|---|---|"]
md += [f"| {lm[f]['titre']} | {f} | {lm[f]['licence']} | {lm[f]['page_source']} |" for f, _ in mus if f in lm]
md += ["", "Cartes : Natural Earth (naturalearthdata.com), domaine public. Polices : Oswald, Inter, Bebas Neue, Anton (SIL Open Font License)."]
(P / "documentation/credits_youtube.md").write_text("\n".join(md) + "\n")
pub = P / "documentation/youtube_publication.md"
if pub.exists() and "{{CREDITS}}" in pub.read_text():
    pub.write_text(pub.read_text().replace("{{CREDITS}}", "———\nCRÉDITS\n" + "\n".join(bloc)))
    desc = pub.read_text().split("```")[1] if "```" in pub.read_text() else ""
    print("Description :", len(desc), "caractères (maximum YouTube 5000)")
print(len(lignes), "sources créditées ;", P / "documentation/credits_youtube.md")
