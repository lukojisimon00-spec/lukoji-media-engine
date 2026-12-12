"""Télécharge des vidéos Wikimedia Commons APRÈS vérification de la licence (refus automatique NC / ND).
Usage : python3 videos_libres.py PROJET liste.tsv     (lignes « id<TAB>titre Commons », ex. « v01<TAB>Kigali.webm »)
Fichiers de plus de 250 Mo : version 1080p/720p transcodée par Commons.
Écrit assets/videos/src/<id>.<ext> et ajoute la licence dans assets/licences_videos.csv."""
import csv, json, os, subprocess, urllib.parse, urllib.request
from kit import dossier
from licences import ok, propre

P, args = dossier(); OUT = P / "assets/videos/src"; CSV = P / "assets/licences_videos.csv"
UA = {"User-Agent": "doc-research-bot/1.0"}
deja = {r["id"] for r in csv.DictReader(open(CSV, encoding="utf-8"))} if CSV.exists() else set()
nouveau = not CSV.exists()
f = open(CSV, "a", newline="", encoding="utf-8"); w = csv.writer(f)
if nouveau: w.writerow(["id", "fichier_commons", "licence", "auteur", "source"])
for ligne in open(args[0], encoding="utf-8"):
    if not ligne.strip() or ligne.startswith("#"): continue
    i, t = ligne.rstrip("\n").split("\t", 1)
    if i in deja: continue
    u = ("https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo|videoinfo"
         "&viprop=derivatives&iiprop=url|size|extmetadata&titles=" + urllib.parse.quote("File:" + t))
    try:
        d = json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60))
        pg = list(d["query"]["pages"].values())[0]; ii = pg["imageinfo"][0]
    except Exception as e:
        print("ERREUR", i, t, e, flush=True); continue
    m = ii.get("extmetadata", {}); lic = propre(m.get("LicenseShortName", {}).get("value"))
    if not ok(lic): print("REFUS", i, lic, t, flush=True); continue
    url, ext = ii["url"], os.path.splitext(t)[1]
    if ii.get("size", 0) > 250e6:
        der = pg.get("videoinfo", [{}])[0].get("derivatives", [])
        for q in ("1080p.vp9.webm", "720p.vp9.webm", "1080p.webm", "720p.webm"):
            c = [x for x in der if x["src"].split("?")[0].endswith(q)]
            if c: url, ext = c[0]["src"].split("?")[0], ".webm"; break
    dest = OUT / (i + ext)
    r = subprocess.run(["curl", "-sS", "-L", "--retry", "3", "-A", UA["User-Agent"], "-o", str(dest), url])
    if r.returncode: print("ERREUR téléchargement", i, flush=True); continue
    w.writerow([i, t, lic, propre(m.get("Artist", {}).get("value"))[:120] or "inconnu",
                "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(t.replace(" ", "_"))]); f.flush()
    print("OK", i, lic, f"{dest.stat().st_size / 1e6:.0f} Mo", flush=True)
