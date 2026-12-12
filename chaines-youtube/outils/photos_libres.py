"""Télécharge des photos Wikimedia Commons APRÈS vérification de la licence (refus automatique NC / ND).
Usage : python3 photos_libres.py PROJET liste.tsv     (lignes « id<TAB>titre Commons », ex. « k01<TAB>Paul Kagame 2014.jpg »)
Écrit assets/photos/<id>.jpg (3000 px max) et ajoute la licence dans assets/licences.csv."""
import csv, json, subprocess, time, urllib.parse, urllib.request
from kit import dossier
from licences import ok, propre

P, args = dossier(); OUT = P / "assets/photos"; CSV = P / "assets/licences.csv"
UA = {"User-Agent": "doc-research-bot/1.0"}
deja = {r["id"] for r in csv.DictReader(open(CSV, encoding="utf-8"))} if CSV.exists() else set()
nouveau = not CSV.exists()
f = open(CSV, "a", newline="", encoding="utf-8"); w = csv.writer(f)
if nouveau: w.writerow(["id", "fichier_commons", "licence", "auteur", "source", "date"])
for ligne in open(args[0], encoding="utf-8"):
    if not ligne.strip() or ligne.startswith("#"): continue
    i, t = ligne.rstrip("\n").split("\t", 1)
    if i in deja and (OUT / f"{i}.jpg").exists(): continue
    u = ("https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo"
         "&iiprop=url|extmetadata&titles=" + urllib.parse.quote("File:" + t))
    try:
        d = json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40))
        ii = list(d["query"]["pages"].values())[0]["imageinfo"][0]
    except Exception as e:
        print("ERREUR", i, t, e); continue
    m = ii.get("extmetadata", {}); lic = propre(m.get("LicenseShortName", {}).get("value"))
    if not ok(lic): print("REFUS", i, lic, t); continue
    brut = OUT / f"{i}.brut"
    subprocess.run(["curl", "-sS", "-L", "-A", UA["User-Agent"], "-o", str(brut), ii["url"]], check=False)
    r = subprocess.run(["convert", f"{brut}[0]", "-auto-orient", "-resize", "3000x3000>", "-quality", "92", str(OUT / f"{i}.jpg")])
    brut.unlink(missing_ok=True)
    if r.returncode: print("ERREUR conversion", i); continue
    w.writerow([i, t, lic, propre(m.get("Artist", {}).get("value"))[:120] or "inconnu",
                "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(t.replace(" ", "_")),
                propre(m.get("DateTimeOriginal", {}).get("value"))[:20]]); f.flush()
    print("OK", i, lic); time.sleep(1)
