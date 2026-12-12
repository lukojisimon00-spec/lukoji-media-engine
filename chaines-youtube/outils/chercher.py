"""Cherche des vidéos ou des photos sur Wikimedia Commons et affiche leur licence (rien n'est téléchargé).
Usage : python3 chercher.py "Kigali drone" [video|photo] [nombre]
Sortie : une ligne par fichier « OK/REFUS  licence  durée/taille  titre » ; copier les titres OK dans un .tsv
(id<TAB>titre) pour videos_libres.py / photos_libres.py."""
import json, sys, urllib.parse, urllib.request
from licences import ok, propre

UA = {"User-Agent": "doc-research-bot/1.0"}
q = sys.argv[1]; genre = sys.argv[2] if len(sys.argv) > 2 else "video"; n = int(sys.argv[3]) if len(sys.argv) > 3 else 30
filtre = "filetype:video" if genre.startswith("v") else "filetype:bitmap"
u = ("https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6"
     f"&gsrlimit={n}&gsrsearch=" + urllib.parse.quote(f"{q} {filtre}") +
     "&prop=imageinfo&iiprop=size|extmetadata|mediatype")
d = json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60))
for pg in sorted(d.get("query", {}).get("pages", {}).values(), key=lambda x: x.get("index", 0)):
    ii = pg["imageinfo"][0]; m = ii.get("extmetadata", {})
    lic = propre(m.get("LicenseShortName", {}).get("value"))
    taille = f"{ii.get('duration', 0):.0f} s" if ii.get("duration") else f"{ii.get('width')}x{ii.get('height')}"
    print(("OK   " if ok(lic) else "REFUS"), f"{lic[:16]:16}", f"{taille:>10}", pg["title"].removeprefix("File:"))
